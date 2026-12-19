/**
 * `texo init <dir> --platform`: a Texo platform app outside this repo, local first (`texo dev`, no cloud account).
 * The app config, a small data model, the base layer (pages, the Ask AI chat, theme, the agent's CONTEXT.md), a data
 * loader for the gitignored data/ folder with sample rows, and `@texo/platform` + `@texo/ui` from the release tags.
 */
import { TEXO_DEFAULT_TOKENS } from '@texo/tokens';

import {
  DEFAULT_UI_SPEC,
  initTarget,
  PAGE_DEPENDENCIES,
  TYPE_DEV_DEPENDENCIES,
  writeFiles,
} from './init.ts';

/** The @texo/platform release that ships with DEFAULT_UI_SPEC (one release run tags both). */
export const DEFAULT_PLATFORM_SPEC = DEFAULT_UI_SPEC.replace(
  '#ui-v',
  '#platform-v',
);

/** The import name layer pages use for the generated data client. */
const API = '@app/api';

export interface PlatformInitOptions {
  /** npm spec for @texo/ui (default: the release tag). */
  ui?: string;
  /** npm spec for @texo/platform (default: the release tag matching the @texo/ui one). */
  platform?: string;
  /** Package name (default: the directory name). */
  name?: string;
}

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;
/** A single-quoted TypeScript string literal, as Prettier writes them. */
const quote = (text: string) => `'${text.replace(/[\\']/g, '\\$&')}'`;

function packageJson(name: string, ui: string, platform: string) {
  return {
    name,
    private: true,
    version: '0.0.0',
    type: 'module',
    scripts: {
      gen: 'texo gen',
      build: 'texo build',
      dev: 'texo dev',
      load: 'texo load --stage local',
      typecheck: 'tsc -p tsconfig.json',
    },
    dependencies: {
      '@texo/platform': platform,
      '@texo/ui': ui,
      ...PAGE_DEPENDENCIES,
    },
    devDependencies: {
      '@types/bun': '^1.4.5',
      ...TYPE_DEV_DEPENDENCIES,
      vite: '^8.4.4',
    },
    // @texo/platform depends on @texo/ui too: keep one copy, the app's (also when --ui is a local tarball).
    overrides: { '@texo/ui': '$@texo/ui' },
  };
}

const appConfig = (
  worker: string,
  title: string,
) => `// ${title}: everything app-specific the Texo platform reads. Browser-safe (the client and shell import it).
// Local only: \`texo dev\` runs it on this machine. Deploying to Cloudflare later needs the cloud fields of TexoAppConfig.
import type { TexoAppConfig } from '@texo/platform';

export default {
  name: ${quote(worker)},
  title: ${quote(title)},
  description: 'Projects and their tasks, per owner.',
  apiModule: '${API}',
  // Who can sign in (a picker, no passwords) and what "mine" means for each (config/tables.yaml names the fields).
  users: {
    alex: {
      name: 'Alex',
      title: 'team lead',
      role: 'admin',
      scope: {},
      scopeLabel: 'every project',
    },
    jordan: {
      name: 'Jordan',
      title: 'project owner',
      role: 'editor',
      scope: { projects: { owner: 'Jordan' } },
      scopeLabel: 'projects you own',
    },
  },
  search: [
    {
      table: 'projects',
      label: 'Projects',
      path: '/projects/:id',
      title: '{name}',
      description: '{status} · owner {owner}',
    },
  ],
  suggestions: [
    'Add a chart of open tasks per project',
    'Add a Tasks page with the overdue ones first',
    'Make the theme dark with round corners',
  ],
} satisfies TexoAppConfig;
`;

