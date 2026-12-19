// The quality gate a draft round passes before the watcher reports it ready (watch.ts), run with cwd = the app and the
// round's files in the checkout: the app's type check on the files the round changed, the layer build (the watcher's
// deploy), then a render smoke of each changed page in a headless browser on the stage that serves the round. A
// failure says which check failed in plain words; the watcher hands its errors back to the builder before giving up.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { chromium } from 'playwright';

export type GateCheck = 'types' | 'build' | 'render';

/**
 * A check the round did not pass: `errors` as the check reported them (what the builder gets back), `subject` what it
 * failed on in plain words ("the Overview page", "your chat"). The message says it plainly, with the first error's gist.
 */
export class GateFailure extends Error {
  constructor(
    readonly check: GateCheck,
    readonly errors: string[],
    subject: string | null = null,
  ) {
    const what = subject ?? 'it';
    // `path(1,2): error TS2339: Property ...` reads as its message.
    const gist = (errors[0] ?? '')
      .replace(/^.+?\(\d+,\d+\): error TS\d+: /, '')
      .slice(0, 160);
    super(
      {
        types: `${what} did not pass the type check`,
        build: `${what} did not build`,
        render: `${what} showed an error when it opened`,
      }[check] + (gist ? ` (${gist})` : ''),
    );
  }
}

/** A failed check as the user reads it in a summary: "a type error". */
export const caught: Record<GateCheck, string> = {
  types: 'a type error',
  build: 'a build error',
  render: 'an error on the page',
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

/** One page to open in the render smoke: its title and URL path; `chat` opens the Ask AI panel there too. */
export type SmokePage = { title: string; path: string; chat?: boolean };
/** What the render smoke opens: `pages` as `user` on the stage at `origin`, the user's layer from `build`. */
export type SmokeTarget = {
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
