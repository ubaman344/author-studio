import {execFileSync} from 'node:child_process'
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim()
if(git('rev-parse','--show-prefix'))throw Error('Run from the repository root.')
const forbidden=/(^|\/)(\.env[^/]*|\.dev\.vars[^/]*|\.wrangler|node_modules|dist|[^/]*\.(?:key|pem|local\.json))($|\/)/i
const tracked=git('ls-files','-z').split('\0').filter(p=>forbidden.test(p))
if(tracked.length)throw Error('Stop before committing. Private or generated paths are tracked: '+tracked.slice(0,5).join(', '))
for(const p of ['.env','.env.local','.dev.vars','.wrangler/cache','node_modules/example.js','dist/index.html']){
  git('check-ignore','--no-index',p)
}
console.log('Local settings and generated directories are ignored and untracked.')
