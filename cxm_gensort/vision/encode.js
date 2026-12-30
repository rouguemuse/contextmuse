importScripts('./tf.min.js','./tf-backend-wasm.min.js')
const init=(async()=>{
 tf.wasm.setWasmPaths(new URL('./',location.href).href)
 tf.wasm.setThreadsCount(1)
 await tf.setBackend('wasm')
 await tf.ready()
 const m=await tf.loadLayersModel(new URL('./model.json',location.href).href)
 const labels=await (await fetch('./classes.json')).json()
 const net=tf.model({inputs:m.inputs,outputs:[m.getLayer('global_average_pooling2d_1').output,m.outputs[0]]})
 return {net,labels}
})()
onmessage=async({data})=>{
 try{
 const {net,labels}=await init
 const output=tf.tidy(()=>{
 const input=tf.tensor3d(new Uint8Array(data),[224,224,4],'int32').slice([0,0,0],[224,224,3]).toFloat().div(127.5).sub(1).expandDims()
 const [v,p]=net.predict(input)
 const prob=p.dataSync(),idx=prob.indexOf(Math.max(...prob))
 return {embedding:v.div(tf.norm(v).add(1e-8)).dataSync(),subject:labels[idx].split(',')[0],p:prob[idx]}
 })
 postMessage(output)
 }catch(e){postMessage({error:String(e)})}
}