const TABLES = `# The app's data model. Change it, then run \`npm run gen\` (texo gen): it adds a migration to migrations/ and
# regenerates config/tables.gen.ts (the API reads it) and api.gen.ts (the typed client pages import as ${API}).
# \`pii: true\` marks personal data (a person's name, email, phone, address; or \`pii: true\` on a whole table): Ask AI's
# model never sees those values, only placeholders the user sees filled in (texo.app.ts \`assistant.dataToModel\`).
page_limit: 500 # hard cap on rows per page
rate_limit_per_minute: 600 # per client IP

roles:
  editor: [read, write]
  admin: [read, write, delete]

tables:
  projects:
    fields:
      name: { type: text, required: true }
      owner: { type: text, required: true, pii: true }
      status: { type: enum, values: [active, paused, done], required: true }
      budget: { type: number, min: 0 }
  tasks:
    fields:
      project_id: { type: ref, table: projects, required: true }
      title: { type: text, required: true }
      status: { type: enum, values: [todo, doing, done], required: true }
      due: { type: date }
      hours: { type: number, min: 0 }
`;

const PAGES = [
  {
    path: '/projects',
    file: 'Projects',
    title: 'Projects',
    icon: 'folder',
  },
  { path: '/projects/:id', file: 'ProjectDetail', title: 'Project' },
];

const PROJECTS = `import {
  BaseBadge,
  TexoKpiRow,
  TexoPageShell,
  TexoSection,
  TexoTableView,
} from '@texo/ui';
import type { TexoTableViewColumn } from '@texo/ui';
import { href, useMe, useNavigate, useRows } from '${API}';
import type { Project } from '${API}';

type Row = Project & { open: number; logged: number };

const statusColor: Record<Project['status'], string> = {
  active: 'teal',
  paused: 'yellow',
  done: 'gray',
};

const columns: TexoTableViewColumn<Row>[] = [
  { key: 'name', label: 'Project' },
  { key: 'owner', label: 'Owner' },
  {
    key: 'status',
    label: 'Status',
    render: (r) => (
      <BaseBadge variant="light" color={statusColor[r.status]}>
        {r.status}
      </BaseBadge>
    ),
  },
  { key: 'open', label: 'Open tasks', format: 'integer' },
  {
    key: 'logged',
    label: 'Hours logged',
    format: 'number',
    formatOptions: { digits: 1 },
  },
  {
    key: 'budget',
    label: 'Budget',
    format: 'currency',
    formatOptions: { digits: 0 },
  },
];

export default function Projects() {
  const me = useMe();
  const navigate = useNavigate();
  const {
    data: projects = [],
    loading,
    error,
  } = useRows('projects', { mine: true });
  const { data: tasks = [] } = useRows('tasks', { mine: true });

  const rows: Row[] = projects.map((p) => {
    const own = tasks.filter((t) => t.project_id === p.id);
    return {
      ...p,
      open: own.filter((t) => t.status !== 'done').length,
      logged: own.reduce((sum, t) => sum + (t.hours ?? 0), 0),
    };
  });
  const active = projects.filter((p) => p.status === 'active').length;
  const open = rows.reduce((sum, r) => sum + r.open, 0);
  const budget = projects.reduce((sum, p) => sum + (p.budget ?? 0), 0);

  return (
    <TexoPageShell
      title="Projects"
      description={'Every project for ' + me.scopeLabel + ', with its open tasks and hours.'}
    >
      <TexoKpiRow
        items={[
          { label: 'Active projects', value: active, format: 'integer' },
          { label: 'Open tasks', value: open, format: 'integer' },
          {
            label: 'Budget',
            value: budget,
            format: 'currency',
            formatOptions: { digits: 0 },
          },
        ]}
      />
      <TexoSection title="All projects" variant="plain">
        <TexoTableView
          rows={rows}
          columns={columns}
          noun="project"
          caption="Projects"
          search={['name', 'owner']}
          filters={[
            {
              name: 'status',
              kind: 'enum',
              label: 'Status',
              options: ['active', 'paused', 'done'],
            },
          ]}
          defaultSort={{ key: 'name', direction: 'asc' }}
          loading={loading && projects.length === 0}
          error={error}
          emptyTitle="No projects yet"
          emptyDescription="Put rows in data/ and run npm run load."
          onRowClick={(r) => navigate(href('/projects/:id', { id: r.id }))}
        />
      </TexoSection>
    </TexoPageShell>
  );
}
`;

