// Paneles publicados. Se usa el oráculo del valor y no la redacción de
// cada juez histórico. Se conserva junto a la familia su seguimiento.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import chat from '../../../Pruebas73/examen/chat/historias.mjs'
import clavesChat from '../../../Pruebas73/examen/chat/oraculos.mjs'
import libre4 from '../../../Pruebas73/examen4/libre/entradas.mjs'

const leer=ruta=>JSON.parse(readFileSync(new URL('../../../Pruebas73/examen'+ruta+'.json',import.meta.url)))
const normal=s=>String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim()
const coincide=(v,p)=>new RegExp('(?:^|\\b)(?:'+normal(p)+')(?:\\b|$)').test(normal(v))

// En un control, cualquier valor propuesto es un error. Una ausencia
// de valor no recibe etiqueta. La cobertura se cuenta aparte.
export function acierta(valor,{objetivo,rival}){
 if(valor==null)return null
 return !!objetivo&&coincide(valor,objetivo)&&(!rival||!coincide(valor,rival))
}

export function paneles(validacion=false){
 const casos=[]
 function guardar(panel,familia,variante,turnos,opciones,k){
  assert.ok(turnos.length&&turnos.every(x=>typeof x==='string'))
  assert.ok(k===null||((k===0||k===1)&&opciones[k]))
  casos.push({panel,familia:panel+'/'+familia,id:panel+'/'+familia+'/'+variante,
   turnos,objetivo:k===null?null:opciones[k],rival:k===null?null:opciones[1-k]})
 }
 if(!validacion){
  for(const [i,{id,turnos}] of chat.entries())
   guardar('1/chat',id.slice(0,-1),id.at(-1),turnos,clavesChat[Math.floor(i/2)],i%2)
  for(const {id,turnos,opciones,correcta} of leer('/dialogo/casos'))
   guardar('1/dialogo',id.slice(0,-1),id.at(-1),turnos,opciones,correcta===null?null:opciones.indexOf(correcta))
  const libre=leer('2/libre/oraculos')
  for(const {id,turnos} of leer('2/libre/historias')){
   const o=libre.find(v=>v.id===id.slice(0,-1))
   guardar('2/libre',o.id,id.at(-1),turnos,[o.a.join('|'),o.b.join('|')],{a:0,b:1,u:null}[id.at(-1)])
  }
  const mundos=leer('2/mundos/oraculos')
  for(const {clave,turnos} of leer('2/mundos/textos')){
   const o=mundos.find(v=>v.clave===clave)
   guardar('2/mundos',o.id,clave.at(-1),turnos,o.alternativas,
    ['conflicto','abierto'].includes(o.esperada)?null:o.alternativas.indexOf(o.esperada))
  }
  const contexto=leer('3/contexto/oraculos')
  for(const {caso,turnos} of leer('3/contexto/entradas')){
   const o=contexto.find(v=>v.caso===caso)
   guardar('3/contexto',caso.slice(0,-2),caso.at(-1),turnos,o.respuestas,o.objetivo)
  }
  const transferencia=leer('3/transferencia/oraculos')
  for(const {caso,turnos} of leer('3/transferencia/historias')){
   const o=transferencia.find(v=>v.caso===caso)
   guardar('3/transferencia',caso.slice(0,-1),caso.at(-1),turnos,o.opciones,o.esperado===null?null:o.opciones.indexOf(o.esperado))
  }
  for(const {clave,historia,opciones,esperado} of libre4)
   guardar('4/libre',clave.slice(0,-1),clave.at(-1),historia,opciones,esperado)
  const cadenas=leer('4/cadenas/oraculos')
  for(const {caso,turnos} of leer('4/cadenas/entradas')){
   const o=cadenas.find(v=>v.id===caso.slice(0,-1))
   guardar('4/cadenas',o.id,caso.at(-1),turnos,o.respuestas,{a:0,b:1,c:null}[caso.at(-1)])
  }
 }
 {
  const panel=validacion?'5/duda':'4/duda'
  const oraculos=leer(panel+'/oraculos')
  for(const [i,f] of leer(panel+'/entradas').entries()){
   const o=oraculos[Math.floor(i/3)],k=i%3,t=f.turnos??f
   if(f.clave)assert.equal(f.clave,o.id+'xyi'[k])
   if(k!==2)guardar(panel,o.id,k,t,o.opciones,k)
   else{
    assert.equal(t.at(-3),t.at(-1))
    guardar(panel,o.id,'control',t.slice(0,-2),o.opciones,null)
    guardar(panel,o.id,'seguimiento',t,o.opciones,o.indice??o.recuperada)
   }
  }
 }
 if(validacion){
  const libre5=leer('5/libre/oraculos')
  for(const [id,inicio,a,b,c,pregunta] of leer('5/libre/entradas'))
   for(const [k,t] of [a,b,c].entries())guardar('5/libre',id,k,[inicio,t,pregunta],libre5[id],k===2?null:k)
  const cadenas5=leer('5/cadenas/oraculos')
  for(const {id,turnos} of leer('5/cadenas/entradas')){
   const o=cadenas5.find(v=>v.id===id)
   guardar('5/cadenas',id.slice(0,-2),id.at(-1),turnos,
    [o.validas.join('|'),o.rivales.join('|')],o.tipo==='decidible'?0:null)
  }
 }
 assert.equal(new Set(casos.map(c=>c.id)).size,casos.length)
 return casos
}
