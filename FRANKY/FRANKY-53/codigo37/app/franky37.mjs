import {leerCriterio39} from './criterio39.mjs';
// Un perfil, una decisión de turno, una confirmación de escritura.
import {cargarRegistro37} from './registro37.mjs';
import {perfil29} from './mente29.mjs';
import {guiaLocal36,perfil36,agenda37} from './cuaderno36.mjs';
import {tripulacion35,cargar35} from './tripulacion35.mjs';
import {esWindows} from './evidencia37.mjs';
import {registrarAnterior37,verFlujo35} from './flujo35.mjs';
import {alAprender37,resumen37,habilitado37} from './investigacion37.mjs';
import {normal36} from './criterio36.mjs';

export function cargar37(p){
 if((p.revision53!==undefined&&p.revision53!==1)||(p.revision52!==undefined&&p.revision52!==1)||(p.revision51!==undefined&&p.revision51!==1)||(p.revision50!==undefined&&p.revision50!==1)||(p.revision49!==undefined&&p.revision49!==1)||(p.revision48!==undefined&&p.revision48!==1)||(p.revision47!==undefined&&p.revision47!==1)||(p.revision46!==undefined&&p.revision46!==1)||(p.revision45!==undefined&&p.revision45!==1)||(p.revision44!==undefined&&p.revision44!==1)||(p.revision43!==undefined&&p.revision43!==1)||(p.revision42!==undefined&&p.revision42!==1)||(p.revision41!==undefined&&p.revision41!==1)||(p.revision40!==undefined&&p.revision40!==1)||(p.revision39!==undefined&&p.revision39!==1)||(p.revision38!==undefined&&p.revision38!==1)||(p.revision37!==undefined&&p.revision37!==1))throw Error('El perfil pertenece a otra revisión. Se conserva sin cambios.');
 if(p.criterio39!==undefined)p.criterio39=leerCriterio39(p.criterio39);
 cargar35(p);
 p.cuaderno36=perfil36(p.cuaderno36);
 if(p.revision37===undefined){
  const hechos=new Set(p.cuaderno36.ideas.flatMap(f=>f.notas.filter(n=>n.tipo==='resultado').map(n=>n.texto)));
  for(const tipo of hechos)registrarAnterior37(p.flujo35,tipo)
 }
 cargarRegistro37(p);
 p.revision36=1;p.revision37=1;p.revision38=1;p.revision39=1;p.revision40=1;p.revision41=1;p.revision42=1;p.revision43=1;p.revision44=1;p.revision45=1;p.revision46=1;p.revision47=1;p.revision48=1;p.revision49=1;p.revision50=1;p.revision51=1;p.revision52=1;p.revision53=1;
 return p
}
export function estado37(p){
 const b=p.cuaderno36,actual=b.ideas.find(f=>f.id===b.actual),tablas=b.ideas.flatMap(f=>f.estudios??[]);
 const n=k=>tablas.filter(e=>e.estado===k).length;
 return ['Ideas guardadas · '+b.ideas.length+' · /ideas · /cuaderno',actual?'Actual · '+actual.id+' · '+actual.notas[0].texto:'',
 'Tablas · '+n('verificada')+' verificadas · '+n('pendiente')+' pendientes · '+n('refutada')+' refutadas. Reglas de lote · '+p.destrezas35.length+'.',
 'Exploraciones · '+p.curiosidad35.length+' · /curiosidad · /hallazgos · /flujo'].filter(Boolean).join('\n')
}
export function franky37({reloj=Date.now,semilla}={}){
 function conAprendizaje(p,save,ejecutar){
  let previos=p.flujo35.logros;
  const novedades=[];
  const respuesta=ejecutar(()=>{
   if(p.flujo35.logros>previos){
    novedades.push(...alAprender37(p,save,reloj()));previos=p.flujo35.logros
   }else save()
  });
  return novedades.length?[respuesta,...novedades].join('\n'):respuesta
 }
 const cuaderno=guiaLocal36({reloj}),viaje=tripulacion35({reloj,semilla,proyectos:agenda37});
 function turno(q,p,s,save,cerebro,codigo,ops){
  const n=normal36(q),b=p.cuaderno36,actual=b.ideas.find(f=>f.id===b.actual);
  const escuchar=s.hilo23?.escucha||s.sesion24?.escucha||s.hilo23?.preguntas===false||s.sesion24?.preguntas===false;
  if(n==='/ensayo'||n==='/ensayo39'||n==='/ensayo37'||n==='/ensayo38')return demo37();
  if(!escuchar&&!q.startsWith('/')){
   if(/^(?:que (?:has )?descubri(?:ste|do)|que hallazgos (?:hay|tenemos)|que (?:has )?aprendi(?:ste|do) de mis proyectos)$/.test(n))q='/hallazgos';
   if(/^(?:como (?:vamos|vas) con mis proyectos|como va todo|resume (?:tu|el) estado)$/.test(n))return estado37(p)+'\n'+verFlujo35(p.flujo35,reloj());
   if(/^predice (?:con (?:mi |la )?idea )?\[/.test(n)&&actual)q='/predecir-idea '+q.slice(q.indexOf('['))
  }
  const explorar=n==='/explorar';
  if(claramenteInvestiga(n,escuchar)&&actual){
   if(actual.estudios?.some(e=>e.estado==='pendiente')){
    const cambios=alAprender37(p,save,reloj(),false);
    if(cambios.length)return cambios.join('\n')
   }
   const vm=/\b(?:reverse windows|laplace|mundo x|pasos de windows)\b/.test(normal36(actual.notas[0].texto));
   q=vm&&!esWindows(actual)&&!actual.notas.some(k=>k.tipo==='enfoque'&&k.texto!=='rendimiento')?'/investiga windows':'/probar-idea'
  }
  const respuesta=cuaderno.turno(q,p,s,save);
  if(respuesta!==null)return respuesta;
  const texto=conAprendizaje(p,save,g=>viaje.turno(explorar?'/investiga':q,p,s,g,cerebro,codigo,ops));
  if(texto===null)return null;
  if(q==='/hallazgos'||q==='/destrezas')return [resumen37(b),texto].filter(Boolean).join('\n');
  if(actual&&habilitado37(p)&&!escuchar&&['/capitan','que sigue','que hacemos hoy','cual es mi siguiente paso'].includes(n)){
   const paso=agenda37(p,reloj()).find(x=>x.tarea==='idea/'+actual.id);
   if(paso)return paso.texto+'\n'+texto
  }
  return texto
 }
 function pares(q,p,s,save){return conAprendizaje(p,save,g=>viaje.pares(q,p,s,g))}
 return {...viaje,turno,pares}
}
function claramenteInvestiga(n,escuchar){
 return n==='/investiga'||!escuchar&&['investiga por tu cuenta','explora por tu cuenta','investiga mi proyecto'].includes(n)
}
export function demo37(){
 const reloj=()=>1000000,p=cargar37({topics:{paused:false},tasks:{},memoria29:perfil29()}),franky=franky37({reloj});
 const hablar=q=>franky.turno(q,p,{},()=>{},{huecos:()=>[]});
 const a={ajuste:[[3,1,2,2],[5,3,2,2],[7,2,5,5],[8,6,2,2]],control:[[11,6,5,9],[15,7,8,2],[14,3,11,5]]};
 const b={ajuste:[[10,2,8,1],[13,4,9,2],[16,5,11,3],[19,7,12,4]],control:[[24,15,9,3],[29,19,10,5],[27,15,12,7]]};
 const producto={ajuste:[[40,1,3,7],[143,2,9,4],[130,11,2,8],[35,3,2,5]],control:[[210,8,2,19],[32,4,0,8],[238,10,7,7]]};
 const alto={ajuste:[[10,61,3,7],[13,62,9,4],[10,71,2,8],[7,63,2,5]],control:[[21,68,2,19],[8,64,0,8],[14,70,7,7]]};
 const qs=['/idea Encontrar la fórmula del ancho en el puerto','/tabla '+JSON.stringify(a),'/curiosidad','/idea Aprender la fórmula del ancho en el almacén','/tabla '+JSON.stringify(b),'/retomar-idea 1','/predecir-idea [4,7,90]','/tabla '+JSON.stringify(a),
 '/idea Calcular el área de cubierta','/tabla '+JSON.stringify(producto),'/idea Encontrar la fórmula de la altura','/tabla '+JSON.stringify(alto),
 '/retomar-idea 3','/predecir-idea [4,7,9]','/flujo'];
 return ['FRANKY 53 · Ensayo aislado. Los puntos de este ejemplo son temporales.',...qs.map(q=>'X · '+q+'\nFRANKY · '+hablar(q))].join('\n\n')
}
