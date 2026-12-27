// Los objetos se mantienen en este hilo. Un resultado y sus datos quedan juntos.
// Sólo una referencia explícita puede recuperar un estado desplazado por otro tema.
import {cantidades60,dato60,producto60} from './cantidades60.mjs'
import {normal59 as norm,terminos59} from './indice59.mjs'
import {asociador60,objeto60,destino60,identificar60,pistasExplicitas60} from './asociador60.mjs'
import * as fis from './dependencias60.mjs'
import * as mat from './patrones60.mjs'
import * as vida from './redes60.mjs'
import * as mundo from './estados60.mjs'
import * as antiguo from './rutas60.mjs'

export const ayuda60=[
 'FRANKY 70 · Trabajar con lo que ya sé',
 'Puedes cambiar un dato, preguntar por otro papel en una historia o decir «vuelve al tema de…». Recuerdo hasta seis temas recientes en este hilo.',
 '«¿Qué es la energía cinética?» → «¿Y al triplicar la rapidez?» → «¿Cómo llegaste a eso?»',
 '«Sigue la sucesión 2, 5, 8, 11» → «¿Qué número está en la posición 12?»',
 '«¿Qué hace la habilidad O05?» → «Dame un ejemplo».',
 'Para reutilizar reglas aprendidas, comprueba dos predicciones nuevas de cada una. Después prueba otros pares sin decir los nombres. Usa /ayuda59 para empezar.',
 '/puentes60 · revisa las menciones que encontré al leer el material. «Conecta exoplaneta con estrella». /fuente60 muestra su procedencia.',
 '/hilo60 · último método y temas. /estudio60 · cotejo interno de fichas. /mapa60 · inventario del sistema. /huecos59 · dudas.',
 '/nuevo · vacía este hilo. /guardar59 · conserva sólo asociaciones y reglas comprobadas. /olvidar59 nombre · retira un aprendizaje.',
 'Tras descubrir una combinación, di «Llama marea a esa ruta». Contrasta dos predicciones y usa /guardar60. Para revisar o retirar hay /memoria60 y /olvidar60 marea.',
 'Las conexiones sirven para buscar. Para calcular necesito datos compatibles y para afirmar una causa necesito evidencia.'
].join('\n')
const repaso=i=>{
 const {repaso:r}=asociador60(i)
 const nota=(m,k)=>m+' · '+k.correctas+' aciertos de '+k.utiles+' fichas con pistas utilizables. Hice '+k.propuestas+' propuestas.'
 return ['Repaso local de '+r.fichas+' fichas · '+r.titulos+' títulos. '+r.vocabulario+' términos en el índice.',
  'Retiro las palabras del título y cotejo el tema recuperado con el identificador de su ficha.',
  nota('Ejemplos antes de incorporarlos',r.antes.ejemplos),nota('Ejemplos después de incorporarlos',r.despues.ejemplos),
  nota('Límites antes de estudiar ejemplos',r.antes.limites),nota('Límites después de estudiar ejemplos',r.despues.limites),
  ...(r.completo?[nota('Límites tras incorporarlos al índice',r.completo.limites)]:[]),
  'Es una comprobación de recuperación del material propio. Una pregunta nueva todavía puede fallar.'].join('\n')
}
const mapa=i=>{
 const g=antiguo.inventario60()
 const a=g.genesis
 return ['Catálogo en este dispositivo',
  'Ciencias · '+i.porId.size+' fichas, '+i.titulos.size+' títulos y '+i.expresiones+' términos de consulta.',
  'Genesis · '+a.habilidades+' habilidades y '+a.especialidades+' especialidades. '+a.etiquetas+' etiquetas apuntan a '+a.destinos+' registros distintos.',
  'Inventario interno · '+a.registros+' registros, incluidos '+a.programas+' con ejemplo ejecutable por el intérprete común.',
  'Un nombre puede compartir información con otros. Un ejemplo resuelto tampoco garantiza que sepa aplicar la idea en otro contexto.',
  'Prueba «¿Qué hace la habilidad O05?» o /ciencias.'].join('\n')
}
const sinDatos=/^(?:gracias|vale|ah bueno|ok|va|entiendo|ya entendi|genial|listo|claro|muy bien|aj[aá]|xd)$/
const instrucciones=/^(?:aprende|recuerda|borra|olvida|retira|quita de tu memoria|guarda|registra|anota|no registres|escucha|esto es privado|sin consejos|no memorices|no (?:quiero|guardes|analices|aprendas)|cambiemos de tema|otra cosa|nuevo tema|hablemos de otra cosa|repite|traduce|inventa|imagina|finge|me llamo|para mi|cuando diga|si digo|en mi (?:cuento|relato|historia|idioma))\b/
const motivo=/^(?:y |pero |entonces |ahora )*(?:por que|como lo (?:sabes|hiciste|averiguaste|dedujiste|supiste|calculaste)|explica(?:me)? (?:el |tu )?(?:procedimiento|razonamiento|calculo|resultado)|como llegaste (?:a eso|al resultado|a ese resultado)|que (?:regla|metodo|datos) (?:aplicaste|usaste)|por que (?:es|dices) eso|de donde (?:sale|sacas|salio) (?:esa cifra|ese resultado))$/
const tipoDeVinculo=/^(?:y |ahora |entonces |pero )*(?:(?:como |en que |que )(?:se )?(?:relaciona|conecta|vincula|diferencia|une|tiene que ver|relacion tiene|conexion tiene|tiene en comun)|(?:relaciona|compara|conecta|vincula|enlaza)(?:lo|la|melo|mela)?)(?: (?:esto|eso|lo anterior|esa idea|ese tema|ese concepto|la anterior|el anterior))? (?:con|de|del) (.+)$/
const relacionDoble=/^(?:(?:y |ahora |entonces |pero )*)(?:conecta|relaciona|une|enlaza|vincula|compara|diferencia entre|que (?:relacion|conexion|diferencia) hay entre|como se (?:relacionan|conectan)|que tienen en comun) (.+)$/
const recordar=/^(?:(?:oye|bueno|y|ahora|entonces|mejor|pero) )*(?:volvamos|regresemos|vuelve|regresa|retoma|retomemos|volviendo|de vuelta|regresando|sobre) (?:a |al |el |lo de |la |con )?(?:(?:tema|problema|calculo|caso|ejemplo|ejercicio) )?(?:de |del |lo de |de la |la |el )?(.+)$/
export function crearEnlace60(i){
 const metodos=[
  ['habilidades',saber],['relaciones',vida.redes60],['estados',mundo.estados60],
  ['matemáticas',mat.patrones60],['dependencias',fis.dependencias60]
 ]
 let activo=null,archivo=[],alias=[]
 function saber(q,previo){
  const z=antiguo.rutas60(q,alias.length||previo?.alias?{...previo,alias}:previo)
  if(z?.estado?.alias)alias=z.estado.alias
  return z
 }
 function borrar(){activo=null;archivo=[];alias=[]}
 function comando(q){
  if(q==='/ayuda60')return ayuda60
  if(q==='/estudio60')return repaso(i)
  if(q==='/mapa60')return mapa(i)
  if(q==='/hilo60')return [activo?'Tema activo · '+activo.tema+'. '+(activo.razon||''):'No hay una operación activa.',
    ...archivo.map(x=>'Retomar · '+x.tema),'Este historial es temporal. /nuevo lo vacía.'].join('\n')
  return null
 }
 function abandonar(){
  if(activo){
   archivo=[activo,...archivo.filter(x=>x.identidad!==activo.identidad)].slice(0,6)
   activo=null
  }
 }
 function guardar(resultado,k,funcion){
  const f=resultado.f||i.porNombre(resultado.tema)
  const tema=resultado.tema||f?.nombre||k
  const clave=norm(tema)
  const identidad=resultado.estado?.tipo==='atomo'?'atomo-'+resultado.estado.p:resultado.estado?.tipo==='red60'?'red60':clave
  if(activo&&activo.identidad!==identidad)abandonar()
  archivo=archivo.filter(x=>x.identidad!==identidad).slice(0,5)
  activo={tema,clave,identidad,f,k,funcion,estado:resultado.estado,resultado:resultado.resultado??dato60(resultado.valor,resultado.unidad),razon:resultado.razon||'',texto:resultado.texto||'',fuente:resultado.fuente}
  return {...resultado,f,tema}
 }
 function ficha(f,razon='Consulté la ficha de '+f.nombre+'.'){
  if(activo?.f===f){if(!activo.razon)activo.razon=razon;return}
  guardar({f,tema:f.nombre,razon,texto:f.explicacion},'ficha',null)
 }
 function cargar(q,f){
  // Después de una corrección, el método recibe la consulta ya interpretada.
  if(!q||!f)return
  for(const [k,funcion] of metodos.slice(1)){
   const z=funcion(q,null)
   if(z?.estado&&(!z.tema||i.porNombre(z.tema)===f||norm(z.tema)===norm(f.nombre))){
    guardar({...z,f},k,funcion)
    return
   }
  }
  ficha(f)
 }
 function recuperar(q){
  const partes=q.split(/[;:¿?!]|(?<!\d)[,.]|[,.](?!\d)/gu).map(s=>s.trim()).filter(Boolean)
  const busqueda=norm(partes[0]).match(recordar)
  if(!busqueda||!archivo.length&&!activo)return null
  const nombre=busqueda[1],meta=destino60(i,nombre)
  const opciones=[activo,...archivo].filter(Boolean)
  const exactas=opciones.filter(x=>x.clave===nombre||meta&&x.f===meta||x.estado?.tipo===nombre||(x.estado?.etiquetas||[]).some(a=>norm(a)===nombre))
  const terminos=terminos59(nombre)
  const resto=partes.slice(1).join(', ')
  let filas=exactas.length?exactas:opciones.filter(x=>terminos.length&&terminos.every(t=>terminos59(x.tema).includes(t)))
  if(filas.length>1){
   const palabras=norm(resto).split(' ')
   const especificas=filas.filter(x=>x.estado?.etiquetas?.some(t=>palabras.includes(norm(t))))
   if(especificas.length)filas=especificas
   const finales=filas.filter(x=>x.estado?.ley!=='datos')
   if(finales.length===1&&filas.every(x=>x===finales[0]||x.estado?.etiquetas?.some(t=>finales[0].estado?.etiquetas?.includes(t))))filas=finales
  }
  if(filas.length>1)return {texto:'¿Retomo '+filas.map(x=>x.tema).join(' o ')+'?',tema:'aclaración'}
  if(filas.length!==1)return null
  const instancia=filas[0]
  if(resto){
   const z=cantidades60(resto,instancia.resultado)||instancia.funcion?.(resto+(q.includes('?')?'?':''),instancia.estado)
   if(z?.texto)return guardar(z,instancia.k,instancia.funcion)
  }
  guardar(instancia,instancia.k,instancia.funcion)
  return {...instancia,texto:'Retomo '+instancia.tema+'. '+(instancia.texto||instancia.f?.explicacion||instancia.razon)+(resto?' ¿Qué dato quieres cambiar?':'')}
 }
 function vinculo(n,f,pista){
  const tema=s=>destino60(i,s)||pista?.(s)
  const uno=n.match(tipoDeVinculo)
  if(uno&&f){
   const b=i.vecinos(f).find(u=>norm(u.nombre)===uno[1])||tema(uno[1])
   if(b&&b!==f)return [f,b]
  }
  const ambos=n.match(relacionDoble)
  if(!ambos)return null
  for(const m of ambos[1].matchAll(/ (?:y|e|con|frente a|versus|vs) /g)){
   const a=tema(ambos[1].slice(0,m.index)),b=tema(ambos[1].slice(m.index+m[0].length))
   if(a&&b&&a!==b)return [a,b]
  }
  return null
 }
 function analizar(q,previa,pista){
  if(q.length>900||q.startsWith('/'))return null
  const n=norm(q)
  if(sinDatos.test(n))return null
  if(instrucciones.test(n)&&!(/^(?:olvida|borra|elimina) (?:el |la )?(?:alias|apodo|pista|nombre) /.test(n)||/^para mi .+ (?:especialidad|habilidad|skill) /.test(n)||/\b(?:habilidad|especialidad)\b/.test(n)&&/^(?:olvida|guarda)\b/.test(n))){borrar();return null}
  const ret=recuperar(q)
  if(ret)return ret
  if(activo?.razon&&activo.estado&&motivo.test(n)){
   return {...activo,texto:activo.razon+(activo.texto&&!activo.texto.includes(activo.razon)?' '+activo.texto:'')}
  }
  const compuesto=cantidades60(q,activo?.resultado)
  if(compuesto)return guardar(compuesto,'cantidades',null)
  const par=vinculo(n,previa?.f||activo?.f,pista)
  if(par){
   const programa=saber(q,activo?.k==='habilidades'?activo.estado:null)
   if(programa?.estado?.tipo==='ficha'&&programa.estado.componentes?.length){
    guardar(programa,'habilidades',saber)
    return {par,enUso:programa.tema}
   }
   ficha(par[1],'Enlacé '+par[0].nombre+' con '+par[1].nombre+'.');return {par}
  }
  if(pistasExplicitas60(n)){
   const r=identificar60(i,q,previa)
   if(r?.fuerte&&r.cobertura>=.65&&r.fraccion>=.5){
    ficha(r.f,'Contrasté los términos de tu descripción con las fichas de estudio.')
    return {pistas:r.f}
   }
   if(r?.otra&&r.coinciden.length>=2&&r.margen<1.45)return {texto:'Me faltan pistas para elegir entre '+r.f.nombre+' y '+r.otra.nombre+'. ¿Qué dato los distingue en tu ejemplo?',tema:'aclaración'}
  }
  const obj=objeto60(i,q)
  const mandos=/\b(?:habilidad|especialidad|genesis|ficha de habilidad|habilidades|especialidades)\b/.test(n)
  const general=obj&&!mandos
  const lista=activo?.funcion&&!general&&!mandos?[[activo.k,activo.funcion],...metodos.filter(x=>x[0]!==activo.k)]:metodos
  let posible
  for(const [k,funcion] of lista){
   const previo=!general&&activo?.k===k?activo.estado:null
   const z=funcion(q,previo)
   if(!z)continue
   if(general){
    if(k!=='habilidades'&&z.estado&&i.porNombre(z.tema)===obj.f)posible??={z,k,funcion}
    continue
   }
   if(z.texto&&!z.respaldo)return guardar(z,k,funcion)
   posible??={z,k,funcion}
  }
  if(posible)guardar(posible.z,posible.k,posible.funcion)
  else if(!general)abandonar()
  if(general){ficha(obj.f);return {consulta:obj.f}}
  if(posible?.z.texto&&!i.detectar(q).length)return posible.z
  const sugerencia=identificar60(i,q,previa)
  if(sugerencia){
   ficha(sugerencia.f,'Asocié las pistas con la explicación, los ejemplos y los límites de '+sugerencia.f.nombre+'.')
   return {sugerencia}
  }
  return null
 }
 function confirmar(f,r,q){
  if(!f){
   const resultado=dato60(r.valor,r.unidad)
   if(resultado)guardar({tema:r.tema||resultado.unidad,resultado,texto:r.respuesta,razon:r.metodo},'cantidades',null)
   return
  }
  if(!activo||!activo.estado)cargar(q,f)
  if(activo&&(activo.f===f||activo.clave===norm(f.nombre))){
   activo.texto=r.respuesta||activo.texto
   const dato=dato60(r.valor,r.unidad)
   if(dato)activo.resultado=dato
   if(!activo.razon&&typeof r.metodo==='string')activo.razon=r.metodo
  }
 }
 function desdeClase(z){
  if(!z)return
  const resultado=dato60(z.valor,z.unidad,'cantidad','producto')
  if(resultado)guardar({tema:z.unidad,resultado,texto:z.texto,razon:z.razon},'cantidades',null)
 }
 function desdeTexto(s){
  const resultado=producto60(s)
  if(resultado)guardar({tema:resultado.unidad,resultado,texto:s,razon:'Encadené las cantidades de tu relato.'},'cantidades',null)
 }
 return {analizar,comando,borrar,cargar,ficha,abandonar,confirmar,desdeTexto,desdeClase}
}
