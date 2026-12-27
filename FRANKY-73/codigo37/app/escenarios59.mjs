// Memoria de relatos durante un chat. Las reglas «si …» son alternativas
// independientes. Solo se consulta la rama nombrada o la recién abierta.
import {limpio,norm} from './lengua56.mjs'
import {conjugar56,gerundio56,participio56} from './verbos56.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'

const formas=new Map(),condiciones=new Map()
const acciones=`tener ser estar vivir trabajar estudiar dormir jugar viajar ir volver llegar salir
 comer desayunar cenar almorzar beber tomar preparar cocinar pedir elegir usar llevar vestir
 pintar comprar encontrar ver leer recibir buscar ganar perder adoptar traer escoger montar
 dejar poner guardar mover pasar meter hacer llover nevar soplar caer brillar haber poder
 visitar conseguir cubrir correr abrir cerrar venir tocar mirar cantar aprender bailar escribir
 construir inventar conducir manejar caminar cuidar sembrar cultivar recoger regalar vender`
// Derivar las formas de una misma fuente conserva las irregularidades de 56.
// La tilde permite distinguir «preparo» de «preparó».
for(const lema of acciones.split(/\s+/)){
 const conj=(t,p,m='simple')=>conjugar56(lema,t,p,'singular',m)
 if(!conj('presente',1))continue
 const agregar=(forma,persona,modo)=>{
  const k=norm(forma)
  if(!formas.has(k))formas.set(k,[])
  formas.get(k).push({forma,persona,lema,modo})
  condiciones.set(k,lema)
 }
 for(const p of [1,3]){
  agregar(conj('presente',p),p,'hecho')
  agregar(conj('pasado',p),p,'hecho')
  agregar(conj('pasado',p,'imperfecto'),p,'hecho')
  agregar(conj('futuro',p),p,'posible')
  agregar(conj('futuro',1).slice(0,-1)+'ía',p,'posible')
  agregar(participio56(lema),p,'compuesto')
 }
 const raiz=conjugar56(lema,'pasado',3,'plural').slice(0,-3)
 for(const s of [raiz+'ra',raiz+'se',gerundio56(lema)])condiciones.set(norm(s),lema)
}

