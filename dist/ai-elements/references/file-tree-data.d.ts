/** What happened to a file in the change. */
export type TexoFileChangeStatus = 'added' | 'modified' | 'deleted' | 'renamed';
/** A file the agent changed: its path from the repository root and, when known, the diff stat. */
export interface TexoFileChange {
    path: string;
    status?: TexoFileChangeStatus;
    additions?: number;
    deletions?: number;
}
/** A folder (with `children`) or a file (with `file`) in a tree built by `buildTexoFileTree`. */
export interface TexoFileTreeNode {
    /** The segment shown on the row; collapsed folder chains join theirs (`src/jobs`). */
    name: string;
    /** Full path from the root; unique in the tree. */
    path: string;
    children?: TexoFileTreeNode[];
    file?: TexoFileChange;
}
export interface TexoFileTreeOptions {
    /** Join a folder whose only child is a folder into one row (`src/jobs/audit`). Default `true`. */
    collapse?: boolean;
}
/**
 * Turns flat file paths into folders: folders first, then files, each sorted by name. A path seen
 * twice keeps its first entry.
 */
export declare function buildTexoFileTree(files: readonly TexoFileChange[], { collapse }?: TexoFileTreeOptions): TexoFileTreeNode[];
/** Every folder path in a tree, for expanding all of it. */
export declare function getTexoFileTreeFolders(nodes: readonly TexoFileTreeNode[]): string[];
//# sourceMappingURL=file-tree-data.d.ts.map