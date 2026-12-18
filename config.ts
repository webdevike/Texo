import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
export const secret = (key:string) => readFileSync(homedir()+'/Eva/secrets/texo-fuel-'+key,'utf8').trim()
export const origin = (stage:string) => 'https://texo-fuel-'+stage+'.ikey2244.workers.dev'
