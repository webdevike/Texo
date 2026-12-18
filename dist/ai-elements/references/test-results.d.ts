/** One test and how it ended. */
export interface TexoTestCase {
    name: string;
    status: 'passed' | 'failed' | 'skipped';
    /** How long it took, in milliseconds. */
    duration?: number;
    /** The failure message (and stack) of a failed test. */
    error?: string;
}
/** A test file or `describe` block and its tests. */
export interface TexoTestSuite {
    name: string;
    tests: readonly TexoTestCase[];
}
export interface TexoTestResultsProps {
    /** The suites of the run, each with its tests. */
    suites: readonly TexoTestSuite[];
    /** How long the whole run took, in milliseconds. */
    duration?: number;
    /** Set while the run is in progress: the line spins and shows the suites reported so far. */
    running?: boolean;
    /** Line title instead of "Ran 24 tests, 1 failed". */
    title?: string;
    /** Start with the suites open (open by default when a test failed). */
    defaultOpen?: boolean;
}
/** A test run by the agent: pass, fail and skip counts, then each suite and its tests, failures open with their error. */
export declare function TexoTestResults({ suites, duration, running, title, defaultOpen, }: TexoTestResultsProps): import("react").JSX.Element;
//# sourceMappingURL=test-results.d.ts.map