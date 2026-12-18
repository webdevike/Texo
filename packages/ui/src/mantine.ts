import '@mantine/core/styles.css';
import '@mantine/charts/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/code-highlight/styles.css';
import './mantine-contrast.css';
// The approved fonts of the token contract, self-hosted (no third-party font requests).
import '@fontsource-variable/inter';
import '@fontsource-variable/nunito';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/jetbrains-mono';

// Texo's own source imports Mantine only through this file and ./mantine-base.ts.
// Everything outside this boundary consumes Texo's Base* adapters.
export * from '@mantine/core';
export * from '@mantine/code-highlight';
export * from '@mantine/hooks';
export { DatesProvider } from '@mantine/dates';
export { ModalsProvider } from '@mantine/modals';
export { Notifications } from '@mantine/notifications';