const negativo=/\b(?:no|tampoco|nunca|jamas|ni)\b/
const inseguro=/\b(?:quizas?|tal vez|a lo mejor|podria|creo|parece|dicen|puede que|ojala|probablemente)\b/
const temporal=/^(?:(?:ahora mismo|antes de (?:dormirme|acostarme|dormir)|por fin|al final|ahora|ahorita|actualmente|yo mism[oa]|yo|hoy|anoche|ayer|mañana|luego|despues|entonces|tambien|solo|ya|y) )+/
const real=/\b(?:en realidad|en la realidad|de verdad|realmente|en serio|en la vida real|en el mundo real|por ahora|de momento|al despertar(?:me)?|cuando (?:me )?desperte|despiert[oa]|fuera (?:del|de la) (?:juego|cuento|historia|ficcion|sueño|escenario|teatro|obra))\b/
const sueño=/\b(?:en (?:el|mi|ese|aquel) sueño|mientras (?:dormia|soñaba))\b/
const juego=/\b(?:en (?:el|mi|ese|nuestro|este) (?:mismo )?(?:juego|cuento)|en (?:la|nuestra|esa) (?:partida|ficcion)|dentro del juego|jugando)\b/
const supuesto=/\b(?:en (?:ese|el|este) (?:mismo )?(?:caso|supuesto|escenario)|en (?:esa|la|esta) (?:misma )?(?:historia|situacion)(?: imaginaria| que imaginamos)?|en mi imaginacion)\b/
const imaginar=/^(?:imagina(?:te|mos)?|supongamos|supon|finge|haz de cuenta|hagamos de cuenta|vamos a imaginar) que /
const jugar=/^(?:vamos a jugar a|jugamos a|juguemos a|juguemos|finjamos) que /
const soñar=/^(?:soñe|soñaba|he soñado|tuve un sueño en el|soñe con) que /
const terminar=/^(?:ya )?(?:se acabo|termino|acabo|terminamos|dejamos) (?:el|la) (?:juego|cuento|sueño|historia|partida)$/
const articulo=/^(?:tod[oa]s? )?(?:mis?|sus?|el|la|los|las|un|una|unos|unas|es[ea]s?) /
const clave=s=>norm(s).replace(articulo,'')
const frase=/^[\p{L}]+(?: [\p{L}]+){0,8}$/u
const nombre=/^(?:\p{Lu}[\p{L}]+(?: \p{Lu}[\p{L}]+)?|(?:[Mm]i|[Ee]l|[Ll]a) \p{L}+)$/u
const sitio=/^(?:en|al?|sobre|bajo|dentro de|debajo de|junto a|hacia) /
const unico=xs=>new Set(xs).size===1?xs[0]:null
// Sin «de color» hay que distinguir un tono de cualquier otro adjetivo
// que califique el material. Una denominación explícita admite tonos nuevos.
const tono=/^(?:blanc[oa]|negr[oa]|gris|roj[oa]|ros[ao]|rosad[oa]|azul|amarill[oa]|verde|anaranjad[oa]|naranja|violeta|marron|cafe|beige|ocre|celeste|añil|dorado|dorada|platead[oa]|turquesa|carmesi|purpura|indigo|morad[oa]|lila|magenta|cian|granate|coral)(?: clar[ao]| oscur[oa])?$/
const atributo=/^que (?:edad|altura|peso|temperatura|forma|nombre|tamaño|marca|modelo|costo|precio|color|origen|fecha|dia|medida|cantidad|hora|distancia|clase|tipo)$/
// La limpieza conserva tildes y longitud de las palabras al recortar una marca.
function quitar(s,patron){
 const m=norm(s).match(patron)
 return m?(s.slice(0,m.index)+' '+s.slice(m.index+m[0].length)).trim().replace(/ +/g,' '):s
}
function condicion(s){
 const t=norm(s).replace(temporal,'')
 if(!t||inseguro.test(t)||/\b(?:o|si|pero)\b/.test(t))return null
 // Conservar la polaridad. «No está lloviendo» y «llueve» son ramas distintas.
 const xs=t.replace(/\b(?:esta|estaba|ha|habia|hubiera|hubiese|habria) (?=\p{L}+(?:ando|iendo|yendo|ado|ido|cho|to|so)\b)/gu,'').split(' ')
 const i=xs.findIndex(w=>condiciones.has(w))
 if(i>=0)xs[i]=condiciones.get(xs[i])
 return xs.join(' ')
}
function verbo(s,consulta=false){
 const xs=s.split(' ')
 for(let i=0;i<Math.min(xs.length,6);i++){
  const opciones=formas.get(norm(xs[i]))
  if(!opciones)continue
  let antes=xs.slice(0,i).join(' '),resto=xs.slice(i+1).join(' ')
  if(opciones.every(v=>v.lema==='haber'))continue
  const auxiliar=norm(antes).match(/(?:^| )(he|ha|habia|habria)$/)
  if(auxiliar)antes=antes.slice(0,auxiliar.index)
  const pron=norm(antes).match(/(?:^| )(me|se|lo|la|los|las)$/)
  if(pron)antes=antes.slice(0,pron.index)
  if(consulta&&resto){
   if(antes||!nombre.test(resto))continue
   antes=resto
   resto=''
  }
  if(antes&&!nombre.test(antes))continue
  const persona=antes?3:1
  const posibles=opciones.filter(v=>v.persona===persona&&(v.modo==='compuesto')===!!auxiliar)
  const v=posibles.find(v=>v.forma===xs[i].toLowerCase())??(/^[a-zñ]+$/iu.test(xs[i])&&posibles[0])
  if(!v||auxiliar?.[1]==='ha'&&persona===1||auxiliar?.[1]==='he'&&persona===3)continue
  return {lema:v.lema,actor:norm(antes)||'yo',resto,pron:pron?.[1],posible:v.modo==='posible'||auxiliar?.[1]==='habria'}
 }
 return null
}

