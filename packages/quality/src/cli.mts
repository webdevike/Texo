#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { checkUrl, formatReport } from './index.ts';
import type { QualityReport } from './index.ts';

const USAGE = `texo-quality <url|file...> [--json] [--viewport 1280x800] [--max-warnings N]

Measures each page for overlaps, clipped text, contrast, spacing drift, tiny targets and
horizontal overflow. Exits 1 on any error, or when warnings exceed --max-warnings.`;

function readArgs() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        json: { type: 'boolean', default: false },
        viewport: { type: 'string', default: '1280x800' },
        'max-warnings': { type: 'string' },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (err) {
    console.error(`${(err as Error).message}\n\n${USAGE}`);
    process.exit(2);
  }
}

const { values, positionals } = readArgs();
const size = /^(\d+)x(\d+)$/.exec(values.viewport);
const maxWarnings =
  values['max-warnings'] === undefined
    ? Infinity
    : Number(values['max-warnings']);
const validMax =
  maxWarnings === Infinity ||
  (Number.isInteger(maxWarnings) && maxWarnings >= 0);
if (values.help || !positionals.length || !size || !validMax) {
  console.error(USAGE);
  process.exit(values.help ? 0 : 2);
}

const viewport = { width: Number(size[1]), height: Number(size[2]) };
const browser = await chromium.launch();
const reports: QualityReport[] = [];
try {
  for (const url of positionals) {
    const report = await checkUrl(url, { viewport, browser });
    reports.push(report);
    if (!values.json) console.log(formatReport(report));
  }
} finally {
  await browser.close();
}

if (values.json) console.log(JSON.stringify(reports, null, 2));
const errors = reports.reduce((n, r) => n + r.counts.error, 0);
const warnings = reports.reduce((n, r) => n + r.counts.warning, 0);
// exitCode, not exit(): exit() can cut off large JSON still being written to a pipe.
process.exitCode = errors > 0 || warnings > maxWarnings ? 1 : 0;
