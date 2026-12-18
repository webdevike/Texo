import type { ReactNode } from 'react';

import {
  BaseBox,
  BaseCloseButton,
  BaseDrawer,
  BaseGroup,
  BaseScrollArea,
} from '../components';
import { useBaseMediaQuery } from '../mantine-base';

export interface TexoListDetailProps {
  /** The list or table. Stays interactive while a detail is open. */
  list: ReactNode;
  /** The open record (usually a TexoRecordDetail); `null` closes the panel. */
  detail: ReactNode | null;
  onClose: () => void;
  /** Accessible name of the panel ("Invoice details"). */
  label?: string;
  /** Panel width on wide screens (default `26rem`). */
  width?: string;
}

/**
 * List with a slide-out detail panel that resizes the list instead of covering it, so the list
 * stays usable. Below the `md` breakpoint the detail opens as a drawer.
 */
export function TexoListDetail({
  list,
  detail,
  onClose,
  label = 'Details',
  width = '26rem',
}: TexoListDetailProps) {
  const wide = useBaseMediaQuery('(min-width: 62em)', true);
  const open = detail !== null && detail !== undefined && detail !== false;
  if (!wide) {
    return (
      <>
        {list}
        <BaseDrawer
          opened={open}
          onClose={onClose}
          position="right"
          size="lg"
          title={label}
        >
          {detail}
        </BaseDrawer>
      </>
    );
  }
  return (
    <BaseBox
      data-texo="list-detail"
      style={{
        display: 'flex',
        gap: 'var(--mantine-spacing-md)',
        alignItems: 'flex-start',
      }}
    >
      <BaseBox style={{ flex: 1, minWidth: 0 }}>{list}</BaseBox>
      {open && (
        <BaseBox
          component="aside"
          aria-label={label}
          bg="var(--texo-color-card)"
          style={{
            width,
            flexShrink: 0,
            position: 'sticky',
            top: 'var(--mantine-spacing-md)',
            border:
              'var(--texo-border-width) solid var(--mantine-color-default-border)',
            borderRadius: 'var(--mantine-radius-default)',
          }}
        >
          <BaseGroup justify="flex-end" px="xs" pt="xs">
            <BaseCloseButton
              aria-label={`Close ${label.toLowerCase()}`}
              onClick={onClose}
            />
          </BaseGroup>
          <BaseScrollArea.Autosize mah="calc(100vh - 8rem)" px="md" pb="md">
            {detail}
          </BaseScrollArea.Autosize>
        </BaseBox>
      )}
    </BaseBox>
  );
}
