import { type ReactNode } from 'react';
import type { TexoSourceUrlPart } from '../ui-message';
/** A source behind a claim: its URL, title and the passage that supports it. */
export interface TexoCitationSource {
    url: string;
    title?: string;
    /** The passage from the source that supports the sentence. */
    quote?: string;
    /** A short note on what the source is, when there is no quote. */
    description?: string;
}
export interface TexoInlineCitationProps {
    /** The sources the sentence rests on, as items or AI SDK `source-url` parts; with more than one, the card pages through them. */
    sources: readonly (TexoCitationSource | TexoSourceUrlPart)[];
    /** Marker text instead of the first source's domain, such as a citation number ("1"). */
    label?: ReactNode;
}
/** A source marker inside a sentence that shows the source's title, link and quote on hover or focus. */
export declare function TexoInlineCitation({ sources, label, }: TexoInlineCitationProps): import("react").JSX.Element | null;
//# sourceMappingURL=inline-citation.d.ts.map