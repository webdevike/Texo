import type { UIMessage } from 'ai';
import { describe, expect, it } from 'vitest';

import {
  getTexoMessageText,
  getTexoToolName,
  getTexoToolStatus,
  groupTexoMessageParts,
  isToolPart,
  type TexoToolPart,
  type TexoUIMessage,
} from './ui-message';

// A message exactly as `useChat` returns it (AI SDK types), passed to the helpers with no cast.
const reply: UIMessage = {
  id: 'm2',
  role: 'assistant',
  parts: [
    { type: 'step-start' },
    {
      type: 'reasoning',
      text: 'The user wants overspend by supplier.',
      state: 'done',
    },
    {
      type: 'tool-searchOrders',
      toolCallId: 'c1',
      state: 'output-available',
      input: { week: '2026-12-08' },
      output: { count: 61 },
    },
    {
      type: 'dynamic-tool',
      toolName: 'runReport',
      toolCallId: 'c2',
      state: 'output-error',
      input: {},
      errorText: 'timeout',
    },
    {
      type: 'text',
      text: 'Acme Supply overcharged on **5** orders.',
      state: 'done',
    },
    {
      type: 'source-url',
      sourceId: 's1',
      url: 'https://example.com/contracts/acme-supply',
      title: 'Acme Supply contract',
    },
    { type: 'text', text: '' },
    {
      type: 'tool-emailSupplier',
      toolCallId: 'c3',
      state: 'approval-requested',
      input: { to: 'billing@acme-supply.example' },
      approval: { id: 'a1' },
    },
    {
      type: 'source-document',
      sourceId: 's2',
      mediaType: 'application/pdf',
      title: 'Billing policy',
    },
    {
      type: 'file',
      mediaType: 'text/csv',
      url: 'https://example.com/overspend.csv',
      filename: 'overspend.csv',
    },
    { type: 'data-progress', data: { done: 3 } },
  ],
};
const message: TexoUIMessage = reply;
const tools = message.parts.filter(isToolPart);

describe('UIMessage adapter', () => {
  it('joins the text parts', () => {
    expect(getTexoMessageText(message)).toBe(
      'Acme Supply overcharged on **5** orders.\n\n',
    );
  });

  it('names static and dynamic tools', () => {
    expect(tools.map(getTexoToolName)).toEqual([
      'searchOrders',
      'runReport',
      'emailSupplier',
    ]);
  });

  it('groups parts in reading order: steps, text, steps, files, then sources', () => {
    const segments = groupTexoMessageParts(message);
    expect(segments.map((s) => s.kind)).toEqual([
      'steps',
      'text',
      'steps',
      'files',
      'sources',
    ]);
    const [steps, , approval, , sources] = segments;
    expect(steps.kind === 'steps' && steps.parts.map((p) => p.type)).toEqual([
      'reasoning',
      'tool-searchOrders',
      'dynamic-tool',
    ]);
    expect(
      approval.kind === 'steps' && approval.parts.map((p) => p.type),
    ).toEqual(['tool-emailSupplier']);
    expect(
      sources.kind === 'sources' && sources.parts.map((p) => p.sourceId),
    ).toEqual(['s1', 's2']);
    // Keys stay stable while a message streams: a segment keeps the index of its first part.
    expect(segments.map((s) => s.index)).toEqual([1, 4, 7, 9, 5]);
  });

  it.each<
    [TexoToolPart['state'], boolean | undefined, boolean, string, string]
  >([
    ['input-streaming', undefined, true, 'running', 'Running'],
    ['input-available', undefined, true, 'running', 'Running'],
    ['input-available', undefined, false, 'error', 'Failed to run'],
    ['approval-requested', undefined, true, 'pending', 'Waiting to run'],
    ['approval-responded', true, true, 'running', 'Running'],
    ['approval-responded', false, true, 'done', 'Denied'],
    ['output-available', undefined, false, 'done', 'Ran'],
    ['output-error', undefined, false, 'error', 'Failed to run'],
    ['output-denied', undefined, false, 'done', 'Denied'],
  ])(
    'reads %s (approved %s, streaming %s) as %s "%s"',
    (state, approved, streaming, status, verb) => {
      const part: TexoToolPart = {
        type: 'tool-runCommand',
        toolCallId: 'c',
        state,
        ...(approved === undefined ? {} : { approval: { id: 'a', approved } }),
      };
      expect(getTexoToolStatus(part, streaming)).toMatchObject({
        status,
        verb,
      });
    },
  );

  it('flags a call that waits for approval, and a client-side call that waits for its output', () => {
    expect(getTexoToolStatus(tools[2]!, true).needsApproval).toBe(true);
    const clientCall: TexoToolPart = {
      type: 'tool-pickFile',
      toolCallId: 'c',
      state: 'input-available',
    };
    expect(getTexoToolStatus(clientCall, false, true)).toMatchObject({
      status: 'pending',
      verb: 'Waiting to run',
    });
  });
});
