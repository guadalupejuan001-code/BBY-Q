// El interés decide a qué dedicar una prueba. La recompensa de X se calcula por separado.
import {preguntar35} from './experiencia.mjs';
import {fichas35,investigar35} from './imaginacion35.mjs';
import {idioma29} from './idioma29.mjs';
import {impedimentos35,orientacion35,activa35} from './proposito35.mjs';

export function perfilCurioso35(d){
 if(d===undefined)return [];
 const seen=new Set(),bad=()=>{throw Error('Registro de curiosidad incompatible. No cambié el perfil.')};
 if(!Array.isArray(d)||d.length>fichas35.length)bad();
 return d.map(r=>{
   if(!r||!fichas35.includes(r.id)||seen.has(r.id)||!Number.isInteger(r.mascara)||r.mascara<0||r.mascara>15||
    !Number.isInteger(r.consultas)||r.consultas<1||r.consultas>120||typeof r.inestable!=='boolean'||r.inestable&&r.mascara)bad();
   seen.add(r.id);return {id:r.id,mascara:r.mascara,consultas:r.consultas,inestable:r.inestable}
 })
}
function familia(k){return k.slice(3).split('-')[0].replace(/^I\d+$/,'I')}
export function proxima35(d){
 const vistos=new Set(d.map(e=>e.id)),libres=fichas35.filter(id=>!vistos.has(id));
 if(!libres.length)return null;
 const grupos=new Set(d.map(e=>familia(e.id)));
 // Tras un hallazgo reproducido se prueba otra expresión emparentada.
 // Cada cuarta elección se reserva a otra familia cuando está disponible.
 const previa=d.at(-1);
 if(previa?.mascara&&d.length%4!==3){
  const afines=libres.filter(id=>familia(id)===familia(previa.id));
  if(afines.length)return {id:afines[0],razon:'El resultado de '+previa.id+' se repitió. Quiero comprobar qué cambia en una expresión relacionada.'}
 }
 const id=libres.find(k=>!grupos.has(familia(k)))||libres[0];
 return {id,razon:'Quiero probar una expresión aún sin estudiar, variando una sola entrada a la vez.'}
}
export function explorar35(d){
 const paso=proxima35(d);
 if(!paso)return 'Ya examiné las '+fichas35.length+' expresiones del grupo. Sin datos nuevos detengo la exploración.';
 const r=investigar35(paso.id),mascara=r.cambios.reduce((m,i)=>m|(1<<i),0);
 d.push({id:paso.id,mascara,consultas:r.consultas,inestable:r.inestable});
 return paso.razon+'\n'+r.texto+'\n'+r.consultas+' mediciones internas. Esto no cuenta como una ayuda a X.'
}
export function resumen35(d){
 const reproducidos=d.filter(x=>x.mascara).length;
 return ['Exploración local de Genesis · '+d.length+'/'+fichas35.length+' expresiones. Efectos reproducidos en '+reproducidos+'.',
   ...d.slice(-6).map(r=>r.id+' · '+(r.inestable?'medición inestable':!r.mascara?'sin efecto reproducido':'cambios al variar la posición '+[1,2,3,4].filter(i=>r.mascara&(1<<(i-1))).join(', ')))].join('\n')
}
export function preguntaMapa35(x){
 if(!x)return '';
 const sujetos=x.relevantes.slice(0,3).join(', ');
 return '¿Funciona '+x.parte+'? '+(x.choque?'Hay un fallo declarado. ':'')+'Su estado ayudaría a revisar '+sujetos+'. Puedes decir «'+x.parte+' está operativo» o «'+x.parte+' está detenido».'
}
export function duda35(nombre,t){
 if(!t||t.disputed||t.active)return null;
 const p=preguntar35(t);
 if(!p)return null;
 const {a,b,tipo,grupos,peor,alternativas}=p;
 // Ante información que no alcanza para ajustar una regla, evitar un bucle de consultas.
 if(tipo==='explorar'&&t.train.length>=8&&!grupos)return null;
 const detalle=tipo==='separar'?'Comparo '+grupos+' comportamientos. Entre las predicciones están '+alternativas.join(', ')+'. Máximo de grupos que seguirían en pie · '+peor+'.':
 tipo==='contrastar'?'Ya fijé mi predicción. '+(t.test.length===2?'Falta un control nuevo.':'Faltan '+(3-t.test.length)+' controles nuevos.')+' Usa una referencia independiente.':
 'Quiero variar las entradas antes de elegir una regla.';
 return {tarea:'pares/'+nombre,ganancia:tipo==='contrastar'?.75:tipo==='separar'?1-peor/grupos:.25,
   texto:'¿Qué devuelve «'+nombre+'» para ('+a+', '+b+')? '+detalle+'\nResponde con «ejemplo '+nombre+' '+a+' '+b+' RESULTADO».'}
}
const preguntas={
 criterio:'¿Qué tendría que observar para reconocer que una optimización que resuelve más pasos en realidad te hace perder tiempo? Podemos probarlo con /practicar.',
 tecnologia:'Si mañana no pudieras consultarme, ¿qué parte de tu herramienta te costaría más reconstruir? Probemos esa parte en una copia.',
 tiempo:'¿Qué tarea repetirás tantas veces que valga la pena automatizarla? Midamos el tiempo total antes de cambiarla.',
 recursos:'¿Qué parte del proyecto seguiría funcionando un mes con los recursos que ya tienes?',
 tripulacion:'¿Qué le gustaría conseguir a cada persona aunque eligiera otro rumbo? Habría que escuchar su respuesta antes de asignarle un papel.',
 vida:'¿Cómo comprobaríamos que la mejora beneficia a otros y no traslada el problema a otro lugar?'
};
export function interes35(p,huecos,estado,proyectos=[]){
 const v=p.viaje35,m=activa35(v),f=estado,agenda=[];
 if(impedimentos35(v).length||v.promesa)return orientacion35(v);
 const agregar=(tarea,base,texto)=>agenda.push({tarea,valor:base+(f.tarea===tarea?f.atencion:0),texto});
 for(const x of proyectos)agregar(x.tarea,x.valor,x.texto);
 const ultima=v.historia.filter(e=>e.id===m.id).at(-1);
 const pregunta=ultima?orientacion35(v):preguntas[m.id]??('Para «'+m.meta+'», ¿qué observación te haría cambiar de idea? Prueba prevista · '+m.prueba);
 if(m.id!=='explorar')agregar('meta/'+m.id,.55,pregunta);
 const foco=idioma29(m.meta+' '+m.paso+' '+m.prueba);
 for(const k of Object.keys(p.tasks).slice(0,32)){
  if(!/^t_[a-z][a-z0-9_-]{0,18}$/.test(k))continue;
  const nombre=k.slice(2),d=duda35(nombre,p.tasks[k]);
  if(d)agregar(d.tarea,.35+.55*d.ganancia+(foco.includes(nombre)?.3:0),d.texto)
 }
 for(const x of huecos.slice(0,10)){
  const afin=x.relevantes.some(s=>foco.includes(idioma29(s)));
  agregar('mapa',.58+Math.min(.18,.05*x.relevantes.length)+(x.choque?.16:0)+(afin?.25:0),preguntaMapa35(x))
 }
 const nueva=proxima35(p.curiosidad35);
 if(nueva)agregar('meta/explorar',m.id==='explorar'?1.1:.18,nueva.razon+' ¿Qué entradas de '+nueva.id+' alteran la salida? Usa /explorar.');
 const elegida=agenda.sort((a,b)=>b.valor-a.valor)[0];
 if(!elegida)return 'Se agotaron las preguntas disponibles. Puedes elegir otra meta con /viaje.';
 return (elegida.tarea===f.tarea&&f.atencion>0?'Sigo con la misma tarea por las ayudas recientes. ':'')+elegida.texto
}
