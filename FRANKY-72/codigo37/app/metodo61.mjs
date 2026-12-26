import {validarPreguntas61} from './lenguajeTrabajo61.mjs'
// Aprender un procedimiento = conservar los operadores de la demostración.
// Cada entrada nueva se reconduce desde su tipo hasta la representación necesaria.
// Este grafo solo transforma datos en memoria. No hay red ni órdenes del SO aquí.
import {createHash} from 'node:crypto'
import {mirar61,editarImagen61,comparar61} from './mirada61.mjs'
import {pagina61} from './red61.mjs'
import {conectar61,calcular61} from './cotejo61.mjs'
import {predecir61,validarVista61} from './aprenderVista61.mjs'

export const huella61=b=>createHash('sha256').update(b).digest('hex')
export const tipo61=n=>/\.(?:png|webp|jpe?g)$/i.test(n)?'imagen':/\.html?$/i.test(n)?'html':'archivo'
export const plano61=s=>s.replace(/[\p{Cf}\p{Cc}\p{Zl}\p{Zp}]+/gu,' ').replace(/\s+/gu,' ').trim()
export const breve61=(s,k=330)=>{s=plano61(String(s||''));return s.length>k?s.slice(0,k-1)+'…':s}
const rechazar=m=>{throw Error(m)}
const reglas=[
 {de:'imagen',a:'vista',accion:'medir píxeles',fn:d=>{
   d.vista=mirar61(d.b)
   d.texto=d.vista.texto||''
   d.detalle=d.vista.resumen
 }},
 {de:'vista',a:'texto',accion:'leer letras de la imagen',fn:d=>{
    if(!d.texto.trim())rechazar('No pude leer letras en esta imagen. '+d.vista.ocr+' Puedes darme una captura más clara o el texto.')
 }},
 {de:'html',a:'pagina',accion:'separar enlaces y texto sin ejecutar la página',fn:d=>{
   d.pagina??=pagina61(d.b,d.url||'',d.mime,d.charset)
   d.texto=d.pagina.texto
   d.detalle=(d.pagina.titulo||'Página sin título')+'. Encontré '+d.pagina.enlaces.length+' enlaces y '+d.pagina.imagenes.length+' imágenes enlazadas.'
 }},
 {de:'pagina',a:'texto',accion:'extraer el contenido de la página',fn:d=>{
   if(!d.texto.trim())rechazar('La página no dejó texto legible. Podría requerir un navegador con JavaScript.')
 }},
 {de:'archivo',a:'texto',accion:'leer texto UTF-8',fn:d=>{
   d.texto=new TextDecoder('utf-8',{fatal:true}).decode(d.b)
   const n=d.texto.split(/\r?\n/).filter(x=>x.trim()).length
   d.detalle=d.b.length+' bytes. '+n+(n===1?' línea no vacía.':' líneas no vacías.')
 }},
 {de:'vista',a:'informe',accion:'describir las regiones y señalar dudas',fn:d=>{
   const v=d.vista
   d.salida=[d.detalle,v.texto?'Texto aproximado\n'+v.texto:'',...v.regiones.slice(0,12).map((r,i)=>region61(r,i+1)),...v.relaciones.slice(0,4),inferencias61(d),v.ocr].filter(Boolean).join('\n')
 }},
 {de:'texto',a:'informe',accion:'extraer fragmentos y señalar conceptos',fn:d=>{
   if(!d.texto.trim())rechazar('Falta texto para hacer un informe.')
   const extracto=d.texto.split(/(?<=[.!?])\s+|\n/g,100).map(x=>breve61(x,420)).filter(Boolean).slice(0,4)
   d.salida=[d.detalle,'Extracto del contenido',...extracto,conectar61(d.texto).resumen].join('\n')
 }},
 {de:'texto',a:'cuenta',accion:'extraer medidas y recalcular con sus unidades',fn:d=>{
   d.cuenta=calcular61(d.texto)
   d.salida=d.cuenta.resumen+'\nReferencia de la fórmula · '+d.cuenta.fuente
 }},
 {de:'texto',a:'estudio',accion:'contrastar palabras con las fichas locales',fn:d=>{
   const c=conectar61(d.texto)
   if(!c.temas.length)rechazar('No encontré un concepto del catálogo que pueda relacionar con este material.')
   d.salida=c.resumen
 }},
 {de:'imagen',a:'gris',accion:'pasar los píxeles a gris',fn:d=>{
   d.salida=editarImagen61(d.b,{modo:'gris'})
   d.diferencia=comparar61(d.b,d.salida)
   if(d.diferencia.iguales)rechazar('La imagen ya era gris. No generé un duplicado.')
 }}
]
export const rotulos61={texto:'extraer el texto',informe:'redactar un informe',cuenta:'calcular con las medidas',estudio:'conectar conceptos',gris:'pasar a gris',orden:'ordenar las líneas',unicos:'eliminar líneas duplicadas',limpio:'quitar líneas vacías y espacios exteriores',numerar:'numerar las líneas'}
export function validarTrabajo61(m){
 if(m===undefined)return
 const mal=()=>rechazar('Memoria de trabajo incompatible. Se conserva sin cambios.')
 if(!m||!['metodos,vista','metodos,preguntas,vista'].includes(Object.keys(m).sort().join())||!Array.isArray(m.metodos)||m.metodos.length>48)mal()
 validarVista61(m.vista)
 validarPreguntas61(m.preguntas)
 const vistos=new Set()
 for(const x of m.metodos){
   if(!x||Object.keys(x).sort().join()!=='nombre,pasos'||typeof x.nombre!=='string'||!/^\p{L}[\p{L}\d -]{0,47}$/u.test(x.nombre)||x.nombre.trim()!==x.nombre||vistos.has(x.nombre.toLowerCase()))mal()
   vistos.add(x.nombre.toLowerCase())
   if(!Array.isArray(x.pasos)||!x.pasos.length||x.pasos.length>8||!['texto','informe','cuenta','estudio','gris'].includes(x.pasos[0])||
     x.pasos.slice(1).some(y=>!['orden','unicos','limpio','numerar'].includes(y))||x.pasos[0]==='gris'&&x.pasos.length>1)mal()
 }
}
// La búsqueda se hace por estado de los datos para poder cambiar de soporte.
export function plan61(tipo,meta){
 const cola=[[tipo,[]]],vistos=new Set()
 while(cola.length){
   const [actual,ruta]=cola.shift()
   if(actual===meta)return ruta
   if(vistos.has(actual))continue
   vistos.add(actual)
   for(const r of reglas)if(r.de===actual)cola.push([r.a,[...ruta,r]])
 }
 rechazar('No puedo '+(rotulos61[meta]||'completar esa acción')+' con este tipo de entrada.')
}
export function region61(r,n){
 return 'Región '+n+' · '+r.forma+' de color '+r.color+', '+r.ancho+' × '+r.alto+' px, desde ('+r.x+', '+r.y+')'+(r.ubicacion?', '+r.ubicacion:'')+'.'
}
export function inferencias61(d){
 if(!d.vista)return ''
 const p=predecir61(d.vocabulario,d.vista.regiones)
 return p.slice(0,5).map(v=>'Región '+v.indice+' · podría ser «'+v.etiqueta+'». '+v.motivo).join('\n')
}
export function transformar61(s,accion){
 if(!s||!s.trim())rechazar('No hay texto utilizable.')
 const a=s.split(/\r\n|\r|\n/g,40001)
 if(a.length>40000)rechazar('Para editar líneas trabajo con un máximo de 40 000.')
 if(a.at(-1)==='')a.pop()
 let b
 if(accion==='orden')b=a.sort(new Intl.Collator('es',{numeric:true}).compare)
 else if(accion==='unicos')b=[...new Set(a)]
 else if(accion==='limpio')b=a.map(x=>x.trim()).filter(Boolean)
 else if(accion==='numerar')b=a.map((x,i)=>(i+1)+'. '+x)
 else rechazar('No reconozco esa transformación.')
 return b.join('\n')
}
export function procesar61(fuente,vocabulario,pasos=null,traza=[]){
 const d={...fuente,vocabulario,huella:huella61(fuente.b)}
 const meta=pasos?.[0]||({imagen:'vista',html:'pagina',archivo:'texto'})[d.tipo]
 for(const r of plan61(d.tipo,meta)){
   r.fn(d)
   traza.push(r.accion)
 }
 if(meta==='texto')d.salida=d.texto
 if(pasos){
   if(typeof d.salida==='string'&&!d.salida.trim())rechazar('El resultado no tiene texto.')
   for(const paso of pasos.slice(1)){
     d.salida=transformar61(d.salida,paso)
     traza.push(rotulos61[paso])
   }
 }
 return d
}
