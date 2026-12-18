import {
  IconCheck,
  IconLayoutGrid,
  IconPlayerPlay,
  IconSearch,
  IconX,
} from '@tabler/icons-react';
import {
  TEXO_DOC_CATEGORIES,
  TEXO_DOCS,
  type TexoComponentDocs,
} from '@texo/manifest/docs';
import {
  BaseAnchor,
  BaseBadge,
  BaseBox,
  BaseCode,
  BaseGroup,
  BaseList,
  BaseNavLink,
  BaseScrollArea,
  BaseSegmentedControl,
  BaseSimpleGrid,
  BaseSpoiler,
  BaseStack,
  BaseTable,
  BaseText,
  BaseTextInput,
  BaseTitle,
  TEXO_DEFAULT_TOKENS,
  TEXO_PRESETS,
  parseTokens,
  TEXO_PRESET_DEFINITIONS,
  TexoThemeProvider,
  useBaseInputState,
  type TexoPresetName,
  type TexoTokens,
} from '@texo/ui';
import { Component, useEffect, useState, type ReactNode } from 'react';

import classes from './app.module.css';

/** One `components/<Name>.json` of the manifest. */
interface ManifestEntry {
  name: string;
  /** The package to import it from, when it is not `@texo/ui`. */
  import?: string;
  /** Prop name -> `type = default (required) - description`. */
  props?: Record<string, string>;
  signature?: string;
  examples: { title: string; code: string[] }[];
  /** APIs named like the component (`baseSpotlight`), documented in its file. */
  related?: ManifestEntry[];
}
const details = import.meta.glob<ManifestEntry>(
  ['../../../packages/manifest/components/*.json', '!**/hooks.json'],
  { eager: true, import: 'default' },
);
const entriesByName = new Map(
  Object.values(details)
    .flatMap((e) => [e, ...(e.related ?? [])])
    .map((e) => [e.name, e]),
);

/**
 * Location state: `?preset=fun&c=BaseButton` or `?preset=fun&view=all&category=Charts`. `primary` and
 * `scheme` override the preset's primary color and color scheme (`&primary=orange&scheme=dark`), so
 * the quality gate can sweep every color a user can pick.
 */
interface Route {
  preset: TexoPresetName;
  overrides: TexoTokens;
  component?: string;
  category?: string;
  all: boolean;
}

function readRoute(): Route {
  const params = new URLSearchParams(location.search);
  const preset = params.get('preset');
  const overrides = parseTokens({
    preset: TEXO_DEFAULT_TOKENS.preset,
    ...(params.get('primary') ? { primaryColor: params.get('primary') } : {}),
    ...(params.get('scheme') ? { colorScheme: params.get('scheme') } : {}),
  });
  return {
    preset: (TEXO_PRESETS as readonly string[]).includes(preset ?? '')
      ? (preset as TexoPresetName)
      : TEXO_DEFAULT_TOKENS.preset,
    overrides: overrides.ok ? overrides.tokens : TEXO_DEFAULT_TOKENS,
    component: params.get('c') ?? undefined,
    category: params.get('category') ?? undefined,
    all: params.get('view') === 'all' || !params.get('c'),
  };
}

function href(
  route: Partial<Omit<Route, 'overrides'>> & { preset: TexoPresetName },
) {
  const params = new URLSearchParams({ preset: route.preset });
  if (route.component) params.set('c', route.component);
  else params.set('view', 'all');
  if (route.category) params.set('category', route.category);
  return `?${params}`;
}

class ExampleBoundary extends Component<
  { children: ReactNode },
  { error: string | null }
> {
  state = { error: null as string | null };
  static getDerivedStateFromError(error: unknown) {
    return { error: String(error) };
  }
  render() {
    return this.state.error ? (
      <BaseText c="red" size="sm" data-example-error>
        {this.state.error}
      </BaseText>
    ) : (
      this.props.children
    );
  }
}

function Example({
  docs,
  title,
  render,
}: {
  docs: TexoComponentDocs;
  title: string;
  render: () => ReactNode;
}) {
  const Render = render as () => ReactNode;
  return (
    <BaseStack
      gap="xs"
      data-example={`${docs.name}/${title}`}
      className={docs.layout === 'block' ? classes.block : undefined}
    >
      <BaseText size="xs" c="dimmed">
        {title}
      </BaseText>
      <BaseBox className={classes.stage} p="md">
        <ExampleBoundary>
          <Render />
        </ExampleBoundary>
      </BaseBox>
    </BaseStack>
  );
}

