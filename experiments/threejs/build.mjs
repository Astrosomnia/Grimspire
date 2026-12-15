import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
async function pack(entry,shell,name){
const js=await build({entryPoints:[entry],bundle:true,write:false,minify:true,format:'iife',target:'es2020',legalComments:'none'})
const notice=path=>readFile('node_modules/'+path,'utf8')
const license=[await notice('three/LICENSE'),await notice('polygon-clipping/LICENSE.md'),
  (await notice('splaytree/Readme.md')).split('## License').pop(),await notice('robust-predicates/LICENSE')].join('\n')
let doc=await readFile(shell,'utf8')
for(const [key,path] of Object.entries({logo:'branding/grimspire-logo-v4.png',moon:'bg/moon.webp',clouds:'bg/clouds.webp',far:'bg/far.webp'})){
  const data=await readFile('../../assets/'+path)
  doc=doc.replace('@'+key+'@','data:image/'+path.split('.').pop()+';base64,'+data.toString('base64'))
}
doc=doc.replace('/*@app@*/',()=> '/*! Three.js, polygon-clipping, splaytree and robust-predicates\n'+license+'*/\n'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
await mkdir('dist',{recursive:true})
await writeFile('dist/'+name+'.html',doc)
console.log('Built dist/'+name+'.html')
}
await pack('app.mjs','shell.html','Grimspire-Traverse')
await pack('match.mjs','match.html','Grimspire-Duel')
