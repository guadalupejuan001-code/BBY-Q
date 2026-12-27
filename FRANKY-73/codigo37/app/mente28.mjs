import {desdePython28,consejo28,ejemplosVerbales28} from './experiencia28.mjs';
import {texto28,seleccionar28} from './selector28.mjs';
import {evaluar,descripcion,validar} from './motor15.mjs';
import {proyecto28,interpretar28,nombre28} from './proyecto28.mjs';
import {verbal28} from './lectura28.mjs';
import {razonar28} from './razonar28.mjs';
import {sintesis28} from './sintesis28.mjs';
import {memoriaTurno28,validarMemoria28,anota28,voces28} from './memoria28.mjs';
import {reservado24} from './aprender24.mjs';
export const guia28=[
 'FRANKY · Módulo 28 · Taller local',
 '«Escribe una función en Python que quite duplicados, conserve los positivos y sume sus cuadrados». Después «Prueba con [2,-1,2,4]» o «Ahora en JavaScript».',
 '«Aprende brillo. [1,2,3,4] da 20 y [2,5,2] da 8». Después «Valida con [4,6] da 52 y [-2,5] da 4». Luego «Usa brillo con [3,8,1]».',
 '«0 → 4, 1 → 7, 3 → 13. Predice para 7». Después «¿Y para 9?» y «¿Cómo lo dedujiste?».',
 '«Para mí depurar significa quitar duplicados». Después «Crea un proyecto Python para depurar». Para conservar el término di «Guarda mis asociaciones».',
 '/investigar 74 · /ciclos28 · /habilidades28 · /aplica ensayo74 [4,2,-1] · /retira ensayo74',
 '/descubre limpia [[[3,-2,3,0],[3,-2,0]],[[2,2,1,2],[2,1]]] · /evidencia [entrada,salida] · /valida [[entrada,salida],[entrada,salida]] · /refuta limpia [entrada,salida]',
 '/causa {"base":{"carga":4},"reglas":{"tiempo":{"carga":3,"_":2}},"cambiar":{"carga":2}} · /supuesto {"carga":5}',
 '/factorial {"base":[15,15,14],"A":[12,12,11],"B":[11,12,11],"AB":[9,10,9]}',
 '/simular {"t":8,"cuerpos":[{"id":"A","p":[0,0,0],"v":[1,0,0],"r":1},{"id":"B","p":[6,0,0],"v":[0,0,0],"r":1}],"alternativas":[{"id":"A","v":[1,1,0]}]}',
 '/criterio28 · /balance28 · /diario ver · /diario verificar · /diario desactivar · /diario activar · /diario borrar · /pausa · /reanuda · /nuevo'
].join('\n\n');
const j=JSON.stringify;
const codifica=/\b(?:python|javascript|nodejs|escribe una funcion|crea una funcion|implement(?:a|ar|ame|emos|es|en|e)|un script|haz una funcion|hazme una funcion|genera una funcion|programame|codigo (?:para|que)|programa (?:que|una funcion|para|algo)|proyecto (?:que|para|completo))\b/;
const tipoRuta=s=>/proyecto|programa|habilidad|control de salida/.test(s)?'programar':/movimiento|proyeccion/.test(s)?'simular':/significado|definici/.test(s)?'definir':/inferencia|contraste|descubrimiento/.test(s)?'inferir':/causal|factorial|experimento/.test(s)?'comparar':'analizar';
const coincide=(p,controles)=>controles.every(([x,y])=>{try{return j(evaluar(p,x))===j(y)}catch{return false}});
function glosar(n,estado,p){
 const voces=voces28(estado,p).sort((a,b)=>b.k.length-a.k.length);
 for(const v of voces){
  const term=texto28(v.tema).replace(/^(?:el|la|los|las|mi) /,'');
  const def=texto28(v.v);
  if(!/^[\p{L}0-9_ -]{3,55}$/u.test(term)||!/\b(?:suma\w*|orden\w*|elimin\w*|quit\w*|dej\w*|conserv\w*|invert\w*|duplic\w*|contar|seleccion\w*|extra\w*|filtr\w*|descart\w*)\b/.test(def))continue;
  const re=new RegExp('(^| )'+term+'(?=$| )','u');
  if(re.test(n))return {texto:n.replace(re,(_,x)=>x+def),termino:v.tema,def:v.v}
 }
 return {texto:n}
}
function programar(q,n,h,m,d,estado,p,anotar){
 const test=q.match(/^(?:\/control28 |(?:ahora |y )?(?:pru[eé]ba|ejec[uú]ta|apl[ií]ca|eval[uú]a|corre|calc[uú]la|[¿]?qu[eé] (?:sale|devuelve|da))?(?:lo|la)?\s*(?:si (?:te )?doy |con |para |en |a )?)(\[[\d,\s-]*\])\s*(?:(?:->|→|deber[ií]a (?:dar|devolver|ser)|da|esperaba)\s*(\[[\d,\s-]*\]|-?\d+))?[.?!]*$/i);
 if(test&&h.ultimoPrograma){
  const x=JSON.parse(test[1]),p0=h.ultimoPrograma,y=evaluar(p0,x),partes=[];
  for(let i=1;i<=p0.ops.length;i++)partes.push(i+' · '+j(evaluar({ops:p0.ops.slice(0,i)},x)));
  let r='Resultado · '+j(y)+'.';
  if(test[2]){
   const v=JSON.parse(test[2]),ok=j(v)===j(y);
   if(h.controles.some(([a,b])=>j(a)===j(x)&&j(b)!==j(v)))throw Error('La misma entrada tiene dos resultados de referencia. Define el contrato de nuevo.');
   if(!h.controles.some(([a])=>j(a)===j(x)))h.controles=[...h.controles,[x,v]].slice(-20);
   anotar(ok?'control correcto':'control fallido');
   if(!p.topics.paused){const c=d.resultados.programar??=[0,0];c[ok?0:1]++}
   if(!ok){h.revisar=true;h.proyecto=null;r+=' Esperabas '+j(v)+'. Suspendí la exportación. Corrige la operación con «No, quería …» y volveré a comprobar los controles del hilo.'}
   else r+=' Coincide con la referencia.'
  }
  if(h.revisar&&test[2])r+=' '+consejo28(h);
  return ['control de salida',r,partes.join('\n'),'Ejecuté las operaciones declaradas en el intérprete local. La referencia la proporcionaste tú.']
 }
 const solicitud=/^\/proyecto(?: |$)/.test(q),reusar=/^(?:(?:y |ahora |pasalo |hazlo |convierte (?:eso|esto) |conviertelo |dame |genera |crea |entregame |exporta |arma |quiero |como |en |a )+)(?:un |el )?(?:proyecto(?: completo)?(?: en (?:python|javascript))?|codigo|python|javascript|js)(?: tambien)?$/.test(n)||n==='/proyecto';
 const aplicar=/^(?:acepto|aplica|prueba|acepta) (?:tu |la |esa )?(?:correccion|reparacion|propuesta)$/.test(n);
 const corrige=aplicar||!!h.ultimoPrograma&&/^(?:no (?:quise decir|queria|quiero|era|me referia a|primero|mejor)|corrige|rectifico|me equivoque|mejor que|mejor usa|cambia |en vez de |añade |anade |agrega |deshaz el ultimo paso)/.test(n);
 const usa=d.skills.find(s=>new RegExp('(?:^| )'+s.nombre+' (?:con |sobre |a |para )?\\[').test(n));
 if(usa&&q.includes('[')&&q.endsWith(']')){h.controles=[];return sintesis28('/aplica '+usa.nombre+' '+q.slice(q.indexOf('[')),h,d,anotar)}
 if(!h.ultimoPrograma&&/^(?:dame |pasa\w* |ver |quiero |genera )?(?:el |su )?codigo (?:de (?:la )?regla )?en (?:javascript|js|python)$/.test(n))return null;
 if(!solicitud&&!codifica.test(n)&&!corrige&&!(reusar&&h.ultimoPrograma))return null;
 if(!solicitud&&!corrige&&!reusar&&/^(?:que es |que significa |como funciona |explica|estoy aprendiendo|hablame|cuando |no |sin |(?:me )?gusta )/.test(n))return null;
 if(/\b(?:rust|java|c\+\+|typescript|kotlin|php|ruby)\b/.test(n))throw Error('En este taller puedo generar proyectos en Python o JavaScript.');
 const lang=/\b(?:javascript|js|nodejs|node)\b/.test(n)?'js':n.includes('python')?'python':(reusar||corrige?h.lang:null)||'python';
 const nombre=(reusar||corrige?h.id:null)||nombre28(q);
 let prog,motivo='',rutas=[],glosa=null;
 if(aplicar){
  if(!h.revisar||!h.reparacion?.p||h.reparacion.pregunta)throw Error('Necesito separar los candidatos con otro control antes de aplicar una corrección.');
  prog=h.reparacion.p
 }
 else if(reusar){if(!h.ultimoPrograma)throw Error('Primero define una operación o aplica una habilidad.');prog=h.ultimoPrograma}
 else{
  let texto=q.replace(/^\/proyecto\s*/,'');
  const cambio=n.match(/^cambia (?:los |las )?(.+) por (?:los |las )?(.+)$/);
  if(corrige&&cambio){
   const antes=interpretar28(m,cambio[1]).p,despues=interpretar28(m,cambio[2]).p;
   if(antes.ops.length!==1||!h.ultimoPrograma.ops.some(o=>j(o)===j(antes.ops[0])))throw Error('No localicé un único paso anterior con esa descripción.');
   prog={ops:h.ultimoPrograma.ops.flatMap(o=>j(o)===j(antes.ops[0])?despues.ops:[o])}
  }else if(corrige&&n==='deshaz el ultimo paso')prog={ops:h.ultimoPrograma.ops.slice(0,-1)};
  else {
   if(corrige)texto=n.replace(/^(?:no (?:quise decir|queria|quiero|era|me referia a|mejor)|corrige|rectifico|me equivoque|mejor que|mejor usa|anade|agrega) /,'');
   glosa=glosar(texto28(texto),estado,p);
   const r=interpretar28(m,glosa.termino?glosa.texto:texto,d.skills);prog=r.p;rutas=r.rutas;
   if(corrige&&/^(?:anade|agrega)/.test(n))prog={ops:h.ultimoPrograma.ops.concat(prog.ops)}
  }
 }
 validar(prog);
 if((corrige||reusar)&&!coincide(prog,h.controles)){
  h.revisar=true;h.proyecto=null;
  return ['revisión de programa','Aún falla algún control anterior. Dejé la exportación suspendida.','Propón otra corrección o inicia un programa nuevo.']
 }
 const pr=proyecto28(prog,lang,nombre);
 if(!corrige&&!reusar)h.controles=[];
 h.ultimoPrograma=prog;h.lang=lang;h.id=nombre;h.proyecto=pr;h.revisar=false;h.reparacion=null;h.suma=null;
 if(corrige){anotar('método cambiado');motivo=h.controles.length?'Corregí el programa y comprobé '+h.controles.length+' referencias previas. ':'Corregí el programa. '}
 if(glosa?.termino)motivo+='Interpreto «'+glosa.termino+'» como «'+glosa.def+'». ';
 anotar('proyecto preparado');
 const aprendidas=rutas.filter(t=>!t.confirmadas?.length&&t.top).map(t=>t.top);
 return ['programación por composición',motivo+'El programa va a '+pr.titulo+'.',pr.fn+'\n'+pr.ejemplo+'\n\nProyecto de seis archivos con '+pr.cantidad+' casos de referencia. Puedes descargarlo o usar /exportar-proyecto en la terminal.\n'+pr.uso,'Ordené los pasos según sus dependencias y validé los tipos. '+(aprendidas.length?'El selector sugirió '+aprendidas.join(', ')+'. ':'')+'Las referencias generadas vienen del intérprete. Aún hace falta contrastarlas con salidas independientes.']
}
export function mente28(modelo){
 let h;
 function reset(){h={controles:[],apodos:[],cambios:[],idea:null}}
 reset();
 function turno(q,p,estado,save){
  q=q.trim();
  if(q==='/nuevo'||q==='/reiniciar-temas confirmar'){reset();return null}
  if(q==='/taller28')return guia28;
  if(!q||q.length>16000)return null;
  const n=texto28(q);
  if(q==='/criterio28'||h.respuesta&&/^(?:por que|como (?:lo )?(?:dedujiste|calculaste|decidiste|supiste|sabes|demuestras|averiguaste)|que metodo (?:usaste|elegiste)|explica tu (?:criterio|metodo))$/.test(n)){
   const r=h.respuesta;return r?'Método · '+r[0]+'. '+(r[3]||r[2]||r[1]):'Todavía no tengo una decisión del taller 28 que explicar.'
  }
  if(h.respuesta&&/^(?:mas breve|mas corto|resumelo|en una frase|solo el resultado|dame solo el resultado)$/.test(n))return h.respuesta[1];
  if(h.respuesta&&/^(?:amplia|mas detalle|dame los detalles|explicalo mejor|desarrolla)$/.test(n))return h.respuesta.slice(1).filter(Boolean).join('\n\n');
  const d=p.memoria28??=validarMemoria28(),pausa=!!p.topics?.paused,antes=j(d),antesVoces=j(p.asociaciones24),antesLibro=j(p.dialogo23);
  const anotar=t=>{if(!pausa)anota28(d,t)};
  if(q==='/balance28')return 'Controles de programación con referencias aportadas por ti · '+(d.resultados.programar??[0,0]).join(' correctos / ')+' fallidos. Habilidades experimentales activas · '+d.skills.length+'. Eventos conservados · '+((p.archivo51?.total??0)+d.diario.length)+'.';
  if(pausa&&/^\/(?:investigar|descubre|evidencia|valida|refuta|retira)(?: |$)/.test(q))return 'El aprendizaje está en pausa. Puedes consultar lo aprendido o usar /reanuda.';
  if(/^\/(?:pausa|reanuda)$/.test(q)||/^(?:pausa|reanuda|deten) el aprendizaje/.test(n)){h.busca=null;h.idea=null;return null}
  if(!q.startsWith('/')&&(/^(?:olvida este tema|cambiemos de tema|otra cosa|hablemos de otra cosa|ya basta|no quiero que|solo escucha|solo quiero que me escuches)/.test(n)||estado.hilo23?.escucha||estado.sesion24?.escucha)){reset();return null}
  if(q.startsWith('/')&&!/^\/(?:control28|proyecto|diario|investigar|descubre|evidencia|valida|aplica|refuta|retira|habilidades28|ciclos28|causa|supuesto|factorial|simular|trayectoria)(?: |$)/.test(q)){h.respuesta=null;return null}
  // Distinguir colecciones aritméticas de números de contacto. No se aprende el contenido de la lista.
  const normalPrivado=/\bsum\s*\(|^\/?control28 |^(?:(?:prueba|ejecuta|aplica|calcula|usa|con|para|valida|aprende)\b|\[)/i.test(q)||h.suma? q.replace(/\[\s*(?:-?\d{1,6}\s*,\s*)+-?\d{1,6}\s*\]/g,' lista '):q;
  if(!q.startsWith('/')&&reservado24(normalPrivado.replace(/(-?\d{1,5})\s*(?:->|→|=>)\s*(-?\d{1,5})/g,' par '))&&!/\b(?:python|javascript|sql|funcion)\b/.test(n)){h.respuesta=null;return null}
  try{
   let r=memoriaTurno28(q,h,p,estado,d,anotar);
   if(!r)r=sintesis28(q,h,d,anotar);
   if(!r&&!q.startsWith('/')&&!pausa)r=ejemplosVerbales28(q,h,d,anotar);
   if(!r)r=razonar28(q,h);
   if(!r&&!q.startsWith('/'))r=verbal28(q,h);
   if(r?.[0]==='comprensión de Python'&&h.suma){
    h.ultimoPrograma=desdePython28(h.suma);h.proyecto=null;h.id='resolver';h.lang='python';h.controles=[];h.revisar=false;
    if(h.ultimoPrograma&&r[2])r[2]+=' Puedes pedirme «Conviértelo en un proyecto».'
   }
   if(!r)r=programar(q,n,h,modelo,d,estado,p,anotar);
   if(!r&&!q.startsWith('/')&&n.length>24&&/(?:deduc|que regla|que algoritmo|como predigo|averigua la funcion)/.test(n)){
    const eleccion=seleccionar28(modelo,n);
    if(eleccion.top==='deducir')r=['solicitud de evidencia','¿Qué entradas y salidas observaste? Con tres pares numéricos puedo comparar reglas. Con listas puedo buscar una composición mediante /descubre.']
   }
   if(r?.[0]==='modelo causal')anotar('experimento causal');
   if(r?.[0]==='movimiento continuo')anotar('simulación completada');
   if(r?.[0]==='inferencia numérica')anotar('inferencia revisada');
   if(r?.[0]==='transferencia de habilidad'){h.controles=[];h.id='resolver';h.proyecto=null}
   if(!r){h.respuesta=null;return null}
   if(antes!==j(d)||antesVoces!==j(p.asociaciones24)||antesLibro!==j(p.dialogo23)||/^recuerda que |^guarda que /.test(n))save();
   h.respuesta=r;
   return [r[1],r[2]].filter(Boolean).join('\n\n')
  }catch(err){
   p.memoria28=JSON.parse(antes);h.respuesta=null;
   if(q.startsWith('/proyecto')||codifica.test(n)||/^(?:cambia |corrige |no queria )/.test(n))h.proyecto=null;
   return err instanceof SyntaxError?'Revisa la estructura de los datos JSON. Usa /taller28 para ver ejemplos.':err.message
  }
 }
 return {turno,reset,investigacion:()=>h.busca,descartar:()=>{h.busca=null;h.proyecto=null;h.ultimoPrograma=null;h.respuesta=null},proyecto:()=>h.proyecto??null,escena:()=>h.escena??null}
}