const PROJECT_DETAIL = `import {
  BaseButton,
  TexoEmptyState,
  TexoLoadingState,
  TexoRecordDetail,
  TexoSection,
  TexoTableView,
  baseNotifications,
} from '@texo/ui';
import type { TexoTableViewColumn } from '@texo/ui';
import {
  updateRow,
  useMe,
  useNavigate,
  useParams,
  usePageTitle,
  useRow,
  useRows,
} from '${API}';
import type { Project, Task } from '${API}';

const statuses: Project['status'][] = ['active', 'paused', 'done'];
const statusColor: Record<Project['status'], string> = {
  active: 'teal',
  paused: 'yellow',
  done: 'gray',
};

const taskColumns: TexoTableViewColumn<Task>[] = [
  { key: 'title', label: 'Task' },
  { key: 'status', label: 'Status' },
  { key: 'due', label: 'Due', format: 'date' },
  {
    key: 'hours',
    label: 'Hours',
    format: 'number',
    formatOptions: { digits: 1 },
  },
];

export default function ProjectDetail() {
  const { id } = useParams<'/projects/:id'>();
  const me = useMe();
  const navigate = useNavigate();
  const { data: project, loading, error } = useRow('projects', id);
  // A page with a URL parameter reads only the viewer's rows: {mine: true}.
  const { data: tasks = [] } = useRows('tasks', {
    mine: true,
    project_id: Number(id),
  });
  usePageTitle(project?.name);

  if (loading && !project)
    return <TexoLoadingState rows={6} label="Loading project" />;
  if (!project)
    return (
      <TexoEmptyState
        title="Project not found"
        description={
          error
            ? String(error)
            : 'There is no project ' + id + ' among ' + me.scopeLabel + '.'
        }
        action={
          <BaseButton variant="default" onClick={() => navigate('/projects')}>
            All projects
          </BaseButton>
        }
      />
    );

  const open = tasks.filter((t) => t.status !== 'done').length;
  const logged = tasks.reduce((sum, t) => sum + (t.hours ?? 0), 0);
  const canEdit = me.role === 'admin' || me.role === 'editor';
  const save = (patch: Record<string, string | number>, what: string) =>
    updateRow('projects', project.id, patch).then(
      () => baseNotifications.show({ message: what + ' saved', color: 'teal' }),
      (e: Error) => {
        baseNotifications.show({
          title: 'Could not save the ' + what.toLowerCase(),
          message: e.message,
          color: 'red',
        });
        throw e;
      },
    );

  return (
    <TexoRecordDetail
      variant="page"
      title={project.name}
      status={{ label: project.status, color: statusColor[project.status] }}
      subtitle={'Owner ' + project.owner}
      facts={[
        { label: 'Tasks', value: tasks.length, format: 'integer' },
        { label: 'Open', value: open, format: 'integer' },
        {
          label: 'Hours logged',
          value: logged,
          format: 'number',
          formatOptions: { digits: 1 },
        },
        {
          label: 'Budget',
          value: project.budget,
          format: 'currency',
          formatOptions: { digits: 0 },
        },
      ]}
      sections={[
        {
          title: 'Details',
          fields: [
            {
              label: 'Name',
              value: project.name,
              edit: canEdit
                ? {
                    type: 'text',
                    label: 'Project name',
                    onSave: (name) => save({ name }, 'Name'),
                  }
                : undefined,
            },
            {
              label: 'Status',
              value: project.status,
              edit: canEdit
                ? {
                    type: 'select',
                    options: statuses,
                    label: 'Status',
                    onSave: (status) => save({ status }, 'Status'),
                  }
                : undefined,
            },
            { label: 'Owner', value: project.owner },
            { label: 'Budget', value: project.budget, format: 'currency' },
          ],
        },
      ]}
    >
      <TexoSection title="Tasks" description="Every task on this project" variant="plain">
        <TexoTableView
          rows={tasks}
          columns={taskColumns}
          noun="task"
          caption="Tasks"
          search={['title']}
          defaultSort={{ key: 'due', direction: 'asc' }}
          emptyTitle="No tasks yet"
        />
      </TexoSection>
    </TexoRecordDetail>
  );
}
`;

