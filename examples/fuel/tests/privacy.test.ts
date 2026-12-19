// Ask AI's model never sees a personal value unless the app says `dataToModel: 'full'`: a canary dispatcher name (a
// `pii` field) is seeded, then every model input path runs in each mode (a data question, a name the user types, a
// draft change from the chat and from a typed request, a record change, explaining a page) and every input the
// agent-input audit hook recorded is scanned for the canary. The user still sees the real values (the data view, the
// placeholders in the reply filled in, the confirm card), in the panel too. Local stage, stand-ins for both models.
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { chromium } from 'playwright';
import type { DataToModel } from '@texo/platform';
import type { AssistantMessage } from '@texo/platform/assistant';
import { buildLayers } from '@texo/platform/build';
import {
  localTarget,
  serveLocal,
  type LocalServer,
} from '@texo/platform/local';
import type { TurnModel, TurnStep } from '@texo/platform/turn';
import { createWatcher, type Agent, type Watcher } from '@texo/platform/watch';
import app from '../texo.app';
import { config } from '../config/tables.gen';

// Git hooks export GIT_DIR and friends (see local.test.ts).
for (const key of Object.keys(process.env))
  if (key.startsWith('GIT_')) delete process.env[key];

const appDir = new URL('..', import.meta.url).pathname;
const copy = mkdtempSync(appDir + '.test-') + '/';
for (const path of [
  'texo.app.ts',
  'api.gen.ts',
  '.gitignore',
  'config',
  'migrations',
  'base',
  'users',
])
  cpSync(appDir + path, copy + path, { recursive: true });
const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: copy, encoding: 'utf8' });
git('init', '-q', '-b', 'main');
git('config', 'user.name', 'Texo test');
git('config', 'user.email', 'test@texo.invalid');
git('config', 'core.hooksPath', '.git/hooks');
git('add', '-A');
git('commit', '-q', '-m', 'chore: the app');

/** A dispatcher's name no other row, page or note holds. */
const canary = 'Quillon Varga-Canary';
const leaks = (input: string) =>
  input.toLowerCase().includes(canary.toLowerCase());

beforeAll(async () => {
  process.chdir(copy);
  await buildLayers(app, { versions: false });
}, 120_000);
afterAll(() => {
  process.chdir(appDir);
  rmSync(copy, { recursive: true, force: true });
});

type Chat = {
  messages: AssistantMessage[];
  change: { id: string; state: string } | null;
};

