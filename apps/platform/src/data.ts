// The data model an app declares in config/tables.yaml, as `texo gen` writes it to config/tables.gen.ts.
import { templateFields, type TexoAppConfig } from './app';

export type FieldType = 'text' | 'number' | 'date' | 'enum' | 'ref';
export type FieldConfig = {
  type: FieldType;
  required?: boolean;
  min?: number;
  max?: number;
  /** enum only */
  values?: readonly string[];
  /** ref only: the referenced table (rows join by its id) */
  table?: string;
};
export type TableConfig = {
  fields: Readonly<Record<string, FieldConfig>>;
  /** SQL expressions over the table's columns; `{name}` inlines another computed field or a constant. */
  computed?: Readonly<Record<string, string>>;
};
export type Permission = 'read' | 'write' | 'delete';
export type DataConfig = {
  /** Named numbers usable in computed fields as `{name}` and exported to pages camelCased. */
  constants?: Readonly<Record<string, number>>;
  /** Hard cap on rows per page. */
  page_limit: number;
  /** Per client IP, per Worker isolate. */
  rate_limit_per_minute: number;
  roles: Readonly<Record<string, readonly Permission[]>>;
  tables: Readonly<Record<string, TableConfig>>;
};

const fieldTypes: FieldType[] = ['text', 'number', 'date', 'enum', 'ref'];

/**
 * Refuses a config the API could not serve; scopes and roles in the app config must name real tables and fields, and
 * a scope value is a non-empty string, a number or a list of them (`IN`; an empty list matches nothing).
 */
export function validateData(data: DataConfig, app: TexoAppConfig) {
  const errors: string[] = [];
  for (const [name, table] of Object.entries(data.tables)) {
    if (!/^[a-z_][a-z0-9_]*$/.test(name))
      errors.push(`table "${name}": use snake_case`);
    // The platform's own tables (migrations/0001_platform.sql, NNNN_assistant.sql) and the migration log stay apart.
    if (
      ['changes', 'versions', 'd1_migrations'].includes(name) ||
      name.startsWith('assistant_')
    )
      errors.push(
        `table "${name}": the platform's own table, pick another name`,
      );
    for (const [col, f] of Object.entries(table.fields)) {
      if (!/^[a-z_][a-z0-9_]*$/.test(col) || col === 'id')
        errors.push(`${name}.${col}: bad field name`);
      if (!fieldTypes.includes(f.type))
        errors.push(`${name}.${col}: unknown type "${f.type}"`);
      if (f.type === 'enum' && !f.values?.length)
        errors.push(`${name}.${col}: enum needs values`);
      if (f.type === 'ref' && !(f.table && Object.hasOwn(data.tables, f.table)))
        errors.push(`${name}.${col}: ref needs a known table`);
    }
  }
  for (const [id, user] of Object.entries(app.users)) {
    if (!Object.hasOwn(data.roles, user.role))
      errors.push(`user ${id}: unknown role "${user.role}"`);
    for (const [table, filters] of Object.entries(user.scope)) {
      const fields = data.tables[table]?.fields;
      if (!fields) {
        errors.push(`user ${id}: scope names unknown table "${table}"`);
        continue;
      }
      for (const [field, value] of Object.entries(filters)) {
        if (!Object.hasOwn(fields, field))
          errors.push(
            `user ${id}: scope names unknown field ${table}.${field}`,
          );
        const values: readonly unknown[] = Array.isArray(value)
          ? value
          : [value];
        if (
          !values.every((v) =>
            typeof v === 'number'
              ? Number.isFinite(v)
              : typeof v === 'string' && v.trim() !== '',
          )
        )
          errors.push(
            `user ${id}: scope ${table}.${field} must be a non-empty string, a number or a list of them`,
          );
      }
    }
  }
  for (const { table, path, list, title, description } of app.search ?? []) {
    const config = data.tables[table];
    if (!config) {
      errors.push(`search: unknown table "${table}"`);
      continue;
    }
    if (!/\/:id(\/|$)/.test(path))
      errors.push(`search ${table}: path ${path} needs an :id parameter`);
    if (list !== undefined && !/^\/[^:?#]*$/.test(list))
      errors.push(
        `search ${table}: list ${list} must be a page path without parameters`,
      );
    const known = [
      'id',
      ...Object.keys(config.fields),
      ...Object.keys(config.computed ?? {}),
    ];
    for (const field of [title, description ?? ''].flatMap(templateFields))
      if (!known.includes(field))
        errors.push(`search ${table}: unknown field {${field}}`);
  }
  if (errors.length) throw Error('config/tables.yaml: ' + errors.join('; '));
}