const ASSISTANT = `// The Ask AI chat: this user's personal assistant. The platform's panel renders this page with AssistantProps (the
// platform's layer-guide.md, "The Ask AI chat"); a user's layer can replace it with users/<id>/Assistant.tsx.
import { IconSparkles } from '@tabler/icons-react';
import {
  TexoActionCard,
  TexoActivityTree,
  TexoBubbles,
  TexoChat,
  TexoDataView,
  TexoPageLink,
  TexoPromptInput,
  TexoQuestion,
  TexoReplyChips,
  TexoSuggestion,
  TexoThread,
  TexoWorkCard,
  useTexoEntrances,
  type TexoWorkState,
} from '@texo/ai-elements';
import { BaseStack, BaseText, BaseThemeIcon } from '@texo/ui';
import type {
  AssistantActivity,
  AssistantChange,
  AssistantProps,
} from '${API}';

const workState = (change: AssistantChange): TexoWorkState =>
  change.state === 'preview'
    ? 'waiting'
    : change.state === 'failed'
      ? 'failed'
      : ['live', 'discarded'].includes(change.state)
        ? 'done'
        : 'working';

/** What the assistant or the builder did (its thinking, queries, checks), live while it works. */
const activityTree = (activity: AssistantActivity | null | undefined) =>
  activity && (
    <TexoActivityTree
      parts={activity.parts}
      live={activity.live}
      seconds={activity.seconds}
    />
  );

export default function Assistant({
  name,
  messages,
  thinking,
  question,
  suggestions,
  send,
  reply,
  back,
  open,
  confirm,
  cancel,
}: AssistantProps) {
  const entering = useTexoEntrances(messages.map((m) => m.id));
  const last = messages.at(-1);
  // A reply shows its live activity once the turn started; before that, a live row stands in for it.
  const working = messages.some((m) => m.activity?.live);
  // A change's card shows once, on the newest message about it.
  const cardOn = new Map(
    messages.flatMap((m) => (m.change ? [[m.change.id, m.id]] : [])),
  );
  return (
    <TexoChat
      empty={
        <BaseStack align="center" gap="md">
          <BaseThemeIcon variant="light" size="xl" radius="xl">
            <IconSparkles size={24} />
          </BaseThemeIcon>
          <BaseStack align="center" gap="2xs">
            <BaseText fw={600}>Hi, I'm {name}</BaseText>
            <BaseText size="sm" c="dimmed" ta="center">
              Ask me about your data, change a record, or reshape your app.
              Nothing changes until you say so.
            </BaseText>
          </BaseStack>
          <TexoSuggestion
            wrap
            suggestions={suggestions}
            onSelect={send}
            disabled={thinking}
          />
        </BaseStack>
      }
      input={
        <BaseStack gap={0}>
          {question && (
            <TexoQuestion
              question={question.text}
              options={question.options}
              onAnswer={send}
              disabled={thinking}
            />
          )}
          <TexoPromptInput
            label={\`Message \${name}\`}
            status={thinking ? 'submitted' : 'ready'}
            placeholder={
              question ? 'Type your own answer' : \`Message \${name}\`
            }
            onSubmit={({ text }) => send(text)}
          />
        </BaseStack>
      }
    >
      {messages.length > 0 && (
        <TexoThread>
          {messages.map((message) => {
            const bubbles =
              message.question && !message.bubbles.length
                ? [message.question.text]
                : message.bubbles;
            const change = message.change;
            const action = message.action;
            return (
              <TexoBubbles
                key={message.id}
                from={message.role}
                bubbles={message.role === 'user' ? [message.text] : bubbles}
                entering={entering.has(message.id)}
                streaming={message.streaming}
                activity={activityTree(message.activity)}
              >
                {message.data && <TexoDataView data={message.data} />}
                {action && (
                  <TexoActionCard
                    title={action.title}
                    record={
                      action.record
                        ? \`\${action.table} #\${action.record}\`
                        : \`New \${action.table} record\`
                    }
                    changes={action.changes}
                    state={action.state}
                    error={action.error}
                    onConfirm={() => confirm(action.id)}
                    onCancel={() => cancel(action.id)}
                  />
                )}
                {change && cardOn.get(change.id) === message.id && (
                  <TexoWorkCard
                    title={change.prompt}
                    status={change.status}
                    state={workState(change)}
                    activity={activityTree(change.activity)}
                    rounds={change.rounds}
                    onBack={back}
                    details={change.details ?? undefined}
                  />
                )}
                {message.link && (
                  <TexoPageLink
                    label={message.link.label}
                    href={message.link.to}
                    onOpen={open}
                  />
                )}
                {message === last && !thinking && message.replies && (
                  <TexoReplyChips replies={message.replies} onSelect={reply} />
                )}
              </TexoBubbles>
            );
          })}
          {thinking && !working && !last?.streaming && (
            <TexoBubbles
              from="assistant"
              bubbles={[]}
              activity={<TexoActivityTree parts={[]} live />}
            />
          )}
        </TexoThread>
      )}
    </TexoChat>
  );
}
`;

