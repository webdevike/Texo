import { describe, expect, it } from 'vitest';

import { buildTexoFileTree, getTexoFileTreeFolders } from './file-tree-data';

const files = [
  {
    path: 'src/jobs/audit/report.ts',
    status: 'modified' as const,
    additions: 12,
    deletions: 3,
  },
  { path: 'README.md', status: 'modified' as const },
  { path: 'src/jobs/audit/limits.ts', status: 'added' as const, additions: 40 },
  { path: 'src/policy.ts', status: 'deleted' as const, deletions: 18 },
  { path: 'tests/audit.test.ts', status: 'added' as const },
];

describe('buildTexoFileTree', () => {
  it('nests paths into folders, folders first, each level sorted by name', () => {
    const tree = buildTexoFileTree(files, { collapse: false });
    expect(tree.map((n) => n.name)).toEqual(['src', 'tests', 'README.md']);
    const src = tree[0];
    expect(src.children!.map((n) => n.path)).toEqual([
      'src/jobs',
      'src/policy.ts',
    ]);
    const audit = src.children![0].children![0];
    expect(audit).toMatchObject({ name: 'audit', path: 'src/jobs/audit' });
    expect(audit.children!.map((n) => n.name)).toEqual([
      'limits.ts',
      'report.ts',
    ]);
    expect(audit.children![1].file).toEqual(files[0]);
  });

  it('collapses folders whose only child is a folder, keeping the deepest path', () => {
    const tree = buildTexoFileTree(files);
    const src = tree[0];
    expect(src.children![0]).toMatchObject({
      name: 'jobs/audit',
      path: 'src/jobs/audit',
    });
    expect(src.children![0].children!.map((n) => n.name)).toEqual([
      'limits.ts',
      'report.ts',
    ]);
    // A folder with a file and a folder stays as it is.
    expect(src.name).toBe('src');
  });

  it('collapses a whole chain from the root', () => {
    const tree = buildTexoFileTree([
      { path: 'apps/billing/src/invoices.ts' },
      { path: 'apps/billing/src/report.ts' },
    ]);
    expect(tree).toEqual([
      {
        name: 'apps/billing/src',
        path: 'apps/billing/src',
        children: [
          {
            name: 'invoices.ts',
            path: 'apps/billing/src/invoices.ts',
            file: { path: 'apps/billing/src/invoices.ts' },
          },
          {
            name: 'report.ts',
            path: 'apps/billing/src/report.ts',
            file: { path: 'apps/billing/src/report.ts' },
          },
        ],
      },
    ]);
  });

  it('normalizes leading ./ and slashes and keeps the first entry for a repeated path', () => {
    const tree = buildTexoFileTree(
      [
        { path: './src//a.ts', status: 'added' },
        { path: '/src/a.ts', status: 'deleted' },
        { path: '' },
      ],
      { collapse: false },
    );
    expect(tree).toEqual([
      {
        name: 'src',
        path: 'src',
        children: [
          {
            name: 'a.ts',
            path: 'src/a.ts',
            file: { path: 'src/a.ts', status: 'added' },
          },
        ],
      },
    ]);
  });

  it('lists every folder path for expanding the tree', () => {
    expect(getTexoFileTreeFolders(buildTexoFileTree(files))).toEqual([
      'src',
      'src/jobs/audit',
      'tests',
    ]);
  });
});
