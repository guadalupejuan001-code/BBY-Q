// Verifica las cuentas y reproduce sólo los incidentes guardados.
// Las reproducciones no se agregan al volumen del ensayo.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {crearConversacion73} from '../../../codigo37/app/conversar73.mjs'
import {dialogo,tipos} from '../../charla/practica/pares.mjs'
const leer=f=>JSON.parse(readFileSync(new URL('../../../Pruebas73/platicar/practica/'+f+'.json',import.meta.url),'utf8'))
const {n,total,tipos:filas,cambioMotor}=leer('desarrollo')
const lista=leer('prefijos')
assert.deepEqual(Object.keys(filas),tipos)
assert.equal(total.dialogos,2*n*tipos.length)
for(const [tipo,d] of Object.entries(filas)){
 assert.equal(d.dialogos,n*2)
 assert.equal(d.turnos,d.textos+d.cedidos+d.controles)
 assert.equal(d.dialogos,d.completos+d.soloDerivacion+d.sinDictamen+d.conFallo)
 assert.ok(d.parejasCompletas*2<=d.completos)
 assert.ok(d.parejasCompletas+d.parejasAsimetricas<=n)
 for(const causa in d.motivos){
  assert.equal(lista.filter(x=>x.tipo===tipo&&x.causa===causa).length,1)
 }
}
for(const k in total){
 if(['dialogosSinAlias','entradasDistintas','respuestasDistintas'].includes(k))continue
 assert.equal(total[k],Object.values(filas).reduce((t,d)=>t+d[k],0))
}
let distintos=0
for(const {tipo,i,b,prefijo,causa} of lista){
 assert.ok(filas[tipo].motivos[causa])
 const perfil={asociaciones24:[],dialogo23:[],topics:{paused:false}},estado={}
 const c=crearConversacion73(perfil,()=>{}, {estado:()=>estado,ejemplos:()=>perfil.lengua67??[]})
 const guion=dialogo(tipo,i,b)
 const respuestas=prefijo.map(({q,pausa},j)=>{
  assert.equal(q,guion[j].q??guion[j])
  assert.equal(!!pausa,!!guion[j].pausa)
  try{return c.turno(q,pausa??false)}catch(e){return String(e).slice(0,140)}
 })
 if(prefijo.some((p,j)=>respuestas[j]!==p.r)){
  distintos++
  console.log('Cambió el texto de',tipo,i,b,causa)
 }
}
console.log({cuentas:'coherentes',prefijos:lista.length,distintos,cambioMotor})
