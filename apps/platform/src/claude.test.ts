import { expect, test } from 'bun:test';
import { partialJson } from './claude';

const step = {
  say: ['Hi **Sam**, "T-05" ran 12% over.', 'Ça va? \u00e9 \\ done'],
  query: { table: 'invoices', limit: 25, by: ['truck_id'] },
  replies: ['Show fills'],
};
const json = JSON.stringify(step);

test('a JSON text cut anywhere reads as the longest value it already holds', () => {
  expect(partialJson('')).toBeNull();
  expect(partialJson('{')).toEqual({});
  expect(partialJson('{"sa')).toEqual({});
  expect(partialJson('{"say"')).toEqual({});
  expect(partialJson('{"say":')).toEqual({});
  expect(partialJson('{"say":["Hi **Sa')).toEqual({ say: ['Hi **Sa'] });
  expect(partialJson('{"say":["Hi","')).toEqual({ say: ['Hi', ''] });
  // A pending escape or a half \u escape waits for the rest.
  expect(partialJson('{"say":["a \\')).toEqual({ say: ['a '] });
  expect(partialJson('{"say":["a \\u00')).toEqual({ say: ['a '] });
  expect(partialJson('{"say":["a \\"b')).toEqual({ say: ['a "b'] });
  // A number or literal cut short is left out until it is whole.
  expect(partialJson('{"say":[],"query":{"limit":2')).toEqual({
    say: [],
    query: { limit: 2 },
  });
  expect(partialJson('{"say":[],"ok":tr')).toEqual({ say: [] });
  // Every prefix of a real answer reads, its say only ever growing, and the whole text reads as itself.
  let said = '';
  for (let end = 1; end <= json.length; end++) {
    const value = partialJson(json.slice(0, end)) as { say?: string[] } | null;
    const now = (value?.say ?? []).join('\n');
    expect(now.startsWith(said)).toBe(true);
    said = now;
  }
  expect(partialJson(json)).toEqual(step);
});
