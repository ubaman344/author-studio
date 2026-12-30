import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {research} from './scripts/research.js'

try { process.loadEnvFile('.env') } catch(e){ if(e.code!=='ENOENT')throw e }
const host='127.0.0.1:49371'
const paths=['/index.html','/src/core.js','/src/app.js','/src/discover.js','/src/style.css']
createServer(async(req,res)=>{
  const send=(code,data,type='application/json')=>{
    res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(type==='application/json'?JSON.stringify(data):data)
  }
  try{
    if(req.headers.host!==host) return send(403,{error:'Invalid host'})
    const path=req.url==='/'?'/index.html':req.url
    if(req.method==='GET'&&paths.includes(path)){
      return send(200,await readFile('.'+path),path.endsWith('js')?'text/javascript':path.endsWith('css')?'text/css':'text/html')
    }
    if(path!=='/research'||req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json') return send(404,{error:'Unavailable'})
    if(!process.env.GEMINI_API_KEY) return send(400,{error:'Set GEMINI_API_KEY in .env and restart Node.'})
    req.setEncoding('utf8')
    let body=''
    for await(const part of req){body+=part;if(body.length>16000) return send(413,{error:'Brief too long'})}
    const data=await research(JSON.parse(body))
    send(200,data)
  }catch(e){send(502,{error:e.message})}
}).listen(49371,'127.0.0.1',()=>console.log('http://'+host,process.env.GEMINI_API_KEY?'Gemini key loaded':'Manual mode (no Gemini key)'))

