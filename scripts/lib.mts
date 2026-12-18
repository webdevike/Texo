// Shared by the guard scripts: the repo root, git, and the workspace packages from pnpm-workspace.yaml.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

export const root = join(import.meta.dirname, '..');

/** git's stdout; throws with git's message on an exit code outside `ok`. */
export function git(args: string[], input?: string, ok = [0]): string {
  const r = spawnSync('git', args, {
    cwd: root,
    input,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (!ok.includes(r.status ?? -1))
    throw new Error(`git ${args.join(' ')}: ${r.stderr.trim()}`);
  return r.stdout;
}

export const lines = (text: string): string[] =>
  text.split('\n').filter(Boolean);

export interface PackageJson {
  name?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}

export interface WorkspacePackage {
  /** Repo-relative directory, e.g. `packages/ui`. */
  dir: string;
  name: string;
  json: PackageJson;
}

export interface WorkspaceYaml {
  packages: string[];
  catalog?: Record<string, string>;
  catalogs?: Record<string, Record<string, string>>;
}

export const readJson = <T,>(path: string): T =>
  JSON.parse(readFileSync(join(root, path), 'utf8')) as T;

export function workspaceYaml(): WorkspaceYaml {
  return parse(
    readFileSync(join(root, 'pnpm-workspace.yaml'), 'utf8'),
  ) as WorkspaceYaml;
}

/** Every workspace package (not the root), from the `dir/*` globs in pnpm-workspace.yaml. */
export function workspacePackages(): WorkspacePackage[] {
  return workspaceYaml().packages.flatMap((glob) => {
    if (!/^[\w.-]+\/\*$/.test(glob))
      throw new Error(
        `pnpm-workspace.yaml: only "dir/*" globs are supported, got "${glob}"`,
      );
    const parent = glob.slice(0, -2);
    return readdirSync(join(root, parent), { withFileTypes: true })
      .filter(
        (d) =>
          d.isDirectory() &&
          existsSync(join(root, parent, d.name, 'package.json')),
      )
      .map((d) => {
        const dir = `${parent}/${d.name}`;
        const json = readJson<PackageJson>(`${dir}/package.json`);
        return { dir, name: json.name ?? dir, json };
      });
  });
}

/** The package that owns a repo-relative file, if any. */
export const ownerOf = (
  packages: WorkspacePackage[],
  file: string,
): WorkspacePackage | undefined =>
  packages.find((p) => file.startsWith(`${p.dir}/`));
