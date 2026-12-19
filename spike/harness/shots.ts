// Screenshots of both paths as Dana, headless and muted. Also times a spec page from navigation to its block drawn.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '../repo/packages/quality/node_modules/playwright';

const here = (p: string) => new URL('../' + p, import.meta.url).pathname;
const run = (l: string) => JSON.parse(readFileSync(here(`runs/${l}.json`), 'utf8'));
const code = 'http://127.0.0.1:8833',
  spec = 'http://127.0.0.1:8834';
mkdirSync(here('shots'), { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => localStorage.setItem('user', 'dana'));
const page = await ctx.newPage();
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

const shot = async (name: string, url: string, wait: string) => {
  const t0 = Date.now();
  await page.goto(url);
  await page.waitForSelector(wait, { timeout: 20000 }).catch(() => errors.push(name + ': no ' + wait));
  await page.waitForTimeout(800); // charts animate in
  const ms = Date.now() - t0;
  await page.screenshot({ path: here(`shots/${name}.png`), fullPage: true });
  console.log(name, ms + 'ms', url);
  return ms;
};
const timings: Record<string, number> = {};
const table = 'table tbody tr',
  chart = '.recharts-bar-rectangle, .recharts-surface';
// A code-path draft: the base shell with Dana's layer module swapped for the draft's kept build (what "New" shows).

const draft = async (name: string, path: string, wait: string) => {
  const build = run(name).url.replace('/v/', '');
  await page.route('**/u/dana.js', (r) =>
    r.fulfill({ status: 302, headers: { location: `${code}/v/${build}/u/dana.js` } }),
  );
  const ms = await shot(name, `${code}${path}`, wait);
  await page.unroute('**/u/dana.js');
  return ms;
};
timings['code-a'] = await draft('code-a', '/scores', table);
timings['code-c'] = await draft('code-c', '/scores', table);
timings['code-b'] = await draft('code-b', '/overview', chart);
timings['base-trucks'] = await shot('base-trucks', `${spec}/trucks`, table);
timings['base-overview'] = await shot('base-overview', `${spec}/overview`, chart);
for (const l of ['spec-a', 'spec-c', 'sonnet-a', 'sonnet-c'])
  timings[l] = await shot(l, `${spec}/trucks?spec=${l}`, '[data-texo="page"] table tbody tr');
for (const l of ['spec-b', 'sonnet-b']) timings[l] = await shot(l, `${spec}/overview?spec=${l}`, chart);
// Streaming frames of spec-a: what the user sees as the model writes.
const a = run('spec-a');
for (const [n, t] of [['1-shell', a.firstShell + 0.5], ['2-mid', (a.firstShell + a.firstBlock) / 2], ['3-block', a.firstBlock], ['4-done', a.done]] as const)
  await shot(`stream-spec-a-${n}`, `${spec}/trucks?spec=spec-a&at=${t}`, '[data-texo="page"]');
// The new block itself, scrolled into view (the page scrolls inside the shell).
const focus = async (name: string, url: string, text: string, route?: string) => {
  if (route) await page.route('**/u/dana.js', (r) => r.fulfill({ status: 302, headers: { location: `${code}/v/${route}/u/dana.js` } }));
  await page.goto(url);
  const el = page.getByText(text, { exact: true }).first();
  await el.waitFor({ timeout: 20000 }).catch(() => errors.push(name + ': no ' + text));
  await el.scrollIntoViewIfNeeded();
  await el.evaluate((n) => n.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(1000);
  await page.screenshot({ path: here(`shots/${name}-focus.png`) });
  if (route) await page.unroute('**/u/dana.js');
};
await focus('code-b', `${code}/overview`, 'Overpaid per truck', run('code-b').url.replace('/v/', ''));
await focus('spec-b', `${spec}/overview?spec=spec-b`, 'Overpaid per truck');
await focus('sonnet-b', `${spec}/overview?spec=sonnet-b`, 'Overpaid per truck');
await focus('code-c', `${code}/scores`, 'All trucks', run('code-c').url.replace('/v/', ''));
await focus('code-c-top', `${code}/scores`, 'Truck scores', run('code-c').url.replace('/v/', ''));
writeFileSync(here('shots/timings.json'), JSON.stringify({ timings, errors }, null, 2));
console.log(errors.length ? errors.join('\n') : 'no page errors');
await browser.close();
