import test from 'node:test';
import assert from 'node:assert/strict';
import {registroActivo40,informeActivo40} from '../app/experimento40.mjs';
import {taller40} from '../app/taller40.mjs';
import {computar40} from '../app/lenguaje40.mjs';
import {runInNewContext} from 'node:vm';
import {crearInvestigador} from '../app/activo40.mjs';

test('El experimento conserva externa la fuente de respuestas y distingue tres alternativas',()=>{
 const m=crearInvestigador();
 const r=m.resolver({ajuste:[1,2,3,4,5,6].map(v=>[[v],v]),arboles:[['f',0],['f',1],['f',5]]},x=>x.reduce((a,b)=>a+b,0));
 assert.equal(r.estado,'propuesta');assert.equal(r.experimentos.length,1);assert.deepEqual(r.a,['f',5]);
 assert.equal(m.resolver({ajuste:[1,2,3,4,5,6].map(v=>[[v],v]),arboles:[['f',0],['f',1]]}).estado,'sin_evidencia')
});
test('Las mediciones almacenadas reproducen el programa elegido para cada duda confirmada',()=>{
 let n=0;
 for(let k=1;k<=7205;k++){
  const caso=registroActivo40(k);
  if(!caso.a)continue;
  n++;for(const {x,y} of caso.pasos)assert.equal(computar40(caso.a,x),y);
 }
 assert.match(informeActivo40(),new RegExp('Recuperé '+n+' de 7205'));
 assert.equal(registroActivo40(7206),null)
});
test('Las reglas que se acreditaron se consultan y exportan sin alterar el perfil',()=>{
 const t=taller40(),p={topics:{paused:false}},copia=structuredClone(p);
 let i=1;while(i<=7205&&!registroActivo40(i).a)i++;
 const x=[2,-4,9,11],a=registroActivo40(i).a;
 const esperado=computar40(a,x);
 assert.match(t.turno('/experimento40 '+i,p),/confirmada/);
 assert.match(t.turno('/aplicar40 E'+i+' '+JSON.stringify(x),p),new RegExp('= '+esperado+'$'));
 assert.equal(runInNewContext(t.turno('/herramienta40 E'+i,p)+'\nprograma40('+JSON.stringify(x)+')'),esperado);
 assert.deepEqual(p,copia)
});
test('La medición en el taller requiere una hipótesis y respeta la pausa',()=>{
 const t=taller40(),p={topics:{paused:false}};
 assert.match(t.turno('/medir40',p),/inventar/);
 const orden='/inventar '+JSON.stringify({ajuste:[1,2,3,4,5,6].map(v=>[[v],v])});
 t.turno(orden,p);
 assert.match(t.turno('/medir40',p),/Prueba|sondas/);
 p.topics.paused=true;assert.match(t.turno('/medir40 B1',p),/pausa/);
 p.topics.paused=false;
 assert.match(t.turno('/medir40 B1',p),/Medición|sondas/);
 assert.equal(p.inventos40,undefined)
});
