import {
  IconFileInvoice,
  IconPrinter,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import {
  BaseActionIcon,
  BaseBadge,
  BaseCodeHighlight,
  BaseCodeHighlightTabs,
  BaseDiff,
  BaseDropzone,
  BaseGroup,
  BaseInlineCodeHighlight,
  BaseJsonViewer,
  BaseMarquee,
  BasePaper,
  BaseQRCode,
  BaseStack,
  BaseText,
  BaseTilt,
  BaseVisuallyHidden,
  TEXO_THEME_PRESETS,
  TexoThemePicker,
  baseNotifications,
  useBaseSetState,
} from '@texo/ui';

import { defineDocs } from './define';

const webhookPayload = {
  event: 'order.created',
  region: 'West',
  supplier: 'Acme Supply',
  units: 212.4,
  pricePerUnit: 3.89,
  wholesale: { date: '2026-12-14', price: 3.12 },
};

const suppliers = [
  'Acme Supply',
  'Northwind Traders',
  'Bluebird Goods',
  'Harbor Trading',
  'Summit Wholesale',
  'Valley Supply Co',
];

export default defineDocs([
  {
    name: 'BaseDropzone',
    category: 'Media and misc',
    summary:
      'A drop area for uploading files (invoices, receipts, CSV imports) by dragging or clicking, with accept and reject states.',
    do: [
      'Say which files are accepted and the size limit in the idle text, and set `accept` and `maxSize` to match.',
      'Use `BaseDropzone.Accept`, `.Reject` and `.Idle` to swap the icon as the user drags.',
      'Report the result with `baseNotifications.show` from `onDrop` and `onReject`.',
    ],
    dont: [
      'Do not use it for a single optional attachment in a form; use `BaseFileInput`.',
    ],
    examples: {
      Invoices: () => (
        <BaseDropzone
          accept={['application/pdf', 'image/png', 'image/jpeg']}
          maxSize={10 * 1024 * 1024}
          onDrop={(files) =>
            baseNotifications.show({
              color: 'teal',
              message: `${files.length} invoice(s) uploaded`,
            })
          }
          onReject={() =>
            baseNotifications.show({
              color: 'red',
              message: 'Only PDF, PNG or JPG under 10 MB',
            })
          }
        >
          <BaseGroup justify="center" gap="md" mih={120} wrap="nowrap">
            <BaseDropzone.Accept>
              <IconUpload size={32} color="var(--mantine-color-primary-6)" />
            </BaseDropzone.Accept>
            <BaseDropzone.Reject>
              <IconX size={32} color="var(--mantine-color-red-6)" />
            </BaseDropzone.Reject>
            <BaseDropzone.Idle>
              <IconFileInvoice size={32} color="var(--mantine-color-dimmed)" />
            </BaseDropzone.Idle>
            <BaseStack gap="2xs">
              <BaseText fw={600}>Drop supplier invoices here</BaseText>
              <BaseText size="sm" c="dimmed">
                PDF, PNG or JPG, up to 10 MB each
              </BaseText>
            </BaseStack>
          </BaseGroup>
        </BaseDropzone>
      ),
    },
  },
  {
    name: 'BaseQRCode',
    category: 'Media and misc',
    summary:
      "Renders a scannable QR code for a link or ID, such as an order's tracking link to print on a package label.",
    do: [
      'Put a short caption next to it that says what scanning opens.',
      'Keep the default margin; the quiet zone keeps it scannable.',
    ],
    dont: ['Do not tint it with a light color; scanners need strong contrast.'],
    examples: {
      PackageLabel: () => (
        <BaseGroup gap="md" wrap="nowrap">
          <BaseQRCode
            value="https://app.example.com/orders/ORD-4821/track"
            size={120}
          />
          <BaseStack gap="2xs">
            <BaseText fw={600}>Order ORD-4821 tracking</BaseText>
            <BaseText size="sm" c="dimmed">
              Scan this to follow the shipment.
            </BaseText>
          </BaseStack>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseMarquee',
    category: 'Media and misc',
    summary:
      'Continuously scrolls a row of items, for a passive ticker such as partner logos or live status on a wall display.',
    do: [
      'Set `pauseOnHover` so people can read an item.',
      'Use it only for content nobody has to act on.',
    ],
    dont: [
      'Do not put important numbers or actions in a marquee; they are hard to read while moving.',
    ],
    examples: {
      Suppliers: () => (
        <BaseMarquee pauseOnHover gap="sm" duration={30000}>
          {suppliers.map((supplier) => (
            <BaseBadge key={supplier} variant="light" color="gray" size="lg">
              {supplier}
            </BaseBadge>
          ))}
        </BaseMarquee>
      ),
    },
  },
  {
    name: 'BaseTilt',
    category: 'Media and misc',
    summary:
      'Tilts its content toward the pointer, a playful touch for a hero card or a preview in marketing-style or "fun" themes.',
    do: ['Keep `maxRotate` small and use it on one element per page at most.'],
    dont: [
      'Do not tilt data tables, forms or anything the user reads closely.',
    ],
    examples: {
      PlanCard: () => (
        <BaseTilt maxRotate={8} radius="md">
          <BasePaper withBorder p="md" radius="md">
            <BaseStack gap="2xs">
              <BaseText fw={600}>Business plan</BaseText>
              <BaseText size="sm" c="dimmed">
                Unlimited accounts, daily wholesale checks and supplier reports.
              </BaseText>
            </BaseStack>
          </BasePaper>
        </BaseTilt>
      ),
    },
  },
  {
    name: 'BaseVisuallyHidden',
    category: 'Media and misc',
    summary:
      'Text that screen readers announce but the screen does not show, for labels of icon-only controls and extra context.',
    do: [
      'Use it inside icon-only buttons, or pass `aria-label` directly when the component supports it.',
    ],
    dont: ['Do not hide information sighted users also need.'],
    examples: {
      IconButton: () => (
        <BaseActionIcon variant="default" size="lg">
          <IconPrinter size={16} />
          <BaseVisuallyHidden>Print invoice 4821</BaseVisuallyHidden>
        </BaseActionIcon>
      ),
    },
  },
  {
    name: 'BaseCodeHighlight',
    category: 'Media and misc',
    summary:
      'A read-only code block with a copy button, for showing API snippets, webhook payloads or config the user must copy.',
    do: [
      'Set `language` and keep `withCopyButton`; add `withExpandButton` for long snippets.',
      'Use `withBorder` so the block reads as one surface.',
    ],
    dont: [
      'Do not use it for editable code; use `BaseJsonInput` or a text area.',
    ],
    examples: {
      ApiCall: () => (
        <BaseCodeHighlight
          withBorder
          radius="md"
          language="bash"
          code={
            'curl https://api.example.com/v1/orders \\\n  -H "Authorization: Bearer $API_TOKEN" \\\n  -d region=West'
          }
        />
      ),
    },
  },
  {
    name: 'BaseCodeHighlightTabs',
    category: 'Media and misc',
    summary:
      'Several code files in one block with a tab per file, for setup instructions that come in more than one language or file.',
    do: [
      'Give each tab a `fileName` the user recognizes.',
      'Keep it to two to four tabs.',
    ],
    examples: {
      Webhook: () => (
        <BaseCodeHighlightTabs
          withBorder
          radius="md"
          code={[
            {
              fileName: 'webhook.ts',
              language: 'ts',
              code: "app.post('/orders', (req, res) => {\n  audit(req.body);\n  res.sendStatus(200);\n});",
            },
            {
              fileName: 'payload.json',
              language: 'json',
              code: '{\n  "event": "order.created",\n  "region": "West"\n}',
            },
          ]}
        />
      ),
    },
  },
  {
    name: 'BaseInlineCodeHighlight',
    category: 'Media and misc',
    summary:
      'A short piece of code inside a sentence, such as a field name, an event name or a CLI flag.',
    do: ['Keep it to one token or a short expression inside running text.'],
    dont: ['Do not use it for multi-line code; use `BaseCodeHighlight`.'],
    examples: {
      InText: () => (
        <BaseText size="sm">
          Subscribe to{' '}
          <BaseInlineCodeHighlight code="order.created" language="txt" /> to get
          every new order as it happens.
        </BaseText>
      ),
    },
  },
  {
    name: 'BaseDiff',
    category: 'Media and misc',
    summary:
      'Shows what changed between two versions of a text, such as an edited contract term, a config change or an invoice correction.',
    do: [
      'Use `mode="unified"` in narrow spaces and `split` in full-width panels.',
      'Set `contextLines` for long texts so only the changes and their neighbors show.',
    ],
    dont: [
      'Do not use it for numbers in a table; show old and new values in columns.',
    ],
    examples: {
      ContractTerm: () => (
        <BaseDiff
          previousValue={
            'Payment due in 30 days.\nEarly-pay discount: 2% within 10 days.\nLate fee: 2%.'
          }
          currentValue={
            'Payment due in 30 days.\nEarly-pay discount: 3% within 10 days.\nLate fee: 1.5%.'
          }
          diffMethod="words"
        />
      ),
    },
  },
  {
    name: 'BaseJsonViewer',
    category: 'Media and misc',
    summary:
      'A collapsible tree view of JSON data, for inspecting webhook payloads, API responses or audit log entries.',
    do: [
      'Set `defaultExpandDepth` so the first level is readable without clicks.',
      'Add `withCopyButton` when people paste payloads into support tickets.',
    ],
    dont: [
      'Do not show JSON to end users who are not developers; render the fields instead.',
    ],
    examples: {
      Payload: () => (
        <BaseJsonViewer
          value={webhookPayload}
          defaultExpandDepth={2}
          withBorder
          withCopyButton
        />
      ),
    },
  },
  {
    name: 'TexoThemePicker',
    category: 'Media and misc',
    summary:
      "A select of named themes, each shown with its color swatches, for letting users pick the app's look (Crisp, Calm, Bold, Fun, Compact, Dark).",
    do: [
      'Pass `TEXO_THEME_PRESETS` as `options`; each option already carries its label and resolved config.',
      'In an app, wire `onChange` to `useTexoTheme().applyPreset` so the choice restyles the whole app.',
    ],
    dont: [
      'Do not build theme pickers from color inputs; themes change through tokens.',
    ],
    examples: {
      Presets: () => {
        const [state, setState] = useBaseSetState({ preset: 'calm' });
        return (
          <BaseStack gap="2xs" maw={280}>
            <BaseText size="sm" fw={500}>
              Theme
            </BaseText>
            <TexoThemePicker
              options={TEXO_THEME_PRESETS}
              value={state.preset}
              onChange={(preset) => setState({ preset })}
            />
          </BaseStack>
        );
      },
    },
  },
]);
