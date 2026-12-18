/**
 * Live streaming demo: a canned agent turn (reasoning, a tool call, a long markdown reply, sources)
 * streamed token by token through TexoMessageParts. `?preset=fun&speed=40&autoplay=0&complete=1`.
 */
import {
  IconPlayerPause,
  IconPlayerPlay,
  IconRefresh,
} from '@tabler/icons-react';
import {
  TexoChat,
  TexoMessage,
  TexoMessageParts,
  TexoPromptInput,
} from '@texo/ai-elements';
import {
  BaseButton,
  BaseContainer,
  BaseGroup,
  BaseSegmentedControl,
  BaseStack,
  BaseText,
  BaseTitle,
  TEXO_DEFAULT_TOKENS,
  TEXO_PRESET_DEFINITIONS,
  TEXO_PRESETS,
  TexoThemeProvider,
  type TexoPresetName,
} from '@texo/ui';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { messageAt, QUESTION, TOTAL_TICKS } from './stream-script';

const params = new URLSearchParams(location.search);
const preset = (TEXO_PRESETS as readonly string[]).includes(
  params.get('preset') ?? '',
)
  ? (params.get('preset') as TexoPresetName)
  : TEXO_DEFAULT_TOKENS.preset;
const SPEEDS = { '15': 'Slow', '40': 'Normal', '120': 'Fast' } as const;

function StreamDemo() {
  const [speed, setSpeed] = useState(Number(params.get('speed') ?? 40));
  const [tick, setTick] = useState(
    params.get('complete') === '1' ? TOTAL_TICKS : 0,
  );
  const [playing, setPlaying] = useState(
    params.get('autoplay') !== '0' && params.get('complete') !== '1',
  );
  const done = tick >= TOTAL_TICKS;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setTick((t) => Math.min(t + 1, TOTAL_TICKS)),
      1000 / speed,
    );
    return () => clearInterval(timer);
  }, [playing, speed]);
  if (done && playing) setPlaying(false);

  const restart = () => {
    setTick(0);
    setPlaying(true);
  };

  return (
    <BaseContainer size="md" py="xl">
      <BaseStack
        gap="lg"
        data-stream-demo
        data-stream-state={done ? 'done' : 'streaming'}
      >
        <BaseGroup justify="space-between" align="flex-end" gap="sm">
          <BaseStack gap="2xs">
            <BaseTitle order={2}>Streaming demo</BaseTitle>
            <BaseText c="dimmed" size="sm">
              A canned agent reply streamed token by token: reasoning, a tool
              call, then markdown with a table, code and links.
            </BaseText>
          </BaseStack>
          <BaseSegmentedControl
            aria-label="Theme preset"
            size="xs"
            value={preset}
            onChange={(next) => {
              params.set('preset', next);
              location.search = params.toString();
            }}
            data={TEXO_PRESETS.map((p) => ({
              value: p,
              label: TEXO_PRESET_DEFINITIONS[p].label,
            }))}
          />
        </BaseGroup>
        <BaseGroup gap="sm">
          <BaseButton
            size="xs"
            variant="default"
            leftSection={
              done ? (
                <IconRefresh size={16} />
              ) : playing ? (
                <IconPlayerPause size={16} />
              ) : (
                <IconPlayerPlay size={16} />
              )
            }
            onClick={() => (done ? restart() : setPlaying(!playing))}
          >
            {done ? 'Replay' : playing ? 'Pause' : 'Play'}
          </BaseButton>
          <BaseSegmentedControl
            aria-label="Speed"
            size="xs"
            value={String(speed)}
            onChange={(next) => setSpeed(Number(next))}
            data={Object.entries(SPEEDS).map(([value, label]) => ({
              value,
              label,
            }))}
          />
          <BaseText size="xs" c="dimmed">
            {Math.min(tick, TOTAL_TICKS)} / {TOTAL_TICKS} tokens
          </BaseText>
        </BaseGroup>
        <TexoChat
          h={640}
          input={
            <TexoPromptInput
              status={done ? 'ready' : 'streaming'}
              onStop={() => setPlaying(false)}
              onSubmit={restart}
              placeholder="Ask about order spend"
            />
          }
        >
          <TexoMessage from="user" text={QUESTION} />
          <TexoMessage from="assistant">
            <BaseStack data-stream-message>
              <TexoMessageParts message={messageAt(tick)} streaming={!done} />
            </BaseStack>
          </TexoMessage>
        </TexoChat>
      </BaseStack>
    </BaseContainer>
  );
}

createRoot(document.getElementById('root')!).render(
  <TexoThemeProvider tokens={{ preset }}>
    <StreamDemo />
  </TexoThemeProvider>,
);
