import {pulso50} from './pulso50.mjs'
import {consulta50,balance50} from './vida50.mjs'
import {variacion50} from './variacion50.mjs'
import {segunda50} from './segunda50.mjs'
import {nakama49} from './nakama49.mjs';
import {consulta48,reflexion48} from './rumbo48.mjs';
import {identidad48,destino48,perfilViaje35} from './proposito35.mjs';
import {balance40} from './banco40.mjs';
import {limites39,contrastar39} from './juicio39.mjs';
import {nuevo23} from './hilo23.mjs';
import {entrenadas38} from './entrenamiento38.mjs';
// La memoria de un cálculo dura como máximo hasta el próximo cambio de tema.
// Los controles de lotes y sus puntos se administran por separado.
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {normal36} from './criterio36.mjs';
import {codes,total,portable} from './genesis13.mjs';
import {medir39} from './magnitudes39.mjs';
import {consultar39} from './catalogo39.mjs';
import {calcular39} from './aritmetica39.mjs';
import {leerCriterio39} from './criterio39.mjs';

const leer=n=>JSON.parse(readFileSync(new URL('datos/'+n+'.json',import.meta.url),'utf8'));
const auditoria=leer('auditoria38'),banco=leer('entrenamiento38');
const debil=Object.entries(auditoria).filter(([k])=>k!=='alterada').sort(([,a],[,b])=>a.confirmadas/a.tareas-b.confirmadas/b.tareas)[0];
const etiquetas={fuera:'residuos de divisiones',afin:'transformaciones afines',compuesta:'composiciones',base:'operaciones básicas',encadenada:'operaciones encadenadas'};
const form=n=>n.toLocaleString('es-ES',{useGrouping:true});
const codigos=Object.keys(codes),habilidades=codigos.filter(k=>k.includes('-')).length;
export const ayuda39=['FRANKY 53 · Metacognición',
 'Pregunta «Antes tardaba 100 segundos y ahora 80. ¿Cuánto mejoró?», luego «¿Y en velocidad?» o «Corrijo, ahora son 70 segundos».',
 'Prueba «Aplica r00001j a [4,1,3]» y «¿Cómo lo sabes?».',
 '/revisa · Vuelve a calcular y muestra la comprobación del último turno compatible.',
 '/metacognicion · Métodos, controles y límites medidos. /errores · Qué revisar primero.',
 '/ensayo39 · Diálogo de ejemplo sin modificar tu perfil.'].join('\n');