function Examples({ docs }: { docs: TexoComponentDocs }) {
  return (
    <BaseSimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg" verticalSpacing="lg">
      {Object.entries(docs.examples).map(([title, render]) => (
        <Example key={title} docs={docs} title={title} render={render} />
      ))}
    </BaseSimpleGrid>
  );
}

function Rules({ docs }: { docs: TexoComponentDocs }) {
  if (!docs.do?.length && !docs.dont?.length) return null;
  return (
    <BaseSimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
      {docs.do?.length ? (
        <BaseStack gap="xs">
          <BaseText fw={600} size="sm">
            Do
          </BaseText>
          <BaseList
            size="sm"
            spacing="2xs"
            icon={
              <IconCheck size={16} color="var(--mantine-color-teal-text)" />
            }
          >
            {docs.do.map((rule) => (
              <BaseList.Item key={rule}>{rule}</BaseList.Item>
            ))}
          </BaseList>
        </BaseStack>
      ) : null}
      {docs.dont?.length ? (
        <BaseStack gap="xs">
          <BaseText fw={600} size="sm">
            Don't
          </BaseText>
          <BaseList
            size="sm"
            spacing="2xs"
            icon={<IconX size={16} color="var(--mantine-color-red-text)" />}
          >
            {docs.dont.map((rule) => (
              <BaseList.Item key={rule}>{rule}</BaseList.Item>
            ))}
          </BaseList>
        </BaseStack>
      ) : null}
    </BaseSimpleGrid>
  );
}

function Props({ entry }: { entry: ManifestEntry }) {
  if (entry.signature) return <BaseCode block>{entry.signature}</BaseCode>;
  const props = Object.entries(entry.props ?? {});
  if (!props.length) return null;
  return (
    <BaseTable.ScrollContainer minWidth="40rem">
      <BaseTable verticalSpacing="xs" fz="sm">
        <BaseTable.Thead>
          <BaseTable.Tr>
            <BaseTable.Th>Prop</BaseTable.Th>
            <BaseTable.Th>Type</BaseTable.Th>
            <BaseTable.Th>Description</BaseTable.Th>
          </BaseTable.Tr>
        </BaseTable.Thead>
        <BaseTable.Tbody>
          {props.map(([name, line]) => {
            const [type, description] = line.split(/ - (.*)/s);
            return (
              <BaseTable.Tr key={name}>
                <BaseTable.Td>
                  <BaseCode>{name}</BaseCode>
                </BaseTable.Td>
                <BaseTable.Td maw="22rem">
                  <BaseText
                    size="xs"
                    ff="monospace"
                    style={{ overflowWrap: 'anywhere' }}
                  >
                    {type}
                  </BaseText>
                </BaseTable.Td>
                <BaseTable.Td>
                  <BaseText size="sm">{description}</BaseText>
                </BaseTable.Td>
              </BaseTable.Tr>
            );
          })}
        </BaseTable.Tbody>
      </BaseTable>
    </BaseTable.ScrollContainer>
  );
}

function ComponentPage({ docs }: { docs: TexoComponentDocs }) {
  const entry = entriesByName.get(docs.name);
  return (
    <BaseStack gap="xl" data-component={docs.name}>
      <BaseStack gap="2xs">
        <BaseGroup gap="xs">
          <BaseTitle order={2}>{docs.name}</BaseTitle>
          <BaseBadge variant="light" color="gray">
            {docs.category}
          </BaseBadge>
        </BaseGroup>
        <BaseText c="dimmed">{docs.summary}</BaseText>
      </BaseStack>
      <BaseCode
        block
      >{`import { ${docs.name} } from '${entry?.import ?? '@texo/ui'}';`}</BaseCode>
      <Rules docs={docs} />
      <Examples docs={docs} />
      {entry?.examples.length ? (
        <BaseStack gap="xs">
          <BaseTitle order={4}>Example code</BaseTitle>
          {entry.examples.map((example) => (
            <BaseSpoiler
              key={example.title}
              maxHeight={160}
              showLabel="Show all"
              hideLabel="Show less"
            >
              <BaseCode block>{example.code.join('\n')}</BaseCode>
            </BaseSpoiler>
          ))}
        </BaseStack>
      ) : null}
      {entry && (
        <BaseStack gap="xs">
          <BaseTitle order={4}>
            {entry.signature ? 'Signature' : 'Props'}
          </BaseTitle>
          <Props entry={entry} />
        </BaseStack>
      )}
    </BaseStack>
  );
}

