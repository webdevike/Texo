// SPIKE (spike/page-spec): the page spec's computed-field language. Arithmetic over a row's fields plus aggregates
// over the whole set, never JS: a tokenizer and a recursive-descent parser build a tiny AST that `evaluate` walks.
// Fields: `gallons`, `truck.name` (a joined row). Numbers, + - * / %, unary -, parentheses, ?: and comparisons.
// Row functions: round(x[, digits]), abs(x), min(a, b), max(a, b), clamp(x, lo, hi), if(c, a, b).
// Set functions (over every row of the source): sum(x), avg(x), min(x), max(x), count(), norm(x) = (x - min) / (max - min)
// for this row (0..1, 0.5 when all equal), rank(x) = 1 for the largest.
export type Expr =
  | { k: 'num'; v: number }
  | { k: 'str'; v: string }
  | { k: 'field'; name: string }
  | { k: 'un'; op: string; a: Expr }
  | { k: 'bin'; op: string; a: Expr; b: Expr }
  | { k: 'if'; c: Expr; a: Expr; b: Expr }
  | { k: 'call'; fn: string; args: Expr[] };
export type Row = Record<string, unknown>;

const setFns = new Set(['sum', 'avg', 'count', 'norm', 'rank']);
const rowFns = new Set(['round', 'abs', 'clamp', 'if']);

function tokens(src: string) {
  const out: string[] = [];
  const re =
    /\s*(\d+(?:\.\d+)?|[A-Za-z_][\w.]*|"[^"]*"|'[^']*'|>=|<=|==|!=|&&|\|\||[-+*/%(),?:<>!])/y;
  let m: RegExpExecArray | null;
  re.lastIndex = 0;
  while (re.lastIndex < src.length && (m = re.exec(src))) out.push(m[1]!);
  if (src.slice(re.lastIndex).trim())
    throw Error(`Can't read "${src.slice(re.lastIndex).trim()}"`);
  return out;
}

export function parseExpr(src: string): Expr {
  const t = tokens(src);
  let i = 0;
  const peek = () => t[i];
  const take = (s?: string) => {
    const v = t[i++];
    if (v === undefined || (s && v !== s))
      throw Error(`Expected ${s ?? 'more'} in "${src}"`);
    return v;
  };
  const levels = [
    ['||'],
    ['&&'],
    ['==', '!=', '<', '>', '<=', '>='],
    ['+', '-'],
    ['*', '/', '%'],
  ];
  const ternary = (): Expr => {
    const c = binary(0);
    if (peek() !== '?') return c;
    take('?');
    const a = ternary();
    take(':');
    return { k: 'if', c, a, b: ternary() };
  };
  const binary = (l: number): Expr => {
    if (l === levels.length) return unary();
    let a = binary(l + 1);
    while (levels[l]!.includes(peek() ?? '')) {
      const op = take();
      a = { k: 'bin', op, a, b: binary(l + 1) };
    }
    return a;
  };
  const unary = (): Expr =>
    peek() === '-' || peek() === '!'
      ? { k: 'un', op: take(), a: unary() }
      : atom();
  const atom = (): Expr => {
    const v = take();
    if (v === '(') {
      const e = ternary();
      take(')');
      return e;
    }
    if (/^\d/.test(v)) return { k: 'num', v: Number(v) };
    if (/^["']/.test(v)) return { k: 'str', v: v.slice(1, -1) };
    if (!/^[A-Za-z_]/.test(v)) throw Error(`Unexpected "${v}" in "${src}"`);
    if (peek() !== '(') return { k: 'field', name: v };
    take('(');
    const args: Expr[] = [];
    while (peek() !== ')') {
      args.push(ternary());
      if (peek() === ',') take(',');
      else break;
    }
    take(')');
    if (!setFns.has(v) && !rowFns.has(v) && v !== 'min' && v !== 'max')
      throw Error(`Unknown function ${v}()`);
    return { k: 'call', fn: v, args };
  };
  const e = ternary();
  if (i < t.length) throw Error(`Unexpected "${t[i]}" in "${src}"`);
  return e;
}

const num = (v: unknown) =>
  typeof v === 'number'
    ? v
    : typeof v === 'string' && v !== '' && !isNaN(+v)
      ? +v
      : 0;
const get = (row: Row, name: string): unknown =>
  name
    .split('.')
    .reduce<unknown>(
      (o, k) => (o && typeof o === 'object' ? (o as Row)[k] : undefined),
      row,
    );

/** Evaluates `e` for `row`; set functions read `rows` (cached per node per set). */
export function evaluate(
  e: Expr,
  row: Row,
  rows: readonly Row[],
  cache = new WeakMap<Expr, unknown>(),
): unknown {
  const ev = (x: Expr, r: Row = row) => evaluate(x, r, rows, cache);
  const column = (x: Expr) => {
    let c = cache.get(x) as number[] | undefined;
    if (!c) cache.set(x, (c = rows.map((r) => num(ev(x, r)))));
    return c;
  };
  switch (e.k) {
    case 'num':
    case 'str':
      return e.v;
    case 'field':
      return get(row, e.name);
    case 'un':
      return e.op === '-' ? -num(ev(e.a)) : !ev(e.a);
    case 'if':
      return ev(e.c) ? ev(e.a) : ev(e.b);
    case 'bin': {
      const a = ev(e.a),
        b = ev(e.b);
      switch (e.op) {
        case '+':
          return num(a) + num(b);
        case '-':
          return num(a) - num(b);
        case '*':
          return num(a) * num(b);
        case '/':
          return num(b) === 0 ? 0 : num(a) / num(b);
        case '%':
          return num(b) === 0 ? 0 : num(a) % num(b);
        case '==':
          return a === b;
        case '!=':
          return a !== b;
        case '<':
          return num(a) < num(b);
        case '>':
          return num(a) > num(b);
        case '<=':
          return num(a) <= num(b);
        case '>=':
          return num(a) >= num(b);
        case '&&':
          return a && b;
        default:
          return a || b;
      }
    }
    case 'call': {
      const [x, y, z] = e.args;
      if (e.fn === 'count') return rows.length;
      if ((e.fn === 'min' || e.fn === 'max') && e.args.length === 2)
        return Math[e.fn](num(ev(x!)), num(ev(y!)));
      if (e.fn === 'round') {
        const p = 10 ** num(y ? ev(y) : 0);
        return Math.round(num(ev(x!)) * p) / p;
      }
      if (e.fn === 'abs') return Math.abs(num(ev(x!)));
      if (e.fn === 'clamp')
        return Math.min(num(ev(z!)), Math.max(num(ev(y!)), num(ev(x!))));
      if (e.fn === 'if') return ev(x!) ? ev(y!) : ev(z!);
      const col = column(x!);
      const lo = Math.min(...col),
        hi = Math.max(...col);
      switch (e.fn) {
        case 'sum':
          return col.reduce((s, v) => s + v, 0);
        case 'avg':
          return col.length ? col.reduce((s, v) => s + v, 0) / col.length : 0;
        case 'min':
          return col.length ? lo : 0;
        case 'max':
          return col.length ? hi : 0;
        case 'norm':
          return hi === lo ? 0.5 : (num(ev(x!)) - lo) / (hi - lo);
        default: {
          const v = num(ev(x!));
          return 1 + col.filter((c) => c > v).length;
        }
      }
    }
  }
}
