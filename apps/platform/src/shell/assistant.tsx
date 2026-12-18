// The Ask AI panel. The shell owns the frame: an integrated side panel beside the page (the page column shrinks and
// stays interactive), sliding in and out, a drag handle to resize it (the width is kept in localStorage), a close
// button and Esc, and a drawer on narrow screens. It also owns the conversation (per user, in localStorage).
// The chat itself is the Assistant page of the layer on screen (users/<id>/Assistant.tsx, else base/Assistant.tsx),
// mounted by that layer module with AssistantProps. When it cannot load or throws, the base chat bundled with the
// shell takes over, so nobody is locked out of asking.
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { Alert, Box, CloseButton, Drawer, Group, Text } from '@mantine/core';
import {
  useLocalStorage,
  useViewportSize,
  useWindowEvent,
} from '@mantine/hooks';
import { IconSparkles } from '@tabler/icons-react';
import BaseAssistant from 'texo:assistant';
import {
  changeReply,
  changeSteps,
  type AssistantMessage,
  type AssistantProps,
  type ChangeState,
} from '../assistant';
import type { Appearance, AssistantCtx, AssistantHandle } from './layer';
import classes from './assistant.module.css';

/** Panel width in px: drag between `min` and `max`; the page column keeps at least `page`. */
const panelWidth = { min: 320, initial: 400, max: 640, page: 480 };
/** Below this viewport width the panel is an overlay drawer. */
export const narrowQuery = '(max-width: 900px)';

const clampWidth = (width: number, viewport: number) =>
  Math.round(
    Math.max(
      panelWidth.min,
      Math.min(panelWidth.max, viewport - panelWidth.page, width),
    ),
  );

const title = (
  <Group gap="xs" wrap="nowrap">
    <IconSparkles size={16} />
    <Text fw={600} size="sm">
      Ask AI
    </Text>
  </Group>
);

/** The panel width, kept in localStorage and clamped to the viewport; the shell offsets the compare bar by it. */
export function usePanelWidth() {
  const [stored, setStored] = useLocalStorage({
    key: 'texo:assistant-width',
    defaultValue: panelWidth.initial,
    getInitialValueInEffect: false,
  });
  const { width: viewport } = useViewportSize();
  return [
    clampWidth(stored, viewport || panelWidth.initial + panelWidth.page),
    (width: number) => setStored(clampWidth(width, window.innerWidth)),
  ] as const;
}

type FrameProps = {
  opened: boolean;
  narrow: boolean;
  width: number;
  onWidth(width: number): void;
  onClose(): void;
  children: ReactNode;
};

