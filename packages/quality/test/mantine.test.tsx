import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  Anchor,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  Container,
  createTheme,
  Group,
  LoadingOverlay,
  MantineProvider,
  Overlay,
  PasswordInput,
  Progress,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Switch,
  Table,
  Tabs,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { chromium } from 'playwright';
import type { Browser } from 'playwright';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { checkPage } from '../src/index.ts';

// A real Mantine page (server-rendered markup plus Mantine's own CSS) must not trip the error checks:
// input sections, badges inside buttons, Overlay, LoadingOverlay, avatar groups (overlapping without hiding initials), segmented controls.
const css = readFileSync(
  createRequire(import.meta.url).resolve('@mantine/core/styles.css'),
  'utf8',
);
// Texo's themes darken Mantine's defaults to pass AA (filled shade 8, dimmed #5f666d); stock Mantine fails contrast.
const theme = createTheme({ primaryShade: 8, spacing: { '2xs': '0.25rem' } });
const dimmed = () => ({
  variables: {},
  light: { '--mantine-color-dimmed': '#5f666d' },
  dark: {},
});
const Icon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <circle
      cx="7"
      cy="7"
      r="5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    />
  </svg>
);

const markup = renderToStaticMarkup(
  <MantineProvider
    theme={theme}
    forceColorScheme="light"
    cssVariablesResolver={dimmed}
  >
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Stack gap="2xs">
          <Title order={2}>Revenue</Title>
          <Text c="dimmed">Bookings and payouts for the last 30 days.</Text>
        </Stack>
        <Group>
          <Button
            rightSection={
              <Badge size="xs" color="gray" variant="white">
                New
              </Badge>
            }
          >
            Export
          </Button>
          <Button variant="default">Share</Button>
          <Button variant="light" disabled>
            Archived
          </Button>
        </Group>
        <SimpleGrid cols={2}>
          <TextInput
            label="Search customers"
            description="Name, email or invoice number"
            leftSection={<Icon />}
            rightSection={<Icon />}
            placeholder="Search"
          />
          <PasswordInput label="API key" defaultValue="secret" />
        </SimpleGrid>
        <Group>
          <Checkbox label="Only unpaid" defaultChecked />
          <Switch label="Auto refresh" />
          <SegmentedControl data={['Day', 'Week', 'Month']} />
        </Group>
        <Tabs defaultValue="all">
          <Tabs.List>
            <Tabs.Tab value="all">All</Tabs.Tab>
            <Tabs.Tab value="open">Open</Tabs.Tab>
          </Tabs.List>
        </Tabs>
        <SimpleGrid cols={3}>
          {['Bookings', 'Payouts', 'Refunds'].map((label) => (
            <Card key={label} withBorder>
              <Stack gap="2xs">
                <Text size="sm" c="dimmed">
                  {label}
                </Text>
                <Text size="xl" fw={700}>
                  1,284
                </Text>
                <Progress value={60} />
              </Stack>
            </Card>
          ))}
        </SimpleGrid>
        <Avatar.Group spacing={8}>
          <Avatar color="indigo">AB</Avatar>
          <Avatar color="indigo">CD</Avatar>
          <Avatar color="indigo">EF</Avatar>
        </Avatar.Group>
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Customer</Table.Th>
              <Table.Th>Amount</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            <Table.Tr>
              <Table.Td>Northwind</Table.Td>
              <Table.Td>$1,200</Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
        <Box pos="relative" p="md">
          <Text>Payout schedule is recalculating.</Text>
          <Overlay color="#000" backgroundOpacity={0.35} />
        </Box>
        <Box pos="relative" p="md">
          <Text>Loading the ledger.</Text>
          <LoadingOverlay visible />
        </Box>
        <Text>
          Payouts settle in two business days.{' '}
          <Anchor href="#terms">Read the terms</Anchor> for details.
        </Text>
      </Stack>
    </Container>
  </MantineProvider>,
);

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
}, 60_000);
afterAll(() => browser?.close());

it('reports nothing on a real Mantine page', async () => {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  await page.setContent(
    `<!doctype html><html lang="en" data-mantine-color-scheme="light"><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body>${markup}</body></html>`,
  );
  // The layers this test is about really rendered over their content.
  expect(await page.locator('.mantine-Overlay-root').first().isVisible()).toBe(
    true,
  );
  expect(await page.locator('.mantine-LoadingOverlay-root').isVisible()).toBe(
    true,
  );
  const report = await checkPage(page);
  await page.close();
  expect(report.issues).toEqual([]);
});
