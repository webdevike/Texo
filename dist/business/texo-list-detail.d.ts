import type { ReactNode } from 'react';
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
export declare function TexoListDetail({ list, detail, onClose, label, width, }: TexoListDetailProps): import("react").JSX.Element;
//# sourceMappingURL=texo-list-detail.d.ts.map