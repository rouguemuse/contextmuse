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
fs.writeFileSync(file,s)
