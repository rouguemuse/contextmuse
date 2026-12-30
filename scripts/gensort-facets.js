// Local suggestions only. A repeated action, palette or generic cluster is not a project ID.
function gsFacets(files, evidence) {
  const result = new Map()
  const words = s => String(s || '').normalize('NFKC').replace(/['’]s\b/gi, '').match(/[\p{L}][\p{L}\d]*/gu) || []
  const lower = s => s.toLowerCase()
  const joiners = new Set('of and or the a an is for in on by with at how to as your our my from you'.split(' '))
  const common = new Set(('image gen img generated screenshot screen shot test sample untitled copy scan download file final draft ' +
    'chatgpt desktop example export exports photo slide figure graphic chart diagram print card business poster ad banner concept front back ' +
    'template mockup website web sites new brand project design marketing report data restaurant dashboard pricing tier hero case study ' +
    'logo icon white background black transparent blue red gold teal green dark light neon night workflow presentation after before ' +
    'field notes vintage watercolor world road map maps websites overview guide version main studio team product agency resources ' +
    'services service system stop custom user customer high quality social media post list document text stock asset reference').split(' '))
  const disposable = /^(?:copy|screenshot|shot|unknown|untitled|image|gen|img|dsc|pxl|scan|chatgpt|asset|slide|draft|photo|file|document|test|pic|screen|download)\d*$/i
  const boundary = /^(?:final|mockup|poster|video|alternatives?|logo|icon|banner|pricing|flyer|slides?|screen|desktop|wireframe|exports?|promo|social|screenshots?|advertising|hero|business|website|marketing|campaign|case|montage|comparison|stickers?|preview|thumbnail|cover|transparent|guide|overview|resource|dashboard|sample|draft|version)$/i
  const company = /^(?:llc|inc|ltd|group|studios?|solutions|corp|company|partners|agency|associates|rentals|detailing|construction|realty|consulting|hospitality|industries|services|boutique|bakery|cafe|clinic|hotel|restaurant|pub)$/i
  const present = s => s.length < 2 || s !== lower(s) ? s : s[0].toUpperCase()+s.slice(1)
  const pretty = list => list.map((w,i)=>i && joiners.has(lower(w)) ? lower(w) : present(w)).join(' ')
  const rows = files.map(f => {
    const name = String(f.name || '').replace(/\.[a-z0-9]+$/i,'')
    const tokens = words(name)
    const printed = (evidence?.get(f.id)?.words || []).slice(0,55).map(lower)
    const names = tokens.map(lower)
    return {f, name, tokens, printed, names, terms:new Set([...printed,...names])}
  })
  // Build a small vocabulary of title prefixes, indexed by their first distinctive word.
  const titles = new Map(), index = new Map(), shortBrands = new Map()
  function remember(tokens, row, business=false, label=pretty(tokens), confirmed=false) {
    const keys = tokens.map(lower)
    const anchors = [...new Set(keys.filter(w=>w.length>=3 && !joiners.has(w)))]
    if (!anchors.length || (!confirmed && anchors.every(w=>common.has(w) || disposable.test(w)))) return
    const k = anchors.join(' ')
    if (!titles.has(k)) titles.set(k, {anchors, label, business, confirmed, sources:new Set()})
    const t = titles.get(k)
    if (confirmed || (!t.confirmed && (business || label.length > t.label.length))) t.label = label
    t.business ||= business
    t.confirmed ||= confirmed
    t.sources.add(row)
  }
  for (const row of rows) {
    const {tokens, name, f} = row
    // A conjunction between proper names can identify a studio independently of its client.
    const duo = name.match(/([\p{L}]{3,})\s*&\s*([\p{L}]{3,})/u)
    if (duo && !duo.slice(1).some(w=>common.has(lower(w)))) remember(duo.slice(1),row,true,duo[0])
    for (const tag of f.tags || []) {
      const m = /^(project|business):\s*(.{2,64})$/i.exec(tag)
      if (m && words(m[2]).length<=6) remember(words(m[2]),row,lower(m[1])==='business',m[2],true)
    }
    if (!tokens.length || disposable.test(tokens[0])) continue
    const prefix = []
    for (const word of tokens.slice(0,8)) {
      if (boundary.test(word) || disposable.test(word)) break
      prefix.push(word)
      if (joiners.has(lower(word))) continue
      const business = prefix.length>1 && company.test(word) && !common.has(lower(prefix[0])) &&
        (prefix.length===tokens.length || boundary.test(tokens[prefix.length]) || /^(?:llc|inc|ltd|corp)$/i.test(word))
      remember(prefix,row,business)
      if (business) break
    }
  }
  for (const t of titles.values()) {
    if (!t.confirmed && !t.business && t.sources.size<2) continue
    const [first,...rest] = t.anchors
    if (!rest.length && first.length<4 && !t.confirmed) continue
    if (!index.has(first)) index.set(first,[])
    index.get(first).push(t)
    if (t.business && first.length===3 && t.sources.size>1 && /^[A-Z]{3}\b/.test(t.label))
      shortBrands.set(first,shortBrands.has(first)?null:t)
  }
  const functions = [
    ['Export',/^(exports?|exporting|exported)$/],
    ['Dashboards',/^(dashboard|dashboards|kpis?|metrics)$/],
    ['Analytics',/^(analysis|analytics|insights?|diagnostics?|benchmark|forecast)$/],
    ['Payments',/^(checkout|payments?|billing|invoices?|payroll)$/],
    ['Booking',/^(bookings?|reservations?|reserve|appointments?|scheduling)$/],
    ['Pricing & quotes',/^(pricing|estimator|estimate|quotes?|calculator)$/],
    ['Customer management',/^(crm|leads|inquiries|pipeline|intake)$/],
    ['Search & discovery',/^(search|directory|locator|filters?|finder|browse)$/],
    ['Image organization',/^(tagging|duplicates?|untagged|thumbnails?|metadata)$/],
    ['Data import',/^(uploads?|import|imports|ingest)$/]
  ]
  const purposes = [
    ['Pricing',/^(pricing|plans|tiers|packages?|costs?|prices?|discounts?)$/],
    ['Product demo',/^(howto|walkthrough|workflow|demo|dashboard|estimator|tutorial|mockup|demonstration)$/],
    ['Brand identity',/^(logos?|brandmark|logotype|wordmark|emblem|branding|identity)$/],
    ['Case study',/^(portfolio|showcase|testimonial|casestudy)$/],
    ['Promotion',/^(ads?|advertising|flyer|promo|campaign|banner|sponsored|offer)$/],
    ['Lead generation',/^(consultation|inquire|signup|register|webinar|waitlist|enroll|rsvp|subscribe)$/],
    ['Education',/^(guide|explainer|tutorial|steps|tips|infographic|checklist)$/]
  ]
  for (const row of rows) {
    const {f,terms,printed,names} = row
    const facets = {Project:[],Business:[],Functionality:[],'Design language':[],'Marketing purpose':[]}
    result.set(f,facets)
    function add(k,label,why) {
      if (!facets[k].some(v=>lower(v.label)===lower(label))) facets[k].push({label,why})
    }
    const matches = []
    for (const w of terms) {
      for (const t of index.get(w)||[]) {
        if (!t.anchors.every(k=>terms.has(k))) continue
        const inName = t.anchors.every(k=>names.includes(k))
        const inImage = t.anchors.every(k=>printed.includes(k))
        if (!inName && !inImage) continue
        if (!inName && t.anchors.length===1 && (w.length<5 || common.has(w))) continue
        if (!inName && !t.confirmed && !t.business && t.anchors.length===1 && printed.indexOf(w)>12 && t.sources.size<3) continue
        const front = names[0]===w || printed.slice(0,3).includes(w)
        const score = 5*Number(inName)+2*Number(inImage)+Number(front)+1.4*Math.min(5,t.anchors.length)+Number(t.confirmed)
        const why = inName && inImage?'Filename and visible text':inName?'Filename':'Visible text'
        matches.push({t,score,why:why+' · '+t.anchors.join(' ')})
      }
      const abbr = shortBrands.get(w)
      if (abbr && names[0]===w && !matches.some(m=>m.t===abbr))
        matches.push({t:abbr,score:6,why:'Repeated business initials · '+w.toUpperCase()})
    }
    matches.sort((a,b)=>b.score-a.score || b.t.sources.size-a.t.sources.size || a.t.label.localeCompare(b.t.label))
    const brand = matches.find(m=>m.t.business)
    if (brand) add('Business',brand.t.label,brand.why)
    // Prefer the longest matched title with the same opening over a partial OCR match.
    const candidates = matches.filter(m=>!m.t.business || !m.t.confirmed)
    const first = candidates[0]
    const project = first && candidates.find(m=>m.t.anchors[0]===first.t.anchors[0] && m.t.anchors.length>first.t.anchors.length && m.t.anchors.every(k=>names.includes(k))) || first
    if (project) add('Project',project.t.label,project.why)
    const termsReason = w => (printed.includes(w)?'Visible text':'Filename')+' · '+w
    const cues = [...terms]
    for (const [k,rules] of [['Functionality',functions],['Marketing purpose',purposes]]) {
      for (const [label,pattern] of rules) {
        const w = cues.find(v=>pattern.test(v))
        if (!w) continue
        let why = termsReason(w)
        if (label==='Export') {
          if (cues.some(v=>/^(send|submit|upload|uploads|receive)$/.test(v))) why+=' · possible input'
          else if (cues.some(v=>/^(library|download|save|package|output)$/.test(v))) why+=' · possible output'
        }
        add(k,label,why)
      }
    }
    if (terms.has('export') && cues.some(w=>/^(micro|creator|package|tier|library|images)$/.test(w)))
      add('Marketing purpose','Feature showcase','Export or package wording')
    if (terms.has('how') && terms.has('works')) add('Marketing purpose','Product demo','How it works wording')
    if ((terms.has('case') && terms.has('study')) || (terms.has('before') && terms.has('after')))
      add('Marketing purpose','Case study','Case study or before and after comparison')
    if (terms.has('business') && terms.has('card')) add('Marketing purpose','Brand identity','Business card wording')
    const design = (label,why) => add('Design language',label,why)
    const tones = (f.dominantColors || []).filter(c=>/^#[\da-f]{6}$/i.test(c)).map(c=>{
      const [r,g,b] = c.slice(1).match(/../g).map(s=>parseInt(s,16))
      return {light:.299*r+.587*g+.114*b,range:Math.max(r,g,b)-Math.min(r,g,b)}
    })
    if (tones.length) {
      const l = tones[0].light
      design(l<90?'Dark palette':l>165?'Light palette':'Midtone palette','Leading sampled color')
      if (tones.some(x=>x.light<80) && tones.some(x=>x.light>185)) design('High contrast','Both dark and light tones')
      if (tones.some(x=>x.range>=108)) design('Bold color','Saturated accent in the palette')
      else if (tones.length>=3 && tones.every(x=>x.range<=48)) design('Muted tones','Low saturation throughout the palette')
    }
    if (terms.has('dashboard') || terms.has('mockup') || terms.has('interface')) design('Interface mockup','Screen or dashboard wording')
    if (cues.some(w=>/^(charts?|graphs?|diagrams?|infographic|metrics)$/.test(w))) design('Information design','Chart, metric or diagram wording')
    if (printed.length>=24) design('Text-led',printed.length+' distinct words read')
    const medium = names.find(w=>/^(watercolor|collage|illustration|vintage|retro|neon|monochrome|sketch|engraving|typography|editorial)$/.test(w))
    if (medium) design(present(medium),termsReason(medium))
  }
  return result
}