for (const mode of [
  'full',
  'redacted',
  'aggregates',
] as const satisfies readonly DataToModel[])
  describe(mode, () => {
    const modeApp = {
      ...app,
      assistant: { ...app.assistant, dataToModel: mode },
    };
    /** Every input the audit hook saw (chat turns and the builder), in order. */
    const recorded: { id: string; input: string }[] = [];
    /** The chat model's next steps; each call takes the next one (and may stream it first). */
    let script: ((
      input: string,
      onPartial: (step: TurnStep) => void,
    ) => TurnStep | Promise<TurnStep>)[] = [];
    const model: TurnModel = (input, onPartial) => {
      const step = script.shift();
      if (!step) throw Error('No scripted step');
      return step(input, onPartial!);
    };
    /** The builder records nothing of its own (the hook did) and stops there: only its input matters. */
    const agent: Agent = () => {
      throw Error('stub builder');
    };
    let server: LocalServer;
    let watcher: Watcher;
    let id = 0;
    const changeIds = new Set<string>();
    const turnInputs = () => recorded.filter((r) => !changeIds.has(r.id));

    async function call<T>(path: string, body?: object) {
      const res = await fetch(server.origin + '/api/' + path, {
        method: body ? 'POST' : 'GET',
        headers: { 'X-User': 'dana', 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
      });
      expect(res.status).toBeLessThan(300);
      return (await res.json()) as T;
    }
    const chat = () => call<Chat>('chat');
    /** Dana sends `text`; the watcher answers it with `steps`. */
    async function ask(text: string, steps: typeof script) {
      script = steps;
      await call('chat', { text });
      expect(await watcher.poll()).toBe(true);
      expect(script).toEqual([]);
      return chat();
    }
    /** The builder's input for the queued change (the stub builder then fails it). */
    async function builderInput(change: string) {
      changeIds.add(change);
      await expect(watcher.poll()).rejects.toThrow('stub builder');
      return recorded.findLast((r) => r.id === change)!.input;
    }

    beforeAll(async () => {
      server = serveLocal(modeApp, config, {
        appDir: copy,
        port: 0,
        database: `.texo/${mode}.sqlite`,
      });
      watcher = createWatcher(modeApp, {
        target: localTarget(modeApp, server.origin, server.token),
        agent,
        // The spec path runs first (its input recorded too), then falls back to the stub builder.
        specAgent: () => Promise.reject(Error('stub spec')),
        turnModel: model,
        data: config,
        today: '2026-12-17',
        onAgentInput: (change, input) => recorded.push({ id: change, input }),
      });
      await watcher.start();
      ({ id } = await call<{ id: number }>('t/trucks', {
        name: 'T-99',
        fleet: 'North Haul',
        fuel_type: 'diesel',
        tank_gal: 200,
        dispatcher: canary,
      }));
    }, 60_000);
    afterAll(() => server.stop());

    test('a data question: the model gets what the mode allows, the user the real rows', async () => {
      const handle = `«trucks_${id}.dispatcher»`;
      const after = await ask('Who dispatches T-99?', [
        () => ({
          say: ['Let me check.'],
          query: { table: 'trucks', limit: 100 },
        }),
        () => ({
          say: [],
          query: { table: 'trucks', kind: 'sum', by: ['dispatcher'] },
        }),
        () => ({
          say: [`T-99 is dispatched by ${handle}.`],
          show: {
            query: 1,
            kind: 'table',
            columns: [
              { key: 'name', label: 'Truck' },
              { key: 'dispatcher', label: 'Dispatcher' },
            ],
          },
        }),
      ]);
      const inputs = turnInputs()
        .slice(-3)
        .map((r) => r.input);
      const results = inputs[2]!.split(
        '--- This turn so far (your tool results)\n',
      )[1]!;
      if (mode === 'full')
        expect(results).toContain(`"dispatcher":"${canary}"`);
      else {
        expect(inputs.filter(leaks)).toEqual([]);
        // The group of the canary's name is a placeholder the reply can use.
        expect(results).toContain(`"key":"${handle}"`);
        expect(inputs[0]).toContain('dispatcher (text, private)');
      }
      if (mode === 'redacted')
        expect(results).toContain(`"name":"T-99","fleet":"North Haul"`);
      if (mode === 'aggregates') {
        // No row value at all: ids, counts and sums of numbers.
        expect(results).not.toContain('T-99');
        expect(results).toContain(`"ids":[`);
        expect(results).toMatch(/"sum":\{"tank_gal":\d/);
      }
      // The user sees the real rows and the name the placeholder stands for.
      const reply = after.messages.at(-1)!;
      expect(reply.bubbles).toEqual([`T-99 is dispatched by ${canary}.`]);
      if (reply.data?.kind !== 'table') throw Error('Expected a table');
      expect(reply.data.rows).toContainEqual({
        name: 'T-99',
        dispatcher: canary,
      });
      if (mode === 'full') return;
      const browser = await chromium.launch();
      try {
        const page = await browser.newPage();
        await page.addInitScript(() => localStorage.setItem('user', 'dana'));
        await page.goto(server.origin + '/trucks');
        await page.getByRole('button', { name: 'Ask AI', exact: true }).click();
        const panel = page.getByRole('complementary', { name: 'Ask AI' });
        await panel.getByText(`T-99 is dispatched by ${canary}.`).waitFor();
        await panel.getByRole('cell', { name: canary }).waitFor();
      } finally {
        await browser.close();
      }
    }, 60_000);

    test('a name the user types reaches the model as a placeholder', async () => {
      const after = await ask(`What else does ${canary} dispatch?`, [
        () => ({ say: ['Only T-99.'] }),
      ]);
      const input = turnInputs().at(-1)!.input;
      if (mode === 'full')
        expect(input).toContain(`Dana: What else does ${canary} dispatch?`);
      else
        expect(input).toContain(
          `Dana: What else does «trucks_${id}.dispatcher» dispatch?`,
        );
      // Her own message reads as she typed it.
      expect(after.messages.at(-2)!.text).toBe(
        `What else does ${canary} dispatch?`,
      );
    }, 30_000);

    test('a streamed reply: each partial reaches the user with its placeholders filled in, never a raw fragment', async () => {
      const handle = `«trucks_${id}.dispatcher»`;
      const seen: AssistantMessage[] = [];
      const after = await ask('Who dispatches T-99, again?', [
        async (_input, onPartial) => {
          // Cut inside the placeholder, then past it.
          for (const say of [
            `T-99 is dispatched by ${handle.slice(0, 12)}`,
            `T-99 is dispatched by ${handle}, who`,
          ]) {
            onPartial({ say: [say] });
            await Bun.sleep(300);
            seen.push((await chat()).messages.at(-1)!);
          }
          return {
            say: [`T-99 is dispatched by ${handle}, who covers nights.`],
          };
        },
      ]);
      expect(seen.map((m) => [m.streaming, m.bubbles])).toEqual([
        [true, ['T-99 is dispatched by']],
        [true, [`T-99 is dispatched by ${canary}, who`]],
      ]);
      // The final reply took the streamed message's place.
      const reply = after.messages.at(-1)!;
      expect(reply.id).toBe(seen[0]!.id);
      expect(reply.streaming).toBeUndefined();
      expect(reply.bubbles).toEqual([
        `T-99 is dispatched by ${canary}, who covers nights.`,
      ]);
      expect(JSON.stringify([...seen, ...after.messages])).not.toContain('«');
      // The next turn's history has the reply as stored: its placeholder, not the name (the audit test scans it).
      await ask('Thanks again', [() => ({ say: ['Any time.'] })]);
      expect(turnInputs().at(-1)!.input).toContain(
        `${handle}, who covers nights.`,
      );
    }, 30_000);

    test('a draft change: the builder gets no personal value, from the chat or a typed request', async () => {
      // The model passes on what it read of her words.
      const after = await ask(
        `Add a note to Trucks that ${canary} covers nights`,
        [
          (input) => ({
            say: ['On it.'],
            change: {
              title: 'Night cover note',
              instruction: [...input.matchAll(/^Dana: (.*)$/gm)].at(-1)![1]!,
            },
          }),
        ],
      );
      const fromChat = await builderInput(after.change!.id);
      const typed = await call<{ id: string }>('new', {
        prompt: `Show ${canary}'s trucks first`,
      });
      const fromRequest = await builderInput(typed.id);
      // The spec path's input (first for each change) carries the same words as the code path's.
      const specInputs = [after.change!.id, typed.id].map(
        (change) => recorded.find((r) => r.id === change)!.input,
      );
      for (const input of specInputs) expect(input).toContain('openui-lang');
      for (const input of [fromChat, fromRequest, ...specInputs])
        if (mode === 'full') expect(leaks(input)).toBe(true);
        else {
          expect(leaks(input)).toBe(false);
          expect(input).toContain(`«trucks_${id}.dispatcher»`);
        }
    }, 30_000);

    test('a record change: the model names the record, the card shows the real values', async () => {
      let after = await ask('Give T-99 to the dispatcher of T-01', [
        () => ({
          say: ['Confirm to apply it.'],
          action: {
            op: 'update',
            table: 'trucks',
            id,
            // A placeholder the model read stands for the real value.
            values: { dispatcher: '«trucks_1.dispatcher»' },
            title: 'Give T-99 to the dispatcher of T-01',
          },
        }),
      ]);
      expect(after.messages.at(-1)!.action).toMatchObject({
        state: 'proposed',
        changes: [{ field: 'dispatcher', from: canary, to: 'Sam' }],
      });
      after = await ask('Thanks', [() => ({ say: ['You are welcome.'] })]);
      const input = turnInputs().at(-1)!.input;
      expect(input).toContain(
        '[proposed: Give T-99 to the dispatcher of T-01 -> proposed]',
      );
    }, 30_000);

    test('explaining a page reads its source, not rows', async () => {
      await ask('How is overpaid computed on Overview?', [
        () => ({ say: [], page: 'Overview' }),
        () => ({
          say: ['It is what you paid over wholesale plus a fair margin.'],
        }),
      ]);
      expect(turnInputs().at(-1)!.input).toContain(
        '[page Overview] base/Overview.tsx:',
      );
    }, 30_000);

    test(
      mode === 'full'
        ? 'the audit hook shows the canary in full mode (the scan works)'
        : 'no input the audit hook recorded holds the canary',
      () => {
        expect(recorded.length).toBeGreaterThan(8);
        const leaked = recorded.filter((r) => leaks(r.input)).map((r) => r.id);
        if (mode === 'full') expect(leaked.length).toBeGreaterThan(0);
        else expect(leaked).toEqual([]);
      },
    );
  });
