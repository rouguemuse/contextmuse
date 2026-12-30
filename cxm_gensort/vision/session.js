// Keep scan results in the current tab so a refresh or saved view can reuse them.
// Never change an image record or guess a cache hit based on a filename.
const prefix='gensort.scan.1.'
export function recallScan(f){
 if(!f.sha256)return null
 try{
  const raw=sessionStorage.getItem(prefix+f.sha256)
  if(!raw)return null
  const {bytes,...row}=JSON.parse(raw)
  if(!Array.isArray(row.words)||row.words.some(w=>typeof w!=='string'))return null
  const embedding=new Float32Array(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer)
  if(!embedding.length||embedding.length>4096||!embedding.every(Number.isFinite))return null
  return {...row,embedding}
 }catch{return null}
}
export function rememberScan(f,row){
 if(!f.sha256||!row?.embedding)return
 try{
  const {embedding,...values}=row
  const bytes=btoa(String.fromCharCode(...new Uint8Array(new Float32Array(embedding).buffer)))
  sessionStorage.setItem(prefix+f.sha256,JSON.stringify({...values,bytes}))
 }catch{} // Quota or privacy settings must never interrupt a scan.
}
export function forgetScans(){
 try{for(const k of Object.keys(sessionStorage))if(k.startsWith(prefix))sessionStorage.removeItem(k)}catch{}
}
