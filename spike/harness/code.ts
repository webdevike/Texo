// Code path: today's builder through the real local stage (`texo dev` in ../base/examples/fuel).
// usage: bun harness/code.ts <label> <prompt> [--revise]   (revise = a text round on dana's current draft, as chat.ts does)
import { Database } from 'bun:sqlite';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';

const origin = 'http://127.0.0.1:8833';
const fuel = new URL('../base/examples/fuel/', import.meta.url).pathname;
const [label, prompt] = process.argv.slice(2);
const revise = process.argv.includes('--revise');
const user = 'dana';
const call = async (path: string, body?: object) => {
  const r = await fetch(origin + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-User': user, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!r.ok) throw Error(`${path} ${r.status} ${await r.text()}`);
  return r.json() as Promise<Job>;
};

type Job = { id: string; state: string; step?: string; activity?: string; error?: string; url?: string };
const t0 = performance.now();
let id: string;
if (revise) {
  const db = new Database(fuel + '.texo/local.sqlite');
  const row = db
    .query("SELECT id FROM changes WHERE user=? AND state='preview' ORDER BY rowid DESC LIMIT 1")
    .get(user) as { id: string };
  db.query("UPDATE changes SET state='revising', revision=?, step=NULL, activity=NULL WHERE id=?").run(prompt, row.id);
  db.close();
  id = row.id;
} else id = (await call('/api/new', { prompt })).id;

const events: { t: number; state: string; step?: string; activity?: string }[] = [];
let last = '';
let job: Job;
for (;;) {
  job = await call('/api/' + id);
  const sig = `${job.state}|${job.step ?? ''}|${job.activity ?? ''}`;
  if (sig !== last) {
    last = sig;
    events.push({ t: +((performance.now() - t0) / 1000).toFixed(2), state: job.state, step: job.step, activity: job.activity });
    console.log(events.at(-1));
  }
  if (job.state === 'preview' && (!revise || events.some((e) => e.state === 'revising')) && events.length > 1) break;
  if (['failed', 'live', 'discarded'].includes(job.state)) break;
  await Bun.sleep(200);
}
const ready = (performance.now() - t0) / 1000;
// Output size: the draft's files as the watcher kept them (git diff of the layer against HEAD in the draft ref is
// not exposed; the watcher writes the agent input next to the draft). We measure the layer files in the build.
mkdirSync(new URL('../runs/', import.meta.url).pathname, { recursive: true });
const out = { label, path: 'code', prompt, id, ready: +ready.toFixed(2), state: job.state, error: job.error, url: job.url, events };
writeFileSync(new URL(`../runs/${label}.json`, import.meta.url).pathname, JSON.stringify(out, null, 2));
appendFileSync(new URL('../runs/log.jsonl', import.meta.url).pathname, JSON.stringify({ label, ready: out.ready, state: job.state }) + '\n');
console.log('READY', out.ready, job.state, job.url, job.error ?? '');
