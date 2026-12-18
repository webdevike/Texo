import { allowedImports } from '../src/rules/allowed-imports.ts';
import { noForeignNetwork } from '../src/rules/no-foreign-network.ts';
import { noRawColors } from '../src/rules/no-raw-colors.ts';
import { noRawHtml } from '../src/rules/no-raw-html.ts';
import { noRawPx } from '../src/rules/no-raw-px.ts';
import { ruleTester } from './rule-tester.ts';

const api: [{ api: string[] }] = [{ api: ['@app/api'] }];

ruleTester.run('allowed-imports', allowedImports, {
  valid: [
    { code: "import { BaseStack, BaseText } from '@texo/ui';", options: api },
    {
      code: "import { IconPackage } from '@tabler/icons-react';",
      options: api,
    },
    {
      code: "import { BarChart } from '@mantine/charts';\nimport { useDisclosure } from '@mantine/hooks';",
      options: api,
    },
    { code: "import { useMemo, type ReactNode } from 'react';", options: api },
    { code: "import { useShipments } from '@app/api';", options: api },
    {
      code: "import { Row } from './row';\nimport { fmt } from '../lib/format';",
      options: api,
    },
    { code: "export { Row } from './row';", options: api },
    {
      code: "import '@mantine/core/styles.css';",
      options: [{ api: [], extra: ['@mantine/core/styles.css'] }],
    },
  ],
  invalid: [
    {
      code: "import x from 'lodash';",
      options: api,
      errors: [{ messageId: 'notAllowed', line: 1, column: 15 }],
    },
    // The API client is only allowed when named.
    {
      code: "import { useShipments } from '@app/api';",
      errors: [{ messageId: 'notAllowed' }],
    },
    {
      code: "import '@mantine/core/styles.css';",
      options: api,
      errors: [{ messageId: 'notAllowed' }],
    },
    {
      code: "import { IconX } from '@tabler/icons-react/dist/esm/icons/IconX';",
      options: api,
      errors: [{ messageId: 'notAllowed' }],
    },
    {
      code: "import { Row } from './row';",
      options: [{ api: [], allowRelative: false }],
      errors: [{ messageId: 'notAllowed' }],
    },
    {
      code: "export * from 'axios';",
      options: api,
      errors: [{ messageId: 'notAllowed' }],
    },
    {
      code: "export { get } from 'axios';",
      options: api,
      errors: [{ messageId: 'notAllowed' }],
    },
    {
      code: "const m = await import('@texo/ui');",
      options: api,
      errors: [{ messageId: 'dynamicImport' }],
    },
    {
      code: "const fs = require('fs');",
      options: api,
      errors: [{ messageId: 'require' }],
    },
    {
      code: "import fs = require('fs');",
      options: api,
      errors: [{ messageId: 'require' }],
    },
  ],
});

ruleTester.run('no-raw-colors', noRawColors, {
  valid: [
    '<BaseText c="dimmed">Late</BaseText>',
    '<BaseText c="red">Overdue</BaseText>',
    '<BaseBadge color="teal.6" />',
    '<BaseBox bg="primary" />',
    '<BaseButton color={late ? "red" : "teal"} />',
    '<BaseBox style={{ color: "var(--mantine-color-red-6)", background: "transparent" }} />',
    '<a href="#abc">Jump</a>',
    '<BaseText title="Order #123">x</BaseText>',
    // Chart series colors are palette names.
    'const series = [{ name: "sales", color: "blue.6" }];',
    // fontFamily is not a color key, so a family named like a color is fine.
    '<BaseBox style={{ fontFamily: "Tan" }} />',
  ],
  invalid: [
    {
      code: "<BaseBox style={{ color: '#ff0000' }} />",
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: "<BaseBox style={{ color: 'red' }} />",
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: "<BaseBox style={{ border: '1px solid tomato' }} />",
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: "<BaseBox style={{ boxShadow: '0 0 4px rgba(0,0,0,.2)' }} />",
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: "<BaseBox styles={{ root: { backgroundColor: 'oklch(70% 0.1 200)' } }} />",
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: '<BaseBox sx={(t) => ({ color: `hsl(${h} 50% 50%)` })} />',
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: '<BaseText c="#abc">x</BaseText>',
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: '<BaseBadge color={late ? "#aabbccdd" : "teal"} />',
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: "<BaseBox bg='rgb(1, 2, 3)' />",
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: "const cardStyles = { root: { color: 'navy' } };",
      errors: [{ messageId: 'rawColor' }],
    },
    {
      code: "const series = [{ name: 'sales', color: '#123456' }];",
      errors: [{ messageId: 'rawColor' }],
    },
  ],
});

