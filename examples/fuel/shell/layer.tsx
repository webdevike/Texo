// Platform frame for one built layer (/u/<user>.js): Texo theme from base/theme.json + users/<id>/theme.json,
// Mantine modals and notifications, and the page tabs. The pages come from users/<id>/ when present, else base/.
import { Component, type ComponentType, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Alert, Container, DEFAULT_THEME, Tabs } from '@mantine/core'
import { ModalsProvider } from '@mantine/modals'
import { Notifications } from '@mantine/notifications'
import { TEXO_THEME_PRESETS, TexoThemeProvider, type TexoThemeConfig } from '@texo/ui'
import { setSession } from './fuel-api'
import type { UserId } from '../users'

export type ThemeFile = {preset?:string, overrides?:Partial<TexoThemeConfig>}
export type Ctx = {user:UserId, tab:string, onTab(tab:string):void}
type Pages = Record<string,ComponentType>

class Boundary extends Component<{children:ReactNode},{error:string|null}> {
  state = {error:null as string|null}
  static getDerivedStateFromError(error:unknown){ return {error:String(error)} }
  render(){
    return this.state.error
      ? <Container py="xl"><Alert color="red" title="This page failed to render">{this.state.error}</Alert></Container>
      : this.props.children
  }
}

export function mountLayer(el:HTMLElement, ctx:Ctx, pages:Pages, themes:ThemeFile[]){
  setSession(ctx.user)
  const preset=themes.findLast(t=>t.preset)?.preset ?? 'default'
  const base=(TEXO_THEME_PRESETS.find(p=>p.value===preset) ?? TEXO_THEME_PRESETS[0]!).config
  const overrides:Partial<TexoThemeConfig>=Object.assign({},...themes.map(t=>t.overrides ?? {}))
  const config={...base, ...overrides} as TexoThemeConfig
  // Texo themes pair primaryColor with a primaryPalette; a bare Mantine color name takes Mantine's palette.
  const palette=overrides.primaryColor && !overrides.primaryPalette ? Object.entries(DEFAULT_THEME.colors).find(([name])=>name===overrides.primaryColor)?.[1] : undefined
  if(palette) config.primaryPalette=palette
  const root=createRoot(el)
  flushSync(()=>root.render(
    <TexoThemeProvider initial={{config,preset}}>
      <ModalsProvider>
        <Notifications position="top-right"/>
        <Container size="lg" py="md">
          <Tabs defaultValue={pages[ctx.tab]?ctx.tab:'Overview'} onChange={t=>t&&ctx.onTab(t)} keepMounted={false}>
            <Tabs.List mb="md">{Object.keys(pages).map(p=><Tabs.Tab key={p} value={p}>{p}</Tabs.Tab>)}</Tabs.List>
            {Object.entries(pages).map(([name,Page])=><Tabs.Panel key={name} value={name}><Boundary><Page/></Boundary></Tabs.Panel>)}
          </Tabs>
        </Container>
      </ModalsProvider>
    </TexoThemeProvider>
  ))
  return ()=>root.unmount()
}
