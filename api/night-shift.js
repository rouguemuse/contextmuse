import {createHmac,timingSafeEqual} from 'node:crypto'
import {put,list} from '@vercel/blob'
const link='plink_1UotY51qyZAzUSOXyPPToLkU'
const valid=id=>typeof id==='string'&&/^cs_live_[a-zA-Z0-9]{20,180}$/.test(id)
const secret=process.env.NIGHT_SHIFT_WEBHOOK_SECRET
const key=process.env.NIGHT_SHIFT_FILE_KEY
const path=id=>'nightshift/v1/'+createHmac('sha256',secret).update('download:'+id).digest('hex')
function signed(raw,header){
 const parts=String(header).split(','),ts=parts.find(v=>v.startsWith('t='))?.slice(2)
 if(!/^\d{10}$/.test(ts)||Math.abs(Date.now()/1000-Number(ts))>300)return false
 const mac=createHmac('sha256',secret).update(ts+'.').update(raw).digest()
 return parts.some(v=>/^v1=[a-f0-9]{64}$/.test(v)&&timingSafeEqual(mac,Buffer.from(v.slice(3),'hex')))
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0')
 res.setHeader('X-Robots-Tag','noindex')
 const send=(code,data={})=>{res.statusCode=code;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
 try{
 if(!secret||!key||Buffer.from(key,'base64').length!==32||!process.env.BLOB_READ_WRITE_TOKEN)return send(503)
 if(req.method==='GET'){
 const check=await list({prefix:'nightshift/v1/health',limit:1})
 return send(200,{ready:Array.isArray(check.blobs)})
 }
 if(req.method!=='POST')return send(405)
 const chunks=[];let n=0
 for await(const chunk of req){n+=chunk.length;if(n>524288)return send(413);chunks.push(Buffer.from(chunk))}
 const raw=Buffer.concat(chunks)
 if(req.headers['stripe-signature']){
 if(!signed(raw,req.headers['stripe-signature']))return send(400)
 const e=JSON.parse(raw.toString()),s=e.data?.object
 if(!e.livemode||!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(e.type)||s?.payment_link!==link)return send(200)
 if(!valid(s.id)||!s.livemode||s.mode!=='payment'||s.payment_status!=='paid'||s.currency!=='usd'||s.amount_subtotal!==799||!(s.amount_total>=799))return send(200)
 await put(path(s.id),'paid',{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'text/plain'})
 return send(200)
 }
 if(raw.length>256||req.headers['x-night-shift']!=='download')return send(400)
 const id=raw.toString()
 if(!valid(id))return send(400)
 const name=path(id),result=await list({prefix:name,limit:1})
 if(!result.blobs.some(b=>b.pathname===name))return send(202,{pending:true})
 return send(200,{key})
 }catch{return send(503,{retry:true})}
}
