import test from 'node:test';
import assert from 'node:assert/strict';
import {cargar37,franky37,demo37} from '../app/franky37.mjs';
import {ritmo37} from '../app/flujo35.mjs';
import {resolverLote35} from '../app/paralelo35.mjs';
import {alAprender37} from '../app/investigacion37.mjs';

const hora=800000,limite=180*60000;
function escena(){
 let p=cargar37({topics:{paused:false},tasks:{}}),t=hora,fallo=false,guardados=0;
 const reloj=()=>t;
 let ia=franky37({reloj});
 const save=()=>{if(fallo)throw Error('Disco lleno');guardados++};
 const q=s=>ia.turno(s,p,{},save);
 return {q,reloj,save,fallar:()=>fallo=true,avanzar:n=>t+=n,
  tabla:x=>q('/tabla '+JSON.stringify(x)),get p(){return p},
  get n(){return guardados},get ritmo(){return ritmo37(p.flujo35,t)},
  get destino(){return p.cuaderno36.ideas[0].estudios[0]},
  reabrir(){p=cargar37(JSON.parse(JSON.stringify(p)));ia=franky37({reloj})},
  par:s=>ia.pares(s,p,{},save)}
}
function tabla(fn,offset){
 const filas=[[1,3,7],[2,9,4],[11,2,8],[3,2,5],[8,2,19],[4,0,8],[10,7,7]].map(([a,b,c])=>[a+offset,b,c]);
 const datos=filas.map(xs=>[fn(...xs),...xs]);
 return {ajuste:datos.slice(0,4),control:datos.slice(4)}
}
const izquierda=(x,y,z)=>x+y,derecha=(x,y,z)=>y+z,area=(x,y,z)=>(x+y)*(y+z);
function preparar(malo=false,detener=false){
 const x=escena(),a=tabla(area,0);
 if(malo)a.control[0][0]++;
 x.q('/idea Calcular el área');x.tabla(a);
 x.q('/idea Deducir el ancho');x.tabla(tabla(izquierda,30));
 x.q('/idea Deducir el alto');
 assert.equal(x.destino.estado,'pendiente');assert(x.ritmo.combinar&&!x.ritmo.refuerzo);
 assert.equal(x.p.flujo35.logros,1);
 if(!detener)x.cambio=x.tabla(tabla(derecha,60));
 return x
}
test('El cuaderno une dos reglas de ideas distintas al vencer la ambigüedad y solo cobra tras el control',()=>{
 const x=preparar(false,true),n=x.n;
 assert.match(x.tabla(tabla(derecha,60)),/origen composición .*idea 2.1 y idea 3.1.*3\/3/);
 assert.equal(x.n,n+1);assert.equal(x.destino.estado,'verificada');
 assert.deepEqual(x.p.flujo35.recientes.map(u=>u.valor),[1,1,1]);assert.equal(x.ritmo.intensidad,.75);
 x.reabrir();x.q('/retomar-idea 1');
 assert.match(x.q('predice [4,7,9]'),/Predicción · 176 /);
 assert.match(x.q('/hallazgos'),/C1 \+ C2\) × \(C2 \+ C3/);
 assert.match(x.q('/flujo'),/75.0 %/);
 const antes=structuredClone(x.p.flujo35);
 x.q('/explorar');assert.equal(x.p.curiosidad35.length,4);assert.deepEqual(x.p.flujo35,antes);
 x.avanzar(limite/2);assert.ok(x.ritmo.capacidad<14);assert(x.ritmo.combinar&&!x.ritmo.refuerzo);
 x.avanzar(limite/2);assert.equal(x.ritmo.capacidad,6);assert.equal(x.ritmo.exploraciones,1);
 x.q('/explorar');assert.equal(x.p.curiosidad35.length,5);assert.deepEqual(x.p.flujo35,antes)
});
test('Cambiar solo el examen no cambia la combinación y la refutación no cobra',()=>{
 const x=preparar(true);
 assert.match(x.cambio,/Falló el control 1/);
 assert.equal(x.destino.regla.op,'×');assert.equal(x.destino.aciertos,2);
 assert.equal(x.destino.estado,'refutada');assert.equal(x.p.flujo35.logros,2);
 x.reabrir();x.q('/retomar-idea 1');assert.match(x.q('predice [4,7,9]'),/Necesito/);
 assert.equal(x.p.flujo35.puntos,2)
});
test('Otro módulo comparte el Flow y evita el doble cobro de una composición resuelta',()=>{
 const x=preparar();
 x.par('ejemplos brisa 0 0 5; 1 0 8; 0 1 7; -2 3 5; 4 2 21');
 const antes=x.n;
 assert.doesNotMatch(x.par('ejemplo brisa 2 3 17'),/origen composición/);
 assert.equal(x.destino.estado,'verificada');assert.equal(x.n,antes+1);
 assert.equal(x.p.flujo35.puntos,4)
});
test('La composición sigue operativa exactamente a las tres horas sin otro logro',()=>{
 const x=preparar(false,true);x.avanzar(limite);
 assert.equal(x.ritmo.intensidad,0);assert(x.ritmo.combinar);
 x.tabla(tabla(derecha,60));assert.equal(x.destino.estado,'verificada');
 assert.equal(x.p.flujo35.racha,1);assert.equal(x.p.flujo35.logros,3);
 x.q('/soltar');assert.equal(x.ritmo.intensidad,0);assert.equal(x.ritmo.exploraciones,1)
});
test('Al fallar la confirmación se revierten composición, controles e incentivos',()=>{
 const x=preparar(false,true),p=structuredClone(x.p);x.fallar();
 assert.throws(()=>x.tabla(tabla(derecha,90)),/Disco lleno/);
 assert.deepEqual(x.p,p);assert.throws(()=>x.q('/explorar'),/Disco lleno/);assert.deepEqual(x.p,p)
});
test('Curiosidad plantea un contraste inédito sin abrir los resultados ni modificar el perfil',()=>{
 const x=escena();x.q('/idea Ancho');
 x.tabla({ajuste:[[3,1,2,2],[5,3,2,2],[7,2,5,5],[8,6,2,2]],control:[[11,6,5,9],[15,7,8,2],[14,3,11,5]]});
 const antes=structuredClone(x.p),r=x.q('/curiosidad');
 assert.match(r,/Prueba \[1,0,2\]/);assert.match(r,/daría 1 .*daría 3/);assert.deepEqual(x.p,antes);
 assert.equal(x.destino.estado,'pendiente');assert.equal(x.p.flujo35.puntos,0)
});
test('Un lote aporta la segunda regla y la continuidad del cuaderno se usa en las búsquedas',async()=>{
 const x=escena();
 x.q('/idea Estimar el valor');x.tabla(tabla((a,b,c)=>(a+b)*Math.max(a,b,c),0));
 x.q('/idea Medir longitud');x.tabla(tabla(izquierda,30));x.tabla(tabla(izquierda,60));
 const pares=xs=>[xs,Math.max(...xs)];
 const t={id:'mayor',ajuste:[[42,17,52],[7,39,15],[13,47,10],[48,4,20],[19,18,5],[45,45,54],[20,27,96],[1,31,5]].map(pares),
  control:[[66,60,78],[45,99,10],[61,89,17],[123,99,82],[95,73,96],[33,102,54]].map(pares)};
 const r=await resolverLote35([t],x.p,{reloj:x.reloj,hilos:2,guardar:()=>alAprender37(x.p,x.save,x.reloj())});
 assert.equal(r.tareas[0].capacidad,10);assert.equal(r.verificadas,1);
 assert.equal(x.destino.estado,'verificada');assert.deepEqual(x.destino.fuentes,['idea 2.1','lote mayor']);
 x.reabrir();x.q('/retomar-idea 1');assert.match(x.q('predice [1,5,7]'),/Predicción · 42 /);
 assert.equal(x.p.flujo35.puntos,5)
});
test('Descarta referencias mal formadas y reglas que no corresponden al ajuste',()=>{
 const x=preparar();x.tabla(tabla(derecha,90));
 for(const mutar of [
  p=>p.cuaderno36.ideas[0].estudios[0].regla.op='otro',
  p=>p.cuaderno36.ideas[1].estudios[0].regla={tipo:'expresion',a:['-',['f',5],['f',1]]},
  p=>p.reserva37.usadas.push('incompatible'),
  p=>p.reserva37.refutadas.push('0'.repeat(32))
 ]){
  const p=structuredClone(x.p);mutar(p);assert.throws(()=>cargar37(p))
 }
});
test('La respuesta a la pregunta de curiosidad se incorpora solo al ajuste y se verifica aparte',()=>{
 const x=escena();x.q('/idea Recoger observaciones');
 x.tabla({ajuste:[[3,1,2,2],[5,3,2,2],[7,2,5,5],[8,6,2,2]],control:[[11,6,5,9],[15,7,8,2],[14,3,11,5]]});
 assert.match(x.q('/curiosidad'),/\/contraste-idea 1 \[TOTAL,1,0,2\]/);
 const inicial=structuredClone(x.p),control=structuredClone(x.destino.control);
 assert.throws(()=>x.q('/contraste-idea 1 [11,6,5,9]'),/distinta/);
 assert.deepEqual(x.p,inicial);
 x.reabrir();assert.match(x.q('/contraste-idea 1 [1,1,0,2]'),/3\/3 controles/);
 assert.equal(x.destino.ajuste.length,5);assert.deepEqual(x.destino.control,control);
 assert.equal(x.p.flujo35.puntos,1);assert.equal(x.p.flujo35.recientes[0].casos,3);
 x.q('/contraste-idea 1 [1,1,0,2]');assert.equal(x.p.flujo35.puntos,1)
});
test('El ensayo completo permite ver la composición y una predicción sobre una entrada distinta',()=>{
 const texto=demo37();
 assert.match(texto,/origen composición .*idea 2.1 y idea 4.1/);assert.match(texto,/Predicción · 176/);
 assert.match(texto,/80.0 %/);
});

test('Una transferencia directa activa otra combinación pendiente en el mismo turno',()=>{
 const x=escena();x.q('/idea Calcular área');x.tabla(tabla(area,0));
 x.q('/idea Altura ambigua');
 const amb=tabla(derecha,90);
 amb.ajuste=amb.ajuste.map(([y,a,b,c])=>[y,b,b,c]);
 x.tabla(amb);
 x.q('/idea Ancho');x.tabla(tabla(izquierda,30));
 x.q('/idea Alto');const antes=x.n;
 const cambios=x.tabla(tabla(derecha,60));
 assert.match(cambios,/origen idea 4.1/);assert.match(cambios,/origen composición/);
 assert.equal(x.p.flujo35.logros,4);assert.equal(x.n,antes+1);
 assert.equal(x.destino.estado,'verificada')
});

test('El cuaderno acepta el formato de composición de la edición 46 y conserva la validación',()=>{
 const x=preparar()
 x.destino.origen='flow'
 x.reabrir();x.q('/retomar-idea 1')
 assert.match(x.q('predice [4,7,9]'),/Predicción · 176 /)
 x.destino.aciertos=1
 assert.throws(()=>x.reabrir())
})
