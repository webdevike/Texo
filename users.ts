// Demo identities (no real auth: the login picker sends X-User). Shared by the Worker, shell and watcher.
export const users = {
  dana: {name:'Dana', title:'fleet owner', role:'admin'},
  sam: {name:'Sam', title:'dispatcher', role:'editor'},
} as const
export type UserId = keyof typeof users
export const isUser = (id:unknown):id is UserId => typeof id==='string' && Object.hasOwn(users,id)
