/** A URL's host without `www.` ("supplier.example.com"); the input itself when it is not a URL. */
export declare function getTexoSourceHost(url: string): string;
/** Terminal output without ANSI escape codes (colors, cursor moves, links), for plain display and copying. */
export declare function stripTexoAnsi(text: string): string;
/** Milliseconds as a short duration: `320ms`, `4.2s`, `1m 12s`. */
export declare function formatTexoDuration(ms: number): string;
//# sourceMappingURL=utils.d.ts.map