const BASE_CONTEXT = (title: string) => `# ${title} (base layer)
Projects and the tasks on them. Each project has an owner; a task belongs to one project, may have a due date and
counts the hours logged on it. Replace this file with what an agent should know about the real app.
The platform's layer guide above covers layers, pages and URLs, the data client, imports, the theme and the Ask AI chat.

## Pages
The team default pages (\`base/pages.json\`), each \`<Name>.tsx\` in \`base/\`: Projects (\`/projects\`: active projects,
open tasks, budget, and a table of projects) whose rows open ProjectDetail (\`/projects/:id\`: the project's facts,
editable name and status, and its tasks).

## Data (\`${API}\`)
- Types \`Project\`, \`Task\`. Roles: editor read and write, admin also delete.
- "My projects", "my tasks", "mine": \`useRows('projects', {mine: true})\`, \`useRows('tasks', {mine: true})\`. A project
  owner gets the projects they own and those projects' tasks; the team lead gets every project. Never filter on
  \`owner: me.name\` and never write a person's name into a page.
- A project's page: \`useRow('projects', id)\` and \`useRows('tasks', {mine: true, project_id: Number(id)})\`.

Tables:
- \`projects\`: id, name, owner (a person's name), status ("active" | "paused" | "done"), budget (USD, may be null).
- \`tasks\`: id, project_id, title, status ("todo" | "doing" | "done"), due (YYYY-MM-DD, may be null), hours (may be null).
`;

// String.raw: the loader's own escapes (\n, \r) stay as written. No backticks inside.
const LOAD = String.raw`// texo load (npm run load = texo load --stage local): puts the app's data into a stage's database, outside the
// migrations. Customer data lives only in the gitignored data/ folder (or the folder --data names): never in git, a seed
// or a migration. One file per table: data/<table>.json (an array of rows) or data/<table>.csv (a header row, then a row
// per line). Columns are the table's fields in config/tables.yaml plus id, so references line up. A load replaces the
// rows of every table it has a file for, so it can run again whenever the data changes.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DataConfig, TexoLoad } from '@texo/platform';
import { config } from './config/tables.gen';

type Row = Record<string, unknown>;

/** CSV with a header row; cells may be double-quoted ("" is a quote inside one). */
function parseCsv(text: string): Row[] {
  const lines: string[][] = [[]];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      lines.at(-1)!.push(cell);
      cell = '';
    } else if (c === '\n') {
      lines.at(-1)!.push(cell);
      cell = '';
      lines.push([]);
    } else if (c !== '\r') cell += c;
  }
  lines.at(-1)!.push(cell);
  const [header = [], ...body] = lines.filter((l) => l.some((v) => v.trim()));
  return body.map((l) =>
    Object.fromEntries(header.map((name, i) => [name.trim(), l[i] ?? ''])),
  );
}

function readRows(dataDir: string, table: string): Row[] | null {
  const file = join(dataDir, table);
  if (existsSync(file + '.json'))
    return JSON.parse(readFileSync(file + '.json', 'utf8')) as Row[];
  if (existsSync(file + '.csv'))
    return parseCsv(readFileSync(file + '.csv', 'utf8'));
  return null;
}

/** A cell as SQL wants it: empty is null, numbers and references are numbers. */
const sqlValue = (type: string, v: unknown) =>
  v === undefined || v === null || v === ''
    ? null
    : type === 'number' || type === 'ref'
      ? Number(v)
      : String(v);

export default (async (db, { dataDir }) => {
  const { tables } = config as DataConfig;
  const loaded = Object.keys(tables).flatMap((table) => {
    const rows = readRows(dataDir, table);
    return rows ? [{ table, rows }] : [];
  });
  if (!loaded.length)
    throw Error(
      'No data in ' + dataDir + ': add <table>.json or <table>.csv for ' + Object.keys(tables).join(', '),
    );
  // Referencing tables come after the tables they reference in config/tables.yaml: clear in reverse, fill in order.
  const statements = [...loaded]
    .reverse()
    .map(({ table }) => db.prepare('DELETE FROM ' + table));
  for (const { table, rows } of loaded) {
    const fields = tables[table]!.fields;
    const types: Record<string, string> = { id: 'number' };
    for (const [name, field] of Object.entries(fields)) types[name] = field.type;
    for (const row of rows) {
      const columns = Object.keys(row);
      const unknown = columns.filter((c) => !Object.hasOwn(types, c));
      if (unknown.length)
        throw Error(table + ': unknown column(s) ' + unknown.join(', '));
      statements.push(
        db
          .prepare(
            'INSERT INTO ' + table + ' (' + columns.join(', ') + ') VALUES (' + columns.map(() => '?').join(', ') + ')',
          )
          .bind(...columns.map((c) => sqlValue(types[c]!, row[c]))),
      );
    }
  }
  await db.batch(statements);
  return Object.fromEntries(loaded.map(({ table, rows }) => [table, rows.length]));
}) satisfies TexoLoad;
`;

