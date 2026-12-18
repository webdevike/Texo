export type CheckName =
  | 'overlap'
  | 'clipped-text'
  | 'contrast'
  | 'spacing'
  | 'tiny-target'
  | 'horizontal-overflow';

export const CHECKS: readonly CheckName[] = [
  'overlap',
  'clipped-text',
  'contrast',
  'spacing',
  'tiny-target',
  'horizontal-overflow',
];

export type Severity = 'error' | 'warning';

/** A rectangle in page coordinates (CSS px from the top left of the document, not the viewport). */
export interface QualityBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface QualityIssue {
  check: CheckName;
  severity: Severity;
  /** A CSS selector that resolves to the offending element. */
  selector: string;
  /** The element's visible text, shortened. */
  text?: string;
  /** What was measured and what to change. */
  detail: string;
  box: QualityBox;
}

export interface QualityReport {
  url: string;
  issues: QualityIssue[];
  counts: { error: number; warning: number };
}

export interface CheckOptions {
  /** Checks to run; all of them by default. */
  checks?: readonly CheckName[];
  /** Only measure elements inside the first match of this selector (horizontal-overflow stays page wide). */
  scope?: string;
  /** Allowed margin and gap values in px. Default: the page's `--mantine-spacing-*` values plus 0 and 2xs. */
  spacingScale?: readonly number[];
}
