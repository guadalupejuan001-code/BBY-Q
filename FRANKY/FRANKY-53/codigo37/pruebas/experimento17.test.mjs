import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {win16,taller16,buscar16,diagnostico16} from '../app/windows16.mjs';
import {senales17,estimar17,lectura17,cronologia17} from '../app/fases17.mjs';
import {sintesis17,componerCpp17} from '../app/componer17.mjs';
import {ejercicios17,ejercicio17,resolver17} from '../app/reconstruir17.mjs';
import {maquinas17,ensayo17,cpp17,alu17,orden17} from '../app/maquinas17.mjs';
import {aprenderAlu17,evaluarAlu17} from '../app/reglas17.mjs';
import {simular17,separar17,ajustarMaquina17} from '../app/automatas17.mjs';
const leer=p=>readFileSync(new URL('../../Experimento17/'+p,import.meta.url),'utf8');
const sha=s=>createHash('sha256').update(s).digest('hex');
test('Los 64 temas tienen fuente, límite y comprobación. Las 14 familias exponen implementaciones distintas',()=>{
 const m=win16.lecciones;assert.equal(m.length,64);
 for(const l of m){
  assert.ok(l.codigo&&l.prueba&&l.limite);assert.match(l.huella,/^[0-9a-f]{64}$/);
  assert.equal(buscar16(l.id)[0].id,l.id);
 }
 assert.equal(new Set(m.filter(x=>x.id.startsWith('cpu-')).map(x=>x.codigo)).size,14);
});
test('Una segunda opción cambia el contexto y la corrección explícita sobrevive al hilo',()=>{
 const t=taller16(),p={topics:{}},q='cómo afecta CLC al estado del bit de acarreo';let escrito=0;
 const turn=x=>t(x,p,()=>escrito++);turn('/clase-vm');const respuesta=turn(q);
 const opciones=buscar16(q);assert(opciones.length>=2);assert.match(respuesta,/opcion-vm/);
 assert(turn('/opcion-vm 2').includes(opciones[1].titulo));
 assert(turn('¿y el código?').includes(opciones[1].huella));assert.equal(escrito,0);
 p.topics.paused=true;assert.match(turn('/corrige-vm cpu-09'),/pausa/);assert.equal(escrito,0);
 p.topics.paused=false;turn('/corrige-vm cpu-09');assert.equal(escrito,1);
 const obj=JSON.parse(JSON.stringify(p));
 assert.match(taller16()('/windows '+q,obj),/CPU-09/);
 turn('/olvida-vm '+q);assert.equal(escrito,2);assert.equal(p.aliasWindows16.length,0);
 turn('/nuevo');assert.match(turn('/opcion-vm 2'),/Elige un número/);
});
test('La etiqueta declarada no entra al estimador y una señal dudosa provoca abstención',()=>{
 const a={uefi_boot:{exited_boot_services:false},windows_user_exceptions:{dispatcher_resolved:false},cpu_topology:{},laplace:{steps:{}},windows_boot:{stage:'windows_userspace'}};
 assert.equal(estimar17(senales17(a)).fase,'firmware');assert.match(diagnostico16(a).texto,/DISCREPA/);
 a.windows_boot.stage='firmware';assert.equal(estimar17(senales17(a)).fase,'firmware');
 assert.equal(estimar17({salida:true}).fase,null);assert.equal(estimar17({salida:true,despachador:false,cpl3:true}).fase,null);
 assert.match(lectura17({salida:false,despachador:true},'post_uefi'),/sin concluir/);
 assert.deepEqual(cronologia17([{}]),[null]);
});
test('El cálculo de un intervalo controla el orden y muestra el avance sin WIM',()=>{
 const t=taller16();assert.match(t('/tramo 129 25 96'),/23859468086[\s\S]*respuestas WIM · 0/);
 assert.throws(()=>t('/tramo 129 92 1'));assert.throws(()=>t('/tramo 200 1 5'));
});
test('Las 14 predicciones erradas de entrenamiento ahora dan la respuesta de referencia',()=>{
 let n=0;
 for(const [id,m]of Object.entries(maquinas17)){
  for(const x of m.ajuste.correcciones){n++;assert.notEqual(x.observado,x.predicho);assert.equal(simular17(m,x.secuencia).salidas.at(-1),x.observado)}
  assert.equal(sha(cpp17(id)),m.prueba.shaCpp);
  assert.equal(cpp17(id),leer('respuestas/'+id+'.hpp'));
  assert.equal(separar17(m,m),null);
 }
 assert.equal(n,14);
 assert.equal(ensayo17('msix','pedir1 activar abrir1 entregar').salidas.at(-1),2);
 assert.equal(ensayo17('msix','pedir1 activar entregar').salidas.at(-1),0);
 assert.deepEqual(ensayo17('reloj').salidas,[-1,2000,-1,667,-1,-1,0]);
 assert.throws(()=>ensayo17('constructor'));assert.throws(()=>ensayo17('msix','inventada'));
});
test('Aprende una sexta máquina de prueba por consulta y distingue una transición modificada',()=>{
 const query=words=>words.map(w=>{let n=0;return [...w].map(x=>{if(x==='A')n=(n+1)%5;const y=x==='B'?+(n===4):0;return y})});
 const m=ajustarMaquina17('AB',query);
 assert.equal(m.tabla.length,5);assert.deepEqual(simular17(m,'BAAAAB').salidas,[0,0,0,0,0,1]);
 const alt=structuredClone(m);alt.tabla[4][1][1]=0;assert.equal(separar17(m,alt).palabra,'AAAAB');
 assert.throws(()=>ajustarMaquina17('AA',query));
 assert.throws(()=>ajustarMaquina17('AB',()=>[]));
});
test('La mutación se limita a una copia y el testigo de una transición inicial mide una acción',()=>{
 const a=JSON.stringify(maquinas17),t=taller16();
 assert.match(t('/contraste-vm msix 0 entregar'),/Secuencia mínima · entregar\n/);
 assert.throws(()=>t('/contraste-vm msix 73 entregar'));assert.equal(a,JSON.stringify(maquinas17));
});
test('Se vuelven a inferir las cinco reglas y se respeta CMP y el ancho',()=>{
 for(const [id,h]of Object.entries(alu17.modelos))assert.deepEqual(aprenderAlu17(alu17.muestras[id]),h);
 assert.equal(sha(cpp17('alu')),alu17.stats.huella);
 const t=taller16();assert.match(t('/alu ADD 8 127 1'),/CF=0  OF=1/);
 assert.match(t('/alu ADD 8 255 1'),/CF=1  OF=0/);
 assert.match(t('/alu CMP 8 0 1'),/registro 0/);
 assert.match(t('/alu ADC 32 0xffffffff 0 1'),/registro 0/);
 assert.match(t('/alu SBB 16 0 0 1'),/registro 65535/);
 assert.throws(()=>t('/alu SUB 16 65536 0'));assert.throws(()=>t('/alu ADD 64 0 1'));
 assert.throws(()=>t('/alu ADD 8 0 -1'));assert.throws(()=>t('/alu ADD 8 0 1 2'));
});
test('Ante ejemplos nuevos exige una solución inequívoca y valida campos',()=>{
 const q=rows=>orden17('/deduce-alu',[JSON.stringify(rows)]);
 const d=alu17.muestras.ADD;assert.match(q(d),/Una regla compatible/);
 assert.match(q(d.slice(0,1)),/Añade casos/);assert.match(q([...d,[8,0,0,0,1,1]]),/Ninguna regla/);
 assert.throws(()=>q([[8,256,0,0,0,1]]));
 assert.throws(()=>evaluarAlu17({},8,0,1));
});
test('Reconstruye las demostraciones sin consultar el código oculto',()=>{
 const t=taller16();
 assert.match(t('/reconstruye-vm 1 1'),/1640 → 44/);
 assert.match(t('/reconstruye-vm 1'),/44 → 9 → 5 → 1/);
 assert.match(t('/reconstruye-vm 2'),/39 opciones/);
 for(const [i,row]of ejercicios17.ejemplos.entries()){
  const r=ejercicio17(i+1).r;
  assert.deepEqual(r.programa,row.programa);assert.deepEqual(r.cortes,row.cortes);
  for(const [j,obs] of row.historia.entries())assert.deepEqual(ejercicio17(i+1,j).r.siguiente,obs.slice(0,2));
 }
 assert.match(t('/programa-vm 1'),/Alu reconstruida/);
 assert.equal(resolver17([[1,0,3,0],[1,0,2,0]]).r.estado,'incompatible');
 assert.throws(()=>t('/programa-vm []'));assert.throws(()=>t('/reconstruye-vm 99'));
 assert.throws(()=>t('/reconstruye-vm [[256,0,1,2]]'));
 assert.throws(()=>componerCpp17({estado:'pendiente'},'tmp'));
});
test('Se conservan las 1600 reconstrucciones y los dos resúmenes del examen se corresponden',()=>{
 const log=leer('aritmetica/programas.jsonl').trim().split('\n').map(JSON.parse);
 const {stats,shaCpp,shaReferencia,shaPrediccion}=JSON.parse(leer('aritmetica/composicion.json'));
 assert.equal(shaReferencia,shaPrediccion);assert.equal(shaCpp,sha(leer('aritmetica/programas.hpp')));
 assert.equal(stats.programas,log.length);assert.equal(stats.preguntas+stats.reserva,512*log.length);
 assert.equal(stats.unicos,log.filter(p=>p.estado==='único').length);
 assert(log.every(p=>p.fallos===0&&p.cortes.at(-1)===p.compatibles));
 assert.deepEqual(stats,ejercicios17.stats);
});
