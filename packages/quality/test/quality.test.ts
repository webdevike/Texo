import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  annotate,
  checkPage,
  normalizeUrl,
  snapshotName,
} from '../src/index.ts';
import type { CheckOptions, QualityReport } from '../src/index.ts';

const fixture = (name: string) =>
  fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
const page$ = (body: string, head = '') =>
  `<!doctype html><html><head><meta name="viewport" content="width=device-width">${head}<style>body{margin:0;font:16px/1.5 sans-serif;color:#212529;background:#fff}</style></head><body>${body}</body></html>`;

let browser: Browser;
let page: Page;
beforeAll(async () => {
  browser = await chromium.launch();
}, 60_000);
afterAll(() => browser?.close());
beforeEach(async () => {
  page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  return () => page.close();
});

async function check(
  html: string,
  options?: CheckOptions,
): Promise<QualityReport> {
  await page.setContent(html);
  return checkPage(page, options);
}
const checksOf = (r: QualityReport) => [
  ...new Set(r.issues.map((i) => i.check)),
];

describe('a clean page', () => {
  it('reports nothing on a Mantine-like layout with intended layering', async () => {
    const report = await check(readFileSync(fixture('clean.html'), 'utf8'));
    expect(report.issues).toEqual([]);
  });
});

describe('overlap', () => {
  it('catches text pushed over other text', async () => {
    const report = await check(
      page$(
        '<p>Monthly revenue</p><p style="position:relative;top:-36px">Quarterly revenue</p>',
      ),
    );
    expect(checksOf(report)).toEqual(['overlap']);
    expect(report.issues).toHaveLength(1);
    expect(report.issues[0]).toMatchObject({
      severity: 'error',
      text: 'Quarterly revenue',
    });
  });

  it('catches a control laid over another control', async () => {
    const report = await check(
      page$(
        '<div style="display:flex"><button style="width:100px;height:36px">Save</button><button style="width:100px;height:36px;position:relative;left:-40px">Cancel</button></div>',
      ),
    );
    expect(checksOf(report)).toEqual(['overlap']);
  });

  it('catches a stacked avatar hiding the initials of the one under it, not a gentle overlap', async () => {
    const group = (overlap: number) =>
      page$(
        `<div style="display:flex">${['DO', 'ML']
          .map(
            (t, i) =>
              `<div style="width:38px;height:38px;border-radius:50%;background:#e7f5ff;display:flex;align-items:center;justify-content:center;font-size:15px;${i ? `margin-left:-${overlap}px` : ''}">${t}</div>`,
          )
          .join('')}</div>`,
      );
    const deep = await check(group(14));
    expect(deep.issues).toMatchObject([{ check: 'overlap', text: 'ML' }]);
    expect((await check(group(6))).issues).toEqual([]);
  });

  it('lets popovers and pinned badges float over content', async () => {
    const report = await check(
      page$(`<div style="position:relative;padding:16px"><p>Invoices due this week</p>
        <div role="dialog" style="position:absolute;top:8px;left:8px;padding:12px;background:#fff;border:1px solid #ccc"><button style="height:36px">Close dialog</button></div></div>`),
    );
    expect(report.issues).toEqual([]);
  });
});

describe('clipped-text', () => {
  it('catches text cut off by overflow hidden', async () => {
    const report = await check(
      page$(
        '<div style="width:120px;white-space:nowrap;overflow:hidden">This label is far too long to fit</div>',
      ),
    );
    expect(checksOf(report)).toEqual(['clipped-text']);
    expect(report.issues[0].severity).toBe('error');
  });

  it('warns on an ellipsis only when the full text is not available', async () => {
    const truncate =
      'width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    const bare = await check(
      page$(`<div style="${truncate}">Northwind Traders International</div>`),
    );
    expect(bare.issues).toMatchObject([
      { check: 'clipped-text', severity: 'warning' },
    ]);
    const titled = await check(
      page$(
        `<div style="${truncate}" title="Northwind Traders International">Northwind Traders International</div>`,
      ),
    );
    expect(titled.issues).toEqual([]);
  });

  it('accepts a collapsed "show more" region and off-screen carousel slides', async () => {
    const note =
      'Harbor Energy agreed to credit the December overcharge. '.repeat(6);
    const spoiler = await check(
      page$(
        `<button style="height:32px" aria-expanded="false" aria-controls="note">Show more</button><div id="note" style="width:240px;max-height:48px;overflow:hidden">${note}</div>`,
      ),
    );
    expect(spoiler.issues).toEqual([]);
    const carousel = await check(
      page$(
        `<section aria-roledescription="carousel"><div style="width:240px;overflow:hidden"><div style="display:flex;width:720px"><p style="flex:0 0 240px">Depot north</p><p style="flex:0 0 240px">Depot south</p><p style="flex:0 0 240px">Depot east</p></div></div></section>`,
      ),
    );
    expect(carousel.issues).toEqual([]);
  });
});

