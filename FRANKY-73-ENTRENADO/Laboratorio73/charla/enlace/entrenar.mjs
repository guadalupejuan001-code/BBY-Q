// Entrada local. No descarga datos ni exporta mensajes, fragmentos, nombres o identificadores.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {ajustar} from '../../entrenamiento/selector/entrenar.mjs'
import {producto} from '../../../codigo37/app/modeloSelector73.mjs'
import {huellaTurno73,rasgosTurno73} from '../../../codigo37/app/enlazarTurnos73.mjs'
import {reservado24} from '../../../codigo37/app/aprender24.mjs'
import {azar30} from '../../../codigo37/app/ejercicios30.mjs'
import {normal59} from '../../../codigo37/app/indice59.mjs'
const hash=v=>createHash('sha256').update(v).digest('hex')
const datos=readFileSync(process.argv[2]),sha256=hash(datos)
if(sha256!=='2ff4aa8999c911ffec7972ddf70359f220b3da184b731f3649f68b1391e19341')throw Error('Se requiere el lote OASST1 indicado en LEEME.md')
const az=azar30(732701)
const particiones=[new Map(),new Map(),new Map()],vistos=new Set()
let es=0
for(const l of gunzipSync(datos).toString().split('\n')){
 if(!l.includes('"es"'))continue
 const r=JSON.parse(l)
 if(r.lang!=='es')continue
 es++
 const txt=r.text
 if(!txt||r.deleted||r.synthetic||r.review_result===false||txt.length>1200||reservado24(txt)||!r.labels||
   ['pii','spam','sexual_content','not_appropriate','hate_speech','violence','lang_mismatch'].some(k=>(r.labels[k]?.value??0)>0))continue
 const clave=hash(normal59(txt))
 if(vistos.has(clave))continue
 vistos.add(clave)
 const grupo=parseInt(hash(r.message_tree_id).slice(0,6),16)%10
 particiones[grupo<8?0:grupo-7].set(r.message_id,{p:r.parent_id,a:r.message_tree_id,rol:r.role,x:huellaTurno73(txt)})
}
function candidatos(d,k){
 const lista=[...d.values()],indices=new Map(['assistant','prompter'].map(rol=>[rol,lista.filter(v=>v.rol===rol)]))
 const casos=[]
 for(const b of lista){
  const a=d.get(b.p)
  if(!a||a.rol===b.rol)continue
  const pool=indices.get(a.rol),rivales=new Set()
  if(pool.length<k*2)throw Error('Lote insuficiente')
  while(rivales.size<k){
   const r=pool[az(pool.length)]
   if(r.a!==a.a)rivales.add(r)
  }
  casos.push({b,a,grupo:[a,...rivales]})
 }
 return casos
}
const contar=d=>({mensajes:d.size,hilos:new Set([...d.values()].map(x=>x.a)).size})
const muestra=candidatos(particiones[0],160)
let comparaciones=0
const filas=[]
for(const {b,grupo} of muestra){
 const [pos,...neg]=grupo.map(v=>rasgosTurno73(v.x,b.x))
 comparaciones+=neg.length
 // Conservar los rivales que comparten más pistas de forma y una muestra aleatoria.
 const duros=neg.slice(4).sort((a,b)=>b[6]-a[6]).slice(0,4)
 for(const f of [...neg.slice(0,4),...duros])filas.push([pos.map((v,j)=>v-f[j]),1,1])
}
const m=ajustar(filas,100,.002,false)
function comprobar(d){
 const panel=candidatos(d,11)
 function prueba(lista){
  let ganados=0,empates=0,lexico=0,creditos=0
  for(const {b,grupo} of lista){
   const xs=grupo.map(v=>rasgosTurno73(v.x,b.x))
   const orden=xs.map(x=>producto(x,m.pesos)),palabras=xs.map(x=>x[2])
   const rivales=orden.slice(1)
   if(orden[0]>Math.max(...rivales))ganados++
   if(orden[0]===Math.max(...rivales))empates++
   if(palabras[0]>Math.max(...palabras.slice(1)))lexico++
   if(orden[0]===Math.max(...orden))creditos+=1/orden.filter(x=>x===orden[0]).length
  }
  return {pares:lista.length,ganadorUnico:ganados,empates,lexicoUnico:lexico,conDesempateUniforme:+(creditos/lista.length).toFixed(4)}
 }
 return {...contar(d),opciones:12,total:prueba(panel),continuaciones:prueba(panel.filter(c=>c.b.rol==='prompter'))}
}
const registro={fuente:'OpenAssistant/oasst1 2023-04-12, Apache-2.0',sha256,es,ajuste:{...contar(particiones[0]),pares:muestra.length,comparaciones,contrastes:m.n,traza:m.traza},
 desarrollo:comprobar(particiones[1]),validacion:comprobar(particiones[2])}
const out=new URL('../../../codigo37/app/datos/enlaceTurnos73.json',import.meta.url)
const serial=JSON.stringify(m.pesos)+'\n'
if(process.argv.includes('--verificar')){
 if(readFileSync(out,'utf8')!==serial)throw Error('Pesos distintos')
}else{
 writeFileSync(out,serial)
 writeFileSync(new URL('../../../Pruebas73/charla/enlace/resultado.json',import.meta.url),JSON.stringify(registro,null,2)+'\n')
}
console.log(JSON.stringify(registro,null,2))
