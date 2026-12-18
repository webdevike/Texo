// Adapted from shadcn/ui AI Elements File Tree (https://ui.shadcn.com/docs/ai-elements/base/file-tree), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import {
  IconBraces,
  IconChevronRight,
  IconFile,
  IconFileCode,
  IconFileText,
  IconFolder,
  IconFolderOpen,
  IconTable,
} from '@tabler/icons-react';
import {
  BaseBadge,
  BaseBox,
  BaseGroup,
  BaseText,
  BaseTree,
  BaseVisuallyHidden,
  useBaseTree,
  useBaseUncontrolled,
  type BaseTreeProps,
} from '@texo/ui';
import { useMemo, type KeyboardEvent } from 'react';

import {
  buildTexoFileTree,
  getTexoFileTreeFolders,
  type TexoFileChange,
  type TexoFileChangeStatus,
  type TexoFileTreeNode,
} from './file-tree-data';
import classes from './references.module.css';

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

type TreeData = BaseTreeProps['data'];

const STATUS: Record<
  TexoFileChangeStatus,
  { letter: string; label: string; color: string }
> = {
  added: { letter: 'A', label: 'added', color: 'teal' },
  modified: { letter: 'M', label: 'modified', color: 'blue' },
  deleted: { letter: 'D', label: 'deleted', color: 'red' },
  renamed: { letter: 'R', label: 'renamed', color: 'gray' },
};

const CODE =
  /\.(m?[jt]sx?|c[jt]s|py|go|rs|rb|java|kt|swift|php|sh|css|scss|html|vue|svelte)$/;
const DATA = /\.(csv|tsv|xlsx?|parquet|sql)$/;
const CONFIG = /\.(json|ya?ml|toml)$/;
const DOC = /\.(md|mdx|txt|rst|pdf)$/;

function fileIcon(name: string) {
  if (CODE.test(name)) return <IconFileCode size={16} />;
  if (DATA.test(name)) return <IconTable size={16} />;
  if (CONFIG.test(name)) return <IconBraces size={16} />;
  if (DOC.test(name)) return <IconFileText size={16} />;
  return <IconFile size={16} />;
}

function toData(nodes: readonly TexoFileTreeNode[]): TreeData {
  return nodes.map((node) => ({
    label: node.name,
    value: node.path,
    children: node.children && toData(node.children),
    nodeProps: { file: node.file },
  }));
}

/** The files an agent changed as a folder tree, with A/M/D badges, line counts and a selected file. */
export function TexoFileTree({
  files,
  collapseFolders = true,
  selected,
  defaultSelected = null,
  onSelect,
  defaultExpanded,
  'aria-label': ariaLabel = 'Changed files',
}: TexoFileTreeProps) {
  // Stable data: the tree re-initializes its state whenever `data` changes identity.
  const nodes = useMemo(
    () => buildTexoFileTree(files, { collapse: collapseFolders }),
    [files, collapseFolders],
  );
  const data = useMemo(() => toData(nodes), [nodes]);
  const [current, setCurrent] = useBaseUncontrolled<string | null>({
    value: selected,
    defaultValue: defaultSelected,
    finalValue: null,
  });
  const tree = useBaseTree({
    initialExpandedState: Object.fromEntries(
      (defaultExpanded ?? getTexoFileTreeFolders(nodes)).map((path) => [
        path,
        true,
      ]),
    ),
    selectedState: current ? [current] : [],
  });
  const choose = (path: string) => {
    setCurrent(path);
    onSelect?.(path);
  };
  // Enter on a focused file selects it (arrow keys and Space come from the tree).
  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>(
      '[role=treeitem]',
    );
    if (event.key !== 'Enter' || !item || item.hasAttribute('aria-expanded'))
      return;
    event.preventDefault();
    choose(item.dataset.value!);
  };
  return (
    <BaseTree
      data={data}
      tree={tree}
      levelOffset="md"
      aria-label={ariaLabel}
      className={classes.tree}
      onKeyDown={onKeyDown}
      renderNode={({
        node,
        expanded,
        hasChildren,
        selected: isSelected,
        elementProps,
      }) => {
        const file = (node.nodeProps as { file?: TexoFileChange } | undefined)
          ?.file;
        const status = file?.status && STATUS[file.status];
        return (
          <BaseGroup
            {...elementProps}
            gap="xs"
            wrap="nowrap"
            className={`${elementProps.className} ${classes.treeRow}`}
            onClick={(event) => {
              elementProps.onClick(event);
              if (!hasChildren) choose(node.value);
            }}
          >
            {hasChildren ? (
              <BaseBox
                component="span"
                className={classes.treeChevron}
                data-open={expanded || undefined}
                aria-hidden
              >
                <IconChevronRight size={16} />
              </BaseBox>
            ) : (
              <BaseBox
                component="span"
                className={classes.treeSpacer}
                aria-hidden
              />
            )}
            <BaseBox component="span" className={classes.treeIcon} aria-hidden>
              {hasChildren ? (
                expanded ? (
                  <IconFolderOpen size={16} />
                ) : (
                  <IconFolder size={16} />
                )
              ) : (
                fileIcon(node.value)
              )}
            </BaseBox>
            <BaseText
              component="span"
              size="sm"
              truncate
              className={classes.treeName}
              data-deleted={file?.status === 'deleted' || undefined}
              fw={isSelected ? 500 : undefined}
            >
              {node.label}
            </BaseText>
            {file &&
              (file.additions !== undefined ||
                file.deletions !== undefined) && (
                <BaseText
                  component="span"
                  size="xs"
                  ff="monospace"
                  className={classes.noShrink}
                >
                  {file.additions !== undefined && (
                    <BaseText span inherit className={classes.added}>
                      +{file.additions}
                    </BaseText>
                  )}
                  {file.additions !== undefined &&
                    file.deletions !== undefined &&
                    ' '}
                  {file.deletions !== undefined && (
                    <BaseText span inherit className={classes.danger}>
                      -{file.deletions}
                    </BaseText>
                  )}
                </BaseText>
              )}
            {status && (
              <BaseBadge
                variant="light"
                color={status.color}
                size="sm"
                radius="sm"
                w={24}
                px={0}
                className={classes.noShrink}
              >
                {status.letter}
                <BaseVisuallyHidden>, {status.label}</BaseVisuallyHidden>
              </BaseBadge>
            )}
          </BaseGroup>
        );
      }}
    />
  );
}
