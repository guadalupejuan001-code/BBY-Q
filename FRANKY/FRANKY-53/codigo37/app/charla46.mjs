import {hilo47,ayuda47,ensayo47} from './hilo47.mjs'
import {revisor46} from './revisor46.mjs'
import {crearContexto45} from './contexto45.mjs'
import {loto43} from './loto43.mjs'
import {habilitado37} from './investigacion37.mjs'
import {sinRegistro45} from './habla45.mjs'
import {analizar45} from './significado45.mjs'

export const ayuda46=[
 'FRANKY 53 · Revisión automática en la conversación y en el Loto',
 'Describe lo ocurrido. «El vecino cerró la puerta para molestarme». Luego prueba «¿Qué se puede observar?» y «¿Qué estoy suponiendo?».',
 '«Según Eva, Ana entregó el mapa a Luis» · «¿Quién lo afirma?» · «¿Es seguro que Luis recibió el mapa de Ana?»',
 '/revision46 · Cómo clasifiqué la última frase y qué método estoy usando. /revision46 borrar · Descartar evaluación y etiquetas.',
 '/evaluar46 hipotesis · Clasifica la frase inmediatamente anterior. También puedes indicar observacion, separada, fuente o duda. «Era solo una interpretación» también sirve.',
 'Cada grupo usa cuatro etiquetas para elegir un método y cuatro distintas para validarlo. Son ejemplos de cómo entiendes una frase. No confirman su contenido ni dan puntos.',
 'Las etiquetas son temporales. /nuevo reinicia el contexto. /loto cerrar descarta la práctica y la revisión.',
 '/loto rondas ms 2 flow caché · Elección automática para cambios tempranos. Antes de medir puedes elegir /criterio45 estable, /criterio45 tardio o /criterio45 volver.',
 '/ensayo46 · Demostración aislada. /ayuda45 · Comparaciones y relatos. /ayuda44 · Práctica del Loto.',
 'En la terminal · --ayuda46 · --ensayo46 · --revision46'
].join('\n')
export function charla46({alCambiar=()=>{},pulso=null}={}){
 const hilo=hilo47(),revisor=revisor46(pulso),sentido=crearContexto45(),loto=loto43({alCambiar,revisor,pulso})
 function borrar(){revisor.borrar();sentido.borrar();hilo.borrar();if(!pulso?.continuo)pulso?.borrar()}
 function turno(q,p={topics:{}},s={},e=null){
  const reset=/^(?:\/loto cerrar|(?:cierra|cerremos) el loto|\/nuevo|\/pausa|pausa el aprendizaje|\/reiniciar-temas confirmar|\/contexto45 borrar)[.! ]*$/iu.test(q)
  if(reset||p.topics?.paused)borrar()
  const comando=/^\/(?:revision46|evaluar46|ensayo46)(?:\s|$)/i.test(q)
  if(q==='/ayuda47')return ayuda47
  if(q==='/ensayo47')return ensayo47()
  if(q==='/ayuda46')return ayuda46
  if(q==='/revision46 borrar'){hilo.borrar();sentido.borrar();return revisor.consultar(q)}
  const silencio=s.hilo23?.escucha||s.sesion24?.escucha||!habilitado37(p)
  if(silencio||loto.pausado()){
   revisor.cancelar()
   if(comando)return 'La revisión está en pausa.'
  }
  if(comando){
   if(q==='/ensayo46')return ensayo46()
   if(/^\/evaluar46\s/i.test(q)&&/[\u0000-\u001f\u007f-\u009f]/u.test(q))return 'Escribe una sola etiqueta.'
   return revisor.consultar(q)??ayuda46
  }
  const escucha=/\b(?:solo escucha|s[oó]lo escucha|sin consejos|no analices|no me des consejos|d[eé]jame hablar|solo quiero desahogarme)/iu.test(q)
  const permitir=!silencio&&!loto.pausado()&&!escucha
  if(!permitir||/^(?:\/loto (?:abrir|pausa)|abre el loto|abramos el loto|solo quiero que me escuches|solo esc[uú]chame|d[eé]jame terminar)/iu.test(q))hilo.borrar()
  if(permitir&&!q.startsWith('/')&&sinRegistro45(q)){
   revisor.cancelar()
   return 'Respeto tu petición de no guardar esta frase. Dejo las notas como estaban.'
  }
  if(permitir&&!q.startsWith('/')&&(!loto.abierto()||/^(?:era |revisa tu criterio|¿?(?:c[oó]mo revisaste eso|por qu[eé] lo interpretaste))/iu.test(q))){
   if(!loto.abierto()&&!reset){
    const respuesta=hilo.turno(q,p)
    if(respuesta!==null){
     revisor.soltar();alCambiar()
     return s.hilo23?.preguntas===false||s.sesion24?.preguntas===false?respuesta.replace(/ *¿[^?]*\?/gu,'').trim():respuesta
    }
   }
   const revision=revisor.consultar(q)
   if(revision!==null)return revision
  }
  if(!q.startsWith('/')&&!/[¿?]/u.test(q)||/^\/(?:sentido45|corregir45|loto (?:abrir|observacion|rondas|comparar))(?: |$)/iu.test(q))revisor.soltar()
  else revisor.cancelar()
  const practica=loto.turno(q,p,s,e)
  if(practica!==null)return practica
  if(permitir&&!loto.abierto()&&!q.startsWith('/')&&!/^(?:corrijo|rectifico)\b/iu.test(q)){
   const r=revisor.revisar(q,{preguntas:s.hilo23?.preguntas!==false&&s.sesion24?.preguntas!==false})
   if(r){
    if(r.tipo==='fuente'&&analizar45(q)?.fuente){
     const res=sentido.turno('/sentido45 '+q,p,s)
     if(!res?.includes('memoria temporal'))return r.respuesta+'\n'+res
    }
    alCambiar()
    return r.respuesta
   }
  }
  const relato=sentido.turno(q,p,s,loto.abierto())
  if(relato!==null&&(!q.startsWith('/')||/^\/(?:sentido|corregir)45 /.test(q)))alCambiar()
  return relato
 }
 // Solo consulta el objetivo de la sesión. Las hipótesis y sensaciones
 // privadas no se traspasan al motor de decisiones.
 function foco(){
  if(loto.abierto())return {tipo:'Loto',texto:loto.intencion()}
  return {tipo:'Exploración',texto:hilo.objetivo()}
 }
 return {turno,borrar,loto,revisor,foco}
}
export function ensayo46(){
 const c=charla46()
 const preguntas=['El vecino cerró la puerta para molestarme','¿Qué se puede observar?','¿Qué estoy suponiendo?','/revision46',
 'Según Eva, Ana entregó el mapa a Luis','¿Quién lo afirma?','¿Es seguro que Luis recibió el mapa de Ana?']
 return ['FRANKY 53 · Ensayo temporal sin puntos ni cambios de perfil.',...preguntas.map(q=>'X · '+q+'\nFRANKY · '+(c.turno(q)??'Falta información.'))].join('\n\n')
}