/** Fictional sample rows in data/ (gitignored), so a new app has something to show. */
const SAMPLE_PROJECTS = [
  {
    id: 1,
    name: 'Website refresh',
    owner: 'Jordan',
    status: 'active',
    budget: 18000,
  },
  {
    id: 2,
    name: 'Warehouse move',
    owner: 'Riley',
    status: 'active',
    budget: 42000,
  },
  {
    id: 3,
    name: 'Spring hiring',
    owner: 'Jordan',
    status: 'paused',
    budget: 9500,
  },
  {
    id: 4,
    name: 'Customer survey',
    owner: 'Alex',
    status: 'done',
    budget: 3000,
  },
];
const SAMPLE_TASKS = [
  {
    project_id: 1,
    title: 'Draft the new home page',
    status: 'doing',
    due: '2027-01-15',
    hours: 12,
  },
  {
    project_id: 1,
    title: 'Pick a photo set',
    status: 'todo',
    due: '2027-01-22',
    hours: null,
  },
  {
    project_id: 1,
    title: 'Write the pricing page',
    status: 'done',
    due: '2026-12-20',
    hours: 6.5,
  },
  {
    project_id: 2,
    title: 'Book the movers',
    status: 'done',
    due: '2026-12-10',
    hours: 2,
  },
  {
    project_id: 2,
    title: 'Label the shelving',
    status: 'doing',
    due: '2027-01-08',
    hours: 9,
  },
  {
    project_id: 3,
    title: 'Post the job ads',
    status: 'todo',
    due: '2027-02-01',
    hours: null,
  },
  {
    project_id: 4,
    title: 'Send the survey',
    status: 'done',
    due: '2026-11-30',
    hours: 4,
  },
  {
    project_id: 4,
    title: 'Summarize the answers',
    status: 'done',
    due: '2026-12-12',
    hours: 7.5,
  },
];

