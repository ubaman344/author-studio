import {mkdirSync,copyFileSync,readdirSync} from 'node:fs'
const files=['index.html','src/core.js','src/app.js','src/style.css','src/discover.js']
mkdirSync('dist/src',{recursive:true})
for(const file of files)copyFileSync(file,'dist/'+file)
for(const path of readdirSync('dist',{recursive:true})){
  if(path!=='src'&&!files.includes(path.replaceAll('\\','/')))throw Error('Unexpected public file: '+path)
}