const nuevo=()=>({datos:[],sitios:new Map(),colores:new Map(),materiales:new Map()})
function compatible(id,pron){
 const o=sustantivo56(id)
 return o&&(o.numero==='plural')===pron.endsWith('s')&&(!o.genero||o.genero===(pron.includes('a')?'f':'m'))
}
function guardarLugar(m,v,hechos){
 const a=norm(v.resto).match(/(?:^| )(en|al?|sobre|bajo|dentro de|debajo de|junto a) (.+)$/)
 if(!a)return
 let id=clave(v.resto.slice(0,a.index))
 if(!id&&/^(?:lo|la|los|las)$/.test(v.pron)){
  const ids=[...new Set([...m.sitios.keys(),...hechos.sitios.keys()])].filter(x=>compatible(x,v.pron))
  id=unico(ids)
 }
 if(!id)return
 const lugar=v.resto.slice(-a[2].length)
 m.sitios.set(id,({a:'en',al:'en el'}[a[1]]||a[1])+' '+lugar)
}
function guardar(m,s,hechos){
 const t=norm(s)
 if(!t||inseguro.test(t)||/\b(?:si|que|o|ni|pero|queria|quiero|pensaba|pense|iba a)\b/.test(t))return
 if(negativo.test(t)){
  // Una negación puede invalidar una atribución, nunca crear otra.
  const v=verbo(quitar(s,/\b(?:no|tampoco|nunca|jamas)\b/))
  if(v)m.datos=m.datos.filter(x=>x.lema!==v.lema||x.actor!==v.actor||clave(x.valor)!==clave(v.resto))
  return
 }
 const lugar=t.match(/^((?:mis?|el|la|las|los) .+?) (?:estan?|estaban?|quedaron|quedo) ((?:en|sobre|bajo|dentro de|debajo de) .+)$/)
 if(lugar&&frase.test(lugar[2])){
  m.sitios.set(clave(lugar[1]),s.slice(-lugar[2].length))
  return
 }
 // Un material se enlaza al objeto solo cuando se confirma su uso.
 const con=t.match(/^con (?:es[ae]|aquell[ao]|dich[ao]) (\p{L}+) /u)
 if(con)s=s.slice(con[0].length)
 else s=quitar(s,/^en (?:el|la|un|una) \p{L}+ (?:solo )?/u)
 const v=verbo(s)
 if(!v||v.posible&&m===hechos||!frase.test(v.resto)||/\b(?:y|luego|despues)\b/.test(norm(v.resto)))return
 if(/^(?:poner|dejar|guardar|meter|pasar|mover|llevar|tener|encontrar)$/.test(v.lema))guardarLugar(m,v,hechos)
 if(/^(?:comprar|traer|conseguir|encontrar|elegir)$/.test(v.lema)){
  const mat=clave(v.resto).match(/^(\p{L}+) (de color )?(\p{L}+(?: clar[oa]| oscur[oa])?)$/u)
  if(mat&&(mat[2]||tono.test(mat[3]))){
   const valor=v.resto.slice(-mat[3].length)
   const xs=m.materiales.get(mat[1])||[]
   m.materiales.set(mat[1],[...xs,valor])
  }
 }
 if(/^(?:pintar|cubrir)$/.test(v.lema)){
  const a=norm(v.resto).match(/ (?:de|del) (color )?(\p{L}+(?: clar[oa]| oscur[oa])?)$/u)
  const valor=con?unico(m.materiales.get(con[1])||[]):a&&(a[1]||tono.test(a[2]))&&v.resto.slice(-a[2].length)
  if(valor)m.colores.set(clave(a&&!con?v.resto.slice(0,a.index):v.resto),valor)
 }
 m.datos.push({lema:v.lema,actor:v.actor,valor:v.resto})
}
function consultar(m,s,esReal){
 if(!m||!s||negativo.test(norm(s))||inseguro.test(norm(s)))return null
 const t=norm(s)
 const color=t.match(/^(?:de )?que color (?:quedo|quedaria|esta|es|seria|tiene) (.+)$/)
 if(color)return m.colores.get(clave(color[1]))
 const lugar=t.match(/^(?:donde|en que (?:lugar|sitio)) (?:esta|estan|estaria|estarian|quedo|quedaron|quedaria|quedarian|encuentro|busco|puedo encontrar) (.+)$/)
 if(lugar&&m.sitios.has(clave(lugar[1])))return m.sitios.get(clave(lugar[1]))
 const xs=s.split(' ')
 for(let i=1;i<=Math.min(xs.length-1,4);i++){
  const foco=norm(xs.slice(0,i).join(' '))
  if(atributo.test(foco)||!/^(?:(?:en|a) )?(?:donde|como|que(?: \p{L}+)?)$/u.test(foco))continue
  const v=verbo(xs.slice(i).join(' '),true)
  if(!v||esReal&&v.posible)continue
  const filas=m.datos.filter(x=>x.lema===v.lema&&x.actor===v.actor)
  const valores=filas.map(({valor})=>{
   const loc=norm(valor).match(/ (?:en|sobre|junto a|dentro de) .+$/)
   if(loc&&/^(?:comer|cenar|desayunar|almorzar|comprar|pedir|tomar|beber|leer|ver|preparar|cocinar|recibir)$/.test(v.lema)){
    valor=/donde|^en que /.test(foco)?valor.slice(loc.index+1):valor.slice(0,loc.index)
   }
   return {valor}
  }).filter(({valor})=>{
   if(/donde|^en que (?:ciudad|lugar|pais|sitio|pueblo|estado|localidad)/.test(foco))return sitio.test(norm(valor))
   if(foco==='como'||foco==='en que')return /^(?:ir|viajar|volver|llegar|salir|trabajar|vivir|estar)$/.test(v.lema)
   return /^que(?: |$)/.test(foco)&&!sitio.test(norm(valor))
  })
  return unico(valores.map(x=>x.valor))
 }
 return null
}

