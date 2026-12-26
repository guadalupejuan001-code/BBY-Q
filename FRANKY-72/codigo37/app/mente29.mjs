import {informeEvento29} from './estudio29.mjs';
import {conceptos29,leerConceptos29} from './concepto29.mjs';
import {intencion29,idioma29,traducir29} from './idioma29.mjs';
import {computar29,arbol29,datos29,entrada29,forma29,huella29,contiene29} from './formula29.mjs';
import {inducir29,contraste29,investigar29,caja29,textoHallazgo29} from './laboratorio29.mjs';
import {crearProyecto29} from './proyecto29.mjs';
import {hechosMapa57,iniciarMapa29,leerMapa29,conversar29,huecos35} from './dialogo29.mjs';
import {movimiento29} from './trayecto29.mjs';
import {reservado24} from './aprender24.mjs';
const j=huella29;
export const guia29=[
 'FRANKY · Módulo 29 · Laboratorio y conversación',
 'Prueba «Taller depende de Banco. Banco necesita Energía. Energía está operativa». Después «¿Qué depende de Energía?» y «Si falla Energía, ¿puede funcionar Taller?».',
 'El mapa es temporal. /historia activar inicia un registro nuevo de hechos de proyecto. /historia ver · /historia deshacer · /historia borrar. Al desactivar también se borra este registro. El diario de categorías de la 28 sigue separado.',
 '«Descubre la regla nieve. [1,3,4,2,2] da 4 y [7,2,4] da 49». Si quedan hipótesis, responde con el valor de la lista propuesta. Cuando quede un grupo, aporta 3 controles distintos.',
 '/inventar nombre [[[1,2],3],[[3,4],7]] · /evidencia [entrada,salida] · /valida [[entrada,salida],…] · /cancelar29',
 '/concepto claro [[{"luz":1},0],[{"luz":2},0],[{"luz":8},1],[{"luz":9},1]]',
 '/confirmar-concepto [[{"luz":0},0],[{"luz":3},0],[{"luz":7},1]] · ¿Es claro si luz vale 6? · /conceptos · /borrar-concepto claro',
 '/explorar 4 · /ciclos29 · /aplica formula4 [3,5,2] · /proyecto formula4 · /reglas29 · /retira formula4',
 '/simular {"t":5,"cuerpos":[{"id":"A","p":[0,0,0],"v":[0,0,0],"a":[2,0,0],"r":1},{"id":"B","p":[11,0,0],"v":[0,0,0],"r":1}],"buscar":{"id":"A","paso":1}}',
 '/estudio29 fase · /estudio29 ram · /errores29 · /criterio29',
 '/eventos · /cambiar {"id":"A","a":[0,0,0]} · /criterio29 · /taller28'
].join('\n\n');
function valido(n){return typeof n==='string'&&/^[a-z][a-z0-9_-]{1,27}$/.test(n)&&!['constructor','prototype','undefined','null','true','false'].includes(n)&&!reservado24(n)}
function exigir(x,m){if(!x)throw Error(m)}
function leerSkill(s){
 exigir(s&&valido(s.nombre)&&Number.isInteger(s.n)&&s.n>=3&&s.n<=28&&['persona','simulador'].includes(s.origen),'Habilidad incompatible.');
 return {nombre:s.nombre,a:arbol29(s.a),n:s.n,origen:s.origen}
}
export function perfil29(v){
 if(v===undefined)return {mapa:leerMapa29(),skills:[],conceptos:[]};
 exigir(v&&Array.isArray(v.skills)&&v.skills.length<=24,'Perfil de la edición 29 incompatible.');
 const skills=v.skills.map(leerSkill);exigir(new Set(skills.map(t=>t.nombre)).size===skills.length,'Hay reglas duplicadas en el perfil.');
 return {mapa:leerMapa29(v.mapa),skills,conceptos:leerConceptos29(v.conceptos)}
}
function pares(q){
 return [...q.matchAll(/(\[[\d, \t-]*\])\s*(?:→|=>|->|da|produce|se convierte en|devuelve|sale|debe dar|es)\s*(-?\d+)/gi)].map(x=>[JSON.parse(x[1]),+x[2]])
}
function aprender(h,p,d,datos,nombre){
 exigir(valido(nombre),'Elige un nombre corto con letras, números y guiones, empezando por una letra.');
 exigir(!p.memoria28?.skills.some(s=>s.nombre===nombre),'Ya hay una operación de listas con ese nombre.');
 const extra=d.skills.filter(t=>t.nombre!==nombre).map(z=>z.a);
 const r=inducir29(datos,extra);h.lab={nombre,datos,r};
 h.pr=null;h.activa=null;
 return ['inducción',textoHallazgo29(r),'Comparé '+r.intentos+' expresiones y ajustes con '+datos.length+' observaciones. Una coincidencia en las sondas todavía necesita controles externos.']
}
function guardar(h,p,d,nombre,a,n,origen){
 const nuevo=leerSkill({nombre,a,n,origen});
 const ant=d.skills.find(k=>k.nombre===nombre);
 exigir(!p.memoria28?.skills.some(s=>s.nombre===nombre),'El nombre está reservado por una habilidad de la edición anterior.');
 exigir(!ant||j(ant.a)===j(a),'Ya existe otra fórmula con ese nombre. Usa un nombre distinto o retira la anterior.');
 exigir(ant||d.skills.length<24,'El registro de 24 fórmulas está lleno. Retira una para continuar.');
 d.skills=[nuevo,...d.skills.filter(k=>k.nombre!==nombre)];
 h.activa=nuevo;h.lab=null;h.pr=null;
 return 'Guardé «'+nombre+'» después de '+n+' controles. La operación es '+forma29(a)+'. Puedes pedirme «Usa '+nombre+' con [3,5,2]».'
}
function investigar(q,n,h,p,d){
 const pausa=!!p.topics?.paused;
 const modificando=()=>exigir(!pausa,'El aprendizaje está en pausa.');
 if(n==='/cancelar29'){h.lab=null;h.activa=null;h.pr=null;return ['ensayo','Cerré el ensayo del hilo.']}
 if(n==='/reglas29'||n==='que formulas aprendiste')return ['registro',d.skills.map(s=>s.nombre+' · '+forma29(s.a)+' · '+s.n+' controles del '+(s.origen==='persona'?'usuario':'simulador')).join('\n')||'Todavía no hay fórmulas verificadas en tu perfil.'];
 if(n==='/ciclos29')return ['investigación',h.ciclo?h.ciclo.history.map((z,i)=>'Ronda '+(i+1)+' · '+z.grupos+' comportamientos'+(z.consulta?' · consulta '+j(z.consulta):'')).join('\n')+'\nResultado · '+h.ciclo.estado:'Primero inicia un ensayo con /explorar 4.'];
 if(/^\/explorar\b/.test(n)){
  modificando();const id=/^\/explorar \d{1,6}$/.test(n)?+n.split(' ')[1]:NaN;
  const k='formula'+id,r=investigar29(caja29(id),id);h.ciclo=r;
  return ['investigación',r.estado==='verificada'?guardar(h,p,d,k,r.a,r.control.length,'simulador')+'\n'+r.history.map(a=>a.grupos).join(' → ')+' grupos de predicciones.':'Resultado · '+r.estado+'. La regla quedó fuera del perfil.','Usé un simulador, elegí entradas para distinguir expresiones y fijé las previsiones antes de solicitar las 20 salidas de control.']
 }
 const m=q.match(/^\/inventar\s+([a-zA-Z0-9_-]+)\s+(.+)$/i);
 if(m){modificando();return aprender(h,p,d,JSON.parse(m[2]),m[1].toLowerCase())}
 const de=q.match(/^(?:inventa|deduce|descubre|infiere|aprende)\s+(?:(?:la |una )?(?:regla|funci[oó]n|f[oó]rmula|habilidad|operaci[oó]n) )?([a-zA-Z][\w-]{1,27})(?:[. :,]|$)/i);
 if(de&&/^(?:inventa|infiere|deduce|descubre|aprende) (?:la |una )?f[oó]rmula\b|^inventa\b/i.test(q)&&pares(q).length>=2){modificando();return aprender(h,p,d,pares(q),de[1].toLowerCase())}
 if(h.lab){
  const {nombre,r,datos}=h.lab;
  if(/^(?:\/valida |valida |valida con |comprueba con |controles |verifica con )/.test(n)){
   modificando();const controles=n.startsWith('/')?JSON.parse(q.slice(8)):pares(q);
   const t=contraste29(datos,r,controles);
   if(!t.acierta){h.lab=null;return ['refutación','Descarté la fórmula. En '+j(t.fallo.x)+' predije '+t.fallo.predicha+' y el control indica '+t.fallo.esperada+'. El perfil conserva sus reglas anteriores.']}
   return ['validación',guardar(h,p,d,nombre,r.hipotesis,t.n,'persona'),'Los controles llegaron después del ajuste. Son evidencia local y otras entradas todavía podrían refutar la hipótesis.']
  }
  let evidencia=[];
  if(n.startsWith('/evidencia '))evidencia=[JSON.parse(q.slice(11))];
  else if(/^(?:para |con |ahora |anade |agrega |ademas )?\[/.test(n))evidencia=pares(q);
  const corto=n.match(/^(?:devuelve |sale |da |el resultado es |seria |es )?(-?\d+)$/);
  if(corto&&r.consulta)evidencia.push([r.consulta.x,+corto[1]]);
  if(evidencia.length){modificando();return aprender(h,p,d,datos.concat(evidencia),nombre)}
  if(/^(?:por que esa entrada|que dato necesitas|que opciones hay|que falta|cuales son las alternativas)$/.test(n))return ['inducción',textoHallazgo29(r),'Elegí la sonda que minimiza el grupo más numeroso de hipótesis supervivientes.']
 }
 const patron=n.match(/^\/(refuta|retira|aplica|proyecto|formula) ([\w-]+)/),nom=patron?.[2],palabras=n.split(/[\s,;]+/);
 let skill=d.skills.find(s=>nom?s.nombre===nom:palabras.includes(s.nombre));
 if(patron&&!skill)return null;
 const prueba=/^(?:(?:prueba|calcula|aplica|ejecuta|usa|evalua)(?:lo|la)?|que devuelve|ahora con|y con|cuanto da)\b/.test(n);
 const convertir=/^(?:\/proyecto|gener\w*|crea|programa|prepara|escribe|haz|dame|pasalo|conviert\w*|ahora en|exporta|quiero)\b/.test(n)&&/\b(?:proyecto|python|javascript|js|codigo|script)\b/.test(n);
 if(!skill&&h.activa&&(prueba||convertir))skill=h.activa;
 if(!skill&&prueba&&/^(?:usa|aplica|ejecuta|evalua|calcula) (?:la (?:regla|formula) )?[a-z][\w-]{1,27} (?:con|sobre|a) \[/.test(n)&&!p.memoria28?.skills.some(s=>palabras.includes(s.nombre)))return ['registro','No encuentro una habilidad activa con ese nombre. Puedes ver las disponibles con /reglas29 o /habilidades28.'];
 if(!skill)return null;
 if(patron&&['retira','refuta'].includes(patron[1])){
  modificando();
  if(patron[1]==='refuta'){
   const [[x,y]]=datos29([JSON.parse(q.slice(patron[0].length).trim())]);
   if(computar29(skill.a,x)===y)return ['control','La referencia coincide con la predicción de '+skill.nombre+'.']
  }
  const retiros=d.skills.filter(s=>s.nombre===skill.nombre||contiene29(s.a,skill.a));
  d.skills=d.skills.filter(a=>!retiros.includes(a));h.lab=null;h.activa=null;h.pr=null;
  return ['retirada','Retiré '+retiros.map(s=>s.nombre).join(', ')+'. También invalidé cualquier proyecto pendiente.']
 }
 if(h.activa?.nombre!==skill.nombre&&(convertir||prueba||patron))h.pr=null;
 if(convertir){
  h.pr=crearProyecto29(skill,/javascript|\bjs\b/.test(n)?'js':'python');h.activa=skill;
  return ['programación','Preparé «'+skill.nombre+'» para Python y JavaScript. Incluye pruebas y lectura de CSV y JSONL.\n\n'+h.pr.fn+'\nEjemplo\n'+h.pr.uso+'\n\nPuedes descargar el ZIP o usar /exportar-proyecto en la terminal.','Generé las dos implementaciones desde la expresión que pasó '+skill.n+' controles.']
 }
 if(patron?.[1]==='formula'||/^(?:explica|como funciona|que hace|cual es la regla)\b/.test(n)){
  h.activa=skill;return ['fórmula',skill.nombre+' calcula '+forma29(skill.a)+'. Pasó '+skill.n+' controles de '+(skill.origen==='persona'?'tus ejemplos.':'simulador.')]
 }
 const lista=q.match(/\[[\d,\s-]*\]/)?.[0];
 if(lista&&(prueba||patron?.[1]==='aplica'||n.startsWith(skill.nombre+' '))){
  const x=entrada29(JSON.parse(lista)),y=computar29(skill.a,x);h.activa=skill;
  return ['evaluación','Resultado · '+y+'.\n\n'+forma29(skill.a)+' sobre '+lista+'.','Apliqué la regla guardada «'+skill.nombre+'». Su origen es '+(skill.origen==='simulador'?'un ensayo simulado.':'una validación con tus ejemplos.')]
 }
 return null
}
export function mente29(previo,modelo,cargar){
 let h,activo;
 function reset(){h={foco:null,lab:null,pr:null,activa:null,escena:null};activo=null;previo.reset()}
 reset();
 function turno(q,p,estado,save){
  const d=p.memoria29??=perfil29();
  if(activo!==d){h.mapa=d.mapa.activo?d.mapa:iniciarMapa29(d.mapa);activo=d}
  if(q==='/nuevo'||q==='/reiniciar-temas confirmar'){reset();return null}
  const n=idioma29(q);
  if(n==='/taller29')return guia29;
  if(n==='/criterio29'||h.respuesta&&/^(?:por que|que metodo utilizaste|como (?:llegaste a eso|lo sabes|lo sabes tu|lo dedujiste|lo calculaste)|explicame por que|en que te basas|de donde sacaste eso)$/.test(n))return h.respuesta?'Método · '+h.respuesta[0]+'. '+(h.respuesta[2]||h.respuesta[1]):'Aún no hay una decisión de la edición 29 que explicar.';
  if(h.respuesta&&/^(?:mas breve|mas corto|resumelo|en una frase|solo el resultado)$/.test(n))return h.respuesta[1].split(/\n|\. /)[0]+(h.respuesta[1].includes('. ')?'.':'');
  if(/^(?:solo escucha|no quiero que|no guardes|no aprendas|solo quiero que me escuches)/.test(n)||!q.startsWith('/')&&(estado.hilo23?.escucha||estado.sesion24?.escucha)){h.respuesta=null;return previo.turno(q,p,estado,save)}
  if(/^\/(?:pausa|reanuda)$|^(?:pausa|reanuda) el aprendizaje/.test(n)){h.lab=null;h.concepto=null;h.consulta=null;h.respuesta=null;return previo.turno(q,p,estado,save)}
  // Etiqueta de objeto y ubicación física voluntaria, solo en el hilo. Nunca números, fotos ni datos de la credencial.
  if(/^(?:olvida|borra|elimina)\b/.test(n))h.objetos=null;
  const loc=n.match(/^(?:deje|guarde|puse|meti|coloque) (?:mi|la|el) (credencial|tarjeta|identificacion|pasaporte|carnet|licencia) (?:en|dentro de) (?:el |la |mi )?((?:(?:primer|segundo|tercer|cuarto|ultimo|primera|segunda|tercera|cuarta|ultima) )?(?:cajon|cartera|caja|mochila|estuche|bolso|bolsa|guantera|armario|escritorio|repisa|carpeta|archivador|maleta|gabinete)(?: (?:azul|gris|verde|negro|negra|blanca|blanco|rojo|roja|grande|pequena|pequeno|superior|inferior))?)$/);
  if(loc){
   if(p.topics.paused)return 'El aprendizaje está en pausa. No anoté la ubicación.';
   h.objetos??=new Map();const lugar=loc[2].replace(/\bcajon\b/g,'cajón').replace(/\bultimo/,'último').replace(/pequen/,'pequeñ');
   h.objetos.set(loc[1],lugar);return 'Durante esta charla puedo recordarte el lugar, '+lugar+'. Solo queda en el hilo.'
  }
  if(h.objetos?.size&&/^(?:donde|en que lugar) (?:lo|la) (?:guarde|deje|puse|meti|coloque)$/.test(n)){
   if(h.objetos.size>1)return '¿Te refieres a '+[...h.objetos.keys()].join(' o ')+'?';
   const [tipo,lugar]=h.objetos.entries().next().value;return 'Para «'+tipo+'» mencionaste '+lugar+'.'
  }
  if(/(?:→|->|=>)/.test(q)&&/(?:predice|prediccion|regla|resultado|deduce|calcula)/.test(n)&&!q.includes('[')){
   const pares=[...q.matchAll(/(-?\d+(?:\.\d+)?)\s*(?:→|->|=>)\s*(-?\d+(?:\.\d+)?)/g)],vistos=new Map();
   for(const [,x,y]of pares){
    if(vistos.has(+x)&&vistos.get(+x)!==+y){h.respuesta=['contradicción','La misma entrada '+x+' tiene salidas distintas, '+vistos.get(+x)+' y '+y+'. ¿Cambia otra variable o hay un dato que corregir?'];return h.respuesta[1]}
    vistos.set(+x,+y)
   }
  }
  const ubicacion=n.match(/^(?:en que lugar|donde) (?:esta|quedo|guarde|puse|deje) (?:mi|la|el) (credencial|tarjeta|identificacion|pasaporte|carnet|licencia)$/);
  if(ubicacion&&h.objetos?.has(ubicacion[1]))return 'El lugar que mencionaste fue '+h.objetos.get(ubicacion[1])+'.';
  const antes=j(d);
  try{
   let r=informeEvento29(q,cargar,h)||conceptos29(q,h,d,p);
   if(!r)r=investigar(q,n,h,p,d);
   if(!r)r=movimiento29(q,n,h);
   if(!r)r=conversar29(q,h,d,p,modelo);
   if(!r&&h.respuesta&&n.length<80&&/^(?:por |como |explica|de donde |que |en que |justifica|muestra)/.test(n)){
    const modeloAct=intencion29(modelo,n);if(modeloAct.top==='método'&&modeloAct.margen>.26)return 'Método · '+h.respuesta[0]+'. '+(h.respuesta[2]||h.respuesta[1])
   }
   if(!r){
    const trad=traducir29(q);
    if(trad){
     const uso=investigar(trad,idioma29(trad),h,p,d);
     if(uso)r=uso;else q=trad
    }
   }
   if(!r){
    if(/^(?:\/descubre|\/inventar|descubre |aprende |deduce |infiere )/.test(n))h.lab=null;
    const vieja=previo.investigacion();
    const antiguo=previo.proyecto(),salida=previo.turno(q,p,estado,save);
    const z=previo.investigacion();
    if(z&&z!==vieja&&!z.p&&z.datos.every(t=>Number.isSafeInteger(t[1]))&&!p.topics.paused){
     previo.descartar();r=aprender(h,p,d,z.datos,z.nombre);
     r[1]='La búsqueda por operaciones consecutivas no encontró una solución. '+r[1]
    }else{
     if(antiguo!==previo.proyecto()||/^(?:\/proyecto|\/aplica |escribe |crea un proyecto|programa |implementa |genera un proyecto)/.test(n)){h.activa=null;h.pr=null}
     if(/^(?:cambiemos de tema|otra cosa|olvida este tema|hablemos de otra cosa)/.test(n)){h.lab=null;h.foco=null;h.activa=null;h.pr=null;h.escena=null}
     h.respuesta=null;return salida
    }
   }
   if(antes!==j(d))save();
   if(['programación','retirada','validación','inducción','investigación'].includes(r[0]))previo.descartar();
   h.respuesta=r;return r[1].trim()
  }catch(e){
   if(j(d)!==antes){p.memoria29=perfil29(JSON.parse(antes));activo=null}
   h.respuesta=null;
   if(/proyecto|codigo|python|javascript/.test(n))h.pr=null;
   return e instanceof SyntaxError?'Revisa las comas y los corchetes. /taller29 muestra ejemplos válidos.':e.message
  }
 }
 return {turno,reset,hechos:p=>hechosMapa57(activo===p.memoria29&&h.mapa?h.mapa:p.memoria29?.mapa),proyecto:()=>h.pr||previo.proyecto(),escena:()=>h.escena||previo.escena(),notas:p=>[...(p.memoria29.mapa.activo?['Mapa activo · '+p.memoria29.mapa.eventos.length+' episodios']:[]),...p.memoria29.conceptos.map(k=>'Concepto · '+k.nombre+' · '+k.n+' controles'),...p.memoria29.skills.map(z=>z.nombre+' · '+forma29(z.a))],laboratorio:()=>h.lab,huecos:()=>huecos35(h.mapa),esMapa:()=>h.respuesta?.[0]==='mapa'}
}
