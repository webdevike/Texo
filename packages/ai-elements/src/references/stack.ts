// Adapted from shadcn/ui AI Elements Stack Trace (https://ui.shadcn.com/docs/ai-elements/base/stack-trace), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.

/** One call in a stack trace. */
export interface TexoStackFrame {
  /** Function name; absent for anonymous code. */
  fn?: string;
  /** File path or URL as the runtime printed it (`<anonymous>`, `native` for code without a file). */
  file: string;
  line?: number;
  column?: number;
  /** Code you do not own (`node_modules`, Node internals, native code, frames without a line). Collapsed by default. */
  internal?: boolean;
}

/** An error and its frames, from `parseTexoStack`. */
export interface TexoParsedStack {
  /** Error class (`TypeError`), when the stack starts with one. */
  name?: string;
  /** Error message, when the stack starts with one; may span lines. */
  message?: string;
  frames: TexoStackFrame[];
}

// V8 (Node, Chrome, Edge): "at fn (file:1:2)", "at file:1:2", "at async fn (file:1:2)", "at fn (native)".
const V8_FRAME = /^\s*at\s+(?:(.+?)\s+\((.+?)\)|(.+?))\s*$/;
// SpiderMonkey and JavaScriptCore (Firefox, Safari): "fn@file:1:2", "@file:1:2", "global code@file:1:2".
const GECKO_FRAME = /^\s*([^@]*)@(.+?)\s*$/;
const LOCATION = /^(.*?):(\d+)(?::(\d+))?$/;
const HEADER =
  /^(?:Uncaught\s+)?([A-Za-z_$][\w$.]*(?:\s\[\w+\])?)(?::\s?([\s\S]*))?$/;
const ANONYMOUS = /^(<anonymous>|anonymous|global code|module code|eval code)$/;

/** Whether a frame's file is code the app does not own. */
export function isTexoInternalFrame(file: string): boolean {
  return (
    /(^|[/\\])node_modules[/\\]/.test(file) ||
    /^(node:|internal\/)/.test(file) ||
    file === 'native' ||
    file === '[native code]' ||
    file === '<anonymous>'
  );
}

function frame(fn: string | undefined, location: string): TexoStackFrame {
  // "async fn" (V8), "async*fn" and "fn/</<" (Firefox) name the same function.
  const clean = fn
    ?.replace(/^async(\s+|\*)/, '')
    .replace(/(\/<)+$/, '')
    .trim();
  const name = clean && !ANONYMOUS.test(clean) ? clean : undefined;
  const at = LOCATION.exec(location);
  const file = at ? at[1] : location;
  return {
    ...(name ? { fn: name } : {}),
    file,
    ...(at ? { line: Number(at[2]) } : {}),
    ...(at?.[3] ? { column: Number(at[3]) } : {}),
    ...(isTexoInternalFrame(file) || !at ? { internal: true } : {}),
  };
}

function parseFrame(line: string): TexoStackFrame | undefined {
  const v8 = V8_FRAME.exec(line);
  if (v8) {
    if (v8[2] !== undefined) {
      // "at eval (eval at fn (file:1:2), <anonymous>:3:4)": the eval site is the outer location.
      const evalAt = /^eval at .+? \((.+?)\)/.exec(v8[2]);
      return frame(v8[1], evalAt ? evalAt[1] : v8[2]);
    }
    return frame(undefined, v8[3].replace(/^async\s+/, ''));
  }
  if (/^\s*\[native code\]\s*$/.test(line))
    return frame(undefined, '[native code]');
  const gecko = GECKO_FRAME.exec(line);
  if (gecko && (LOCATION.test(gecko[2]) || gecko[2] === '[native code]'))
    return frame(gecko[1] || undefined, gecko[2]);
  return undefined;
}

/**
 * Parses a JavaScript stack (`error.stack` from V8, SpiderMonkey or JavaScriptCore) into the error
 * name, message and frames. Lines before the first frame are the header (`TypeError: ...`); lines
 * that are not frames are skipped.
 */
export function parseTexoStack(stack: string): TexoParsedStack {
  const lines = stack.replace(/\r\n?/g, '\n').split('\n');
  const frames: TexoStackFrame[] = [];
  const header: string[] = [];
  for (const line of lines) {
    const parsed = parseFrame(line);
    if (parsed) frames.push(parsed);
    else if (frames.length === 0 && line.trim()) header.push(line.trim());
  }
  const head = HEADER.exec(header[0] ?? '');
  if (!head)
    return header.length ? { message: header.join('\n'), frames } : { frames };
  const message = [head[2] ?? '', ...header.slice(1)].join('\n').trim();
  return { name: head[1], ...(message ? { message } : {}), frames };
}

/** A frame as a stack line: `at fn (file:1:2)`. */
export function formatTexoStackFrame({
  fn,
  file,
  line,
  column,
}: TexoStackFrame): string {
  const location = [file, line, column]
    .filter((part) => part !== undefined)
    .join(':');
  return fn ? `at ${fn} (${location})` : `at ${location}`;
}
