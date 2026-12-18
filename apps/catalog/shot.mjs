import { chromium } from '@playwright/test';
const [url, out, w = '1440', h = '1000', full = '1'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = [];
p.on('pageerror', (e) => errs.push(String(e)));
p.on('console', (m) => {
  if (m.type() === 'error') errs.push(m.text());
});
await p.goto(url, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(500);
await p.screenshot({ path: out, fullPage: full === '1' });
console.log(
  JSON.stringify({
    errors: errs.slice(0, 10),
    exampleErrors: await p.locator('[data-example-error]').allTextContents(),
  }),
);
await b.close();
