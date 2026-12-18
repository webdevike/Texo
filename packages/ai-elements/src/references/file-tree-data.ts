// Adapted from shadcn/ui AI Elements File Tree (https://ui.shadcn.com/docs/ai-elements/base/file-tree), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.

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
export function buildTexoFileTree(
  files: readonly TexoFileChange[],
  { collapse = true }: TexoFileTreeOptions = {},
): TexoFileTreeNode[] {
  const root: TexoFileTreeNode = { name: '', path: '', children: [] };
  const folders = new Map<string, TexoFileTreeNode>([['', root]]);
  const seen = new Set<string>();
  for (const file of files) {
    const segments = file.path.split('/').filter((s) => s && s !== '.');
    if (segments.length === 0) continue;
    const path = segments.join('/');
    if (seen.has(path)) continue;
    seen.add(path);
    let parent = root;
    for (let i = 0; i < segments.length - 1; i++) {
      const folderPath = segments.slice(0, i + 1).join('/');
      let folder = folders.get(folderPath);
      if (!folder) {
        folder = { name: segments[i], path: folderPath, children: [] };
        folders.set(folderPath, folder);
        parent.children!.push(folder);
      }
      parent = folder;
    }
    parent.children!.push({
      name: segments[segments.length - 1],
      path,
      file: { ...file, path },
    });
  }
  return finish(root.children!, collapse);
}

function finish(
  nodes: TexoFileTreeNode[],
  collapse: boolean,
): TexoFileTreeNode[] {
  return nodes
    .map((node) => {
      if (!node.children) return node;
      let folder = node;
      let name = node.name;
      while (
        collapse &&
        folder.children!.length === 1 &&
        folder.children![0].children
      ) {
        folder = folder.children![0];
        name = `${name}/${folder.name}`;
      }
      return {
        name,
        path: folder.path,
        children: finish(folder.children!, collapse),
      };
    })
    .sort(
      (a, b) =>
        Number(!a.children) - Number(!b.children) ||
        a.name.localeCompare(b.name),
    );
}

/** Every folder path in a tree, for expanding all of it. */
export function getTexoFileTreeFolders(
  nodes: readonly TexoFileTreeNode[],
): string[] {
  return nodes.flatMap((node) =>
    node.children ? [node.path, ...getTexoFileTreeFolders(node.children)] : [],
  );
}
