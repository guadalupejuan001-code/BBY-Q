// Una vista por personaje. Solo vive en la copia temporal que mantiene escena53.
// Ninguna lectura de una creencia puede completar sus huecos con la escena real.
const n=s=>s.toLowerCase().replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)]).trim()
const esNombre=s=>/^[\p{L}][\p{L}-]{0,36}$/u.test(s)&&
 !/^(?:no|si|el|ella|ellos|ellas|se|alguien|nadie|todos|quien|donde|que|lo|la|solo|sin|me|eso|algo|quizas|tal|nunca|otro|tu|yo|mi|le|las|los|una|un|su|ya|siempre|cuando|mientras|franky)$/u.test(n(s))
const titulo=s=>s[0].toUpperCase()+s.slice(1)
const clave=s=>n(s).replace(/^(?:el|la|los|las|un|una|unos|unas|mi|mis|tu|tus|su|sus|ese|esa|este|esta) /,'')
const respuesta=(texto,evento=null)=>({texto,evento})
const falta=texto=>respuesta(texto,'faltan')
const duda=texto=>respuesta(texto,'duda')
const sinPista=()=>falta('Me falta un dato. ¿Qué vio esa persona o qué le contaron sobre el objeto?')
const ambigua=()=>duda('Hay varias posibilidades. ¿De qué objeto hablas exactamente?')
const vista=p=>p.vista55??={reloj:0,personas:new Map(),referencias:new Map(),ultimo:''}
const nombreLugar=d=>d.tipo==='persona'?'con '+d.valor:d.valor
const exp=(texto,re)=>{
 // Se comparan formas sin tilde y se conserva la ortografía del relato.
 const m=re.exec(n(texto))
 return m?.indices.map(i=>i?texto.slice(...i):'')
}
function persona(v,actor){
 const k=n(actor)
 if(!esNombre(actor))return null
 if(!v.personas.has(k)){
  if(v.personas.size>=32)return null
  v.personas.set(k,{nombre:titulo(actor),notas:new Map(),presencia:'',omisiones:new Map(),dudas:new Map()})
 }
 return v.personas.get(k)
}
function anotar(v,actor,o,d,fuente,origen='',id=null){
 const a=persona(v,actor)
 if(!a||!o||!d)return false
 const notas=a.notas.get(o.k)||[]
 if(id==null||id>=a.dudas.get(o.k))a.dudas.delete(o.k)
 if(!notas.length&&a.notas.size>=32)return false
 const ultimo=notas.at(-1)
 if(ultimo&&id!=null&&ultimo.id===id&&ultimo.fuente===fuente)return true
 notas.push({id,fuente,origen,tipo:d.tipo,valor:d.valor,instante:id??++v.reloj})
 notas.sort((x,y)=>x.instante-y.instante)
 if(notas.length>16)notas.shift()
 a.notas.set(o.k,notas)
 return true
}
function retirar(a,k,id){
 const xs=a.notas.get(k)?.filter(b=>b.id!==id)
 if(xs?.length)a.notas.set(k,xs)
 else a.notas.delete(k)
 if(a.omisiones.get(k)===id)a.omisiones.delete(k)
}
// Único punto de entrada de hechos aceptados por el intérprete del relato.
// Un testimonio verbal posterior se conserva incluso si se corrige el hecho.
export function hecho55(p,o,actor,corrige=false){
 const v=vista(p),d=o.h.at(-1)
 if(!d)return
 const anterior=o.paso55
 const testigos=[]
 if(corrige&&anterior!=null){
  for(const a of v.personas.values()){
   if(a.notas.get(o.k)?.some(b=>b.id===anterior&&b.fuente==='vista'))testigos.push(a.nombre)
   retirar(a,o.k,anterior)
  }
  if(!actor)actor=o.autor55
 }
 const id=corrige&&anterior!=null?anterior:++v.reloj
 // La posición inicial es el punto de partida. Un enunciado repetido
 // conserva el número de traslado. Cada objeto tiene su propia cronología.
 const cronica=o.cronica55??=[]
 if(corrige&&cronica.length)cronica.pop()
 const previo=cronica.at(-1)
 const numero=previo?previo.numero+Number(n(nombreLugar(previo))!==n(nombreLugar(d))):0
 cronica.push({numero,id,valor:d.valor,tipo:d.tipo})
 if(cronica.length>16)cronica.shift()
 v.ultimo=o.k
 v.referencias.delete(o.k)
 o.paso55=id
 o.autor55=actor
 if(actor)anotar(v,actor,o,d,'accion','',id)
 if(d.tipo==='persona')anotar(v,d.valor,o,d,'recibido','',id)
 for(const a of v.personas.values()){
  if(n(a.nombre)===n(actor||'')||d.tipo==='persona'&&n(a.nombre)===n(d.valor))continue
  if(a.presencia==='observa'||testigos.includes(a.nombre))anotar(v,a.nombre,o,d,'vista','',id)
  else if(a.presencia==='fuera')a.omisiones.set(o.k,id)
 }
}
function objeto(p,ref,crear=false){
 const v=vista(p)
 const lista=[...p.objetos,...v.referencias.values()]
 const k=clave(ref)
 if(!k||/^(?:la|lo|las|los|eso|el|ella|ellos|ellas|objeto|cosa)$/.test(k)){
  const matches=lista.filter(o=>!ref||!/^l[ao]s?$/.test(n(ref))||
    ((!o.gen||o.gen===(n(ref).includes('a')?'f':'m'))&&!!o.plural===n(ref).endsWith('s')))
  if(matches.length===1)return matches[0]
  if(matches.length>1&&(!p.plural&&p.foco&&!crear))return matches.find(o=>o.k===p.foco)??false
  return matches.length?false:null
 }
 const exacto=lista.find(o=>o.k===k)
 if(exacto)return exacto
 const xs=lista.filter(o=>k.split(' ').every(x=>o.k.split(' ').includes(x)))
 if(xs.length>1)return false
 if(xs.length)return xs[0]
 if(!crear||ref.length>80||!(/^(?:el|la|los|las|un|una|unos|unas|mi|mis|su|sus) [\p{L} -]+$/iu.test(ref))||v.referencias.size>=16)return null
 const o={k,nombre:ref,plural:/^(?:las|los|unas|unos|mis|sus) /i.test(ref),gen:/^(?:la|las|una|unas) /i.test(ref)?'f':'m'}
 v.referencias.set(k,o)
 return o
}
function lugarMental(a,b){
 const sitios=[],vistos=new Set()
 while(b&&b.tipo!=='perdido'&&sitios.length<16){
  sitios.push(nombreLugar(b))
  if(b.tipo==='persona')break
  const k=clave(b.valor.replace(/^(?:en|dentro de|sobre|debajo de|bajo) /i,''))
  if(vistos.has(k))return ''
  vistos.add(k)
  b=a.notas.get(k)?.at(-1)
 }
 return sitios.join(', ')
}
function interpretar(p,actor,ref,tipo,antes=false){
 if(!esNombre(actor))return null
 const v=vista(p),o=objeto(p,ref)
 if(o===false)return ambigua()
 const a=v.personas.get(n(actor))
 const notas=o&&a?.notas.get(o.k)
 const b=antes&&o?.paso55?notas?.findLast(x=>x.instante<o.paso55):notas?.at(antes?-2:-1)
 if(!antes&&o&&a?.dudas.has(o.k)){
  return falta('Me falta un dato para distinguir las dos posibilidades. ¿'+a.nombre+' vio el cambio o recibió un aviso?')
 }
 if(!b||b.tipo==='perdido')return sinPista()
 const d=lugarMental(a,b)
 if(!d)return sinPista()
 const nombre=a.nombre
 const verbo=o.plural?(antes?'estaban':'están'):(antes?'estaba':'está')
 const causa=({accion:'por lo que hizo',vista:'por lo que vio',recibido:'por la entrega',
  dicho:'por el aviso de '+b.origen,informe:'por el aviso que recibió',opinion:'por lo que expresó',
  dato:'por lo que sabía'})[b.fuente]
 const omitido=a.omisiones.get(o.k)===o.paso55&&o.paso55!=null&&o.paso55>b.instante
 if(tipo==='busqueda')return respuesta(nombre+' probablemente buscará '+o.nombre+' primero '+d+'. '+(omitido?'Es el último lugar que conocía antes del cambio.':'Lo infiero '+causa+'.'))
 if(tipo==='sabe'){
  const real=o.h?.at(-1)
  if(!real||real.tipo==='perdido')return falta('Conozco su versión, pero me falta la ubicación real para contrastarla.')
  if(n(nombreLugar(real))!==n(nombreLugar(b)))return respuesta('La última información de '+nombre+' difiere de la ubicación actual. No consta que se haya enterado del cambio.')
  if(['opinion','dicho','informe'].includes(b.fuente))return respuesta('La versión de '+nombre+' coincide con el relato. No consta que la haya comprobado.')
  return respuesta('Sí, según el relato, '+nombre+' tiene información directa sobre la ubicación actual.')
 }

 const aviso=b.fuente==='dicho'||b.fuente==='informe'
 let texto=(antes?'Antes, ':'')+nombre+(antes?' creía':' cree')+' que '+o.nombre+' '+verbo+' '+d+', '+causa+'.'
 if(omitido)texto+=' Su información es anterior al cambio.'
 else if(aviso)texto+=' Es su última versión conocida.'
 else if(!antes&&o.paso55>b.instante&&a.omisiones.get(o.k)!==o.paso55)
  texto+=' Es su última referencia. Falta confirmar si conoció el cambio.'
 return respuesta(texto)
}
export function pregunta55(p,texto){
 const t=texto.replace(/^(?:(?:y|entonces|ahora|dime|oye|al volver|al regresar)[, ]+)+/iu,'').replace(/,/g,'')
 if(!p.vista55?.personas.size&&!p.objetos.length&&!/\b(?:cree|creia|piensa|buscara|buscaria|supone)\b/.test(n(t)))return null
 let m
 // Evitar que una creencia anidada se resuelva como si fuera de primer orden.
 if(/\b(?:cree|piensa|opina|supone|sabe)\b.*\b(?:cree|piensa|opina|supone|sabe)\b/u.test(n(t)))
  return falta('Me faltan datos para atribuir lo que una persona piensa sobre la creencia de otra.')
 const antes=/\b(?:antes|anteriormente)\b/.test(n(t))
 const s=t.replace(/^(?:d[oó]nde (?:crees|piensas) que (?:la |lo |las |los )?)(?=buscar)/iu,'Dónde ').replace(/\b(?:ahora(?: mismo)?|todav[ií]a|actualmente|realmente|antes|anteriormente|al final|cuando vuelva|cuando regrese|cuando entre|cuando despierte|al regresar a casa|al volver|al regresar|al entrar|al despertar)\b/giu,' ').replace(/ +/g,' ').trim()
 if((m=exp(s,/^(?:en que lugar|donde|en que sitio|en que parte) (?:cree|creia|piensa|pensaba|supone|imagina|diria|recuerda|espera) (\p{L}[\p{L}-]*) que (?:esta[n]?|estaba[n]?|quedo|quedaron|se encuentra[n]?|sigue[n]?|estaria[n]?|se quedo|se quedaran|puede estar|se guarda[n]?|se esconde[n]?)(?: (.+))?$/du)))
  return interpretar(p,m[1],m[2],'creencia',antes)
 if((m=exp(s,/^(?:en que lugar|donde|en que sitio) (?:piensa|cree|supone) (\p{L}+) que (.+?) (?:esta[n]?|estaba[n]?|se encuentra[n]?)$/du)))
  return interpretar(p,m[1],m[2],'creencia',antes)
 if((m=exp(s,/^(?:segun|para) (\p{L}[\p{L}-]*) (?:en que lugar|donde) (?:esta[n]?|estaba[n]?|quedo|se encuentra[n]?)(?: (.+))?$/du))||
    (m=exp(s,/^donde (?:segun|para) (\p{L}[\p{L}-]*) (?:esta[n]?|estaba[n]?|quedo|se encuentra[n]?)(?: (.+))?$/du)))
  return interpretar(p,m[1],m[2],'creencia',antes)
 if((m=exp(s,/^donde (?:esta[n]?|estaba[n]?|quedo|se encuentra[n]?) (.+?) (?:segun|para) (\p{L}[\p{L}-]*)$/du)))
  return interpretar(p,m[2],m[1],'creencia',antes)
 const b=s.replace(/\b(?:primero|primera vez|en primer lugar|inicialmente|probablemente|al principio|al inicio|de entrada)\b/giu,' ').replace(/ +/g,' ').trim()
 if((m=exp(b,/^(?:donde|en que lugar|en que sitio|por donde) (?:empezara|comenzara|empezaria|comenzaria|ira|iria|va) (\p{L}[\p{L}-]*) a (?:buscar|mirar|buscarlo|buscarla)(?: (.+))?$/du)))
  return interpretar(p,m[1],m[2],'busqueda')
 if((m=exp(b,/^(?:a donde|donde|en que lugar) (?:buscara|buscaria|busca|ira a buscar) ((?:el|la|las|los) .+?) (\p{L}[\p{L}-]*)$/du))&&vista(p).personas.has(n(m[2])))
  return interpretar(p,m[2],m[1],'busqueda')
 if((m=exp(b,/^(?:a donde|donde|en que lugar|en que sitio|por donde) (?:la |lo |las |los )?(?:buscara|buscaria|busco|busca|ira a buscar|iria a buscar|va a buscar|empezara a buscar|intentara buscar|espera encontrar|buscaria al volver|empezaria a buscar) (\p{L}[\p{L}-]*)(?: (.+))?$/du)))
  return interpretar(p,m[1],m[2]||n(b).match(/\b(l[ao]s?) (?:busca|ira|iria|va|empez)/)?.[1]||'','busqueda')
 if((m=exp(b,/^(?:donde|en que lugar) (\p{L}+) (?:la |lo |las |los )?(?:buscara|buscaria|busca|ira a buscar|va a buscar)(?: (.+))?$/du)))
  return interpretar(p,m[1],m[2],'busqueda')
 if((m=exp(s,/^(?:sabe (\p{L}+)|(\p{L}+) sabe) donde (?:esta[n]?|se encuentra[n]?)(?: (.+))?$/du)))
  return interpretar(p,m[1]||m[2],m[3],'sabe')
 if((m=exp(s,/^quien (?:vio|presencio|observo) (?:el cambio|el traslado|el movimiento|lo que paso)$/du))){
  const v=vista(p),o=p.objetos.find(x=>x.k===v.ultimo)
  const nombres=o?[...v.personas.values()].filter(a=>a.notas.get(o.k)?.some(b=>b.id===o.paso55&&b.fuente==='vista')).map(a=>a.nombre):[]
  return nombres.length?respuesta('Como testigos figuran '+nombres.join(' y ')+'.'):falta('Me falta saber quién vio el cambio.')
 }
 return null
}
const ordinales=['inicial','primer','segundo','tercer','cuarto','quinto','sexto','septimo','octavo','noveno','decimo']
function testigo(p,actor,vio,ref='',ordinal=''){
 const v=vista(p),o=ref?objeto(p,ref):p.objetos.find(x=>x.k===v.ultimo)
 if(o===false)return ambigua()
 if(!o?.paso55)return falta('Me falta el traslado al que te refieres.')
 const a=persona(v,actor)
 if(!a)return sinPista()
 const numero=ordinales.indexOf(n(ordinal))
 const paso=numero<0?o.cronica55.at(-1):o.cronica55.findLast(x=>x.numero===numero)
 if(!paso)return falta('Me falta ese traslado en la historia de este objeto.')
 const de=o.nombre.startsWith('el ')?'del '+o.nombre.slice(3):'de '+o.nombre
 if(a.dudas.get(o.k)===paso.id)a.dudas.delete(o.k)
 if(vio){
  if(!anotar(v,actor,o,paso,'vista','',paso.id))return sinPista()
  if(a.omisiones.get(o.k)===paso.id)a.omisiones.delete(o.k)
  return respuesta(a.nombre+' vio el cambio de ubicación '+de+'.')
 }
 // Revocar únicamente una observación de ese acto. Un aviso sigue siendo válido.
 if(a.notas.has(o.k))a.notas.set(o.k,a.notas.get(o.k).filter(b=>b.id!==paso.id||b.fuente!=='vista'))
 if((a.omisiones.get(o.k)||0)<paso.id)a.omisiones.set(o.k,paso.id)
 return respuesta(a.nombre+' no vio el cambio de ubicación '+de+'.')
}
function mensaje(p,actor,contenido,fuente,emisor=''){
 if(!esNombre(actor)||emisor&&!esNombre(emisor))return null
 const v=vista(p)
 let t=contenido.replace(/^que /i,'').replace(/^ahora /i,'')
 if(/\b(?:no|nadie|nunca|tal vez|quiza[s]?|si|posiblemente|desconoce|ignora|cree que|no sabe|pero)\b/.test(n(t)))return sinPista()
 let m,ref='',valor,tipo='lugar'
 if((m=exp(t,/^(.+?) (?:ahora )?(?:esta[n]?|estaba[n]?|quedo|quedaron|se encuentra[n]?|sigue[n]?|esta[n]? guardad[oa]s?) (?:ahora )?((?:en|sobre|dentro de|dentro del|debajo de|bajo|junto a|junto al|al lado de|detras de|con) .+)$/du))){
  ref=m[1];valor=m[2]
 }else if((m=exp(t,/^(?:\p{L}+ |yo )?(?:l[ao]s? )?(?:(?:habia |ha )?(?:dejo|guardo|movio|puso|cambio|llevo|metio|dejado|guardado|colocado|metido|llevado|trasladado|pasado|puesto|movido)|esta[n]?|estaba[n]?|quedo)(?: (.+?))? ((?:en|sobre|al|a|dentro de|bajo|con) .+)$/du))){
  ref=m[1]||'';valor=m[2].replace(/^al /i,'en el ').replace(/^a /i,'en ')
 }else if((m=exp(t,/^(\p{L}+) (?:tiene|tenia) (.+)$/du))){
  ref=m[2];valor=m[1];tipo='persona'
 }else if(/^(?:el cambio|lo que paso|del cambio|del traslado|la nueva ubicacion|donde esta(?:n)? .+|donde estaba(?:n)? .+|la verdad)$/.test(n(t))){
  const o=/^donde /.test(n(t))?objeto(p,t.split(' ').slice(2).join(' ')):p.objetos.find(x=>x.k===v.ultimo)
  if(o===false)return ambigua()
  const d=o?.h?.at(-1)
  if(!d||d.tipo==='perdido')return sinPista()
  ref=o.nombre;valor=d.valor;tipo=d.tipo
 }else return null
 if(/^con /i.test(valor)){tipo='persona';valor=valor.slice(4)}
 if(valor.length>100||!/^[-\p{L} ]+$/u.test(valor)||/\b(?:porque|despues|y|mientras|aunque|antes de)\b/.test(n(valor)))return sinPista()
 const o=objeto(p,ref,true)
 if(o===false)return ambigua()
 if(!o||!anotar(v,actor,o,{tipo,valor},fuente,emisor))return sinPista()
 const dato=nombreLugar({tipo,valor})
 return respuesta(titulo(actor)+(fuente==='opinion'?' cree que ':fuente==='vista'?' vio que ':fuente==='dato'?' sabía que ':' recibió la versión de que ')+o.nombre+(o.plural?' están ':' está ')+dato+'.')
}
// La incertidumbre expresada por el narrador es distinta de una ausencia.
const percibirActo=/^(\p{L}[\p{L}-]*) (no |nunca |tampoco )?(?:vio|ve|presencio|observo|observa|pudo ver) a (\p{L}[\p{L}-]*) (guardar|poner|meter|llevar|pasar|mover|cambiar|trasladar|colocar|esconder|dejar|sacar) (.+?)(?: ((?:a la|a los|a las|al|en|sobre|dentro de|bajo) .+))?$/du
const prefijoDuda=/^(?:no (?:se|sabemos|se sabe|esta claro|consta|recuerdo|se dijo)|desconozco|ignoramos|se desconoce|es incierto) si (.+)$/du
const incierto=/^(?:no (?:se|sabemos|se sabe|esta claro|consta|recuerdo|se dijo)|desconozco|ignoramos|se desconoce|es incierto) si (\p{L}[\p{L}-]*) (?:lo |la |los |las )?(?:vio|observo|presencio|se entero de|se entero del|supo de|conocio|noto)(?: (?:el |ese |este )?(?:ultimo )?(?:cambio|traslado|movimiento|entrega|lo que paso)(?: de (.+))?)?$/du
function dudaNarrada(t){
 const simple=exp(t,incierto)
 if(simple)return simple
 const parte=exp(t,prefijoDuda),accion=parte&&exp(parte[1],percibirActo)
 if(accion)return [t,accion[1],accion[5]]
 return null
}
export function esDuda55(texto){return !!dudaNarrada(texto.replace(/[.!, ]+$/g,''))}
export function narrar55(p,texto,afirmar){
 const t=texto.replace(/^(?:(?:luego|ahora|al volver|al regresar|despu[eé]s|m[aá]s tarde|entonces|mientras tanto|finalmente|pero|sin embargo|al final|y|en realidad|corrijo|rectifico)[, ]+)+/iu,'')
 let m
 // Un envío aún pendiente de lectura no es evidencia de que el
 // destinatario ya conozca su contenido.
 if((m=exp(t,/^(\p{L}+) (?:le )?(?:manda|mando|envia|envio|escribe|escribio) (?:un|el) (?:mensaje|aviso) a (\p{L}+) (?:diciendo |indicando |avisando )?que (.+)$/du))){
  if(!esNombre(m[1])||!esNombre(m[2])||m[3].length>220)return null
  const a=persona(vista(p),m[2])
  if(!a)return sinPista()
  a.pendiente={de:m[1],texto:m[3]}
  return respuesta('El mensaje para '+m[2]+' está pendiente de lectura.')
 }
 if((m=exp(t,/^(\p{L}+) (no |aun no |todavia no )?(?:lee|leyo|ha leido|abre|abrio) (?:el|ese|su) (?:mensaje|aviso)(?: de (\p{L}+))?$/du))){
  const a=p.vista55?.personas.get(n(m[1])),aviso=a?.pendiente
  if(!aviso||m[3]&&n(aviso.de)!==n(m[3]))return null
  if(m[2])return respuesta('El mensaje sigue pendiente de lectura.')
  const r=mensaje(p,m[1],aviso.texto,'dicho',aviso.de)
  if(!r)return sinPista()
  delete a.pendiente
  return r
 }
 if((m=dudaNarrada(t))){
  const v=vista(p),o=m[2]?objeto(p,m[2]):p.objetos.find(x=>x.k===v.ultimo)
  if(o===false)return ambigua()
  const a=persona(v,m[1])
  if(!o?.paso55||!a)return sinPista()
  a.dudas.set(o.k,o.paso55)
  return respuesta('Queda abierta la posibilidad de que '+a.nombre+' haya visto el cambio.')
 }
 if((m=exp(t,percibirActo))){
  const [,observador,negado,autor,,ref,destino]=m
  const o=objeto(p,ref)
  if(o===false)return ambigua()
  const lugar=destino.replace(/^al /i,'en el ').replace(/^a /i,'en ')
  const coincide=o?.paso55&&n(o.autor55||'')===n(autor)&&(!lugar||n(o.h.at(-1).valor)===n(lugar))
  if(!coincide){
   if(!lugar||negado)return sinPista()
   const r=afirmar(p,autor+' puso '+ref+' '+lugar)
   if(r?.evento!=='verificada')return r
  }
  return testigo(p,observador,!negado,ref)
 }
 if((m=exp(t,/^(\p{L}+) (no |nunca |tampoco )le (?:dice|dijo|conto|cuenta|aviso|avisa|informo|comunico) a (\p{L}+) (?:que |donde |del |de la ).+$/du))&&p.objetos.length)
  return respuesta(m[3]+' no recibió ese aviso de '+m[1]+'.')
 if((m=exp(t,/^(\p{L}+) (no )?(?:(?:le |se lo |lo )?(?:creyo|cree|acepto|acepta))(?: a (\p{L}+)| el aviso| el mensaje)?$/du))){
  const a=p.vista55?.personas.get(n(m[1]))
  if(!a)return null
  const ultima=[...a.notas.values()].map(xs=>xs.at(-1)).filter(b=>b&&['dicho','informe'].includes(b.fuente)&&(!m[3]||n(b.origen)===n(m[3]))).sort((a,b)=>b.instante-a.instante)[0]
  if(!ultima)return null
  if(m[2]){
   for(const xs of a.notas.values())if(xs.at(-1)===ultima)xs.pop()
   return respuesta(a.nombre+' descartó el aviso. Vuelvo a su referencia anterior, si la hay.')
  }
  return respuesta(a.nombre+' acepta el aviso como su versión actual.')
 }
 if((m=exp(t,/^(\p{L}[\p{L}-]*) (no |nunca |tampoco |tambien )?(?:vio|presencio|observo|noto|ve) (?:el|este|ese) (primer|segundo|tercer|cuarto|quinto|sexto|septimo|octavo|noveno|decimo|ultimo|reciente) (?:cambio|movimiento|traslado)(?: de (.+))?$/du)))
  return testigo(p,m[1],!m[2]||n(m[2])==='tambien',m[4],m[3])
 if((m=exp(t,/^(\p{L}+) (?:le )?(?:aviso|conto|informo|dijo|comunico) (?:del cambio|del traslado|la nueva ubicacion|lo ocurrido|lo que paso) a (\p{L}+)$/du)))
  return mensaje(p,m[2],'el cambio','dicho',m[1])
 if((m=exp(t,/^(\p{L}[\p{L}-]*) (?:le )?(?:dijo|dice|conto|cuenta|aviso|avisa|avisaba|informo|aseguro|comunico|explico|menciono|escribio|notifico|advirtio|revelo|mintio) a (\p{L}[\p{L}-]*)[, ]+(?:diciendole |diciendo |de )?(.+)$/du)))
  return mensaje(p,m[2],m[3],'dicho',m[1])
 if((m=exp(t,/^a (\p{L}+) (?:le )?(?:dijeron|avisaron|contaron|informaron|comunicaron|revelaron) (.+)$/du))||
    (m=exp(t,/^(\p{L}+) (?:recibio (?:un|el) (?:mensaje|aviso) (?:de |diciendo )?|se entero de |supo |leyo |escucho |oyo |fue informad[ao] de )(.+)$/du))||
    (m=exp(t,/^(?:le )?(?:dijeron|avisaron|contaron|informaron|comunicaron|avise|dije|conte) a (\p{L}+) (.+)$/du)))
  return mensaje(p,m[1],m[2],'informe')
 if((m=exp(t,/^(\p{L}[\p{L}-]*) (cree|creia|piensa|pensaba|supone|suponia|opina|sabe|sabia|recuerda|esta convencid[oa] de) que (.+)$/du)))
  return mensaje(p,m[1],m[3],/^(?:sabe|sabia|recuerda)$/.test(n(m[2]))?'dato':'opinion')
 if((m=exp(t,/^(\p{L}+) (?:no sabe|desconoce|ignora|olvido) (?:en que lugar|donde) (?:esta[n]?|quedo|se encuentra[n]?)(?: (.+))?$/du))){
  const o=objeto(p,m[2]),a=persona(vista(p),m[1])
  if(o===false)return ambigua()
  if(!o||!a)return sinPista()
  anotar(vista(p),m[1],o,{tipo:'perdido',valor:''},'dato')
  return respuesta(a.nombre+' desconoce la ubicación de '+o.nombre+'.')
 }
 if((m=exp(t,/^(\p{L}[\p{L}-]*) (no |nunca )?(?:lo |la |los |las )?(?:vio|ve|observo|presencio|miro|noto|alcanzo a ver|pudo ver|se entero de|se dio cuenta de|se entero del|se dio cuenta del|fue testigo de|fue testigo del|presencia)(?: (?:todo |tambien )?(?:el cambio|el movimiento|ese cambio|el traslado|la mudanza|la escena|la entrega|todo|lo ocurrido|lo que paso|lo que sucedio|lo que hizo \p{L}+|cambio|traslado|nada|la nueva ubicacion)(?: de (.+?))?)?(?: y nadie (?:se lo dijo|le aviso|le dijo nada|le conto|le informo|le conto nada))?$/du)))
  return testigo(p,m[1],!m[2],m[3])
 if((m=exp(t,/^(\p{L}+) (?:vio|observo|ve|miro|observa|mira|encuentra|encontro) ((?:el|la|las|los|una|un|unos|unas) .+?) ((?:en|sobre|dentro de|bajo|junto a) .+)$/du))){
  const o=objeto(p,m[2])
  if(o===false)return ambigua()
  // La observación de una ubicación es también un hecho del relato.
  if(o?.paso55&&n(o.h.at(-1).valor)===n(m[3])){
   if(!anotar(vista(p),m[1],o,o.h.at(-1),'vista'))return sinPista()
   return respuesta(m[1]+' vio '+o.nombre+' '+m[3]+'.')
  }
  const r=afirmar(p,m[2]+' está '+m[3])
  return r?.evento==='verificada'?testigo(p,m[1],true,m[2]):r
 }
 if((m=exp(t,/^(\p{L}+) (no )?(?:vio|observo|ve|presencio) (?:como|que|cuando) (.+)$/du))){
  if(m[2]){
   // Un complemento negativo puede describir otro movimiento. Nunca
   // adjudicar esa negación al último objeto si la referencia es dudosa.
   const v=vista(p),o=p.objetos.find(x=>x.k===v.ultimo)
   if(!o||!(' '+n(m[3])+' ').includes(' '+o.k+' '))return sinPista()
   return testigo(p,m[1],false,o.nombre)
  }
  const r=afirmar(p,m[3])
  return r?.evento==='verificada'?testigo(p,m[1],true):r
 }
 if((m=exp(t,/^(\p{L}+) (?:no vio|se perdio|desconoce) (?:el cambio|el traslado|la entrega|el movimiento) de (.+)$/du)))
  return testigo(p,m[1],false,m[2])
 if((m=exp(t,/^(\p{L}+) (?:se va|sale|se marcha|se ausenta|se duerme|se fue|salio|se ausento|se durmio|estaba fuera|esta fuera|estaba ausente|se alejo|no estaba presente|no estaba alli|no miraba|estaba de espaldas|estaba distraid[ao]|estaba dormid[oa]|dormia|estaba en otra (?:sala|habitacion)|se dio la vuelta|cerro los ojos|se marcho|dejo de mirar)(?: (?:de |del |a |al |durante |por ).+)?$/du))){
  if(!p.objetos.length&&!p.vista55?.personas.size)return null
  const a=persona(vista(p),m[1])
  if(!a)return null
  a.presencia='fuera'
  return respuesta(a.nombre+' pierde de vista la escena.')
 }
 if((m=exp(t,/^(\p{L}+) (vuelve|regresa|entra|despierta|volvio|regreso|entro|desperto|esta mirando|estaba mirando|miraba|se quedo mirando|se quedo observando|presencia todo|observo todo|estaba presente|esta presente|se quedo presente)(?: (?:a |al |en |sin enterarse|sin saber|sin conocer).*)?$/du))){
  if(!p.objetos.length&&!p.vista55?.personas.size)return null
  const a=persona(vista(p),m[1])
  if(!a)return null
  a.presencia=/^(?:vuelve|regresa|entra|despierta|volvio|regreso|entro|desperto)$/.test(n(m[2]))?'':'observa'
  return respuesta(a.presencia?a.nombre+' observa la escena.':a.nombre+' ha vuelto. Conservo su última información.')
 }
 if((m=exp(t,/^nadie (?:le aviso|le avisa|se lo dijo|se lo dice|le cuenta|le conto|le informo|le informa|le dijo nada|le conto nada|le conto donde .+|le dijo donde .+)(?: a \p{L}+)?$/du))&&p.objetos.length)
  return respuesta('Nadie le avisó del cambio.')
 return null
}
// Divide solo complementos de observación. Nunca convertir el contenido de
// "le dijo que" o de una hipótesis en un movimiento material.
export function separar55(s){
 // Dos testigos comparten la misma observación, con historiales separados.
 const juntos=s.match(/^(\p{Lu}[\p{L}-]*) y (\p{Lu}[\p{L}-]*) (ven|vieron|observan|observaron|presenciaron|presencian) (.+)$/u)
 if(juntos){
  const frase=' vio '+juntos[4]
  return [juntos[1]+frase,juntos[2]+frase]
 }
 const dos=s.match(/^([\p{Lu}][\p{L}-]*) (vuelve|regresa|entra|volvió|regresó|despertó|entró|despierta) y ((?:vio|ve|mira|observa|observó|encuentra|encontró) .+)$/u)
 if(dos)return [dos[1]+' '+dos[2],dos[1]+' '+dos[3]]

 if(/\b(?:dijo|cree|piensa|supone|aviso|conto|informo|quiza|si|tal vez|puede que|parece)\b/.test(n(s))&&!/\b(?:y nadie|pero luego|pero \p{L}+ le)\b/u.test(n(s)))return [s]
 let m
 if((m=exp(s,/^mientras (\p{L}+ (?:dormia|estaba fuera|estaba ausente|no miraba|miraba|estaba mirando))[, ]+(.+)$/du)))
  return [m[1],m[2]]
 if((m=exp(s,/^(.+?) (?:mientras|cuando) (\p{L}+) (no miraba|no mira|dormia|duerme|estaba ausente|esta ausente|miraba|mira|estaba fuera|esta fuera|no estaba|no esta|esta de espaldas|estaba de espaldas|estaba mirando|esta mirando)$/du)))
  return [m[1],m[2]+(/^(?:miraba|mira|esta mirando|estaba mirando)$/.test(n(m[3]))?' vio el cambio':' no vio el cambio')]
 if((m=exp(s,/^(.+?)[, ]+(?:sin que (\p{L}+) (?:lo |la )?(?:viera|vea|note|notara|supiera|sepa|mire|mirara|presencie|presenciara|se entere|se enterara)|a (?:la )?vista de (\p{L}+)|delante de (\p{L}+)|en presencia de (\p{L}+))$/du)))
  return [m[1],(m[2]||m[3]||m[4]||m[5])+(m[2]?' no vio el cambio':' vio el cambio')]
 return s.split(/,? +(?:y|pero) +(?=(?:nadie |(?:luego |después )?\p{Lu}[\p{L}-]* (?:no |se fue|salió|regresó|volvió|vio|observó|puso|movió|guardó|le |presenció|estaba )))/u)
}
export function resumen55(p,actor=''){
 const v=p.vista55,filas=[]
 for(const [key,a] of v?.personas||[]){
  if(actor&&n(actor)!==key)continue
  for(const [k,notas] of a.notas){
   const o=p.objetos.find(x=>x.k===k)||v.referencias.get(k)
   const b=notas.at(-1)
   if(o&&b)filas.push(b.tipo==='perdido'?a.nombre+' desconoce la ubicación de '+o.nombre+'.':interpretar(p,a.nombre,o.nombre,'creencia').texto)
  }
 }
 return filas.join('\n')||'Me faltan observaciones para reconstruir esa perspectiva.'
}
export const ayuda55=[
 'FRANKY 70 · Perspectivas en un relato',
 'Dime quién movió un objeto y quién vio el cambio. Puedo estimar dónde empezará a buscar cada persona.',
 'Prueba «Lía guardó el mapa en la caja. Hugo lo puso en la mesa. Lía no vio el cambio.»',
 'Pregunta «¿Dónde buscará Lía el mapa primero?» o «¿Dónde está el mapa ahora?».',
 'Si dices «Hugo le dijo a Lía que el mapa está en la bolsa», actualizo la versión de Lía y mantengo la ubicación real.',
 '/escena muestra los hechos. /perspectivas muestra las versiones. /perspectivas Lía filtra por nombre.',
 '/escena borrar o /nuevo borra el relato y sus perspectivas. /ensayo55 usa una historia aparte.'
].join('\n')
