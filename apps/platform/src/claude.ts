// The one way the platform calls Claude: `claude -p` with no tools, MCP or workspace (an empty temp dir), the answer
// streamed (`stream-json` with partial messages). `claudeJson` asks for a JSON schema answer: Claude Code returns it as
// the input of its StructuredOutput tool, so the JSON arrives a few tokens at a time as `input_json_delta` events;
// `onPartial` gets the JSON text so far on each one (`partialJson` reads it). `claudeText` streams a plain text answer
// (`text_delta`), as the builder's page spec path reads it. When the model thinks, `onThinking` gets its thinking
// summary so far (`thinking_delta`, shown with `showThinkingSummaries`), never the raw thinking.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createInterface } from 'node:readline';

/** The lines of `--output-format stream-json` this reads: stream events, and the result last. */
type ClaudeEvent = {
  type: string;
  event?: {
    type: string;
    content_block?: { type: string };
    delta?: {
      type: string;
      partial_json?: string;
      text?: string;
      thinking?: string;
    };
  };
  is_error?: boolean;
  result?: unknown;
  structured_output?: unknown;
};
/** `model`: a Claude model id or alias for `--model`; none = Claude Code's default. */
export type ClaudeOptions = {
  timeout: number;
  onPartial?: (text: string) => void;
  /** The thinking summary so far, whole on each call. */
  onThinking?: (text: string) => void;
  model?: string;
};

/** One answer as data: `schema` is a JSON schema; throws Claude's error, a timeout or a failed exit. */
export async function claudeJson(
  input: string,
  schema: object,
  options: ClaudeOptions,
): Promise<unknown> {
  return (
    await stream(
      input,
      ['--json-schema', JSON.stringify(schema)],
      'input_json_delta',
      options,
    )
  ).structured_output;
}

/** One plain text answer, streamed to `onPartial` as it arrives; throws like `claudeJson`. */
export async function claudeText(
  input: string,
  options: ClaudeOptions,
): Promise<string> {
  const result = await stream(input, [], 'text_delta', options);
  return typeof result.result === 'string' ? result.result : '';
}

async function stream(
  input: string,
  args: string[],
  delta: 'input_json_delta' | 'text_delta',
  { timeout, onPartial, onThinking, model }: ClaudeOptions,
): Promise<ClaudeEvent> {
  const cwd = mkdtempSync(tmpdir() + '/texo-');
  const child = spawn(
    'claude',
    [
      '-p',
      '--tools',
      '',
      '--strict-mcp-config',
      '--output-format',
      'stream-json',
      '--verbose',
      '--include-partial-messages',
      // The model's thinking as a readable summary (Claude Code streams it empty otherwise).
      '--settings',
      '{"showThinkingSummaries":true}',
      ...(model ? ['--model', model] : []),
      ...args,
    ],
    { cwd, stdio: ['pipe', 'pipe', 'pipe'] },
  );
  const timer = setTimeout(() => child.kill('SIGTERM'), timeout);
  let stderr = '';
  child.stderr.on('data', (d: Buffer) => (stderr = (stderr + d).slice(-2000)));
  child.on('error', (e) => (stderr = e.message));
  child.stdin.end(input);
  try {
    let text = '',
      thinking = '',
      result: ClaudeEvent | null = null;
    for await (const line of createInterface({ input: child.stdout })) {
      if (!line.startsWith('{')) continue;
      const event = JSON.parse(line) as ClaudeEvent;
      if (event.type === 'result') result = event;
      const e = event.event;
      if (event.type !== 'stream_event' || !e) continue;
      // A new tool call (a retry of an answer the schema refused) starts the JSON again.
      if (
        e.type === 'content_block_start' &&
        e.content_block?.type ===
          (delta === 'input_json_delta' ? 'tool_use' : 'text')
      )
        text = '';
      if (e.type === 'content_block_delta' && e.delta?.type === delta) {
        text += e.delta.partial_json ?? e.delta.text ?? '';
        onPartial?.(text);
      }
      if (
        onThinking &&
        e.type === 'content_block_delta' &&
        e.delta?.type === 'thinking_delta' &&
        e.delta.thinking
      ) {
        thinking += e.delta.thinking;
        // The summary may name Claude Code's answer tool; that is plumbing, not part of the thought.
        onThinking(
          thinking
            .replace(/[^.!?\n]*\bStructuredOutput\b[^.!?\n]*[.!?]?/g, '')
            .trim(),
        );
      }
    }
    const code =
      child.exitCode ?? ((await once(child, 'close'))[0] as number | null);
    if (result?.is_error)
      throw Error('Claude: ' + String(result.result).slice(0, 200));
    if (code !== 0 || !result)
      throw Error(
        `Claude exited with ${code ?? 'a signal (timed out?)'}: ${stderr.trim().slice(0, 200)}`,
      );
    return result;
  } finally {
    clearTimeout(timer);
    child.kill();
    rmSync(cwd, { recursive: true, force: true });
  }
}

/** `text` with its open strings, arrays and objects closed (a pending escape dropped), or null when none are open. */
function closed(text: string) {
  const open: string[] = [];
  let string = false,
    escape = false;
  for (const c of text) {
    if (string) {
      if (escape) escape = false;
      else if (c === '\\') escape = true;
      else if (c === '"') string = false;
    } else if (c === '"') string = true;
    else if (c === '{') open.push('}');
    else if (c === '[') open.push(']');
    else if (c === '}' || c === ']') open.pop();
  }
  return (
    (escape ? text.slice(0, -1) : text) +
    (string ? '"' : '') +
    open.reverse().join('')
  );
}

/**
 * The value a JSON text cut off part way stands for so far: the longest prefix that parses once its open strings,
 * arrays and objects are closed (so a half-written key, number or `\u` escape is left out). Null before anything does.
 */
export function partialJson(text: string): unknown {
  for (let end = text.length; end > 0; end--) {
    try {
      return JSON.parse(closed(text.slice(0, end)));
    } catch {
      // cut further back
    }
  }
  return null;
}
