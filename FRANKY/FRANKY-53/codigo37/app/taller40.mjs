import {registroActivo40,informeActivo40} from './experimento40.mjs';
import {crearInvestigador,reservada} from './activo40.mjs';
const investigador=crearInvestigador();
// La búsqueda sólo recibe el ajuste. La validación aplica un único programa
// fijado de antemano y jamás devuelve las etiquetas al motor de búsqueda.
import {resolver40} from './sintesis40.mjs';
import {pregunta40} from './dudas40.mjs';
import {pares40} from './inventar40.mjs';
import {computar40,exportar40,forma40,validar40} from './lenguaje40.mjs';
import {espacio40} from './espacio40.mjs';
import {campana40} from './investigacion40.mjs';
import {memoriaBanco40,estadoBanco40,buscarBanco40,evidencia40} from './banco40.mjs';
import {registro37,entrada37,deFila37,huella} from './registro37.mjs';
import {habilitado37} from './investigacion37.mjs';
import {ritmo37} from './ritmo40.mjs';
import {bajoRevision39} from './criterio39.mjs';

const json=JSON.stringify;
const ejemplo='{"ajuste":[[[-6,2],-1],[[4,0,-11,2],-2],[[-3],0],[[8,4,7],22],[[10,0,6,-4,2],17],[[-6,-4,-1,1],-7]]}';
const controles='[[[8,2],13],[[4,-9,3],1],[[7,7,-1],16]]';
export const ayuda40=[
 'FRANKY 53 · Taller de programas para listas de enteros',
 '/ingenio · Revisa el banco, tus herramientas y la investigación en curso.',
 '/experimento40 1 · Inspecciona el resultado posterior de la duda 1. /medir40 activa un experimento en el taller.',
 '/duda40 1 · Compara dos programas que coincidían en el ajuste y discrepan al extrapolar.',
 '/espacio ejemplo · Deduce una transformación y trasládala a otro origen.',
 '/inventar '+ejemplo,
 'Usa de 6 a 32 pares [lista,resultado]. Cada lista admite hasta 64 enteros entre −512 y 512.',
 '/investigar40 · Inspecciona hipótesis y alternativas. Añade un par de ajuste con /investigar40 [lista,resultado].',
 '/validar40 '+controles,
 'Este paso contrasta la hipótesis fija con 3 a 32 entradas nuevas. Guarda las herramientas verificadas y las huellas de los casos comprobados, incluso si fallan. No otorga puntos personales.',
 '/aplicar40 I1 [4,1,-2] · Usa un invento propio. Los identificadores B corresponden al banco.',
 '/herramienta40 I1 · Muestra el código JavaScript de programa40(xs).',
 '/transferir40 I1 {"ajuste":[…]} · Prueba la regla y sus variantes en otra tarea.',
 '/ensayo40 · Ejecuta el ejemplo en memoria sin tocar tu perfil. /nuevo descarta el ensayo en curso.'
].join('\n');