// Un objetivo da el sujeto y la unidad de una enumeración posterior, pero
// su cantidad no entra en la suma. Se exige que el hablante cierre la lista.
function tramo(s,unidad){
 const palabras=s.split(/ (?:antes|despues|durante|en|al|por|a|para|tras) /)[0].split(' ')
 if(palabras.at(-1)===unidad||palabras.at(-1)===norm(sustantivo56(unidad)?.baseSingular))palabras.pop()
 const n=palabras.join(' ')
 return /^otr[oa]$/.test(n)?1:cantidad56(n)
}
function enumerar(plan,s){
 const t=norm(s)
 if(inseguro.test(t)||/\b(?:si|soño|soñe|supuso|imagino|imaginaba|soñaba|imaginemos|soñamos)\b/.test(t))return plan
 if(negativo.test(t)&&!/^no hubo mas\b/.test(t))return plan
 const a=t.match(/^(\p{L}+) (?:queria|esperaba|pensaba|planeaba|aspiraba a|se propuso|intentaba) (\p{L}+[aei]r) (\p{L}+|\d+) (\p{L}+)(?: (?:en|durante|para) (.+))?$/u)
 if(a&&cantidad56(a[3])!==null){
  const forma=conjugar56(a[2],'pasado',a[1]==='yo'?1:3,'singular')
  return forma?{actor:a[1],verbo:norm(forma),unidad:a[4],contexto:a[5],total:null,cerrado:false}:null
 }
 if(!plan||plan.cerrado)return plan
 if(/\b(?:fueron tod[oa]s|no hubo mas|nada mas|eso fue todo)\b/.test(t)){
  if(/\btod[oa]s (?:sus|l[oa]s) /.test(t)&&!t.endsWith(' '+plan.unidad))return null
  return {...plan,cerrado:true}
 }
 const cuerpo=t.replace(/^en (?:la|el|un|una) \p{L}+ /u,'').replace(/^(?:al final|finalmente|despues|luego) /,'')
 const xs=cuerpo.split(' ')
 if(xs[0]===plan.actor)xs.shift()
 if(xs[0]!==plan.verbo)return plan
 const partes=xs.slice(1).join(' ').split(/ y (?:luego |despues )?/)
 const cifras=partes.map(x=>tramo(x,plan.unidad))
 if(cifras.some(n=>n===null))return null
 const total=cifras.reduce((n,m)=>n+m,plan.total??0)
 return Number.isSafeInteger(total)?{...plan,total}:null
}