/** The panel around the chat: integrated beside the page on wide screens, an overlay drawer on narrow ones. */
export function AssistantFrame({
  opened,
  narrow,
  width,
  onWidth,
  onClose,
  children,
}: FrameProps) {
  const [resizing, setResizing] = useState(false);
  const aside = useRef<HTMLElement>(null);

  // Esc closes the panel unless it belongs to a dialog or menu that has focus elsewhere (a page modal).
  useWindowEvent('keydown', (event) => {
    if (event.key !== 'Escape' || !opened || narrow || event.defaultPrevented)
      return;
    const focus = document.activeElement;
    if (
      focus &&
      !aside.current?.contains(focus) &&
      focus.closest('[role="dialog"], [role="menu"], [role="listbox"]')
    )
      return;
    onClose();
  });
  // Opening puts the cursor in the prompt.
  useEffect(() => {
    if (opened && !narrow)
      aside.current
        ?.querySelector<HTMLTextAreaElement>('textarea:not([disabled])')
        ?.focus({ preventScroll: true });
  }, [opened, narrow]);

  if (narrow)
    return (
      <Drawer
        opened={opened}
        onClose={onClose}
        position="right"
        size="md"
        title={title}
        classNames={{
          content: classes.drawerContent,
          body: classes.drawerBody,
        }}
      >
        <Box className={classes.body}>{children}</Box>
      </Drawer>
    );

  function startResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    const handle = event.currentTarget,
      right = aside.current!.getBoundingClientRect().right;
    handle.setPointerCapture(event.pointerId);
    setResizing(true);
    const move = (e: PointerEvent) => onWidth(right - e.clientX);
    const end = () => {
      setResizing(false);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }
  function keyResize(event: KeyboardEvent<HTMLDivElement>) {
    const next = {
      ArrowLeft: width + 16,
      ArrowRight: width - 16,
      Home: panelWidth.min,
      End: panelWidth.max,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onWidth(next);
  }

  return (
    <Box
      component="aside"
      ref={aside}
      aria-label="Ask AI"
      inert={!opened}
      className={classes.aside}
      w={opened ? width : 0}
      data-open={opened || undefined}
      data-resizing={resizing || undefined}
    >
      <div
        className={classes.handle}
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize the Ask AI panel"
        tabIndex={0}
        aria-valuemin={panelWidth.min}
        aria-valuemax={panelWidth.max}
        aria-valuenow={width}
        onPointerDown={startResize}
        onKeyDown={keyResize}
      />
      <Box className={classes.inner} w={width}>
        <Group className={classes.header} justify="space-between" wrap="nowrap">
          {title}
          <CloseButton aria-label="Close Ask AI" onClick={onClose} />
        </Group>
        <Box className={classes.body}>{children}</Box>
      </Box>
    </Box>
  );
}

/** What the shell needs from a layer module to show its chat; builds from before the chat was a layer page lack it. */
export type ChatLayer = {
  assistant?(el: HTMLElement, ctx: AssistantCtx): AssistantHandle;
};
const reasonOf = (error: unknown) =>
  String(error instanceof Error ? error.message : error).slice(0, 300);

/**
 * The chat of the layer at `url` (the version on screen, so Current | New flips the chat too), or the base chat when
 * that layer has none, fails to load, or its chat throws.
 */
export function AssistantChat({
  url,
  user,
  load,
  chat,
  appearance,
}: {
  url: string;
  user: string;
  load(url: string): Promise<ChatLayer>;
  chat: AssistantProps;
  appearance?: Appearance;
}) {
  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<AssistantHandle | null>(null);
  const latest = useRef(chat);
  latest.current = chat;
  const [fallback, setFallback] = useState<{
    url: string;
    reason: string | null;
  } | null>(null);
  useEffect(() => {
    let stale = false,
      mounted: AssistantHandle | null = null;
    load(url).then(
      (layer) => {
        if (stale) return;
        if (!layer.assistant) {
          setFallback({ url, reason: null });
          return;
        }
        mounted = layer.assistant(box.current!, {
          user,
          appearance,
          onError: (error) => {
            if (!stale) setFallback({ url, reason: reasonOf(error) });
          },
        });
        handle.current = mounted;
        mounted.render(latest.current);
      },
      (error) => {
        if (!stale) setFallback({ url, reason: reasonOf(error) });
      },
    );
    return () => {
      stale = true;
      handle.current = null;
      const done = mounted;
      if (done) queueMicrotask(() => done.unmount()); // not during this root's commit
    };
  }, [url, user]);
  useEffect(() => {
    handle.current?.render(chat);
  });

  const failed = fallback?.url === url ? fallback : null;
  return (
    <>
      {failed?.reason && (
        <Alert color="yellow" title="Your assistant could not load">
          Showing the default chat. {failed.reason}
        </Alert>
      )}
      <div ref={box} className={classes.host} hidden={!!failed} />
      {failed && (
        <Box className={classes.host}>
          <BaseAssistant {...chat} />
        </Box>
      )}
    </>
  );
}

/** One ask and the change it started (`last`: the last state seen before the change ended). */
type Turn = {
  id: string;
  prompt: string;
  change?: {
    id: string;
    state: ChangeState;
    error: string | null;
    last: ChangeState;
  };
  error?: string;
};
const ended: ChangeState[] = ['live', 'failed', 'discarded'];
const keep = 50;

function toMessages(turns: Turn[]): AssistantMessage[] {
  return turns.flatMap(({ id, prompt, change, error }): AssistantMessage[] => {
    const ask: AssistantMessage = {
      id: id + ':ask',
      role: 'user',
      text: prompt,
    };
    if (error)
      return [
        ask,
        {
          id: id + ':reply',
          role: 'assistant',
          text: `I could not start that change: ${error}`,
        },
      ];
    if (!change) return [ask];
    const { state, last } = change;
    return [
      ask,
      {
        id: id + ':reply',
        role: 'assistant',
        text: changeReply(prompt, state, change.error, last),
        change: {
          id: change.id,
          state,
          error: change.error,
          steps: changeSteps(state, change.error, last),
        },
      },
    ];
  });
}

/** The conversation of `user`, kept in localStorage: each ask, the change it started and where that change got. */
export function useConversation(user: string) {
  const [turns, setTurns] = useLocalStorage<Turn[]>({
    key: 'assistant:' + user,
    defaultValue: [],
    getInitialValueInEffect: false,
  });
  const messages = useMemo(() => toMessages(turns), [turns]);
  const update = (id: string, patch: (turn: Turn) => Turn) =>
    setTurns((all) => all.map((t) => (t.id === id ? patch(t) : t)));
  return {
    messages,
    /** Adds the ask; returns its id for `started` / `refused`. */
    ask(prompt: string) {
      const id = crypto.randomUUID();
      setTurns((all) => [...all, { id, prompt }].slice(-keep));
      return id;
    },
    started: (turn: string, change: string) =>
      update(turn, (t) => ({
        ...t,
        change: { id: change, state: 'queued', error: null, last: 'queued' },
      })),
    refused: (turn: string, error: string) =>
      update(turn, (t) => ({ ...t, error })),
    /** Moves the turn whose change this is. */
    track(job: { id: string; state: string; error: string | null }) {
      const state = job.state as ChangeState;
      setTurns((all) =>
        all.map((t) =>
          t.change?.id !== job.id || t.change.state === state
            ? t
            : {
                ...t,
                change: {
                  id: job.id,
                  state,
                  error: job.error,
                  last: ended.includes(state) ? t.change.last : state,
                },
              },
        ),
      );
    },
  };
}
