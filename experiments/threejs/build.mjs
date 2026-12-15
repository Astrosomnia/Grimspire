import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const js=await build({entryPoints:['app.mjs'],bundle:true,write:false,minify:true,format:'iife',target:'es2020',legalComments:'none'})
const license=await readFile('node_modules/three/LICENSE','utf8')
let doc=await readFile('shell.html','utf8')
for(const [key,path] of Object.entries({logo:'branding/grimspire-logo-v4.png',moon:'bg/moon.webp',clouds:'bg/clouds.webp',far:'bg/far.webp'})){
  const data=await readFile('../../assets/'+path)
  doc=doc.replace('@'+key+'@','data:image/'+path.split('.').pop()+';base64,'+data.toString('base64'))
}
doc=doc.replace('/*@app@*/',()=> '/*! Three.js\n'+license+'*/\n'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
await mkdir('dist',{recursive:true})
await writeFile('dist/Grimspire-Wards.html',doc)
console.log('Built dist/Grimspire-Wards.html')