// Los nombres se extraen de cada relato. Un papel teatral y el oficio
// cotidiano se consultan por separado, incluso si comparten sujeto tácito.
function papel(actores,s,ultimo){
 const t=norm(s)
 if(inseguro.test(t)||negativo.test(t)||/\b(?:si|soñe|soño|soñaba)\b/.test(t))return ultimo
 const a=s.match(/(?:^| )(\p{Lu}[\p{L}-]+) (?:hizo el papel de|hace el papel de|interpretó a|representó a|actuó de|hace de|hacía de) (?:un |una |el |la )?(\p{L}+)$/u)
 if(a){
  const k=norm(a[1])
  actores.set(k,{...actores.get(k),papel:a[2]})
  return k
 }
 const o=quitar(s,real).match(/^(?:(\p{Lu}[\p{L}-]+) )?(?:trabaja (?:como|de)|se dedica a ser|ejerce (?:de|como)) (?:un |una )?(\p{L}+)$/iu)
 if(o&&(o[1]||ultimo)&&!juego.test(t)&&!sueño.test(t)){
  const k=norm(o[1]||ultimo)
  actores.set(k,{...actores.get(k),oficio:o[2]})
  return k
 }
 return ''
}
function oficio(actores,pregunta,contexto){
 const t=norm(pregunta)
 const tipo=/\b(?:oficio|profesion|se dedica|trabaja)\b/.test(t)?'oficio':/\b(?:personaje|papel|interpreto)\b/.test(t)?'papel':null
 if(!tipo||!actores.size)return null
 const tema=(contexto+' '+pregunta).trim()
 const nombres=norm(tema).split(' ').filter(x=>actores.has(x))
 const k=unico(nombres)
 const datos=actores.get(k)
 if(!datos?.papel||tipo==='oficio'&&(sueño.test(t)||juego.test(t)))return null
 return datos[tipo]
}

