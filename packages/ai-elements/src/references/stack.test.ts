import { describe, expect, it } from 'vitest';

import { formatTexoStackFrame, parseTexoStack } from './stack';

describe('parseTexoStack', () => {
  it('parses a V8 stack with app, async, constructor and node_modules frames', () => {
    const stack = `TypeError: Cannot read properties of undefined (reading 'total')
    at formatInvoice (/srv/audit/app/lib/billing.ts:42:31)
    at async runReport (file:///srv/audit/jobs/report.mjs:18:5)
    at new InvoiceReport (/srv/audit/jobs/invoice-report.ts:7:12)
    at renderWithHooks (/srv/audit/node_modules/react-dom/cjs/react-dom.development.js:14985:18)
    at process.processTicksAndRejections (node:internal/process/task_queues:95:5)`;
    expect(parseTexoStack(stack)).toEqual({
      name: 'TypeError',
      message: "Cannot read properties of undefined (reading 'total')",
      frames: [
        {
          fn: 'formatInvoice',
          file: '/srv/audit/app/lib/billing.ts',
          line: 42,
          column: 31,
        },
        {
          fn: 'runReport',
          file: 'file:///srv/audit/jobs/report.mjs',
          line: 18,
          column: 5,
        },
        {
          fn: 'new InvoiceReport',
          file: '/srv/audit/jobs/invoice-report.ts',
          line: 7,
          column: 12,
        },
        {
          fn: 'renderWithHooks',
          file: '/srv/audit/node_modules/react-dom/cjs/react-dom.development.js',
          line: 14985,
          column: 18,
          internal: true,
        },
        {
          fn: 'process.processTicksAndRejections',
          file: 'node:internal/process/task_queues',
          line: 95,
          column: 5,
          internal: true,
        },
      ],
    });
  });

  it('parses V8 anonymous frames and frames without a location', () => {
    const { frames } = parseTexoStack(`Error: boom
    at /srv/audit/jobs/report.js:3:9
    at async /srv/audit/jobs/report.js:10:1
    at Array.forEach (<anonymous>)
    at Object.<anonymous> (/srv/audit/jobs/report.test.js:5:3)`);
    expect(frames).toEqual([
      { file: '/srv/audit/jobs/report.js', line: 3, column: 9 },
      { file: '/srv/audit/jobs/report.js', line: 10, column: 1 },
      { fn: 'Array.forEach', file: '<anonymous>', internal: true },
      {
        fn: 'Object.<anonymous>',
        file: '/srv/audit/jobs/report.test.js',
        line: 5,
        column: 3,
      },
    ]);
  });

  it('keeps paths with parentheses and ports intact', () => {
    const { frames } = parseTexoStack(`Error: x
    at Page (webpack-internal:///(rsc)/./app/(audit)/page.tsx:12:7)
    at http://localhost:3000/_next/static/chunks/main.js:1:200`);
    expect(frames).toEqual([
      {
        fn: 'Page',
        file: 'webpack-internal:///(rsc)/./app/(audit)/page.tsx',
        line: 12,
        column: 7,
      },
      {
        file: 'http://localhost:3000/_next/static/chunks/main.js',
        line: 1,
        column: 200,
      },
    ]);
  });

  it('parses a Firefox stack, which has no header', () => {
    const stack = `formatInvoice@http://localhost:3000/app/lib/billing.ts:42:31
InvoiceRow/<@http://localhost:3000/app/components/invoice-row.tsx:18:12
async*loadInvoices@http://localhost:3000/app/lib/load.ts:9:3
@http://localhost:3000/app/main.ts:1:1
renderWithHooks@http://localhost:3000/node_modules/.vite/deps/react-dom.js:11548:26`;
    expect(parseTexoStack(stack)).toEqual({
      frames: [
        {
          fn: 'formatInvoice',
          file: 'http://localhost:3000/app/lib/billing.ts',
          line: 42,
          column: 31,
        },
        {
          fn: 'InvoiceRow',
          file: 'http://localhost:3000/app/components/invoice-row.tsx',
          line: 18,
          column: 12,
        },
        {
          fn: 'loadInvoices',
          file: 'http://localhost:3000/app/lib/load.ts',
          line: 9,
          column: 3,
        },
        { file: 'http://localhost:3000/app/main.ts', line: 1, column: 1 },
        {
          fn: 'renderWithHooks',
          file: 'http://localhost:3000/node_modules/.vite/deps/react-dom.js',
          line: 11548,
          column: 26,
          internal: true,
        },
      ],
    });
  });

  it('parses a Safari stack with global code and native frames', () => {
    const { frames } =
      parseTexoStack(`formatInvoice@http://localhost:3000/app/lib/billing.ts:42:31
forEach@[native code]
[native code]
global code@http://localhost:3000/app/main.ts:4:10`);
    expect(frames).toEqual([
      {
        fn: 'formatInvoice',
        file: 'http://localhost:3000/app/lib/billing.ts',
        line: 42,
        column: 31,
      },
      { fn: 'forEach', file: '[native code]', internal: true },
      { file: '[native code]', internal: true },
      { file: 'http://localhost:3000/app/main.ts', line: 4, column: 10 },
    ]);
  });

  it('reads multi-line messages, bare error names and headers without a name', () => {
    expect(
      parseTexoStack(
        'Error: Report failed\nSupplier Acme Supply has no contract\n    at run (/srv/a.js:1:1)',
      ),
    ).toMatchObject({
      name: 'Error',
      message: 'Report failed\nSupplier Acme Supply has no contract',
    });
    expect(parseTexoStack('RangeError\n    at run (/srv/a.js:1:1)')).toEqual({
      name: 'RangeError',
      frames: [{ fn: 'run', file: '/srv/a.js', line: 1, column: 1 }],
    });
    expect(parseTexoStack('Uncaught TypeError: x is not a function')).toEqual({
      name: 'TypeError',
      message: 'x is not a function',
      frames: [],
    });
    expect(parseTexoStack('The report job timed out')).toEqual({
      message: 'The report job timed out',
      frames: [],
    });
    expect(parseTexoStack('AssertionError [ERR_ASSERTION]: 3 == 4')).toEqual({
      name: 'AssertionError [ERR_ASSERTION]',
      message: '3 == 4',
      frames: [],
    });
  });

  it('does not mistake an email address in the message for a frame', () => {
    expect(parseTexoStack('Error: ops@example.com is not allowed')).toEqual({
      name: 'Error',
      message: 'ops@example.com is not allowed',
      frames: [],
    });
  });
});

describe('formatTexoStackFrame', () => {
  it('prints frames as V8 stack lines', () => {
    expect(
      formatTexoStackFrame({
        fn: 'run',
        file: '/srv/a.js',
        line: 3,
        column: 9,
      }),
    ).toBe('at run (/srv/a.js:3:9)');
    expect(formatTexoStackFrame({ file: '/srv/a.js', line: 3 })).toBe(
      'at /srv/a.js:3',
    );
  });
});
