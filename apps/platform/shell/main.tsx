// Platform shell: stage label, change box, Current | New/Old toggle and History. The tenant page is
// loaded as a separate module (tenant.tsx) so prod, preview and kept builds can be swapped in place.
import '@mantine/core/styles.css'
import '@mantine/charts/styles.css'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ActionIcon, Affix, Alert, Badge, Button, CloseButton, Container, Drawer, Group, Loader, MantineProvider, Paper,
  SegmentedControl, Text, TextInput, Timeline, useComputedColorScheme, useMantineColorScheme
} from '@mantine/core'
import { IconArrowBackUp, IconCheck, IconHistory, IconMoon, IconSend, IconSun } from '@tabler/icons-react'
import { theme } from './theme'

type Job = {id:string, state:string, prompt:string, error:string|null}
type Version = {n:number, build:string, at:string, prompt:string, who:string}
type Tenant = {mount(el:HTMLElement):()=>void}
type Compare = {label:'New'|'Old', url:string, version?:Version}

const preview = location.hostname.startsWith('icm-acme-preview.')
const previewOrigin = location.origin.replace('-prod.','-preview.')
const finished = ['live','failed','discarded']
const status:Record<string,string> = {
  queued:'Waiting for the watcher…', editing:'Building the new version…', preview:'New version ready. Flip Current | New below.',
  approved:'Publishing…', publishing:'Publishing…', live:'Published.', failed:'Change failed', discarded:'Discarded.'
}
const loaded = new Map<string,Promise<Tenant>>()
function load(url:string){
  let mod=loaded.get(url)
  if(!mod){
    mod=import(/* @vite-ignore */ url) as Promise<Tenant>
    loaded.set(url,mod)
    mod.catch(()=>loaded.delete(url))
  }
  return mod
}
async function api<T>(path:string, body?:object):Promise<T>{
  const res=await fetch('/api/'+path,body?{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json'}}:{})
  if(!res.ok) throw Error(await res.text())
  return res.json()
}

/** Mounts one tenant build; a new url swaps the page in place. While `hold` (comparing), the box keeps the
 *  tallest height seen so a shorter version cannot clamp the scroll position. */
function TenantPage({url,hold}:{url:string,hold:boolean}){
  const box=useRef<HTMLDivElement>(null)
  const holding=useRef(hold)
  holding.current=hold
  const unmount=useRef<(()=>void)|null>(null)
  const [error,setError]=useState('')
  useEffect(()=>{
    let stale=false
    load(url).then(mod=>{
      if(stale) return
      const el=box.current!, y=scrollY
      el.style.minHeight=el.offsetHeight+'px'
      unmount.current?.()
      unmount.current=mod.mount(el)
      scrollTo(0,y)
      if(!holding.current) requestAnimationFrame(()=>{el.style.minHeight=''})
      setError('')
    },e=>{ if(!stale) setError(String(e)) })
    return ()=>{stale=true}
  },[url])
  useEffect(()=>{ if(!hold) box.current!.style.minHeight='' },[hold])
  useEffect(()=>()=>unmount.current?.(),[])
  return <>
    {error && <Container size="md" py="md"><Alert color="red" title="Could not load this version">{error}</Alert></Container>}
    <div ref={box}/>
  </>
}

function Shell(){
  const {setColorScheme}=useMantineColorScheme()
  const scheme=useComputedColorScheme('light')
  const [current,setCurrent]=useState('/tenant.js')
  const [compare,setCompare]=useState<Compare|null>(null)
  const [showOther,setShowOther]=useState(false)
  const [jobId,setJobId]=useState<string|null>(localStorage.change??null)
  const [job,setJob]=useState<Job|null>(null)
  const [poke,setPoke]=useState(0)
  const [note,setNote]=useState('')
  const [idea,setIdea]=useState('')
  const [busy,setBusy]=useState(false)
  const [historyOpen,setHistoryOpen]=useState(false)
  const [versions,setVersions]=useState<Version[]|null>(null)

  useEffect(()=>{ // review links from the Claude connector: #review=<draft id>
    const take=()=>{
      const review=location.hash.match(/^#review=([a-f0-9-]{36})$/)?.[1]
      if(!review) return
      localStorage.change=review
      history.replaceState(null,'','/')
      setJobId(review)
      setPoke(p=>p+1)
    }
    take()
    addEventListener('hashchange',take)
    return ()=>removeEventListener('hashchange',take)
  },[])

  useEffect(()=>{
    if(!jobId || preview) return
    let stop=false, timer=0
    const tick=async()=>{
      try{
        const next=await api<Job>(jobId)
        if(stop) return
        setJob(next)
        if(next.state==='preview'){
          const url=`${previewOrigin}/tenant.js?v=${next.id}`
          await load(url)
          if(!stop) setCompare(c=>c?.url===url?c:{label:'New',url})
          return
        }
        if(!finished.includes(next.state)){ timer=window.setTimeout(tick,1200); return }
        delete localStorage.change
        setJobId(null)
        if(next.state==='live'){ setCurrent(`/tenant.js?v=${next.id}`); setVersions(null) }
        setCompare(null)
        setShowOther(false)
      }catch(e){ if(!stop) setNote((e as Error).message) }
    }
    tick()
    return ()=>{stop=true; clearTimeout(timer)}
  },[jobId,poke])

  useEffect(()=>{
    if(historyOpen && !versions) api<Version[]>('versions').then(setVersions,e=>setNote(e.message))
  },[historyOpen,versions])

  async function act(path:string, body:object){
    setBusy(true)
    setNote('')
    try{
      const {id}=await api<{id:string}>(path,body)
      localStorage.change=id
      setJobId(id)
      setPoke(p=>p+1)
    }catch(e){ setNote((e as Error).message) }
    finally{ setBusy(false) }
  }
  const publishing=!!job && jobId===job.id && ['approved','publishing'].includes(job.state)
  const message=note || (job && (job.state==='failed' ? `${status.failed}: ${job.error ?? 'check the watcher log'}` : status[job.state]))

  return <>
    <Container size="md" pt="md">
      <Group justify="space-between">
        <Text fw={700}>ACME / Fleet</Text>
        <Group gap="xs">
          <Badge variant="filled" color={preview?'violet':'teal'}>{preview?'Preview':'Production'}</Badge>
          {!preview && <ActionIcon variant="default" size="lg" aria-label="History" onClick={()=>setHistoryOpen(true)}><IconHistory size={18}/></ActionIcon>}
          <ActionIcon variant="default" size="lg" aria-label="Toggle color scheme" onClick={()=>setColorScheme(scheme==='dark'?'light':'dark')}>
            {scheme==='dark'?<IconSun size={18}/>:<IconMoon size={18}/>}
          </ActionIcon>
        </Group>
      </Group>
    </Container>
    <TenantPage url={showOther && compare ? compare.url : current} hold={!!compare}/>
    {!preview && <Container size="md" pb={120}>
      <Paper withBorder radius="md" p="md">
        <form onSubmit={e=>{e.preventDefault(); act('new',{prompt:idea})}}>
          <Group align="end">
            <TextInput flex={1} label="Ask for a change" placeholder="What would you like to see?" required maxLength={500}
              autoComplete="off" value={idea} onChange={e=>setIdea(e.currentTarget.value)}/>
            <Button type="submit" leftSection={<IconSend size={16}/>} disabled={!!jobId} loading={busy && !compare}>Request</Button>
          </Group>
        </form>
        {message && <Text role="status" size="sm" mt="sm" c={job?.state==='failed'||note?'red':'dimmed'}>{message}</Text>}
      </Paper>
    </Container>}

    {(compare || publishing) && <Affix position={{bottom:20,left:0,right:0}} w="fit-content" mx="auto">
      <Paper shadow="lg" radius="xl" withBorder p={6}>
        {publishing ? <Group gap="sm" px="sm" py={4}><Loader size="sm"/><Text size="sm">Publishing…</Text></Group>
          : compare && <Group gap="xs" wrap="nowrap">
            <SegmentedControl radius="xl" data={['Current',compare.label]} value={showOther?compare.label:'Current'}
              onChange={value=>setShowOther(value!=='Current')}/>
            {compare.label==='New' ? <>
              <Button radius="xl" leftSection={<IconCheck size={16}/>} loading={busy} onClick={()=>act(job!.id,{action:'approve'})}>Publish</Button>
              <Button radius="xl" variant="default" disabled={busy} onClick={()=>act(job!.id,{action:'discard'})}>Discard</Button>
            </> : <>
              <Button radius="xl" leftSection={<IconArrowBackUp size={16}/>} loading={busy} onClick={()=>act('restore',{n:compare.version!.n})}>Restore</Button>
              <CloseButton radius="xl" aria-label="Close comparison" onClick={()=>{setCompare(null); setShowOther(false)}}/>
            </>}
          </Group>}
      </Paper>
    </Affix>}

    <Drawer opened={historyOpen} onClose={()=>setHistoryOpen(false)} title="History" position="right" size="sm">
      {!versions ? <Loader size="sm"/> : <Timeline active={0} bulletSize={20} lineWidth={2}>
        {versions.map((v,i)=><Timeline.Item key={v.n} title={<Group gap="xs">Version {v.n}{i===0 && <Badge size="sm">Live</Badge>}</Group>}>
          <Text size="sm">{v.prompt}</Text>
          <Text size="xs" c="dimmed">{v.who} · {new Date(v.at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}</Text>
          {i>0 && <Button size="compact-xs" variant="light" mt={6} disabled={!!jobId}
            onClick={()=>{ setCompare({label:'Old',url:`/v/${v.build}/tenant.js`,version:v}); setShowOther(true); setHistoryOpen(false) }}>
            Compare
          </Button>}
        </Timeline.Item>)}
      </Timeline>}
    </Drawer>
  </>
}

createRoot(document.getElementById('root')!).render(
  <MantineProvider theme={theme} defaultColorScheme="auto"><Shell/></MantineProvider>
)
