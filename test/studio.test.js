import test from 'node:test'
import assert from 'node:assert/strict'
import seed from '../src/seed.js'
import {research} from '../scripts/research.js'
import {record,advance,merge,parse,matches,score,recommend,draft,signals} from '../src/core.js'

test('brief filters market, either genre, evidence, release date and audio',()=>{
  const q=parse('Find 100 established romance and thriller authors in France actively publishing for audio')
  const r=record(seed[0])
  r.published=new Date().toISOString().slice(0,10)
  assert.equal(q.limit,100)
  assert.ok(matches(r,q))
  for(const bad of [{market:'Germany'},{genre:'Crime'},{published:'2000-01-01'},{proofURL:''},{hook:''}])assert.ok(!matches({...r,...bad},q))
})
test('future release earns no points',()=>{
  assert.equal(signals(record(seed[0]),new Date('2025-01-01'))['Recent release'],0)
})
test('coverage scoring prioritizes a profile with a contact',()=>{
  const r=record(seed[1])
  assert.equal(score(r)-score({...r,route:''}),20)
})
test('collaboration route outranks publisher',()=>{
  assert.equal(recommend({...record(seed[0]),alternate:'Collaboration',alternateURL:'https://example.org'})[0],'Collaboration')
})
test('source review required before contact',()=>{
  const r=record(seed[0])
  assert.throws(()=>advance(r,2))
  assert.equal(draft(r),'')
  assert.throws(()=>advance({...r,checked:true,proofURL:''},1))
})
test('three languages and a work-specific hook',()=>{
  seed.forEach((x,i)=>{
    const s=draft({...record(x),checked:true})
    assert.ok(s.startsWith(['Bonjour','Guten Tag','Hola'][i])&&s.includes(x.hook)&&s.includes(x.work))
  })
})
test('meeting to onboarding clears next action',()=>{
  const r={...record(seed[0]),checked:true,due:'2027-01-01'}
  for(let i=1;i<=6;i++)advance(r,i)
  assert.equal(r.due,'')
})
test('suppression survives rediscovery',()=>{
  const r=record(seed[0])
  advance(r,7)
  assert.equal(merge([r],[{...r,name:'Guillaume Músso'}]),0)
  assert.throws(()=>advance(r,2))
  assert.equal(draft(r),'')
})
test('reject executable URLs',()=>assert.throws(()=>record({...seed[0],route:'javascript:alert(1)'})))
test('Gemini receives biography but no CRM notes',async()=>{
  const profile={...seed[0],log:['secret note']}
  const result=await research({task:'research',profile,page:'123'},async(url,opts)=>{
    if(url.includes('wikipedia.org'))return Response.json({query:{pages:{123:{extract:'Example biography'}}}})
    const body=JSON.parse(opts.body)
    assert.equal(body.store,false)
    assert.match(body.input,/Example biography/)
    assert.doesNotMatch(body.input,/secret note/)
    return Response.json({steps:[{type:'model_output',content:[{text:'memo'}]}]})
  },'dummy')
  assert.equal(result.text,'memo')
})
test('Gemini uses the selected language for drafts',async()=>{
  for(const profile of seed.map(record)){
    await research({task:'draft',profile},async(_,opts)=>{
      assert.ok(JSON.parse(opts.body).input.includes('introduction in '+profile.language))
      return Response.json({output_text:'draft'})
    },'dummy')
  }
})
test('quota ends requests with no retries',async()=>{
  let count=0
  await assert.rejects(research({task:'draft',profile:seed[0]},async()=>{count++;return new Response(null,{status:429})},'dummy'),/quota/)
  assert.equal(count,1)
})
test('no key means no request',async()=>{
  await assert.rejects(research({task:'research',profile:seed[0]},fetch,''),/GEMINI_API_KEY/)
})
