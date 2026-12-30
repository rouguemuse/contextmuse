import fs from 'node:fs'
import path from 'node:path'
// The embedded app is a prebuilt Vite distribution. Guard every integration
// point so an upstream change cannot silently ship half the review workflow.
// Compiled into GenSortViews so the checked-in app works without a runtime loader.
const infer=fs.readFileSync(new URL('./gensort-facets.js',import.meta.url),'utf8')
const views=GenSortViews.toString().replace('/* FACETS */',()=>infer)
if(!views.includes('function gsFacets('))throw Error('Missing Smart views inference')
const base=process.argv[2]||'cxm_gensort'
const html=path.join(base,'index.html')
const page=fs.readFileSync(html,'utf8').replace("script-src 'self' 'unsafe-inline';","script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval';")
fs.writeFileSync(html,page)
const asset=page.match(/src="\.\/assets\/(index-[\w-]+\.js)"/)[1]
const file=path.join(base,'assets',asset)
let s=fs.readFileSync(file,'utf8')
if(s.includes('function GenSortOriginal(')){
 const a=s.indexOf('function GenSortViews('),b=s.indexOf('async function dr(',a)
 if(a<0||b<0)throw Error('Unexpected Smart views build')
 fs.writeFileSync(file,s.slice(0,a)+views+'\n'+s.slice(b));process.exit(0)
}
function replace(a,b){
 if(!s.includes(a))throw Error('Review integration needs updating at '+a.slice(0,70))
 s=a.startsWith('className:`asset-card__media')?s.replace(a,()=>b):s.replaceAll(a,()=>b)
}
function GenSortOriginal({asset,compare}){
 const [src,setSrc]=_.useState(null)
 const [zoom,setZoom]=_.useState(false)
 _.useEffect(()=>{
   let stopped=false,url
   setSrc(null);setZoom(false)
   At(asset,false).then(blob=>{
     if(!stopped&&blob instanceof Blob){url=URL.createObjectURL(blob);setSrc(url)}
   }).catch(()=>{})
   return ()=>{stopped=true;if(url)URL.revokeObjectURL(url)}
 },[asset.id,asset.path])
 return _.createElement('img',{src:src||asset.thumbnail,alt:asset.name,loading:'lazy',className:zoom?'inspect-original':'',title:compare?(zoom?'Fit to frame':'Click for full resolution'):asset.name,
 onClick:compare?()=>setZoom(!zoom):undefined})
}
replace('function gt(e){',GenSortOriginal.toString()+'\nfunction gt(e){')
replace('className:`compare-image-frame`,children:(0,L.jsx)(`img`,{src:e.thumbnail,alt:e?.name||`Image`})','className:`compare-image-frame`,children:(0,L.jsx)(GenSortOriginal,{asset:e,compare:true},e.id)')
replace('className:`grid-layout`,style:{gridTemplateColumns:`repeat(auto-fill, minmax(${le}px, 1fr))`},children:e.map','className:`grid-layout review-photos`,style:{gridTemplateColumns:`repeat(auto-fit,minmax(min(340px,100%),1fr))`},children:e.map')
replace('className:`asset-card__media`,children:[(0,L.jsx)(`img`,{src:e.thumbnail,alt:e.name,loading:`lazy`}),','className:`asset-card__media`,children:[(0,L.jsx)(GenSortOriginal,{asset:e},e.id),')
replace('children:[(e.size/1024).toFixed(0),`KB • `,e.width,`x`,e.height]',"children:[(0,L.jsx)('b',{children:e.name}),(0,L.jsx)('span',{children:e.width+' × '+e.height+'  ·  '+e.size.toLocaleString()+' bytes'})]")
replace('let n=`${e.size}-${e.width}-${e.height}-${e.phash||``}`;', "let n=e.sha256||('legacy:'+e.size+'-'+e.width+'-'+e.height+'-'+e.phash);")
replace('phash:a,dominantColors:s','sha256: e.size<=67108864&&globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await e.arrayBuffer())),v=>v.toString(16).padStart(2,"0")).join(""):null,phash:a,dominantColors:s')
replace('exact:Array.from(e.values()).filter(e=>e.length>1).length','exact:gt(C).length')
replace('children:[e.length,` items found`]','children:[e.length,o==="exact"?(e.every(t=>t.sha256)?" files · identical bytes · SHA-256":" candidates · verify originals"):" visual matches · compare before choosing"]')
replace('children:`Select the images you want to keep.`','children:o==="exact"?"Select the copy to keep. Check the filenames before archiving.":"Similar composition can hide changes in resolution, format or content."')
replace('n.drawImage(e,0,0,9,8);','n.imageSmoothingQuality="high";n.drawImage(e,0,0,9,8);')
replace('x(r.map(e=>e.map(e=>i.get(e.id)).filter(Boolean)).filter(e=>e.length>1))','x(r.map(e=>e.map(e=>i.get(e.id)).filter(Boolean)).filter(e=>e.length>1&&(!e[0].sha256||e.some(f=>f.sha256!==e[0].sha256))))')
replace('ht(C,4):[]','ht(C,4).filter(g=>!g[0].sha256||g.some(f=>f.sha256!==g[0].sha256)):[]')
replace('AI Assets`','Assets`')
replace(' AI assets',' assets')
replace('m.filter(e=>e.aiTags&&e.aiTags.length>0)','m.filter(e=>e.mediaType==="ai-generated")')
replace('m.filter(e=>!e.aiTags||e.aiTags.length===0)','m.filter(e=>e.mediaType!=="ai-generated")')
replace('Standard Assets:','Other or unconfirmed:')
replace('||t.width===1920&&t.height===1080||t.width===2560&&t.height===1440||t.width/t.height<.6','')
replace('a?(i=`ai-generated`,r.push','a&&!o?(i=`ai-generated`,r.push')
replace('C===`screenshots`&&!i&&!n&&!y&&!ne&&!re','C===`screenshots`&&!y')
replace('C===`assets`&&!i&&!n&&!y&&!ne&&!re','C===`assets`&&!y')
replace('alt:`Context Muse Logo`','alt:``')
replace("if(u)await F.images.where(`id`).anyOf(t).modify(e=>{e.tags||=[],e.tags.includes(r)||e.tags.push(r)});else","if(u){const count=await F.images.where(`id`).anyOf(t).modify(e=>{e.tags||=[],e.tags.includes(r)||e.tags.push(r)});a(`Tagged ${count} images · ${r}`)}else")
function GenSortViews(){
 /* FACETS */
 const [remember,keepScan]=_.useState(()=>{try{return Object.keys(sessionStorage).some(k=>k.startsWith("gensort.scan.1."))}catch{return false}})
 const h=_.createElement, state=_.useState, ref=_.useRef(null)
 const [files,set]=state([]),[axis,group]=state('Project'),[filters,pin]=state({}),[fmt,format]=state('All sizes'),[exact,strict]=state(false),[sel,pick]=state([]),[msg,note]=state(''),[tag,edit]=state(''),[dims,resize]=state([1080,1080])
 const presets={'All sizes':null,'LinkedIn · square':[1200,1200],'LinkedIn · landscape':[1200,628],'LinkedIn · portrait':[1080,1350],'TikTok · vertical':[1080,1920],'Custom size':dims}
 const btn=(label,fn,on=false,extra={})=>h('button',{key:label,onClick:fn,'aria-pressed':on,...extra},label)
 const target=presets[fmt]
 const currentCount=ft(()=>F.images.count(),[],null)
 _.useEffect(()=>{
   if(!ref.current?.open||currentCount===null||currentCount===files.length)return
   let active=true
   const timer=setTimeout(()=>F.images.toArray().then(rows=>{if(active){set(rows);pick(prev=>prev.filter(id=>rows.some(f=>f.id===id)))}}).catch(()=>note('Reopen Smart views to refresh the library.')),250)
   return ()=>{active=false;clearTimeout(timer)}
 },[currentCount,files.length])
 const [mode,modeSet]=state('All files'),[saved,save]=state(()=>{try{return JSON.parse(localStorage.getItem('gensort.views.v1')||'[]')}catch{return []}}),[title,nameView]=state(''),[tray,toggle]=state(false)
 const readiness=f=>{
  if(!target)return 'Choose a format'
  if(!(f.width&&f.height&&target.every(n=>n>0)))return 'Unknown'
  if(f.width<target[0]||f.height<target[1])return 'Too small'
  if(f.width===target[0]&&f.height===target[1])return 'Ready'
  return Math.abs(f.width/f.height/(target[0]/target[1])-1)<.003?'Resize':'Crop'
 }
 function fits(f){
   if(!target)return true
   if(mode==='Same ratio')return target.every(n=>n>0)&&Math.abs(f.width/f.height/(target[0]/target[1])-1)<.003
   return mode==='All files'||readiness(f)===mode
 }
 function storeViews(list){
  try{localStorage.setItem('gensort.views.v1',JSON.stringify(list));save(list);return true}
  catch{note('Storage unavailable. View was not saved.');return false}
 }
 function saveCurrent(){
  const label=title.trim()
  if(!label)return
  if(saved.some(v=>v.label===label)){note('Choose a different name.');return}
  if(storeViews([...saved,{label,axis,filters,fmt,mode,dims,method,needsScan:scanned>0}])){nameView('');note('View saved on this browser.')}
 }
 function recall(v){
  const legacy=!v.method
  const pinned={...v.filters}
  if(legacy&&pinned.Project&&files.some(f=>(f.folder?.split('/').pop()||'No folder')===pinned.Project)&&!files.some(f=>f.tags?.some(t=>t.toLowerCase()==='project: '+pinned.Project.toLowerCase()))){
   pinned.Folder=pinned.Project;delete pinned.Project
  }
  view(v.axis==='Style'?'Design language':legacy&&v.axis==='Project'&&pinned.Folder?'Folder':v.axis)
  if(pinned.Style){pinned['Design language']=pinned.Style;delete pinned.Style}
  pin(pinned);format(v.fmt);modeSet(v.mode);resize(v.dims);toggle(false)
  choose(v.method||'Existing')
  if(v.needsScan&&scanned<files.length)note('Read images to restore content-based results.')
 }
 const previous=_.useMemo(()=>{
  const stop=new Set('unknown sample thumbnail chatgpt output draft asset render the and with from that into this for over under through near image images file untitled design copy photo final screenshot screen shot img png jpeg jpg download artwork concept new generated black white dark light blue red green gold golden portrait illustration view beautiful scene close style background woman man girl boy logo banner mockup set poster version landscape'.split(' '))
  const tokens=new Map(),index=new Map(),pairs=new Map(),matches=new Map(),used=new Set(),anchors=new Map()
  const add=(map,k,f)=>{if(!map.has(k))map.set(k,[]);map.get(k).push(f)}
  for(const f of files){
   const a=[...new Set((f.name.replace(/\.[^.]+$/,'').toLowerCase().match(/[\p{L}]{3,}/gu)||[]).filter(w=>!stop.has(w)))]
   tokens.set(f,a)
   for(let i=0;i<a.length;i++){
    add(index,a[i],f)
    for(let j=i+1;j<Math.min(a.length,i+5);j++)add(pairs,[a[i],a[j]].sort().join('|'),f)
   }
   if(f.phash?.length===64)for(let i=0;i<8;i++)add(anchors,i+'-'+f.phash.slice(i*8,i*8+8),f)
  }
  const mark=(group,label,why)=>{const m={label,why};for(const f of group){matches.set(f,m);used.add(f)}}
  // Strongest shared phrases first. A group is a proposal, never a file operation.
  for(const [key,items] of [...pairs].sort((a,b)=>b[1].length-a[1].length)){
   const rest=items.filter(f=>!used.has(f))
   if(rest.length<2)continue
   const words=tokens.get(rest[0]).filter(t=>key.split('|').includes(t))
   mark(rest,words.join(' '),'Two shared filename words')
  }
  for(const [word,items] of [...index].sort((a,b)=>b[1].length-a[1].length)){
   const rest=items.filter(f=>!used.has(f))
   if(rest.length>=2&&(word.length>=5||rest.length>=3)&&rest.length<=Math.max(6,files.length*.4))
     mark(rest,word,'One shared word · check context')
  }
  let num=0
  for(const f of files){
   if(used.has(f)||f.phash?.length!==64)continue
   const candidates=new Set()
   for(let i=0;i<8;i++){
    const seq=anchors.get(i+'-'+f.phash.slice(i*8,i*8+8))
    if(seq.length<=120)for(const g of seq)candidates.add(g)
   }
   const similar=[...candidates].filter(g=>{
    if(used.has(g)||Math.abs((g.width/g.height)/(f.width/f.height)-1)>.12)return false
    let delta=0
    for(let i=0;i<64;i++)if(f.phash[i]!==g.phash[i]&&++delta>7)return false
    return delta<=3||(f.dominantColors||[]).some(c=>(g.dominantColors||[]).some(v=>st(c,v,48)))
   })
   if(similar.length>1)mark(similar,'Visual set '+(++num),'Similar image structure · check project')
  }
  return matches
 },[files])
 const [evidence,setEvidence]=state(new Map()),[progress,update]=state(null),[method,choose]=state('Existing'),abort=_.useRef()
 _.useEffect(()=>()=>abort.current?.abort(),[])
 async function readImages(toSuggestions=true){
  if(progress!==null)return
  const pending=files.filter(f=>!evidence.get(f.id)?.embedding)
  if(!pending.length){if(toSuggestions)switchMode('Pixels');return}
  abort.current=new AbortController()
  update(0);note('')
  try{
   const engine=await import('../vision/scan.js')
   const rows=await engine.scan(pending,At,update,abort.current.signal,remember)
   setEvidence(new Map([...evidence,...rows]))
   if(toSuggestions)switchMode('Pixels');else if(axis!=='Suggestions'&&!filters.Suggestions&&method==='Existing')choose('Combined')
   if(abort.current.signal.aborted)note('Stopped · partial scan')
  }catch(e){console.warn(String(e));note('Scan unavailable. Check model files and try again.')}
  finally{update(null)}
 }
 function switchMode(v){choose(v);group('Suggestions');clear();pin(Object.fromEntries(Object.entries(filters).filter(([k])=>k!=='Suggestions')))}
 const scanned=files.filter(f=>evidence.get(f.id)?.embedding).length
 const analysis=_.useMemo(()=>{
  if(method==='Existing')return previous
  const skip=new Set('the and that with for this from your more into these their all are was has how our one two new about who have first them will they what www com you where when here read home click page other the not just only like then have which now most can more'.split(' '))
  const docs=files.map(f=>({f,d:evidence.get(f.id),tokens:(evidence.get(f.id)?.words||[]).filter(w=>!skip.has(w))})).filter(a=>a.d?.embedding)
  const freq=new Map(),matches=new Map()
  for(const a of docs)for(const w of a.tokens)freq.set(w,(freq.get(w)||0)+1)
  const links=[]
  for(let i=0;i<docs.length;i++){
   const a=docs[i]
   for(let j=i+1;j<docs.length;j++){
    const b=docs[j],u=a.d.embedding,v=b.d.embedding
    let sim=0
    for(let k=0;k<u.length;k++)sim+=u[k]*v[k]
    const common=a.tokens.filter(w=>b.tokens.includes(w)&&w.length>=4&&freq.get(w)<=Math.max(5,docs.length*.6))
    const key=common.filter(w=>w.length>=5&&a.tokens.indexOf(w)<12&&b.tokens.indexOf(w)<12)
    const phrase=common.length>=3||common.length>=2&&(key.length>0||sim>.62)
    const visual=sim>=.81||sim>=.70&&key.length>0
    const same=method==='Combined'&&previous.has(a.f)&&previous.get(a.f)===previous.get(b.f)
    if(phrase||visual||same&&sim>=.56)links.push({a,b,sim,common,score:sim+Math.min(4,common.length)*.097+(same?.065:0)})
   }
  }
  const groups=[],byFile=new Map()
  for(const edge of links.sort((a,b)=>b.score-a.score)){
   const {a,b}=edge,A=byFile.get(a),B=byFile.get(b)
   if(A&&B)continue
   const g=A||B||{members:new Set(),edges:[]}
   if(!A&&!B)groups.push(g)
   g.members.add(a);g.members.add(b);g.edges.push(edge)
   byFile.set(a,g);byFile.set(b,g)
  }
  let num=0
  for(const g of groups){
   const items=[...g.members],counts=new Map()
   for(const edge of g.edges)for(const w of edge.common)counts.set(w,(counts.get(w)||0)+1)
   const words=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)).slice(0,3)
   const known=new Set(items.flatMap(a=>a.f.tags||[]).filter(v=>/^project:\s*\S/i.test(v)))
   const project=known.size===1?[...known][0].split(':').slice(1).join(':').trim():null
   const hints=items.map(a=>previous.get(a.f)?.label).filter(Boolean)
   const hint=method==='Combined'&&hints.find(v=>v.length>=5&&hints.filter(x=>x===v).length>=2&&!v.startsWith('Visual set'))
   const label=project||hint||words.slice(0,2).join(' ')||('Visual family '+(++num))
   const why=known.size>1?'Conflicting project tags · check manually':project?'Based on a tagged example':words.length?'Shared text · '+words.join(' / '):'Similar visual features · review project'
   const m={label,why}
   for(const a of items)matches.set(a.f,m)
  }
  if(method==='Combined'){
   const rest=new Map()
   for(const [f,g] of previous)if(!matches.has(f)){if(!rest.has(g))rest.set(g,[]);rest.get(g).push(f)}
   for(const [g,l] of rest)if(l.length>1)for(const f of l)matches.set(f,g)
  }
  // Repeated prominent text can reconnect a brand across visually distinct layouts.
  const headlines=new Map()
  for(const x of docs)for(const w of x.tokens.slice(0,4)){
   if(w.length<5||freq.get(w)>Math.max(5,docs.length*.55))continue
   if(!headlines.has(w))headlines.set(w,[])
   headlines.get(w).push(x)
  }
  const anchored=new Set()
  for(const [w,l] of [...headlines].sort((a,b)=>b[1].length-a[1].length)){
   if(l.length<3)continue
   const chunk=docs.filter(x=>!anchored.has(x)&&x.tokens.slice(0,9).includes(w))
   if(chunk.length<3)continue
   const bag=new Set(chunk)
   if(method==='Combined'){
    const seeds=new Set(chunk.map(x=>previous.get(x.f)).filter(x=>x&&x.why==='Two shared filename words'))
    for(const a of docs)if(!anchored.has(a)&&seeds.has(previous.get(a.f)))bag.add(a)
   }
   const m={label:w,why:'Repeated prominent text · '+w}
   for(const x of bag){anchored.add(x);matches.set(x.f,m)}
  }
  const sizes=new Map()
  for(const {label} of matches.values())sizes.set(label,(sizes.get(label)||0)+1)
  for(const [f,m] of matches)if(sizes.get(m.label)<2)matches.delete(f)
  return matches
 },[previous,evidence,method,files])
 function clue(f){
  const a=evidence.get(f.id)
  if(!a?.embedding)return 'Not scanned'
  if(a.words.length)return 'Text · '+a.words.slice(0,5).join(' ')

  return 'Visual features only'
 }
 const color=f=>{
   for(let hex of f.dominantColors||[]){
    const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)),m=Math.max(r,g,b),d=m-Math.min(r,g,b)
    if(d<35||m<65)continue
    const a=((m===r?(g-b)/d:m===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360
    return a<15||a>=340?'Red':a<46?'Amber':a<70?'Yellow':a<160?'Green':a<198?'Teal':a<255?'Blue':a<300?'Violet':'Pink'
   }return 'Neutral'
 }
 const primary=['Project','Business','Functionality','Design language','Marketing purpose']
 const extra=['Folder','Color','Origin','Date','Suggestions',...(target?['Size check']:[])]
 const indexKey=f=>JSON.stringify([f.path||[f.folder,f.name],f.sha256||[f.size,f.createdAt]])
 const labelStore='gensort.views.labels.v1'
 const [labels,updateLabels]=state(()=>{try{return JSON.parse(localStorage.getItem(labelStore)||'{}')||{}}catch{return {}}})
 const [panel,showPanel]=state(''),[field,chooseField]=state('Business'),[value,typeValue]=state(''),[query,find]=state(''),[peek,inspect]=state(null)
 const rail=_.useRef(null)
 const inferred=_.useMemo(()=>gsFacets(files,evidence),[files,evidence])
 const canonical=s=>String(s).trim().toLowerCase()
 const tagNames={'Design language':['design language','design','style'],'Marketing purpose':['marketing purpose','purpose'],Functionality:['functionality','function'],Business:['business','company','client'],Project:['project']}
 function choices(f,k){
  if(primary.includes(k)){
   const mine=labels[indexKey(f)]?.[k]
   if(mine?.length)return mine.map(label=>({label,why:'Your local label',type:'Confirmed'}))
   const tags=(f.tags||[]).filter(t=>t.includes(':')&&tagNames[k].includes(canonical(t.split(':')[0]))).map(t=>t.slice(t.indexOf(':')+1).trim()).filter(Boolean)
   if(tags.length)return tags.map(label=>({label,why:'From your existing tags',type:'Tagged'}))
   const guesses=inferred.get(f)?.[k]
   if(guesses?.length)return guesses.map(s=>({...s,type:'Suggested'}))
   return [{label:'Unassigned',why:'No clear evidence yet',type:'Unassigned'}]
  }
  const one=(label,why='')=>[{label,why,type:''}]
  switch(k){
   case 'Folder':return one(f.folder?.split('/').pop()||'No folder')
   case 'Color':return one(color(f),'First strong hue in the palette')
   case 'Origin':return one(f.aiSource||(f.mediaType==='screenshot'?'Screenshot':'Unknown source'))
   case 'Date':return one(f.createdAt?new Date(f.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'short'}):'Unknown date')
   case 'Suggestions':return one(analysis.get(f)?.label||'Unmatched',analysis.get(f)?.why||'No clear link')
   case 'Size check':return one(readiness(f))
   default:return one('Unassigned')
  }
 }
 const facets=_.useMemo(()=>{
  const registry=new Map(),out=new Map()
  for(const f of files){
   const row=new Map()
   for(const k of [...primary,...extra]){
    const unique=new Map()
    for(const item of choices(f,k)){
     const name=canonical(item.label),r=k+'|'+name
     if(!registry.has(r))registry.set(r,item.label)
     if(name&&!unique.has(name))unique.set(name,{...item,label:registry.get(r)})
    }
    row.set(k,[...unique.values()])
   }
   out.set(f,row)
  }
  return out
 },[files,inferred,labels,analysis,fmt,dims])
 const values=(f,k)=>facets.get(f)?.get(k)||[]
 const has=(f,k,v)=>values(f,k).some(x=>canonical(x.label)===canonical(v))
 const available=files.filter(f=>fits(f)&&Object.entries(filters).every(([k,v])=>k===axis||has(f,k,v)))
 const results=filters[axis]?available.filter(f=>has(f,axis,filters[axis])):available
 const buckets=new Map()
 for(const f of available)for(const item of values(f,axis)){
  if(!buckets.has(item.label))buckets.set(item.label,[])
  buckets.get(item.label).push(f)
 }
 const low=n=>Number(['Unassigned','Unmatched','Unsorted','Unknown source'].includes(n))
 const ordered=[...buckets].sort(([a,x],[b,y])=>low(a)-low(b)||y.length-x.length||a.localeCompare(b))
 const visible=ordered.filter(([n])=>!filters[axis]||canonical(n)===canonical(filters[axis]))
 const hidden=sel.length-results.filter(f=>sel.includes(f.id)).length
 function clear(){note('');inspect(null);ref.current?.querySelector('main')?.scrollTo(0,0)}
 function view(k){clear();group(k);find('');showPanel('');rail.current?.scrollTo(0,0);ref.current?.scrollTo(0,0)}
 function filter(k,v){
  clear()
  const next={...filters}
  if(!v||canonical(next[k])===canonical(v))delete next[k]
  else next[k]=v
  pin(next)
 }
 function reset(){format('All sizes');strict(false);pin({});view('Project');modeSet('All files');toggle(false);pick([]);edit('')}
 const change=fn=>()=>{clear();fn()}
 function select(ids){note('');pick(ids);typeValue('');showPanel('')}
 function classify(){
  if(!sel.length||hidden)return
  const text=value.trim()
  if(!text||['unassigned','unmatched'].includes(canonical(text)))return note('Choose a specific label.')
  writeLabels(text)
 }
 function writeLabels(text){
  if(!sel.length||hidden)return
  const next={...labels}
  for(const f of files.filter(f=>sel.includes(f.id))){
   const id=indexKey(f),row={...next[id]}
   if(!text)delete row[field]
   else row[field]=[text]
   if(Object.keys(row).length)next[id]=row
   else delete next[id]
  }
  try{localStorage.setItem(labelStore,JSON.stringify(next))}
  catch{return note('Browser storage is full. No labels changed.')}
  updateLabels(next)
  if(filters[field])filter(field)
  select([]);note(text?field+' saved for '+sel.length+' · '+text:'Using suggestions again')
 }
 async function apply(){
  const t=tag.trim().toLowerCase()
  if(!t||!sel.length||hidden)return
  try{
   const n=await F.images.where('id').anyOf(sel).modify(f=>{f.tags||=[];if(!f.tags.includes(t))f.tags.push(t)})
   set(await F.images.toArray());select([]);edit('');note('Tagged '+n+' images  ·  '+t)
  }catch{note('Could not save tags. Check browser storage.')}
 }
 function toggleMode(k){showPanel(panel===k?'':k);note('')}
 const activeAxis=primary.includes(axis)
 const more=extra.includes(axis)?axis:'More'
 const knownLabels=[...new Set(files.flatMap(f=>values(f,field).map(i=>i.label)).filter(x=>x!=='Unassigned'))].sort()
 const open=async()=>{
  const fresh=await F.images.toArray()
  if(remember){
   const cache=await import('../vision/session.js')
   const reused=new Map()
   for(const f of fresh){
    const entry=cache.recallScan(f)
    if(entry)reused.set(f.id,entry)
   }
   if(reused.size){setEvidence(new Map([...reused,...evidence]));if(!evidence.size&&!filters.Suggestions&&axis!=='Suggestions')choose('Combined')}
  }
  set(fresh);pick(sel.filter(id=>fresh.some(f=>f.id===id)));clear();if(!ref.current.open)ref.current.showModal()
 }
 const sizeOptions=()=>h('nav',{className:'gs-formats'},
  ...Object.keys(presets).map(k=>btn(k,change(()=>{
    format(k);modeSet('All files');if(k==='All sizes'&&axis==='Size check')view('Project')
    if(filters['Size check'])filter('Size check')
  }),k===fmt)),
  target&&h('div',{className:'gs-format-tools'},
    fmt==='Custom size'?dims.map((d,i)=>h('input',{key:i,type:'number',min:1,'aria-label':i?'Height':'Width',value:d||'',onChange:e=>{clear();resize(dims.map((v,j)=>i===j?Number(e.target.value):v))}})):h('b',null,target.join(' × ')),
    ...['All files','Same ratio','Ready','Resize','Crop','Too small'].map(v=>btn(v,change(()=>modeSet(v)),mode===v)),h('span',null,'Ready = exact size')))
 const scanOptions=()=>h('nav',{className:'gs-ai'},h('b',null,'Scan settings'),
  h('label',null,h('input',{type:'checkbox',checked:remember,disabled:progress!==null,onChange:async e=>{
   const enabled=e.target.checked;keepScan(enabled)
   const cache=await import('../vision/session.js')
   if(!enabled)cache.forgetScans()
   else for(const f of files)cache.rememberScan(f,evidence.get(f.id))
  }}),' Reuse scan in this tab'),
  btn('Clear scan',async()=>{(await import('../vision/session.js')).forgetScans();setEvidence(new Map());keepScan(false);choose('Existing');inspect(null);note('Scan data cleared.')},false,{disabled:progress!==null}),
  h('span',null,'English text and visual features stay on this device. Reuse keeps results in this tab across refreshes.'))
 function row(f,name){
  const v=values(f,axis).find(i=>i.label===name),selected=sel.includes(f.id)
  return h('div',{key:f.id,className:'gs-item'},
   h('button',{'aria-pressed':selected,title:(v?.why||f.name),onClick:()=>select(selected?sel.filter(x=>x!==f.id):[...sel,f.id])},
    h('img',{loading:'lazy',src:f.thumbnail,alt:f.name}),
    h('small',{className:'gs-filename'},f.name),
    h('small',{className:'gs-evidence'},activeAxis?v.type+' · '+v.why:axis==='Suggestions'&&method!=='Existing'?clue(f):v.why||name),
    h('small',null,f.width+' × '+f.height+(target?' · '+readiness(f):'')+(selected?'  ✓':''))),
   btn('Details',()=>inspect(f),false,{className:'gs-info','aria-label':'Details for '+f.name}))
 }
 const details=peek&&h('div',{className:'gs-detail',role:'region','aria-label':'Image details'},
  h('div',null,h('strong',null,peek.name),btn('Back to groups',()=>inspect(null))),
  h('div',{className:'gs-inspection'},h(GenSortOriginal,{asset:peek}),h('div',null,
   ...primary.map(k=>h('div',{key:k},h('b',null,k),...values(peek,k).map(v=>h('div',{key:v.label},
   btn(v.label,()=>{view(k);pin({...filters,[k]:v.label})},false,{title:'Filter by '+v.label}),h('span',null,v.type+' · '+v.why))))))))
 const override=panel==='confirm'&&h('nav',{className:'gs-confirm'},
  h('span',null,'Use this label for '+sel.length+' selected'),
  h('div',{className:'gs-label-type','aria-label':'Label dimension'},...primary.map(k=>btn(k,()=>{chooseField(k);typeValue('')},field===k))),
  h('input',{placeholder:'Label name',list:'gs-labels',maxLength:64,value,onChange:e=>typeValue(e.target.value),onKeyDown:e=>{if(e.key==='Enter')classify()}}),
  h('datalist',{id:'gs-labels'},...knownLabels.map(k=>h('option',{key:k,value:k}))),
  btn('Confirm label',classify,true,{disabled:!value.trim()||!!hidden}),
  btn('Use suggestions',()=>writeLabels(null),false,{disabled:!!hidden}),h('span',null,'Replaces this field in this browser only.'))
 const scanControl=progress!==null?btn('Stop scan',()=>abort.current?.abort()):scanned===files.length&&scanned?btn('✓  '+scanned+' scanned',()=>toggleMode('scan'),false,{className:'gs-read'}):btn(scanned?'Resume scan':'Read images',()=>readImages(false),true,{disabled:!files.length})
 const moreOptions=panel==='more'&&h('nav',null,...extra.map(k=>btn(k,()=>view(k),axis===k)))
 const meta=Object.entries(filters)
 const countText=results.length+' of '+files.length+' images'
 const selector=h('nav',{className:'gs-axis','aria-label':'Group by'},h('b',null,'Group by'),
  ...primary.map(k=>btn(k,()=>view(k),axis===k)),
  btn(more+'  ⌄',()=>toggleMode('more'),!activeAxis||panel==='more'),
  btn(fmt==='All sizes'?'Format  ⌄':fmt+(mode==='All files'?'':' · '+mode)+'  ⌄',()=>toggleMode('size'),panel==='size'||!!target,{className:'gs-format'}))
 const scanBar=axis==='Suggestions'&&h('nav',{className:'gs-ai'},h('b',null,'Evidence'),
  btn('Original rules',change(()=>switchMode('Existing')),method==='Existing'),
  scanned>0&&btn('Pixels only',change(()=>switchMode('Pixels')),method==='Pixels'),
  scanned>0&&btn('Combined',change(()=>switchMode('Combined')),method==='Combined'),
  h('span',null,method==='Pixels'?'Here, Suggestions ignores filenames.':'Possible groups to review before tagging.'))
 const nameViewBar=tray&&h('nav',null,h('input',{placeholder:'Name this view',maxLength:48,value:title,onChange:e=>nameView(e.target.value),onKeyDown:e=>{if(e.key==='Enter')saveCurrent()}}),
  btn('Save view',saveCurrent,true,{disabled:!title.trim()}),...saved.map(v=>h('div',{key:v.label},btn(v.label,()=>recall(v)),btn('×',()=>storeViews(saved.filter(x=>x!==v)),false,{'aria-label':'Remove '+v.label}))))
 const filterBar=h('section',{className:'gs-filters','aria-label':'Active filters'},
  !meta.length&&!msg&&h('span',null,axis==='Size check'?'Choose a size group to keep it in view.':'Choose a group to filter, then switch views to narrow it further.'),
  ...meta.map(([k,v])=>btn(k+' · '+v+'  ×',()=>filter(k),true,{className:'gs-chip','aria-label':'Remove '+k+' filter '+v})),
  meta.length>1&&btn('Clear filters',change(()=>{pin({});find('')}),false,{className:'gs-unpin'}),
  msg&&h('strong',{role:'status'},msg))
 const sidebar=h('div',{className:'gs-rail',ref:rail},
  h('div',{className:'gs-railhead'},h('b',null,axis),h('span',null,ordered.length)),
  h('input',{type:'search',value:query,onChange:e=>find(e.target.value),placeholder:'Find a group…','aria-label':'Find a group'}),
  btn('All groups',()=>filter(axis),!filters[axis],{className:'gs-option','aria-label':'All groups in '+axis}),
  ...ordered.filter(([name])=>canonical(name).includes(canonical(query))).map(([name,list])=>h('button',{key:name,className:'gs-option',title:name,'data-group':name,'aria-pressed':!!filters[axis]&&canonical(filters[axis])===canonical(name),onClick:()=>{filter(axis,name);find('')}},
   h('span',null,name),h('em',null,list.length))),
  !ordered.some(([n])=>canonical(n).includes(canonical(query)))&&h('p',null,'No matching group'))
 const sections=visible.map(([name,list])=>h('article',{key:name},
  h('div',null,h('strong',null,name),h('span',null,list.length+' image'+(list.length===1?'':'s')),
   axis==='Suggestions'&&h('span',null,analysis.get(list[0])?.why||'No reliable link'),
   axis==='Suggestions'&&name==='Unmatched'&&btn('Show unmatched',()=>filter(axis,name)),
   !filters[axis]&&btn('Focus',()=>filter(axis,name)),
   btn('Select group',()=>{select(list.map(f=>f.id));edit(axis==='Suggestions'&&name!=='Unmatched'?'project: '+name:'')})),
  h('aside',null,...list.map(f=>row(f,name)))))
 const gallery=h('div',{className:'gs-browser'},sidebar,h('main',null,
  !results.length&&h('p',null,'No images match all filters. Remove one above to widen the view.'),
  ...sections))
 const footer=!!sel.length&&h('footer',null,h('strong',null,sel.length+' selected'+(hidden?' · '+hidden+' hidden':'')),
   btn('Set label',()=>{chooseField(activeAxis?axis:'Business');typeValue('');toggleMode('confirm')},panel==='confirm',{disabled:!!hidden}),
   h('input',{placeholder:'Enter tag',value:tag,onChange:e=>edit(e.target.value),onKeyDown:e=>{if(e.key==='Enter')apply()}}),
   btn('Apply tag',apply,true,{disabled:!tag.trim()||!!hidden}),
   hidden>0&&btn('Keep visible only',()=>select(results.filter(f=>sel.includes(f.id)).map(f=>f.id))),
   btn('Clear',()=>{select([]);edit('')}))
 return h(_.Fragment,null,
  h('button',{className:'sidebar-item gs-open',onClick:open},'✦  Smart views'),
  h('dialog',{className:'gs-views',ref,'aria-label':'Smart views',onCancel:e=>{if(peek){e.preventDefault();inspect(null)}}},
   h('header',null,h('img',{className:'gs-mark',src:'./logo.jpg',alt:'GenSort'}),h('strong',null,'Smart views'),h('span',{'aria-live':'polite'},countText),
    progress!==null&&h('span',{role:'status'},'Reading images · '+(scanned+progress)+' / '+files.length),
    scanControl,btn('Scan options',()=>toggleMode('scan'),panel==='scan'),btn('Saved views',()=>toggle(!tray),tray),
    btn('Reset',reset),btn('Close',()=>ref.current.close())),
   nameViewBar, panel==='scan'&&scanOptions(),selector,moreOptions,panel==='size'&&sizeOptions(),scanBar,filterBar,
   peek?details:gallery,!peek&&override,!peek&&footer))
}
replace('children:`Review`}),(0,L.jsxs)(`button`,{className:`sidebar-item ${u===`exact`','children:`Review`}),(0,L.jsx)(GenSortViews,{}),(0,L.jsxs)(`button`,{className:`sidebar-item ${u===`exact`')
replace("async function dr(e,t,n=null){",views+"\nasync function dr(e,t,n=null){")
fs.writeFileSync(file,s)
