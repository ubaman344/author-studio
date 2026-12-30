const radio = `<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
  <path d="M11 23L48 7"/><rect x="7" y="23" width="50" height="33" rx="7"/>
  <circle cx="23" cy="40" r="8"/><path d="M38 35h11M38 41h11M38 47h6"/>
</svg>`

export function publicLinks(r){
  const links=(r.profiles||[]).filter(p=>p&&typeof p.href==='string'&&/^https?:\/\//i.test(p.href))
  if(!links.length)return ''
  return '<div class="links">'+links.map(p=>'<a href="'+escapeText(p.href)+'" rel="noopener noreferrer" target="_blank">'+escapeText(p.label)+' ↗</a>').join('')+'</div>'
}
const escapeText=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const stepsList=[
  ['Find authors','Describe the market, genre and readership.'],
  ['Verify profiles','Check their books and public channels.'],
  ['Build your list','Save the authors you want to contact.'],
  ['Reach out','Review a draft and plan your follow-up.']
]

export function discoveryView({root,rows,key,save,detail,notify}){
  let brief='',results=null,controller=null,warning=''
  const byName=r=>rows.find(x=>key(x.name)===key(r.name))
  const waveform=Array.from({length:82},(_,i)=>'<span style="height:'+Math.round(4+Math.abs(Math.sin(i*.213)*Math.cos(i*.77))*62)+'px"></span>').join('')
  function form(){
    return `<form class="finder" id="search">
      <input type="search" autocomplete="off" id="brief" required maxlength="700" aria-label="Describe the authors" value="${escapeText(brief)}" placeholder="Find 10 romance authors from France">
      <button class="primary"><svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg> Search</button>
    </form>`
  }
  function screen(){
    if(controller){
      root.innerHTML=`<div class="tuning" role="status"><div class="pulse">${radio}</div><h2>Finding authors…</h2><p>${escapeText(brief)}</p><small>Matching your brief and looking up public profiles</small><button id="cancel">Cancel search</button></div>`
      root.querySelector('#cancel').onclick=()=>{controller.abort();controller=null;screen()}
      return
    }
    if(results===null){
      root.innerHTML=`<div class="landing">
        <div class="intro"><div class="signal" aria-hidden="true">${waveform}</div>
          <h1>Who do you want<br>to <em>connect with?</em></h1>
          ${form()}<p class="caption">France, Germany or Mexico · Up to 25 authors per search</p>
          <p class="warn" role="alert">${escapeText(warning)}</p>
        </div>
        <aside><h2>How it works</h2><ol>${stepsList.map(([title,copy])=>'<li><strong>'+title+'</strong><p>'+copy+'</p></li>').join('')}</ol></aside>
      </div>`
    }else{
      const authors=results.authors.filter(r=>byName(r)?.stage!==7)
      root.innerHTML=`<div class="results"><button class="back" id="reset">← New search</button>${form()}
        <div class="row spread"><h1>${authors.length} ${authors.length===1?'author':'authors'} found</h1><small>Up to ${results.limit} requested</small></div>
        <p class="dim">Gemini suggestions with matching public records. Confirm the identity, book and genre before outreach.</p>
        <div class="cards">${authors.map((r,i)=>{
          const saved=byName(r)
          const contact=r.profiles.some(p=>!['Open Library','Wikidata'].includes(p.label))
          return `<article><div class="row spread"><small>${escapeText(r.market)} · ${escapeText(r.genre)}</small><span class="number">${String(i+1).padStart(2,'0')}</span></div>
          <h2>${escapeText(r.name)}</h2><p class="book">${escapeText(r.work||'Work to verify')}</p>
          <p>${escapeText(r.fit)}</p>
          <details><summary>Verify profile</summary>
          <p>Confirm the author and title using these records. A social account may be for readers only.</p>
          <a target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent(r.name+' '+r.work+' '+({France:'éditeur contact auteur',Germany:'Verlag Autor Kontakt',Mexico:'editorial contacto autor'})[r.market])}">Look up publisher contact ↗</a>
          </details>
          <div class="cardFoot"><small>${contact?'Public channels':'Directory records only · Contact unknown'}</small>${publicLinks(r)}
          <button class="${saved?'':'primary'}" data-save="${i}">${saved?'Open saved profile':'＋ Add to pipeline'}</button></div></article>`
        }).join('')}</div>
        ${authors.length?'':'<section class="empty">No matching public records. Try another genre or a broader brief.</section>'}</div>`
      root.querySelector('#reset').onclick=()=>{results=null;brief='';screen()}
      root.querySelectorAll('[data-save]').forEach(button=>button.onclick=()=>{
        const r=authors[button.dataset.save],existing=byName(r)
        if(existing)return detail(existing)
        r.log.push({date:new Date().toLocaleDateString(),text:'Added from discovery. Check public records before contacting.'})
        rows.push(r);save();notify(r.name+' saved to Pipeline.')
      })
    }
    const input=root.querySelector('#brief')
    input.oninput=()=>brief=input.value
    root.querySelector('#search').onsubmit=async event=>{
      event.preventDefault()
      brief=input.value.trim()
      if(!brief)return input.focus()
      warning='';notify('');results=null
      const active=new AbortController()
      controller=active;screen()
      const timer=setTimeout(()=>active.abort(),90000)
      try{
        if(location.protocol==='file:'||location.hostname.endsWith('.github.io'))throw Error('Open the Cloudflare site or local Node server to run search.')
        const res=await fetch('/research',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:'discover',brief}),signal:active.signal})
        const data=await res.json()
        if(!res.ok||!Array.isArray(data.authors))throw Error(data.error||'Search unavailable. Please retry.')
        if(active===controller)results=data
      }catch(e){if(active===controller)warning=active.signal.aborted?'Search timed out. Try a shorter brief.':e.message}
      finally{clearTimeout(timer);if(active===controller){controller=null;screen();window.scrollTo(0,0)}}
    }
  }
  return {screen,leave(){controller?.abort();controller=null}}
}
