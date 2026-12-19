// The page spec's expression language: arithmetic over a row's fields plus aggregates over the whole set, never JS.
// A tokenizer and a recursive-descent parser build a small AST that `evaluate` walks; nothing is ever `eval`ed and the
// only property access is a row path (`gallons`, `truck.name`) read through own properties.
// Row functions: round(x[, digits]), abs(x), min(a, b), max(a, b), clamp(x, lo, hi), if(c, a, b).
// Set functions (over every row of the source): sum(x), avg(x), min(x), max(x), count(), norm(x) = (x - min) / (max - min)
// for this row (0..1, 0.5 when all equal), rank(x) = 1 for the largest.
export type Expr =
  | { k: 'num'; v: number }
  | { k: 'str'; v: string }
  | { k: 'field'; name: string }
  | { k: 'un'; op: '-' | '!'; a: Expr }
  | { k: 'bin'; op: string; a: Expr; b: Expr }
  | { k: 'if'; c: Expr; a: Expr; b: Expr }
  | { k: 'call'; fn: string; args: Expr[] };
export type Row = Record<string, unknown>;

/** Function name -> [min args, max args]. min/max take one argument (over the set) or two (of this row). */
const arity: Record<string, [number, number]> = {
  sum: [1, 1],
  avg: [1, 1],
  count: [0, 0],
  norm: [1, 1],
  rank: [1, 1],
  min: [1, 2],
  max: [1, 2],
  round: [1, 2],
  abs: [1, 1],
  clamp: [3, 3],
  if: [3, 3],
};
/** Functions whose one argument is read over every row of the set. */
const setFns: Record<string, true> = {
  sum: true,
  avg: true,
  norm: true,
  rank: true,
  min: true,
  max: true,
};
/** Path segments that would reach an object's machinery instead of a row's data (a Set: `{__proto__: …}` can't hold it). */
const unsafe = new Set(['__proto__', 'prototype', 'constructor']);
const maxLength = 2000;
const maxDepth = 64;

function tokens(src: string) {
  const out: string[] = [];
  const re =
    /\s*(\d+(?:\.\d+)?|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*|"[^"]*"|'[^']*'|>=|<=|==|!=|&&|\|\||[-+*/%(),?:<>!])/y;
  let m: RegExpExecArray | null;
  while (re.lastIndex < src.length && (m = re.exec(src))) out.push(m[1]!);
  const rest = src.slice(re.lastIndex).trim();
  if (rest) throw Error(`Can't read "${rest.slice(0, 20)}" in "${src}"`);
  return out;
}

/** Parses an expression; throws an Error naming the problem. */
export function parseExpr(src: string): Expr {
  if (src.length > maxLength)
    throw Error(`An expression is at most ${maxLength} characters`);
  const t = tokens(src);
  let i = 0,
    depth = 0;
  const peek = () => t[i];
  const take = (s?: string) => {
    const v = t[i++];
    if (v === undefined || (s && v !== s))
      throw Error(`Expected ${s ?? 'more'} in "${src}"`);
    return v;
  };
  const nest = <T>(f: () => T): T => {
    if (++depth > maxDepth) throw Error(`"${src}" nests too deeply`);
    const v = f();
    depth--;
    return v;
  };
  const levels = [
    ['||'],
    ['&&'],
    ['==', '!=', '<', '>', '<=', '>='],
    ['+', '-'],
    ['*', '/', '%'],
  ];
  const ternary = (): Expr =>
    nest(() => {
      const c = binary(0);
      if (peek() !== '?') return c;
      take('?');
      const a = ternary();
      take(':');
      return { k: 'if', c, a, b: ternary() };
    });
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
      ? nest(() => ({ k: 'un', op: take() as '-' | '!', a: unary() }))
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
    if (v.split('.').some((s) => unsafe.has(s)))
      throw Error(`"${v}" is not a field`);
    if (peek() !== '(') return { k: 'field', name: v };
    const range = Object.hasOwn(arity, v) ? arity[v] : undefined;
    if (!range) throw Error(`Unknown function ${v}()`);
    take('(');
    const args: Expr[] = [];
    while (peek() !== ')') {
      args.push(ternary());
      if (peek() !== ',') break;
      take(',');
    }
    take(')');
    if (args.length < range[0] || args.length > range[1])
      throw Error(`${v}() takes ${range.join(' to ')} arguments in "${src}"`);
    return { k: 'call', fn: v, args };
  };
  const e = ternary();
  if (i < t.length) throw Error(`Unexpected "${t[i]}" in "${src}"`);
  return e;
}

/** Every row field an expression reads (`truck.name` as written). */
export function exprFields(e: Expr, out = new Set<string>()): Set<string> {
  const kids =
    e.k === 'un'
      ? [e.a]
      : e.k === 'bin'
        ? [e.a, e.b]
        : e.k === 'if'
          ? [e.c, e.a, e.b]
          : e.k === 'call'
            ? e.args
            : [];
  if (e.k === 'field') out.add(e.name);
  for (const k of kids) exprFields(k, out);
  return out;
}

const num = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v)
    ? v
    : typeof v === 'string' && v.trim() !== '' && Number.isFinite(+v)
      ? +v
      : 0;
/** A row path through own properties only (`truck.name`); undefined when any step is missing. */
export function readPath(row: unknown, path: string): unknown {
  let o = row;
  for (const k of path.split('.')) {
    if (!o || typeof o !== 'object' || !Object.hasOwn(o, k)) return undefined;
    o = (o as Row)[k];
  }
  return o;
}

/** Evaluates `e` for `row`; set functions read `rows` (one column per node per set, cached). Never throws. */
export function evaluate(
  e: Expr,
  row: Row,
  rows: readonly Row[],
  cache = new WeakMap<Expr, number[]>(),
): unknown {
  const ev = (x: Expr, r: Row = row) => evaluate(x, r, rows, cache);
  const column = (x: Expr) => {
    let c = cache.get(x);
    if (!c) cache.set(x, (c = rows.map((r) => num(ev(x, r)))));
    return c;
  };
  switch (e.k) {
    case 'num':
    case 'str':
      return e.v;
    case 'field':
      return readPath(row, e.name);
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
      if (!Object.hasOwn(setFns, e.fn) || e.args.length > 1) {
        switch (e.fn) {
          case 'min':
            return Math.min(num(ev(x!)), num(ev(y!)));
          case 'max':
            return Math.max(num(ev(x!)), num(ev(y!)));
          case 'round': {
            const p = 10 ** Math.max(0, Math.min(10, num(y ? ev(y) : 0)));
            return Math.round(num(ev(x!)) * p) / p;
          }
          case 'abs':
            return Math.abs(num(ev(x!)));
          case 'clamp':
            return Math.min(num(ev(z!)), Math.max(num(ev(y!)), num(ev(x!))));
          default:
            return ev(x!) ? ev(y!) : ev(z!);
        }
      }
      const col = column(x!);
      let lo = Infinity,
        hi = -Infinity,
        total = 0;
      for (const v of col) {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
        total += v;
      }
      switch (e.fn) {
        case 'sum':
          return total;
        case 'avg':
          return col.length ? total / col.length : 0;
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
