// Entry built to /tenant.js: one tenant page with its own React root. The shell imports it from
// prod, from the preview stage (cross-origin, CORS) or from a kept build under /v/<id>/.
import { Component, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Alert, Container, MantineProvider } from '@mantine/core'
import App from '../customers/acme/App'
import { theme } from './theme'

class Boundary extends Component<{children:ReactNode},{error:string|null}> {
  state = {error:null as string|null}
  static getDerivedStateFromError(error:unknown){ return {error:String(error)} }
  render(){
    return this.state.error
      ? <Container py="xl"><Alert color="red" title="This version failed to render">{this.state.error}</Alert></Container>
      : this.props.children
  }
}

export function mount(el:HTMLElement){
  const root=createRoot(el)
  flushSync(()=>root.render(<MantineProvider theme={theme} defaultColorScheme="auto"><Boundary><App/></Boundary></MantineProvider>))
  return ()=>root.unmount()
}
