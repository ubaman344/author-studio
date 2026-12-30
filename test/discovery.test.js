import {test} from 'node:test'
import assert from 'node:assert/strict'
import {requested} from '../scripts/discovery.js'
import worker from '../worker.js'

test('understands quantity and caps model requests',()=>{
  assert.equal(requested('ten romantic authors from France'),10)
  assert.equal(requested('three authors'),3)
  assert.equal(requested('20 authors'),12)
})
test('a single Gemini call proposes names and only directory links survive',async t=>{
  const origin='https://demo.workers.dev'
  const brief='ten romantic authors from France'
  const body=JSON.stringify({task:'discover',brief})
  const req=new Request(origin+'/research',{method:'POST',body,headers:{
    'Content-Type':'application/json','Origin':origin,'Content-Length':String(Buffer.byteLength(body))
  }})
  const limiter={limit:async()=>({success:true})}
  const mock={name:'Example Writer',market:'France',work:'Test Book',route:'https://made-up.invalid'}
  let calls=0
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    if(url.includes('googleapis.com')){
      calls++
      assert.ok(JSON.parse(options.body).input.includes(brief))
      return Response.json({output_text:JSON.stringify([mock,mock,{...mock,name:'Missing Person'}])})
    }
    if(url.includes('openlibrary.org'))return Response.json({docs:[{name:mock.name,key:'OL123A',top_work:mock.work}]})
    const claim=value=>[{mainsnak:{datavalue:{value}}}]
    return Response.json({entities:{Q123:{id:'Q123',labels:{fr:{value:mock.name}},claims:{P31:claim({id:'Q5'}),P856:claim('https://example.org/'),P2003:claim('example')}}}})
  })
  const response=await worker.fetch(req,{GEMINI_API_KEY:'fake',VISITOR_LIMIT:limiter,SITE_LIMIT:limiter})
  const result=await response.json()
  assert.equal(calls,1)
  assert.equal(result.authors.length,1)
  const [r]=result.authors
  assert.equal(r.route,'')
  assert.equal(r.checked,false)
  assert.ok(r.profiles.some(p=>p.href==='https://example.org/'))
  assert.ok(r.profiles.some(p=>p.label==='Instagram'))
})
