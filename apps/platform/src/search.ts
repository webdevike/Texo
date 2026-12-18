// The ⌘K palette's record rows from `GET /api/search`: one group per `search` kind, each row naming its record on a
// second line, and a last "See all" row to the kind's list page when more rows match than the palette shows.
// Browser- and Node-safe.
import { fillTemplate, templateFields, type TexoRecordSearch } from './app';
import { fillPath } from './pages';

/** `GET /api/search`'s answer: per kind, the first rows and how many match. */
export type SearchFound = Record<
  string,
  { rows: ({ id: number } & Record<string, unknown>)[]; total: number }
>;
/** One palette row: a record (`to` its page) or, with `all`, the kind's list page filtered by the query. */
type RecordItem = {
  id: string;
  label: string;
  description?: string;
  to: string;
  all?: true;
};

/**
 * The palette's record groups for `q`. A row's second line is `#<id>` (when neither template shows the id) then the
 * kind's description, so same-named records differ. `show` turns a field's value into text.
 */
export function recordGroups(
  kinds: readonly TexoRecordSearch[],
  found: SearchFound,
  q: string,
  show: (value: unknown) => string,
): { label: string; items: RecordItem[] }[] {
  return kinds.map((kind) => {
    const { rows = [], total = 0 } = found[kind.table] ?? {};
    const showsId = [kind.title, kind.description ?? '']
      .flatMap(templateFields)
      .includes('id');
    const items: RecordItem[] = rows.map((row) => ({
      id: kind.path + row.id,
      label: fillTemplate(kind.title, row, show),
      description:
        [
          showsId ? '' : '#' + row.id,
          kind.description ? fillTemplate(kind.description, row, show) : '',
        ]
          .filter(Boolean)
          .join(' · ') || undefined,
      to: fillPath(kind.path, { id: row.id }),
    }));
    if (total > rows.length)
      items.push({
        id: 'all:' + kind.table,
        label: `See all ${total} ${kind.label.toLowerCase()} matching '${q}'`,
        to:
          (kind.list ??
            (kind.path.slice(0, kind.path.indexOf('/:id')) || '/')) +
          '?' +
          new URLSearchParams({ q }),
        all: true,
      });
    return { label: kind.label, items };
  });
}
