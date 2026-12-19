// The quality gate a draft round passes before the watcher reports it ready (watch.ts), run with cwd = the app and the
// round's files in the checkout: the app's guardrails (the Texo Oxlint rules) and type check on the files the round
// changed, the layer build (the watcher's deploy), then a render smoke of each changed page in a headless browser on
// the stage that serves the round. A failure says which check failed in plain words; the watcher hands its errors back
// to the builder before giving up. The layer guard (guard.ts, build.ts) is a check too: a page it refuses goes back to
// the builder the same way.
import { lintSources } from '@texo/eslint-plugin';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { chromium } from 'playwright';

export type GateCheck = 'guard' | 'lint' | 'types' | 'build' | 'render';

/** What breaking a guardrail (a Texo Oxlint rule) means, in the user's words, by its rule. */
const lintWords: Record<string, string> = {
  'texo/no-raw-px': "used a raw size instead of the theme's spacing",
  'texo/no-raw-colors': "used a raw color instead of the theme's colors",
  'texo/no-raw-html': "used raw HTML the app doesn't allow",
  'texo/allowed-imports': "used a library the app doesn't allow",
  'texo/no-foreign-network': 'reached a server outside the app',
};

/** What a layer guard refusal means, in the user's words, by its message. */
function guardWords(message: string) {
  if (/import "[^"]+" is not allowed/.test(message))
    return "used a library the app doesn't allow";
  if (/refused diff outside/.test(message))
    return 'tried to change files outside your own pages';
  if (/needs \{mine: true\}/.test(message))
    return 'read rows outside what you may see';
  return "used code the app doesn't allow";
}

