import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {cargar35} from '../app/tripulacion35.mjs';
import {resolverLote35} from '../app/paralelo35.mjs';
import {computar29} from '../app/formula29.mjs';
import {lote35,adicionales35} from './lote35.mjs';
const nuevo=()=>{const p={topics:{},tasks:{},memoria29:{skills:[]}};cargar35(p);return p};
const inicial=JSON.parse(JSON.stringify(lote35())),otra=JSON.parse(JSON.stringify(lote35(3501))),p=nuevo();
assert.deepEqual(inicial,JSON.parse(readFileSync(new URL('../app/datos/ensayo35.json',import.meta.url),'utf8')));
const opciones={hilos:4};
const sin=await resolverLote35(inicial,nuevo(),{...opciones,transferencia:false});
const con=await resolverLote35(inicial,p,opciones);
const mismo=await resolverLote35(inicial,p,opciones);
const nuevoLote=await resolverLote35(otra,p,opciones);
const invertido=await resolverLote35([...inicial.slice(-4),...inicial.slice(0,-4)],nuevo(),opciones);
const verificadas=r=>r.tareas.filter(t=>t.estado==='verificada');
const verificadasAntes=new Set(verificadas(sin).map(t=>t.id));
const ganadas=verificadas(con).filter(t=>!verificadasAntes.has(t.id)).map(t=>t.id);
assert.deepEqual(ganadas,['faro','marea']);
assert.equal(sin.verificadas,32);assert.equal(con.verificadas,34);
assert.equal(con.porTransferencia,2);assert.equal(mismo.puntosNuevos,0);
assert.equal(nuevoLote.directas,34);assert.equal(nuevoLote.puntosNuevos,68);
assert.equal(invertido.verificadas,34);assert.equal(invertido.revisadas,2);
const examenes=[];
for(const t of verificadas(con)){
 const casos=adicionales35(t.id);
 const aciertos=casos.filter(([x,y])=>computar29(t.a,x)===y).length;
 examenes.push({id:t.id,casos:casos.length,aciertos});assert.equal(aciertos,casos.length,t.id)
}
for(const r of [sin,con,mismo,nuevoLote,invertido]){
 const negativos=r.tareas.filter(t=>['cobre','sauce'].includes(t.id));
 assert.equal(negativos.length,2);
 assert.ok(negativos.every(t=>t.estado==='refutada por control reservado'&&t.puntos===0));
}
const filas=examenes.reduce((s,r)=>s+r.casos,0),aciertos=examenes.reduce((s,r)=>s+r.aciertos,0);
const resumen=({tareas,...demas})=>demas;
console.log(JSON.stringify({sistema:process.platform,arquitectura:process.arch,node:process.version,
 alcance:'Listas de enteros. Datos sintéticos del generador independiente en pruebas/lote35.mjs. Cada intento incluye 12 ejemplos, 6 controles de selección y 6 de examen. Las referencias negativas son deliberadas.',
 banco:35,segundaSemilla:3501,sinTransferencia:resumen(sin),conTransferencia:resumen(con),
 repeticion:resumen(mismo),mismasFuncionesConOtrasMuestras:resumen(nuevoLote),primeroLosCuatroUltimos:resumen(invertido),
 ganadas,puntosAlFinal:p.flujo35.puntos,expresionesEnMemoria:p.destrezas35.length,
 reservaExterna:{filas,aciertos,examenes},detalle:con.tareas},null,2))
