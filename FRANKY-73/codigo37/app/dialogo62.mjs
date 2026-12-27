// Procesa solo texto del chat manual. No da autorizaciones a una identidad escrita.
import {inferencia63,justificar63,contextoAjeno63} from './ruta63.mjs'
import {programa63,ayuda63} from './practica63.mjs'
import {cantidades62} from './cantidades62.mjs'
import {leccion62} from './leccion62.mjs'
import {interlocutor62,responsabilidades62} from './encargo62.mjs'
import {conceptos29} from './concepto29.mjs'
import {normal59} from './indice59.mjs'
import {sinRegistro45} from './habla45.mjs'
import {reservado24} from './aprender24.mjs'
import {crearCotejo62} from './evidencia62.mjs'
export const ayuda62=[
 ayuda63,
 'FRANKY 70 · /identidad · /encargo · /conciencia · /criterio62',
 'Dime «Todos los faros son blancos» y después «Vi un faro rojo». Pregunta «¿Por qué?» o «¿Y si fuera blanco?».',
 'Para enseñar un caso con nombre, prueba «Nube es un faro. Nube es de color rojo».',
 'Puedo reconocer algunas reglas de un relato. Si no encuentro una relación explícita, pediré un dato. Una coincidencia aislada no demuestra una regla universal.',
 'El ejemplo se mantiene en este hilo. /nuevo, /pausa y la salida lo descartan. Los conceptos aprendidos por /concepto se conservan por separado.',
 'El agente se presenta con «Soy ChatGPT». También puedes comenzar con «Te explico el cambio, estoy revisando el cálculo para comprobar la rapidez» en una sola línea. Usa «Espero 30 km/h», «Observé 28 km/h» y /leccion62.',
 'ChatGPT trabaja por encargo de X. El chat no comprueba la identidad de quien escribe.'
].join('\n')
export function sesion62(opciones={}){
 const practica=programa63(sesion62,opciones)
 let ruta=null
 const numeros=cantidades62(),voz=interlocutor62(),cotejo=crearCotejo62(),clase=leccion62()
 let datos={},metodo=''
 function borrar(){opciones.extension?.borrar();ruta=null;voz.limpiar();clase.borrar();cotejo.borrar();numeros.borrar();datos={};metodo=''}
 function turno(q,p,pausa){
  if(q.startsWith('/'))numeros.borrar()
  if(pausa&&opciones.extension&&/^\/(?:fuzz64|evaluar64|aprendizaje64|verifica64|intencion64|comprobar64)\b/.test(q)){borrar();return 'La práctica está en pausa. No cambié el perfil.'}
  if(q==='/ayuda62')return ayuda62
  if(q==='/ayuda63')return ayuda63
  if(q==='/porque63'&&!pausa)return justificar63(ruta)
  ruta=null
  if(/^\/(?:fuzz63|evaluar63|aprendizaje63)\b/.test(q)){
   if(pausa){borrar();return 'La práctica está en pausa. No cambié el perfil.'}
   return practica.comando(q,p,clase.medir)
  }
  const n=normal59(q)
  // Una regla de tablero sin números ni datos personales usa la tarjeta
  // como pieza del juego. Mantener el filtro para cualquier otra mención.
  const reglaJuego=/^(?:regla del juego )?si (?:sale|aparece|ves) (?:el|la|un|una) [a-zñ]+ en la tarjeta (?:avanzas|retrocedes|mueves|pierdes|ganas) (?:una?|dos|tres) (?:casillas?|turnos?|puntos?)$/.test(n)
  // Conservar operadores en el examen de privacidad. Al quitar signos,
  // «123 × 45 = 5535» parecía una sola secuencia larga de cifras.
  const paraFiltro=reglaJuego?n.replace('tarjeta','ficha'):q.replace(/direcci[oó]n del (movimiento|desplazamiento)\b/giu,'sentido del $1').replace(/\b(\d{1,5})\s*([×÷+*\/-])\s*(\d{1,5})\s*=\s*(-?\d{1,7})\b/g,'$1 operador $3 igual $4')
  if(pausa||q.length>1200||/^\/(?:nuevo|pausa|reanuda|salir|loto|reiniciar-temas|contexto45 borrar|escena borrar|olvidar)\b/.test(q)||/^(?:pausa el aprendizaje|borra|olvida|solo escucha|solo escuchame|no analices|no registres|esto es privado|no aprendas|sin registrar)\b/.test(n)||sinRegistro45(q)||reservado24(paraFiltro)){borrar();return null}
  const extension=opciones.extension?.procesar(q,p,voz,clase)
  if(extension?.texto){
   if(!extension.consulta){metodo='';datos={};cotejo.borrar();numeros.borrar()}
   return extension.texto
  }
  if(q==='/encargo')return responsabilidades62
  if(q==='/criterio62')return metodo||cotejo.motivo()||'No hay una revisión de este hilo para explicar.'
  if(metodo&&(q==='/criterio29'||/^(?:por que|como lo sabes|como lo dedujiste|como llegaste a eso)$/.test(n)))return metodo
  if(q==='/leccion62')return clase.turno(q,voz.agente())
  if(q.startsWith('/')){metodo='';datos={};cotejo.borrar();numeros.borrar();return null}
  // Una lección tiene prioridad sobre palabras que también describen un rol.
  // «Estoy probando ... para que puedas cuestionarme» inicia una explicación.
  const nota=extension?.ajeno?null:clase.turno(q,voz.agente())
  if(nota){metodo='';datos={};cotejo.borrar();numeros.borrar();return nota}
  if(!extension?.ajeno&&!/["«»“”]/u.test(q)){
   const estado=voz.estado(),era=voz.agente()
   const ajeno=contextoAjeno63(n)
   const rol=ajeno?null:voz.turno(n)
   if(ajeno)voz.retomar('')
   if(!rol&&!ajeno&&!metodo&&!cotejo.motivo()&&(/[¿?]/.test(q)||/^(?:quien|que|como|por que|para quien|para que|de quien|a quien|como|cuando|oye|dime|franky) /.test(n))){
    ruta=inferencia63(n,estado,practica.modelo(p))
    if(ruta){voz.retomar(ruta.tema);datos={};cotejo.borrar();numeros.borrar();return ruta.texto}
   }
   if(era!==voz.agente())clase.borrar()
   if(rol){metodo='';datos={};cotejo.borrar();numeros.borrar();return rol}
  }
  // Si se nombra un concepto aprendido, la pregunta le pertenece antes que
  // a un detector genérico de palabras como «comparable» o «aplicable».
  const lista=p.memoria29?.conceptos||[]
  const sigue=datos.consulta&&/^(?:y si|ahora|en cambio|su) \w+ (?:es|vale|de) /.test(n)
  if(sigue||lista.some(c=>new RegExp('^(?:es|seria|cumple|clasifica como|se considera) (?:un |una )?'+c.nombre+' (?:si |cuando |con )?\\w+ (?:es|vale|de) ').test(n))){
   const r=conceptos29(q,datos,p.memoria29,p)
   if(r){metodo='Método · '+r[0]+'. '+(r[2]||r[1]);cotejo.borrar();numeros.borrar();return r[1]}
  }
  datos={};metodo=''
  const medida=numeros.turno(q)
  if(medida){cotejo.borrar();return medida}
  return cotejo.turno(q,lista)
 }
 return {turno,borrar,agente:voz.agente,inferencia:()=>ruta}
}
