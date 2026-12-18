import {destrezas35,usar35,ayudaParalelo35} from './paralelo35.mjs';
import {randomInt} from 'node:crypto';
import {idioma29} from './idioma29.mjs';
import {iniciar35} from './entrenar35.mjs';
import {perfilViaje35,impedimentos35,orientacion35,registrar35,ruta35,guiaViaje35,criterio35} from './proposito35.mjs';
import {perfilCurioso35,duda35,interes35,explorar35,resumen35,preguntaMapa35} from './curiosidad35.mjs';
import {perfilFlujo35,foco35,focoTarea37,ritmo37,cambiarPlazo35,verFlujo35,cortar35,puntosPares35,puntosPractica35,leerControles35,probarCodigo35,tareaCodigo35,nombre35} from './flujo35.mjs';
import {task} from './experiencia.mjs';
import {huecos35} from './dialogo29.mjs';

export const guia35=guiaViaje35+'\n'+ayudaParalelo35+'\n/flujo · /ventana MINUTOS · /soltar · /serie · /flujo ayuda';
const ayudaFlujo=[
 'Solo pruebas nuevas superadas. La recompensa crece +1, +2, +3 y así sucesivamente mientras sigas con la misma tarea dentro del plazo.',
 'Cada éxito renueva la ventana. Un fallo o una repetición no la renuevan. Abrir una idea conserva el plazo. Las ideas, los programas y los lotes llevan rachas propias. /pausa y /soltar cierran todas.',
 'Programa · pide /codigo js suma y luego /probar [[[3,4],7]]. Con otros casos de referencia puedes probar el mismo programa otra vez.',
 'Continuación automática · /serie [[[2,3],5]] | [[[4,5],9]] | [[[7,8],15]] ejecuta tres tandas independientes para una suma. Usa referencias que ya conoces.',
 'Reglas · usa ejemplos y luego aporta controles distintos tras el ajuste. Cada lote cuenta una vez.',
 'Práctica · completa /practicar con 3/3. Un nuevo lote debe superar los tres ejercicios.',
 'Con más continuidad exploro hasta cuatro expresiones por turno y pruebo más reglas en paralelo. Combino reglas incluso sin racha. Al 70 % alcanzo el refuerzo alto. Solo abro los controles si queda una única propuesta compatible.',
 'La atención influye en la próxima pregunta y en las comprobaciones internas de código. Mis pruebas internas no dan puntos.'
].join('\n');
const pausa='El aprendizaje está en pausa. No cambié el registro.';
const avisos=new Set(['/promesa','/condicion','/objetivo','/elegir','/avance','/fallo','/rectificar']);
export function cargar35(p){
 p.viaje35=perfilViaje35(p.viaje35);
 p.flujo35=perfilFlujo35(p.flujo35);
 p.curiosidad35=perfilCurioso35(p.curiosidad35);
 p.destrezas35=destrezas35(p.destrezas35);
 p.revision35=1
}
const atento=s=>!s.hilo23?.escucha&&!s.sesion24?.escucha&&s.hilo23?.preguntas!==false&&s.sesion24?.preguntas!==false;
function bloqueado(p){return impedimentos35(p.viaje35).length>0}
function admitido(p,s){return !p.topics.paused&&atento(s)&&!bloqueado(p)&&!p.viaje35.promesa}
function cambiar(p,nuevos,save){
 const previo=Object.fromEntries(Object.keys(nuevos).map(k=>[k,p[k]]));
 Object.assign(p,nuevos);
 try{save()}catch(e){Object.assign(p,previo);throw e}
}
export function tripulacion35({reloj=Date.now,proyectos=()=>[],semilla=()=>randomInt(1,4294967295)}={}){
 let ronda=null,casos=[],ultimaPregunta='';
 function reset(){ronda=null;casos=[];ultimaPregunta=''}
 function turno(q,p,s,save,cerebro,codigo,ops){
  const n=idioma29(q),cmd=idioma29(q.split(/\s+/)[0]),arg=q.replace(/^\S+\s*/,'').trim();
  if(n==='/nuevo'||n==='/reiniciar-temas confirmar'||/^(?:\/(?:pausa|reanuda)|(?:pausa|reanuda) el aprendizaje)$/.test(n)){reset();return null}
  if(!q.startsWith('/')&&!atento(s))return null;
  const v=p.viaje35,d=p.flujo35;
  if(q.startsWith('/')){const uso=usar35(q,p);if(uso!==null)return uso}
  if(n==='/flujo ayuda'||n==='/flow ayuda')return ayudaFlujo;
  if(/^(?:\/flujo|\/flow|\/recompensa|como (?:va|esta) (?:tu |la )?(?:racha|recompensa|flujo|flow)|estas en flow|cuantos puntos tienes)$/.test(n))return verFlujo35(d,reloj());
  if(n==='/hallazgos')return resumen35(p.curiosidad35);
  if(n==='/ventana')return 'Plazo actual · '+d.minutos+' minutos. Usa /ventana MINUTOS. Un cambio cierra la racha.';
  if(n==='/condicion')return 'Puedes registrar /condicion permiso, rechazo, esenciales, privacidad, riesgo, desacuerdo o pausa. Vigentes en esta meta · '+(v.limites.filter(x=>x.id===v.elegida).map(x=>x.tipo).join(', ')||'ninguna');
  if(n==='/objetivo')return guiaViaje35;
  const ruta=ruta35(q,v);
  if(ruta!==null){
   if(n==='/capitan'||n==='que sigue'||n==='que hacemos hoy'||n==='cual es mi siguiente paso'){
    const f=foco35(d,reloj());
    if(f.tarea&&admitido(p,s)){
      const seguir=continuar(p,f,codigo);
      if(seguir)return 'Sigue abierta la tarea de '+nombre35(f.tarea)+'. '+seguir+'\n\n'+ruta
    }
   }
   return ruta
  }
  if(/^(?:\/curiosidad|que (?:te da curiosidad|quieres investigar|te preguntas|te gustaria descubrir)|tienes (?:alguna )?curiosidad)$/.test(n)){
   if(p.topics.paused)return pausa;
   const ahora=reloj(),f=foco35(d,ahora),h=cerebro?.huecos?.()??[],ideas=admitido(p,s)?proyectos(p,ahora):[];
   const item=admitido(p,s)?codigo?.actual?.():null;
   const programa=item?.programa?.ops?tareaCodigo35(item):(f.tarea?.startsWith('codigo/')?f.tarea:null);
   if(programa&&codigo&&admitido(p,s))ideas.push({tarea:programa,valor:.65,texto:continuar(p,{tarea:programa},codigo)});
   return interes35(p,h.length?h:p.memoria29?huecos35(p.memoria29.mapa):[],f,ideas)
  }
  if(cmd==='/borrar-viaje'){
   if(q!=='/borrar-viaje confirmar')return 'Usa /borrar-viaje confirmar para quitar tus metas, notas, rondas, exploraciones y recompensas del perfil activo. Las copias previas siguen separadas.';
   cambiar(p,{viaje35:perfilViaje35(),curiosidad35:[],flujo35:perfilFlujo35()},save);reset();
   return 'Borré el viaje del perfil activo. Conservé el resto de tu aprendizaje.'
  }
  if(cmd==='/soltar'){
   const f=perfilFlujo35(d);cortar35(f);cambiar(p,{flujo35:f},save);reset();return 'Cerré el foco. La próxima ayuda comprobada empieza en +1.'
  }
  if(cmd==='/ventana'){
   if(p.topics.paused)return pausa;
   const f=perfilFlujo35(d);const texto=cambiarPlazo35(f,/^\d{1,4}$/.test(arg)?Number(arg):NaN);
   cambiar(p,{flujo35:f},save);return texto
  }
  if(avisos.has(cmd)){
   if(p.topics.paused)return pausa;
   const borrador=perfilViaje35(v),f=perfilFlujo35(d);
   const r=registrar35(cmd,arg,borrador);
   const suspender=borrador.elegida!==v.elegida||impedimentos35(borrador).length||borrador.promesa||cmd==='/rectificar';
   if(suspender)cortar35(f);
   cambiar(p,{viaje35:borrador,flujo35:f},save);if(suspender)reset();
   return r
  }
  if(n==='/investiga'||n==='investiga por tu cuenta'||n==='explora por tu cuenta'){
   if(p.topics.paused)return pausa;
   if(bloqueado(p)||v.promesa)return orientacion35(v);
   const copia=perfilCurioso35(p.curiosidad35),mensajes=[];
   const {exploraciones}=ritmo37(d,reloj());
   for(let i=0;i<exploraciones;i++){
    const antes=copia.length,detalle=explorar35(copia);
    if(antes===copia.length){if(!i)mensajes.push(detalle);break}
    const ultima=copia.at(-1);
    mensajes.push(!i?detalle:ultima.id+' · '+ultima.consultas+' mediciones · '+(ultima.inestable?'medición inestable':ultima.mascara?'efecto reproducido':'sin efecto reproducido')+'.');
    if(ultima.inestable)break
   }
   if(copia.length>p.curiosidad35.length)cambiar(p,{curiosidad35:copia},save);
   if(mensajes.length>1)mensajes.unshift('Flow · '+mensajes.length+' exploraciones locales sin puntos.');
   return mensajes.join('\n')
  }
  if(n==='/practicar'||n==='quiero practicar'){
   if(p.topics.paused)return pausa;
   if(bloqueado(p)||v.promesa)return orientacion35(v);
   ronda=iniciar35(semilla());casos=[ronda.texto];return ronda.texto
  }
  if(cmd==='/responder'||(ronda&&/^[abc]$/.test(n))){
   if(p.topics.paused)return pausa;
   if(!ronda)return 'Inicia una ronda con /practicar.';
   const letra=cmd==='/responder'?arg:n;
   if(!/^[abc]$/i.test(letra))return 'Usa /responder A, B o C.';
   const resultado=ronda.responder(letra);
   if(!resultado.final){casos.push(resultado.texto);return resultado.texto}
   const borrador=perfilViaje35(v),f=perfilFlujo35(d);
   borrador.rondas=[...borrador.rondas,resultado.aciertos].slice(-32);
   const pago=puntosPractica35(f,resultado,casos,reloj());reset();
   cambiar(p,{viaje35:borrador,flujo35:f},save);
   return resultado.texto+'\n'+(pago||'Sin recompensa en esta ronda.')+'\n'+criterio35(borrador)
  }
  if(cmd==='/serie'){
   if(!arg)return ayudaFlujo;
   if(p.topics.paused)return pausa;
   if(bloqueado(p)||v.promesa)return orientacion35(v);
   const lotes=arg.split('|').map(x=>x.trim());
   if(lotes.length<2||lotes.length>8)throw Error('Usa entre dos y ocho tandas separadas por |. Consulta /flujo ayuda.');
   const entradas=new Set();
   for(const lote of lotes){
    for(const [x] of leerControles35(lote)){
     const clave=JSON.stringify(x);
     if(entradas.has(clave))throw Error('Se repite una entrada entre las tandas. Revisa la serie antes de empezar.');
     entradas.add(clave)
    }
   }
   const mensajes=[];
   for(const [i,lote]of lotes.entries()){
    const f=perfilFlujo35(p.flujo35);
    if(i&&focoTarea37(f,tareaCodigo35(codigo.actual()),reloj()).tarea!==tareaCodigo35(codigo.actual())){
     mensajes.push('Terminó el plazo. Detuve la serie.');break
    }
    let r;
    try{r=probarCodigo35(f,codigo.actual(),lote,ops,reloj)}
    catch(e){mensajes.push('Detuve la serie en la tanda '+(i+1)+'. '+e.message);break}
    mensajes.push('Tanda '+(i+1)+'/'+lotes.length+' · '+r);
    if(f.logros===p.flujo35.logros){mensajes.push('Detuve la serie. No hubo un nuevo resultado verificado.');break}
    cambiar(p,{flujo35:f},save);
    if(i&&f.racha===1){mensajes.push('La comprobación cruzó el límite de tiempo. Detuve la serie.');break}
   }
   return mensajes.join('\n')
  }
  if(cmd==='/probar'&&arg){
   if(p.topics.paused)return pausa;
   if(bloqueado(p)||v.promesa)return orientacion35(v);
   const f=perfilFlujo35(d),r=probarCodigo35(f,codigo.actual(),arg,ops,reloj);
   if(f.logros!==d.logros)cambiar(p,{flujo35:f},save);return r
  }
  return null
 }
 function continuar(p,f,codigo){
  if(f.tarea?.startsWith('lote/'))return 'Prueba /usar35 '+f.tarea.slice(5)+' [4,1,3] o usa /lote35 para estudiar más tareas.';
  if(f.tarea==='meta/criterio')return criterio35(p.viaje35)+' Usa /practicar para otro ensayo.';
  if(f.tarea?.startsWith('pares/')){
   const nombre=f.tarea.slice(6);
   return duda35(nombre,p.tasks['t_'+nombre])?.texto||'La regla ya tuvo controles. ¿Qué caso límite podría refutarla?'
  }
  if(f.tarea?.startsWith('codigo/')){
   const item=codigo.actual();
   if(!item||tareaCodigo35(item)!==f.tarea)return 'Recupera la misma función con /codigo para seguir contrastándola con controles nuevos.';
   return '¿Se mantiene «'+item.descripcion+'» con ceros, extremos o repeticiones? Usa /probar con otra referencia independiente.'
  }
  return ''
 }
 function pares(q,p,s,save){
  if(!/^ejemplos?\s+/i.test(q))return null;
  const nombre=idioma29(q).match(/^ejemplos? ([a-z][a-z0-9_-]{0,18}) /)?.[1];
  if(!nombre)return null;
  const k='t_'+nombre,bank={...p.tasks},antes=bank[k],r=task(bank,q,p.topics.paused);
  if(r===null||p.topics.paused||!bank[k]||antes===bank[k]||JSON.stringify(antes)===JSON.stringify(bank[k]))return r;
  const f=perfilFlujo35(p.flujo35),despues=bank[k];
  if(despues.disputed||antes&&antes.revisions!==despues.revisions)cortar35(f);
  const pago=(bloqueado(p)||p.viaje35.promesa)?'':puntosPares35(f,nombre,antes,despues,reloj());
  const duda=admitido(p,s)?duda35(nombre,despues):null;
  cambiar(p,{tasks:bank,flujo35:f},save);ronda=null;casos=[];
  return [r,pago,duda?.texto].filter(Boolean).join('\n')
 }
 function mapa(q,p,s,cerebro,respuesta){
  if(!admitido(p,s)||q.startsWith('/')||!cerebro.esMapa()||/[¿?]/.test(q))return respuesta;
  const pregunta=preguntaMapa35(cerebro.huecos()[0]);
  if(!pregunta||pregunta===ultimaPregunta)return respuesta;
  ultimaPregunta=pregunta;
  return respuesta+'\n'+pregunta
 }
 function codigoNuevo(item,p,save){
  if(!item||p.topics.paused)return;
  ronda=null;casos=[];
 }
 return {turno,pares,mapa,codigoNuevo,reset}
}
