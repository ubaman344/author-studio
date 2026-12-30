import seed from './seed.js'
import {discoverFree,markets,steps,channels,fields,record,clean,merge,advance,key,parse,matches,signals,score,recommend,draft,url} from './core.js'

const $=id=>document.getElementById(id)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=(u,title)=>url(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+' ↗</a>':''
const options=(values,selected)=>values.map(v=>'<option '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join('')
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const storage='studio-v1'
const panel=$('panel')
const example='Find 100 established romance and thriller authors in France actively publishing stories suitable for serialized audio fiction'

let rows=seed.map(r=>({...record(r),log:[{date:'Sample',text:r.rep}]}))
let tab='Discover',brief='',market='',stage='',busy=false
const notify=t=>$('notice').textContent=t
try{const saved=localStorage.getItem(storage);if(saved) rows=JSON.parse(saved)}catch{notify('Storage unavailable. Export a backup before leaving.')}
function save(){
  try{localStorage.setItem(storage,JSON.stringify(rows))}catch{notify('Could not save locally. Export a backup.')}
  render()
}
function open(title,body){
  panel.innerHTML='<div class="row spread"><h2>'+esc(title)+'</h2><button id="close">Close</button></div>'+body+'<p role="alert" id="error"></p>'
  $('close').onclick=()=>panel.close()
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
}
function guard(fn){
  return async event=>{
    event.preventDefault()
    try{await fn(event)}catch(e){$('error').textContent=e.message;$('error').scrollIntoView()}
  }
}
function log(r,text){r.log.unshift({date:today(),text})}
function switchTab(t){
  tab=t;market=stage='';notify('');render()
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab))
function render(){
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab))
  const discovery=tab==='Discover'
  $('top').innerHTML=discovery?'<div class="hero"><div class="wave">'+Array.from({length:42},(_,i)=>'<b style="height:'+Math.round(8+Math.abs(Math.cos(i*.56)*Math.sin(i*.21))*82)+'px"></b>').join('')+'</div><h1>Discover authors</h1><p>Find the next voice for an original audio series.</p><form id="search" class="search"><input id="brief" maxlength="700" aria-label="Author brief" placeholder="Try a market, genre and readership requirement…" value="'+esc(brief)+'"><button>Filter saved</button><button type="button" class="primary" id="live" '+(busy?'disabled':'')+'>'+(busy?'Searching…':'Free Wikipedia search')+'</button></form><div class="row"><button id="example">Try France brief</button><button id="clear">Clear</button><small>Keywords filter saved profiles. Wikipedia searches markets and genre keywords.</small></div></div>':'<h1 class="title">'+tab+'</h1>'
  const due=r=>r.stage<6&&r.due&&r.due<=today()
  const metrics=[['Authors',rows.length],['Sources checked',rows.filter(r=>r.checked).length],['Due today or overdue',rows.filter(due).length],['Onboarded',rows.filter(r=>r.stage===6).length]]
  const q=parse(discovery?brief:'')
  const visible=rows.filter(r=>(!discovery||matches(r,q))&&(tab!=='Follow-ups'||r.due&&r.stage<6)&&(!market||r.market===market)&&(!stage||steps[r.stage]===stage))
  visible.sort((a,b)=>tab==='Follow-ups'?a.due.localeCompare(b.due):score(b)-score(a))
  const list=visible.slice(0,discovery?q.limit:Infinity)
  $('body').innerHTML='<div class="metrics">'+metrics.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+
    '<div class="row spread"><h2>'+(discovery?'Shortlist':tab==='Pipeline'?'All relationships':'Scheduled actions')+' · '+list.length+'</h2><div class="row"><select aria-label="Market" id="market"><option value="">All markets</option>'+options(Object.keys(markets),market)+'</select>'+
    (!discovery?'<select aria-label="Stage" id="stage"><option value="">All stages</option>'+options(steps,stage)+'</select>':'')+
    '<button id="new">+ Add author</button></div></div>'+
    (discovery&&brief?'<p class="dim">Saved filters · '+esc([...q.countries,...q.genres,q.active?'Release within 730 days':'',q.audio?'Audio rationale':'',q.established?'Audience evidence':'','Up to '+q.limit].filter(Boolean).join(' / '))+'</p>':'')+
    (list.length?'<div class="table"><table><thead><tr><th>Author / Work</th><th>Market</th><th>Genre</th><th>Fit evidence</th><th>Best route</th><th>Stage</th><th>Next action</th><th></th></tr></thead><tbody>'+list.map(r=>'<tr><td><div class="person"><b>'+esc(r.name.split(/\s+/).slice(0,2).map(w=>w[0]).join(''))+'</b><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.work||'Work unknown')+'</small></div></div></td><td>'+r.market+'</td><td>'+esc(r.genre)+'</td><td>'+score(r)+'<meter max="100" value="'+score(r)+'"></meter><small>'+(r.checked?'Reviewed':'Unverified')+'</small></td><td>'+esc(recommend(r)?.[0]||'Research')+'</td><td><span class="pill '+(r.stage===6?'good':'')+'">'+steps[r.stage]+'</span></td><td>'+esc(r.due||'—')+'</td><td><button data-id="'+rows.indexOf(r)+'">Open</button></td></tr>').join('')+'</tbody></table></div>':'<section class="empty">'+(discovery?'No saved matches. Research new candidates or relax the filters.':tab==='Follow-ups'?'No scheduled actions. Set a date inside an author profile.':'No matching relationships.')+'</section>')
  $('market').onchange=e=>{market=e.target.value;render()}
  if($('stage'))$('stage').onchange=e=>{stage=e.target.value;render()}
  $('new').onclick=()=>edit()
  document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>detail(rows[b.dataset.id]))
  if(discovery){
    $('brief').oninput=e=>brief=e.target.value
    $('search').onsubmit=e=>{e.preventDefault();market='';render()}
    $('example').onclick=()=>{brief=example;market='';render()}
    $('clear').onclick=()=>{brief=market='';render()}
    $('live').onclick=research
  }
}
async function research(){
  if(!brief.trim())return notify('Enter a brief or try the France example.')
  busy=true;notify('Searching Wikipedia for living novelists…');render()
  try{
    const found=await discoverFree(brief)
    notify('')
    open('Wikipedia candidates · '+found.length,
      '<p>Search terms suggest possible matches. Confirm genre, market, readership and current activity before outreach.</p>'+
      '<small>Excerpts from Wikipedia contributors · '+link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'</small>'+
      (found.length?found.map((x,i)=>'<section><strong>'+esc(x.name)+'</strong><small>'+x.market+' · '+esc(x.term)+'</small><p>'+esc(x.summary)+'</p><div class="row spread">'+link(x.source,'Wikipedia article')+(rows.some(r=>key(r.name)===key(x.name))?'Already saved':'<button data-add="'+i+'">Add to pipeline</button>')+'</div></section>').join(''):'<p>No results. Try a broader search.</p>'))
    panel.querySelectorAll('[data-add]').forEach(button=>button.onclick=()=>{
      const x=found[button.dataset.add]
      const r=record(x)
      log(r,'Wikipedia lead · '+x.source+' · '+x.term+' · Check genre and identity')
      merge(rows,[r]);save();button.replaceWith('Saved to Pipeline')
    })
  }catch(e){notify('Free search unavailable. '+e.message)}
  finally{busy=false;render()}
}
const labels=['Author name','Market','Correspondence language','Genre (English)','Featured work','Work URL','Readership evidence','Evidence URL','Latest publication','Release URL','Why it suits episodic audio','Work observation in chosen language','Primary channel','Business contact URL','Other channel','Other contact URL']
function edit(r){
  open(r?'Edit research':'Add author','<form id="editor"><div class="grid">'+fields.map((k,i)=>{
    const values=({market:Object.keys(markets),language:Object.values(markets),channel:['',...channels],alternate:['',...channels]})[k]
    return '<label>'+labels[i]+(values?'<select name="'+k+'">'+options(values,r?.[k])+'</select>':'<input name="'+k+'" '+(k==='name'?'required':'')+' type="'+(k==='published'?'date':k.endsWith('URL')||k==='route'?'url':'text')+'" value="'+esc(r?.[k])+'">')+'</label>'
  }).join('')+'</div><p class="dim">Saving resets source review and clears any saved draft.</p><button class="primary">Save research</button></form>')
  const form=$('editor')
  form.elements.market.onchange=e=>form.elements.language.value=markets[e.target.value]
  form.onsubmit=guard(()=>{
    const data=clean(Object.fromEntries(new FormData(form)))
    if(rows.some(x=>x!==r&&key(x.name)===key(data.name)))throw Error('This name already exists.')
    if(r)Object.assign(r,data,{checked:false,message:''})
    else{r=record(data);rows.push(r)}
    log(r,'Research saved');save();detail(r)
  })
}
function detail(r){
  const best=recommend(r),blocked=r.stage===7
  open(r.name,'<p>'+r.market+' · '+r.language+' · '+esc(r.genre)+' · '+steps[r.stage]+'</p><button id="edit">Edit research</button>'+
    (blocked?'':'<section><strong>Gemini · Free Tier</strong><p class="dim">Uses public profile details and available Wikipedia text. Verify all suggestions. No automatic sending.</p><div class="row"><button id="aiResearch">Research with Gemini</button>'+(draft(r)?'<button id="aiDraft">Draft with Gemini</button>':'<small>Verify sources to unlock outreach.</small>')+'</div><p id="aiOutput" role="status"></p></section>')+
    '<section><strong>Fit evidence · '+score(r)+'/100</strong><p class="dim">'+Object.entries(signals(r)).map(([k,v])=>k+' +'+v).join(' / ')+'</p><h3>'+esc(r.work||'No work')+'</h3>'+link(r.workURL,'Book details')+' '+link(r.releaseURL,r.published||'Release')+'<p>'+esc(r.audience||'No readership evidence')+'</p>'+link(r.proofURL,'Check evidence')+'<p>'+esc(r.fit)+'</p><p>'+esc(r.hook)+'</p><h3>Recommended route</h3>'+
    (blocked?'Suppressed':best?link(best[1],best[0]):'No business route yet')+
    '<small>Preference order · '+channels.join(' → ')+'</small>'+
    (!blocked&&r.alternateURL?'<p>'+link(r.route,r.channel)+' '+link(r.alternateURL,r.alternate)+'</p>':'')+
    (blocked?'':r.checked?'<span class="pill good">Sources checked</span>':'<p>Review identity, readership, work, language and professional contact before confirming.</p><button id="check">I checked the sources</button>')+'</section>'+
    (draft(r)?'<h3>Introduction · '+r.language+'</h3><textarea id="message" aria-label="Introduction">'+esc(r.message||draft(r))+'</textarea><p class="dim">Replace the signature. Send manually and log the outcome.</p><button id="copy">Copy draft</button>':'')+
    (!blocked?'<form id="track"><h3>Relationship</h3><div class="grid"><label>Stage<select id="step">'+options(steps,steps[r.stage])+'</select></label><label>Next follow-up<input type="date" id="due" value="'+esc(r.due)+'"></label></div><label>Interaction or next action<textarea id="note"></textarea></label><button class="primary">Save activity</button></form>':'')+
    '<h3>Activity history</h3>'+r.log.map(e=>'<section><small>'+esc(e.date)+'</small><p>'+esc(e.text)+link(e.text.match(/https:\/\/en\.wikipedia\.org\/\?curid=\d+/)?.[0],'Open biography')+'</p></section>').join(''))
  geminiControls(r)
  $('edit').onclick=()=>edit(r)
  if($('check'))$('check').onclick=guard(()=>{
    advance({...r,checked:true},1);r.checked=true
    if(!r.stage)r.stage=1
    log(r,'Sources checked');save();detail(r)
  })
  if($('message')){
    $('message').oninput=e=>{r.message=e.target.value;save()}
    $('copy').onclick=guard(async()=>{await navigator.clipboard.writeText($('message').value);$('copy').textContent='Copied'})
  }
  if($('track'))$('track').onsubmit=guard(()=>{
    const n=$('step').selectedIndex
    if(n===7&&!confirm('Permanently suppress outreach for this profile?'))return
    advance(r,n)
    r.due=n>=6?'':$('due').value
    if(n===7)r.message=''
    log(r,[steps[n],$('note').value,r.due?'Follow up '+r.due:''].filter(Boolean).join(' · '))
    save();detail(r)
  })
}
$('backup').onclick=()=>{
  open('Workspace','<p>Local browser storage only. Keep backups private. Imports add new names and skip existing ones.</p><button id="export">Export backup</button><label>Import JSON<input type="file" id="file" accept=".json"></label><p>Three sample profiles are included. All require review. One includes a dated release.</p><button id="remove">Remove untouched samples</button>')
  $('export').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}))
    a.download='authors.local.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  $('file').onchange=guard(async e=>{
    const data=JSON.parse(await e.target.files[0].text())
    const incoming=data.map(x=>{
      const r=record(x)
      if(Number.isInteger(x.stage)&&steps[x.stage])r.stage=x.stage
      r.checked=x.checked===true&&!!signals(r).Readership&&!!signals(r)['Audio fit']&&!!recommend(r)
      if(r.stage<6&&/^\d{4}-\d\d-\d\d$/.test(x.due))r.due=x.due
      if(r.stage!==7)r.message=String(x.message||'')
      if(Array.isArray(x.log))r.log=x.log.map(a=>({date:String(a.date),text:String(a.text)}))
      return r
    })
    for(const x of incoming.filter(x=>x.stage===7)){
      const old=rows.find(r=>key(r.name)===key(x.name))
      if(old)Object.assign(old,{stage:7,due:'',message:''})
    }
    const count=merge(rows,incoming)
    panel.close();switchTab('Pipeline');save();notify(count+' profiles imported. Suppression takes precedence for duplicate names.')
  })
  $('remove').onclick=()=>{rows=rows.filter(r=>r.log.length!==1||r.log[0].date!=='Sample'||r.stage!==0);panel.close();save()}
}
render()



