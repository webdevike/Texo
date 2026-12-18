// Platform frame for one built layer (/u/<user>.js): the Texo theme from base/theme.json merged with
// users/<id>/theme.json, Mantine modals and notifications, and the page tabs. Pages come from users/<id>/ when present, else base/.
import { Component, type ComponentType, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Alert, Container, Tabs } from '@mantine/core'
import { ModalsProvider } from '@mantine/modals'
import { Notifications } from '@mantine/notifications'
import type { TexoTokens } from '@texo/tokens'
import { TexoThemeProvider } from '@texo/ui'
import { setSession } from '../client'

export type Ctx = { user: string, tab: string, onTab(tab: string): void }
type Pages = Record<string, ComponentType>

class Boundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null }
  static getDerivedStateFromError(error: unknown) { return { error: String(error) } }
  render() {
    return this.state.error
      ? <Container py="xl"><Alert color="red" title="This page failed to render">{this.state.error}</Alert></Container>
      : this.props.children
  }
}

/** `themes` = the token files in layer order (base, then the user's); the build has validated each with parseTokens. */
export function mountLayer(el: HTMLElement, ctx: Ctx, pages: Pages, themes: TexoTokens[]) {
  setSession(ctx.user)
  const tokens: TexoTokens = themes.reduce((merged, layer) => ({ ...merged, ...layer }), { preset: 'calm' })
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
