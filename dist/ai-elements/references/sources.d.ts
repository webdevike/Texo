import type { TexoSourceDocumentPart, TexoSourceUrlPart } from '../ui-message';
/** A link the agent used: its URL and, when known, the page title. */
export interface TexoSource {
    url: string;
    title?: string;
    id?: string;
}
export interface TexoSourcesProps {
    /** The sources of the reply, as `{ url, title }` items or AI SDK `source-url` and `source-document` parts, deduplicated by URL. */
    sources: readonly (TexoSource | TexoSourceUrlPart | TexoSourceDocumentPart)[];
    /** Show each link's domain initials in a small avatar instead of the globe icon. */
    withFavicons?: boolean;
    /** Image URL for a link's avatar (your own favicon proxy, say); nothing is fetched from other sites unless you return one. */
    getFavicon?: (url: string) => string | undefined;
    /** Start with the list open. */
    defaultOpen?: boolean;
    /** Controlled open state, with `onOpenChange`. */
    open?: boolean;
    /** Called when the list opens or closes. */
    onOpenChange?: (open: boolean) => void;
}
/** The links an agent used for a reply: a "Used 3 sources" line that opens into one link per source. */
export declare function TexoSources({ sources, withFavicons, getFavicon, defaultOpen, open, onOpenChange, }: TexoSourcesProps): import("react").JSX.Element | null;
//# sourceMappingURL=sources.d.ts.map