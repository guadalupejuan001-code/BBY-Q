import {contexto71} from './contexto71.mjs'
import {cantidad56} from './numero56.mjs'
import {avanzar71,investigar,compatibles,elegir,evaluar} from './laboratorio71.mjs'
const norm=s=>s.toLowerCase().replace(/[áéíóú]/g,c=>'aeiou'['áéíóú'.indexOf(c)]).replace(/[¡!¿?.,;:"«»]/g,' ').replace(/\s+/g,' ').trim()
const titulo=s=>s[0].toUpperCase()+s.slice(1)
const lado=s=>/recibe|recibio|destinatari|se queda/.test(s)?1:0
const num=t=>{const n=cantidad56(t);return n<=99999?n:null}
export function hilo71(perfil,guardar){
 let h={}
 const leer=k=>perfil.saber71?.find(v=>v.nombre===k)
 function persistir(nombre,dato){
  const anterior=perfil.saber71
  const lista=(anterior||[]).filter(v=>v.nombre!==nombre)
  if(dato)lista.push({nombre,...dato})
  if(lista.length>100)return 'Memoria llena. Usa /olvida71 nombre.'
  perfil.saber71=lista
  try{guardar()}catch(e){perfil.saber71=anterior;throw e}
  return dato?'Guardé '+nombre+'.':'Retiré '+nombre+'.'
 }
 function turno(q,pausa=false){
  if(pausa||/^\/(nuevo|pausa|reiniciar-temas|loto)\b|^(?:no aprendas|solo escucha|no registres|no analices|pausa el aprendizaje)/i.test(q)){h={};return null}
  if(q.length>650)return null
  const t=norm(q)
  let m
  const responder=(r,razon)=>{h.razon=razon;return r}
  if(t==='/ayuda71')return 'Define quién da y quién recibe. Usa /guardar71 nombre, /usar71 nombre, /olvida71 nombre, /memoria71 o /razon71. Prueba /investiga71 42 y después /aplica71 8. Con /campana71 100 guardo el avance de 100 experimentos simulados. /bitacora71 y /retomar71 recuperan los recientes.'
  if((m=t.match(/^\/campana71 ([1-9]\d{0,2}|1000)$/))){
   const previo=perfil.bitacora71
   try{const msg=avanzar71(perfil,+m[1]);guardar();return msg}
   catch(e){perfil.bitacora71=previo;throw e}
  }
  if(t==='/bitacora71')return JSON.stringify(perfil.bitacora71||{})
  if(t==='/retomar71'){
   const x=perfil.bitacora71?.registro.findLast(v=>v.ley)
   if(!x)return 'No hay reglas recientes verificadas.'
   h={modelo:x.ley,evidencia:JSON.stringify(x)}
   return responder('Ronda '+x.numero+' · '+JSON.stringify(x.ley),h.evidencia)
  }
  if(t==='/memoria71')return (perfil.saber71||[]).map(x=>x.nombre).join(', ')||'Sin conceptos guardados.'
  if(t==='/razon71'||(h.razon&&/^(?:por que|como lo sabes|como lo comprobaste)$/.test(t)))return h.razon||'Sin inferencia reciente.'
  if((m=t.match(/^\/(guardar|usar|olvida)71 ([a-zñ][a-zñ0-9_-]{0,30})$/))){
   const [,op,k]=m,v=leer(k)
   if(op==='olvida')return v?persistir(k,null):'Nombre desconocido.'
   if(op==='usar'){
    if(!v)return 'Nombre desconocido.'
    h={roles:v.roles,modelo:v.modelo,razon:v.razon}
    return 'Recuperé '+k+'.'
   }
   if(v)return 'Ese nombre existe. Olvídalo primero.'
   if(!h.modelo&&!h.roles)return 'Sin regla para guardar.'
   return persistir(k,{roles:h.roles,modelo:h.modelo,razon:h.modelo?h.evidencia||h.razon:undefined})
  }
  if((m=t.match(/^\/investiga71 (\d{1,8})$/))){
   const s=+m[1],a=s%11-5,b=Math.floor(s/11)%25-12,c=Math.floor(s/275)%3
   const r=investigar(x=>a*[x,x*x,Math.abs(x)][c]+b)
   h={modelo:r.modelo,evidencia:JSON.stringify(r.traza)}
   return responder(r.estado+' · '+JSON.stringify(r.modelo)+' · '+r.traza.length+' mediciones.',h.evidencia)
  }
  if((m=t.match(/^\/aplica71 (-?\d{1,5})$/)))return h.modelo?'Resultado '+evaluar(h.modelo,+m[1])+'. Predicción bajo la hipótesis guardada, sin garantía fuera de las muestras.':'Falta una regla contrastada.'
  if(t.startsWith('/'))return null
  if(h.par&&/^(?:corrijo|en realidad|perdon) /.test(t))h.par=null
  if((m=t.match(/^para (\w+) (\w+) (\w+)(?: iguales)? (?:uso|necesito|gasto) (\w+) (\w+)(?: de \w+)?(?: en total)?$/))){
   const a=num(m[2]),b=num(m[4])
   if(a>0&&b>0){h.tasa={a,b,origen:m[3],unidad:m[5],destino:m[3]};return b+' '+m[5]+' por '+a+' '+m[3]+'.'}
  }
  if((m=t.match(/^para cada (\w+) uso la misma cantidad(?: de \w+)? que para (?:una|uno) de (?:esas|esos) (\w+)$/))){
   if(h.tasa?.origen!==m[2])return 'Falta la proporción de '+m[2]+'.'
   h.tasa.destino=m[1]+'s';return 'Aplicaré la misma proporción a '+h.tasa.destino+'.'
  }
  if((m=t.match(/^con (\w+) (\w+) cuant[ao]s (\w+) complet[ao]s puedo (\w+)(?: como maximo)?$/))){
   const u=h.tasa,n=num(m[1])
   if(n==null||!u||u.unidad!==m[2]||u.destino!==m[3])return 'Falta la proporción para '+m[3]+'.'
   return responder(Math.floor(n*u.a/u.b)+' '+u.destino+' completas.','Redondeo hacia abajo '+n+' × '+u.a+' / '+u.b+'.')
  }
  if(/^(me imagine que|de verdad|en realidad|perdon lo que me imagine|soñe que|corrijo)/.test(t)&&!q.includes('?')){
   const hechos=[...t.matchAll(/(imagine que|imagine fue que|soñe que|de verdad|en realidad) me regalaron (?:un|una) ([a-zñ]+)/g)]
   if(hechos.length){
    for(const [,marca,obj] of hechos)h[/verdad|realidad/.test(marca)?'real':'supuesto']=obj
    return 'Separé lo imaginado de lo ocurrido.'
   }
  }
  if(/^(?:que me regalaron (?:de verdad|en realidad)|que imagine que me regalaron)$/.test(t)){
   const real=!t.includes('imagine'),obj=h[real?'real':'supuesto']
   return obj?responder((real?'Recibiste ':'Imaginaste recibir ')+obj+'.','Usé únicamente el relato '+(real?'real.':'imaginado.')):'Faltan datos sobre ese regalo.'
  }
  if((m=t.match(/^(?:la regla dice que )?tod[ao] (\w+) (con \w+|\w+) (?:tiene que|debe) (ser|llevar|tener) (\w+)$/))){
   h.regla=[m[1],m[2],m[3]==='ser'?m[4]:'con '+m[4]]
   return 'La condición es '+m[2]+' y la exigencia es '+h.regla[2]+'.'
  }
  if((m=t.match(/^(?:encontre|vi) un[ao]? (\w+) (\w+) (con|sin) (\w+)$/))){
   h.caso=m.slice(1);return 'Anoté el caso de '+m[1]+'.'
  }
  if((h.caso||h.regla)&&/^(?:es[ae]|est[ae]) \w+ contradice la regla( por que)?$/.test(t)){
   if(!h.caso||!h.regla||h.caso[0]!==h.regla[0])return 'Falta la regla o un caso del mismo tipo.'
   const [,a,b]=h.regla,[,color,modo,marca]=h.caso
   function cumple(s){
    if(s.startsWith('con '))return s.slice(4)===marca?modo==='con':null
    if(color===s)return true
    const colores=/^(roja|rojo|azul|verde|negra|negro|blanca|blanco|amarilla|amarillo)$/
    return colores.test(s)&&colores.test(color)?false:null
   }
   const ant=cumple(a),cons=cumple(b)
   if(ant===false)return 'No. La condición '+a+' no se cumple y la regla no impone la inversa.'
   if(cons===true)return 'No. Se cumple la exigencia '+b+'.'
   if(ant===true&&cons===false)return 'Sí. Cumple '+a+' pero no '+b+' bajo la suposición de un único color o marca evaluada.'
   return 'Falta información para decidir.'
  }
  const contexto=contexto71(h,t)
  if(contexto!==null)return contexto
  const definiciones=[...t.matchAll(/\b(?:quien|el que|la que) ((?:lo )?(?:da|entrega|regala|envia|manda|recibe|se queda))(?: (?:un|el) \w+)? (?:es|se llama|sera) (?:la |el )?([a-zñ]+)/g)]
  if(definiciones.length&& !/\b(no|si|quizas|tal vez)\b/.test(t)&&!q.includes('?')){
   const roles=[...h.roles||[]].filter(([k])=>!t.startsWith('corrijo')||!definiciones.some(d=>d[2]===k))
   for(const [,accion,k] of definiciones){
    const i=lado(accion)
    if(!roles.some(([a,b])=>a===k&&b===i))roles.push([k,i])
   }
   if(roles.length>64)return 'Límite de papeles alcanzado.'
   h.roles=roles;h.razon=null
   return 'Entendido. '+roles.map(([k,i])=>k+' = quien '+(i?'recibe':'entrega')).join(', ')+'.'
  }
  const cambio=/^(?:en (?:otro|otra|el siguiente|la siguiente) [a-zñ]+|mas tarde|al dia siguiente|despues|luego) /
  if(cambio.test(t))h.par=null
  const evento=t.replace(cambio,'').replace(/^(?:corrijo|en realidad|de verdad) /,'')
  let par
  if((m=evento.match(/^([a-zñ]+) (?:le )?(?:regalo|dio|entrego|paso|envio|presto) (?:[a-zñ]+ ){1,5}a ([a-zñ]+)$/)))par=[m[1],m[2]]
  if((m=evento.match(/^([a-zñ]+) recibio (?:[a-zñ]+ ){1,5}de (?:parte de )?([a-zñ]+)$/)))par=[m[2],m[1]]
  if(par&&!q.includes('?')&&!/\b(no|si|nadie|quizas|nunca|o|y)\b/.test(t)){
   h.par=par;h.razon=null
   return titulo(par[0])+' entregó y '+titulo(par[1])+' recibió.'
  }
  if((h.par||h.roles)&&(m=t.match(/^(?:entonces |y )?(?:quien (?:es|fue|seria|hace de)|a quien (?:llamamos|le toca ser)) (?:la |el )?([a-zñ]+)(?: en (?:ese|este|el) (?:regalo|caso|intercambio|envio))?$/))){
   const k=m[1],rs=(h.roles||[]).filter(([a])=>a===k)
   if(!rs.length)return responder('Falta definir qué significa '+k+'.','No hay definición de ese papel.')
   if(rs.length>1)return responder('Hay una contradicción. ¿Qué papel corresponde a '+k+'?','El mismo término designa dos papeles.')
   if(!h.par)return responder('Falta saber quién entregó y quién recibió.','Tengo la definición, falta el hecho.')
   const i=rs[0][1],p=titulo(h.par[i])
   return responder(p+' es '+k+'.',k+' designa a quien '+(i?'recibe':'entrega')+' y '+p+' '+(i?'recibió':'entregó')+'.')
  }
  if(/\bmaquina\b.*\bsuma\b.*\bmultiplica\b/.test(t)&&!t.includes(' no ')){
   h={datos:[],simple:true};return 'Compararé suma fija y multiplicación fija. Dame entradas y salidas.'
  }
  if(t==='investiga esta maquina'){h={datos:[]};return 'Probaré reglas lineales, cuadráticas puras con constante y de valor absoluto. Dame pares como 2 → 6.'}
  if(h.datos){
   const pares=[...t.matchAll(/(?:meti (?:el )?|^| )(-?\d{1,5}) (?:y salio (?:el )?|→ |-> )(-?\d{1,6})(?= |$)/g)]
   if(pares.length&&h.datos.length+pares.length>128)return 'Límite de 128 mediciones. Abre otro hilo.'
   if(pares.length&&!q.includes('?')&&!/\b(no|si|quizas)\b/.test(t)){
    for(const [,x,y] of pares){
     if(t.startsWith('corrijo'))h.datos=h.datos.filter(([v])=>v!==+x)
     h.datos.push([+x,+y])
    }
    h.modelo=null;h.razon=null
   }
   const pregunta=t.match(/^(?:y )?(?:si meto |con |para )(?:el )?(-?\d{1,5})(?: que sale| que da)?$/)
   if(pregunta||pares.length){
    const ms=compatibles(h.datos).filter(m=>!h.simple||m.tipo==='lineal'&&(m.a===1||m.b===0))
    const razon=JSON.stringify(h.datos)+' · '+ms.length+' hipótesis compatibles dentro del rango.'
    if(!ms.length)return responder('Ninguna regla del rango encaja. Revisa los datos o amplía la familia.',razon)
    if(ms.length!==1)return responder('Faltan datos. ¿Qué sale con '+elegir(ms,new Set(h.datos.map(p=>p[0])))+'?',razon)
    h.modelo=ms[0];h.evidencia=razon+' '+JSON.stringify(ms[0])
    return responder(pregunta?'Sale '+evaluar(ms[0],+pregunta[1])+'.':'Hipótesis única dentro del rango. '+JSON.stringify(ms[0]),h.evidencia)
   }
  }
  if((m=t.match(/^tengo (.+) para (?:el paseo|el viaje|la ruta|la excursion)$/))){
   const v=m[1].match(/^(?:(\w+) horas?(?: y (media|cuarto|\w+)(?: minutos)?)?|(\w+) minutos)$/)
   if(v){
    const a=v[1]?num(v[1]):0,b=v[3]?num(v[3]):v[2]==='media'?30:v[2]==='cuarto'?15:v[2]?num(v[2]):0
    if(a!=null&&b!=null){h.min=a*60+b;return 'Dispones de '+h.min+' minutos.'}
   }
  }
  if(/^el (?:recorrido|camino|trayecto) del /.test(t)&&!t.includes(' no ')&&!q.includes('?')){
   const opciones=[...t.matchAll(/del ([a-zñ]+) dura (\d{1,5}) minutos/g)]
   if(opciones.length>=2){h.rutas=opciones.map(([,k,n])=>[k,+n]);return 'Anoté '+opciones.length+' duraciones.'}
  }
  if((h.rutas||h.min!=null)&&/mas largo/.test(t)&&/alcance|completo|cabe/.test(t)&&!t.includes(' no ')){
   if(h.min==null||!h.rutas)return 'Falta el tiempo disponible o la duración de las rutas.'
   const r=h.rutas.filter(([,n])=>n<=h.min).sort((a,b)=>b[1]-a[1])
   return responder(r.length?r.filter(x=>x[1]===r[0][1]).map(x=>x[0]).join(' o ')+' · '+r[0][1]+' minutos.':'Ninguno cabe.',JSON.stringify(h.rutas)+' · límite '+h.min+' minutos.')
  }
  h.razon=null
  return null
 }
 return turno
}