ruleTester.run('no-raw-px', noRawPx, {
  valid: [
    '<BaseStack gap="2xs"><BaseTitle order={3}>Orders</BaseTitle></BaseStack>',
    '<BaseGroup gap="md" p="lg" mt={0} mx="auto" />',
    '<BaseBox mt="-md" py={{ base: "xs", md: "lg" }} />',
    '<IconPackage size={18} />',
    '<BarChart h={260} w="100%" data={data} dataKey="day" series={series} />',
    '<BaseSimpleGrid cols={{ base: 1, md: 3 }} spacing="md" verticalSpacing="sm" />',
    '<BaseText fz="sm" lineClamp={2}>x</BaseText>',
    '<BasePaper radius="md" />',
    '<BasePaper radius={0} />',
    '<BaseBox style={{ padding: "var(--mantine-spacing-md)", zIndex: 2, opacity: 0.5, margin: 0, width: "100%" }} />',
    '<BaseBox p="var(--mantine-spacing-xs)" />',
  ],
  invalid: [
    {
      code: '<BaseStack gap={12} />',
      errors: [
        { messageId: 'spacingToken', data: { prop: 'gap', value: '{12}' } },
      ],
    },
    { code: '<BaseBox p="12px" />', errors: [{ messageId: 'spacingToken' }] },
    { code: '<BaseBox mt={-8} />', errors: [{ messageId: 'spacingToken' }] },
    { code: '<BaseBox px="auto" />', errors: [{ messageId: 'spacingToken' }] },
    {
      code: '<BaseBox py={{ base: "xs", md: 24 }} />',
      errors: [{ messageId: 'spacingToken' }],
    },
    {
      code: '<BaseText fz={14}>x</BaseText>',
      errors: [{ messageId: 'fontSizeToken' }],
    },
    {
      code: '<BaseText fz="14px">x</BaseText>',
      errors: [{ messageId: 'fontSizeToken' }],
    },
    {
      code: '<BasePaper radius={8} />',
      errors: [{ messageId: 'radiusToken' }],
    },
    { code: '<BaseBox w="320px" />', errors: [{ messageId: 'rawUnit' }] },
    { code: '<BaseBox h={`${n}rem`} />', errors: [{ messageId: 'rawUnit' }] },
    {
      code: '<BaseBox style={{ margin: 12 }} />',
      errors: [
        { messageId: 'rawNumber', data: { key: 'margin', value: '12' } },
      ],
    },
    {
      code: '<BaseBox style={{ marginTop: -4 }} />',
      errors: [{ messageId: 'rawNumber' }],
    },
    {
      code: "<BaseBox style={{ padding: '1.5rem' }} />",
      errors: [{ messageId: 'rawUnit' }],
    },
    {
      code: "<BaseBox styles={{ root: { width: 'calc(100% - 8px)' } }} />",
      errors: [{ messageId: 'rawUnit' }],
    },
    {
      code: "const rowStyle = { gap: '2em' };",
      errors: [{ messageId: 'rawUnit' }],
    },
  ],
});

ruleTester.run('no-raw-html', noRawHtml, {
  valid: [
    '<BaseText>Hello</BaseText>',
    '<div className="x"><span /></div>',
    "createElement('div', null);",
    'el.textContent = name;',
  ],
  invalid: [
    {
      code: '<div dangerouslySetInnerHTML={{ __html: html }} />',
      errors: [{ messageId: 'dangerousHtml' }],
    },
    {
      code: '<iframe src="https://x.com" />',
      errors: [{ messageId: 'forbiddenTag', data: { tag: 'iframe' } }],
    },
    {
      code: '<script>{code}</script>',
      errors: [{ messageId: 'forbiddenTag' }],
    },
    { code: '<style>{css}</style>', errors: [{ messageId: 'forbiddenTag' }] },
    {
      code: '<link rel="stylesheet" href="x.css" />',
      errors: [{ messageId: 'forbiddenTag' }],
    },
    {
      code: "React.createElement('script', null);",
      errors: [{ messageId: 'forbiddenTag' }],
    },
    { code: "jsx('embed', {});", errors: [{ messageId: 'forbiddenTag' }] },
    {
      code: "createElement('div', { dangerouslySetInnerHTML: { __html: h } });",
      errors: [{ messageId: 'dangerousHtml' }],
    },
    {
      code: 'el.innerHTML = html;',
      errors: [{ messageId: 'htmlSink', data: { name: 'innerHTML' } }],
    },
    {
      code: "el.insertAdjacentHTML('beforeend', html);",
      errors: [{ messageId: 'htmlSink' }],
    },
    { code: 'document.write(html);', errors: [{ messageId: 'documentWrite' }] },
  ],
});

ruleTester.run('no-foreign-network', noForeignNetwork, {
  valid: [
    'const { data } = useShipments();',
    // useDisclosure's `open` is a local function, not window.open.
    'const [opened, { open }] = useDisclosure(); open();',
    {
      code: "fetch('/api/shipments');",
      options: [{ allowSameOriginFetch: true }],
    },
    {
      code: 'fetch(`/api/shipments/${id}`);',
      options: [{ allowSameOriginFetch: true }],
    },
  ],
  invalid: [
    { code: "fetch('https://x.com');", errors: [{ messageId: 'fetch' }] },
    { code: "fetch('/api/shipments');", errors: [{ messageId: 'fetch' }] },
    {
      code: "fetch('//evil.com/x');",
      options: [{ allowSameOriginFetch: true }],
      errors: [{ messageId: 'fetch' }],
    },
    {
      code: 'fetch(url);',
      options: [{ allowSameOriginFetch: true }],
      errors: [{ messageId: 'fetch' }],
    },
    { code: "window.fetch('/x');", errors: [{ messageId: 'fetch' }] },
    {
      code: 'new XMLHttpRequest();',
      errors: [{ messageId: 'networkClass', data: { name: 'XMLHttpRequest' } }],
    },
    {
      code: "new WebSocket('wss://x');",
      errors: [{ messageId: 'networkClass' }],
    },
    {
      code: "new globalThis.EventSource('/s');",
      errors: [{ messageId: 'networkClass' }],
    },
    {
      code: "navigator.sendBeacon('/t', body);",
      errors: [{ messageId: 'sendBeacon' }],
    },
    {
      code: "window.open('https://x.com');",
      errors: [{ messageId: 'windowOpen' }],
    },
    {
      code: "import('https://cdn.x/mod.js');",
      errors: [{ messageId: 'dynamicImport' }],
    },
  ],
});
