// The data model an app declares in config/tables.yaml, as `texo gen` writes it to config/tables.gen.ts.
import { preferences, templateFields, type TexoAppConfig } from './app';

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
  /**
   * Personal data (a person's name, email, phone, address, account number...): Ask AI's model never sees its values
   * unless the app's `assistant.dataToModel` is `full` (privacy.ts). Not on a `ref` (an id): mark the referenced
   * table's fields instead.
   */
  pii?: boolean;
};
export type TableConfig = {
  fields: Readonly<Record<string, FieldConfig>>;
  /** SQL expressions over the table's columns; `{name}` inlines another computed field or a constant. */
  computed?: Readonly<Record<string, string>>;
  /** Every field and computed field of the table is personal data (`FieldConfig.pii`), e.g. a customers table. */
  pii?: boolean;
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
      if (f.pii !== undefined && typeof f.pii !== 'boolean')
        errors.push(`${name}.${col}: pii is true or false`);
      if (f.pii && f.type === 'ref')
        errors.push(
          `${name}.${col}: a ref holds an id, not personal data: mark the fields of ${f.table} pii instead`,
        );
    }
    if (table.pii !== undefined && typeof table.pii !== 'boolean')
      errors.push(`table "${name}": pii is true or false`);
  }
  for (const [id, user] of Object.entries(app.users)) {
    if (!Object.hasOwn(data.roles, user.role))
      errors.push(`user ${id}: unknown role "${user.role}"`);
    for (const [key, scope] of [
      ['scope', user.scope],
      ['home', user.home ?? {}],
    ] as const)
      for (const [table, filters] of Object.entries(scope)) {
        const fields = data.tables[table]?.fields;
        if (!fields) {
          errors.push(`user ${id}: ${key} names unknown table "${table}"`);
          continue;
        }
        for (const [field, value] of Object.entries(filters)) {
          if (!Object.hasOwn(fields, field))
            errors.push(
              `user ${id}: ${key} names unknown field ${table}.${field}`,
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
              `user ${id}: ${key} ${table}.${field} must be a non-empty string, a number or a list of them`,
            );
        }
      }
  }
  for (const kind of app.search ?? []) {
    const { table, path, list, title, description } = kind;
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
    for (const hint of preferences(kind))
      if (hint === 'home') continue;
      else if (
        typeof hint !== 'object' ||
        hint === null ||
        !known.includes(hint.field)
      )
        errors.push(
          `search ${table}: prefer needs a known field (or 'home'), not ${JSON.stringify(hint)}`,
        );
      else if (
        !(typeof hint.value === 'number'
          ? Number.isFinite(hint.value)
          : typeof hint.value === 'string')
      )
        errors.push(
          `search ${table}: prefer ${hint.field} needs a string or number value`,
        );
  }
  if (errors.length) throw Error('config/tables.yaml: ' + errors.join('; '));
}
