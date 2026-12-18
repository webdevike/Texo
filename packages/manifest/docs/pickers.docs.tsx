import { IconStar } from '@tabler/icons-react';
import {
  BaseAlphaSlider,
  BaseAngleSlider,
  BaseBox,
  BaseColorInput,
  BaseColorPicker,
  BaseColorSwatch,
  BaseColorWheel,
  BaseCompareSlider,
  BaseGroup,
  BaseHueSlider,
  BaseRangeSlider,
  BaseRating,
  BaseSlider,
  BaseStack,
  BaseText,
  useBaseInputState,
} from '@texo/ui';

import { defineDocs } from './define';

export default defineDocs([
  {
    name: 'BaseSlider',
    category: 'Inputs',
    summary:
      'Pick one value on a bounded scale by dragging, for thresholds and tolerances where the exact number matters less than the position.',
    do: [
      'Label the field with text above it and show the current value in the label.',
      'Add `marks` at meaningful stops and set `step` to the precision the business needs.',
      'Format the thumb label with `label={(value) => ...}`.',
    ],
    dont: [
      'Do not use it when users must type an exact amount; use BaseNumberInput.',
    ],
    examples: {
      Threshold: () => {
        const [value, setValue] = useBaseInputState(25);
        return (
          <BaseStack gap="xs">
            <BaseStack gap="2xs">
              <BaseText fw={500} fz="sm">
                Overcharge alert: ${value}
              </BaseText>
              <BaseText c="dimmed" fz="xs">
                Flag orders that cost this much more than the contract price
              </BaseText>
            </BaseStack>
            <BaseSlider
              value={value}
              onChange={setValue}
              min={0}
              max={100}
              step={5}
              label={(v) => `$${v}`}
              marks={[
                { value: 0, label: '$0' },
                { value: 50, label: '$50' },
                { value: 100, label: '$100' },
              ]}
              mb="md"
            />
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'BaseRangeSlider',
    category: 'Inputs',
    summary:
      'Pick a min and max on one scale, for price, weight or distance range filters.',
    do: [
      'Set `minRange` so the two thumbs cannot collapse into one value.',
      'Show the chosen range as text next to the label.',
    ],
    examples: {
      PriceRange: () => {
        const [range, setRange] = useBaseInputState<[number, number]>([3, 4.5]);
        return (
          <BaseStack gap="xs">
            <BaseStack gap="2xs">
              <BaseText fw={500} fz="sm">
                Price per unit: ${range[0].toFixed(2)} to ${range[1].toFixed(2)}
              </BaseText>
              <BaseText c="dimmed" fz="xs">
                Only orders in this range are listed
              </BaseText>
            </BaseStack>
            <BaseRangeSlider
              value={range}
              onChange={setRange}
              min={2}
              max={6}
              step={0.05}
              minRange={0.25}
              label={(v) => `$${v.toFixed(2)}`}
              marks={[
                { value: 2, label: '$2' },
                { value: 4, label: '$4' },
                { value: 6, label: '$6' },
              ]}
              mb="md"
            />
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'BaseRating',
    category: 'Inputs',
    summary:
      'A row of stars to give or show a score from 1 to 5, for supplier, sales rep or service reviews.',
    do: [
      'Use `readOnly` with `fractions={2}` to display an average.',
      'Put the numeric score and count next to read-only ratings.',
    ],
    examples: {
      Display: () => (
        <BaseGroup gap="xs">
          <BaseRating value={4.5} fractions={2} readOnly />
          <BaseText fz="sm">4.5</BaseText>
          <BaseText fz="sm" c="dimmed">
            from 38 deliveries
          </BaseText>
        </BaseGroup>
      ),
      Input: () => (
        <BaseStack gap="2xs">
          <BaseText fw={500} fz="sm">
            Rate this supplier
          </BaseText>
          <BaseRating defaultValue={0} emptySymbol={<IconStar size={20} />} />
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseColorInput',
    category: 'Inputs',
    summary:
      'A text field with a color dropdown, for a customer-chosen color such as a brand color on invoices or a route color on a map.',
    do: [
      'Store the color as data (`format="hex"`) and use it only for that customer content.',
      'Explain where the color shows up in `description`.',
    ],
    dont: [
      'Do not use it to restyle the app; theme changes go through tokens.',
    ],
    examples: {
      Default: () => (
        <BaseColorInput
          label="Invoice accent color"
          description="Used for the header bar on PDF invoices sent to customers"
          format="hex"
          defaultValue="#1c7ed6"
        />
      ),
    },
  },
  {
    name: 'BaseColorPicker',
    category: 'Inputs',
    summary:
      'An inline saturation and hue picker, for settings pages where the user picks a color for their own content.',
    do: [
      'Pair it with a label and the current value as text.',
      'Use BaseColorInput instead inside dense forms.',
    ],
    examples: {
      Default: () => {
        const [color, setColor] = useBaseInputState('#2f9e44');
        return (
          <BaseStack gap="xs">
            <BaseStack gap="2xs">
              <BaseText fw={500} fz="sm">
                Route color
              </BaseText>
              <BaseText c="dimmed" fz="xs">
                Shown for route 12 on the dispatch map ({color})
              </BaseText>
            </BaseStack>
            <BaseColorPicker format="hex" value={color} onChange={setColor} />
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'BaseColorSwatch',
    category: 'Inputs',
    summary:
      'A small filled circle that shows a color, for legends and for showing which color a record (route, tag) uses.',
    do: [
      'Pass theme colors as `var(--mantine-color-<name>-<shade>)`.',
      'Always put a text label next to it; color alone carries no meaning.',
    ],
    examples: {
      Legend: () => (
        <BaseStack gap="xs">
          <BaseGroup gap="xs">
            <BaseColorSwatch color="var(--mantine-color-teal-6)" size={14} />
            <BaseText fz="sm">On time</BaseText>
          </BaseGroup>
          <BaseGroup gap="xs">
            <BaseColorSwatch color="var(--mantine-color-yellow-6)" size={14} />
            <BaseText fz="sm">Delayed under 1 hour</BaseText>
          </BaseGroup>
          <BaseGroup gap="xs">
            <BaseColorSwatch color="var(--mantine-color-red-6)" size={14} />
            <BaseText fz="sm">Delayed over 1 hour</BaseText>
          </BaseGroup>
        </BaseStack>
      ),
    },
  },
  {
    name: 'BaseHueSlider',
    category: 'Inputs',
    summary:
      'A horizontal slider over the hue spectrum (0 to 360), for building a custom color control.',
    do: [
      'Show the chosen value next to the label.',
      'Prefer BaseColorInput unless the design needs separate controls.',
    ],
    examples: {
      Default: () => {
        const [hue, setHue] = useBaseInputState(200);
        return (
          <BaseStack gap="xs">
            <BaseText fw={500} fz="sm">
              Map tag hue: {hue}
            </BaseText>
            <BaseHueSlider value={hue} onChange={setHue} />
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'BaseAlphaSlider',
    category: 'Inputs',
    summary:
      'A slider for color opacity (0 to 1) over a checkerboard, for a custom color control next to BaseHueSlider.',
    do: [
      'Pass the base `color` it fades; theme variables work.',
      'Show the value as a percentage.',
    ],
    examples: {
      Default: () => {
        const [alpha, setAlpha] = useBaseInputState(0.6);
        return (
          <BaseStack gap="xs">
            <BaseText fw={500} fz="sm">
              Zone fill opacity: {Math.round(alpha * 100)}%
            </BaseText>
            <BaseAlphaSlider
              color="var(--mantine-color-teal-6)"
              value={alpha}
              onChange={setAlpha}
            />
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'BaseColorWheel',
    category: 'Inputs',
    summary:
      'A circular hue ring for picking a hue by angle, for color tools where a wheel is clearer than a slider.',
    do: [
      'Show the selected hue as text next to it.',
      'Keep it at 120 to 160 wide so the thumb is easy to grab.',
    ],
    examples: {
      Default: () => {
        const [hue, setHue] = useBaseInputState(160);
        return (
          <BaseGroup gap="md">
            <BaseColorWheel value={hue} onChange={setHue} size={140} />
            <BaseStack gap="2xs">
              <BaseText fw={500} fz="sm">
                Depot marker hue
              </BaseText>
              <BaseText c="dimmed" fz="sm">
                {hue} degrees
              </BaseText>
            </BaseStack>
          </BaseGroup>
        );
      },
    },
  },
  {
    name: 'BaseAngleSlider',
    category: 'Inputs',
    summary:
      'A round dial for an angle from 0 to 359, for headings, orientations and rotation settings.',
    do: [
      'Use `marks` for compass points and `formatLabel` to add the unit.',
      'Snap with `step` (for example 15) when exact degrees do not matter.',
    ],
    examples: {
      Heading: () => (
        <BaseGroup gap="md">
          <BaseAngleSlider
            defaultValue={90}
            step={15}
            size={100}
            formatLabel={(v) => `${v}°`}
            marks={[
              { value: 0 },
              { value: 90 },
              { value: 180 },
              { value: 270 },
            ]}
            aria-label="Dock door heading"
          />
          <BaseStack gap="2xs">
            <BaseText fw={500} fz="sm">
              Dock door heading
            </BaseText>
            <BaseText c="dimmed" fz="xs">
              Deliveries arrive from this direction
            </BaseText>
          </BaseStack>
        </BaseGroup>
      ),
    },
  },
  {
    name: 'BaseCompareSlider',
    category: 'Inputs',
    summary:
      'Two layers with a draggable divider, for before and after comparisons (a redesigned invoice, a damage photo, an optimized route).',
    do: [
      'Give both sides the same size and say which side is which inside each layer.',
      'Set a fixed `h` so the comparison never collapses.',
    ],
    examples: {
      Default: () => (
        <BaseCompareSlider
          h={180}
          defaultPosition={50}
          before={
            <BaseBox h="100%" p="md" bg="var(--mantine-color-default-hover)">
              <BaseStack gap="2xs">
                <BaseText fw={600} fz="sm">
                  Before
                </BaseText>
                <BaseText fz="sm">Route 12: 14 stops, 212 miles</BaseText>
              </BaseStack>
            </BaseBox>
          }
          after={
            <BaseBox h="100%" p="md" bg="var(--mantine-primary-color-light)">
              <BaseStack gap="2xs" align="flex-end">
                <BaseText fw={600} fz="sm">
                  After
                </BaseText>
                <BaseText fz="sm">Route 12: 14 stops, 168 miles</BaseText>
              </BaseStack>
            </BaseBox>
          }
        />
      ),
    },
  },
]);
