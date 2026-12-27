import {fabricar63,cumple63} from './mutaciones63.mjs'
import {entrenar63,decodificar63,codificar63,vacio63,resumir63} from './modelo63.mjs'
import {base63,segunda63,aprendizajeBase63} from './ruta63.mjs'

export function medir63(crear,muestra,w){
 const tabla={},casos=[],cambio=new Set()
 let bien=0,fp=0,uso=0
 for(const c of muestra){
  const h=crear({modelo:w}),respuesta=h.turno(c.q,{},false)
  const aprendida=h.inferencia?.()?.clase||null
  const cumple=cumple63(c.clase,respuesta)
  if(aprendida)uso++
  if(cumple)bien++
  else {cambio.add(c.familia);if(c.clase==='otro')fp++}
  const linea=tabla[c.clase]??={n:0,bien:0}
  linea.n++;linea.bien+=Number(cumple)
  casos.push({...c,respuesta:respuesta??null,cumple,aprendida})
 }
 const resumen={n:muestra.length,bien,fallos:muestra.length-bien,fp,uso,familias:new Set(muestra.map(x=>x.familia)).size,familiasConFallo:cambio.size,tabla}
 return {resumen,casos}
}
function pierde(a,b){
 return a.casos.filter((c,i)=>c.cumple&&!b.casos[i].cumple).length
}
// El desarrollo selecciona por fallos. Los controles tienen frases base
// diferentes y nunca entran al entrenamiento. La evaluación externa tampoco.
export function practicar63(crear,seed,inicio=segunda63||base63,inicial=false,fase='local',previa=base63,segunda=segunda63){
 const tipo=inicial?'inicial':fase
 const desarrollo=fabricar63(tipo,seed,inicial?21:10)
 const usadas=new Set(desarrollo.map(x=>resumir63(x.q)))
 const control=fabricar63('control',6383,6).filter(x=>!usadas.has(resumir63(x.q)))
 if(!inicial)control.push(...fabricar63('inicial',6356,3))
 if(tipo==='local')control.push(...fabricar63('practica',731,10))
 const combinar=w=>inicial?w:tipo==='practica'?[previa,w]:[previa,segunda,w]
 const antes=medir63(crear,desarrollo,combinar(inicio)),referencia=medir63(crear,control,combinar(inicio))
 const errores=antes.casos.filter(c=>!c.cumple)
 // Mezcla de errores y controles negativos. No hay acceso a las conversaciones del usuario.
 const entrenamiento=[...errores,...desarrollo.filter(c=>c.clase==='otro'||c.op===0)]
 const propuesta=entrenar63(inicio||vacio63(),entrenamiento,seed,inicial?6:3)
 // Si la actualización completa altera aciertos, reducir el aprendizaje
 // ensayando pasos más cortos. Los datos de control sirven para selección.
 let intento
 for(const factor of (inicial?[1]:[1,0.5,0.25,0.125])){
  const w=factor===1?propuesta.w:inicio.map((x,i)=>Math.round(x+factor*(propuesta.w[i]-x)))
  const despues=medir63(crear,desarrollo,combinar(w)),examen=medir63(crear,control,combinar(w))
  const perdidas=pierde(referencia,examen),retrocesos=pierde(antes,despues)
  const mejora=despues.resumen.bien>antes.resumen.bien&&examen.resumen.bien>=referencia.resumen.bien
  const aceptar=mejora&&examen.resumen.fp<=referencia.resumen.fp&&despues.resumen.fp<=antes.resumen.fp&&perdidas===0&&retrocesos===0
  const resumen={seed,tipo,factor,errores:errores.length,rasgosUnicos:propuesta.unicos,ajustes:propuesta.ajustes,
   desarrollo:[antes.resumen,despues.resumen],control:[referencia.resumen,examen.resumen],perdidas,retrocesos,aceptar}
  intento={resumen,antes,despues,referencia,examen,modelo:aceptar?w:inicio}
  if(aceptar)return intento
 }
 return intento
}
export const ayuda63=[
 'FRANKY 70 · Práctica privada de conversación',
 '/fuzz63 731 · Genero variaciones sintéticas, pruebo mi interpretación y ensayo ajustes. La semilla admite de 1 a 7 cifras.',
 '/evaluar63 731 · Mido los mismos tipos de frases sin modificar el perfil.',
 '/aprendizaje63 · Consulto el último aprendizaje aceptado.',
 '/porque63 · Digo si la última respuesta usó el clasificador.',
 'Solo uso frases del generador local. No leo tus conversaciones para practicar. Las repeticiones son controles de desarrollo.'
].join('\n')
export function programa63(crear,opciones){
 let registro=null,local=null
 function modelo(p){
  if(Object.hasOwn(opciones,'modelo'))return opciones.modelo
  if(registro!==p?.ajuste63){
   registro=p?.ajuste63
   local=registro?.version===1&&['seed','bien','total','ajustes'].every(k=>Number.isSafeInteger(registro[k])&&registro[k]>=0&&registro[k]<1e7)&&registro.bien<=registro.total?decodificar63(registro.pesos):null
  }
  return local||segunda63||base63
 }
 function activo(p){
  const w=modelo(p)
  return Object.hasOwn(opciones,'modelo')?w:[base63,segunda63,local]
 }
 function comando(q,p,anotar=()=>{}){
  if(q==='/ayuda63')return ayuda63
  if(q==='/aprendizaje63'){
   const actual=modelo(p)
   if(!actual)return 'No hay clasificador activo.'
   const r=actual===(segunda63||base63)?aprendizajeBase63.resumen:registro
   const texto=actual===(segunda63||base63)?'Tengo el aprendizaje de conversación incluido en la edición 63.':'Uso un ajuste aceptado en este perfil.'
   return texto+' Semilla '+r.seed+'. '+r.ajustes+' ajustes de pesos. '+r.bien+' de '+r.total+' en el repaso de desarrollo. No es una prueba inédita.'
  }
  const m=q.match(/^\/(fuzz63|evaluar63)(?: +([0-9]{1,7}))?$/)
  if(!m)return 'Usa /fuzz63 o /evaluar63 y una semilla entera de hasta siete cifras.'
  const seed=Number(m[2]??731)
  if(m[1]==='evaluar63'){
   const {resumen:s}=medir63(crear,fabricar63('local',seed,10),activo(p))
   anotar({seed,bien:s.bien,n:s.n})
   return 'Práctica '+seed+'. '+s.bien+' de '+s.n+' aciertos y '+s.fp+' desvíos de tema. '+s.familiasConFallo+' familias con fallos. No cambié el perfil.'
  }
  if(!p||typeof opciones.guardar!=='function')return 'El aprendizaje persistente requiere abrir el chat local con --chat.'
  if(p.ajuste63?.seed===seed&&modelo(p)!==(segunda63||base63))return "Ya guardé la práctica de esa semilla. Usa otra semilla o /evaluar63 para medir sin aprender."
  const intento=practicar63(crear,seed,modelo(p)),r=intento.resumen
  const [a,b]=r.desarrollo,[c,d]=r.control
  const relato='Semilla '+seed+'. Ensayé '+a.n+' variaciones de '+a.familias+' frases base. En desarrollo pasé de '+a.bien+' a '+b.bien+' aciertos. En control pasé de '+c.bien+' a '+d.bien+' de '+c.n+'. '
  if(!r.aceptar){anotar({seed,bien:a.bien,n:a.n});return relato+'Conservé el modelo anterior. Exijo más aciertos de desarrollo y ningún acierto perdido.'}
  const previo=p.ajuste63
  p.ajuste63={version:1,seed,pesos:codificar63(intento.modelo),ajustes:r.ajustes,bien:b.bien,total:b.n}
  try{opciones.guardar()}catch(e){if(previo===undefined)delete p.ajuste63;else p.ajuste63=previo;registro=null;local=null;throw e}
  registro=null;local=null
  anotar({seed,bien:b.bien,n:b.n})
  return relato+'Guardé el ajuste de pesos en este perfil. No guardé las frases.'
 }
 return {modelo:activo,comando}
}
