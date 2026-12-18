// Platform frame for one built layer (/u/<user>.js): the Texo theme from base/theme.json merged with
// users/<id>/theme.json, Mantine modals and notifications, and the page tabs. Pages come from users/<id>/ when present, else base/.
// The layer's Assistant page renders the Ask AI chat in its own root, in the same theme, with props from the shell.
import { Component, type ComponentType, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Alert, Container, Tabs } from '@mantine/core'
import { ModalsProvider } from '@mantine/modals'
import { Notifications } from '@mantine/notifications'
import type { TexoTokens } from '@texo/tokens'
import { TexoThemeProvider } from '@texo/ui'
import type { AssistantProps } from '../assistant'
import { setSession } from '../client'

export type Ctx = { user: string, tab: string, onTab(tab: string): void }
type Pages = Record<string, ComponentType>
/** `onError`: the chat page threw while rendering; the shell then shows the base chat instead. */
export type AssistantCtx = { user: string, onError(error: unknown): void }
export type AssistantHandle = { render(props: AssistantProps): void, unmount(): void }

class Boundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null }
  static getDerivedStateFromError(error: unknown) { return { error: String(error) } }
  render() {
    return this.state.error
      ? <Container py="xl"><Alert color="red" title="This page failed to render">{this.state.error}</Alert></Container>
      : this.props.children
  }
}

/** Renders nothing once the chat page threw, and reports it once. */
class ChatBoundary extends Component<{ onError(error: unknown): void, children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: unknown) { this.props.onError(error) }
  render() { return this.state.failed ? null : this.props.children }
}

const mergeTokens = (themes: TexoTokens[]): TexoTokens => themes.reduce((merged, layer) => ({ ...merged, ...layer }), { preset: 'calm' })

/** `themes` = the token files in layer order (base, then the user's); the build has validated each with parseTokens. */
export function mountLayer(el: HTMLElement, ctx: Ctx, pages: Pages, themes: TexoTokens[]) {
  setSession(ctx.user)
  const tokens = mergeTokens(themes)
  const first = Object.keys(pages)[0]
  const root = createRoot(el)
  flushSync(() => root.render(
    <TexoThemeProvider tokens={tokens}>
      <ModalsProvider>
        <Notifications position="top-right" />
        <Container size="lg" py="md">
          <Tabs defaultValue={pages[ctx.tab] ? ctx.tab : first} onChange={t => t && ctx.onTab(t)} keepMounted={false}>
            <Tabs.List mb="md">{Object.keys(pages).map(p => <Tabs.Tab key={p} value={p}>{p}</Tabs.Tab>)}</Tabs.List>
            {Object.entries(pages).map(([name, Page]) => <Tabs.Panel key={name} value={name}><Boundary><Page /></Boundary></Tabs.Panel>)}
          </Tabs>
        </Container>
      </ModalsProvider>
    </TexoThemeProvider>
  ))
  return () => root.unmount()
}

/** Mounts the layer's Assistant page; the shell calls `render` with fresh props whenever the conversation or job moves. */
export function mountAssistant(el: HTMLElement, ctx: AssistantCtx, Assistant: ComponentType<AssistantProps>, themes: TexoTokens[]): AssistantHandle {
  setSession(ctx.user)
  const tokens = mergeTokens(themes)
  const root = createRoot(el)
  return {
    render: props => root.render(
      <TexoThemeProvider tokens={tokens}><ChatBoundary onError={ctx.onError}><Assistant {...props} /></ChatBoundary></TexoThemeProvider>
    ),
    unmount: () => root.unmount()
  }
}
