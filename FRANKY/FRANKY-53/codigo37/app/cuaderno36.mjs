import {readFileSync} from 'node:fs';
import {normal36,temas36,clasificar36} from './criterio36.mjs';
import {controlDia36,presupuesto36,vigentes36,mediciones36,valores36} from './medidas36.mjs';
import {explicarRegistro36,explicarWindows36,resumirTabla36} from './estudio36.mjs';
import {reservado24} from './aprender24.mjs';
import {impedimentos35,orientacion35} from './proposito35.mjs';
import {focoTarea37} from './flujo35.mjs';
import {distinguir37,validarEstudios37,esWindows,columnas,formato37} from './evidencia37.mjs';
import {contrasteIdea37,investigar37,registrarEnsayo37,resumen37,predecir37,siguiente37} from './investigacion37.mjs';
import {habilidades} from './curso14.mjs';
import {buscar16} from './windows16.mjs';
const modelo=JSON.parse(readFileSync(new URL('datos/criterio36.json',import.meta.url),'utf8'));
const check=(b,msg='El formato del cuaderno no es compatible. Se conserva la memoria anterior.')=>{if(!b)throw Error(msg)};
const palabras={archivo:'almacenamiento',conexion:'trabajo sin conexión',energia:'energía',equipo:'organización humana',rendimiento:'rendimiento',modelo:'deducción de reglas',abierta:'por definir'};
const tipos={meta:'Objetivo',dato:'Dato declarado',supuesto:'Supuesto',pendiente:'Por resolver',prueba:'Prueba propuesta',resultado:'Resultado local',enfoque:'Enfoque elegido',criterio:'Criterio de éxito',control:'Control diario'};
const proponer={
 archivo:'Guarda una jornada representativa en una carpeta de prueba. Compara su tamaño antes y después y aparta otro día para comprobar la estimación.',
 energia:'Suma las lecturas de consumo de una jornada. Reserva la siguiente para contrastar la estimación. Los vatios miden potencia y los Wh miden energía.',
 conexion:'En una copia de trabajo desconectada, intenta buscar un documento, editar una copia y volver a abrirla. Anota la primera dependencia externa que impida terminar.',
 equipo:'Pídele a una persona que quiera participar que intente repetir una tarea con la guía escrita. Registra dónde necesita ayuda y comprueba la guía revisada con otra persona.',
 rendimiento:'Ejecuta la misma tarea con dos variantes, alterna el orden y verifica primero que ambas devuelvan la respuesta esperada. Luego compara los tiempos. Puedes usar /medir.',
 modelo:'Reserva ejemplos antes de ajustar la regla. Busca una entrada en la que tus dos mejores explicaciones predigan resultados distintos. Con /auto puedes estudiar pares numéricos.',
 abierta:'Elige un resultado observable. Anota qué esperas y qué resultado te haría cambiar de idea. Prueba una sola variación en una maqueta.'
};
const preguntas={
 conexion:'¿Qué tarea concreta tendría que completarse sin internet para dar la prueba por buena?',
 equipo:'¿Qué tarea debería poder repetir otra persona sin pedir ayuda?',
 rendimiento:'¿Qué resultado debe seguir siendo idéntico al comparar los tiempos?',
 modelo:'¿Qué entradas y salidas observaste y cuáles puedes reservar para comprobar la regla?',
 abierta:'¿Qué tendría que ocurrir en una primera prueba para que digas «funcionó»?'
};
const ensayos={windows:explicarWindows36,archivo:explicarRegistro36};
const inicios='¿Qué te gustaría que fuera posible? Cuéntamelo con tus palabras, aunque aún no sepas cómo hacerlo.';
const pausa='El aprendizaje está en pausa. Puedes leer /cuaderno. Para anotar cambios usa /reanuda.';
const sin='Todavía no hay una idea abierta. Usa /idea y dime qué quieres lograr, o /ideas para retomar una anterior.';
export const ayuda36=[
 'FRANKY 53 · Aprender contigo',
 '/curiosidad elige la siguiente pregunta. /investiga retoma la idea activa. /explorar examina de una a cuatro expresiones locales según el flow.',
 '/tabla JSON incorpora un estudio a la idea. /analizar-tabla JSON calcula sin guardar. /predecir-idea [4,7,9] aplica la regla.',
 '/contraste-idea N [total,entrada1,entrada2,…] añade una medición a una tabla pendiente y conserva los controles originales.',
 '/pendientes · /hallazgos · /flujo · /ensayo · /destrezas · /explorar. Una pregunta o una predicción por sí solas no dan puntos.',
 'Di «Tengo una idea» o usa /idea TEXTO. /ideas lista tus proyectos. /retomar-idea N lo vuelve a abrir.',
 '/cuaderno · /siguiente-idea · /probar-idea · /historia-idea · /fuentes-idea',
 'Puedes decir «sé que…», «creo que…», «falta saber…», «corrijo…» o «¿y si…?».',
 '/hecho TEXTO · /creo TEXTO · /duda-idea TEXTO · /plan-idea TEXTO · /corrijo N TEXTO · /simular-idea TEXTO',
 '/enfoque archivo, energia, conexion, equipo, rendimiento, modelo o abierta. La corrección solo se aprende en tu perfil.',
 '/control-dia 18 GB contrasta el total de una jornada con la previsión anterior. /criterio-idea TEXTO fija la condición de éxito.',
 '/investiga windows · /investiga archivo · /ensayo36',
 '/cerrar-idea cierra el hilo. /borrar-idea N confirmar elimina la idea de la memoria activa.',
 'Trabajo con tus datos y los materiales locales. En este módulo no consulto internet.'
].join('\n');
function limpio(t){
 return typeof t==='string'&&t.trim()===t&&!!t&&t.length<=420&&!/[\p{C}]/u.test(t)&&!reservado24(t)
}
function admitir(t){check(limpio(t),'Usa hasta 420 caracteres de una línea, sin enlaces ni datos privados. No lo guardé.');return t}
export function perfil36(x){
 if(x===undefined)return {proxima:1,actual:0,ideas:[]};
 check(x&&Array.isArray(x.ideas)&&x.ideas.length<=12&&Number.isSafeInteger(x.proxima)&&x.proxima>0);
 const ids=new Set();
 for(const f of x.ideas){
  check(f&&Number.isSafeInteger(f.id)&&f.id>0&&f.id<x.proxima&&!ids.has(f.id)&&Array.isArray(f.notas)&&f.notas.length>=1&&f.notas.length<=48);
  ids.add(f.id);
  for(const [i,n] of f.notas.entries()){
   check(n&&n.id===i+1&&Object.hasOwn(tipos,n.tipo)&&((i===0)===(n.tipo==='meta')));
   check(n.tipo==='resultado'?Object.hasOwn(ensayos,n.texto):n.tipo==='enfoque'?Object.hasOwn(palabras,n.texto):limpio(n.texto));
   if(n.tipo==='control'){
    check(['archivo','energia'].includes(n.tema));
    controlDia36({notas:f.notas.slice(0,i)},n.tema,n.texto)
   }
   check(n.propuesta===undefined||n.tipo==='enfoque'&&n.propuesta===true);
   check(n.corrige===undefined||n.corrige===true);
   if(n.sustituye!==undefined)check(n.sustituye>=2&&n.sustituye<n.id&&Number.isInteger(n.sustituye)&&['dato','supuesto','pendiente','prueba'].includes(n.tipo)&&f.notas[n.sustituye-1].tipo===n.tipo);
  }
  validarEstudios37(f);valores36(f)
 }
 check(x.actual===0||ids.has(x.actual));
 return x
}
function anotar(f,tipo,texto,attrs={}){
 check(f.notas.length<48,'Esta idea llegó a 48 anotaciones. Abre otra con /idea.');
 const n={id:f.notas.length+1,tipo,texto,...attrs};
 f.notas.push(n);return n
}
function enfoque(f,libro){
 const notas=vigentes36(f),forzado=notas.findLast(n=>n.tipo==='enfoque');
 if(forzado)return {tema:forzado.texto,origen:forzado.propuesta?'tu descripción':'tu elección'};
 const memoria=libro.ideas.flatMap(otra=>{
  const ultima=otra.notas.findLast(n=>n.tipo==='enfoque');
  const t=ultima?.propuesta?null:ultima?.texto;
  return otra!==f&&temas36.includes(t)?[{tema:t,texto:otra.notas[0].texto}]:[]
 });
 const titulo=notas[0].texto,medidas=valores36(f),archivo=medidas.espacio||medidas.ritmo,energia=medidas.reserva||medidas.gasto;
 if(archivo&&energia)return {tema:'abierta',origen:'hay medidas de espacio y energía. Elige una con /enfoque'};
 if(archivo||energia)return {tema:archivo?'archivo':'energia',origen:'las unidades que proporcionaste'};
 const tema=clasificar36(modelo,titulo,memoria);
 if(tema.origen==='corrección local')return tema;
 if(/\b(?:autosuficiente|autosuficiencia)\b/.test(normal36(titulo))&& !/sin (?:red|conexion|internet)/.test(normal36(titulo)))return {tema:'abierta',origen:'la meta reúne varias necesidades'};
 return tema
}
function pregunta(f,tema){
 const p=presupuesto36(f,tema);
 if(p){
  const ultima=f.notas.findLast(n=>n.tipo==='control'&&n.tema===tema);
  if(ultima&&p.tipo==='estimación'&&p.notas.every(id=>id<ultima.id)){
   const c=controlDia36({notas:f.notas.slice(0,ultima.id-1)},tema,ultima.texto);
   return c.encaja?p.texto+'\nLa previsión coincide en el último control declarado.':c.texto
  }
  return p.texto
 }
 const pendientes=vigentes36(f).filter(n=>n.tipo==='pendiente');
 if(pendientes.length)return 'Queda por resolver «'+pendientes.at(-1).texto+'». ¿Qué observación nos ayudaría a comprobarlo?';
 if(tema==='abierta'&&/\b(?:barco|nave|autosufici\w*|tripulacion)\b/.test(normal36(f.notas[0].texto)))return '¿Qué debería poder hacer primero la tripulación por sí misma, trabajar sin conexión, guardar datos, gestionar energía o enseñarse una tarea?';
 const criterio=f.notas.findLast(n=>n.tipo==='criterio'||n.tipo==='enfoque');
 if(criterio?.tipo==='criterio')return 'Tu criterio es «'+criterio.texto+'». '+proponer[tema];
 const ejemplo=f.notas.findLast(n=>n.tipo==='supuesto');
 if(ejemplo)return 'Tu hipótesis es «'+ejemplo.texto+'». ¿Qué resultado la contradiría?';
 return preguntas[tema]
}
export function agenda37(p,ahora=Date.now()){
 const libro=p.cuaderno36;
 if(!libro)return [];
 const lista=[];
 for(const f of libro.ideas){
  const actual=f.id===libro.actual,pendiente=f.estudios?.some(e=>e.estado==='pendiente');
  if(!actual&&!pendiente)continue;
  const tarea='idea/'+f.id,fo=focoTarea37(p.flujo35,tarea,ahora);
  const extra=fo.tarea===tarea&&p.flujo35.tarea!==tarea?fo.atencion:0;
  const i=f.estudios?.findIndex(x=>x.estado==='pendiente')??-1;
  const dist=pendiente&&f.estudios[i].ajuste.length<32?distinguir37(f.estudios[i],i+1):'';
  const paso=proximo(f,libro)+(dist?' '+dist:'');
  lista.push({tarea,valor:(actual?1.12:.72)+(pendiente?.28:0)+extra,
   texto:'Idea '+f.id+' · «'+f.notas[0].texto+'». '+paso+(actual?'':' Usa /retomar-idea '+f.id+'.')})
 }
 return lista
}
function proximo(f,libro){
 const s=siguiente37(f);if(s)return s;
 if(esVm(f.notas[0].texto)&&!f.notas.some(n=>n.tipo==='enfoque'&&n.texto!=='rendimiento'))return '¿La misma suma explica los pasos de ambas trazas? Puedo contrastarla con /investiga windows.';
 const t=enfoque(f,libro);
 return pregunta(f,t.tema)
}
function ficha(f,libro,historia=false){
 const t=enfoque(f,libro),activas=vigentes36(f);
 const lista=(historia?f.notas:activas).map(n=>{
  const texto=n.tipo==='control'?controlDia36({notas:f.notas.slice(0,n.id-1)},n.tema,n.texto).texto:n.tipo==='resultado'?'Ensayo reproducible · /investiga '+n.texto:n.tipo==='enfoque'?palabras[n.texto]:n.texto;
  const aviso=activas.includes(n)?'':' [reemplazada]';
  return n.id+'. '+tipos[n.tipo]+aviso+(n.corrige?' (corrección)':'')+' · '+texto
 });
 const calculo=presupuesto36(f,t.tema);
 if(calculo?.tipo==='estimación')lista.push('Notas usadas en el cálculo actual · '+calculo.notas.join(', ')+'.');
 return ['Idea '+f.id+' · '+palabras[t.tema]+' · '+t.origen,...lista,resumen37({ideas:[f]}),esWindows(f)?'Orden de los contadores · '+columnas.join(', '):'','Siguiente paso',proximo(f,libro)].filter(Boolean).join('\n')
}
function fuentes(f,libro){
 const texto=f.notas[0].texto;
 const t=enfoque(f,libro).tema;
 const porTema={archivo:[333,45,315],energia:[45,19,20],conexion:[315,317,322],equipo:[325,419,423],rendimiento:[209,19,20],modelo:[7,21,26],abierta:[2,5,6]};
 const refs=porTema[t].map(i=>{const k='IR-'+String(i).padStart(3,'0');return '/inversa '+k+' · '+habilidades[k].nombre});
 const temas=esVm(texto)?buscar16(texto).slice(0,2).map(v=>'/windows '+v.id+' · '+v.titulo):[];
 return ['Material local para estudiar la pregunta de '+palabras[t]+'. Estas fichas sugieren métodos y no verifican tus datos.',...refs,...temas].join('\n')
}
const esVm=t=>/\b(?:reverse windows|laplace|mundo x|trazas? de (?:arranque|windows)|pasos de windows)\b/.test(normal36(t));
function probar(f,libro){
 const {tema}=enfoque(f,libro);
 if(tema==='rendimiento'&&esVm(f.notas[0].texto))return {experimento:'windows'};
 const estado=presupuesto36(f,tema),plan=vigentes36(f).filter(n=>n.tipo==='prueba').at(-1);
 const lineas=[estado?.texto,plan?'La prueba que propusiste fue «'+plan.texto+'».':null,proponer[tema]];
 if(tema==='archivo')lineas.push('Puedo medir el efecto del formato sobre dos registros históricos con /investiga archivo.');
 if(tema==='conexion')lineas.push('El acceso al barco y a sus equipos queda pendiente. No tengo una medición de esa tarea.');
 return {texto:lineas.filter(Boolean).join('\n')}
}
const palabrasTema=[
 ['archivo',/\b(?:almacenamiento|archivos?|espacio|disco|guardar|datos guardados)\b/],
 ['energia',/\b(?:energia|consumo|electricidad|bateria)\b/],
 ['conexion',/\b(?:sin (?:internet|red|conexion|cobertura)|offline|conexion)\b/],
 ['equipo',/\b(?:equipo|tripulacion|humanos|personas|turnos|colaboracion)\b/],
 ['rendimiento',/\b(?:rendimiento|latencia|rapidez|velocidad)\b/],
 ['modelo',/\b(?:deduccion|modelo|regla|formula|patron)\b/]
];
function alias(t){
 const p=palabrasTema.filter(([,r])=>r.test(t));
 return p.length===1?p[0][0]:null
}
function gestionarIntencion(n,eleccion,actual){
 if(!eleccion||eleccion===actual)return false;
 return actual==='abierta'||/^(?:primero|mejor|prefiero|empecemos|vamos|me interesa)\b/.test(n)
}
function sostener(libro,p,save){
 const previo=p.cuaderno36;
 p.cuaderno36=perfil36(libro);
 try{save()}catch(e){p.cuaderno36=previo;throw e}
}
export function guiaLocal36({reloj=Date.now}={}){
 let esperando=false;
 function turno(q,p,s,save){
  let cmd=q.startsWith('/')?q.split(/\s+/)[0].toLowerCase():'',arg=q.slice(cmd.length).trim(),n=normal36(q);
  if(cmd==='/nuevo'&&p.cuaderno36?.actual&&!p.topics.paused){
   sostener({...p.cuaderno36,actual:0},p,save)
  }
  if(['/nuevo','/pausa','/reanuda','/salir','/reiniciar-temas'].includes(cmd)){esperando=false;return null}
  if(cmd==='/ayuda39'||cmd==='/ayuda38'||cmd==='/ayuda37'||cmd==='/ayuda36'||n==='/idea ayuda')return ayuda36;
  if(!cmd&&/^(?:solo escuchame|escuchame|solo escucha|no me hagas preguntas|no quiero hablar de eso|cambiemos de tema|hablemos de otra cosa|pausa el aprendizaje|reanuda el aprendizaje)$/.test(n)){esperando=false;return null}
  if(!cmd&&(s.hilo23?.escucha||s.sesion24?.escucha||s.hilo23?.preguntas===false||s.sesion24?.preguntas===false))return null;
  if(n==='/ensayo36')return demo36();
  if(n==='/tabla36'||n==='/tabla'||n==='/analizar-tabla')return ejemploTabla36;
  const libro=structuredClone(p.cuaderno36??perfil36()),d=libro.ideas.find(u=>u.id===libro.actual);
  const pausaActiva=p.topics.paused;
  const limitado=()=>p.viaje35&&(p.viaje35.promesa||impedimentos35(p.viaje35).length)?orientacion35(p.viaje35):'';
  if(cmd==='/tabla36'||cmd==='/tabla'||cmd==='/analizar-tabla'){
   if(pausaActiva)return pausa;
   const tope=limitado();if(tope)return tope;
   if(cmd==='/analizar-tabla'||!d&&cmd==='/tabla36')return resumirTabla36(arg);
   return d?investigar37(p,libro,d,arg,save,reloj()):sin
  }
  if(cmd==='/contraste-idea')return d?contrasteIdea37(p,libro,d,arg,save,reloj()):sin;
  if(cmd==='/predecir-idea')return d?predecir37(d,arg):sin;
  if(n==='/pendientes'||!cmd&&/^(?:que (?:quedo|tenemos) pendiente en (?:las|mis) ideas|que tablas (?:faltan|quedan pendientes))$/.test(n))return resumen37(libro,true)||'No quedan tablas sin resolver en el cuaderno.';
  if(n==='/ideas')return libro.ideas.length?libro.ideas.map(u=>(u===d?'• ':'')+u.id+' · '+u.notas[0].texto).join('\n')+'\n/retomar-idea N':sin;
  if(cmd==='/borrar-idea'){
   const i=Number(arg.split(/\s+/)[0]);
   if(arg!==i+' confirmar'||!libro.ideas.some(x=>x.id===i))return 'Usa /borrar-idea N confirmar con un número de /ideas. Las copias previas siguen separadas.';
   libro.ideas=libro.ideas.filter(x=>x.id!==i);
   if(libro.actual===i)libro.actual=0;
   sostener(libro,p,save);esperando=false;return 'Eliminé la idea '+i+' y sus ejemplos de enfoque del perfil activo.'
  }
  if(cmd==='/cuaderno'||cmd==='/historia-idea'||d&&!cmd&&/^(?:que sabemos|que sabemos hasta ahora|sigamos|continuemos|retoma mi idea|que sabemos del barco|muestrame la idea|resume la idea|retomemos la idea|resumen de mi idea)$/.test(n))return d?ficha(d,libro,cmd==='/historia-idea'):sin;
  if(cmd==='/fuentes-idea')return d?fuentes(d,libro):sin;
  if(cmd==='/siguiente-idea'||d&&!cmd&&/^(?:que (?:nos )?falta(?: saber)?|cual es el siguiente paso de mi idea|sigamos con (?:mi |la )?idea)$/.test(n))return d?proximo(d,libro):sin;
  if(d&&!cmd&&/^(?:por que|como (?:lo )?(?:dedujiste|calculaste|sabes)|explica tu propuesta)$/.test(n)){
   const t=enfoque(d,libro);
   return 'Partí de «'+d.notas[0].texto+'». Elegí '+palabras[t.tema]+' por '+t.origen+'. '+(presupuesto36(d,t.tema)?.texto??proponer[t.tema])+'\nSi entendí mal, puedes decirme «me refiero a…».'
  }
  if(cmd==='/retomar-idea'||cmd==='/cerrar-idea'){
   if(pausaActiva)return pausa;
   const f=libro.ideas.find(f=>String(f.id)===arg);
   if(!f&&cmd==='/retomar-idea')return 'Elige un número de /ideas.';
   libro.actual=cmd==='/cerrar-idea'?0:f.id;
   sostener(libro,p,save);esperando=false;
   return libro.actual?ficha(f,libro):'Cerré la idea. Puedes usar /ideas para retomarla.'
  }
  if(!cmd&&/^(?:(?:hola|oye|bueno) )?(?:tengo (?:una|otra) idea|se me ocurrio (?:algo|una idea)|quiero hacer algo)(?:[, ]+(?:pero )?(?:desconozco|no se|no tengo idea|no entiendo|no sabria).*)?$/.test(n)){
   if(pausaActiva)return pausa;
   esperando=true;return inicios
  }
  if(esperando&&!cmd&&/^(?:cancelar|dejalo|olvidalo|cancela|otro tema)$/.test(n)){esperando=false;return 'Dejé la pregunta abierta sin guardar nada.'}
  if(!cmd&&(esperando||/^(?:tengo una idea[,: ]+(?:quiero|me gustaria|que|hacer|construir)|mi idea (?:es|seria) |imaginemos que |quiero (?:crear|construir|disenar|hacer) (?:un |una |mi )?(?:barco|base (?:movil|tecnologica)|taller (?:movil|flotante))|quiero que (?:mi |el |nuestro )?(?:barco|tripulacion|taller) )/.test(n))&&!/^(?:pausa|reanuda) el aprendizaje/.test(n)){
   arg=q.replace(/^(?:tengo una idea[,: ]+|mi idea es )/i,'').trim();cmd='/idea'
  }
  if(cmd==='/idea'){
   if(pausaActiva)return pausa;
   if(!arg){esperando=true;return inicios}
   admitir(arg);
   check(libro.ideas.length<12,'Tienes 12 ideas. Retoma una con /retomar-idea o revisa /ideas.');
   const f={id:libro.proxima++,notas:[]};
   anotar(f,'meta',arg);libro.actual=f.id;libro.ideas.push(f);
   const t=enfoque(f,libro);
   const salida='Idea '+f.id+' · «'+arg+'»\n'+(t.tema!=='abierta'?'Empezaría por '+palabras[t.tema]+(t.origen==='corrección local'?' según tu corrección anterior':'')+'. ':'')+pregunta(f,t.tema);
   sostener(libro,p,save)
   esperando=false;return salida
  }
  const directo=n.match(/^\/investiga (windows|archivo)$/)?.[1]||(!cmd&&/^(?:investiga|revisa|comprueba|analiza) (?:las (?:trazas|cuentas) de |los pasos de )?reverse windows$/.test(n)?'windows':'');
  const probarAhora=d&&!cmd&&/^(?:pon(?:lo|la) a prueba|pruebalo|pruebala|como (?:lo |la )?(?:comprobamos|probamos)|investiga mi idea|investiga esto|contrasta la idea)$/.test(n);
  if(directo||cmd==='/probar-idea'||probarAhora){
   if(pausaActiva)return pausa;
   const tope=limitado();if(tope)return tope;
   if(!directo&&!d)return sin;
   if(!directo&&d.estudios?.length)return [resumen37({ideas:[d]}),siguiente37(d)].join('\n');
   const r=directo?{experimento:directo}:probar(d,libro);
   if(!r.experimento)return r.texto;
   const ensayo=r.experimento,texto=ensayos[ensayo]();
   if(d&&(!directo||ensayo==='archivo'&&enfoque(d,libro).tema==='archivo'||ensayo==='windows'&&esVm(d.notas[0].texto))&&!d.notas.some(x=>x.tipo==='resultado'&&x.texto===ensayo)){
    anotar(d,'resultado',ensayo);
    const fm=ensayo==='archivo'?formato37():null;
    const detalle=fm?'\nEl ahorro de '+fm.delta+' bytes por registro coincidió en '+fm.controles+' controles de estas trazas.':'';
    return texto+detalle+'\n'+registrarEnsayo37(p,libro,d,save,reloj(),ensayo)
   }
   return texto+(d&&d.notas.some(x=>x.tipo==='resultado'&&x.texto===ensayo)?'\nResultado ya registrado. Se conserva el plazo.':'')
  }
  if(!d)return ['/control-dia','/criterio-idea','/hecho','/creo','/duda-idea','/plan-idea','/enfoque','/simular-idea','/corrijo'].includes(cmd)?sin:null;
  if(!cmd){
   if(/^(?:no (?:entiendo|se como (?:hacerlo|empezar))|explicamelo mas facil|por donde (?:empiezo|empezamos)|no tengo ni idea)$/.test(n)){
    const t=enfoque(d,libro).tema;
    if(t==='abierta')return 'No hace falta saber construirlo todavía. Imagina un día normal después de conseguirlo. ¿Qué podrías hacer ese día que hoy no puedes?';
    return 'Vayamos por partes. '+proponer[t]+'\n'+pregunta(d,t)
   }
   const modo=n.match(/^(?:y si |que (?:pasaria|pasa) si |simula (?:que )?)(.+)/);
   const correccion=n.match(/^(?:no[, ]+)?(?:me refiero a|hablaba de|el enfoque es|quise decir) (?:l[ao]s? |el )?(.+)/);
   const simple=n.replace(/^(?:el |la |los |las )/,'');
   const tema=correccion?alias(correccion[1]):simple.length<34&&/^(?:almacenamiento|espacio|guardar datos|energia|consumo|trabajar sin (?:internet|conexion)|sin (?:internet|red|conexion)|equipo|tripulacion|rendimiento|deduccion|modelo)$/.test(simple)?alias(simple):null;
   const registroDia=n.match(/^(?:el total (?:medido )?(?:de hoy|del dia) (?:es|fue)|en (?:una jornada|un dia|el dia) medimos|hoy medimos) (\d+(?:[.,]\d+)?\s*(?:[kmgt]i?b|k?wh))$/);
   const respuestaMeta=/^(?:(?:que |para que |quiero |quisiera |me gustaria |primero |me interesa |prefiero |necesito |empecemos (?:con|por) |vamos (?:con|por) |mejor |poder )+|(?:guardar|trabajar|organizar|registrar|consultar|almacenar|medir|comprobar|conservar|buscar|abrir|leer|acceder|hacer) )/.test(n);
   const humano=/^(?:(?:mi|la|nuestra) )?tripulacion (?:sera|es|va a ser) (?:completamente |solo |totalmente )?humana\b/.test(n);
   if(humano){
    if(pausaActiva)return pausa;
    anotar(d,'dato',admitir(q));sostener(libro,p,save);
    return 'Entendido. La tripulación será humana. Yo puedo ayudarles a investigar y documentar lo que descubran. '+proximo(d,libro)
   }
   if(registroDia){cmd='/control-dia';arg=q.match(/\d+(?:[.,]\d+)?\s*(?:[kmgt]i?b|k?wh)/i)[0]}
   else if(/^(?:funciona si|funcionara si|funcionaria si|seria un exito si|lo dare por bueno si|necesitamos poder|poder |debe permitir|quiero poder|la prueba consiste en|la tarea es)\b/.test(n)){cmd='/criterio-idea';arg=q}
   else if(modo&&/\d/.test(n)&&['archivo','energia'].includes(enfoque(d,libro).tema)){cmd='/simular-idea';arg=q}
   else if(tema){cmd='/enfoque';arg=tema}
   else if(respuestaMeta&&!/\d/.test(n)&&!/[?¿]/.test(q)&&!/^quiero (?:poder|cambiar de tema|practicar|hablar|programar|una pausa|aprender a programar)\b/.test(n)){
    const actual=enfoque(d,libro).tema;
    const eleccion=alias(n);
    if(gestionarIntencion(n,eleccion,actual)){
     cmd='/enfoque';arg=eleccion;
    }else if(/^(?:buscar |consultar |abrir |leer |acceder |guardar |escribir |organizar |que (?:cualquier|todos) |(?:quiero |que )?(?:funcione|podamos|pueda) |quiero (?:guardar|consultar|trabajar))/.test(n)){
     cmd='/criterio-idea';arg=q
    }
   }
   else if(/^(?:no[, ]+)?(?:corrijo|correccion|me equivoque|rectifico|en realidad|el dato correcto es|quise decir)[, :]/.test(n)){
    cmd='/corregir-campos';arg=q
   }
   else if(/^(?:creo que|mi hipotesis es|supongo que|supongamos que|me parece que|estimo que) /.test(n)){cmd='/creo';arg=q}
   else if(/^(?:falta saber|aun no sabemos|todavia no sabemos|nos falta averiguar|no sabemos si|desconozco si) /.test(n)){cmd='/duda-idea';arg=q}
   else if(/^(?:se que|medimos|medi|ya probe|el dato es|observamos|comprobamos que|el resultado fue) /.test(n)){cmd='/hecho';arg=q}
   else if(!/[?¿]/.test(q)&&/\b\d+(?:[.,]\d+)?\s*(?:personas?|tripulantes?|dias?|[kmgt]i?b|k?wh)\b|\bsomos \d+\b/.test(n)&&!/^(?:calcula|ejemplo|ejemplos|predice|reto|programa|cuanto|que )\b/.test(n)){cmd='/hecho';arg=q}
  }
  if(cmd==='/simular-idea'){
   const t=enfoque(d,libro).tema;
   if(!arg)return 'Indica qué quieres variar, por ejemplo «¿y si somos 8?».';
   const r=presupuesto36(d,t,arg);
   return 'Escenario temporal. Conservé tu cuaderno.\n'+(r?.texto??'Me falta una relación cuantitativa. Puedo calcular almacenamiento o energía con unidades.')
  }
  if(cmd==='/control-dia'){
   if(pausaActiva)return pausa;
   if(!/^\d+(?:[.,]\d+)?\s*(?:[kmgt]i?b|k?wh)$/i.test(arg))return 'Escribe solo el total observado de un día, por ejemplo /control-dia 18 GB.';
   const tema=enfoque(d,libro).tema;
   const c=controlDia36(d,tema,arg);
   anotar(d,'control',admitir(arg),{tema});sostener(libro,p,save);
   return c.texto
  }
  const tiposCmd={'/criterio-idea':'criterio','/hecho':'dato','/creo':'supuesto','/duda-idea':'pendiente','/plan-idea':'prueba','/enfoque':'enfoque','/corrijo':'dato','/corregir-campos':'dato'};
  if(!Object.hasOwn(tiposCmd,cmd))return null;
  if(pausaActiva)return pausa;
  let tipo=tiposCmd[cmd],attrs={};
  if(cmd==='/enfoque'){
   arg=normal36(arg);
   if(!Object.hasOwn(palabras,arg))return 'Elige archivo, energia, conexion, equipo, rendimiento, modelo o abierta.';
  }else if(cmd==='/corrijo'){
   const m=arg.match(/^(\d+)\s+(.+)$/),previa=m&&vigentes36(d).find(x=>x.id===Number(m[1]));
   if(!previa||!['dato','supuesto','pendiente','prueba'].includes(previa.tipo))return 'Usa /corrijo N TEXTO con el número de una nota vigente de /cuaderno.';
   tipo=previa.tipo;arg=m[2].trim();attrs={sustituye:previa.id,corrige:true}
  }else if(cmd==='/corregir-campos'){
   if(!mediciones36(arg).length)return 'Para corregir texto indica el número que ves en /cuaderno con /corrijo N TEXTO.';
   attrs={corrige:true}
  }
  admitir(arg);const nota=anotar(d,tipo,arg,attrs);
  // La elección explícita es reutilizable. Las inferencias por texto libre quedan ligadas a esta idea.
  if(tipo==='enfoque'&&!q.startsWith('/')&&!/me refiero|hablaba de|quise decir|enfoque es/.test(n)&&n.length>24){
   nota.propuesta=true;
   anotar(d,'criterio',admitir(q))
  }
  const resumen=nota.id+'. '+(nota.propuesta?'Enfoque propuesto':tipos[tipo])+' · '+(tipo==='enfoque'?palabras[arg]:arg);
  const respuesta=resumen+'\n'+proximo(d,libro);
  sostener(libro,p,save);return respuesta
 }
 return {turno}
}
const ejemploTabla36='La primera columna es el total. Separo ajuste y control. Prueba sin guardar con /analizar-tabla {"ajuste":[[3,1,2],[5,3,2],[7,2,5],[8,6,2]],"control":[[11,6,5],[15,7,8],[14,3,11]]}';
export function demo36(){
 const local=guiaLocal36(),p={topics:{paused:false},cuaderno36:perfil36()};
 const qs=['Tengo una idea, pero no sé cómo hacerla realidad','Quiero que mi barco sea una base autosuficiente','Almacenamiento','Somos 6 personas, tenemos 500 GB libres y vamos a viajar 30 días','Creo que generamos 2 GB por persona al día','¿Y si somos 10?','Hoy medimos 18 GB','Corrijo, medimos 3 GB por persona al día','/cuaderno','/investiga windows'];
 return qs.map(s=>'X · '+s+'\nFRANKY · '+local.turno(s,p,{},()=>{})).join('\n\n')
}

