const root=new URL('./',import.meta.url).href
async function engine(){
 if(!window.Tesseract)await new Promise((ok,fail)=>{
  const s=document.createElement('script');s.src=root+'tesseract.min.js';s.onload=ok;s.onerror=fail;document.head.append(s)
 })
 return Tesseract.createWorker('eng',1,{workerBlobURL:false,workerPath:root+'worker.min.js',corePath:root+'core.js',langPath:root.slice(0,-1),cacheMethod:'none',errorHandler:e=>console.warn('Text extraction unavailable',e)})
}
function bounded(task){
 let timer
 return Promise.race([task,new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error('Scan timed out')),45000)})]).finally(()=>clearTimeout(timer))
}
export async function scan(files,source,tick,signal){
 const encoder=new Worker(root+'encode.js')
 let ocr
 const rows=new Map()
 try{
 ocr=await bounded(engine())
 await ocr.setParameters({tessedit_pageseg_mode:'11'})
 const preview=document.createElement('canvas'),text=document.createElement('canvas')
 preview.width=preview.height=224
 const vc=preview.getContext('2d',{willReadFrequently:true}),tc=text.getContext('2d')
 for(const f of files){
  if(signal.aborted)break
  let img
  try{
   const blob=await source(f,false)
   if(!blob)throw Error('Original unavailable')
   img=await createImageBitmap(blob).catch(async()=>{
    const url=URL.createObjectURL(blob)
    try{const el=new Image();el.src=url;await el.decode();return el}finally{URL.revokeObjectURL(url)}
   })
   const scale=Math.min(2,1050/Math.max(img.width,img.height))
   text.width=Math.max(1,Math.round(img.width*scale));text.height=Math.max(1,Math.round(img.height*scale))
   for(const c of [tc,vc]){c.fillStyle='white';c.fillRect(0,0,c.canvas.width,c.canvas.height);c.drawImage(img,0,0,c.canvas.width,c.canvas.height)}
   const input=vc.getImageData(0,0,224,224).data.buffer
   const vector=new Promise((ok,fail)=>{
    encoder.onmessage=e=>e.data.error?fail(Error(e.data.error)):ok(e.data)
    encoder.onerror=e=>fail(Error(e.message));encoder.postMessage(input,[input])
   })
   const [v,res]=await bounded(Promise.all([vector,ocr.recognize(text,{}, {blocks:true,text:true})]))
   const words=res.data.words.filter(w=>w.confidence>=65&&/[a-z]{3}/i.test(w.text)).sort((a,b)=>(b.bbox.y1-b.bbox.y0)-(a.bbox.y1-a.bbox.y0)).map(w=>w.text.toLowerCase().replace(/[^a-z0-9]/g,'')).filter(w=>w.length>=3)
   rows.set(f.id,{...v,words:[...new Set(words)].slice(0,55)})
  }catch(e){console.warn('Image skipped',String(e));rows.set(f.id,{error:true});if(rows.size>=3&&[...rows.values()].every(x=>x.error))throw e}
  finally{img?.close?.()}
  tick(rows.size)
 }
 return rows
 }finally{encoder.terminate();if(ocr)await ocr.terminate()}
}