/** The layer file a refusal or build error names (`users/<id>/Page.tsx`, `base/...`), relative to the app. */
const fileIn = (message: string) =>
  /(?:^|[\s/"'])((?:users\/[\w-]+|base)\/[\w.-]+)/.exec(message)?.[1] ?? null;

/**
 * A technical error as the user may read it behind Details: no stack frames (nor the bare "Error" line that heads
 * them), and no absolute paths (the app's own files relative to it, anything else by its file name).
 */
export function sanitize(text: string) {
  return text
    .split('\n')
    .filter((line) => !/^\s*(?:at\s|Error\s*$)/.test(line))
    .join('\n')
    .replaceAll(process.cwd() + '/', '')
    .replace(/(?<![\w.@+-])(?:\/[\w.@+-]+)+\/((?:users\/[\w-]+|base)\/)/g, '$1')
    .replace(/(?<![\w.@+-])(?:\/[\w.@+-]+){2,}\/([\w.@+-]+)/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 1200);
}

/**
 * A check the round did not pass: `errors` as the check reported them (what the builder gets back), `subject` what it
 * failed on in plain words ("the Overview page", "your chat"). The message is one plain clause for the user
 * ("the Techs page used code the app doesn't allow"); the errors go behind Details.
 */
export class GateFailure extends Error {
  constructor(
    readonly check: GateCheck,
    readonly errors: string[],
    readonly subject: string | null = null,
    message?: string,
  ) {
    const what = subject ?? 'it';
    super(
      message ??
        {
          guard: `${what} ${guardWords(errors[0] ?? '')}`,
          // A guardrailErrors line: `users/sam/Trucks.tsx:12 texo/no-raw-px: ...`.
          lint: `${what} ${lintWords[/^\S+:\d+ (\S+):/.exec(errors[0] ?? '')?.[1] ?? ''] ?? "broke one of the app's guardrails"}`,
          types: `${what} had a type error`,
          build: `${what} didn't build`,
          render: `${what} showed an error when it opened`,
        }[check],
    );
  }
  /** The same failure once `fixes` tries to fix it did not help. */
  after(fixes: number) {
    return new GateFailure(
      this.check,
      this.errors,
      this.subject,
      `${this.message}, even after ${fixes} tries to fix it`,
    );
  }
}

/**
 * A layer guard refusal from `run` (the builder's answer or the build) as a GateFailure about the file it names;
 * any other error as it is.
 */
export async function guarded<T>(
  subjectOf: (file: string) => string | null,
  run: () => Promise<T>,
): Promise<T> {
  try {
    return await run();
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (!message.includes('Layer guard:')) throw e;
    const file = fileIn(message);
    throw new GateFailure(
      'guard',
      [sanitize(message)],
      file && subjectOf(file),
    );
  }
}

/** A round that failed, as the user reads it: one plain clause, and the technical error for Details. */
export function explain(
  e: unknown,
  subjectOf: (file: string) => string | null,
): { text: string; details: string } {
  if (e instanceof GateFailure)
    return { text: e.message, details: sanitize(e.errors.join('\n')) };
  const message = sanitize(e instanceof Error ? e.message : String(e));
  if (message.includes('Layer guard:')) {
    const file = fileIn(message);
    return {
      text: `${(file && subjectOf(file)) ?? 'it'} ${guardWords(message)}`,
      details: message,
    };
  }
  if (/changed nothing|^No change$/.test(message))
    return { text: 'the builder changed nothing', details: '' };
  return { text: 'something went wrong while making it', details: message };
}

/** A failed check as the user reads it in a summary: "a type error". */
export const caught: Record<GateCheck, string> = {
  guard: "something the app doesn't allow",
  lint: "a break from the app's guardrails",
  types: 'a type error',
  build: 'a build error',
  render: 'an error on the page',
};
/** A check as the builder reads it when its attempt goes back: "did not pass the type check". */
export const checkWords: Record<GateCheck, string> = {
  guard: "the layer guard (the app's rules for pages, in the guide above)",
  lint: "the app's guardrails (its Oxlint rules, in the guide above)",
  types: 'the type check',
  build: 'the build',
  render: 'the render check in a browser',
};

/** The nearest `path` from the working directory up. */
export function findUp(path: string) {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    if (existsSync(join(dir, path))) return join(dir, path);
    if (dirname(dir) === dir) return null;
  }
}

/**
 * The app's type errors in `files` (paths relative to the app): `tsc --noEmit` on its tsconfig.json, errors elsewhere
 * left out (they were there before this round). Null when the app has no tsconfig.json or no `tsc` is installed.
 */
export function typeErrors(files: string[]): string[] | null {
  const tsc = findUp('node_modules/.bin/tsc');
  if (!existsSync('tsconfig.json') || !tsc) return null;
  try {
    execFileSync(
      tsc,
      ['--noEmit', '-p', 'tsconfig.json', '--pretty', 'false'],
      {
        encoding: 'utf8',
        stdio: 'pipe',
        timeout: 120000,
      },
    );
    return [];
  } catch (e) {
    const out = (e as { stdout?: string }).stdout ?? '';
    if (!out.trim()) throw e; // tsc itself failed
    const changed = new Set(files.map((f) => relative('.', f)));
    // `path(line,col): error TS1234: message`, continuation lines indented under it.
    const errors: string[] = [];
    let keep = false;
    for (const line of out.split('\n')) {
      const head = /^(.+?)\(\d+,\d+\): error TS\d+: /.exec(line);
      if (head) {
        keep = changed.has(relative('.', head[1]!));
        if (keep) errors.push(line.trim());
      } else if (keep && line.trim())
        errors[errors.length - 1] += ' ' + line.trim();
    }
    return errors;
  }
}

/**
 * The app's guardrails on `files` (paths relative to the app, `.ts`/`.tsx` layer files): every Texo Oxlint rule, as
 * the app's own "every page passes the guardrails" test runs them (`lintSources`, `api` = the app's API module). One
 * `path:line rule: message` per violation (a syntax error's rule is `syntax`).
 */
export async function guardrailErrors(
  files: { path: string; source: string }[],
  api: string,
): Promise<string[]> {
  if (!files.length) return [];
  const results = await lintSources(
    files.map((f) => ({ source: f.source, filename: f.path })),
    { api: [api] },
  );
  return results.flatMap((r, i) =>
    r.messages.map(
      (m) =>
        `${files[i]!.path}:${m.line} ${m.ruleId ?? 'syntax'}: ${m.message}`,
    ),
  );
}

/** One page to open in the render smoke: its title and URL path; `chat` opens the Ask AI panel there too. */
export type SmokePage = { title: string; path: string; chat?: boolean };
/** What the render smoke opens: `pages` as `user` on the stage at `origin`, the user's layer from `build`. */
type SmokeTarget = {
  origin: string;
  build: string;
  user: string;
  pages: SmokePage[];
  onPage?: (page: SmokePage) => unknown;
};
/** A render smoke: the first page that failed, or null. */
export type RenderSmoke = (target: SmokeTarget) => Promise<GateFailure | null>;

/**
 * Opens each page as `user` on the stage at `origin`, with the user's layer module answered by the build at `build`
 * (the round's preview), in headless Chromium (muted). A page fails on a console error, an uncaught error, the
 * layer's error boundary, "Page not found", or the chat falling back to the base chat. Answers the first failure.
 */
export const renderSmoke: RenderSmoke = async ({
  origin,
  build,
  user,
  pages,
  onPage,
}) => {
  const browser = await chromium.launch({ args: ['--mute-audio'] });
  try {
    const context = await browser.newContext();
    await context.addInitScript((id) => localStorage.setItem('user', id), user);
    // The shell imports /u/<user>.js; the round's build answers (a redirect, so its own imports resolve from there).
    await context.route(`${origin}/u/${user}.js*`, (route) =>
      route.fulfill({
        status: 302,
        headers: { location: `${build}/u/${user}.js` },
      }),
    );
    for (const page of pages) {
      await onPage?.(page);
      const tab = await context.newPage();
      const errors: string[] = [];
      // React logs a format string with its arguments: read it as one line.
      tab.on('console', (m) => {
        if (m.type() === 'error')
          errors.push(
            m
              .text()
              .replace(/%[sdifoOc]/g, '')
              .replace(/\s+/g, ' ')
              .trim(),
          );
      });
      tab.on('pageerror', (e) => errors.push(e.message));
      await tab.goto(origin + page.path, { waitUntil: 'load', timeout: 30000 });
      await tab
        .waitForLoadState('networkidle', { timeout: 10000 })
        .catch(() => {
          // a page that keeps polling still renders
        });
      // What the page itself shows goes first: it is what the user would have seen.
      const failed = tab
        .getByRole('alert')
        .filter({ hasText: 'This page failed to render' });
      if (await failed.count())
        errors.unshift(
          (await failed.first().innerText())
            .replace('This page failed to render', '')
            .replace(/\s+/g, ' ')
            .trim() || 'This page failed to render',
        );
      if (await tab.getByText('Page not found').count())
        errors.unshift(`Page not found at ${page.path}`);
      if (page.chat) {
        await tab.getByRole('button', { name: 'Ask AI', exact: true }).click();
        await tab.waitForTimeout(1000);
        if (await tab.getByText('Your assistant could not load').count())
          errors.push(
            (await tab
              .getByRole('alert')
              .filter({ hasText: 'Your assistant could not load' })
              .textContent()) ?? 'The chat could not load',
          );
      }
      await tab.close();
      if (errors.length)
        return new GateFailure(
          'render',
          [...new Set(errors)].map((e) => e.slice(0, 500)),
          page.chat ? 'your chat' : `the ${page.title} page`,
        );
    }
    return null;
  } finally {
    await browser.close();
  }
};