// Se conservan /inventar nombre PARES y /espacio acción del repertorio anterior.
export function esOrden40(q){
 return /^\/(?:ayuda40|ensayo40|ingenio|medir40|experimento40|duda40|investigar40|transferir40|validar40|herramienta40|aplicar40)(?:\s|$)/i.test(q)||
  /^\/inventar(?:$|\s+[{\[])/i.test(q)||/^\/espacio(?:$|\s+(?:[{\[]|(?:ayuda|ejemplo)$))/i.test(q)
}
const exigir=(ok,m)=>{if(!ok)throw Error(m)};
const claves=pares=>pares.map(([x])=>entrada37(x));
const maximo=64;
const sello=(a,ajuste,control)=>huella([a,ajuste,control]);
export function validarInventos40(p){
 if(p.inventos40===undefined)return;
 const fallo='Inventos incompatibles. Se conservó el perfil anterior.';
 const reg=registro37(p.reserva37),vistos=new Set(),previos=new Set();
 exigir(Array.isArray(p.inventos40)&&p.inventos40.length<=maximo,fallo);
 for(const f of p.inventos40){
  exigir(f&&Object.keys(f).length===4&&Array.isArray(f.ajuste)&&f.ajuste.length>=6&&f.ajuste.length<=32&&
   Array.isArray(f.control)&&f.control.length>=3&&f.control.length<=32,fallo);
  const a=validar40(f.a),k=huella(a),ids=[...f.ajuste,...f.control];
  exigir(!vistos.has(k)&&new Set(ids).size===ids.length&&ids.every(reg.vista)&&!f.control.some(x=>previos.has(x))&&
   f.sello===sello(a,f.ajuste,f.control),fallo);
  vistos.add(k);
  for(const x of ids)previos.add(x)
 }
}
function buscar(p,id){
 exigir(/^[BIE][1-9]\d{0,6}$/i.test(id),'Usa un identificador como B1 o I1. Consulta /ingenio.');
 id=id.toUpperCase();
 const a=id[0]==='E'?registroActivo40(Number(id.slice(1)))?.a:id[0]==='I'?p.inventos40?.[Number(id.slice(1))-1]?.a:buscarBanco40(id);
 exigir(a,'No encuentro esa herramienta. Consulta /ingenio.');
 return validar40(a)
}
function pendientes(p){
 const ids=new Set();
 for(const f of p.cuaderno36?.ideas??[])for(const e of f.estudios??[]){
  if(e.estado==='pendiente')for(const r of e.control)ids.add(deFila37(r))
 }
 return ids
}
function publicar(p,registro,ficha,save){
 const antes={reserva37:p.reserva37,inventos40:p.inventos40};
 p.reserva37=registro.exportar();
 if(ficha)p.inventos40=[...(p.inventos40??[]),ficha];
 try{save()}catch(e){
  for(const [k,v] of Object.entries(antes)){
   if(v===undefined)delete p[k];else p[k]=v
  }
  throw e
 }
}
function describir(h,detalle=false){
 if(!h)return 'Inicia una búsqueda con /inventar. Usa /ayuda40 para ver un ejemplo.';
 const {r,ajuste,origen,cautela}=h;
 const texto=[r.a?'Hipótesis '+r.estado+' · '+r.forma+' · '+r.via+'.':'Sin hipótesis compatible con todos los ejemplos.',
  ajuste.length+' ejemplos de ajuste · '+r.propuestas+' propuestas examinadas · '+r.exactas+' compatibles retenidas.'];
 if(origen)texto.push(r.via==='transferencia'?'Adapté la estructura de '+origen+'.':
  r.via==='memoria'?'Reutilicé '+origen+' sin cambios.':'Probé '+origen+' y la búsqueda no eligió una transferencia.');
 const historial=r.a&&evidencia40(r.a);
 if(historial)texto.push('Este programa resolvió '+historial.aciertos+' de '+historial.tareas+' tareas en el laboratorio. Aún falta validarlo aquí.');
 if(cautela)texto.push('Esta fórmula ya falló en otro lote. Mantengo la alerta y exijo controles nuevos.');
 if(detalle)texto.push('Fases · '+r.fases.join(' → ')+'. Descarté '+r.refutadas+' en el contraste interno. Esa prueba sigue siendo parte del ajuste.');
 if(r.contraste&&!h.sonda.length){
  texto.push('La entrada que distingue dos reglas ya está reservada. Añade un ejemplo diferente con /investigar40.')
 }else if(r.contraste){
  const c=r.contraste;
  texto.push('Con '+json(c.entrada)+' predigo '+c.predicciones[0]+', pero '+forma40(c.alternativa)+' predice '+c.predicciones[1]+'.',
   'Puedes aportar su resultado con /investigar40 ['+json(c.entrada)+',resultado]. Esta entrada queda fuera de la validación.')
 }else if(r.a)texto.push('No encontré un desacuerdo entre las alternativas examinadas en las sondas disponibles. Esto no demuestra que sea la única regla.');
 texto.push(r.a?'Para comprobar la hipótesis sin reajustarla usa /validar40 con al menos tres entradas inéditas.':'Revisa las salidas o aporta otro caso con /investigar40.');
 return texto.join('\n')
}

export function taller40({reloj=Date.now}={}){
 let actual=null,campana=null,minutos;
 const expuestas=new Set(),tareas=new Set();
 function borrar(){actual=null;campana=null;expuestas.clear();tareas.clear()}
 function exponer(ids){
  exigir(expuestas.size+ids.length<=16384,'Sesión completa. Usa /nuevo para comenzar otro ensayo.');
  for(const x of ids)expuestas.add(x)
 }
 function proponer(p,ajuste,origen){
  pares40(ajuste);
  const ids=claves(ajuste),reservadas=pendientes(p),reg=registro37(p.reserva37);
  const controles=new Set([...(p.inventos40??[]),...(p.inventos52??[])].flatMap(f=>f.control));
  exigir(!ids.some(x=>reservadas.has(x)||reg.refutada(x)||controles.has(x)),'El ajuste contiene un control reservado o ya utilizado. Emplea otros ejemplos.');
  const ahora=reloj(),ventana=p.flujo35?.minutos??180;
  if(!campana||minutos!==ventana){
   minutos=ventana;campana=campana40({minutos});tareas.clear()
  }
  const plan=campana.plan(ahora),capacidad=Math.max(plan.capacidad,p.flujo35?ritmo37(p.flujo35,ahora).capacidad:6);
  const memoria=origen?[buscar(p,origen)]:[
   ...(p.inventos40??[]).slice().reverse().map(f=>f.a),...plan.memoria,...memoriaBanco40()
  ].slice(0,capacidad);
  const r=resolver40(ajuste,{memoria,capacidad,transferir:!!origen,apoyo:origen?null:plan.apoyo});
  const k=r.contraste&&entrada37(r.contraste.entrada);
  const sonda=k&&!reservadas.has(k)&&!reg.vista(k)?[k]:[];
  exponer(ids.concat(sonda));
  const firma=huella(ids.slice().sort());
  if(!tareas.has(firma)&&tareas.size<128){
   campana.registrar([r],ahora);tareas.add(firma)
  }
  actual={r,ajuste,origen,sonda,cautela:r.a&&bajoRevision39(p.criterio39,r.a)};
  return describir(actual)
 }
 function validar(p,raw,save){
  exigir(actual?.r.a,'No hay una hipótesis fija. Usa /inventar primero.');
  const {r,ajuste,sonda}=actual,previas=p.inventos40??[];
  const control=pares40(JSON.parse(raw),3),ids=claves(control);
  const reservadas=pendientes(p),reg=registro37(p.reserva37),usadas=claves(ajuste);
  exigir(!usadas.concat(sonda).some(x=>reservadas.has(x)),'El cuaderno reservó una entrada durante el ensayo. Inicia un ajuste con otros ejemplos.');
  exigir(!ids.some(x=>expuestas.has(x)||reservadas.has(x)||reg.vista(x)),'Alguna entrada ya se usó o está reservada. Usa controles inéditos.');
  const repetida=previas.findIndex(f=>huella(f.a)===huella(r.a));
  exigir(repetida<0,'Esta herramienta ya está guardada como I'+(repetida+1)+'.');
  exigir(previas.length<maximo,'El registro de inventos está lleno. Conservé tus herramientas.');
  const acierta=(a,[x,y])=>{try{return computar40(a,x)===y}catch{return false}};
  const aciertos=control.filter(par=>acierta(r.a,par)).length;
  const fallo=aciertos!==control.length;
  // Una alternativa puede impedir la aceptación, pero nunca reemplaza a la elegida.
  const duda=!fallo&&r.contraste&&control.every(par=>acierta(r.contraste.alternativa,par));
  const a=validar40(r.a);
  const ficha=fallo||duda?null:{a,ajuste:usadas,control:ids,sello:sello(a,usadas,ids)};
  reg.anotar(usadas.concat(sonda));reg.anotar(ids,fallo);
  publicar(p,reg,ficha,save);
  actual=null;
  const total=aciertos+'/'+control.length+' controles inéditos. ';
  if(fallo)return total+'Hipótesis refutada. No la reajusté ni guardé y no reutilizaré esos controles.';
  if(duda)return total+'La alternativa también acertó. Sigue siendo ambigua. No guardé una herramienta.';
  const id='I'+(previas.length+1);
  return total+'Guardé '+id+' · '+r.forma+'. La evidencia es local. Sin puntos personales. Usa /aplicar40 '+id+' [4,1,-2] o /herramienta40 '+id+'.'
 }
 function turno(q,p,s={},save){
  if(!esOrden40(q))return null;
  const [orden]=q.split(/\s+/),cmd=orden.toLowerCase(),raw=q.slice(orden.length).trim();
  if(cmd==='/ayuda40')return ayuda40;
  if(cmd==='/ingenio'){
   const propias=p.inventos40??[];
   return [estadoBanco40(),'Herramientas personales verificadas · '+propias.length+'.',
    ...propias.map((f,i)=>'I'+(i+1)+' · '+forma40(f.a)+' · '+f.control.length+' controles.'),
    'Investigaciones distintas en esta sesión · '+tareas.size+'.',
    actual?describir(actual):'Sin investigación activa. Usa /ayuda40.'].join('\n')
  }
  if(s.hilo23?.escucha||s.sesion24?.escucha)return 'Te escucho. El taller está en pausa.';
  if(cmd==='/experimento40')return informeActivo40(raw);
  if(cmd==='/duda40')return pregunta40(raw);
  if(cmd==='/ensayo40')return ensayo40();
  if(cmd==='/espacio')return espacio40(q);
  try{
   if(cmd==='/herramienta40')return exportar40(buscar(p,raw));
   if(cmd==='/aplicar40'){
    const [id]=raw.split(/\s+/),a=buscar(p,id),x=JSON.parse(raw.slice(id.length)),y=computar40(a,x);
    exponer([entrada37(x)]);
    return id.toUpperCase()+' · '+forma40(a)+' = '+y
   }
   if(!habilitado37(p))return 'La investigación está en pausa. Conservé tu perfil.';
   if(cmd==='/medir40'){
    exigir(actual,'Usa /inventar con los ejemplos de tu tarea primero.');
    const {r,ajuste}=actual;
    exigir(r.candidatas.length>0,'Sin hipótesis. Aporta ejemplos antes de medir.');
    const instrumento=raw?buscar(p,raw):null;
    const prev=registro37(p.reserva37),bloqueadas=pendientes(p),ensayadas=[];
    const medir=x=>{
     const k=entrada37(x);
     if(prev.vista(k)||bloqueadas.has(k)||expuestas.has(k))return reservada;
     if(!instrumento)return null;
     ensayadas.push(k);
     return computar40(instrumento,x)
    };
    const resultado=investigador.resolver({ajuste,arboles:r.candidatas.map(o=>o.a)},medir);
    if(resultado.pregunta){
     const x=resultado.pregunta;
     exponer([entrada37(x)]);
     return 'Prueba '+json(x)+' en una fuente independiente. Para aportar el valor observado usa /investigar40 ['+json(x)+',resultado]. Ese ejemplo será de ajuste.'
    }
    exponer(ensayadas);
    const salida=resultado.pasos.map((p,i)=>'Medición '+(i+1)+' · '+json(p.x)+' dio '+p.y+' · '+p.antes+' → '+p.despues+' comportamientos.');
    if(resultado.a){
     const a=resultado.a;
     salida.push('Hipótesis resultante · '+forma40(a)+'.');
     if(ensayadas.length){
      const ajustado=ajuste.concat(resultado.experimentos.map(({x,y})=>[x,y]));
      if(ajustado.length<=32){
       actual={...actual,ajuste:ajustado,origen:'',sonda:[],cautela:bajoRevision39(p.criterio39,a),
         r:{...r,a,via:'medición con '+raw,estado:'provisional',forma:forma40(a),contraste:null,exactas:1,candidatas:[{a,via:'medición'}]}};
       salida.push('Simulación de práctica con '+raw+'. Verifica con datos independientes mediante /validar40. Sin puntos.');
      }else{actual=null;salida.push('Exceso de ejemplos para un ensayo personal. Cierro la práctica sin guardar.')}
     }else salida.push('Las sondas disponibles no separaron más alternativas. Falta validación independiente.');
    }else{
     salida.push('Estado · '+resultado.estado+'. No hay evidencia suficiente para guardar.');
     if(ensayadas.length)actual=null
    }
    return salida.join('\n')
   }
   if(cmd==='/investigar40'){
    if(!raw)return describir(actual,true);
    exigir(actual,'Usa /inventar primero.');
    const par=pares40([JSON.parse(raw)],1,1);
    return proponer(p,actual.ajuste.concat(par),actual.origen)
   }
   if(cmd==='/validar40')return validar(p,raw,save);
   actual=null;
   const origen=cmd==='/transferir40'?raw.split(/\s+/)[0].toUpperCase():'';
   const datos=raw.slice(origen.length).trim();
   if(!datos)return cmd==='/transferir40'?'Usa /transferir40 I1 {"ajuste":[…]} o cambia I1 por un identificador del banco.':ayuda40;
   const obj=JSON.parse(datos);
   exigir(obj&&Object.keys(obj).length===1&&Object.hasOwn(obj,'ajuste'),'Envía solo {"ajuste":[…]}. Los controles van después en /validar40.');
   return proponer(p,obj.ajuste,origen)
  }catch(e){
   if(e.code)throw e;
   return e instanceof SyntaxError?'Revisa los datos JSON de '+cmd+'. Usa /ayuda40.':e.message
  }
 }
 function ajusteActual(p){
  if(!actual)return null
  const ids=claves(actual.ajuste)
  // Volver a una herramienta demostrada con el mismo ajuste es una consulta.
  const repetida=(p.inventos40??[]).some(f=>f.ajuste.length===ids.length&&ids.every(k=>f.ajuste.includes(k))&&
    actual.ajuste.every(([xs,y])=>computar40(f.a,xs)===y))
  return {pares:actual.ajuste,sonda:actual.sonda,repetida}
 }
 return {turno,borrar,ajusteActual,expuesta:k=>expuestas.has(k)}
}

export function ensayo40(){
 const taller=taller40(),p={topics:{paused:false}};
 const hablar=q=>taller.turno(q,p,{},()=>{});
 hablar('/inventar '+ejemplo);
 const salida=['FRANKY 53 · Ensayo aislado sin cambios en tu perfil.',
  hablar('/investigar40'),hablar('/validar40 '+controles),hablar('/aplicar40 I1 [4,1,-2]')];
 exigir(p.inventos40?.length===1&&computar40(p.inventos40[0].a,[4,1,-2])===6,'El ensayo del taller no superó la comprobación.');
 const ajuste=JSON.parse(ejemplo).ajuste.map(([x,y])=>[x,y+4]);
 salida.push(hablar('/transferir40 I1 '+json({ajuste})),hablar('/espacio ejemplo'));
 return salida.join('\n')
}
