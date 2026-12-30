import {readFileSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const code=read('src/core.js').replaceAll('export ','')+'\n'+
  read('src/seed.js').replace('const seed=','const examples=').replace('export default seed.map','const seed=examples.map')+'\n'+
  read('src/app.js').replace(/^import .*$/gm,'')
new Function(code)
writeFileSync('preview.html',read('index.html')
  .replace('<link rel="stylesheet" href="./src/style.css">',()=>'<style>'+read('src/style.css')+'</style>')
  .replace('<script type="module" src="./src/app.js"></script>',()=>'<script>(()=>{'+code+'})()</script>'))
