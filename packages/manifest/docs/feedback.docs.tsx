import {
  IconAlertTriangle,
  IconCheck,
  IconFileInvoice,
  IconInfoCircle,
  IconPlus,
} from '@tabler/icons-react';
import {
  BaseAlert,
  BaseBox,
  BaseButton,
  BaseEmptyState,
  BaseGroup,
  BaseLoader,
  BaseLoadingOverlay,
  BaseNotification,
  BaseProgress,
  BaseRingProgress,
  BaseSemiCircleProgress,
  BaseSkeleton,
  BaseStack,
  BaseText,
  useBaseDisclosure,
} from '@texo/ui';

import { defineDocs } from './define';

export default defineDocs([
  {
    name: 'BaseAlert',
    category: 'Feedback and states',
    summary:
      'An inline message about the page or a block (a sync failed, a price feed is late, a setting needs attention) that stays until the cause is gone.',
    do: [
      'Use `variant="light"` with an icon, a short title and one sentence that says what happened and what to do.',
      'Match color to meaning: `blue` for info, `yellow` for a warning, `red` for a failure the user must fix.',
      'Place it directly above the block it is about.',
    ],
    dont: [
      'Do not use a filled red alert for a warning; save `red` for something actually broken.',
      'Do not use an alert for confirmations of an action the user just took; use `baseNotifications.show`.',
    ],
    examples: {
      Warning: () => (
        <BaseAlert
          variant="light"
          color="yellow"
          title="Price feed is 2 days behind"
          icon={<IconAlertTriangle size={18} />}
        >
          Orders since Dec 15 are compared with the last known wholesale price.
        </BaseAlert>
      ),
      Info: () => (
        <BaseAlert
          variant="light"
          color="blue"
          title="Invoices import nightly"
          icon={<IconInfoCircle size={18} />}
        >
          Uploads after 11 PM appear in this report the following morning.
        </BaseAlert>
      ),
    },
  },
  {
    name: 'BaseEmptyState',
    category: 'Feedback and states',
    summary:
      'A centered icon, title, description and action for a place that has nothing to show yet, such as a new workspace or an inbox with nothing left.',
    do: [
      'Say what will appear here and give the one action that fills it.',
      'Use `variant="light"` for the indicator so it reads as calm, not as an error.',
    ],
    dont: [
      'Do not use it for data-driven blocks; wrap those in `TexoAsync` (or use `TexoEmptyState`) so loading, error and empty look the same everywhere.',
      'Do not show it while data is still loading.',
    ],
    examples: {
      FirstRun: () => (
        <BaseEmptyState
          variant="light"
          icon={<IconFileInvoice size={24} />}
          title="No invoices yet"
          description="Upload a supplier invoice and every line item on it is checked against wholesale."
        >
          <BaseEmptyState.Actions>
            <BaseButton leftSection={<IconPlus size={16} />}>
              Upload invoice
            </BaseButton>
          </BaseEmptyState.Actions>
        </BaseEmptyState>
      ),
    },
  },
  {
    name: 'BaseLoader',
    category: 'Feedback and states',
    summary:
      'A small spinner for a short wait inside a control or next to a label, such as a row saving or a value recalculating.',
    do: [
      'Pair it with a word that says what is happening ("Recalculating").',
      'Use `size="sm"` inline; buttons take `loading` instead.',
    ],
    dont: [
      'Do not use a spinner for a whole page or table; use `TexoAsync` or `BaseSkeleton`, which keep the layout.',
    ],
    examples: {
      Inline: () => (
        <BaseGroup gap="xs">
          <BaseLoader size="sm" />
          <BaseText size="sm" c="dimmed">
            Recalculating balances for Acme Supply
          </BaseText>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseLoadingOverlay',
    category: 'Feedback and states',
    summary:
      'A translucent layer with a spinner over one block while it refreshes, keeping the stale content visible underneath.',
    do: [
      'Put it inside a relatively positioned `BaseBox` (`pos="relative"`) around the block it covers.',
      'Use it for refreshes of content that is already on screen; first loads use skeletons or `TexoAsync`.',
    ],
    dont: [
      'Do not cover the whole page; cover only the block that is updating.',
    ],
    examples: {
      Refreshing: () => {
        const [visible, { toggle }] = useBaseDisclosure(false);
        return (
          <BaseStack gap="sm">
            <BaseBox pos="relative" h={120}>
              <BaseLoadingOverlay
                visible={visible}
                overlayProps={{ blur: 2 }}
              />
              <BaseStack gap="2xs" p="md">
                <BaseText fw={600}>Acme Supply this week</BaseText>
                <BaseText size="sm" c="dimmed">
                  4 orders, 812 units, $118 outstanding
                </BaseText>
              </BaseStack>
            </BaseBox>
            <BaseButton variant="default" onClick={toggle}>
              {visible ? 'Stop refresh' : 'Refresh'}
            </BaseButton>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'BaseNotification',
    category: 'Feedback and states',
    summary:
      "The card used by toasts, rendered in place; reach for it when a panel needs a dismissible status message that looks like the app's toasts.",
    do: [
      'For toasts after an action, call `baseNotifications.show` instead; render this only for a static in-page message.',
      'Give it an icon, a color that matches the outcome and one sentence.',
    ],
    dont: [
      'Do not stack several notifications in a page; show the latest one.',
    ],
    examples: {
      Success: () => (
        <BaseNotification
          icon={<IconCheck size={18} />}
          color="teal"
          title="Export ready"
          withCloseButton={false}
        >
          invoice-audit-dec.csv has 412 orders.
        </BaseNotification>
      ),
      Pending: () => (
        <BaseNotification
          loading
          title="Importing invoices"
          withCloseButton={false}
        >
          18 of 42 processed. You can keep working.
        </BaseNotification>
      ),
    },
  },
  {
    name: 'BaseProgress',
    category: 'Feedback and states',
    summary:
      'A horizontal bar for progress toward a known total (an import, a budget used, a quota), optionally split into sections.',
    do: [
      'Show the numbers next to it; the bar alone is not precise.',
      'Use `BaseProgress.Root` with sections for a breakdown, colored by meaning.',
    ],
    dont: ['Do not use it for an unknown duration; use `BaseLoader`.'],
    examples: {
      Budget: () => (
        <BaseStack gap="xs">
          <BaseGroup justify="space-between">
            <BaseText size="sm" fw={500}>
              December expense budget
            </BaseText>
            <BaseText size="sm" c="dimmed">
              $31,200 of $40,000
            </BaseText>
          </BaseGroup>
          <BaseProgress value={78} aria-label="December expense budget used" />
        </BaseStack>
      ),
      Breakdown: () => (
        <BaseStack gap="xs">
          <BaseText size="sm" fw={500}>
            Orders this month
          </BaseText>
          <BaseProgress.Root size="lg">
            <BaseProgress.Section value={64} color="teal">
              <BaseProgress.Label>Paid 64%</BaseProgress.Label>
            </BaseProgress.Section>
            <BaseProgress.Section value={36} color="red">
              <BaseProgress.Label>Open 36%</BaseProgress.Label>
            </BaseProgress.Section>
          </BaseProgress.Root>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseRingProgress',
    category: 'Feedback and states',
    summary:
      'A ring chart for one or a few shares of a whole, with the headline number in the middle, for compact status beside a label.',
    do: [
      'Put the percentage in `label` and the meaning in text next to the ring.',
      'Use at most three sections.',
    ],
    dont: [
      'Do not use it for trends or comparisons across items; use a chart.',
    ],
    examples: {
      Share: () => (
        <BaseGroup gap="sm">
          <BaseRingProgress
            size={88}
            thickness={8}
            roundCaps
            sections={[{ value: 64, color: 'teal' }]}
            label={
              <BaseText ta="center" fw={700} size="sm">
                64%
              </BaseText>
            }
          />
          <BaseStack gap="2xs">
            <BaseText fw={600}>Paid orders</BaseText>
            <BaseText size="sm" c="dimmed">
              264 of 412 in December
            </BaseText>
          </BaseStack>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseSemiCircleProgress',
    category: 'Feedback and states',
    summary:
      'A half-circle gauge for one value against a limit, such as a quota used or a warehouse utilization target.',
    do: [
      'Set `label` to the value and keep the limit in nearby text.',
      'Use the theme color for neutral progress and red only past a limit.',
    ],
    examples: {
      Utilization: () => (
        <BaseStack gap="2xs" align="center">
          <BaseSemiCircleProgress
            value={72}
            size={180}
            thickness={12}
            filledSegmentColor="primary"
            label="72%"
          />
          <BaseText size="sm" c="dimmed">
            Warehouse utilization, target 80%
          </BaseText>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseSkeleton',
    category: 'Feedback and states',
    summary:
      'Gray placeholder shapes that hold the layout of content while it loads, so the page does not jump.',
    do: [
      'Match the shape of what will appear: text lines, an avatar circle, a chart block.',
      'Prefer `TexoAsync` or the `loading` prop of Texo blocks; use skeletons directly only for custom blocks.',
    ],
    dont: [
      'Do not leave skeletons up when the request failed; show an error state.',
    ],
    examples: {
      Row: () => (
        <BaseGroup gap="sm" wrap="nowrap">
          <BaseSkeleton h={40} w={40} circle />
          <BaseStack gap="xs" w="100%">
            <BaseSkeleton h={12} w="60%" radius="xl" />
            <BaseSkeleton h={12} w="40%" radius="xl" />
          </BaseStack>
        </BaseGroup>
      ),
    },
  },
]);
