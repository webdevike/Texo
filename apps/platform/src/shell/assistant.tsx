// The Ask AI panel. The shell owns the frame: an integrated side panel beside the page (the page column shrinks and
// stays interactive), sliding in and out, a drag handle to resize it (the width is kept in localStorage), a close
// button and Esc, and a drawer on narrow screens. It also owns the conversation (per user, kept by the Worker).
// The chat itself is the Assistant page of the layer on screen (users/<id>/Assistant.tsx, else base/Assistant.tsx),
// mounted by that layer module with AssistantProps. When it cannot load or throws, the base chat bundled with the
// shell takes over, so nobody is locked out of asking.
import {
  useEffect,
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
import type {
  AssistantMessage,
  AssistantProps,
  AssistantQuestion,
  LoopStatus,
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

/**
 * What `GET /api/chat` answers: the conversation, the open turn and question, the user's change in progress, and the
 * change loop when it is paused or stopped (`texo dev`).
 */
export type Conversation = {
  messages: AssistantMessage[];
  turn: { id: string; state: string } | null;
  question: AssistantQuestion | null;
  change: { id: string; state: string } | null;
  loop: LoopStatus | null;
};
const empty: Conversation = {
  messages: [],
  turn: null,
  question: null,
  change: null,
  loop: null,
};
const ended = ['live', 'failed', 'discarded'];

/** How often the conversation is read while a reply streams in, and while only a change it follows runs (ms). */
const pollEvery = { turn: 250, change: 1000 };

/**
 * The user's conversation with their assistant, kept by the Worker: fetched on sign-in and after each send, and polled
 * while the assistant answers (`pollEvery.turn`, so a streaming reply fills in) or a change it follows runs. A sent
 * message shows at once with the typing dots, before the Worker has it. `error` is the last refusal (a send while the
 * assistant is still answering or its change loop is stopped, a confirm that failed), else why the loop is not running.
 */
export function useConversation(user: string) {
  const [state, setState] = useState<Conversation>(empty);
  const [error, setError] = useState('');
  const [poke, setPoke] = useState(0);
  /** A message on its way: shown until a read after the Worker took it has a newer message than `after`. */
  const [sending, setSending] = useState<{
    message: AssistantMessage;
    after: string | undefined;
    posted: boolean;
  } | null>(null);
  const call = async <T,>(path: string, body?: object): Promise<T> => {
    const res = await fetch('/api/' + path, {
      method: body ? 'POST' : 'GET',
      body: body && JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', 'X-User': user },
    });
    const text = await res.text();
    if (!res.ok) {
      let message = text;
      try {
        const parsed: unknown = JSON.parse(text);
        if (parsed && typeof parsed === 'object' && 'error' in parsed)
          message = String(parsed.error);
      } catch {
        // plain text
      }
      throw Error(message);
    }
    return JSON.parse(text) as T;
  };
  const live =
    !!state.turn || (!!state.change && !ended.includes(state.change.state));
  useEffect(() => {
    let stop = false,
      timer = 0;
    const tick = () =>
      call<Conversation>('chat').then(
        (next) => {
          if (stop) return;
          setState((s) =>
            JSON.stringify(s) === JSON.stringify(next) ? s : next,
          );
          setSending((s) =>
            s?.posted && next.messages.at(-1)?.id !== s.after ? null : s,
          );
          if (next.turn) timer = window.setTimeout(tick, pollEvery.turn);
          else if (next.change && !ended.includes(next.change.state))
            timer = window.setTimeout(tick, pollEvery.change);
        },
        (e: Error) => {
          if (stop) return;
          setError(e.message);
          timer = window.setTimeout(tick, 5000);
        },
      );
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [user, poke, live]);
  const refresh = () => setPoke((p) => p + 1);
  /** Runs `path` and refreshes; a refusal shows in `error`. */
  const run = (path: string, body: object, sent?: () => void) => {
    setError('');
    call(path, body).then(
      () => {
        sent?.();
        refresh();
      },
      (e: Error) => {
        setError(e.message);
        setSending(null);
        refresh();
      },
    );
  };
  return {
    ...state,
    messages: sending ? [...state.messages, sending.message] : state.messages,
    thinking: !!state.turn || !!sending,
    error:
      error ||
      (state.loop && state.loop.state !== 'running' ? state.loop.reason : ''),
    send: (text: string) => {
      setSending({
        message: {
          id: 'sending',
          role: 'user',
          text,
          bubbles: [],
          at: new Date().toISOString(),
        },
        after: state.messages.at(-1)?.id,
        posted: false,
      });
      run('chat', { text }, () =>
        setSending((s) => s && { ...s, posted: true }),
      );
    },
    confirm: (action: string) =>
      run('actions/' + action, { action: 'confirm' }),
    cancel: (action: string) => run('actions/' + action, { action: 'cancel' }),
    back: (change: string, round: number) =>
      run(change, { action: 'revise', n: round }),
    refresh,
  };
}
