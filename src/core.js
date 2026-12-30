export const markets = {France:'French', Germany:'German', Mexico:'Spanish'}
export const steps = ['Research','Qualified','Invited','Connected','Replied','Meeting','Onboarded','Do not contact']
export const channels = ['Collaboration','Literary agent','Publisher','Professional social','Referral']
export const key = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]/gu,'')
export function url(s){
  try { return new URL(s).protocol==='https:' } catch { return false }
}
export function parse(text){
  const countries=Object.keys(markets).filter(m=>new RegExp(m+'|'+(m==='Mexico'?'Mexican':markets[m]),'i').test(text))
  const genres=['romance','thriller','fantasy','mystery','horror','crime','drama','sci-fi','historical'].filter(g=>text.toLowerCase().includes(g))
  return {countries,genres,limit:Math.min(100,Number(text.match(/\b\d{1,3}\b/)?.[0])||100),active:/active|actively|recent/i.test(text),established:/established|readership|audience/i.test(text),audio:/audio|serial/i.test(text)}
}
export const fields=['name','market','language','genre','work','workURL','audience','proofURL','published','releaseURL','fit','hook','channel','route','alternate','alternateURL']
export function clean(row){
  const r=Object.fromEntries(fields.map(k=>[k,String(row[k]??'').trim().slice(0,1500)]))
  if(!key(r.name)||!Object.hasOwn(markets,r.market)) throw Error('Check author name and market.')
  r.language ||= markets[r.market]
  if(!Object.values(markets).includes(r.language)) throw Error('Choose French, German or Spanish.')
  for(const k of fields.filter(x=>x.endsWith('URL')||x==='route')) if(r[k]&&!url(r[k])) throw Error('Use HTTPS for '+k)
  if(!channels.includes(r.channel)) r.channel=''
  return r
}
export function signals(r,now=new Date()){
  const date=new Date(r.published)
  return {
    'Readership':r.audience&&url(r.proofURL)?30:0,
    'Recent release':date<=now&&now-date<=730*86400000&&url(r.releaseURL)?20:0,
    'Audio fit':r.work&&url(r.workURL)&&r.fit&&r.hook?30:0,
    'Contact':r.channel&&url(r.route)?20:0
  }
}
export const score=r=>Object.values(signals(r)).reduce((a,b)=>a+b,0)
export function matches(r,q){
  const s=signals(r)
  return (!q.countries.length||q.countries.includes(r.market))&&(!q.genres.length||q.genres.some(g=>r.genre.toLowerCase().includes(g)))&&(!q.active||s['Recent release'])&&(!q.established||s.Readership)&&(!q.audio||s['Audio fit'])&&r.stage!==7
}
export function recommend(r){
  return [[r.channel,r.route],[r.alternate,r.alternateURL]].filter(([c,u])=>channels.includes(c)&&url(u)).sort(([a],[b])=>channels.indexOf(a)-channels.indexOf(b))[0]
}
export function advance(r,n){
  if(r.stage===7||!Number.isInteger(n)||n<0||n>7) throw Error('Invalid transition or suppressed author.')
  if(n!==7&&n>0&&(!r.checked||!signals(r).Readership||!signals(r)['Audio fit']||!recommend(r))) throw Error('Check sources, work, audience, hook, audio fit and route first.')
  r.stage=n
  if(n>=6) r.due=''
}
export function draft(r){
  if(!r.checked||r.stage===7||!recommend(r)) return ''
  const t=r.work,h=r.hook,a=r.name
  return {
    French:'Bonjour,\n\nJe mène une étude indépendante sur les séries audio. À propos de « '+t+' » de '+a+' : '+h+'\n\nÀ qui puis-je proposer un bref échange sur une série audio originale avec '+a+' ?\n\nMerci,\n[Nom]',
    German:'Guten Tag,\n\nich recherchiere unabhängig zum Thema Hörserien. Zu „'+t+'“ von '+a+': '+h+'\n\nMit wem könnte ich über eine neue Hörserie mit '+a+' sprechen?\n\nViele Grüße\n[Name]',
    Spanish:'Hola,\n\nEstoy investigando de forma independiente las series de audio. Sobre «'+t+'», de '+a+': '+h+'\n\n¿Con quién podría conversar sobre una serie original con '+a+'?\n\nGracias,\n[Nombre]'
  }[r.language]
}
export const record=r=>({...clean(r),stage:0,checked:false,due:'',log:[],message:''})
export function merge(rows,incoming){
  const known=new Set(rows.map(r=>key(r.name)))
  const additions=[]
  for(const r of incoming) if(!known.has(key(r.name))){
    known.add(key(r.name)); additions.push(r)
  }
  rows.push(...additions)
  return additions.length
}

export async function discoverFree(brief,request=fetch){
  const q=parse(brief)
  const results=[]
  const national={France:'French',Germany:'German',Mexico:'Mexican'}
  for(const market of q.countries.length?q.countries:Object.keys(markets)){
    const category='incategory:Living_people incategory:21st-century_'+national[market]+'_novelists'
    const queries=q.genres.map(g=>g+' '+category)
    queries.push(category)
    for(const query of queries){
      if(query===category&&results.some(x=>x.market===market))break
      const params=new URLSearchParams({origin:'*',action:'query',format:'json',generator:'search',gsrsearch:query,gsrlimit:'20',prop:'extracts',exintro:'1',explaintext:'1',exchars:'480',exlimit:'20'})
      const res=await request('https://en.wikipedia.org/w/api.php?'+params,{signal:AbortSignal.timeout(18000)})
      if(!res.ok)throw Error('Wikipedia returned '+res.status+'. Try again later.')
      const data=await res.json()
      if(data.error)throw Error(data.error.info)
      for(const page of Object.values(data.query?.pages||{}).sort((a,b)=>a.index-b.index)){
        const name=page.title.replace(/ \([^)]*\)$/,'')
        if(results.some(x=>key(x.name)===key(name)))continue
        results.push({name,market,summary:page.extract||'',source:'https://en.wikipedia.org/?curid='+page.pageid,term:query===category?'General novelist search':query.split(' incategory')[0]})
      }
    }
  }
  return results.slice(0,q.limit)
}
