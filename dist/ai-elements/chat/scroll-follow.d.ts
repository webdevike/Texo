/** The three numbers that say where a scroll viewport stands. */
export interface TexoScrollMetrics {
    scrollTop: number;
    scrollHeight: number;
    clientHeight: number;
}
/** How far the viewport is from the end of its content, in CSS pixels. */
export declare function distanceFromEnd({ scrollTop, scrollHeight, clientHeight, }: TexoScrollMetrics): number;
/**
 * Whether the scroller follows the live edge after a scroll event. Reaching the end (within
 * `threshold`) follows again; moving up past it releases the view; any other move keeps the
 * previous decision, so a programmatic scroll toward the end never releases it.
 */
export declare function followAfterScroll(following: boolean, previousTop: number, metrics: TexoScrollMetrics, threshold: number): boolean;
/**
 * Where to scroll after the content or the viewport changed size: the end while following or
 * when the reader just started a new turn, else `null` to keep the reader's place.
 */
export declare function scrollTargetAfterChange(following: boolean, newTurn: boolean, metrics: TexoScrollMetrics): number | null;
//# sourceMappingURL=scroll-follow.d.ts.map