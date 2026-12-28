import ss from './salidas-B.json' with {type:'json'}
import es from './entradas.json' with {type:'json'}
import oracle from './oraculos.json' with {type:'json'}
import notas from './comparacion.json' with {type:'json'}
import assert from 'node:assert/strict'
let n=0
for(const {id,texto} of ss.filter(s=>s.id.startsWith('plan-'))){
 const r=JSON.parse(texto)
 if(r.valor===null)continue
 const {pasos}=JSON.parse(es.find(e=>e.id===id).turnos[0].slice(8))
 assert.equal(r.estado,'resuelto');assert.deepEqual(r.fallos,[])
 assert.deepEqual(r.prueba.map(({id,valor})=>({id,valor})),oracle.criterios[id].traza)
 assert.deepEqual(r.prueba.map(({id,usa,da})=>({id,usa,da})),pasos)
 assert(r.prueba.filter(p=>p.id.startsWith('@')).every(p=>p.evidencia.validada===true))
 n++
}
assert.equal(n,notas.resumen.grupos.plan.acierto)
console.log(n,'trazas verificadas')
