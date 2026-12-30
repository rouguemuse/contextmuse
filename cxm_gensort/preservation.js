// GenSort embedded workspace. No file writes, network requests or catalog mutations.
(() => {
  'use strict'
  const dbName = 'GenSort-preservation-v1'
  const algorithm = {name:'ECDSA', namedCurve:'P-256'}
  const signing = {name:'ECDSA', hash:'SHA-256'}
  const hex = bytes => Array.from(new Uint8Array(bytes), b=>b.toString(16).padStart(2,'0')).join('')
  const bytes = value => new TextEncoder().encode(JSON.stringify(value))
  const digest = async data => hex(await crypto.subtle.digest('SHA-256',data))
  const fail = msg => {throw Error(msg)}
  const sameKeys = (o,names) => Object.keys(o).sort().join('|')===names.split(' ').sort().join('|')
  async function verify(record) {
    if(!record || !sameKeys(record,'version id publicKey entries') || record.version!==1 ||
      !Array.isArray(record.entries)|| !record.entries.length) fail('Incomplete record')
    const key = await crypto.subtle.importKey('jwk',record.publicKey,algorithm,false,['verify'])
    let head=await digest(bytes([record.version,record.id,record.publicKey]))
    for(const [i,entry] of record.entries.entries()){
      if(!sameKeys(entry,'body signature') || entry.body.previous!==head || entry.body.number!==i+1 ||
         !/^[0-9a-f]{128}$/.test(entry.signature) || typeof entry.signature!=='string' ||
         !await crypto.subtle.verify(signing,key,Uint8Array.from(entry.signature.match(/../g),x=>parseInt(x,16)),bytes(entry.body)))
        fail('Invalid signature or sequence at entry '+(i+1))
      head=await digest(bytes(entry))
    }
    return head
  }
  const checkpoint=(record,head)=>'GS1.'+record.id+'.'+record.entries.length+'.'+head
  function compare(before,after) {
    const changes=[], old=new Map(before.map(f=>[f.path,f])), fresh=new Map(after.map(f=>[f.path,f]))
    for(const [path,a] of old){
      const b=fresh.get(path)
      if(!b)continue
      if(a.hash!==b.hash)changes.push(['Content changed',path,a.size+' → '+b.size+' bytes'])
      else if(a.modified!==b.modified)changes.push(['Timestamp changed',path,'Same bytes'])
      old.delete(path);fresh.delete(path)
    }
    const group=files=>{
      const map=new Map()
      for(const f of files){if(!map.has(f.hash))map.set(f.hash,[]);map.get(f.hash).push(f)}
      return map
    }
    const left=group(old.values()),right=group(fresh.values())
    const folder=p=>p.slice(0,p.lastIndexOf('/')+1)
    for(const [hash,list] of left){
      const matches=right.get(hash)||[]
      if(list.length===1 && matches.length===1){
        const a=list[0].path,b=matches[0].path
        const kind=folder(a)===folder(b)?'Likely rename':a.split('/').pop()===b.split('/').pop()?'Likely move':'Move + rename possible'
        changes.push([kind,a+' → '+b,'Identical bytes'])
        fresh.delete(b)
      } else for(const f of list)changes.push(['Missing',f.path,matches.length?'Multiple possible links':'Absent from scan'])
    }
    for(const f of fresh.values())changes.push(['Added',f.path,left.has(f.hash)?'Ambiguous match':'New path'])
    return changes
  }
  let connection
  async function db(){
    if(!connection)connection=new Promise((resolve,reject)=>{
      const req=indexedDB.open(dbName,1)
      req.onupgradeneeded=()=>req.result.createObjectStore('records')
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
    return connection
  }
  async function read(id){
    const store=(await db()).transaction('records').objectStore('records')
    return new Promise((resolve,reject)=>{
      const req=id?store.get(id):store.getAllKeys()
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
  }
  async function commit(data,previous){
    const tx=(await db()).transaction('records','readwrite')
    return new Promise((resolve,reject)=>{
      const store=tx.objectStore('records'),req=store.get(data.record.id)
      req.onsuccess=()=>{
        if(JSON.stringify(req.result?.record)!==previous)return tx.abort()
        store.put(data,data.record.id)
      }
      tx.oncomplete=resolve
      tx.onabort=()=>reject(Error('Record changed or storage unavailable. Reopen and verify.'))
    })
  }
  const modal=document.createElement('dialog')
  modal.id='gs-preserve'
  modal.setAttribute('aria-label','Preservation mode')
  document.body.append(modal)
  const sheet=document.createElement('style');sheet.textContent=`dialog#gs-preserve{margin:auto;padding:0;width:min(1100px,96vw);height:min(840px,94dvh);max-height:94dvh;max-width:96vw;border:1px solid #f6c88355;border-radius:14px;background:#190c17;color:#fff3e4;overflow:auto;font:15px/1.45 Archivo,system-ui,sans-serif}
  dialog#gs-preserve::backdrop{background:#08030adb;backdrop-filter:blur(7px)}
`;document.head.append(sheet)
  const host=document.createElement('div');modal.append(host);const root=host.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  :host{display:block}   *{box-sizing:border-box}main{padding:clamp(16px,3vw,38px)}h1{font-size:clamp(27px,3vw,42px);letter-spacing:-.05em;margin:4px 0}h2{font-size:21px;margin:18px 0 8px}
  small{color:#ffcc78;font:12px "IBM Plex Mono",monospace;letter-spacing:.07em}p{color:#dfcad4;margin:6px 0 14px}button,input,select{background:#321c2b;color:inherit;border:1px solid #ffe9d435;padding:11px 14px;border-radius:7px;font:inherit;min-width:0;max-width:100%}
  button,select,summary{cursor:pointer}button:hover{background:#513049}button:disabled{opacity:.46;cursor:default}button.primary{color:#271127;background:#ffce78;font-weight:700}button.primary:hover{background:#ffdf9c}
  .bar{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin:10px 0}#close{float:right}input{flex:1 1 220px}select{max-width:340px}section{padding:14px 18px;background:#ffffff06;border:1px solid #fff1df22;border-radius:10px;margin:14px 0}#status{color:#ffe09e;font-weight:600;overflow-wrap:anywhere}#status.bad{color:#ffacac}
  .row{display:grid;grid-template-columns:1fr 2.3fr 1.1fr;padding:12px 0;border-top:1px solid #ffffff17;gap:12px;overflow-wrap:anywhere}.row strong{color:#ffce78}code{display:block;font:12px/1.6 monospace;color:#f0cf9d;overflow-wrap:anywhere;user-select:all}summary{padding:8px 0}#past{max-height:330px;overflow:auto}#past details{border-top:1px solid #fff1df23}#check{white-space:pre-wrap;overflow-wrap:anywhere}
  @media(max-width:620px){.row{grid-template-columns:1fr;gap:4px}select{max-width:100%}section{padding:10px}}
  </style>
  <main><button id="close">Close</button><small>GENSORT &nbsp; / &nbsp; READ ONLY</small>
  <h1>Preservation mode</h1>
  <p>Choose a working copy of a folder. Each scan reads all files the browser supplies, including non-images. No changes to your originals or library. Only scans and notes made here are logged.</p>
  <div class="bar"><select aria-label="Saved records" id="records"></select><button class="primary" id="new">Start new record</button><button id="scan">Rescan same folder</button><button id="export">Export signed history</button></div>
  <input hidden type="file" id="files" webkitdirectory multiple>
  <div id="status" role="status"></div>
  <section><small>INDEPENDENT CHECKPOINT</small><p>Save the latest code separately after each change. A signature alone cannot detect a shortened or replaced history.</p>
  <code id="pin"></code><button id="copy">Copy checkpoint</button><div class="bar"><input id="trusted" placeholder="Paste a previously saved GS1 code" aria-label="Trusted checkpoint" autocomplete="off"><button id="verify">Check local history</button><button id="import">Check export</button></div>
  <input id="json" hidden type="file" accept=".json"><div id="check" role="status"></div></section>
  <div id="results"></div>
  <div class="bar"><input id="note" placeholder="Add source, handling or transfer details" aria-label="Handling note" maxlength="1200"><button id="append">Sign note</button></div>
  <div id="past"></div>
  <p>Local browser storage can be erased. This is a change log, not a file backup. Exported records include private paths, hashes and notes. Signatures identify a browser key, not a person. Times come from this device. No monitoring between scans.</p></main>`
  const el=id=>root.getElementById(id)
  const add=(parent,tag,value)=>{const n=document.createElement(tag);n.textContent=value;parent.append(n);return n}
  function status(msg,bad=false){el('status').className=bad?'bad':'';el('status').textContent=msg}
  function table(parent,rows){
    for(const row of rows){
      const div=add(parent,'div','');div.className='row'
      row.forEach((v,i)=>add(div,i?'span':'strong',v))
    }
  }
  let current='',head='',busy=false
  const lastScan=r=>r.entries.map(e=>e.body).reverse().find(b=>b.files)
  function render(record){
    el('past').replaceChildren();el('results').replaceChildren();el('pin').textContent=''
    if(!record)return
    el('pin').textContent=checkpoint(record,head)
    const scan=lastScan(record),card=el('results')
    add(card,'h2',scan.folder+' · '+scan.files.length+' files · '+scan.changes.length+' changes')
    if(scan.changes.length)table(card,scan.changes)
    add(card,'p','Compared with the preceding scan. Matching bytes suggest a path change. Missing files may have been deleted, moved outside the folder or omitted.')
    const past=el('past')
    for(const {body} of [...record.entries].reverse()){
      const d=add(past,'details','')
      add(d,'summary','#'+body.number+'  ·  '+body.type+'  ·  '+body.time+(body.files?'  ·  '+body.files.length+' files':''))
      if(body.note)add(d,'p',body.note)
      if(body.files){
        table(d,body.changes)
        d.ontoggle=()=>{if(d.open&&!d.dataset.filled){
          d.dataset.filled='1'
          for(const f of body.files)add(d,'code',f.path+' · '+f.size+' B · '+f.hash)
        }}
      }
    }
  }
  async function load(id){
    current=id||'';head='';render(null)
    const ids=await read()
    el('records').replaceChildren(new Option('Choose a record',''))
    for(const key of ids){
      const name=(await read(key))?.record?.entries?.[0]?.body?.folder
      el('records').add(new Option((typeof name==='string'?name:'Record')+' · '+key.slice(0,10),key))
    }
    el('records').value=current
    if(!current)return status('Ready for a baseline or an exported history.')
    const data=await read(current)
    if(!data||data.record?.id!==current)fail('Local history missing or replaced.')
    head=await verify(data.record)
    render(data.record)
    status('Signatures valid · '+data.record.entries.length+' entries. Compare an independent checkpoint to test completeness.')
  }
  async function save(data,body){
    const r=data.record,prior=r.entries.length?JSON.stringify(r):undefined
    const trusted=el('trusted').value.trim()
    if(prior && trusted && trusted!==checkpoint(r,head))fail('Checkpoint mismatch. Verify the saved history before continuing.')
    const previous=prior?await verify(r):await digest(bytes([1,r.id,r.publicKey]))
    if(prior && (r.id!==current||previous!==head))fail('History changed since opening. Recheck your saved checkpoint.')
    Object.assign(body,{number:r.entries.length+1,time:new Date().toISOString(),previous})
    const signature=hex(await crypto.subtle.sign(signing,data.key,bytes(body)))
    r.entries.push({body,signature})
    await verify(r)
    await commit(data,prior)
    el('trusted').value=''
    await load(r.id)
  }
  async function scan(files,isNew){
    if(!files.length)return status("No files supplied. Empty folders cannot be verified.",true)
    const folder=files[0].webkitRelativePath.split('/')[0]
    if(!folder)fail('Select a folder with relative paths.')
    if(files.length>10000 || files.some(f=>f.size>256*1024*1024))fail('Scan stopped. Maximum 10,000 files and 256 MiB per file. No partial record.')
    let data
    if(isNew){
      const keys=await crypto.subtle.generateKey(algorithm,false,['sign','verify'])
      data={key:keys.privateKey,record:{version:1,id:crypto.randomUUID(),publicKey:await crypto.subtle.exportKey('jwk',keys.publicKey),entries:[]}}
    }else{
      data=await read(current)
      if(!data)fail('Local history missing.')
      await verify(data.record)
      if(lastScan(data.record).folder!==folder)fail('Different root folder name. Choose the original root.')
    }
    const list=[],seen=new Set()
    for(const file of files){
      const path=file.webkitRelativePath
      if(!path.startsWith(folder+'/')||seen.has(path))fail('Ambiguous file paths. No scan saved.')
      status('Hashing '+(list.length+1)+' of '+files.length)
      seen.add(path)
      list.push({path,size:file.size,modified:file.lastModified,hash:await digest(await file.arrayBuffer())})
    }
    list.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0)
    const changes=isNew?[]:compare(lastScan(data.record).files,list)
    await save(data,{type:isNew?'Baseline':'Rescan',folder,files:list,changes})
  }
  function controls(){
    for(const id of ['scan','append','export','copy'])el(id).disabled=!head
  }
  async function run(fn){
    if(busy)return
    busy=true;root.querySelector('main').inert=true
    el('check').textContent=''
    try{await fn()}catch(e){
      status('Stopped · '+e.message,true)
      head='';render(null)
    }finally{busy=false;root.querySelector('main').inert=false;controls()}
  }
  function checkResult(record,hash,local=false){
    const trusted=el('trusted').value.trim()
    const mismatch=trusted && trusted!==checkpoint(record,hash)
    if(local && mismatch){
      head=''
      status('Checkpoint mismatch · Updates paused. Verify the saved history before continuing.',true)
    }
    el('check').style.color=mismatch?'#ffacac':'#ffdf9c'
    el('check').textContent=!trusted?'Signatures valid. No independent checkpoint supplied.':
      trusted===checkpoint(record,hash)?'MATCH · Signed history matches the supplied checkpoint.':
      'MISMATCH · Valid signatures but a different history or length. Check for rollback, replacement or a newer version.'
  }
  el('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(el('pin').textContent);status('Copied. Save this checkpoint outside this browser.')}
    catch{status('Select the checkpoint above and copy it manually.')}
  }
  el('close').onclick=()=>modal.close()
  el('records').onchange=e=>run(()=>load(e.target.value))
  for(const id of ['new','scan'])el(id).onclick=()=>{
    el('files').value=''
    el('files').onchange=e=>run(()=>scan([...e.target.files],id==='new'))
    el('files').click()
  }
  el('append').onclick=()=>run(async()=>{
    const note=el('note').value.trim()
    if(!note)return status('Type a handling note first.')
    await save(await read(current),{type:'Note',note})
    el('note').value=''
  })
  el('verify').onclick=()=>run(async()=>{
    const id=el('trusted').value.trim().split('.')[1]
    await load(current||id)
    if(head)checkResult((await read(current)).record,head,true)
  })
  el('export').onclick=()=>run(async()=>{
    const {record}=await read(current)
    if(record.id!==current||await verify(record)!==head)fail('History changed. Reopen before exporting.')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}))
    link.download='GenSort-'+current+'-'+record.entries.length+'.json'
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  })
  el('import').onclick=()=>{el('json').value='';el('json').click()}
  el('json').onchange=e=>run(async()=>{
    try{
      const r=JSON.parse(await e.target.files[0].text())
      checkResult(r,await verify(r))
    }catch{el('check').textContent='REJECTED · Invalid or incomplete signed export.'}
  })
  function mount(){
    const section=document.querySelector('.sidebar .sidebar-section-title')
    if(!section||document.getElementById('gs-preservation-open'))return
    const btn=document.createElement('button')
    btn.id='gs-preservation-open';btn.className='sidebar-item'
    btn.innerHTML='<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 12l3 3 5-6"/></svg> Preservation mode'
    btn.onclick=()=>{modal.showModal();run(async()=>load(current||(await read()).at(-1)))}
    section.after(btn)
  }
  new MutationObserver(mount).observe(document.getElementById('root'),{childList:true,subtree:true})
  mount()
})()
