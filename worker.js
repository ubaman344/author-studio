import {research} from './scripts/research.js'

const json=(body,status=200)=>Response.json(body,{status,headers:{
  'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'
}})

export default {
  async fetch(request,env){
    const url=new URL(request.url)
    if(url.pathname!=='/research')return json({error:'Not found'},404)
    if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||
       request.headers.get('Content-Type')!=='application/json'){
      return json({error:'Use the author profile to start research.'},403)
    }
    if(!env.GEMINI_API_KEY)return json({error:'Gemini is not configured on this deployment.'},503)
    const size=Number(request.headers.get('Content-Length'))
    if(!size||size>16000)return json({error:'Missing or oversized profile.'},413)
    let input
    try{
      input=await request.json()
      if(input.task==='discover' ? typeof input.brief!=='string'||!input.brief.trim()||input.brief.length>700 :
         !['research','draft'].includes(input.task)||typeof input.profile?.name!=='string')
        throw Error()
    }catch{return json({error:'Invalid profile or task.'},400)}
    try{
      const client=request.headers.get('CF-Connecting-IP')||'unknown'
      for(const key of ['visitor:'+client,'all-visitors']){
        const limiter=key==='all-visitors'?env.SITE_LIMIT:env.VISITOR_LIMIT
        if(!(await limiter.limit({key})).success)
          return json({error:'Demo limit reached. Try again in a minute.'},429)
      }
      const result=await research(input,fetch,env.GEMINI_API_KEY)
      return json(input.task==='discover'?result:{text:result.text})
    }catch(e){
      if(e.message?.startsWith('Gemini quota reached'))return json({error:'Free quota reached. Use the template or try later.'},429)
      return json({error:'Research unavailable. Check the public profile or use the template.'},502)
    }
  }
}
