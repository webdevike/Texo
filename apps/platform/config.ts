import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
export const secret = (key:string) => readFileSync(homedir()+'/Eva/secrets/icm-acme-'+key,'utf8').trim()
export const origin = (stage:string) => 'https://icm-acme-'+stage+'.ikey2244.workers.dev'
