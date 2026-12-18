import type { ReactNode } from 'react';
import { type TexoFormat, type TexoFormatOptions } from './format';
export interface TexoRecordField {
    label: ReactNode;
    value: unknown;
    format?: TexoFormat;
    formatOptions?: TexoFormatOptions;
    /** Take the full row (long text, a chart). */
    wide?: boolean;
}
export interface TexoRecordSection {
    title?: ReactNode;
    fields: readonly TexoRecordField[];
}
export interface TexoRecordDetailProps {
    title: ReactNode;
    /** One line under the title (id, date, owner). */
    subtitle?: ReactNode;
    /** A quiet status pill ({ label: 'Overpaid', color: 'red' }). */
    status?: {
        label: ReactNode;
        color?: string;
    };
    /** Buttons for what the user does with this record. */
    actions?: ReactNode;
    sections: readonly TexoRecordSection[];
    /** Extra content after the fields (a chart, a history list). */
    children?: ReactNode;
    /** Field columns on wide screens (default 2). */
    columns?: 1 | 2 | 3;
}
/** One record's details: header, labeled values in sections, then anything extra. For panels, drawers and modals. */
export declare function TexoRecordDetail({ title, subtitle, status, actions, sections, children, columns, }: TexoRecordDetailProps): import("react").JSX.Element;
//# sourceMappingURL=texo-record-detail.d.ts.map