/** Every example of every component (or one category): what the quality gate and snapshots measure. */
function AllComponents({ category }: { category?: string }) {
  const categories = TEXO_DOC_CATEGORIES.filter(
    (c) => !category || c === category,
  );
  return (
    <BaseStack gap="xl">
      {categories.map((name) => {
        const docs = TEXO_DOCS.filter((d) => d.category === name);
        if (!docs.length) return null;
        return (
          <BaseStack key={name} gap="lg" data-category={name}>
            {/* The AI pages link the live streaming demo (stream.html); other pages stay as they were. */}
            {name.startsWith('AI') ? (
              <BaseGroup justify="space-between" gap="sm">
                <BaseTitle order={2}>{name}</BaseTitle>
                <BaseAnchor href={`stream.html${location.search}`} size="sm">
                  <BaseGroup gap="2xs" component="span">
                    <IconPlayerPlay size={16} />
                    Streaming demo
                  </BaseGroup>
                </BaseAnchor>
              </BaseGroup>
            ) : (
              <BaseTitle order={2}>{name}</BaseTitle>
            )}
            {docs.map((d) => (
              <BaseStack key={d.name} gap="sm" data-component={d.name}>
                <BaseStack gap="2xs">
                  <BaseText fw={600}>{d.name}</BaseText>
                  <BaseText size="sm" c="dimmed">
                    {d.summary}
                  </BaseText>
                </BaseStack>
                <Examples docs={d} />
              </BaseStack>
            ))}
          </BaseStack>
        );
      })}
    </BaseStack>
  );
}

function Sidebar({ route }: { route: Route }) {
  const [query, setQuery] = useBaseInputState('');
  const needle = query.trim().toLowerCase();
  return (
    <BaseStack
      gap="sm"
      className={classes.sidebar}
      component="nav"
      aria-label="Components"
    >
      <BaseStack gap="2xs" px="xs">
        <BaseText fw={700} size="lg">
          Texo
        </BaseText>
        <BaseText size="xs" c="dimmed">
          {TEXO_DOCS.length} components and APIs
        </BaseText>
      </BaseStack>
      <BaseTextInput
        aria-label="Search components"
        placeholder="Search"
        leftSection={<IconSearch size={16} />}
        value={query}
        onChange={setQuery}
        px="xs"
      />
      <BaseScrollArea className={classes.navScroll} type="auto">
        <BaseNavLink
          label="All components"
          leftSection={<IconLayoutGrid size={16} />}
          href={href({ preset: route.preset })}
          active={route.all && !route.category}
        />
        {TEXO_DOC_CATEGORIES.map((category) => {
          const docs = TEXO_DOCS.filter(
            (d) =>
              d.category === category &&
              (!needle || d.name.toLowerCase().includes(needle)),
          );
          if (!docs.length) return null;
          return (
            <BaseNavLink
              key={category}
              label={category}
              href={href({ preset: route.preset, category })}
              active={route.all && route.category === category}
              defaultOpened={
                !!needle || docs.some((d) => d.name === route.component)
              }
              childrenOffset="xs"
            >
              {docs.map((d) => (
                <BaseNavLink
                  key={d.name}
                  label={d.name}
                  href={href({ preset: route.preset, component: d.name })}
                  active={route.component === d.name}
                />
              ))}
            </BaseNavLink>
          );
        })}
      </BaseScrollArea>
    </BaseStack>
  );
}

export function App() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const onPop = () => setRoute(readRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const docs = route.component
    ? TEXO_DOCS.find((d) => d.name === route.component)
    : undefined;
  return (
    <TexoThemeProvider
      key={route.preset}
      tokens={{ ...route.overrides, preset: route.preset }}
    >
      <BaseBox className={classes.shell} data-preset={route.preset}>
        <Sidebar route={route} />
        <BaseBox component="main" className={classes.main}>
          <BaseGroup
            justify="space-between"
            className={classes.toolbar}
            px="lg"
            py="sm"
            wrap="wrap"
            gap="sm"
          >
            <BaseText size="sm" c="dimmed">
              {TEXO_PRESET_DEFINITIONS[route.preset].description}
            </BaseText>
            <BaseSegmentedControl
              aria-label="Theme preset"
              size="xs"
              value={route.preset}
              onChange={(preset) => {
                location.search = href({
                  ...route,
                  preset: preset as TexoPresetName,
                  component: route.all ? undefined : route.component,
                });
              }}
              data={TEXO_PRESETS.map((p) => ({
                value: p,
                label: TEXO_PRESET_DEFINITIONS[p].label,
              }))}
            />
          </BaseGroup>
          <BaseBox p="lg">
            {docs ? (
              <ComponentPage docs={docs} />
            ) : (
              <AllComponents category={route.category} />
            )}
          </BaseBox>
        </BaseBox>
      </BaseBox>
    </TexoThemeProvider>
  );
}
