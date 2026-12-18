import { setup, transition } from 'xstate'
export const change = setup({
  types:{events:{} as {type:'claim'|'ready'|'approve'|'discard'|'publish'|'done'|'fail'}}
}).createMachine({
  id:'change', initial:'queued',
  states:{
    queued:{on:{claim:'editing'}},
    editing:{on:{ready:'preview',fail:'failed'}},
    preview:{on:{approve:'approved',discard:'discarded'}},
    approved:{on:{publish:'publishing'}},
    publishing:{on:{done:'live',fail:'failed'}},
    live:{type:'final'}, failed:{type:'final'}, discarded:{type:'final'}
  }
})
export function next(state:string,type:Parameters<typeof change.transition>[1]['type']){
  const [dest] = transition(change,change.resolveState({value:state}),{type})
  return dest.value === state ? null : dest.value
}
