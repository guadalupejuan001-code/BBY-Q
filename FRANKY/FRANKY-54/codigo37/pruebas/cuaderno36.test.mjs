import test from 'node:test';
import assert from 'node:assert/strict';
import {guiaLocal36,perfil36,demo36} from '../app/cuaderno36.mjs';
import {cargar35} from '../app/tripulacion35.mjs';
import {mediciones36,presupuesto36} from '../app/medidas36.mjs';
function chat(){
 const perfil={topics:{paused:false},cuaderno36:perfil36()},hilo={};
 cargar35(perfil);
 let guia=guiaLocal36(),saved=0,fallo=false;
 const send=q=>guia.turno(q,perfil,hilo,()=>{if(fallo)throw Error('Sin espacio');saved++});
 return {send,perfil,hilo,n:()=>saved,fail:()=>fallo=true,abrir:()=>{
  perfil.cuaderno36=perfil36(JSON.parse(JSON.stringify(perfil.cuaderno36)));guia=guiaLocal36()
 }}
}
function ejemplo(){
 const a=chat();
 a.send('Tengo una idea, pero no sé cómo hacerla realidad.');
 a.send('Quiero que mi barco sea una base autosuficiente.');
 a.send('Almacenamiento');
 a.send('Somos 6 personas. Tenemos 500 GB libres para 30 días');
 a.send('Creo que generamos 2 GB por persona al día');
 return a
}
test('36 · Datos declarados, supuestos e incertidumbre separados',()=>{
 const a=ejemplo(),s=a.send('/cuaderno');
 assert.match(s,/Supuesto/);assert.match(s,/360 GB/);assert.match(s,/140 GB/);
 a.send('Falta saber cuánto pesan los vídeos');
 assert.match(a.send('sigamos'),/Por resolver/);assert.equal(a.perfil.flujo35.puntos,0)
});
test('36 · Un escenario contrafactual no afecta al perfil',()=>{
 const a=ejemplo(),antes=JSON.stringify(a.perfil);
 assert.match(a.send('¿Y si somos 10?'),/Faltarían 100 GB/);
 assert.equal(antes,JSON.stringify(a.perfil));assert.match(a.send('/cuaderno'),/360 GB/)
});
test('36 · Un dato incompatible pide aclaración y una corrección recalcula',()=>{
 const a=ejemplo();assert.match(a.send('Tenemos 900 GB libres'),/discrepan/);
 assert.match(a.send('Corrijo, tenemos 600 GB libres'),/Quedarían 240 GB/);
 assert.match(a.send('/cuaderno'),/6 personas × 30 días/)
});
test('36 · El control anterior no se reescribe al refutar una hipótesis',()=>{
 const a=ejemplo();assert.match(a.send('Hoy medimos 18 GB'),/falló por 6 GB/);
 assert.match(a.send('/cuaderno'),/falló por 6/);
 assert.match(a.send('Corrijo, son 3 GB por persona al día'),/Faltarían 40 GB/);
 assert.match(a.send('/control-dia 18 GB'),/Coincide/);a.abrir();
 const s=a.send('/cuaderno');assert.match(s,/falló por 6 GB/);assert.match(s,/Coincide en este día/);assert.match(s,/540 GB/)
});
test('36 · Corrección por número y separación histórica de los textos',()=>{
 const a=chat();a.send('/idea Estudiar la pintura');a.send('/hecho usamos lino');
 a.send('/corrijo 2 usamos papel');a.abrir();assert.doesNotMatch(a.send('/cuaderno'),/lino/);
 assert.match(a.send('/historia-idea'),/reemplazada/);assert.match(a.send('/corrijo 2 usamos tabla'),/nota vigente/);
 assert.match(a.send('/corrijo 1 otra meta'),/nota vigente/)
});
test('36 · Transferencia del enfoque elegido a un título próximo y borrado reversible del efecto',()=>{
 const a=chat();const q='/idea Crear la red de copistas de estrella fugaz';
 a.send(q);a.send('Me refiero a la tripulación');a.abrir();
 assert.match(a.send(q+' azul'),/corrección anterior/);
 assert.match(a.send('/cuaderno'),/organización humana/);
 a.send('/borrar-idea 1 confirmar');assert.doesNotMatch(a.send('/cuaderno'),/corrección local/)
});
test('36 · Cierre, recuperación y aislamiento de cantidades entre ideas',()=>{
 const a=ejemplo();a.send('/idea Estimar energía');
 a.send('/enfoque energia');assert.match(a.send('Tenemos 12 kWh disponibles y gastamos 750 Wh por día'),/Cuántos días/);
 assert.match(a.send('15 días'),/Quedarían 750 Wh\./);
 assert.doesNotMatch(a.send('/cuaderno'),/500 GB/);a.send('/cerrar-idea');a.abrir();
 assert.match(a.send('/retomar-idea 1'),/140 GB/);
 assert.equal(a.send('/nuevo'),null);assert.match(a.send('/cuaderno'),/no hay una idea/)
});
test('36 · La pausa y el modo de escucha no generan entradas',()=>{
 const a=ejemplo(),i=a.n();a.perfil.topics.paused=true;
 for(const s of ['/idea prueba','/hecho dos','/creo esto','/control-dia 11 GB','/investiga windows'])assert.match(a.send(s),/pausa/);
 a.perfil.topics.paused=false;a.hilo.sesion24={escucha:true};assert.equal(a.send('Creo que me falta confianza.'),null);
 assert.equal(a.n(),i)
});
test('36 · Protección de memoria y rollback si el guardado falla',()=>{
 const a=ejemplo(),antes=JSON.stringify(a.perfil);
 for(const s of ['/hecho contraseña inventada','/idea correo de prueba','/creo https://ejemplo.invalid','/hecho contraseña \u001b[31m'])assert.throws(()=>a.send(s));
 a.fail();assert.throws(()=>a.send('Corrijo, ahora somos 8'),/Sin espacio/);
 assert.equal(JSON.stringify(a.perfil),antes)
});
test('36 · Sin respuesta inventada para un proyecto abierto',()=>{
 const a=chat();assert.match(a.send('/idea Un velero para observar el atardecer'),/primera prueba/);
 assert.match(a.send('Funcionaría si puedo dibujar desde cubierta'),/criterio|Criterio/);
 assert.match(a.send('Ponlo a prueba'),/maqueta/);
 assert.equal(a.send('/medir'),null);assert.equal(a.send('/investiga'),null);
 assert.equal(a.send('/supuesto ejemplo'),null)
});
test('36 · Foco y referencias útiles en una investigación de Windows',()=>{
 const a=chat();a.send('/idea Quiero comparar los pasos de REVERSE Windows');a.send('/enfoque rendimiento');
 assert.match(a.send('Ponlo a prueba'),/wim/);assert.match(a.send('/fuentes-idea'),/IR-209/);
 const i=a.n();a.send('/probar-idea');assert.equal(i,a.n());
 a.perfil.viaje35.promesa='Revisar el resultado anterior';
 assert.doesNotMatch(a.send('/investiga windows'),/Analicé dos trazas/)
});
test('36 · No se activa una investigación en una conversación ordinaria',()=>{
 const a=chat();
 for(const s of ['Buenos días','¿Qué aprendiste de OpenCode?','Tenía una pregunta','/nuevo','/capitan','/flujo','/defensa','/inversa R32'])assert.equal(a.send(s),null);
 a.send('Tengo una idea');a.send('solo escúchame');assert.equal(a.send('Estoy pensando'),null);
 assert.equal(a.n(),0)
});
test('36 · Las cantidades de equipo y por persona se tratan de forma distinta',()=>{
 const a=chat();a.send('/idea 20 GB para 5 días y 3 personas');
 assert.match(a.send('/hecho 4 GB al día'),/sin margen/);
 assert.match(a.send('¿Y si somos 30?'),/sin margen/);
 assert.match(a.send('¿Y si fueran 4 GB por persona al día?'),/Faltarían 40 GB/)
});
test('36 · Los presupuestos usan la unidad decimal y binaria correcta',()=>{
 const a=chat();a.send('/idea 1 GiB disponible para 4 días');
 assert.match(a.send('256 MiB diarios'),/sin margen/);
 assert.match(a.send('¿Y si nos quedan 1 GB?'),/Faltarían/);
 assert.match(a.send('¿Y si son 0,25 GiB diarios?'),/sin margen/);
 assert.match(a.send('¿Y si son 500 Wh al día?'),/cantidad compatible/)
});
test('36 · Se rechazan entradas imprecisas o sin escala compatible',()=>{
 for(const s of ['2 Gb','1 GB por hora','20 MB/s','-1 GB','0 días','3 kWh por persona','500 MB cada 7 días','3,0000009 GB'])assert.throws(()=>mediciones36(s),Error,s);
 assert.throws(()=>perfil36({actual:8,proxima:1,ideas:[]}));
 const a=ejemplo();assert.throws(()=>a.send('/control-dia 4 kWh'));assert.throws(()=>a.send('/hecho 2 GB libres y 3 GB disponibles'));
});
test('36 · Presupuesto exterior a los ejemplos de la conversación',()=>{
 for(let i=1;i<=120;i++){
  const dias=1+i%61,personas=2+i%20,tasa=i*3,espacio=i*128;
  const f={notas:[{id:1,tipo:'dato',texto:personas+' personas, '+dias+' días, '+tasa+' MiB por persona al día y '+espacio+' MiB libres'}]};
  const r=presupuesto36(f,'archivo');assert.equal(BigInt(r.resto),BigInt(espacio-dias*personas*tasa)*1048576n*1000000n)
 }
});
test('36 · La demostración se reproduce sin estado compartido',()=>{
 assert.equal(demo36(),demo36());assert.match(demo36(),/La previsión falló por 6/)
});

test('36 · La experiencia del barco separa la tripulación del papel de la IA',()=>{
 const a=chat();a.send('Tengo una idea');a.send('Quiero que mi barco sea una base autosuficiente');
 assert.match(a.send('mi tripulación será humana xD'),/será humana/);
 assert.match(a.send('que funcione sin internet'),/sin conexión/);
 assert.match(a.send('quiero poder leer un manual'),/tu criterio/i);
 assert.match(a.send('/cuaderno'),/tripulación será humana/i);
 assert.match(a.send('¿Cómo lo probamos?'),/No tengo una medición/);
 assert.match(a.send('/fuentes-idea'),/IR-315/)
});
