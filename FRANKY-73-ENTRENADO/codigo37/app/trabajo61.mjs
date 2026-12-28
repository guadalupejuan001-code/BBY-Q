import {consulta61} from './bitacora61.mjs'
import {intenciones61,leccion61} from './lenguajeTrabajo61.mjs'
import {anclas61,elegirAncla61} from './anclas61.mjs'
// Solo el teclado de --chat entra en este módulo. La web, OCR y OpenCode no emiten órdenes.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {mesa61} from './mesa61.mjs'
import {normal59 as norm} from './indice59.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {ayuda61,explicarTrabajo61,explicarConcepto61,preguntarVista61} from './explicar61.mjs'
import {huella61,breve61,procesar61,rotulos61,transformar61,validarTrabajo61,inferencias61,region61,tipo61} from './metodo61.mjs'
import {comparar61,editarImagen61,mirar61} from './mirada61.mjs'
import {ensenar61,olvidarVista61,explicarVista61} from './aprenderVista61.mjs'
import {solicitar61,pagina61,google61,resultadosGoogle61,coincidencias61,validarURL61} from './red61.mjs'
import {calcular61,conectar61,compararDatos61,supuesto61,operandos61,variacion61,consultaSinValores61,convertirResultado61} from './cotejo61.mjs'
export {validarTrabajo61,ayuda61}

