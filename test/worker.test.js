import {test} from 'node:test'
import assert from 'node:assert/strict'
import worker from '../worker.js'
import seed from '../src/seed.js'
const origin='https://example.workers.dev'
function makeRequest(site=origin){
  const body=JSON.stringify({task:'draft',profile:seed[0]})
  return new Request(origin+'/research',{method:'POST',body,headers:{
    Origin:site,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))
  }})
}
const allow={limit:async()=>({success:true})}
const env={GEMINI_API_KEY:'sample-secret',VISITOR_LIMIT:allow,SITE_LIMIT:allow}
test('reject cross-origin and missing secrets',async()=>{
  assert.equal((await worker.fetch(makeRequest('https://example.org'),env)).status,403)
  assert.equal((await worker.fetch(makeRequest(),{})).status,503)
})
test('either limiter can block generation',async()=>{
  for(const name of ['VISITOR_LIMIT','SITE_LIMIT']){
    const response=await worker.fetch(makeRequest(),{...env,[name]:{limit:async()=>({success:false})}})
    assert.equal(response.status,429)
  }
})
test('only generated text reaches the browser',async t=>{
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(options.headers['x-goog-api-key'],env.GEMINI_API_KEY)
    return Response.json({output_text:'Bonjour',other:env.GEMINI_API_KEY})
  })
  const response=await worker.fetch(makeRequest(),env)
  assert.deepEqual(await response.json(),{text:'Bonjour'})
  assert.equal(response.headers.get('Cache-Control'),'no-store')
})
