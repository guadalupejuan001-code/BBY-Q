// Node 24 --expose-internals. Análisis de código sin ejecutar los módulos de la instantánea.
import fs from 'node:fs'
import {resolve,relative,dirname,extname,join} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
const acorn=createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn')
const root=resolve(process.argv[2]), m={}, cuerpos=new Map(), fuentes=[]
const sha=b=>createHash('sha256').update(b).digest('hex')
function recorrer(dir){
 for(const d of fs.readdirSync(dir,{withFileTypes:true})){
  const f=join(dir,d.name),p=relative(root,f)
  if(d.isDirectory())recorrer(f)
  if(!d.isFile())continue
  const data=fs.readFileSync(f),src=data.toString(),ext=extname(f),app=p.startsWith('codigo37/app/')
  const e=m[p]={bytes:data.length,sha256:sha(data),lineas:src.split('\n').length,app}
  if(ext==='.json'){try{const obj=JSON.parse(src);e.campos=Object.keys(obj??{}).length}catch{e.json_invalido=true}}
  if(['.py','.hpp','.cpp','.c','.sh','.java','.html','.xi'].includes(ext)){
   e.marcas={declaraciones:src.match(/^(?:\s*)(?:def|class|function|export|int|static|inline|namespace|struct)\b/gm)?.length||0,archivos:(src.match(/(?:open\(|read_|write_|fopen\()/g)||[]).length}
   if(app)fuentes.push(src)
  }
  if(!['.js','.mjs','.cjs'].includes(ext))continue
  if(app)fuentes.push(src)
  Object.assign(e,{importa:[],exporta:[],funciones:0,regex:0,literales:0,lectura:0,escritura:0,noResuelto:0})
  function visitar(n){
   if(!n||typeof n!=='object')return
   if(Array.isArray(n)){for(const item of n)visitar(item);return}
   if(n.type==='ImportExpression'||n.type==='ImportDeclaration'||n.type==='ExportAllDeclaration'||n.source&&n.type==='ExportNamedDeclaration'){
    let k=n.source?.value
    if(!k)e.noResuelto++
    else if(k.startsWith('.'))e.importa.push(relative(root,resolve(dirname(f),k)))
   }
   if(n.type==='ExportNamedDeclaration')e.exporta.push(...[n.declaration?.id?.name,...(n.declaration?.declarations??[]).map(x=>x.id?.name),...n.specifiers.map(x=>x.exported.name)].filter(Boolean))
   if(n.type==='Literal'&&n.regex)e.regex++
   if(n.type==='ReturnStatement'&&typeof n.argument?.value==='string')e.literales++
   if(n.type==='CallExpression'||n.type==='NewExpression'){
     let c=n.callee?.property?.name??n.callee?.name
     if(c==='RegExp')e.regex++
     if(/^(writeFile|rename|appendFile|save|guardar|escribir|publicar)/.test(c))e.escritura++
     if(/^(readFile|cargar|leer|load)/.test(c))e.lectura++
   }
   if(['FunctionDeclaration','ArrowFunctionExpression','FunctionExpression'].includes(n.type)){
     e.funciones++
     if(app&&n.body.end-n.body.start>=160){
      let b=sha(src.slice(n.body.start,n.body.end)),lista=cuerpos.get(b)??[]
      lista.push([p,n.loc.start.line,n.id?.name||'']);cuerpos.set(b,lista)
     }
   }
   for(const [k,v]of Object.entries(n))if(k!=='loc'&&v&&typeof v==='object')visitar(v)
  }
  try{visitar(acorn.parse(src,{sourceType:ext==='.cjs'?'script':'module',ecmaVersion:'latest',allowHashBang:true,locations:true}))}catch(error){e.error=error.message}
 }
}
recorrer(root)
const vistos=new Set(),ausentes=new Set()
function seguir(k){if(vistos.has(k))return;if(!m[k]){ausentes.add(k);return}vistos.add(k);for(let f of m[k].importa??[])seguir(f)}
seguir('codigo37/app/reverse.mjs')
let archivos=Object.keys(m),js=archivos.filter(p=>m[p].importa),ap=js.filter(p=>m[p].app)
const texto=fuentes.join('\n')
const noMencionados=archivos.filter(p=>m[p].app&&p.includes('/datos/')&&!texto.includes(p.split('/').pop().split('.')[0]))
const iguales=[...cuerpos.values()].filter(l=>l.length>1)
const resumen={archivos:archivos.length,JS:js.length,JSapp:ap.length,errores:js.filter(p=>m[p].error),alcanzables:vistos.size,noAlcanzables:ap.filter(p=>!vistos.has(p)),ausentes:[...ausentes],noMencionados,cuerposCoincidentes:iguales.length}
for(const k of ['funciones','regex','literales','escritura','lectura','noResuelto'])resumen[k]=ap.reduce((a,p)=>a+m[p][k],0)
console.log(JSON.stringify({resumen,iguales,archivos:m},null,1))
