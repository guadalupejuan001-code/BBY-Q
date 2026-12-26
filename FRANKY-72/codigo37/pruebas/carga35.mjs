import {cargar35} from '../app/tripulacion35.mjs';
import {resolverLote35} from '../app/paralelo35.mjs';
import {lote35} from './lote35.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
function nuevo(){
 const p={topics:{},tasks:{},memoria29:{skills:[]}};cargar35(p);return p
}
const ejemplo=JSON.parse(readFileSync(new URL('../../Ejemplo35.json',import.meta.url)));
const corto=await resolverLote35(ejemplo,nuevo(),{hilos:4});
assert.equal(corto.verificadas,6);assert.equal(corto.porTransferencia,2);
// 8 conjuntos de 32 reglas. Se repiten las funciones con otras listas.
// Es una medición de capacidad de cola, no un recuento de conceptos distintos.
const largo=Array.from({length:8},(_,i)=>lote35(35+i).slice(0,32).map(t=>({...t,id:t.id+'_'+i}))).flat();
const p=nuevo(),r=await resolverLote35(largo,p,{hilos:4});
assert.equal(r.evaluadas,256);assert.equal(r.pendientes,0);assert.equal(r.verificadas,256);
assert.equal(r.puntosNuevos,256);assert.equal(r.directas,224);
const copia=JSON.parse(JSON.stringify(p));cargar35(copia);
const repetido=await resolverLote35(largo,copia,{hilos:4});
assert.equal(repetido.puntosNuevos,0);assert.equal(repetido.directas,256);
const resumen=({tareas,...otros})=>otros;
console.log(JSON.stringify({alcance:'Capacidad de cola. Ocho conjuntos de 32 reglas numéricas con muestras distintas. El número de tareas no indica el número de conceptos diferentes.',
 ejemplo:resumen(corto),carga:resumen(r),repeticionTrasRecarga:resumen(repetido)},null,2))
