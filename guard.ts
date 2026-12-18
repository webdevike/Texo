export const page = 'customers/acme/index.html'
export function checkPaths(paths:string[]) {
  if (paths.length!==1 || paths[0]!==page) throw Error('Refused diff outside '+page)
}
export function applyEdit(html:string,edit:{path:string,main:string}){
  checkPaths([edit.path])
  if(!/^<main>[\s\S]+<\/main>$/.test(edit.main) ||
    /<(?!\/?(?:main|h[1-6]|p|table|thead|tbody|tfoot|tr|td|th|span|div|strong|small|br)>)/i.test(edit.main))
    throw Error('Expected simple dashboard markup only')
  const updated=html.replace(/<main>[\s\S]*?<\/main>/,()=>edit.main)
  if(updated===html) throw Error('No change')
  return updated
}
