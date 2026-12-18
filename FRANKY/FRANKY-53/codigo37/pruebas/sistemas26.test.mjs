import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {catalogo26,buscar26} from '../app/asociar26.mjs';
import {futuro26} from '../app/escenarios26.mjs';
import {fusionar26} from '../app/datos26.mjs';
import {resolver26} from '../app/criterio26.mjs';
import {sistemas26} from '../app/sistemas26.mjs';
const modelo=JSON.parse(read(new URL('../app/datos/selector26.json',import.meta.url)));
const nuevo=()=>sistemas26(modelo);
test('Índice Genesis y separación de la conversación',()=>{
 const {habilidades,especialidades}=catalogo26();
 assert.deepEqual([habilidades,especialidades],[1065,68]);
 assert.equal(buscar26('VII-21')[0].id,'VII-21');
 for(const q of ['hola','quiero hablar de mi día','¿Qué es una memoria?','Escribe un poema de 5 páginas'])assert.equal(nuevo().responder(q),null);
});
test('Pregunta por el dato necesario y reanuda sin perderlo',()=>{
 const s=nuevo(),r=s.responder('Entran 50 eventos por segundo. Tengo 3 trabajadores. La cola está vacía. ¿Cuántos eventos quedarán en 7 segundos?');
 assert.deepEqual(r.missing,['rendimiento']);assert.equal(s.responder('14').value.pendientes,56);
 assert.equal(s.responder('¿Y si hay 6 trabajadores?').value.pendientes,0);
 assert.equal(s.responder('/volver').value.pendientes,56);s.responder('/nuevo');assert.equal(s.actual(),null);
});
test('Un sinónimo requiere consentimiento y puede borrarse',()=>{
 const q='/resuelve interfaz_salida=XML interfaz_entrada=XML demanda=941 flujoalto=940';
 const p={topics:{}},s=nuevo();let escrituras=0;
 const enviar=q=>s.responder(q,p,()=>escrituras++);
 assert.match(enviar(q).mostrado,/capacidad/);enviar('sí');assert.equal(escrituras,0);
 enviar(q);p.topics.paused=true;enviar('sí, recuerda');assert.equal(escrituras,0);
 p.topics.paused=false;enviar(q);enviar('sí, recuerda');assert.equal(escrituras,1);
 assert.equal(nuevo().responder(q,p).value,'insuficiente');
 enviar('/olvida-campo flujoalto');assert.equal(escrituras,2);assert.deepEqual(p.alias26,{});
});
test('Sin memoria inventada después de un fallo de guardado',()=>{
 const s=nuevo(),p={topics:{}};
 s.responder('/resuelve interfaz_entrada=XML interfaz_salida=XML demanda=781 medidatope=754',p);
 const r=s.responder('sí, recuerda',p,()=>{throw Error('almacenamiento lleno')});
 assert.equal(r.status,'invalid');assert.deepEqual(p.alias26,{});
});
test('La alternativa respeta el espacio y el tiempo',()=>{
 const f=nuevo(),q='Llegan 204 tareas por segundo, tengo 2 consumidores y cada uno procesa 80 por segundo. Cola vacía, 15 segundos. Cada consumidor usa 5 GB privados, capa común de 6 GB. Tengo 20 GB. ¿Hay solución?';
 const r=f.responder(q);
 assert.equal(r.value.viable,null);assert.equal(r.value.pendientes,660);
 assert.equal(f.responder('/cambia espacio=21').value.viable,3);
 assert.match(f.responder('/criterio').mostrado,/VII-20/);assert.match(f.responder('/escenarios').mostrado,/15 s → 660/);
});
test('1000 simulaciones contra un oráculo segundo a segundo y enumeración de recursos',()=>{
 let semilla=2605;
 function d(n){semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;return 1+Math.floor(semilla*n/4294967296)}
 let permitidas=0;
 for(let i=0;i<1000;i++){
  const x={llegadas:d(250),rendimiento:20+d(100),trabajadores:d(6),inicial:d(100)-1,segundos:d(60),capa_comun:d(8),capa_privada:d(7),espacio:d(40),presupuesto:d(180),horas:d(8),tarifa:d(6),almacenamiento:d(20)};
  const r=futuro26(x);assert.equal(r.status,'answer');
  function simular(n,t){
   let cola=x.inicial;
   for(let k=0;k<t;k++){cola+=x.llegadas;cola-=Math.min(cola,n*x.rendimiento)}
   return cola;
  }
  let minimo=null,viable=null,paraVaciar=null;
  for(let n=1;n<=40;n++){
    if(n*x.rendimiento<x.llegadas)continue;
    minimo??=n;
    if(n*x.capa_privada+x.capa_comun>x.espacio||n*x.tarifa*x.horas+x.almacenamiento>x.presupuesto)continue;
    viable??=n;
    if(!simular(n,x.segundos))paraVaciar??=n;
  }
  if(viable)permitidas++;
  assert.deepEqual(r.value,{minimo,viable,paraVaciar,pendientes:simular(x.trabajadores,x.segundos),adicionales:Math.max(0,minimo-x.trabajadores)});
  for(const fila of r.escenarios)for(const p of fila.serie)assert.equal(p.pendientes,simular(fila.trabajadores,p.t));
 }
 assert.ok(permitidas>150&&permitidas<900);
});
test('Una simulación incompleta o incoherente no da una elección falsa',()=>{
 const x={llegadas:5,rendimiento:5,trabajadores:1,segundos:20,inicial:125};
 assert.equal(futuro26({...x,espacio:100}).status,'ask');
 for(const campo of ['segundos','trabajadores','rendimiento'])assert.throws(()=>futuro26({...x,[campo]:0}));
 assert.throws(()=>futuro26({...x,inicial:-9}));
});
test('Ampliación entera en ocho familias, 1600 contrastes con fórmulas directas',()=>{
 for(let i=1;i<=200;i++){
  const n=1100+i,t=4096+i,a=11,b=13;
  const casos=[
   ['VII-21',{base:n,pagina:i,tamano:t,desplazamiento:b},{direccion_logica:i*t+b,direccion_mapeada:n+i*t+b}],
   ['VII-38',{bytes_por_ciclo:32,ciclos:t,espera:i},{util:(t-i)*32,perdido:i*32}],
   ['VII-40',{vias:8,bancos:4,bytes_linea:64,conjuntos:t},{bytes_banco:t*8*64,conjuntos_globales:t*4}],
   ['VII-20',{capa_privada:i,capa_comun:b,instancias:n},{ocupado:n*i+b,ahorro_frente_a_copias:b*(n-1)}],
   ['VII-22',{sanas:i,iniciando:b,deseadas:n},{deficit_actual:n-i,deficit_previsto:n-i-b}],
   ['VII-23',{tarifa:4,instancias:n,horas:a,almacenamiento:t},{computo:4*n*a,total:4*n*a+t}],
   ['XII-04',{nodos:i,memoria_nodo:n,nucleos:a,reserva_global:b},{nucleos_totales:i*a,memoria_disponible:i*n-b}],
   ['XII-14',{simbolos:a,bits_simbolo:5,paquetes:n,cabecera:b},{datos:n*a*5,total:n*(a*5+b)}]
  ];
  for(const [id,x,esperado] of casos){const r=resolver26(id,x);assert.equal(r.extension,true,id);assert.deepEqual(r.value,esperado,id)}
 }
});
test('Evita redondeo silencioso y direcciones imposibles',()=>{
 const x={pagina:1,tamano:4096,desplazamiento:4095,base:1};
 assert.equal(resolver26('VII-21',{...x,desplazamiento:4096}).status,'invalid');
 assert.equal(resolver26('VII-21',{...x,base:Number.MAX_SAFE_INTEGER}).status,'invalid');
 assert.equal(resolver26('VII-21',{...x,pagina:undefined}).status,'ask');
});
test('216 comparaciones de ediciones con borrado, null, texto y número',()=>{
 const versiones=[{},{x:null},{x:'A'},{x:'B'},{x:0},{x:false}];
 for(const base of versiones)for(const local of versiones)for(const remota of versiones){
   const v=fusionar26({base,local,remota}).value;
   const cambios=[local.x,remota.x].filter(x=>x!==base.x);
   const colision=new Set(cambios).size===2;
   assert.equal(v.pendiente,colision);
   if(colision){
    assert.equal(v.conflictos[0].local.presente,'x' in local);assert.equal(v.conflictos[0].remota.presente,'x' in remota);
    assert.equal(v.conflictos[0].local.valor,local.x);assert.equal(v.conflictos[0].remota.valor,remota.x);
   }else assert.deepEqual(v.combinado,local.x===base.x?remota:local);
 }
});
test('La edición compatible y el conflicto coexisten sin pérdida',()=>{
 const r=nuevo().responder('/fusiona {"base":{"titulo":"A","color":"rojo"},"local":{"titulo":"B","color":"rojo"},"remota":{"titulo":"C","color":"azul"}}');
 assert.deepEqual(r.value.combinado,{color:'azul'});assert.equal(r.value.conflictos[0].campo,'titulo');
 assert.equal(nuevo().responder('/fusiona {"base":7}').status,'invalid');
});

test('Distingue ordinal de unidad y comprueba incompatibilidades reales',()=>{
 for(const unidad of ['ms','minutos','horas']){
  const r=nuevo().responder('Corren 2 trabajos en paralelo. El primero tarda 75 '+unidad+' y el segundo tarda 90 '+unidad+'. El cierre tarda 11 '+unidad+'. ¿Qué latencia hay?');
  assert.equal(r.value,101);assert.equal(r.unidad,unidad);
 }
 const r=nuevo().responder('En paralelo 2 tareas. El primero tarda 18 ms y el segundo tarda 14 segundos. El cierre dura 1 ms. ¿Duración total?');
 assert.equal(r.status,'invalid');
});
test('Traslada una cola a diferentes puestos de servicio',()=>{
 for(const grupo of ['máquinas','impresoras','cajas','operarios','hilos','agentes']){
  const r=nuevo().responder('Recibo 144 pedidos por segundo. Hay seis '+grupo+' que procesan 22 por segundo cada uno. La cola está vacía. Simula 8 segundos.');
  assert.equal(r.x.trabajadores,6,grupo);assert.equal(r.value.pendientes,96);assert.equal(r.value.minimo,7);
 }
});

