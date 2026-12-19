import { expect, test } from 'bun:test';
import {
  explain,
  GateFailure,
  guarded,
  guardrailErrors,
  sanitize,
} from './gate';

// The build error a real round hit (the layer guard inside the bundler), with its stack and absolute paths.
const cwd = process.cwd();
const buildError = [
  'Build failed with 1 error:',
  `[plugin texo-layer-guard] ${cwd}/users/iowa/Techs.tsx`,
  'Error: Layer guard: "top" is not allowed in users/iowa/Techs.tsx',
  'Error',
  `    at fail (${cwd}/node_modules/@texo/platform/src/build.ts:52:9)`,
  '    at walk (/Users/someone/Code/texo/apps/platform/src/build.ts:71:3)',
  `file: /private/var/folders/xy/T/vite-cache/deps/chunk-ABC.js`,
].join('\n');
const subjectOf = (file: string) =>
  file === 'users/iowa/Techs.tsx' ? 'the Techs page' : null;

test('sanitize drops stack frames and absolute paths, keeping the app-relative file', () => {
  const clean = sanitize(buildError);
  expect(clean).toBe(
    [
      'Build failed with 1 error:',
      '[plugin texo-layer-guard] users/iowa/Techs.tsx',
      'Error: Layer guard: "top" is not allowed in users/iowa/Techs.tsx',
      'file: chunk-ABC.js',
    ].join('\n'),
  );
});

test('a layer guard refusal reads as one plain clause about the page, the error behind it', async () => {
  // The words for the user do not depend on which name the guard refused.
  const failure = await guarded(subjectOf, () =>
    Promise.reject(Error(buildError)),
  ).catch((e: unknown) => e);
  expect(failure).toBeInstanceOf(GateFailure);
  const plain = explain((failure as GateFailure).after(2), subjectOf);
  expect(plain.text).toBe(
    "the Techs page used code the app doesn't allow, even after 2 tries to fix it",
  );
  expect(plain.details).toContain(
    'Layer guard: "top" is not allowed in users/iowa/Techs.tsx',
  );
  expect(plain.details).not.toContain(cwd);
  expect(plain.details).not.toMatch(/^\s*at\s/m);
});

test('the guardrails refuse the raw gap a published PCC page had, in plain words about the page', async () => {
  const techs = [
    "import { BaseStack, BaseText } from '@texo/ui';",
    "import { useRows } from '@pcc/api';",
    'export default function Techs() {',
    "  const { data = [] } = useRows('techs', { mine: true });",
    '  return <BaseStack gap={4}>{data.map((t) => <BaseText key={t.id}>{t.name}</BaseText>)}</BaseStack>;',
    '}',
  ].join('\n');
  const errors = await guardrailErrors(
    [{ path: 'users/iowa/Techs.tsx', source: techs }],
    '@pcc/api',
  );
  expect(errors).toEqual([
    "users/iowa/Techs.tsx:5 texo/no-raw-px: gap={4} is a raw size. Use a spacing token ('2xs', 'xs', 'sm', 'md', 'lg', 'xl') or 0.",
  ]);
  expect(new GateFailure('lint', errors, 'the Techs page').message).toBe(
    "the Techs page used a raw size instead of the theme's spacing",
  );
  // The same page in tokens passes.
  expect(
    await guardrailErrors(
      [
        {
          path: 'users/iowa/Techs.tsx',
          source: techs.replace('gap={4}', 'gap="2xs"'),
        },
      ],
      '@pcc/api',
    ),
  ).toEqual([]);
}, 30_000);
