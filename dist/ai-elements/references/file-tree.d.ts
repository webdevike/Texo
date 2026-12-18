import { type TexoFileChange } from './file-tree-data';
export interface TexoFileTreeProps {
    /** The changed files, as paths from the repository root with an optional status and diff stat. */
    files: readonly TexoFileChange[];
    /** Join a folder whose only child is a folder into one row (`src/jobs/audit`). */
    collapseFolders?: boolean;
    /** Controlled selected file path, with `onSelect`. */
    selected?: string | null;
    /** Initially selected file path. */
    defaultSelected?: string | null;
    /** Called with a file's path when it is clicked or chosen with Enter. */
    onSelect?: (path: string) => void;
    /** Folder paths open at first; every folder is open when omitted. */
    defaultExpanded?: string[];
    /** Accessible name of the tree. */
    'aria-label'?: string;
}
/** The files an agent changed as a folder tree, with A/M/D badges, line counts and a selected file. */
export declare function TexoFileTree({ files, collapseFolders, selected, defaultSelected, onSelect, defaultExpanded, 'aria-label': ariaLabel, }: TexoFileTreeProps): import("react").JSX.Element;
//# sourceMappingURL=file-tree.d.ts.map