const inicial=()=>({verificada:0,faltan:0,conflicto:0,revisiones:0,correcciones:0,fallos:0,cautelas:0});
function prioridades(p){
 const c=leerCriterio39(p.criterio39);
 const estudios=(p.cuaderno36?.ideas??[]).flatMap(i=>(i.estudios??[]).map(e=>({id:i.id,estado:e.estado})));
 const espera=estudios.find(e=>e.estado==='refutada')??estudios.find(e=>e.estado==='pendiente');
 const [tipo,resultado]=debil;
 const pendiente=c.alertas.length?'En los próximos lotes contrastaré '+(c.alertas.length===1?'1 fórmula que falló antes de usarla como atajo.':c.alertas.length+' fórmulas que fallaron antes de usarlas como atajo.'):
  espera?'Primero retomaría la idea '+espera.id+' con un ejemplo que distinga las hipótesis. Su tabla está '+espera.estado+'.':
  'Mi siguiente práctica debería ser con '+etiquetas[tipo]+' y ejemplos reservados nuevos.';
 const notas=Object.entries(c.metodos).map(([m,d])=>m+' · '+d.aciertos+' aciertos y '+d.fallos+' fallos').join('\n');
 return [pendiente,'En la prueba de tres horas de la edición 38, el resultado más bajo entre las familias válidas fue '+etiquetas[tipo]+' ('+form(resultado.confirmadas)+' de '+form(resultado.tareas)+').',
  balance40(),
  'Consulta /experimento40 para ver qué cambió al pedir mediciones al simulador.',
  notas?'Lotes personales con examen íntegramente nuevo desde la edición 39\n'+notas+'\nRevisiones por un fallo previo con examen nuevo · '+c.revisiones+'.':'Todavía no tengo resultados personales de lotes con exámenes nuevos en esta edición.'].join('\n')
}
export function resumenMeta39(p,m=inicial(),e=null,foco=null){
 return ['Metacognición · Conservo los fallos comprobados de los lotes. Las cuentas del chat no dan puntos.',
 identidad48+' '+destino48,reflexion48(p,e,foco),
 'En esta sesión comprobé '+m.verificada+' resultados. Casos con datos insuficientes · '+m.faltan+' · conflictos · '+m.conflicto+'.',
 'Conclusiones que requieren más evidencia · '+m.cautelas+'.',
 'Revisiones · '+m.revisiones+' · correcciones con datos nuevos · '+m.correcciones+' · errores de comprobación · '+m.fallos+'.',
 'Diagnóstico de mis métodos de cálculo',prioridades(p),'Puedo revisar una operación y su evidencia con /revisa. Una cuenta correcta no demuestra la causa de un cambio ni garantiza que yo haya entendido la intención.'].join('\n')
}
const inventario=()=> 'Propósito de FRANKY · Ser compañero de X. Puedes consultar mi habilidad con /nakama. Mi catálogo tiene '+form(habilidades)+' habilidades y '+(codigos.length-habilidades)+' especialidades. Genesis tiene '+form(total)+' registros y '+form(portable)+' programas portátiles. Hay '+form(banco.reglas)+' fórmulas numéricas del entrenamiento. Esos recuentos no demuestran dominio general. Puedo aplicar una regla, comparar medidas y revisar sus resultados.';
const ordenRevisar=/^(?:(?:pero|a ver|y|entonces|de verdad|si|tu|eh)[, ]+)*(?:seguro|estas seguro(?: de (?:eso|tu respuesta|ese resultado))?|segurisimo|de verdad|revisa(?:lo| (?:la cuenta|tu respuesta|el calculo|el resultado|eso))?|comprueba(?:lo| (?:la cuenta|el resultado))?|demuestralo|verificalo|te equivocaste|te equivocas|estas equivocad[oa]|eso es incorrecto|eso esta mal|no me cuadra|por que|como (?:lo sabes|sabes eso|lo calculaste|llegaste a (?:eso|ese resultado)|sacaste eso)|de donde (?:sale|salio|sacaste) (?:eso|ese resultado)|en que te basas|que (?:herramienta|metodo|formula) (?:usaste|elegiste)|explica(?:me)? (?:eso|la cuenta|el calculo|tu respuesta)|muestra(?:me)? (?:el calculo|la cuenta|la prueba|la evidencia)|otra vez|vuelve a calcular(?:lo)?)$/;
const pausa=/\b(?:no analices|solo (?:quiero que me escuches|escucha(?:me)?|te cuento|leeme)|sin (?:calcular|resolver|consejos)|no (?:calcules|hagas (?:la |las )?cuentas|resuelvas|uses (?:la |el )?(?:regla|calculadora|banco)|quiero (?:consejos|soluciones|que calcules|que resuelvas)))\b/;
const ajeno=/\b(?:ejemplos? [a-z]+\s*\[|codigo|python|javascript|escribe (?:un|una)|programa (?:un|una)|traduce|memoriz[aá]|recuerda que|anota que|guarda que)\b/;
const bases={medidas:medir39,catalogo:consultar39,cuenta:calcular39};
const explicarMetodo=/^(?:y )?(?:(?:por que|como|para que) (?:usaste|elegiste|escogiste|seleccionaste|decidiste usar) (?:esa |ese |esta |este |la |el )?(?:herramienta|metodo|operacion|formula|regla|procedimiento)|por que (?:esa|ese) (?:herramienta|metodo|operacion|formula|regla)|que (?:herramienta|metodo|formula) (?:usaste|elegiste)|como (?:lo )?comprobaste|en que te basaste)$/;
const razones={
 medidas:'Identifiqué un cambio entre dos valores. Reviso la referencia y las unidades antes de calcular el cambio relativo.',
 cuenta:'Reconocí una operación con dos valores. Uso aritmética exacta y compruebo el resultado por otra vía.',
 catalogo:'Reconocí una consulta sobre una regla del catálogo. Compruebo la ficha y, si hay una lista, contrasto dos cálculos.'
};
const nombres={medidas:'Comparación de medidas',catalogo:'Catálogo de fórmulas',cuenta:'Aritmética'};
const igual=(x,y,escala=1)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=1e-10*Math.max(escala,Math.abs(x),Math.abs(y));
function comprobar(tipo,r,q,contexto,proveedor){
 if(!r||!['verificada','faltan','conflicto'].includes(r.estado)||typeof r.respuesta!=='string'||!r.respuesta.trim()||!r.datos)throw Error();
 if(r.estado!=='verificada')return;
 if(typeof r.prueba!=='string'||!r.prueba.trim())throw Error();
 if(tipo==='medidas'){
  const c=r.calculo;
  if(!r.datos.inicio||!r.datos.fin||!igual(c.inicio+c.diferencia,c.fin,c.inicio)||
    (c.inicio===0?c.porcentaje!==null:!igual(c.porcentaje*c.inicio,100*c.diferencia)))throw Error()
 }
 // La prueba independiente es permanente. El historial solo modifica
 // el análisis de variantes que se añade después del resultado.
 segunda50(tipo,r)
 // Un proveedor alternativo solo puede publicar si coincide con la referencia.
 if(!Object.hasOwn(bases,tipo)||proveedor!==bases[tipo]&&!isDeepStrictEqual(r,bases[tipo](q,structuredClone(contexto))))throw Error()
}
export function metacognicion39(herramientas=bases,pulso=pulso50()){
 const companero=nakama49()
 let ultima=null,m=inicial(),hablamosDeOrigen=false;
 const borrar=()=>{ultima=null;hablamosDeOrigen=false};
 const dato=()=>ultima?{tipo:ultima.tipo,estado:ultima.r.estado,calculo:ultima.r.calculo}:null;
 function contexto(q,p={},s={},foco=null){
  analizando=!(p.topics?.paused||s.hilo23?.escucha||s.sesion24?.escucha||foco?.pausa)
  const seguimiento=hablamosDeOrigen
  hablamosDeOrigen=false
  if(q==='/ensayo50')return ensayo50()
  const interna=consulta50(q,pulso,s,foco,p.topics?.paused)
  if(interna!==null)return interna
  if(q==='/ensayo48')return ensayo48()
  if(q==='/ensayo49')return ensayo49()
  const respuesta=companero.turno(q,{p,s,foco,e:dato(),revisar,borrar})
  if(respuesta!==null)return respuesta
  const n=normal36(q)
  const siguiente=seguimiento&&/^(?:y )?(?:para que|por que|con que fin|con que proposito|cual es|para que lo hizo)$/.test(n)
  const r=consulta48(siguiente?'¿Para qué te creé?':q,p,s,dato(),foco)
  if(r!==null){
   // Una pregunta por el origen inicia otro tema. Valorar un resultado
   // conserva su comprobación disponible para /revisa.
   if(r.startsWith(identidad48)||r.startsWith('Soy FRANKY,')){borrar();hablamosDeOrigen=true}
  }
  return r
 }
 let analizando=true,falloExtra=false
 const fallo=(tipo=ultima?.tipo)=>{if(analizando&&tipo)pulso.paso(tipo,'fallo',null,falloExtra);falloExtra=false;borrar();m.fallos++;return 'No pude verificar esa respuesta. Necesito volver a los datos originales.'};
 function revisar(){
  if(!ultima)return 'No tengo una cuenta reciente para revisar. Envíame las medidas o la regla y los datos.';
  const {tipo,q,contexto,r,nota}=ultima;
  m.revisiones++;
  if(r.estado!=='verificada')return 'Aún no tengo un resultado comprobado. '+r.respuesta;
  try{
   const x=herramientas[tipo](q,structuredClone(contexto));
   comprobar(tipo,x,q,contexto,herramientas[tipo]);
   if(!isDeepStrictEqual(r,x))return fallo();
   const c=r.calculo;
   const velocidad=c?.porcentajeRendimiento!=null&&['ms','s','min','h'].includes(c.unidad)?
    ' Para la misma carga, el cociente de velocidades es el tiempo inicial dividido entre el final.':'';
   return nombres[tipo]+' · '+r.prueba+velocidad+' '+r.respuesta+(nota?' '+nota:'')
  }catch{return fallo()}
 }
 function turno(q,p={},s={},foco=null,consultado=false){
  function adicional(tipo,r,cambio=false){
   if(!analizando)return ''
   const evento=cambio?'correccion':(r.datos?.coincide===false||r.calculo?.coincideDeclaracion===false)?'conflicto':r.estado
   const x=pulso.paso(tipo,evento,r.estado==='verificada'?()=>{
    try{return variacion50(tipo,r)}catch(error){falloExtra=true;throw error}
   }:null)
   return x.extra?' Ejemplo hipotético · '+x.texto:''
  }
  if(!consultado){
   const r=contexto(q,p,s,foco)
   if(r!==null)return r
  }
  const n=normal36(q);
  const comando=q.startsWith('/');
  if(n==='/nuevo'||n==='/reiniciar-temas confirmar'){borrar();m=inicial();return null}
  if(!comando&&/\b(?:estoy (?:leyendo|citando)|es (?:solo )?una cita|no (?:la |lo )?ejecutes|no abras ningun|solo era un ejemplo)\b/.test(n)&&/\/[a-z]+/.test(n)){
   borrar();return 'Entendido. Lo tomo como una cita y dejo intacto tu perfil.'
  }
  const retomar=/^(?:ahora|ya) (?:si[, ]+)?(?:puedes |quiero que )?(?:calcula|resuelv|ayud|habl|aconsej|responde|dime)/.test(n);
  if(retomar){
   if(s.hilo23)s.hilo23.escucha=false;
   if(s.sesion24)s.sesion24.escucha=false
  }
  const escucha=s.hilo23?.escucha||s.sesion24?.escucha;
  if(!comando&&(escucha||pausa.test(n))){
   borrar();
   if(/\b(?:no analices|solo escucha(?:me)?|solo quiero que me escuches|no me des consejos|sin consejos)\b/.test(n)){
    if(s.hilo23)s.hilo23.escucha=true;
    if(s.sesion24)s.sesion24.escucha=true;
    if(!s.hilo23&&!s.sesion24&&/\d/.test(n))s.hilo23={...nuevo23(),escucha:true};
   }
   if(/\d/.test(n))return 'Te escucho. Puedes seguir.';
   return null
  }
  if(ultima&&explicarMetodo.test(n)){
   const razon=razones[ultima.tipo],confirmacion=revisar();
   return ultima?razon+' '+confirmacion:confirmacion
  }
  if(n==='/revisa'||ultima&&ordenRevisar.test(n)){
   if(ultima&&ultima.r.estado!=='verificada'&&(s.hilo23?.preguntas===false||s.sesion24?.preguntas===false))return 'Aún faltan datos compatibles para verificarlo.';
   return revisar()
  }
  if(ultima?.r.estado==='verificada'&&ultima.tipo!=='medidas'&&ultima.r.datos.resultado!=null){
   const replica=n.match(/^(?:(?:no|eso esta mal|es incorrecto|te equivocaste|estas equivocado|creo que|seguro que)[, ]+)?(?:deberia (?:ser|dar)|es|son|da|era|seria|el resultado es) ([+-]?\d{1,16}(?:[.,]\d{1,8})?)$/);
   if(replica){
    const v=Number(replica[1].replace(',','.')),y=ultima.r.datos.resultado;
    const mensaje=v===y?'Coincide con la comprobación.':'Con los mismos datos obtengo otro resultado.';
    const nueva=revisar();return ultima?mensaje+' '+nueva:nueva
   }
  }
  if(ultima&&/^(?:que (?:te falta|dato falta|falta|no entendiste|no entiendes)|cual es tu duda)$/.test(n)){
   if(ultima.r.estado!=='verificada')return ultima.r.respuesta;
   return 'Pude comprobar la operación. Si interpreté mal el objetivo o un dato, puedes corregirlo.'
  }
  if(n==='/metacognicion'||/^(?:tu metacognicion|que (?:tan bien te conoces|limitaciones tienes|puedes comprobar|sabes de ti mismo)|como (?:eliges (?:una |la )?herramienta|detectas (?:tus )?errores|revisas tus respuestas|evaluas tus respuestas|funciona tu metacognicion)|evaluate)$/.test(n))return resumenMeta39(p,m,dato(),foco)+(analizando?'\n'+balance50(pulso):'');
  if(n==='/errores'||/^(?:que (?:te cuesta(?: mas)?|te falta (?:aprender|mejorar)|no sabes(?: hacer)?|deberias practicar|es lo que mas te cuesta)|(?:en que|donde) (?:fallas(?: mas)?|fallaste(?: mas)?|te equivocaste)|cual es tu (?:debilidad|punto debil)|cuales son tus (?:limites|debilidades|errores))$/.test(n))return prioridades(p);
  if(n==='/ayuda39')return ayuda39;
  if(n==='/ensayo39')return ensayo39();
  if(/^\/aplicar\s+r[a-z0-9]{6}\s+\[.*\]$/i.test(q)){
   borrar();
   const original=entrenadas38(q);
   const valor=original.match(/Resultado · (-?\d+)\./);
   if(!valor)return original;
   const texto=q.slice(1).replace(/^aplicar/i,'aplica');
   try{
    const r=herramientas.catalogo(texto);
    comprobar('catalogo',r,texto,null,herramientas.catalogo);
    if(r.datos.resultado!==Number(valor[1]))return fallo('catalogo');
    const extra=adicional('catalogo',r)
    ultima={tipo:'catalogo',q:texto,contexto:null,r:structuredClone(r)};
    m.verificada++;return original+extra
   }catch{return fallo('catalogo')}
  }
  if(comando||ajeno.test(n)){borrar();return null}
  if(/^(?:que (?:habilidades tienes|sabes hacer|puedes hacer)|cuantas (?:habilidades|especialidades) (?:tienes(?: en tu catalogo)?|tiene tu catalogo|hay en tu catalogo))$/.test(n)){borrar();return inventario()}
  const anterior=ultima?.tipo==='medidas'&&ultima.r.estado==='verificada'?ultima.r.calculo:null;
  const juicio=limites39(n,!!anterior);
  if(juicio&&!/\d/.test(n)&&!/(?:aplica|consulta|busca|prueba la regla|catalogo|formula|regla)/.test(n)){
   m.cautelas++;
   if(!anterior||/\b(?:ayer|otra cosa|otro tema|otro proyecto|distinta|aparte)\b/.test(n))borrar();
   else ultima.nota=juicio;
   return juicio
  }
  const objecion=contrastar39(n,anterior);
  if(objecion){
   const prueba=revisar();
   return ultima?objecion+' '+prueba:prueba
  }
  const previa=ultima;
  borrar();
  const explicita=/\br[a-z0-9]{6}\b|\[|\b(?:regla|formula|catalogo|banco de reglas)\b/.test(n);
  const lista=explicita?['catalogo','cuenta','medidas']:['cuenta','medidas','catalogo'];
  let canal
  try{
   for(const tipo of lista){
    canal=tipo
    const contexto=previa?.tipo===tipo?structuredClone(previa.r.datos):null;
    const r=herramientas[tipo](q,structuredClone(contexto));
    if(!r)continue;
    comprobar(tipo,r,q,contexto,herramientas[tipo]);

    let nota='';
    if(juicio&&tipo==='medidas'){
     m.cautelas++;
     if(!r.datos.causa||/estable|varios factores/.test(juicio)&&!r.respuesta.includes('estable'))nota=juicio
    }
    ultima={tipo,q,contexto,r:structuredClone(r),nota};
    const cambio=contexto&&r.estado==='verificada'&&previa.r.estado==='verificada'&&!isDeepStrictEqual(r.datos,contexto)&&/\b(?:corri(?:jo|ge)|perdon|en realidad|me equivoque|rectifico|quise decir|al reves)\b/.test(n);
    const extra=adicional(tipo,r,cambio)
    m[r.estado]++;
    if(cambio)m.correcciones++;
    if(r.estado!=='verificada'&&(s.hilo23?.preguntas===false||s.sesion24?.preguntas===false))return 'Faltan datos compatibles para confirmar el resultado.';
    return (cambio?'Actualicé los datos. ':'')+r.respuesta+(nota?' '+nota:'')+extra
   }
  }catch{return fallo(canal)}
  if(juicio){m.cautelas++;return juicio}
  // La intención de comparar impide que una suma del módulo de agenda
  // sustituya por error una comparación que aún no podemos resolver.
  if(/\b(?:porcent\w*|cambio relativ\w*|cuanto (?:aument\w*|disminu\w*|mejor\w*|empeor\w*|ahorr\w*))\b/.test(n)
      &&(n.match(/\d+(?:[.,]\d+)?/g)??[]).length>=2&&!/[\[\]]/.test(n)){
   m.faltan++;if(analizando)pulso.paso('medidas','faltan')
   if(s.hilo23?.preguntas===false||s.sesion24?.preguntas===false)return 'Necesito identificar ambos valores y la unidad de cada uno para compararlos.';
   return 'No pude distinguir la referencia y el valor final. ¿Puedes indicar ambos en orden, con su unidad o por separado?'
  }
  return null
 }
 // Solo se expone la comprobación pública actual. Nunca se reutilizan
 // medidas previas para asignar factores ni para fabricar observaciones.
 const evidencia=()=>ultima?{estado:ultima.r.estado,tipo:ultima.tipo,prueba:ultima.r.prueba??''}:null;
 return {turno,borrar,evidencia,contexto,resumen:p=>resumenMeta39(p,m,dato())}
}

export function ensayo39(){
 const m=metacognicion39();
 const preguntas=['Ahora tarda 80 s. ¿Cuánto mejoró?','Antes tardaba 100 s.','¿Seguro?','¿Eso demuestra que fue por el flow?','Corrijo, ahora tarda 70 s.','Aplica r00001j a [4,1,3]','/revisa','/metacognicion'];
 return ['FRANKY 39 · Demostración con datos de ejemplo y memoria temporal.',...preguntas.map(q=>'X · '+q+'\nFRANKY · '+m.turno(q))].join('\n\n')
}

export function ensayo48(){
 const m=metacognicion39(),p={viaje35:{...perfilViaje35(),elegida:'tiempo'}}
 const preguntas=['¿Quién te creó y para qué?','Antes tardaba 100 s y ahora 80 s. ¿Cuánto mejoró?','¿Esto me acerca a mi sueño?','Corrijo, ahora tarda 110 s.','¿Y esto me acerca a mi sueño?','¿Ya soy el Rey del Mundo?']
 return ['FRANKY 53 · Ensayo aislado con tiempos ficticios, sin puntos ni cambios de perfil.',...preguntas.map(q=>'X · '+q+'\nFRANKY · '+m.turno(q,p))].join('\n\n')
}

export function ensayo49(){
 const m=metacognicion39(),p={viaje35:{...perfilViaje35(),elegida:'tiempo'}},s={}
 const turnos=['¿Qué eres para mí?','Solo quiero compañía','Hoy no salió como esperaba.','Ahora sí, pensemos juntos','Antes tardaba 100 s y ahora 80 s. ¿Cuánto mejoró?','Como mi nakama, cuestiona mi idea','¿Qué hago yo y qué haces tú?']
 return ['FRANKY 53 · Ejemplo aislado con tiempos ficticios, sin puntos ni cambios de perfil.',...turnos.map(q=>'X · '+q+'\nFRANKY · '+m.turno(q,p,s))].join('\n\n')
}

export function ensayo50(){
 const escena=(nombre,previas)=>{
  const m=metacognicion39()
  return [nombre,...[...previas,'7 + 5','/vida contraste'].map(q=>'X · '+q+'\nFRANKY · '+m.turno(q))].join('\n')
 }
 return ['Dos hilos de ejemplo. Mismo problema final, con distintos antecedentes. Sin puntos ni cambios en tu perfil.',
  escena('A · Al empezar',[]),escena('B · Tras una división imposible',['8 / 0'])].join('\n\n')
}