describe('contrast', () => {
  it('fails #999 on #fff body text', async () => {
    const report = await check(
      page$('<p style="color:#999">Due in 3 days</p>'),
    );
    expect(checksOf(report)).toEqual(['contrast']);
    expect(report.issues[0].detail).toContain('2.85:1');
  });

  it('passes a large bold title at 3.2:1', async () => {
    const report = await check(
      page$(
        '<h1 style="margin:0;font-size:20px;font-weight:700;color:#8f8f8f">Overview</h1>',
      ),
    );
    expect(report.issues).toEqual([]);
  });

  it('fails the same 3.2:1 color on normal-size text', async () => {
    const report = await check(
      page$('<p style="font-size:16px;color:#8f8f8f">Overview</p>'),
    );
    expect(checksOf(report)).toEqual(['contrast']);
  });

  it('reads color-mix colors and composites translucent backgrounds', async () => {
    // color-mix computes to color(srgb ...); 25% of #212529 into white is about #c8c9c9 (1.6:1).
    const mixed = await check(
      page$(
        '<p style="color:color-mix(in srgb, #212529 25%, white)">Muted</p>',
      ),
    );
    expect(checksOf(mixed)).toEqual(['contrast']);
    // White text on 20% black over white sits on #cccccc: 1.6:1.
    const glass = await check(
      page$(
        '<div style="background:rgba(0,0,0,0.2);padding:8px"><p style="margin:0;color:#fff">Glass</p></div>',
      ),
    );
    expect(checksOf(glass)).toEqual(['contrast']);
    // The same text on 80% black passes.
    const dark = await check(
      page$(
        '<div style="background:rgba(0,0,0,0.8);padding:8px"><p style="margin:0;color:#fff">Dark</p></div>',
      ),
    );
    expect(dark.issues).toEqual([]);
  });

  it('skips disabled controls and aria-hidden text', async () => {
    const report = await check(
      page$(
        '<button disabled style="color:#ccc;background:#fff;height:36px">Off</button><p aria-hidden="true" style="color:#eee">watermark</p>',
      ),
    );
    expect(report.issues).toEqual([]);
  });
});

describe('spacing', () => {
  it('reports a gap container whose children are unevenly spaced', async () => {
    const report = await check(
      page$(
        '<div class="list" style="display:flex;flex-direction:column;gap:16px"><div>One</div><div style="margin-bottom:16px">Two</div><div>Three</div></div>',
      ),
    );
    expect(report.issues).toMatchObject([
      { check: 'spacing', severity: 'warning', selector: 'div.list' },
    ]);
  });

  it('accepts a child pushed to the end with an auto margin', async () => {
    const report = await check(
      page$(
        '<div style="display:flex;gap:16px;width:600px"><span>Invoices</span><span>Customers</span><span style="margin-left:auto">Settings</span></div>',
      ),
    );
    expect(report.issues).toEqual([]);
  });

  it('reports margins off the page spacing scale', async () => {
    const vars =
      '<style>:root{--mantine-spacing-xs:10px;--mantine-spacing-sm:12px;--mantine-spacing-md:16px}</style>';
    const report = await check(
      page$(
        '<p style="margin:0">Title</p><p style="margin:13px 0 0">Body</p>',
        vars,
      ),
    );
    expect(report.issues).toMatchObject([
      { check: 'spacing', severity: 'warning' },
    ]);
    expect(report.issues[0].detail).toContain('13px margin-top');
    const onScale = await check(
      page$(
        '<p style="margin:0">Title</p><p style="margin:4px 0 0">Body</p>',
        vars,
      ),
    );
    expect(onScale.issues).toEqual([]); // 4px is the 2xs step even when the page does not define it
  });
});

describe('tiny-target', () => {
  it('warns on a 16x16 button', async () => {
    const report = await check(
      page$(
        '<button aria-label="Remove" style="width:16px;height:16px;padding:0"></button>',
      ),
    );
    expect(report.issues).toMatchObject([
      { check: 'tiny-target', severity: 'warning' },
    ]);
  });
});

describe('horizontal-overflow', () => {
  it('reports the element that makes the page scroll sideways', async () => {
    const report = await check(
      page$('<div class="wide" style="width:2000px;height:10px"></div>'),
    );
    expect(report.issues).toMatchObject([
      { check: 'horizontal-overflow', severity: 'error', selector: 'div.wide' },
    ]);
  });
});

describe('annotate', () => {
  it('saves a screenshot and leaves the page as it was', async () => {
    const report = await check(
      page$('<p style="color:#999">Due in 3 days</p>'),
    );
    const path = join(
      mkdtempSync(join(tmpdir(), 'texo-quality-')),
      'annotated.png',
    );
    const png = await annotate(page, report.issues, path);
    expect(readFileSync(path).subarray(0, 4)).toEqual(png.subarray(0, 4));
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect(await page.locator('#texo-quality-annotations').count()).toBe(0);
    expect((await checkPage(page)).issues).toEqual(report.issues);
  });
});

describe('helpers', () => {
  it('keeps # and % inside a hand-written data URL as content', () => {
    expect(normalizeUrl('data:text/html,<p style="color:#aaa">100%</p>')).toBe(
      `data:text/html,${encodeURIComponent('<p style="color:#aaa">100%</p>')}`,
    );
  });

  it('names snapshots by component and preset', () => {
    expect(snapshotName('TexoStat', 'calm')).toBe('texo-stat--calm.png');
  });
});

describe('cli', () => {
  const run = (...args: string[]) =>
    promisify(execFile)(process.execPath, [
      fileURLToPath(new URL('../src/cli.mts', import.meta.url)),
      ...args,
    ]).then(
      (r) => ({ code: 0, stdout: r.stdout }),
      (e: { code: number; stdout: string }) => ({
        code: e.code,
        stdout: e.stdout,
      }),
    );

  it('exits 1 and prints the contrast issue for a low-contrast data URL', async () => {
    const { code, stdout } = await run(
      'data:text/html,<p style="color:#aaa">low</p>',
    );
    expect(code).toBe(1);
    expect(stdout).toMatch(/error\s+contrast\s+p\s+"low"/);
  }, 30_000);

  it('exits 0 on a clean file and emits JSON reports', async () => {
    const { code, stdout } = await run(fixture('clean.html'), '--json');
    expect(code).toBe(0);
    expect(JSON.parse(stdout)).toMatchObject([
      { counts: { error: 0, warning: 0 } },
    ]);
  }, 30_000);
});
