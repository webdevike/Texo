import { IconAlertTriangle, IconInbox, IconRefresh } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import {
  BaseButton,
  BaseEmptyState,
  BaseSkeleton,
  BaseStack,
} from '../components';

export interface TexoEmptyStateProps {
  title: ReactNode;
  /** Why it is empty and what to do ("No invoices in this range. Widen the dates."). */
  description?: ReactNode;
  /** A Tabler icon element; defaults to an inbox. */
  icon?: ReactNode;
  /** One button that fixes it (clear filters, create the first record). */
  action?: ReactNode;
}

/** Nothing to show: says why and offers the one next step. */
export function TexoEmptyState({
  title,
  description,
  icon,
  action,
}: TexoEmptyStateProps) {
  return (
    <BaseEmptyState
      data-texo="empty-state"
      py="xl"
      title={title}
      description={description}
      icon={icon ?? <IconInbox size={28} stroke={1.5} />}
      withIndicatorBackground
    >
      {action && <BaseEmptyState.Actions>{action}</BaseEmptyState.Actions>}
    </BaseEmptyState>
  );
}

export interface TexoLoadingStateProps {
  /** Skeleton rows to show (default 4). Match the shape of what is loading. */
  rows?: number;
  /** Accessible label for screen readers. */
  label?: string;
}

/** Placeholder lines while data loads; keeps the layout from jumping. */
export function TexoLoadingState({
  rows = 4,
  label = 'Loading',
}: TexoLoadingStateProps) {
  return (
    <BaseStack
      gap="sm"
      data-texo="loading-state"
      aria-busy="true"
      aria-label={label}
      role="status"
    >
      {Array.from({ length: rows }, (_, i) => (
        <BaseSkeleton key={i} h="1rem" w={i === rows - 1 ? '60%' : '100%'} />
      ))}
    </BaseStack>
  );
}

export interface TexoErrorStateProps {
  title?: ReactNode;
  /** The error (an Error, a message string, or anything with a message). */
  error: unknown;
  /** Shows a Retry button. */
  onRetry?: () => void;
}

function message(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Something went wrong.';
}

/** A failed load: what failed, the reason, and a retry when one makes sense. */
export function TexoErrorState({
  title = 'Could not load this',
  error,
  onRetry,
}: TexoErrorStateProps) {
  return (
    <BaseEmptyState
      data-texo="error-state"
      py="xl"
      variant="light"
      color="red"
      title={title}
      description={message(error)}
      icon={<IconAlertTriangle size={28} stroke={1.5} />}
      role="alert"
    >
      {onRetry && (
        <BaseEmptyState.Actions>
          <BaseButton
            variant="default"
            leftSection={<IconRefresh size={16} />}
            onClick={onRetry}
          >
            Retry
          </BaseButton>
        </BaseEmptyState.Actions>
      )}
    </BaseEmptyState>
  );
}

export interface TexoAsyncProps {
  loading?: boolean;
  error?: unknown;
  /** True when loaded without error but there is nothing to show. */
  empty?: boolean;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;
  onRetry?: () => void;
  /** Skeleton rows while loading. */
  rows?: number;
  children: ReactNode;
}

/**
 * Picks the right state for data from a hook (`{data, loading, error}`): loading skeleton, error
 * with retry, empty state, or the content. Wrap every data-driven block in one.
 */
export function TexoAsync({
  loading,
  error,
  empty,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyAction,
  onRetry,
  rows,
  children,
}: TexoAsyncProps) {
  if (error) return <TexoErrorState error={error} onRetry={onRetry} />;
  if (loading) return <TexoLoadingState rows={rows} />;
  if (empty)
    return (
      <TexoEmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  return <>{children}</>;
}
