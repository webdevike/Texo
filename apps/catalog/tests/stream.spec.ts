import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { TEXO_PRESETS } from '@texo/tokens';

// While the canned reply streams token by token, every animation frame is checked: no raw markdown
// markers on screen (outside code) and no element replaced inside a finished block (no flicker).
// STREAM_PROOF_DIR=<dir> also saves a video and frames of the calm run.
const proofDir = process.env.STREAM_PROOF_DIR;

interface StreamCheck {
  frames: number;
  updates: number;
  raw: string[];
  replaced: string[];
  shift: number;
}
declare global {
  interface Window {
    streamCheck: StreamCheck;
  }
}
interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

for (const preset of TEXO_PRESETS) {
  test(`streaming demo in ${preset}`, async ({ browser }) => {
    test.setTimeout(180_000);
    const record = proofDir && preset === 'calm';
    if (record) mkdirSync(join(proofDir, 'frames'), { recursive: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      ...(record
        ? { recordVideo: { dir: proofDir, size: { width: 1280, height: 900 } } }
        : {}),
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(
      `/stream.html?preset=${preset}&autoplay=0&speed=${record ? 60 : 240}`,
      { waitUntil: 'networkidle' },
    );
    await page.evaluate(() => document.fonts.ready);

    await page.evaluate(() => {
      const check: StreamCheck = {
        frames: 0,
        updates: 0,
        raw: [],
        replaced: [],
        shift: 0,
      };
      window.streamCheck = check;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as LayoutShift[])
          if (!e.hadRecentInput) check.shift += e.value;
      }).observe({ type: 'layout-shift', buffered: false });
      const scan = () => {
        for (const root of document.querySelectorAll('[data-markdown]')) {
          const copy = root.cloneNode(true) as Element;
          copy
            .querySelectorAll('[data-language], code')
            .forEach((c) => c.remove());
          const text = copy.textContent ?? '';
          const raw = text.match(/\*\*|__|~~|\]\(|\|\s*:?-{3}|^#{1,6}\s|`/m);
          if (raw)
            check.raw.push(
              `"${raw[0]}" in ...${text.slice(Math.max(0, (raw.index ?? 0) - 40), (raw.index ?? 0) + 20)}`,
            );
        }
      };
      const message = document.querySelector('[data-stream-message]')!;
      new MutationObserver((records) => {
        // Every committed update, painted or not.
        check.updates += 1;
        scan();
        for (const r of records) {
          if (
            ![...r.removedNodes].some((n) => n.nodeType === Node.ELEMENT_NODE)
          )
            continue;
          const root = (r.target as Element).closest?.('[data-markdown]');
          if (!root) continue;
          let block = r.target as Element;
          while (block.parentElement && block.parentElement !== root)
            block = block.parentElement;
          const index = [...root.children].indexOf(block);
          // The streaming tail is the last block (and the one before it while it ends).
          if (index >= 0 && index < root.children.length - 2)
            check.replaced.push(
              `block ${index} of ${root.children.length}: ${block.textContent?.slice(0, 60)}`,
            );
        }
      }).observe(message, {
        childList: true,
        characterData: true,
        subtree: true,
      });
      const frame = () => {
        check.frames += 1;
        scan();
        if (document.querySelector('[data-stream-state="streaming"]'))
          requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });

    await page.getByRole('button', { name: 'Play' }).click();
    if (record) {
      for (let i = 0; i < 8; i += 1) {
        await page.waitForTimeout(i === 0 ? 500 : 1100);
        await page.screenshot({
          path: join(proofDir, 'frames', `frame-${i}.png`),
        });
      }
    }
    await expect(page.locator('[data-stream-state="done"]')).toBeVisible({
      timeout: 150_000,
    });
    if (record)
      await page.screenshot({
        path: join(proofDir, 'frames', 'frame-done.png'),
      });

    const check = await page.evaluate(() => window.streamCheck);
    console.log(
      `${preset}: ${check.updates} updates and ${check.frames} frames checked, layout shift ${check.shift.toFixed(4)}`,
    );
    expect(check.updates).toBeGreaterThan(300);
    expect(check.raw, 'raw markdown on screen').toEqual([]);
    expect(check.replaced, 'elements replaced in finished blocks').toEqual([]);
    expect(errors).toEqual([]);
    // The finished reply renders everything it streamed.
    await expect(
      page.locator('[data-stream-message] table tbody tr'),
    ).toHaveCount(3);
    await expect(
      page.locator('[data-stream-message] [data-language="sql"]'),
    ).toBeVisible();
    await context.close();
  });
}