function geminiControls(r){
  if(!$('aiResearch'))return
  const output=$('aiOutput')
  async function run(task){
    if(location.protocol==='file:'||location.hostname.endsWith('.github.io')){
      output.textContent='Use the Cloudflare Worker link or the local Node server for Gemini.'
      return
    }
    if(!confirm('Send public profile facts and, for research, the linked Wikipedia biography to Google? Free-tier inputs may be used to improve Google products.'))return
    const page=r.log.map(e=>e.text.match(/en\.wikipedia\.org\/\?curid=(\d+)/)?.[1]).find(Boolean)
    const buttons=[$('aiResearch'),$('aiDraft')].filter(Boolean)
    buttons.forEach(b=>b.disabled=true)
    output.textContent='Waiting for Gemini…'
    try{
      const res=await fetch('/research',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task,profile:clean(r),page})})
      const result=await res.json()
      if(!res.ok)throw Error(result.error)
      if(!output.isConnected||r.stage===7)return
      output.textContent=result.text
      const use=document.createElement('button')
      use.textContent=task==='draft'?'Use this introduction':'Save memo to history'
      use.onclick=()=>{
        if(task==='draft'){r.message=result.text;$('message').value=result.text}
        else log(r,'Gemini memo · unverified\n'+result.text)
        save();use.remove()
        if(task==='research')detail(r)
      }
      output.after(use)
      use.className='aiUse'
    }catch(e){output.textContent=e.message}
    finally{buttons.forEach(b=>b.disabled=false)}
  }
  for(const [id,task] of [['aiResearch','research'],['aiDraft','draft']]){
    if($(id))$(id).onclick=()=>{panel.querySelector('.aiUse')?.remove();run(task)}
  }
}
