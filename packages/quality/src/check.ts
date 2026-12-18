import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import type { Browser, Page } from 'playwright';
import { measure } from './measure.ts';
import { CHECKS } from './types.ts';
import type { CheckOptions, QualityIssue, QualityReport } from './types.ts';

const SEVERITY_ORDER = { error: 0, warning: 1 } as const;

/** Measures the page as it is rendered now (it never navigates, resizes or scrolls). */
export async function checkPage(
  page: Page,
  options: CheckOptions = {},
): Promise<QualityReport> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const issues = await page.evaluate(measure, {
    checks: options.checks ?? CHECKS,
    scope: options.scope ?? null,
    spacingScale: options.spacingScale ?? null,
  });
  issues.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      CHECKS.indexOf(a.check) - CHECKS.indexOf(b.check) ||
      a.box.y - b.box.y ||
      a.box.x - b.box.x,
  );
  const error = issues.filter((i) => i.severity === 'error').length;
  return {
    url: page.url(),
    issues,
    counts: { error, warning: issues.length - error },
  };
}

export interface CheckUrlOptions extends CheckOptions {
  viewport?: { width: number; height: number };
  /** A selector to wait for, or milliseconds to wait, after the page settles. */
  waitFor?: string | number;
  /** Reuse an open browser (the CLI shares one across URLs); otherwise one is launched and closed. */
  browser?: Browser;
}

/**
 * Turns what a person types into a loadable URL: a file path becomes file://, and a hand-written
 * `data:text/html,...` gets its payload encoded so `#` and `%` in it are content, not a fragment.
 */
export function normalizeUrl(input: string): string {
  if (input.startsWith('data:')) {
    const comma = input.indexOf(',');
    if (comma < 0 || input.slice(0, comma).endsWith(';base64')) return input;
    let payload = input.slice(comma + 1);
    try {
      payload = decodeURIComponent(payload);
    } catch {
      // Not percent-encoded: take it literally.
    }
    return `${input.slice(0, comma)},${encodeURIComponent(payload)}`;
  }
  if (!/^[a-z][a-z\d+.-]*:/i.test(input) && existsSync(input))
    return pathToFileURL(resolve(input)).href;
  return input;
}

/** Launches chromium, loads `url`, waits for network idle and fonts, runs every check and closes. */
export async function checkUrl(
  url: string,
  options: CheckUrlOptions = {},
): Promise<QualityReport> {
  const {
    viewport = { width: 1280, height: 800 },
    waitFor,
    browser: shared,
    ...checkOptions
  } = options;
  const browser = shared ?? (await chromium.launch());
  const context = await browser.newContext({ viewport });
  try {
    const page = await context.newPage();
    await page.goto(normalizeUrl(url), { waitUntil: 'networkidle' });
    // Measure the settled page: finite transitions (a color scheme fading in) end first.
    await page.waitForFunction(() =>
      document
        .getAnimations()
        .every(
          (a) =>
            a.playState !== 'running' ||
            a.effect?.getTiming().iterations === Infinity,
        ),
    );
    if (typeof waitFor === 'string') await page.waitForSelector(waitFor);
    else if (typeof waitFor === 'number') await page.waitForTimeout(waitFor);
    const report = await checkPage(page, checkOptions);
    return { ...report, url };
  } finally {
    await context.close();
    if (!shared) await browser.close();
  }
}

const COLORS: Record<QualityIssue['severity'], string> = {
  error: '#e03131',
  warning: '#f08c00',
};

/** Saves a full-page screenshot to `path` with a box and label over each issue; returns the PNG. */
export async function annotate(
  page: Page,
  issues: readonly QualityIssue[],
  path: string,
): Promise<Buffer> {
  const marks = issues.map((i) => ({
    ...i.box,
    color: COLORS[i.severity],
    label: i.check,
  }));
  await page.evaluate((list) => {
    const layer = document.createElement('div');
    layer.id = 'texo-quality-annotations';
    layer.style.cssText =
      'position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none';
    for (const m of list) {
      const box = document.createElement('div');
      box.style.cssText = `position:absolute;left:${m.x}px;top:${m.y}px;width:${m.width}px;height:${m.height}px;outline:2px solid ${m.color};outline-offset:1px`;
      const tag = document.createElement('span');
      tag.textContent = m.label;
      tag.style.cssText = `position:absolute;left:-3px;bottom:100%;margin-bottom:3px;padding:1px 4px;font:600 11px/1.3 system-ui,sans-serif;white-space:nowrap;color:#fff;background:${m.color}`;
      box.appendChild(tag);
      layer.appendChild(box);
    }
    // On <html>, so positions are page coordinates even when <body> is positioned.
    document.documentElement.appendChild(layer);
  }, marks);
  try {
    return await page.screenshot({ path, fullPage: true });
  } finally {
    await page.evaluate(() =>
      document.getElementById('texo-quality-annotations')?.remove(),
    );
  }
}

/**
 * File name for a component's visual regression snapshot in one theme preset, for `toHaveScreenshot`:
 * `snapshotName('TexoStat', 'calm')` is `texo-stat--calm.png`.
 */
export function snapshotName(component: string, preset: string): string {
  const slug = (s: string) =>
    s
      .replace(/([a-z\d])([A-Z])/g, '$1-$2')
      .toLowerCase()
      .replace(/[^a-z\d]+/g, '-')
      .replace(/^-|-$/g, '');
  return `${slug(component)}--${slug(preset)}.png`;
}