const AGENTS = (title: string) => `# ${title}

A Texo platform app: one shared base app (\`base/\`) and one layer per user (\`users/<id>/\`) that Ask AI edits.
The platform (\`node_modules/@texo/platform\`) owns the shell, the data API, the build and the change loop; read its
\`src/layer-guide.md\` before writing a page.

## Files
- \`texo.app.ts\`: name, users and what "mine" means for each, ⌘K search, Ask AI suggestions.
- \`config/tables.yaml\`: tables, fields and roles. \`npm run gen\` adds a migration for each change to \`migrations/\`
  (additive: new tables and fields; the database keeps its rows) and regenerates \`config/tables.gen.ts\`,
  \`api.gen.ts\` (the \`${API}\` client) and \`worker.gen.ts\`; never edit those by hand.
- \`base/\`: \`pages.json\`, one \`<Name>.tsx\` per page, \`Assistant.tsx\` (the Ask AI chat), \`theme.json\` (Texo tokens)
  and \`CONTEXT.md\` (what the change agent reads about this app: keep it true when the data model changes).
- \`load.ts\`: loads \`data/<table>.json\` or \`.csv\` into the database (\`npm run load\`).

## Rules
- Customer data lives only in \`data/\` (gitignored): never in git, a seed or a migration.
- Pages import only \`@texo/ui\`, \`@texo/ai-elements\`, \`@texo/markdown\`, \`@mantine/*\`, \`@tabler/icons-react\` and
  \`${API}\`; the build refuses anything else. "Mine" is always \`{mine: true}\`, never a filter on a name.

## Commands
\`npm run gen\`, \`npm run load\`, \`npm run dev\` (the app on this machine, with Ask AI), \`npm run build\`, \`npm run typecheck\`.
Every command needs Bun.
`;

const README = (title: string) => `# ${title}

A [Texo](https://github.com/webdevike/Texo) platform app. Needs Node and [Bun](https://bun.sh).

\`\`\`sh
npm install
npm run gen     # data layer from config/tables.yaml
npm run load    # data/*.json or *.csv into the local database (sample rows to start)
npm run dev     # the app with Ask AI, on this machine
\`\`\`

Sign in as Alex (team lead, every project) or Jordan (only the projects Jordan owns) and ask for a change.
Agents: \`AGENTS.md\`.
`;

const TSCONFIG = {
  compilerOptions: {
    target: 'es2022',
    module: 'preserve',
    moduleResolution: 'bundler',
    lib: ['es2023', 'dom', 'dom.iterable'],
    jsx: 'react-jsx',
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    resolveJsonModule: true,
    allowImportingTsExtensions: true,
    isolatedModules: true,
    types: ['bun', 'vite/client'],
    // The generated client under the name pages import; @texo/ui ships the AI packages as subpaths.
    paths: {
      [API]: ['./api.gen.ts'],
      '@texo/ai-elements': [
        './node_modules/@texo/ui/dist/ai-elements/index.d.ts',
      ],
      '@texo/markdown': ['./node_modules/@texo/ui/dist/markdown/index.d.ts'],
    },
  },
  exclude: ['node_modules', 'dist', 'builds', '.texo', 'data'],
};

/** "my-app" -> "My app". */
const titleOf = (name: string) => {
  const words = name
    .replace(/^@[^/]+\//, '')
    .replace(/[-_\s]+/g, ' ')
    .trim();
  return words ? words[0]!.toUpperCase() + words.slice(1) : 'Texo app';
};

/** Writes a platform app into `dir` (must be empty or missing). Returns the files written. */
export function initPlatformApp(
  dir: string,
  options: PlatformInitOptions = {},
): string[] {
  const { target, name } = initTarget(dir, options.name);
  const ui = options.ui ?? DEFAULT_UI_SPEC;
  const platform = options.platform ?? DEFAULT_PLATFORM_SPEC;
  // Worker names: lowercase letters, digits and dashes.
  const worker =
    name
      .replace(/^@[^/]+\//, '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'texo-app';
  const title = titleOf(name);
  return writeFiles(target, {
    'package.json': json(packageJson(name, ui, platform)),
    'tsconfig.json': json(TSCONFIG),
    '.gitignore': 'node_modules\ndist\nbuilds\n.texo\ndata\n',
    'texo.app.ts': appConfig(worker, title),
    'config/tables.yaml': TABLES,
    'base/pages.json': json(PAGES),
    'base/theme.json': json(TEXO_DEFAULT_TOKENS),
    'base/CONTEXT.md': BASE_CONTEXT(title),
    'base/Assistant.tsx': ASSISTANT,
    'base/Projects.tsx': PROJECTS,
    'base/ProjectDetail.tsx': PROJECT_DETAIL,
    'load.ts': LOAD,
    'data/projects.json': json(SAMPLE_PROJECTS),
    'data/tasks.json': json(SAMPLE_TASKS),
    'AGENTS.md': AGENTS(title),
    'README.md': README(title),
  });
}
