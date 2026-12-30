import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import test from 'node:test'

const source=fs.readFileSync(new URL('./gensort-facets.js',import.meta.url),'utf8')
const infer=vm.runInNewContext(source+'\ngsFacets')
const files=[
 {id:1,name:'Northlight-export.png',tags:[],dominantColors:['#081521','#fcfaf6']},
 {id:2,name:'Northlight-pricing.png',tags:[]},
 {id:3,name:'Meadow-export.jpg',tags:[],dominantColors:['#fff7fe','#212422']},
 {id:4,name:'Meadow-dashboard.png',tags:[]},
 {id:5,name:'image-006.jpg',tags:[]},
 {id:6,name:'untitled-003.png',tags:['business: Cedar Works']},
 {id:7,name:'image-007.png',tags:[]}
]
const evidence=new Map([
 [1,{words:['export','library','plans']}],
 [3,{words:['upload','exports','dashboard']}],
 [5,{words:['northlight','booking','appointments']}],
 [7,{words:['cedar','works','export']}]
])
const original=JSON.stringify([files,...evidence])
const out=infer(files,evidence)
const find=(i,dimension)=>out.get(files[i-1])[dimension].map(x=>x.label).join('|')
test('shared actions do not collapse products',()=>{
 assert.equal(find(1,'Project'),'Northlight')
 assert.equal(find(3,'Project'),'Meadow')
 assert.equal(find(5,'Project'),'Northlight')
 assert.match(find(1,'Functionality'),/Export/)
 assert.match(find(3,'Functionality'),/Export/)
 assert.match(find(3,'Functionality'),/Dashboards/)
})
test('a confirmed business does not by itself identify a project',()=>{
 assert.equal(find(7,'Business'),'Cedar Works')
 assert.equal(find(7,'Project'),'')
})
test('a file can be in multiple design and purpose groups without edits',()=>{
 assert.match(find(1,'Design language'),/Dark palette/)
 assert.match(find(1,'Design language'),/High contrast/)
 assert.match(find(1,'Marketing purpose'),/Pricing/)
 assert.match(find(1,'Marketing purpose'),/Feature showcase/)
 assert.equal(JSON.stringify([files,...evidence]),original)
})