const muestras=JSON.parse(readFileSync(new URL('./datos/muestras61.json',import.meta.url),'utf8'))
const sinComillas=s=>s.trim().replace(/^(?:"(.*)"|«(.*)»|“(.*)”)$/u,'$1$2$3')
// Las comillas delimitan una consulta literal, incluso «la palabra ...».
function buscarTexto(d,peticion){
 const tipo=peticion.trim().match(/^(?:(?:la|el|las|los) )?(palabras?|t[eé]rminos?|frase|expresi[oó]n|texto)(?: exact[oa]s?)? *:? +(.+)$/iu)
 const consulta=sinComillas(tipo?tipo[2]:peticion)
 pedir(consulta.length>0&&consulta.length<=300,'Escribe entre 1 y 300 caracteres para la búsqueda.')
 return coincidencias61({texto:d.texto,titulo:d.pagina?.titulo},consulta,{entera:!!tipo})
}
const pideOrden=n=>/^(?:(?:dime|muestrame|recuerdas) )?(?:en que orden (?:quedaron|quedo|estan|aparecen|los dejaste|las dejaste|los guardaste|las guardaste|se guardaron|van)|(?:cual (?:es|fue)|dime|muestrame) el orden|que orden (?:tienen|quedo|siguen)|como quedaron ordenad[oa]s)\b/.test(n)
function secuencia(texto){
 const lineas=texto.split(/\r\n|\n|\r/,22)
 if(lineas.at(-1)==='')lineas.pop()
 const orden=lineas.slice(0,20).map(s=>'«'+(breve61(s,75)||'línea vacía')+'»')
 return orden.join(' → ')+(lineas.length>20?' → … (primeras 20 líneas)':'')+'.'
}
const archivo=/\.(txt|csv|json|md|htm|html|png|jpe?g|webp)["»”]?$/i
const pedir=(ok,msj)=>{if(!ok)throw Error(msj)}
const web=s=>/^https?:\/\//i.test(s)
const direccion=u=>{const a=new URL(u);return breve61(a.origin+a.pathname,160)+(a.search?' [consulta omitida]':'')}
const copia=r=>'Guardé '+r.nombre+' en ~/REVERSE/mesa y comprobé sus '+r.bytes+' bytes al releerlo.'
const prueba=r=>'Al volver a leer '+r.nombre+' coincidieron los '+r.bytes+' bytes. SHA-256 · '+r.sha256+'.'
const describir=p=>p.map(x=>rotulos61[x]).join(' → ')
const cambios={orden:/^(?:ordena|ordenar|alfabetiza)(?: las lineas| la lista|lo|las|la)?(?: alfabeticamente)?$/,unicos:/^(?:quita|elimina|borra) (?:las |los )?(?:lineas )?(?:duplicad[oa]s|repetid[oa]s)$/,limpio:/^(?:limpia (?:las )?lineas|quita (?:los )?espacios|quita (?:las )?lineas vacias)$/,numerar:/^(?:numera (?:las )?lineas|numera la lista)$/}
const lista=(a,inicio=1)=>a.slice(inicio-1,inicio+9).map((e,i)=>(inicio+i)+'. '+breve61(e.texto||'sin título',80)+' → '+(e.local?e.url:direccion(e.url))).join('\n')
const notasOCR='La lectura de letras por OCR puede confundir cifras o juntar palabras.'
const sinCopia='No he guardado el contenido en tu perfil.'
const esPrivado=s=>reservado24(s)||sinRegistro45(s)||/\b(?:privad[oa]|solo escucha|no (?:aprendas|analices|recuerdes|memorices|anotes))\b/.test(norm(s))
export function crearTrabajo61({raiz,solicitar=solicitar61,cancelado=()=>false}){
 const mesa=mesa61(join(raiz,'mesa'))
 let consultaOriginal=false,supuesto=null,contraste=null,activo=null,historial=[],eventos=[],borrador=null,pendiente=null,contador=0,repetible=null,datos=null,fallo=false,foco=false
 const memoria=p=>pendiente||p.trabajo61||{vista:{},metodos:[]}
 function borrar(){consultaOriginal=false;supuesto=contraste=activo=borrador=pendiente=repetible=datos=null;eventos=[];historial=[];contador=0;fallo=foco=false}
 function local(origen){
   const nombre=sinComillas(origen)
   const ejemplo=Object.hasOwn(muestras,nombre)
   return {nombre,b:ejemplo?Buffer.from(muestras[nombre],'base64'):mesa.leer(nombre),tipo:tipo61(nombre),ejemplo}
 }
 function nuevo(nombre,buffer){
   pedir(!Object.hasOwn(muestras,nombre),'Ese nombre corresponde a una muestra incluida. Elige otro para tu copia.')
   pedir(!cancelado(),'Se canceló antes de guardar.')
   return mesa.guardar(nombre,buffer)
 }
 function ver(d){
   const inferida=inferencias61(d)
   const extra=d.vista?inferida:'«'+breve61(d.texto,760)+'»'
   const aviso=d.pagina?.aviso
   return [d.nombre+' ·',d.detalle,extra,aviso].filter(Boolean).join(' ')
 }
 function abrirNueva(d,regreso=false){
   if(activo&&!regreso){historial.push(activo);if(historial.length>3)historial.shift()}
   activo=d;consultaOriginal=false;supuesto=contraste=borrador=repetible=null;datos=d.cuenta||null
 }
 function origen(d){
   return (d.url?'Leí '+direccion(d.url)+' por HTTP '+d.estado+'. ':d.ejemplo?'Usé la muestra incluida '+d.nombre+'. ':'Abrí '+d.nombre+' en la mesa. ')+d.b.length+' bytes. Huella SHA-256 · '+d.huella+'.'
 }
 async function remoto(url,google=false){
   const u=validarURL61(url)
   const r=await solicitar(u.href)
   pedir(!cancelado(),'Se canceló la consulta.')
   const img=r.tipo.startsWith('image/'),html=['text/html','application/xhtml+xml'].includes(r.tipo)
   const d={nombre:direccion(r.url),url:r.url,b:r.buffer,tipo:img?'imagen':html?'html':'archivo',mime:r.tipo,charset:r.charset,estado:r.estado}
   if(google)d.pagina=resultadosGoogle61(pagina61(d.b,d.url,d.mime,d.charset))
   return d
 }
 async function turno(entrada,{perfil,guardar,pausa=false}={}){
   if(/^\/(?:nuevo|pausa|salir|contexto45 borrar|escena borrar|loto|reiniciar-temas)(?: |$)/.test(entrada)){borrar();return null}
   if(entrada==='/ayuda61')return ayuda61
   if(pausa){borrar();return /^\/\w+61\b/.test(entrada)?'La mesa está en pausa. Retoma la conversación para trabajar.':null}
   if(!entrada||entrada.length>2400)return null
   let q=entrada.replace(/^(?:(?:[¡¿ ]*(?:oye|pz|pues|bro|hola|franky|por favor|porfa)[,!: ]+)+)/i,'').trim().replace(/^[¿¡]+/,'').replace(/[.!?]$/u,c=>/https?:\/\//i.test(entrada)?c:'').trim()
   // Las reformulaciones solo cambian el verbo de lectura o de enseñanza.
   // Nunca generan una visita web, una ruta o una operación de escritura.
   if(!web(q.slice(q.indexOf(' ')+1))&&archivo.test(q)&&!q.includes('://')){
     q=q.replace(/^(?:[eé]chale (?:un ojo|una mirada|un vistazo) a|dale (?:una mirada|un vistazo) a|f[ií]jate en|checa|inspecciona|examina|observa bien|abre y (?:mira|lee|revisa)) +/iu,'Mira ')
   }
   if(foco&&activo?.vista){
     q=q.replace(/^(?:a )?(?:esta |la )?(zona|regi[oó]n|figura) (\d+) (?:le (?:digo|decimos|llamo|llamamos|diremos)|la llamo|ll[aá]mala) /iu,'La $1 $2 es ')
   }
   let n=norm(q).replace(/^(?:(?:y|ahora|entonces|pero|oye|pues) )+/,'')
   if(!q)return null
   // Las URL explícitas no pasan al modelo de conversación ni se conservan en el perfil.
   const resto=q.replace(/https?:\/\/[^\s]+/gi,'').replace(/\b\d{8,}(?=[_.-][\w.-]*\.(?:png|webp|jpe?g)\b)/ig,'')
   if(esPrivado(resto)){
     borrar()
     if(/^(?:busca en google|googlea |busca en internet|descarga |abre https|google61 |guarda61 )/.test(n))return 'No envié la consulta ni abrí una página. Omite los datos privados.'
     return null
   }
   const m=memoria(perfil)
   let pasos=[],nombre='trabajo',urlPropuesta='',x
   const registrar=(resumen,mas={})=>{
     const t={id:++contador,nombre,pasos:[...pasos],resumen:breve61(resumen,520),...mas}
     eventos.push(t);if(eventos.length>16)eventos.shift()
     fallo=!!t.fallo;foco=true
     return resumen
   }
   const listo=(r,accion,detalles={})=>{
     pasos.push('guardar una copia nueva y releerla')
     return registrar(accion+' '+copia(r),{recibo:r,prueba:prueba(r),limite:'Que el archivo coincida no certifica que su contenido sea correcto.',...detalles})
   }
   const actual=()=>{pedir(activo,'Primero abre una página, una imagen o un archivo.');return activo}
   const abrir=(d,regreso=false,google=false)=>{
     abrirNueva(d,regreso)
     const razon=inferencias61(d)
     return registrar(ver(d)+(google?'\n'+lista(d.pagina.enlaces):''),{
       prueba:origen(d)+(d.vista?' Agrupé los píxeles por color y comparé el contorno con formas simples.':''),
       motivo:razon||(d.vista?'Clasifiqué zonas de color por su contorno, tamaño y posición. '+(d.vista.hipotesis?.[0]?.texto||'Eso no identifica el objeto real.'):origen(d)),
       limite:d.vista?notasOCR:d.pagina?'Solo leí el contenido estático disponible. No ejecuté la página.':'Leí lo escrito. Todavía no lo he verificado.',
       aprendi:'Puedo volver a usar esta observación en el hilo. '+breve61(d.detalle,195)+' '+sinCopia,
       sigue:d.vista?'Puedo ubicar una palabra, medir regiones, comparar otra captura o calcular usando las cifras legibles.':d.pagina?'Pídeme los enlaces o dime qué quieres encontrar en la página.':'Puedo ordenar líneas, quitar duplicados o cotejar los datos.'
     })
   }
   const guardarPasos=(d,acciones,destino,etiqueta='')=>{
     const png=acciones[0]==='gris'
     pedir(png?/\.png$/i.test(destino):/\.(?:txt|md|csv|json)$/i.test(destino),png?'Para guardar necesito un nombre .png.':'Guarda el resultado en .txt, .md, .csv o .json.')
     const r=nuevo(destino,png?d.salida:Buffer.from(d.salida))
     abrirNueva(d)
     repetible={pasos:[...acciones],nombre:d.nombre,recibo:r}
     return listo(r,(etiqueta?'Apliqué «'+etiqueta+'». ':'')+'En '+d.nombre+' pude '+describir(acciones)+'. '+(d.diferencia?.resumen||breve61(d.salida,190)),{
       motivo:'Elegí estos pasos según la entrada y el resultado pedido · '+pasos.join(' → ')+'.',
       aprendi:etiqueta?'Reutilicé «'+etiqueta+'» sobre '+d.nombre+'. Volví a procesar su contenido.': 'Puedo repetir esta secuencia con otra entrada · '+describir(acciones)+'. Dime «Aprende este trabajo como» y un nombre para conservar el procedimiento.',
       sigue:'Puedes pedirme que lea '+destino+' o enseñarme esta secuencia con un nombre.'
     })
   }
   const resolverFuente=async a=>{
     const s=sinComillas(a)
     if(web(s)){const d=await remoto(s);pasos.push('recibir la respuesta pública');return d}
     if(/^(?:esto|la pagina|la captura|la imagen|el documento|el archivo|esta pagina|esta imagen|esta captura|esta foto|esta web)$/.test(norm(s))){
       const d=actual()
       return {tipo:d.tipo,b:d.b,nombre:d.nombre,ejemplo:d.ejemplo,estado:d.estado,url:d.url,mime:d.mime,charset:d.charset,pagina:d.pagina}
     }
     const d=local(s);pasos.push(d.ejemplo?'leer la muestra':'leer el archivo elegido');return d
   }
   const enlace=(tipo,id)=>{
     const p=actual().pagina
     pedir(p,'Solo una página abierta aporta enlaces. Una captura no contiene los destinos.')
     const a=tipo==='imagen'?p.imagenes:p.enlaces
     const indices={primero:1,primer:1,primera:1,segundo:2,segunda:2,tercero:3,tercer:3,tercera:3}
     const k=norm(id)
     const i=Object.hasOwn(indices,k)?indices[k]:/^\d+$/.test(k)?Number(k):0
     const z=i?[a[i-1]].filter(Boolean):a.filter(y=>k&&norm(y.texto).includes(k))
     pedir(z.length===1,z.length?'Hay varias coincidencias. Indica el número.':'No encuentro ese enlace en la página abierta.')
     return z[0]
   }
   try{
     const leccion=leccion61(q,m)
     if(leccion){
       if(typeof leccion==='string')return leccion
       pendiente={...m,preguntas:leccion.preguntas}
       return leccion.resumen
     }
     if(!q.startsWith('/')&&foco){
       const alias=m.preguntas?.find(z=>z.clave===norm(q))
       if(alias){
         q=intenciones61[alias.intencion]
         n=norm(q)
       }
     }
     if(q==='/mesa61'||/^(?:que archivos (?:hay|tienes|ves)|muestra(?:me)? (?:la|tu) mesa|lista los archivos)$/.test(n)){
       const a=mesa.listar()
       return 'En ~/REVERSE/mesa · '+(a.slice(0,70).join(', ')||'todavía no hay archivos')+'.\nMuestras incluidas · '+Object.keys(muestras).join(', ')+'.'
     }
     if(q==='/trabajos61'||n==='que trabajos hiciste')return eventos.map(t=>t.id+' · '+t.nombre+' · '+breve61(t.resumen,140)).join('\n')||'No hay trabajos en este hilo.'
     if(q==='/memoria61'||n==='que aprendiste a hacer')return (pendiente?'Hay cambios sin guardar. ':'')+explicarVista61(m.vista)+'\n'+(m.metodos.map(v=>'«'+v.nombre+'» · '+describir(v.pasos)).join('\n')||'Sin procedimientos aprendidos.')+'\n'+(m.preguntas||[]).map(z=>'«'+z.clave+'» → '+intenciones61[z.intencion]).join('\n')
     if(q==='/guardar61'||n==='guarda lo que aprendiste del trabajo'){
       if(!pendiente)return 'No tengo cambios de trabajo pendientes.'
       validarTrabajo61(m)
       const antes=perfil.trabajo61
       perfil.trabajo61=m
       try{guardar()}catch(e){if(antes===undefined)delete perfil.trabajo61;else perfil.trabajo61=antes;throw e}
       pendiente=null;nombre='guardar aprendizaje'
       return registrar('Guardé '+(m.vista.ejemplos?.length||0)+(m.vista.ejemplos?.length===1?' ejemplo visual y ':' ejemplos visuales y ')+m.metodos.length+(m.metodos.length===1?' procedimiento.':' procedimientos.')+' Conservé etiquetas, rasgos, huellas y pasos. Preguntas asociadas · '+(m.preguntas?.length||0)+'. No copié imágenes, direcciones ni el texto leído al perfil.',{prueba:'El perfil pasó la validación y se escribió en la memoria local.',aprendi:explicarVista61(m.vista)+' '+m.metodos.map(v=>v.nombre).join(', ')})
     }
     if((x=q.match(/^\/olvida61 (etiqueta|m[eé]todo|pregunta) (.+)$/i))){
       if(norm(x[1])==='pregunta')pendiente={...m,preguntas:(m.preguntas||[]).filter(z=>z.clave!==norm(x[2]))}
       else if(norm(x[1])==='etiqueta')pendiente={...m,vista:olvidarVista61(m.vista,x[2])}
       else pendiente={...m,metodos:m.metodos.filter(v=>norm(v.nombre)!==norm(x[2]))}
       if(activo)activo.vocabulario=pendiente.vista
       return 'Retiré las coincidencias de esta sesión. Usa /guardar61 para conservar el cambio. Los respaldos anteriores se conservan.'
     }
     if((x=q.match(/^(?:aprende|recuerda|guarda) (?:este (?:trabajo|proceso|procedimiento)|estos pasos|lo que hiciste) como (.+)$/i))){
       nombre='aprender un procedimiento'
       pedir(repetible&&!fallo,'Primero termina y verifica un trabajo reproducible, por ejemplo «Haz un informe de panel.png en resumen.txt».')
       const alias=sinComillas(x[1])
       pedir(/^\p{L}[\p{L}\d -]{0,47}$/u.test(alias),'Usa un nombre corto de hasta 48 letras, dígitos, espacios o guiones.')
       pedir(!m.metodos.some(v=>norm(v.nombre)===norm(alias)),'Ese procedimiento ya tiene nombre. Elige otro.')
       const next={...m,metodos:[...m.metodos,{nombre:alias,pasos:repetible.pasos}]}
       validarTrabajo61(next);pendiente=next
       const frase='Aprendí «'+alias+'» a partir de un resultado verificado · '+describir(repetible.pasos)+'. Para otra entrada elegiré cómo leerla. Usa /guardar61 si quieres conservarlo.'
       return registrar(frase,{aprendi:frase,prueba:'Tomé la secuencia aplicada a '+repetible.nombre+'. No guardé su contenido ni su nombre en el procedimiento.',sigue:'Prueba «Aplica '+alias+' a otro.txt como salida.txt».'})
     }
     if((x=q.match(/^(?:aplica|haz|repite|usa) (.+?) (?:a|con|en|sobre) (.+?) (?:como|en|y guarda como) (.+)$/i))&&archivo.test(x[3])&&(archivo.test(x[2])||web(x[2])||/^(?:esto|la imagen|la pagina)$/.test(norm(x[2])))){
       const elegida=norm(x[1])
       if(/^(?:lo que aprendiste|lo aprendido|lo que sabes|un metodo aprendido|el trabajo que aprendiste)$/.test(elegida)){
         nombre='elegir entre procedimientos aprendidos'
         pedir(m.metodos.length,'Aún no conozco un procedimiento verificado por ti. Muéstrame una secuencia y dale un nombre.')
         const f=await resolverFuente(x[2])
         const destino=sinComillas(x[3])
         const opciones=[]
         // Cada candidato usa datos de la entrada actual. Se valida sin escribir.
         const base=procesar61(f,m.vista,null,pasos)
         const cache=new Map()
         for(const receta of m.metodos){
           const [meta,...resto]=receta.pasos
           if((meta==='gris')!==/\.png$/i.test(destino))continue
           try{
             if(!cache.has(meta)){
               const traza=[]
               const est=procesar61(f,m.vista,[meta],traza)
               cache.set(meta,{est,traza})
             }
             const {est,traza}=cache.get(meta)
             let salida=est.salida
             for(const op of resto)salida=transformar61(salida,op)
             if(!salida?.length||meta==='texto'&&resto.length&&salida===base.texto)continue
             opciones.push({receta,traza:[...traza,...resto.map(v=>rotulos61[v])]})
           }catch{continue}
         }
         pedir(opciones.length,'Ningún procedimiento aprendido produjo un resultado aplicable a ese formato. No guardé nada.')
         pedir(opciones.length===1,'Puedo aplicar varios procedimientos · '+opciones.map(o=>o.receta.nombre).join(', ')+'. Indica uno por su nombre. No escribí nada.')
         const {receta,traza}=opciones[0]
         pasos.push('probar '+m.metodos.length+(m.metodos.length===1?' procedimiento':' procedimientos')+' en memoria y seleccionar el único compatible',...traza)
         const final=procesar61(f,m.vista,receta.pasos)
         return guardarPasos(final,receta.pasos,destino,receta.nombre)
       }
       const receta=m.metodos.find(v=>norm(v.nombre)===elegida)||
        (/^(?:lo mismo|el mismo trabajo|el ultimo trabajo|ese trabajo)$/.test(elegida)&&repetible&&!fallo?{...repetible,nombre:'el último trabajo'}:null)
       if(receta){
         nombre='reutilizar '+receta.nombre
         const fuente=await resolverFuente(x[2])
         const d=procesar61(fuente,m.vista,receta.pasos,pasos)
         return guardarPasos(d,receta.pasos,sinComillas(x[3]),receta.nombre)
       }
       if(!/^(?:un |el )?(?:resumen|informe|estudio|calculo|analisis|texto) de /.test(elegida))throw Error('No tengo ese procedimiento. Consulta /memoria61.')
     }
     if((x=q.match(/^(?:aprende que |corrijo[, ]+)?(?:la )?(?:zona|regi[oó]n|figura) #?(\d+) (no )?(?:es|se llama|significa) (?:un |una |el |la )?(.+)$/i))){
       nombre='contrastar una etiqueta'
       const d=actual()
       const r=d.vista?.regiones[+x[1]-1]
       pedir(r,'No veo esa región en la imagen actual. Pídeme la lista de regiones.')
       const a=ensenar61(m.vista,sinComillas(x[3]),r,d.huella,!x[2])
       pendiente={...m,vista:a.memoria};d.vocabulario=a.memoria
       return registrar(a.resumen+' Usa /guardar61 para conservarlo.',{aprendi:a.resumen,prueba:region61(r,+x[1])+' '+a.resumen,motivo:a.resumen,limite:'Aprendo color y forma. Con ejemplos idénticos no puedo separar ambos rasgos.'})
     }
     if((x=q.match(/^(?:qu[eé] (?:sabes|aprendiste) (?:sobre|de) (?:la etiqueta )?|explica la etiqueta )(.+)$/i))&&m.vista.ejemplos?.some(e=>norm(e.etiqueta)===norm(x[1])))return explicarVista61(m.vista,x[1])
     if((x=q.match(/^(?:importa|trae|copia) (.+?)(?: como (.+))?$/i))&&archivo.test(x[1])){
       nombre='importar a la mesa'
       const ruta=sinComillas(x[1]),destino=sinComillas(x[2]||ruta.split('/').at(-1))
       pedir(!Object.hasOwn(muestras,destino),'Elige un nombre distinto a la muestra incluida.')
       const r=mesa.importar(ruta,destino);repetible=null
       return listo(r,'Copié el archivo desde Descargas sin cambiarlo.')
     }
     if((x=q.match(/^(?:crea|escribe|guarda)(?: el archivo)? (.+?) (?:con|con el texto|que diga) ["«“](.*)["»”]$/i))&&archivo.test(x[1])){
       nombre='crear texto'
       const r=nuevo(sinComillas(x[1]),Buffer.from(x[2].replace(/\\n/g,'\n')))
       repetible=null
       return listo(r,'Escribí tu texto en UTF-8.')
     }
     if((x=q.match(/^(?:en |edita )(.+?)[, ]+?(?:cambia|reemplaza|sustituye) ["«“](.*?)["»”] por ["«“](.*?)["»”](?: y guarda(?:lo)?| y guárdalo|, guarda)? (?:en|como) (.+)$/i))&&archivo.test(x[1])){
       nombre='editar una copia'
       const origen=sinComillas(x[1]),destino=sinComillas(x[4])
       pedir(!Object.hasOwn(muestras,destino),'Elige otro nombre para la copia.')
       const antes=mesa.leer(origen)
       const r=mesa.editar(origen,x[2],x[3],destino)
       pasos.push('localizar una única coincidencia','sustituirla en la copia')
       pedir(antes.equals(mesa.leer(origen)),'La fuente cambió durante la edición. Revisa el original y la copia.')
       repetible=null
       return listo(r,'Cambié «'+breve61(x[2])+'» por «'+breve61(x[3])+'». '+origen+' sigue intacto.',{prueba:prueba(r)+' Volví a leer '+origen+' y coincide byte por byte con el original.'})
     }
     if((x=q.match(/^(?:haz|crea|prepara|genera|guarda|extrae|saca)(?:me)? (?:un |el |la )?(informe|resumen|texto|c[aá]lculo|estudio|an[aá]lisis) de (.+?) (?:en|como|y gu[aá]rdalo (?:en|como)) (.+)$/i))&&archivo.test(x[3])){
       const meta=({resumen:'informe',calculo:'cuenta',analisis:'estudio'})[norm(x[1])]||norm(x[1])
       nombre=rotulos61[meta]
       const f=await resolverFuente(x[2])
       const d=procesar61(f,m.vista,[meta],pasos)
       return guardarPasos(d,[meta],sinComillas(x[3]))
     }
     if((x=q.match(/^(?:pasa|convierte|pon) (.+?) (?:a|en) (?:escala de )?gris(?:es)? (?:como|en|y guarda como) (.+)$/i))&&archivo.test(x[2])){
       nombre='editar imagen'
       const d=procesar61(await resolverFuente(x[1]),m.vista,['gris'],pasos)
       return guardarPasos(d,['gris'],sinComillas(x[2]))
     }
     if((x=q.match(/^recorta (?:la )?(?:zona|regi[oó]n|figura) #?(\d+) (?:en|como|y guarda como) (.+)$/i))){
       nombre='recortar una zona'
       const d=actual(),zona=d.vista?.regiones[+x[1]-1]
       pedir(zona,d.vista&&!d.vista.regiones.length?'No detecté regiones en esta imagen. Sin una región delimitada no puedo hacer el recorte.':'No localicé la región pedida en la imagen. Pregunta qué regiones hay.')
       const b=editarImagen61(d.b,{modo:'recorte',...zona}),destino=sinComillas(x[2])
       const v=mirar61(b,{ocr:false})
       pedir(v.ancho===zona.ancho&&v.alto===zona.alto,'No pude verificar las dimensiones del recorte.')
       pedir(/\.png$/i.test(destino),'Escribe un nombre terminado en .png.')
       pasos.push('localizar la región '+x[1],'recortar sus píxeles','comprobar las dimensiones')
       const r=nuevo(destino,b);repetible=null
       return listo(r,'Recorté '+v.ancho+' × '+v.alto+' px desde ('+zona.x+', '+zona.y+').')
     }
     if((x=q.match(/^(?:vincula|empareja|coteja|conecta) (.+?\.(?:png|jpe?g|webp)) con (.+)$/i))&&(archivo.test(x[2])||web(x[2])||norm(x[2])==='la pagina')){
       nombre='relacionar la captura con la página'
       const imagen=procesar61(local(x[1]),m.vista,null,pasos)
       const pagina=procesar61(await resolverFuente(x[2]),m.vista,null,pasos)
       const comprobacion=anclas61(imagen,pagina)
       pagina.anclas=comprobacion
       pasos.push('contrastar cifras y texto','localizar rótulos únicos por OCR')
       abrirNueva(pagina)
       return registrar(comprobacion.resumen,{prueba:comprobacion.fuente,motivo:'No puedo deducir el destino solo por el color de un botón. Pude emparejar el rótulo con el HTML.',limite:'Un texto coincidente no demuestra la identidad del sitio. Solo abro el enlace que me pidas.',sigue:'Pídeme «Abre donde dice» y el texto exacto de un enlace.'})
     }
     if((x=q.match(/^(?:abre|sigue|ve a|entra|pulsa|toca|haz clic) (?:en )?donde (?:dice|pone) (.+)$/i))){
       nombre='seguir una etiqueta cotejada'
       pedir(!fallo,'Vuelve a cotejar la página antes de seguir una etiqueta.')
       const a=elegirAncla61(actual(),sinComillas(x[1]))
       const e=enlace('enlace',String(a.id))
       pasos.push('cotejar el texto de la captura con el enlace '+a.id)
       const f=await resolverFuente(e.url)
       return 'Seguí el enlace del HTML. '+abrir(procesar61(f,m.vista,null,pasos))
     }
     if(!fallo&&activo?.anclas&&(x=q.match(/^(?:d[oó]nde (?:dice|est[aá]|pone)|ubica|localiza) (.+)$/i)))return elegirAncla61(activo,sinComillas(x[1])).detalle
     if((x=q.match(/^(?:compara|contrasta) (.+?) (?:con|y) (.+)$/i))&&archivo.test(x[1])&&archivo.test(x[2])){
       nombre='comparar archivos'
       const a=local(x[1]),b=local(x[2])
       pasos.push('leer '+a.nombre+' y '+b.nombre)
       if(a.tipo==='imagen'&&b.tipo==='imagen'){
         const c=comparar61(a.b,b.b,{ocr:true})
         const d=procesar61(b,m.vista)
         abrirNueva(d)
         contraste={anterior:mirar61(a.b).texto,actual:d.texto,detalle:c.resumen}
         pasos.push('comparar dimensiones y píxeles')
         return registrar(c.resumen+' Ahora estoy mirando '+b.nombre+'.',{prueba:a.nombre+' → '+b.nombre+'. '+c.resumen,motivo:c.resumen,limite:'Solo comparo posiciones equivalentes. '+notasOCR,aprendi:'Ahora puedo usar la segunda imagen para responder. '+c.resumen})
       }
       const da=procesar61(a,m.vista),db=procesar61(b,m.vista)
       pedir(da.texto&&db.texto,'No hay texto suficiente en ambas entradas para comparar.')
       const palabras=s=>norm(s).split(' ').filter(Boolean)
       const pa=palabras(da.texto),pb=palabras(db.texto)
       const diff=(l,r)=>{const conteo=new Map();for(const w of r)conteo.set(w,(conteo.get(w)||0)+1);return l.filter(w=>{const n=conteo.get(w)||0;conteo.set(w,n-1);return n<1})}
       const falta=diff(pa,pb),sobra=diff(pb,pa)
       pasos.push('comparar palabras y números normalizados')
       const txt=pa.join(' ')===pb.join(' ')?'Coinciden las palabras en orden.':(!falta.length&&!sobra.length?'Las palabras aparecen en distinto orden.':'En '+a.nombre+' aparecen de más «'+breve61(falta.slice(0,12).join(' ')||'ninguna')+'». En '+b.nombre+' aparecen de más «'+breve61(sobra.slice(0,12).join(' ')||'ninguna')+'».')
       abrirNueva(db)
       contraste={anterior:da.texto,actual:db.texto,detalle:txt}
       return registrar(txt,{prueba:txt+' Comparé '+pa.length+' y '+pb.length+' palabras.',limite:'Ignoré mayúsculas, acentos y puntuación. No infiero equivalencia de significado.'})
     }
     if((x=q.match(/^(?:busca(?:me)?|investiga|consulta|googlea|busca en internet|busca en la web) en Google (.+)$/i))||(x=q.match(/^(?:googlea|busca en internet|busca en la web|\/google61) (.+)$/i))){
       nombre='buscar en Google'
       pedir(!esPrivado(x[1])&&!web(x[1]),'Usa palabras de búsqueda públicas, sin credenciales ni direcciones privadas.')
       urlPropuesta=google61(x[1])
       pasos.push('formar la dirección de búsqueda')
       const f=await remoto(urlPropuesta,true);pasos.push('recibir resultados e identificar enlaces externos')
       return abrir(procesar61(f,m.vista,null,pasos),false,true)
     }
     if((x=q.match(/^(?:prepara (?:una |la )?b[uú]squeda (?:en|de) Google|dame el enlace de Google para) (.+)$/i))){
       nombre='preparar búsqueda'
       pedir(!esPrivado(x[1]),'Indica una consulta pública.')
       return registrar('Puedes abrir '+google61(x[1])+'. Solo preparé el enlace. No he consultado resultados.',{prueba:'Formé una URL local a partir de tus términos.',limite:'Falta abrir el buscador.'})
     }
     if((x=q.match(/^(?:descarga|baja|desc[aá]rgate) (.+?) (?:en|como|y guarda como) (.+)$/i))){
       nombre='descargar'
       const destino=sinComillas(x[2])
       let f
       if(/^(?:la |esta |esa )?(?:pagina|imagen|captura|web|actual|pagina actual)$/.test(norm(x[1]))){
         f=actual()
         pedir(f.url,'Este contenido es local. Para exportarlo usa «Guarda el texto como copia.txt».')
       }else{
         const k=x[1].match(/^(?:el |la )?(enlace|link|resultado|imagen) (.+)$/i)
         const e=k?enlace(norm(k[1]),k[2]):{url:x[1]}
         if(e.local){
           const a=local(e.url)
           pedir(tipo61(destino)===a.tipo,'Conserva el tipo de archivo en la copia local.')
           const r=nuevo(destino,a.b)
           pasos.push('seguir el enlace local','cotejar el origen y la copia')
           repetible=null
           return listo(r,'Copié '+a.nombre+' desde un enlace local. No usé Internet.')
         }
         f=await remoto(e.url)
       }
       pasos.push('recibir '+f.mime+' del servidor')
       pedir(archivo.test(destino),'Indica un destino de la mesa con extensión compatible.')
       if(f.tipo==='html'){
         pedir(/\.txt$/i.test(destino),'Recibí HTML. Para guardarlo como fuente inerte elige un destino .txt.')
       }else if(f.tipo==='imagen'){
         pedir(tipo61(destino)==='imagen','El sitio respondió con una imagen. Conserva su formato.')
         mirar61(f.b,{ocr:false});pasos.push('comprobar la imagen')
       }else pedir(tipo61(destino)==='archivo','El sitio respondió con texto, no con una imagen.')
       let bytes=f.b,nota=''
       if(f.tipo==='html'){
         // Representación legible de caracteres que alterarían el sentido del texto o el terminal.
         const s=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(f.b)
         let cuantos=0
         const normal=s.replace(/\r(?!\n)|[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu,c=>{
           cuantos++
           return '\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')
         })
         nota='Guardé la fuente como texto inerte. '
         if(cuantos){
           bytes=Buffer.from(normal)
           nota+='Representé '+cuantos+' caracteres de control como texto visible. La copia difiere del original. '
           pasos.push('representar los controles de forma visible')
         }
       }
       const r=nuevo(destino,bytes)
       repetible=null
       return listo(r,'Recibí '+f.b.length+' bytes de '+f.nombre+' ('+f.mime+'). '+nota,{prueba:'HTTP '+f.estado+'. Huella de los bytes recibidos · '+huella61(f.b)+'. '+nota+prueba(r),limite:'No ejecuté el contenido.'})
     }
     const ordenEnlace=q.match(/^(?:abre|sigue|visita) (?:el |la )?(primer|segundo|tercer|primera|segunda|tercera) (enlace|resultado|imagen)$/i)
     x=ordenEnlace?[null,ordenEnlace[2],ordenEnlace[1]]:q.match(/^(?:abre|sigue|visita|mira|ve a|entra a|lee) (?:el |la )?(enlace|link|resultado|imagen) (.+)$/i)
     if(!x&&foco&&activo?.pagina&&!fallo&&!q.includes('://')&&!archivo.test(q)){
       const ir=q.match(/^(?:entra a|ve a|sigue|abre|visita|elige|selecciona|entra en) (.+)$/iu)
       if(ir){
         const destinos=activo.pagina.enlaces.filter(e=>norm(e.texto)===norm(ir[1]))
         if(destinos.length>1)throw Error('Hay varios enlaces con ese nombre. Elige por número.')
         if(destinos.length===1)x=[null,'enlace',String(activo.pagina.enlaces.indexOf(destinos[0])+1)]
       }
     }
     if(x&&(!archivo.test(x[2])||norm(x[1])!=='imagen')){
       nombre='seguir un enlace'
       if(!/^(?:enlace|link|resultado|imagen)$/i.test(x[1]))x=[null,x[0],x[1]]
       const e=enlace(norm(x[1]),x[2])
       pasos.push('buscar el enlace elegido')
       const f=await resolverFuente(e.url)
       return abrir(procesar61(f,m.vista,null,pasos))
     }
     if((x=q.match(/^(?:abre|mira|lee|observa|analiza|revisa|visita|ve a|entra (?:a|en)|navega (?:a|por)|\/ver61|\/abrir61) (?:(?:esta |la |el |mi )?(?:imagen|foto|captura|archivo|documento|p[aá]gina) )?(.+)$/i))&&(archivo.test(x[1])||web(x[1])||norm(x[1])==='google')){
       nombre='abrir y observar'
       const a=norm(x[1])==='google'?'https://www.google.com/':x[1]
       if(!web(a)&&a.includes('/'))throw Error('Para trabajar desde Descargas escribe «Importa '+a+'» y luego «Mira '+a.split('/').at(-1)+'».')
       nombre='abrir y observar '+(web(a)?'un recurso web':breve61(a,140))
       const f=await resolverFuente(a)
       return abrir(procesar61(f,m.vista,null,pasos))
     }
     if((activo||historial.length)&&/^(?:atras|vuelve atras|regresa a la (?:pagina|imagen) anterior|vuelve a (?:la pagina|la captura|la imagen|lo) anterior)$/.test(n)){
       nombre='volver atrás'
       pedir(historial.length,'No tengo otra entrada anterior en esta sesión.')
       const d=historial.pop();d.vocabulario=m.vista
       pasos.push('recuperar la entrada anterior de esta conversación')
       return abrir(d,true)
     }
     // El recibo conserva el nombre y la huella. Volver a abrir la salida real
     // evita confundir el texto anterior con el que quedó después de la edición.
     const ultimo=eventos.at(-1)
     const listaReciente=repetible?.pasos[0]==='texto'?repetible.recibo:null
     const preguntaOrden=pideOrden(n)&&!/\b(?:pasos|acciones|operaciones|enlaces|trabajos|formulas|imagenes)\b/.test(n)
     const retomaOrden=ultimo?.orden&&/^(?:en |como (?:quedo|quedaron|estaba|estaban) )?(?:(?:la|el) )?(?:original|lista original|copia|lista final|salida)$/.test(n)
     if(foco&&!fallo&&activo&&(borrador||listaReciente)&&(preguntaOrden||retomaOrden)){
       ultimo.orden=true
       if(/\boriginal\b/.test(n)){
         if(!activo.url)pedir(huella61(local(activo.nombre).b)===activo.huella,'El original cambió desde la lectura. Vuelve a abrirlo.')
         return 'En la lectura original de '+activo.nombre+' el orden era '+secuencia(activo.texto)
       }
       if(borrador)return 'En el borrador aún sin guardar, el orden es '+secuencia(borrador.texto)
       if(listaReciente){
         const r=listaReciente
         pedir(!archivo.test(q)||[' '+r.nombre,' «'+r.nombre+'»',' "'+r.nombre+'"',' “'+r.nombre+'”'].some(s=>q.toLowerCase().endsWith(s.toLowerCase())),'Para revisar otro archivo pídeme que lo lea primero.')
         const b=mesa.leer(r.nombre)
         pedir(huella61(b)===r.sha256,'La copia cambió desde mi última verificación. Ábrela de nuevo para revisar el contenido actual.')
         return 'Volví a comprobar '+r.nombre+'. El orden guardado es '+secuencia(new TextDecoder('utf-8',{fatal:true}).decode(b))
       }
     }
     if(foco&&ultimo?.recibo&&/^(?:como (?:quedo|quedaron|se ve|esta)|que (?:dice|pone|contiene|quedo)|lee(?:me)?|muestra(?:me)?|ensena(?:me)?|ver)\b/.test(n)){
       const r=ultimo.recibo, titulo=norm(r.nombre.replace(/\.[^.]+$/,''))
       if(/\b(?:copia|salida|archivo nuevo|resultado|version editada|archivo final|archivo editado|lista final|documento nuevo|como quedo)\b/.test(n)||titulo&&(' '+n+' ').includes(' '+titulo+' ')){
         const salida=local(r.nombre)
         pedir(huella61(salida.b)===r.sha256,'La copia cambió desde mi última verificación. Ábrela de nuevo para revisar el contenido actual.')
         const final=procesar61(salida,m.vista)
         return 'Volví a leer '+r.nombre+' y coincide con la copia verificada. '+(final.vista?final.vista.resumen:'«'+breve61(final.texto,1200)+'»')
       }
     }
     const general=explicarConcepto61(n)
     if(general)return general
     if(foco&&activo&&datos?.metodo&&!fallo){
       const entradas=operandos61(datos,supuesto,n)
       if(entradas){
         consultaOriginal=/\b(?:original\w*|inicial\w*|al principio|sin cambios|antes)\b/.test(n)
         return entradas+' Fuente · '+activo.nombre+'.'+(activo.vista?' '+notasOCR:'')
       }
     }
     const explicacion=(foco||n.includes('trabajo'))&&explicarTrabajo61(q,eventos)
     if(explicacion)return explicacion
     if(activo){
       const d=activo
       d.vocabulario=m.vista
       // Relaciona una petición de destino con el rótulo sin seguir el enlace.
       if(foco&&d.pagina&&/\b(?:lleva|dirige|apunta|destino|adonde|abre|url)\b/.test(n)&&/\b(?:enlace|vinculo|link)\b/.test(n)){
         const k=n.split(/\b(?:enlace|vinculo|link)\b/).at(-1).trim()
         if(k){
           const e=enlace('enlace',k)
           return '«'+breve61(e.texto,100)+'» apunta a '+(e.local?e.url:direccion(e.url))+'. No seguí el enlace.'
         }
       }
       if(foco&&d.vista&&/\bcolor\b/.test(n)&&/\b(?:recorte|imagen|foto|captura|franja)\b/.test(n)&&!/(?:zona|region|figura|forma|rectangulo|circulo|cuadrado)/.test(n)){
         const c=d.vista.colores[0]
         return 'En '+d.nombre+' predomina el '+c.color+' ('+c.porcentaje+' % de los píxeles).'
       }
       if(foco&&!ultimo?.recibo&&datos?.metodo&&/\b(?:calculaste|leiste|dedujiste|inferiste|aparece|impreso|sacaste|llegaste|obtuviste|explicas)\b/.test(n)&&/\b(?:respuesta|resultado|dato|numero|cuenta|medida|cantidad|valor|lectura|operacion)\b/.test(n)){
         return 'Leí '+datos.datos.join(' y ')+' en '+d.nombre+'. Calculé el resultado. '+datos.prueba+(datos.impreso?' También leí '+datos.impreso+' como valor declarado.':'')
       }
       if(foco&&d.texto&&/\b(?:dice|pone|indica|menciona|aparece)\b/.test(n)&&/\b(?:original|archivo|texto|documento)\b/.test(n)&&!d.vista){
         return 'En el archivo abierto '+d.nombre+' leí «'+breve61(d.texto,620)+'».'
       }
       const operacion=Object.keys(cambios).find(k=>cambios[k].test(n))
       if(operacion){
         nombre='preparar texto'
         const prev=borrador||{texto:d.texto,pasos:['texto']}
         pedir(prev.pasos.length<8,'Guarda este resultado antes de agregar más pasos.')
         const texto=transformar61(prev.texto,operacion)
         borrador={texto,pasos:[...prev.pasos,operacion]};repetible=null
         pasos=[...borrador.pasos.map(a=>rotulos61[a])]
         return registrar('Preparé un borrador sin cambiar '+d.nombre+'. '+breve61(texto,240)+'\nPara escribirlo, dime «Guarda el resultado como salida.txt».',{prueba:'Trabajé con '+prev.texto.split('\n').length+' líneas y quedaron '+texto.split('\n').length+'.',limite:'El borrador solo está en memoria.'})
       }
       if((x=q.match(/^(?:guarda|exporta|escribe) (?:el |un |la )?(texto|informe|resultado|borrador|resumen|c[aá]lculo|estudio|an[aá]lisis) (?:en|como) (.+)$/i))&&archivo.test(x[2])){
         nombre='preparar y guardar'
         const meta=norm(x[1])
         const sec=['resultado','borrador'].includes(meta)?borrador?.pasos||null:[({calculo:'cuenta',resumen:'informe',analisis:'estudio'})[meta]||meta]
         pedir(sec,'Todavía no hay un borrador. Puedes pedirme «Guarda el texto como salida.txt» o «Guarda el cálculo como cuenta.txt».')
         const nuevoDoc=procesar61(await resolverFuente('esto'),m.vista,sec,pasos)
         if(sec.length>1)pedir(nuevoDoc.salida===borrador.texto,'Al repetir el procedimiento cambió el resultado. No lo di por bueno.')
         return guardarPasos(nuevoDoc,sec,sinComillas(x[2]))
       }
       if(!fallo&&/^(?:que (?:enlaces|links|imagenes|resultados) (?:hay|ves|tiene|encontraste|aparecen|salieron)|(?:muestra(?:me)? |dime |lista |ver )?(?:los |las )?(?:enlaces|links|imagenes|resultados)(?: desde \d+)?)$/.test(n)){
         if(!d.pagina)return d.vista?'Tengo píxeles y texto aproximado. Una captura no me da las URL de los botones.':'Necesito una página con enlaces.'
         const a=/imagenes/.test(n)?d.pagina.imagenes:d.pagina.enlaces
         return lista(a,+(n.match(/desde (\d+)/)?.[1]||1))||'No encontré elementos de ese tipo en el HTML estático disponible.'
       }
       if((x=q.match(/^(?:busca|encuentra|localiza) (?:aqu[ií]|en (?:esta |este |la |el )?(?:p[aá]gina|web|imagen|captura|lectura|archivo|documento|texto)) (.+)$/i))||(x=q.match(/^(?:busca|encuentra|localiza) (.+) (?:aqu[ií]|en (?:esta |este |la |el )?(?:p[aá]gina|web|imagen|captura|archivo|documento|texto))$/i))){
         nombre='buscar en el contenido'
         const r=buscarTexto(d,x[1])
         pasos.push('buscar en el texto disponible sin usar la red')
         return registrar(r.length?'Hallé estos fragmentos en '+d.nombre+' · '+r.map(v=>'«'+v+'»').join(' '):'No encontré esa expresión en el texto que pude leer de '+d.nombre+'.',{prueba:origen(d),limite:'Solo busqué en el texto extraído.'})
       }
       if(!fallo&&/^(?:(?:que (?:dice|pone|leiste|texto (?:hay|ves|leiste|aparece)|palabras ves|contiene|hay escrito)|lee(?:me)? (?:el |la )?(?:texto|contenido)|muestra(?:me)? (?:el )?(?:texto|contenido)|transcribe(?:lo)?)(?: (?:en )?(?:esta |la |el )?(?:imagen|captura|pagina|web|archivo|documento|pantalla|ahi|aqui))?|que dice el texto)$/.test(n)){
         return d.texto?(d.vista?'Lectura aproximada · ':'Texto · ')+breve61(d.texto,1500)+(d.vista?' '+notasOCR:''):'No pude extraer texto. '+(d.vista?.ocr||'')
       }
       if(/^(?:que (?:entiendes|entendiste|interpretas|significa|puedes deducir|puedes interpretar|deduces)(?: (?:de |en )?(?:eso|esto|aqui|ahi|la imagen|la captura|la pagina|lo que ves|lo que leiste))?|(?:conecta|relaciona|coteja)(?:lo| esto| lo que ves| lo que leiste)? con lo que (?:ya )?sabes|de que (?:trata|habla)(?: la pagina| el texto)?|que (?:sabes|aprendiste) de (?:la pagina|la imagen|la captura|este texto)|interpretalo)$/.test(n)){
         nombre='conectar lo observado'
         const c=conectar61(d.texto||''),f=c.conexiones[0]
         datos=f
         pasos.push('consultar el catálogo anterior con los términos observados')
         const interpretacion=d.vista&&(!f||d.vista.hipotesis?.length)?[d.vista.hipotesis?.[0]?.texto,inferencias61(d)||(!f?'Veo formas y colores. No sé qué objeto representan.':'')].filter(Boolean).join(' '):''
         return registrar([interpretacion,f||!d.vista?c.resumen:''].filter(Boolean).join(' '),{prueba:f?'En '+d.nombre+' leí «'+f.fragmento+'». Mi explicación procede de '+f.tema+'.':d.vista?.resumen||origen(d),aprendi:'Relacioné este material con observaciones del hilo. '+sinCopia,limite:f?.limite||'Es una interpretación provisional. No la uso como ejemplo confirmado.'})
       }
       if(foco&&datos?.metodo&&!fallo){
         const conversion=convertirResultado61(datos,consultaOriginal?null:supuesto,q)
         if(conversion)return conversion
       }
       const variacion=foco&&variacion61(datos,q)
       if(variacion){
         nombre='probar una hipótesis'
         const r=supuesto61(datos,variacion)
         pasos.push('copiar los datos leídos en memoria','variar una sola entrada','repetir la fórmula original')
         supuesto=r;consultaOriginal=false
         return registrar(r.resumen,{motivo:r.motivo,prueba:r.resumen,limite:'Es un supuesto. La observación inicial sigue intacta.'})
       }
       if(foco&&datos?.metodo&&/\b(?:original|originales|al principio|realmente|sin (?:el cambio|cambios)|de verdad)\b/.test(n)&&!/archivo|copia/.test(n)){
         consultaOriginal=true
         return 'En '+d.nombre+' obtuve originalmente lo siguiente. '+datos.resumen
       }
       if(foco&&contraste&&/\b(?:diferencia|cambio|cambios|cambiaron|distint[oa])\b/.test(n)&&/\b(?:ubicacion|donde|parte|lugar|zona|coordenadas|sitio|pixeles)\b/.test(n))return contraste.detalle
       if(foco&&/^(?:que (?:dice|pone|aparece|sabes|hay|contiene|datos|indica)|dame (?:los )?datos|lee|muestrame|dime|hablame de)\b/.test(n)){
         const grupo=n.match(/\b(muestra|fila|grupo|ensayo|caso) ([a-z0-9]{1,8})$/)
         if(grupo){
           const k=grupo[0]
           const filas=d.texto.split(/\r?\n/).filter(y=>(' '+norm(y)+' ').includes(' '+k+' '))
           if(!filas.length)return 'No localicé «'+k+'» en '+d.nombre+'.'
           if(filas.length>1)return 'Hay varias líneas con «'+k+'». Indica qué dato quieres.'
           return 'En '+d.nombre+' leí «'+breve61(filas[0],560)+'».'
         }
       }
       if(foco&&d.texto&&/^(?:cuantos?|cuantas?) (?:gramos|kilogramos|mililitros|litros|metros|segundos|horas|newtons|julios)\b/.test(n)){
         const unidad=n.split(' ')[1]
         const [k,u]=({gramos:['masa','g'],kilogramos:['masa','kg'],litros:['volumen','L'],mililitros:['volumen','mL'],metros:['distancia','m'],segundos:['tiempo','s'],horas:['tiempo','h'],newtons:['fuerza','N'],julios:['energia','J']})[unidad]
         const resp=compararDatos61(d.texto,null,k+' '+n)
         pedir(resp.includes(' '+u+'.'),'El dato no está expresado directamente en esa unidad. Pídeme primero la magnitud.')
         return resp
       }
       const magnitud=/\b(?:masa|volumen|densidad|tiempo|distancia|rapidez|velocidad|fuerza|aceleracion|energia|potencia|trabajo mecanico|tension|voltaje|resistencia|corriente|area|presion|frecuencia|longitud de onda|pesaba|pesan|pesa|peso)\b/.test(n)
       if(foco&&supuesto&&datos?.metodo&&!fallo&&/\b(?:por que|como|que|explica\w*)\b/.test(n)&&/\b(?:cambio|subio|aumento|bajo|disminuyo|vario|diferencia|redujo|modifico|mantuvo)\b/.test(n)){
         consultaOriginal=false
         return supuesto.motivo+' '+supuesto.prueba
       }
       const delta=/\b(?:diferencia|cambio|paso con|subio|bajo|variacion|vario|aumento|disminuyo|mantuvo|constante|antes|entre ambas|entre las dos)\b/.test(n)
       if(foco&&contraste&&/^(?:que (?:cambio|diferencias? (?:hay|ves|notaste|encontraste))|en que (?:cambiaron|se diferencian))$/.test(n))return contraste.detalle
       if(foco&&(delta&&(magnitud||(contraste||/muestra [a-z0-9]/i.test(d.texto))&&/dato|valor|medida|cifra|numero|muestra|que cambio/.test(n))||magnitud&&/^(?:con que |cual fue |cuanto (?:indica|marca)|que (?:valor|masa|volumen|distancia|rapidez|tiempo)|cuanto (?:pes|medi|teni)|cuanta |cual era|cuanto (?:era|pesa|vale|mide))/.test(n))&&!/\d/.test(n)){
         nombre='recuperar y contrastar medidas'
         const r=compararDatos61(contraste?.anterior??d.texto,contraste?.actual??null,q)
         pasos.push('identificar las medidas de cada muestra y comprobar sus unidades')
         return registrar(r,{motivo:r,prueba:r+' '+(contraste?.detalle||origen(d)),limite:d.vista?notasOCR:'Cada medida se interpreta con su propia unidad y muestra.'})
       }
       if((foco||/imagen|captura|pagina|archivo/.test(n))&&/^(?:calcula(?:lo|me)?|saca(?:me)?|halla|averigua|determina|obten|resuelve(?:lo)?|comprueba (?:la |el )?(?:cuenta|resultado|calculo)|cuanto da|cuanto sale|cuanto es el resultado|que resultado da|cual es (?:la |el )?(?:densidad|velocidad|rapidez|masa|volumen|fuerza|presion|energia|potencia)|haz (?:la cuenta|el calculo)|que (?:puedes )?calcular)(?: |$)/.test(n)&&(consultaSinValores61(q)||/muestra/.test(n))){
         nombre='calcular con la lectura'
         const r=calcular61(d.texto||'',q.replace(/^(?:s[aá]came|saca|halla|averigua|determina|obt[eé]n) /i,'Calcula '))
         datos=r;supuesto=null;consultaOriginal=false
         pasos.push('separar cantidades y unidades','aplicar '+r.metodo)
         return registrar(r.resumen+(d.vista?' Usé las cifras leídas en '+d.nombre+' con OCR. Conviene cotejarlas.':''),{prueba:d.nombre+' · '+r.prueba,motivo:r.prueba,aprendi:'Reutilicé lo que sabía de '+r.tema+' con los datos de '+d.nombre+'. '+sinCopia,limite:d.vista?notasOCR:'El cálculo depende de las unidades y de las condiciones del modelo.'})
       }
       if(foco&&!fallo&&/^(?:cual es (?:la |tu )?fuente|de donde (?:viene|lo sacaste|lo sabes|salio)|fuente|de donde sacaste los datos|que formula usaste|dame la fuente)$/.test(n))return origen(d)+(datos?.metodo?' Usé '+datos.metodo+'.':'')+(datos?.fuente?' Referencia del catálogo · '+datos.fuente:'')
       if(foco&&datos?.ejemplo&&/^(?:dame un ejemplo|por ejemplo|como que)$/.test(n))return datos.ejemplo
       if(foco&&!fallo&&d.vista){
         if(/(?:imaginas|tapad[oa]|ocult[oa]|detras|ocluida|hipotesis)/.test(n))return d.vista.hipotesis?.[0]?.texto||'No encontré indicios claros de una figura parcialmente oculta.'
         const a=preguntarVista61(d,q)
         if(a)return a
       }
     }
     if(foco&&eventos.length&&!q.startsWith('/')){
       const registro=consulta61(q,activo,eventos,nombre=>mesa.leer(nombre))
       if(registro)return registro
     }
     if(/^\/(?:[a-z]+61)\b/i.test(q))return 'Consulta /ayuda61 para ver los trabajos disponibles.'
     if(/^(?:mira (?:la |esta )?(?:foto|imagen|captura|pantalla)|mira mi pantalla|que ves en mi pantalla|mira lo que veo|que ves|puedes ver mi pantalla)$/.test(n))return 'No estoy viendo tu pantalla en directo. Prueba «Mira panel.png» o importa una captura con «Importa ~/storage/downloads/foto.png» y luego escribe «Mira foto.png».'
     if(!q.startsWith('/')&&!/^(?:gracias|ok|vale|bien|perfecto|como |donde |que (?:hiciste|viste|paso|dice|dato|hay|color|aprendiste)|por que|a que |puedes (?:explic|comprobar)|y |en que )/.test(n)&&!/(?:imagen|archivo|captura|texto|enlace|region|resultado|pantalla|medida|calculo|trabajo|zona)/.test(n))foco=false
     return null
   }catch(e){
     const razon=breve61(e.message,350)
     return registrar('No completé el trabajo. '+(nombre.startsWith('abrir y observar ')?'Intenté '+nombre+'. ':'')+razon+(urlPropuesta?' Dejé preparado '+urlPropuesta+'. No obtuve resultados verificables.':'')+(activo?' La entrada anterior sigue abierta · '+activo.nombre+'.':''),{fallo:true,prueba:'Me detuve en «'+nombre+'». '+razon,motivo:razon,limite:razon,aprendi:'Ese intento no confirmó una regla nueva.',sigue:/coincidencia/i.test(razon)?'Elige el fragmento exacto que aparece una sola vez y dime cómo debe quedar.':urlPropuesta?'Puedes abrir el enlace en tu navegador o mostrarme una página guardada.':'Revisa el dato o el nombre de archivo antes de repetir.'})
   }
 }
 return {turno,borrar}
}
