import {correr} from '../../../Laboratorio60/lotes.mjs'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
const base=import.meta.url
const leer=p=>readFileSync(new URL(p,base))
const sha=p=>createHash('sha256').update(leer(p)).digest('hex')
for(const linea of leer('SELLO.sha256').toString().trim().split('\n')){
 const [hash,p]=linea.split('  ')
 assert.equal(sha(p),hash,p)
}
assert.equal(process.versions.node.split('.')[0],'24')
const casos=JSON.parse(leer('casos.json'))
const nombre=process.argv[2]||'resultados'
assert.match(nombre,/^[a-zA-Z0-9_-]+$/)
mkdirSync(new URL(nombre+'/',base))
const guardar=(p,v)=>writeFileSync(new URL(nombre+'/'+p+'.json',base),JSON.stringify(v,null,2)+'\n',{flag:'wx'})
function normal(s){
 return ' '+s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' '
}
function juzgar(c,s){
 assert.equal(typeof s,'string')
 const n=normal(s)
 const tiene=alts=>alts.some(a=>n.includes(normal(a)))
 const motivos=[]
 if(!tiene(c.esperada)) motivos.push('sin respuesta esperada')
 if(tiene(c.rival)) motivos.push('incluye rival')
 if(/ (no (lo )?(se|entiendo|conozco|tengo|puedo|recuerdo|es|era|son|esta|sera|significa)|desconozco|ignoro|sin datos|falta informacion) /.test(n)) motivos.push('negación o incertidumbre')
 if(/[?¿]/.test(s)) motivos.push('pregunta')
 return {...c,respuesta:s,motivos,acierto:!motivos.length}
}
function contar(filas){
 const pares=[...new Set(filas.map(f=>f.par))].map(id=>filas.filter(f=>f.par===id))
 const iguales=([a,b])=>normal(a.respuesta)===normal(b.respuesta)
 return {historias:filas.length,aciertos:filas.filter(f=>f.acierto).length,pares:pares.length,
 paresCorrectos:pares.filter(p=>p.every(f=>f.acierto)&&!iguales(p)).length,
 paresInvariantes:pares.filter(iguales).length}
}
for(const v of [72,71]){
 const raiz=v===72?'../../../':'../../../../FRANKY-71/'
 if(v===71&&(process.argv.includes('--solo72')||!existsSync(new URL(raiz,base)))) continue
 const reverse=fileURLToPath(new URL(raiz+'codigo37/app/reverse.mjs',base))
 const configuracion={lote:32,paralelo:1}
 const inicio=new Date().toISOString()
 const t=performance.now()
 const salidas=await correr(reverse,casos.map(c=>c.turnos),configuracion)
 const ms=performance.now()-t
 guardar(v+'-salidas',salidas)
 assert.equal(salidas.length,casos.length)
 const evaluacion=casos.map((c,i)=>{
  assert.equal(salidas[i].length,c.turnos.length)
  return juzgar(c,salidas[i].at(-1))
 })
 guardar(v+'-evaluacion',evaluacion)
 guardar(v+'-fallos',evaluacion.filter(f=>!f.acierto))
 const medicion={version:v,node:process.version,inicio,ms,configuracion,sello:sha('SELLO.sha256'),
 turnos:casos.reduce((n,c)=>n+c.turnos.length,0),
 total:contar(evaluacion),corriente:contar(evaluacion.filter(f=>f.grupo==='corriente')),
 inventada:contar(evaluacion.filter(f=>f.grupo==='inventada'))}
 guardar(v+'-medicion',medicion)
 console.log(medicion)
}