export function crearEscenarios59(){
 let hechos,ramas,activo,ultimo,previa,n,actores,interprete,plan
 function borrar(){
  hechos=nuevo()
  ramas=new Map()
  activo='real'
  ultimo=previa=''
  actores=new Map()
  interprete=''
  plan=null
  n=0
 }
 borrar()
 function mundo(k){return k==='real'?hechos:ramas.get(k)}
 function abrir(k,reiniciar=false){
  if(!k)return
  if(k!=='real'){
   if(reiniciar||!ramas.has(k))ramas.set(k,nuevo())
   ultimo=k
  }
  activo=k
 }
 function marco(s){
  s=quitar(limpio(s),temporal)
  const marcas=[[real,'real'],[sueño,'sueño'],[juego,'juego'],[supuesto,ultimo]]
   .filter(([r])=>r.test(norm(s)))
  if(marcas.length>1)return null
  const [r,k]=marcas[0]||[]
  return {s:quitar(r?quitar(s,r):s,temporal),k}
 }
 function relatar(raw){
  const frase=limpio(raw)
  if(activo==='real'||real.test(norm(frase))){
   interprete=papel(actores,frase,interprete)
   plan=enumerar(plan,frase)
  }
  if(activo==='sueño'&&/^(?:en|por) la mañana /u.test(norm(frase))){
   activo='real'
   raw=quitar(frase,/^(?:en|por) la mañana /)
  }
  const regla=raw.match(/^(?:(.+?),\s*)?si\s+([^,]+),\s*(.+)$/iu)
  if(regla){
   const c=condicion(regla[2])
   const marcoPrevio=marco(regla[1]||'')
   // No aplanar una condición formulada dentro de otra ficción.
   if(!c||!marcoPrevio||((marcoPrevio.k??activo)!=='real'))return
   const k='si '+c
   if(!ramas.has(k))ramas.set(k,nuevo())
   guardar(ramas.get(k),quitar(limpio(regla[3]),temporal),hechos)
   return
  }
  const f=marco(raw)
  if(!f)return
  let {s,k}=f
  const t=norm(s)
  if(terminar.test(t)){activo='real';return}
  if(soñar.test(t)||jugar.test(t)){
   abrir(soñar.test(t)?'sueño':'juego',true)
   s=quitar(s,soñar.test(t)?soñar:jugar)
  }else if(imaginar.test(t)){
   s=quitar(s,imaginar)
   const c=condicion(s)
   if(c&&ramas.has('si '+c)){abrir('si '+c);return}
   abrir('supuesto',true)
  }else if(k!==undefined){
   if(!k)return
   abrir(k)
  }
  for(const parte of s.split(/ y (?:luego |despu[eé]s )?(?=(?:yo mism[oa] )?(?:las?|los?) )/iu)){
   guardar(mundo(activo),quitar(parte,temporal),hechos)
  }
 }
 function preguntar(raw,contexto){
  const [preg,formato='']=raw.split('?')
  raw=preg
  const rol=oficio(actores,preg,contexto)
  if(rol)return rol[0].toUpperCase()+rol.slice(1)+'.'
  const cuenta=norm(quitar(limpio(preg),real)).match(/^cuant[oa]s (\p{L}+) (\p{L}+)(?: (\p{L}+))?(?: (?:en|durante|para) (.+))?$/u)
  if(cuenta&&plan?.cerrado&&plan.total!==null&&cuenta[1]===plan.unidad&&cuenta[2]===plan.verbo&&
   (cuenta[3]||'yo')===plan.actor&&(!cuenta[4]||cuenta[4]===plan.contexto))return String(plan.total)
  const enfasis=/^¿?qu[eé] (?:fue lo que |es lo que )?s[ií] /iu
  const logrado=enfasis.test(raw)
  if(logrado)raw=raw.replace(enfasis,'Qué ')
  if(raw.includes('¿')&&/^si (?:voy a|tengo que|quiero|necesito) (?:salir|irme|buscar|usar)(?: \p{L}+)?$/u.test(norm(raw.split('¿')[0])))raw=raw.split('¿').at(-1)
  const antes=raw.match(/^(.+?)\s*¿(.+)$/)
  if(antes&&imaginar.test(norm(antes[1]).replace(temporal,''))){
   relatar(antes[1])
   raw=antes[2]
  }
  const f=marco(raw)
  if(!f)return null
  let {s,k}=f
  if(logrado)k='real'
  const inicial=raw.match(/^(?:y )?si (.+?)(?:,\s*|\s+¿)(.+)$/iu)
  const final=norm(s).match(/ si (.+)$/)
  if(inicial||final){
   if(k!==undefined)return null
   k='si '+condicion(inicial?inicial[1]:final[1])
   s=inicial?limpio(inicial[2]):s.slice(0,final.index)
  }
  if(!s||norm(s)==='y')s=previa
  if(!s)return null
  previa=s
  const m=mundo(k??activo)
  if(!ramas.size&&!/^(?:de )?que color /.test(norm(s)))return null
  let r=consultar(m,s,m===hechos)
  if(r&&/\b(?:nombre del objeto|una palabra|solo el objeto)\b/.test(norm(formato))){
   r=quitar(r,articulo)
   if(!/ de /iu.test(r))r=r.split(' ')[0]
  }
  return r?r[0].toUpperCase()+r.slice(1)+'.':null
 }
 function turno(q){
  if(typeof q!=='string'||!q.trim()||q.length>700||/[\r\n/\\<>\x00-\x1f]/.test(q))return null
  if(++n>96)borrar()
  const partes=q.normalize('NFC').trim().split(/[.!;]+|,?\s+(?:pero|aunque)\s+/iu).map(s=>s.trim()).filter(Boolean)
  if(partes.length>10)return null
  let respuesta=null
  for(const [i,s] of partes.entries()){
   if(/[¿?]/.test(s)||/^(?:(?:en|de|a) )?(?:qu[eé]|d[oó]nde|c[oó]mo) /iu.test(s))respuesta=preguntar(s,partes[i-1]||'')
   else relatar(s)
  }
  return respuesta
 }
 return {turno,borrar}
}
