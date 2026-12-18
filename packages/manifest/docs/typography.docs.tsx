import {
  IconCircleCheck,
  IconExternalLink,
  IconMessage,
} from '@tabler/icons-react';
import {
  BaseAnchor,
  BaseBlockquote,
  BaseCode,
  BaseGroup,
  BaseHighlight,
  BaseKbd,
  BaseList,
  BaseMark,
  BaseNumberFormatter,
  BaseSpoiler,
  BaseStack,
  BaseTableOfContents,
  BaseText,
  BaseTitle,
  BaseTypography,
  formatTexoValue,
} from '@texo/ui';

import { defineDocs } from './define';

export default defineDocs([
  {
    name: 'BaseText',
    category: 'Typography',
    summary:
      'Body text, labels, captions and inline values; the default element for any copy that is not a heading.',
    do: [
      'Use `size="sm"` for body copy in sections, `size="xs"` for captions, and `c="dimmed"` for secondary text.',
      'Use `fw={600}` for a label or value that must stand out, `truncate` or `lineClamp` where space is tight.',
      'Format numbers with `formatTexoValue` before printing them.',
    ],
    dont: [
      'Do not color text to mean something on its own (red text for overdue); pair it with a badge or icon.',
      'Do not set `opacity` or light gray shades on text; use `c="dimmed"`, which stays readable in every theme.',
    ],
    examples: {
      'Value with caption': () => (
        <BaseStack gap="2xs">
          <BaseText size="sm" c="dimmed">
            Overcharged this quarter
          </BaseText>
          <BaseText fz="xl" fw={700}>
            {formatTexoValue(18240, 'currency')}
          </BaseText>
          <BaseText size="xs" c="dimmed">
            Across 214 invoices at 9 suppliers
          </BaseText>
        </BaseStack>
      ),
      Truncated: () => (
        <BaseText size="sm" lineClamp={2} maw={280}>
          Rep note from SO-103: the Acme Supply portal on Blackstone Ave was
          slow again, so checkout took 40 minutes and the delivery to Phoenix
          was pushed to the afternoon window.
        </BaseText>
      ),
    },
  },
  {
    name: 'BaseTitle',
    category: 'Typography',
    summary:
      'Headings h1 to h6 from the theme scale, for section and block titles inside a page.',
    do: [
      'Pair a title with its description in `BaseStack gap="2xs"`, so they read as one unit.',
      'Use `order={3}` or `{4}` inside sections; the page title comes from TexoPageShell.',
      'Pick the order by structure and use `size` only when the visual size must differ.',
    ],
    dont: [
      'Do not write titles in all caps or add small uppercase eyebrows above them.',
      'Do not add a second h1 below TexoPageShell.',
    ],
    examples: {
      'Title and description': () => (
        <BaseStack gap="2xs">
          <BaseTitle order={3}>Overcharged by supplier</BaseTitle>
          <BaseText size="sm" c="dimmed">
            USD above list price plus $0.35 per unit, last 90 days
          </BaseText>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseAnchor',
    category: 'Typography',
    summary:
      'A themed text link, for navigation inside a sentence, a record id that opens its detail, or an external document.',
    do: [
      'Link the thing itself ("INV-2041", "Bayview Trading contract"), never "click here".',
      'For external links set `target="_blank"` and add a 14 px external-link icon.',
      'Keep `underline="hover"` in tables and lists; use `underline="always"` inside paragraphs.',
    ],
    dont: [
      'Do not use an anchor for an action that changes data; use BaseButton.',
    ],
    examples: {
      'Inline and external': () => (
        <BaseStack gap="xs">
          <BaseText size="sm">
            Overcharge flagged on{' '}
            <BaseAnchor href="#inv-2041" underline="always">
              INV-2041
            </BaseAnchor>{' '}
            from Bayview Trading.
          </BaseText>
          <BaseAnchor
            href="https://example.com/contracts/bayview-trading.pdf"
            target="_blank"
            size="sm"
          >
            <BaseGroup gap="2xs" component="span">
              Bayview Trading contract
              <IconExternalLink size={14} />
            </BaseGroup>
          </BaseAnchor>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseHighlight',
    category: 'Typography',
    summary:
      'Text with matching substrings highlighted, for showing why a search result matched the query.',
    do: [
      "Pass the user's search string as `highlight`; matching is case-insensitive.",
      'Use it in search results and filtered lists, not in static copy.',
    ],
    dont: ['Do not use it for emphasis in normal text; use BaseMark or `fw`.'],
    examples: {
      'Search result': () => (
        <BaseStack gap="2xs">
          <BaseHighlight highlight="acme" size="sm" fw={500}>
            Acme Supply, 1820 Blackstone Ave, Austin
          </BaseHighlight>
          <BaseText size="xs" c="dimmed">
            14 orders in December
          </BaseText>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseMark',
    category: 'Typography',
    summary:
      'Inline highlighted text, for marking the one word or figure in a sentence the reader must notice.',
    do: ['Mark one short phrase per paragraph at most.'],
    dont: [
      'Do not mark whole sentences or use it as a status color; use a BaseBadge for status.',
    ],
    examples: {
      Default: () => (
        <BaseText size="sm">
          SO-103 paid <BaseMark>$0.42 above list price</BaseMark> per unit at
          Acme Supply this week.
        </BaseText>
      ),
    },
  },
  {
    name: 'BaseCode',
    category: 'Typography',
    summary:
      'Inline or block monospace text, for ids, API keys, file names and short snippets users copy.',
    do: [
      'Use inline for ids and references (`PO-88213`), `block` for multi-line snippets.',
      'Pair a copyable value with BaseCopyButton.',
    ],
    dont: [
      'Do not use it for numbers in tables; right-aligned BaseText reads better.',
    ],
    examples: {
      Inline: () => (
        <BaseText size="sm">
          Payment card ending in <BaseCode>4417</BaseCode> is linked to purchase
          order <BaseCode>PO-88213</BaseCode>.
        </BaseText>
      ),
      Block: () => (
        <BaseCode block>{`GET /api/invoices?status=overdue&supplier=acme
Authorization: Bearer <your key>`}</BaseCode>
      ),
    },
  },
  {
    name: 'BaseKbd',
    category: 'Typography',
    summary:
      'A keyboard key, for showing shortcuts in help text, menus and empty states.',
    do: [
      'Show one key per BaseKbd and join a chord with " + " text.',
      'Use `size="xs"` inside menus and tooltips.',
    ],
    examples: {
      Shortcut: () => (
        <BaseText size="sm" c="dimmed">
          Press <BaseKbd size="xs">⌘</BaseKbd> + <BaseKbd size="xs">K</BaseKbd>{' '}
          to search orders, customers and invoices.
        </BaseText>
      ),
    },
  },
  {
    name: 'BaseList',
    category: 'Typography',
    summary:
      'A bulleted or numbered list, for steps, requirements and short sets of facts in text.',
    do: [
      'Use `type="ordered"` for steps that happen in order.',
      'Use `size="sm"` and `spacing="xs"` in sections; an `icon` per item for checklists.',
    ],
    dont: [
      'Do not use it for records with several fields; use TexoTableView or a TexoFieldList.',
    ],
    examples: {
      Checklist: () => (
        <BaseList
          size="sm"
          spacing="xs"
          icon={
            <IconCircleCheck size={16} color="var(--mantine-color-teal-6)" />
          }
          center
        >
          <BaseList.Item>Purchase receipt uploaded</BaseList.Item>
          <BaseList.Item>Packing slip matches the order</BaseList.Item>
          <BaseList.Item>Supplier price within 2% of wholesale</BaseList.Item>
        </BaseList>
      ),
      Steps: () => (
        <BaseList type="ordered" size="sm" spacing="xs">
          <BaseList.Item>Export the December card statement.</BaseList.Item>
          <BaseList.Item>Upload it under Imports.</BaseList.Item>
          <BaseList.Item>
            Review flagged invoices before Dec 31, 2026.
          </BaseList.Item>
        </BaseList>
      ),
    },
  },
  {
    name: 'BaseNumberFormatter',
    category: 'Typography',
    summary:
      'Renders a number with thousands separators, prefix, suffix and fixed decimals, as an inline element.',
    do: [
      'Use it for units `formatTexoValue` does not cover (`suffix=" units"`, `suffix=" orders"`).',
      'Set `decimalScale` and `fixedDecimalScale` so a column of values lines up.',
    ],
    dont: [
      'Do not use it for currency, percent or dates; `formatTexoValue` and `format` props keep those consistent.',
    ],
    examples: {
      Units: () => (
        <BaseStack gap="2xs">
          <BaseText size="sm">
            Units shipped this month:{' '}
            <BaseNumberFormatter
              value={48210.5}
              thousandSeparator
              decimalScale={1}
              fixedDecimalScale
              suffix=" units"
            />
          </BaseText>
          <BaseText size="sm">
            Open orders:{' '}
            <BaseNumberFormatter
              value={181942}
              thousandSeparator
              suffix=" orders"
            />
          </BaseText>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseBlockquote',
    category: 'Typography',
    summary:
      'A quoted passage with an optional citation, for a customer comment, a rep note or a clause from a contract.',
    do: [
      'Use `color="gray"` so the quote bar stays neutral.',
      'Keep the quote short and verbatim, with who said it and when as a dimmed line inside the quote (the built-in `cite` is faded and can fail contrast).',
    ],
    dont: [
      'Do not use it as a colored callout for warnings or tips; use BaseAlert.',
    ],
    examples: {
      'Customer comment': () => (
        <BaseBlockquote
          color="gray"
          radius="md"
          icon={<IconMessage size={18} />}
        >
          <BaseStack gap="xs">
            <BaseText size="sm">
              The Tuesday delivery arrived two hours early and the dock was not
              staffed yet.
            </BaseText>
            <BaseText size="xs" c="dimmed">
              Ana Ruiz, Ruiz Produce, Dec 12, 2026
            </BaseText>
          </BaseStack>
        </BaseBlockquote>
      ),
    },
  },
  {
    name: 'BaseSpoiler',
    category: 'Typography',
    summary:
      'Clips long content to a max height with a show more control, for long notes, descriptions or terms inside a record.',
    do: [
      'Set `maxHeight` to about three lines of text and clear labels ("Show full note", "Show less").',
    ],
    dont: ['Do not hide the only important fact in the clipped part.'],
    examples: {
      'Long note': () => (
        <BaseSpoiler
          maxHeight={64}
          showLabel="Show full note"
          hideLabel="Show less"
        >
          <BaseText size="sm">
            Bayview Trading agreed to credit the December overcharge on the next
            statement. The credit covers 4 invoices from the Phoenix warehouse
            between Dec 2 and Dec 11, 2026, where the contract price was not
            applied. Finance will confirm the credit when the January statement
            arrives, and fulfillment should keep shipping SO-103 from Phoenix
            until then.
          </BaseText>
        </BaseSpoiler>
      ),
    },
  },
  {
    name: 'BaseTypography',
    category: 'Typography',
    summary:
      'Applies theme typography to plain HTML (headings, paragraphs, lists, tables), for rich text from a CMS or editor.',
    do: [
      'Wrap trusted, already rendered HTML elements in it so they pick up theme fonts and spacing.',
      'For markdown strings use TexoMarkdown instead.',
    ],
    dont: [
      'Do not use it around Texo or Base components; they are styled already.',
    ],
    examples: {
      'Policy text': () => (
        <BaseTypography>
          <h4>Expense reimbursement</h4>
          <p>
            Employees are reimbursed for purchases from approved suppliers
            within 3 business days.
          </p>
          <ul>
            <li>Upload the receipt in the expenses app.</li>
            <li>Include the purchase order number.</li>
          </ul>
        </BaseTypography>
      ),
    },
  },
  {
    name: 'BaseTableOfContents',
    category: 'Typography',
    summary:
      'A list of links to the headings of a long document that tracks the one in view, for policies, reports and help pages.',
    do: [
      'Scope `scrollSpyOptions.selector` to the document (`#policy :is(h3, h4)`) so headings elsewhere on the page are ignored.',
      'Use `getControlProps` to scroll to the heading and show its text.',
      'Use `variant="light"` and `size="sm"`.',
    ],
    dont: ['Do not use it for app navigation; use BaseNavLink or TexoNav.'],
    layout: 'block',
    examples: {
      'Policy outline': () => (
        <BaseGroup align="flex-start" gap="xl" wrap="nowrap">
          <BaseTableOfContents
            w={180}
            variant="light"
            color="primary"
            size="sm"
            radius="sm"
            scrollSpyOptions={{ selector: '#expense-policy :is(h3, h4)' }}
            getControlProps={({ data }) => ({
              onClick: () =>
                data
                  .getNode()
                  .scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
              children: data.value,
            })}
          />
          <BaseStack id="expense-policy" gap="sm" flex={1}>
            <BaseTitle order={3}>Approved suppliers</BaseTitle>
            <BaseText size="sm">
              Buy from Acme Supply, Northwind Traders or Bayview Trading where a
              contract price is on file.
            </BaseText>
            <BaseTitle order={4}>Out of network</BaseTitle>
            <BaseText size="sm">
              Other vendors are allowed when approved suppliers are out of
              stock. Add a note.
            </BaseText>
            <BaseTitle order={3}>Reimbursement</BaseTitle>
            <BaseText size="sm">
              Receipts are paid within 3 business days of upload.
            </BaseText>
          </BaseStack>
        </BaseGroup>
      ),
    },
  },
]);
