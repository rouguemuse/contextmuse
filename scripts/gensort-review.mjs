import fs from 'node:fs'
import path from 'node:path'
// The embedded app is a prebuilt Vite distribution. Guard every integration
// point so an upstream change cannot silently ship half the review workflow.
const base=process.argv[2]||'cxm_gensort'
const html=path.join(base,'index.html')
const page=fs.readFileSync(html,'utf8')
const asset=page.match(/src="\.\/assets\/(index-[\w-]+\.js)"/)[1]
const file=path.join(base,'assets',asset)
let s=fs.readFileSync(file,'utf8')
if(s.includes('function GenSortOriginal('))process.exit(0)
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
 const h=_.createElement, state=_.useState, ref=_.useRef(null)
 const [files,set]=state([]),[axis,group]=state('Project'),[filters,pin]=state({}),[fmt,format]=state('All sizes'),[exact,strict]=state(false),[sel,pick]=state([]),[msg,note]=state(''),[tag,edit]=state(''),[dims,resize]=state([1080,1080])
 const presets={'All sizes':null,'LinkedIn · square':[1200,1200],'LinkedIn · landscape':[1200,628],'LinkedIn · portrait':[1080,1350],'TikTok · vertical':[1080,1920],'Custom size':dims}
 const btn=(label,fn,on=false,extra={})=>h('button',{key:label,onClick:fn,'aria-pressed':on,...extra},label)
 const target=presets[fmt]
 const fits=f=>!target||target.every(v=>v>0)&&(exact?f.width===target[0]&&f.height===target[1]:Math.abs(f.width/f.height/(target[0]/target[1])-1)<.003)
 const color=f=>{
   for(let hex of f.dominantColors||[]){
    const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)),m=Math.max(r,g,b),d=m-Math.min(r,g,b)
    if(d<35||m<65)continue
    const a=((m===r?(g-b)/d:m===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360
    return a<15||a>=340?'Red':a<46?'Amber':a<70?'Yellow':a<160?'Green':a<198?'Teal':a<255?'Blue':a<300?'Violet':'Pink'
   }return 'Neutral'
 }
 const prefix=f=>f.name.replace(/\.[^.]+$/,'').split(/[-_ .:]+/)[0].toLowerCase()
 const counts=new Map()
 for(const f of files)counts.set(prefix(f),(counts.get(prefix(f))||0)+1)
 function key(f,k){
  const explicit=f.tags?.find(t=>t.toLowerCase().startsWith(k.toLowerCase()+':'))?.split(':').slice(1).join(':').trim()
  if(explicit)return explicit
  switch(k){
   case 'Project':return f.folder?.split('/').pop()||'No folder'
   case 'Color':return color(f)
   case 'Origin':return f.aiSource|| (f.mediaType==='screenshot'?'Screenshot':'Unknown source')
   case 'Date':return f.createdAt?new Date(f.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'short'}):'Unknown date'
   case 'Suggestions':{const v=prefix(f);return v.length>=3&&!/^(the|img|image|untitled|copy|dsc|screenshot|screen|export|download|photo|file|[0-9]+)/.test(v)&&counts.get(v)>1?v:'Unmatched'}
   default:return 'Unassigned'
  }
 }
 const axes={Project:'Folder or project tag',Color:'First strong hue in the extracted palette',Suggestions:'Repeated filename prefixes · review before tagging',Origin:'Detected generator or screenshot classification',Date:'File modified month',Business:'Use a business: tag to assign a client',Style:'Use a style: tag to describe the artwork'}
 const results=files.filter(f=>fits(f)&&Object.entries(filters).every(([k,v])=>key(f,k)===v))
 const buckets=new Map()
 for(const f of results){let name=key(f,axis);if(!buckets.has(name))buckets.set(name,[]);buckets.get(name).push(f)}
 const clear=()=>{pick([]);note('');edit('');ref.current?.querySelector('main')?.scrollTo(0,0)}
 const change=fn=>()=>{clear();fn()}
 function select(ids){note('');pick(ids)}
 async function apply(){
  const t=tag.trim().toLowerCase()
  if(!t||!sel.length)return
  try{
   const n=await F.images.where('id').anyOf(sel).modify(f=>{f.tags||=[];if(!f.tags.includes(t))f.tags.push(t)})
   set(await F.images.toArray());pick([]);edit('');note('Tagged '+n+' images  ·  '+t)
  }catch{note('Could not save tags. Check browser storage.')}
 }
 return h(_.Fragment,null,h('button',{className:'sidebar-item gs-open',onClick:async()=>{set(await F.images.toArray());clear();ref.current.showModal()}},'✦  Smart views'),
 h('dialog',{className:'gs-views',ref,'aria-label':'Smart views'},
 h('header',null,h('strong',null,'Smart views'),h('span',null,results.length+' of '+files.length+' images'),btn('Reset',change(()=>{format('All sizes');strict(false);pin({});group('Project')})),btn('Close',()=>ref.current.close())),
 h('nav',null,h('b',null,'Format'),...Object.keys(presets).map(k=>btn(k,change(()=>format(k)),k===fmt))),
 target&&h('nav',null,fmt==='Custom size'?dims.map((d,i)=>h('input',{key:i,type:'number',min:1,'aria-label':i?'Height':'Width',value:d||'',onChange:e=>{clear();resize(dims.map((v,j)=>i===j?Number(e.target.value):v))}})):h('b',null,target.join(' × ')),btn('Same ratio',change(()=>strict(false)),!exact),btn('Exact pixels',change(()=>strict(true)),exact),h('span',null,'Size check only')),
 h('nav',null,h('b',null,'Group by'),...Object.keys(axes).map(k=>btn(k,change(()=>group(k)),axis===k))),
 h('section',null,...Object.entries(filters).map(([k,v])=>btn(k+' · '+v+' ×',change(()=>{let a={...filters};delete a[k];pin(a)}),true)),h('span',null,axes[axis]),msg&&h('strong',{role:'status'},msg)),
 h('main',null,!results.length&&h('p',null,'No matches. Remove a filter or change the format.'),
 ...[...buckets].sort(([a,x],[b,y])=>Number(a==='Unmatched'||a==='Unsorted')-Number(b==='Unmatched'||b==='Unsorted')||y.length-x.length||a.localeCompare(b)).map(([name,list])=>h('article',{key:name},
 h('div',null,h('strong',null,name),h('span',null,list.length+' image'+(list.length===1?'':'s')),btn('Focus',change(()=>pin({...filters,[axis]:name}))),btn('Select group',()=>{select(list.map(f=>f.id));edit(axis==='Suggestions'&&name!=='Unmatched'?'project: '+name:['Business','Style','Project'].includes(axis)?axis.toLowerCase()+': ':'')})),
 h('aside',null,...list.map(f=>h('button',{key:f.id,title:f.name,'aria-pressed':sel.includes(f.id),onClick:()=>select(sel.includes(f.id)?sel.filter(x=>x!==f.id):[...sel,f.id])},h('img',{loading:'lazy',src:f.thumbnail,alt:f.name}),h('small',null,f.name),h('small',null,f.width+' × '+f.height+(target&&!exact?(f.width===target[0]&&f.height===target[1]?' · Exact':f.width<target[0]||f.height<target[1]?' · Below target':' · Resize'):'')+(sel.includes(f.id)?'  ✓':'')))))))),
 !!sel.length&&h('footer',null,h('strong',null,sel.length+' selected'),h('input',{placeholder:'Enter tag',value:tag,onChange:e=>edit(e.target.value),onKeyDown:e=>{if(e.key==='Enter')apply()}}),btn('Apply tag',apply,true,{disabled:!tag.trim()}),btn('Clear',()=>select([])))))
}
replace('children:`Review`}),(0,L.jsxs)(`button`,{className:`sidebar-item ${u===`exact`','children:`Review`}),(0,L.jsx)(GenSortViews,{}),(0,L.jsxs)(`button`,{className:`sidebar-item ${u===`exact`')
replace("async function dr(e,t,n=null){",GenSortViews.toString()+"\nasync function dr(e,t,n=null){")
fs.writeFileSync(file,s)
