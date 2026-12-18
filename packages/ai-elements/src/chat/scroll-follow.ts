/** The three numbers that say where a scroll viewport stands. */
export interface TexoScrollMetrics {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

/** How far the viewport is from the end of its content, in CSS pixels. */
export function distanceFromEnd({
  scrollTop,
  scrollHeight,
  clientHeight,
}: TexoScrollMetrics): number {
  return Math.max(0, scrollHeight - scrollTop - clientHeight);
}

/**
 * Whether the scroller follows the live edge after a scroll event. Reaching the end (within
 * `threshold`) follows again; moving up past it releases the view; any other move keeps the
 * previous decision, so a programmatic scroll toward the end never releases it.
 */
export function followAfterScroll(
  following: boolean,
  previousTop: number,
  metrics: TexoScrollMetrics,
  threshold: number,
): boolean {
  if (distanceFromEnd(metrics) <= threshold) return true;
  if (metrics.scrollTop < previousTop) return false;
  return following;
}

/**
 * Where to scroll after the content or the viewport changed size: the end while following or
 * when the reader just started a new turn, else `null` to keep the reader's place.
 */
export function scrollTargetAfterChange(
  following: boolean,
  newTurn: boolean,
  metrics: TexoScrollMetrics,
): number | null {
  if (!following && !newTurn) return null;
  const end = Math.max(0, metrics.scrollHeight - metrics.clientHeight);
  return end === metrics.scrollTop ? null : end;
}
