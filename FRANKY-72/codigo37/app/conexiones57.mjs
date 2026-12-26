// Lectura de las fuentes existentes. Ninguna conclusión calculada se convierte en
// una nueva premisa. Rehacer la vista en cada pregunta respeta correcciones y olvido.
import {norm,limpio} from './lengua56.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'
import {definiciones57} from './memoria28.mjs'
import {recorrer47} from './hilo47.mjs'
import {calcular39} from './aritmetica39.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const articulo=/^(?:el|la|los|las|un|una|unos|unas|cada) /iu
const nombre=s=>s.trim().toLowerCase().replace(articulo,'')
const forma=(s,n=1)=>sustantivo56(nombre(s))?.[n===1?'baseSingular':'basePlural']??nombre(s)
const clave=s=>norm(forma(s))
const contar=(n,s)=>n+' '+forma(s,n)
const valido=s=>/^[\p{L}][\p{L}-]{1,38}(?: de [\p{L}-]{2,20})?$/u.test(s)&&!/^(?:que|eso|esa|este|ella|uno|tengo|mi|lo|se|tu|algo|dia|vez|hoy|ayer|mañana|año|lunes|martes|miercoles|jueves|viernes|sabado|domingo)$/u.test(norm(s))
function cantidad(s){
 const m=s.trim().match(/^(.{1,65}?) ([\p{L}-]+(?: de [\p{L}-]+)?)$/u)
 if(!m||!valido(m[2]))return null
 const n=cantidad56(m[1])
 return n===null?null:{n,s:forma(m[2])}
}
function operar(a,op,b){
 const r=calcular39(a+' '+op+' '+b)
 return r?.estado==='verificada'&&Number.isSafeInteger(r.datos.resultado)?r.datos.resultado:null
}
function descomponer(v){
 const partes=v.toLowerCase().trim().split(/ (?:con|que (?:tiene|lleva|contiene)|y tiene) /u)
 let tipo='',inicio=partes.shift().replace(/^equivale a /,'tiene ')
 if(/^(?:tiene|contiene|lleva|incluye|usa|necesita|requiere) /.test(inicio))partes.unshift(inicio.replace(/^\S+ /,''))
 else if(cantidad(inicio)&&!/^un[ao]? /.test(inicio))partes.unshift(inicio)
 else tipo=inicio
 // Separar solo después de una cantidad con unidad completa. Así «treinta
 // y dos» queda unido y «dos varillas y un metro de hilo» da dos relaciones.
 const piezas=[]
 for(const parte of partes){
  let tramo=''
  for(const segmento of parte.split(' y ')){
   const anterior=tramo&&cantidad(tramo)
   if(anterior){piezas.push(anterior);tramo=segmento}
   else tramo=tramo?tramo+' y '+segmento:segmento
  }
  const ultima=cantidad(tramo)
  if(ultima)piezas.push(ultima)
 }
 return {tipo,piezas}
}
export function red(estado,p,mapa,definiciones=definiciones57(estado,p),cambio=null){
 const fichas=new Map(),clases=[],piezas=new Map(),textos=new Map()
 function añadir(s,v,origen){
  if(!valido(nombre(s)))return
  const k=clave(s)
  if(!fichas.has(k))fichas.set(k,[])
  fichas.get(k).push({s:forma(s),v,origen})
 }
 function clase(s,t){
  if(!valido(nombre(s))||!valido(nombre(t))||clave(s)===clave(t))return
  clases.push([clave(s),clave(t)])
  textos.set(clave(s)+' '+clave(t),forma(s)+' es un tipo de '+forma(t))
 }
 function pieza(s,x,prueba){
  const k=clave(s)
  if(!piezas.has(k))piezas.set(k,[])
  piezas.get(k).push({...x,prueba})
 }
 for(const d of definiciones){
  const fuente=d.legado?'vocabulario anterior':estado.sesion24?.datos?.includes(d)?'hilo':'asociaciones guardadas'
  añadir(d.tema,d.v,fuente)
  const {tipo,piezas:lista}=descomponer(d.v)
  if(/^(?:un|una|unos|unas|el|la|las|los) /i.test(tipo)||valido(tipo))clase(d.tema,tipo)
  for(const x of lista)pieza(d.tema,x,d.tema+' · '+d.v)
 }
 for(const f of mapa){
  if(f.t==='clase'){clase(f.s,f.v);añadir(f.s,'un tipo de '+f.v,'mapa')}
  if(f.t==='propiedad'){
   const x=cantidad(f.v.toLowerCase())
   if(x)pieza(f.s,x,f.s+' · '+f.v+' (mapa)')
  }
 }
 if(cambio){
  const k=clave(cambio.s)
  piezas.set(k,(piezas.get(k)??[]).filter(x=>clave(x.s)!==clave(cambio.d)))
  pieza(cambio.s,{s:cambio.d,n:cambio.n},'Supuesto para '+cambio.s+' · '+contar(cambio.n,cambio.d))
 }
 // Herencia y composición son relaciones distintas. Dos caminos distintos
 // al mismo componente no se suman a ciegas, pues podrían solaparse.
 function rutas(s,destino){
  const salida=[],d=destino&&clave(destino)
  let nodos=0,incompleto=false,ciclo=false
  function visitar(origen,previos,factores,pruebas,enlaces=[]){
   // Un camino sin ciclos no puede atravesar más orígenes distintos
   // que los que declara el grafo. Conservar el presupuesto global.
   if(++nodos>96||previos.length>piezas.size+clases.length){incompleto=true;return}
   if(previos.includes(origen)){ciclo=true;return}
   const arbol=recorrer47(origen,clases)
   if(arbol.ciclos.length||arbol.conflictos.length)ciclo=true
   for(const camino of [[origen],...arbol.caminos]){
    const herencia=camino.slice(1).map((t,i)=>textos.get(camino[i]+' '+t))
    for(const x of piezas.get(camino.at(-1))??[]){
     const k=clave(x.s),f=[...factores,x.n],pr=[...pruebas,...herencia,x.prueba]
     if(previos.includes(k)||camino.includes(k)){ciclo=true;continue}
     const tramo=[...enlaces,{s:camino.at(-1),d:k}]
     if(!d||d===k)salida.push({factores:f,pruebas:pr,s:x.s,enlaces:tramo})
     if(k!==d&&x.n>0&&nodos<=96)visitar(k,[...previos,...camino],f,pr,tramo)
    }
   }
  }
  visitar(clave(s),[],[],[])
  return {salida,ciclo,incompleto}
 }
 // Para palabras inventadas se prueba también la flexión hacia delante.
 // Dos singulares pueden compartir un plural. No elegir uno arbitrariamente.
 function candidatos(palabra){
  const consulta=norm(nombre(palabra)),opciones=[]
  for(const entradas of fichas.values()){
   const s=entradas[0].s
   if(consulta===norm(s)||consulta===norm(forma(s,2)))opciones.push(s)
  }
  return opciones
 }
 return {fichas,rutas,piezas,candidatos,conCambio:h=>red(estado,p,mapa,definiciones,h)}
}

// Dos magnitudes compatibles. No se mezclan unidades ni se adivina una tasa.
function duracion(q){
 const m=norm(q).match(/^(?:(?:mira|oye|pues|si|ahora) )*(?:tengo|tenemos|me quedan|nos quedan) (.+?)(?: para (?:el|los|la|las|mi) [\p{L}-]+)? y (?:gasto|uso|consumo|gastamos|usamos|consumimos) (.+?) (?:por|al|a la|cada) (dia|semana|hora|mes) (?:para )?cuant[oa]s (dias|semanas|horas|meses) (?:me |nos )?(?:dura|alcanza|duran|alcanzan|va a durar|durara)$/u)
 if(!m||/\d[.,]\d/.test(q))return null
 const stock=cantidad(m[1]),tasa=cantidad(m[2])
 if(!stock||!tasa)return null
 if(clave(stock.s)!==clave(tasa.s)||clave(m[3])!==clave(m[4]))return 'Las unidades son distintas. Necesito una equivalencia para compararlas.'
 if(!tasa.n)return 'Con consumo cero, ese gasto por sí solo no agotaría la reserva.'
 const n=Math.floor(stock.n/tasa.n),saldo=stock.n%tasa.n
 if(operar(n,'*',tasa.n)!==stock.n-saldo)return 'No pude comprobar el cálculo.'
 return 'A ese ritmo alcanza para '+n+' '+(m[3]==='dia'?'día'+(n===1?'':'s'):n===1?m[3]:m[4])+(saldo?' completos y quedan '+contar(saldo,stock.s):'')+'. '+n+' × '+tasa.n+(saldo?' + '+saldo:'')+' = '+stock.n+'.'
}
const explicito=/^(?:recuerda|aprende|guarda|memoriza|anota) que /iu
const corregir=/^(?:(?:no|perdón|perdon|perdona|me equivoqué|me equivoque|corrijo|corrección|correccion|en realidad|rectifico|mejor dicho) +)+/iu
function leccion(q,r,enseñar){
 q=q.replace(/^(?:a ver[, ]+)?(?:lo dije al rev[eé]s|me confund[ií]|me expliqu[eé] mal)[.!, ]+/iu,'Corrijo, ')
 q=q.replace(/^((?:(?:perd[oó]na?|no|me equivoqu[eé]|corrijo|rectifico|correcci[oó]n)[, ]*)+)[.!:]+ +/iu,'$1, ')
 q=q.replace(/^[^?.!]{0,50}(?:inventamos|invent[eé]|creamos) una palabra[. ]+(?=(?:le )?(?:decimos|llamamos|digo|llamo) )/iu,'')
 if(/[?¿]|[.;!]\s+\S|\d[.,]\d/u.test(q)||q.length>180)return null
 const raw=limpio(q).toLowerCase(),fija=explicito.test(raw),frase=raw.replace(explicito,'')
 const correccion=corregir.test(frase)
 let t=frase.replace(corregir,'').replace(/^(?:para m[ií]|en (?:mi|este|nuestro) (?:juego|cuento|taller|equipo|proyecto|mundo|idioma|sistema)) /,'')
 t=t.replace(/^en (?:el|la|nuestra?|nuestro|mi) [\p{L}-]+(?: de [\p{L}-]+)? (?=cada |damos |doy |se dan |a cada )/u,'')
 // Unidades relativas declaradas en el mundo del usuario.
 const unidad=t.match(/^(?:un|una|cada) ([\p{L}-]+) (?:son|vale|equivale a|cuenta como|representa) (.+)$/u)
 if(unidad&&cantidad(unidad[2])){
  const antes=r.fichas.get(clave(unidad[1]))?.find(x=>x.origen!=='mapa')
  if(antes&&!correccion&&!fija&&norm(antes.v)!==norm('equivale a '+unidad[2]))
   return 'Ya tenía «'+antes.v+'». Dime si esta nueva equivalencia es una corrección.'
  return enseñar(forma(unidad[1]),'equivale a '+unidad[2],fija)
 }
 const premio=t.match(/^(?:son|damos|doy|recibes|ganas|obtienes|se dan) (.+?) por (?:cada )?([\p{L}-]+)(?: acertad[oa]| completad[oa]| que [\p{L} ]{1,38})?$/u)
 if(premio&&cantidad(premio[1]))t='cada '+premio[2]+' tiene '+premio[1]
 const atributo=t.match(/^a cada ([\p{L}-]+) (?:que tiene|con) (?:un |una )?([\p{L}-]+) (?:le )?(?:decimos|llamamos|digo|llamo) ([\p{L}-]+)$/u)
 if(atributo&&valido(atributo[3]))return enseñar(atributo[3],atributo[1]+' con '+atributo[2],fija)
 const alias=t.match(/^(?:le )?(?:decimos|llamamos|digo|llamo) ([\p{L}-]+) a (un[a]? [\p{L} -]+)$/u)
 if(alias)t=alias[1]+' significa '+alias[2]
 const receta=t.match(/^para (?:hacer|armar|fabricar|crear|montar|construir) un[a]? ([\p{L}-]+) (?:necesito|se necesitan?|hacen? falta|uso|necesitamos|se usan?) (.+)$/u)
 if(receta&&cantidad(receta[2]))t='cada '+receta[1]+' necesita '+receta[2]
 let m=t.match(/^(?:(?:cada|un|una|los|las) )?([\p{L}-]+(?: de [\p{L}-]+)?) (significa|quiere decir|es|son|trae|traen|tiene|tienen|contiene|contienen|lleva|llevan|incluye|incluyen|necesita|necesitan|usa|usan|requiere|requieren) (.+)$/u)
 if(!m||!valido(m[1])||/^(?:si|quizas|quiza|supongo|imagina|creo|dime|que|cuando|como|donde|quien|por que|nadie|no|ningun|ninguna|esto|el|yo|usted|ellos|ella|alguien|dios|franky|soy|ahora|hubiera)\b/.test(norm(t)))return null
 const [,s,verbo,v]=m,prev=r.fichas.get(clave(s))?.find(x=>x.origen!=='mapa')
 const generico=/^(?:un|una|cada|los|las) /.test(t)
 if(/\b(?:si|quizá|quizás|podría|o tal vez|no sé si|supuestamente|probablemente|posiblemente)\b/u.test(v))return null
 if(/^(?:es|son|significa|quiere decir)$/.test(verbo)){
  if(/^(?:es|son)$/.test(verbo)&&!(generico&&/^(?:un|una|unas|unos) [\p{L}-]+(?: [\p{L}\d-]+){0,10}$/u.test(v)||prev&&correccion))return null
  if(!generico&&!prev&&!fija&&!/significa|quiere decir/.test(verbo))return null
  if(prev&&!correccion&&norm(prev.v)!==norm(v)&&generico&&!fija)return 'Ya tenía «'+prev.v+'» para '+prev.s+'. Si cambió, dime «corrijo» con la definición nueva.'
  return enseñar(prev?.s??forma(s),v,fija)
 }
 if(!generico&&!prev||/^(?:los|las) /.test(t))return null
 const nueva=cantidad(v)
 if(!nueva||/\d[.,]\d/u.test(q))return null
 let valor='tiene '+v
 if(prev){
  const antigua=descomponer(prev.v),otras=antigua.piezas.filter(x=>clave(x.s)!==clave(nueva.s))
  const antes=antigua.piezas.find(x=>clave(x.s)===clave(nueva.s))
  if(antes&&antes.n!==nueva.n&&!correccion)return 'Para cada '+forma(s)+' tenía '+contar(antes.n,antes.s)+' y ahora mencionas '+contar(nueva.n,nueva.s)+'. ¿Cuál vale? Puedes decir «corrijo, cada '+forma(s)+' tiene '+v+'».'
  if(antes&&antes.n===nueva.n&&!fija)return 'Sí, ya tenía '+contar(nueva.n,nueva.s)+' por '+forma(s)+'.'
  valor=(antigua.tipo?antigua.tipo+' con ':'tiene ')+[...otras.map(x=>contar(x.n,x.s)),v].join(' y ')
 }
 return enseñar(prev?.s??forma(s),valor,fija)
}
function deMapa(q,hechos){
 const n=norm(q)
 if(/^(?:yo |mi |mis |quiero |necesito |tengo |primero |hoy |ayer |mañana |me )/.test(n))return false
 if(/\b(?:es (?:un |una )?(?:tipo|subtipo|clase|ejemplar) de|tiene la propiedad|presenta el rasgo|se caracteriza por|tiene el atributo|depende de|solo funciona con|no funciona sin)\b/.test(n))return true
 if(!hechos.length)return false
 return /^(?:que (?:hereda|propiedades tiene|depende de|requiere|pasaria si falla)|de que depende|si falla|puede funcionar|funcionaria|a que afecta|que pasa si falla)\b/.test(n)||
  hechos.some(f=>[f.s,f.v].some(s=>n.startsWith(norm(s)+' ')))&&/\b(?:esta (?:operativ[ao]|detenid[ao])|no funciona|funciona|requiere|fallo|falla)\b/.test(n)
}
export const ayuda57=[
 'FRANKY 70 · Recuperar y probar ideas',
 'Enséñame una regla, por ejemplo «Cada estuche tiene tres tubos» y «Cada tubo contiene dos fichas».',
 'Prueba «¿Cuántas fichas hay en cuatro estuches?», «¿Y si fueran cinco?», «¿Cómo lo sabes?» o «Juega con esa idea».',
 'Para revisar el dato di «Corrijo, cada tubo contiene cuatro fichas». Puedes deshacerlo con «Deshaz la última corrección».',
 'Por defecto queda en el hilo. «Guarda mis asociaciones» conserva todas las asociaciones claras. «Recuerda que cada tubo contiene dos fichas» guarda solo esa definición. «Olvida tubo» la retira.',
 'Las relaciones de /mapa siguen su propio historial. /historia ver muestra si está activo. /nuevo limpia el hilo.'
].join('\n\n')
export function conexiones57(){
 let ultimo=null,explicacion=''
 function borrar(){ultimo=null;explicacion=''}
 function turno(q,p,estado,cerebro,hablar,suspendido,cantidadActual=()=>null){
  if(q==='/ayuda57')return ayuda57
  if(suspendido||q.startsWith('/')||sinRegistro45(q)||reservado24(q)||
   /^(?:otra cosa|olvida|borra|elimina|quita|solo escucha|solo quiero que me escuches|no (?:quiero|aprendas|guardes)|esto es privado|cambiemos de tema|hablemos de otra cosa|deshaz|revierte|anula)\b/.test(norm(q))){borrar();return null}
  const t=limpio(q).toLowerCase().replace(/^(?:(?:oye|pz|pues|dime|entonces|y|ahora|según eso|segun eso) )+/u,'')
  const n=norm(t)
  if(explicacion&&/^(?:como lo (?:sabes|supiste|dedujiste|calculaste)|por que|en que te basas|de donde (?:sacaste eso|sale)|como llegaste a eso|explicamelo|de donde sabes eso)$/.test(n))return explicacion
  const previo=ultimo
  borrar()
  const tiempo=duracion(q)
  if(tiempo)return tiempo
  // En una pregunta compuesta la premisa es de trabajo. No sobrescribe la definición.
  let par=q.match(/(?:^|[.!]\s+)(?:en mi [\p{L}-]+ )?(?:le )?(?:llamamos|llamo|decimos|digo) [«"“]?([\p{L}-]+)[»"”]? a (un[a]? [\p{L}-]+ con [\p{L}\d -]+)[.] +([¿]?cu[aá]nt[oa]s [^?]+[?])$/iu)
  if(par&&!/\b(?:quizas|si|imagina|cree|piensa|no|privado|no aprendas)\b/u.test(n)){
   const aux={sesion24:{datos:[{tipo:'voz',tema:par[1],k:clave(par[1]),v:par[2]}]}}
   const respuesta=turno(par[3],{},aux,{hechos:()=>[]},()=>null,false)
   if(respuesta)return 'Con esa definición, '+respuesta
  }
  par=t.match(/^(?:exacto |entonces )*si (?:son|tengo|hiciera|hago) (.+?) y cada un[oa] (?:tiene|usa|lleva|requiere|necesita) (.+?) cu[aá]nt[oa]s ([\p{L}-]+) (?:tengo que comprar|necesito|son|hay|tendr[ií]a)(?: en total)?$/u)
  if(par){
   const a=cantidad(par[1]),b=cantidad(par[2])
   if(a&&b&&clave(b.s)===clave(par[3])){
    const n=operar(a.n,'*',b.n)
    if(n!==null)return 'En ese supuesto, '+contar(n,b.s)+'. '+a.n+' × '+b.n+' = '+n+'.'
   }
  }
  const hechos=cerebro.hechos(p)
  if(deMapa(q,hechos)&&!/[?¿].*\b(?:es un tipo|tiene la propiedad)\b/.test(q))return hablar(q)
  const r=red(estado,p,hechos)
  // También se puede llegar al término a partir de la descripción. Una
  // ubicación de su clase sigue siendo una regla del mapa, no un movimiento.
  const parLugares=q.match(/^(?:cada|todo|toda) ([\p{L}-]+) (?:se guarda|va|se coloca|se pone) en (?:la |el )?([\p{L}-]+) ([\p{L}-]+)[.;] +(?:las|los) ([\p{L}-]+) sin ([\p{L}-]+) (?:van|se guardan|se colocan) en (?:el |la )?([\p{L}-]+)[.!]?$/iu)
  if(parLugares){
   const [,termino,envase,primero,objeto,atributo,segundo]=parLugares
   const sin=forma(objeto)+' sin '+atributo
   if(r.fichas.get(clave(termino))?.some(x=>norm(nombre(x.v))===norm(forma(objeto)+' con '+atributo)))
    return hablar(termino+' está dentro de '+envase+' '+primero+'. '+sin+' está dentro de '+envase+' '+segundo+'.')
  }
  const destino=t.match(/^(?:cada|todo|toda) ([\p{L}-]+) (?:se guarda|va|se coloca|se pone) en (?:la |el )?([\p{L}-]+(?: [\p{L}-]+)?)$/u)
  if(destino&&!/[?¿]/.test(q)&&r.fichas.has(clave(destino[1])))return hablar(destino[1]+' está dentro de '+destino[2]+'.')
  const busca=t.match(/^(?:c[oó]mo (?:le )?(?:llamamos|decimos|llamo|digo) a|c[oó]mo se llama|qu[eé] palabra (?:uso|usamos) para) (.+)$/u)
  const elegir=q.match(/^(?:saqu[eé]|encontr[eé]|tengo|eleg[ií]|tom[eé]) (?:un[a]? )?([\p{L} -]+)[.!] +¿?((?:de qu[eé] color|d[oó]nde|en qu[eé]).*?)\??$/iu)
  if(busca||elegir&&/\b(?:va|guardar\w*|poner\w*|colocar\w*)\b/u.test(norm(elegir[2]))){
   const descripcion=v=>norm(nombre(v)).replace(/ (?:con|que tiene) (?:un |una )?/u,' con ')
   const pedido=descripcion(busca?.[1]??elegir[1])
   const opciones=[...r.fichas.values()].flat().filter(x=>descripcion(x.v)===pedido)
   if(elegir&&!opciones.length){
    const lugar=hechos.find(f=>f.t==='lugar'&&descripcion(f.s)===pedido)
    if(lugar)return 'Según el mapa, va en '+lugar.v+'.'
   }
   if(opciones.length>1)return 'Hay varias definiciones que coinciden. ¿Qué rasgo las distingue?'
   if(opciones.length===1){
    const ficha=opciones[0]
    explicacion='Me enseñaste «'+ficha.s+'» para «'+ficha.v+'».'
    if(busca)return 'Le llamas «'+ficha.s+'».'
    const lugar=hechos.find(f=>f.t==='lugar'&&clave(f.s)===clave(ficha.s))
    if(lugar){
     explicacion+=' En tu mapa, '+ficha.s+' va en '+lugar.v+'.'
     return 'Según tu regla, es «'+ficha.s+'» y va en '+lugar.v+'.'
    }
    return 'Encaja con «'+ficha.s+'». Me falta saber dónde va.'
   }
  }
  const aprendizaje=leccion(q,r,(s,v,fija)=>{
   if(v.length>116||s.length>55)return 'La definición es demasiado larga para guardarla completa. Prueba con una más corta.'
   const texto=hablar((fija?'Recuerda que ':'')+'para mí, '+s+' significa '+v+'.')
   return texto&&/^(?:tiene|equivale a) /.test(v)?texto.replace(/Cuando dices «.+?», te refieres a /u,'Cada '+s+' '):texto
  })
  if(aprendizaje!==null)return aprendizaje
  const atributo=n.match(/^que (?:tipo de )?([\p{L}-]+) (?:tiene|lleva|trae|usa) (?:un |una |cada )?([\p{L}-]+)$/u)
  if(atributo){
   const xs=r.fichas.get(clave(atributo[2]))??[]
   const posibles=xs.filter(x=>(' '+norm(x.v)+' ').includes(' '+atributo[1]+' '))
   if(posibles.length===1){explicacion='Lo recuperé de tu definición de '+posibles[0].s+'.';return posibles[0].v+'.'}
  }
  const definicion=n.match(/^(?:(?:te acuerdas de|recuerdas|me recuerdas|sabes|me puedes decir) )?(?:que (?:es|son|era|eran|significa|significan|quiere decir|quieren decir|sabes de|te dije de|recuerdas de)|a que me refiero con|como (?:defini|describi)) (?:un |una |las |los |el |la |unos |unas )?([\p{L}-]+)(?: para mi| en mi proyecto)?$/u)
  if(definicion){
   const posibles=r.candidatos(definicion[1])
   if(posibles.length>1)return 'Ese plural coincide con '+posibles.join(' y ')+'. ¿A cuál te refieres?'
   const lista=r.fichas.get(clave(posibles[0]??definicion[1]))
   if(!lista)return null
   explicacion=lista.map(x=>'Lo recuperé de '+x.origen+' · '+x.s+' → '+x.v+'.').join(' ')
   return lista.map(x=>/^(?:tiene|equivale a) /.test(x.v)?'Cada '+x.s+' '+x.v+'.':'Para ti, «'+x.s+'» significa «'+x.v+'».').join(' ')
  }
  if(!r.fichas.size&&!r.piezas.size)return null
  const pregunta=n.match(/^(?:un|una|cada|los|las) ([\p{L}-]+) (?:tiene|tienen|lleva|llevan|contiene|contienen) ([\p{L}-]+)$/u)
  if(pregunta&&/[?¿]/.test(q)&&r.fichas.has(clave(pregunta[1]))){
   const {salida,ciclo,incompleto}=r.rutas(pregunta[1],pregunta[2])
   if(!ciclo&&!incompleto&&salida.length===1){
    explicacion=salida[0].pruebas.join(' → ')+'.'
    return (salida[0].factores.includes(0)?'No':'Sí')+', según tu definición. '+explicacion
   }
   return 'No lo sé con los datos que tengo.'
  }
  let a,d,simular=false,inversa=false,juego=false,disponibles=null
  let m=t.match(/^(?:a )?cu[aá]nt[oa]s ([\p{L}-]+) (?:valen?|equivalen?|representan?|tendr[ií]an?|tienen?|traen?|llevan?|contienen?|incluyen?|usan?|requieren?|necesitan?|son|ser[ií]an|(?:hay|habr[ií]a|van|caben|vienen) en|(?:hacen falta|se (?:usan|necesitan|requieren)|(?:me )?(?:faltan|hacen falta)|necesito|necesitar[ií]a|necesitamos|ocupo|son necesarias|son necesarios) para|para) (?:(?:hacer|armar|construir|montar|fabricar|formar) )?(.+?)(?: en total)?$/u)
  if(m){
   const mis=m[2].match(/^mis? ([\p{L}-]+)$/u)
   const candidatas=mis?r.candidatos(mis[1]):[]
   if(candidatas.length>1)return 'Ese plural admite más de una definición.'
   if(mis&&candidatas.length){
    const valor=cantidadActual(mis[1])
    if(!Number.isSafeInteger(valor))return 'Tengo la regla, pero me falta saber cuántos tienes.'
    a={s:candidatas[0],n:valor}
   }else a=cantidad(m[2].replace(/^en total /,'').replace(/^en (?:los|las) /,''));d=m[1];if(!a&&valido(nombre(m[2]))&&/^(?:cada|un|una) /.test(m[2]))a={n:1,s:forma(m[2])}}
  else if((m=t.match(/^si (?:[\p{L}-]+ )?(?:atina|acierta|completa|hace|arma|consigue|logra|encesta) (.+?) cu[aá]nt[oa]s ([\p{L}-]+) (?:gana|recibe|obtiene|consigue|le dan)(?: en total)?$/u))){
   a=cantidad(m[1]);d=m[2];simular=true
  }else if((m=t.match(/^(?:si (?:tengo|hago|armo|fabrico)|en|para|con) (.+?) cu[aá]nt[oa]s ([\p{L}-]+)(?: (?:hay|son|tengo|tienen|tendr[eé]|tendr[ií]a|necesito|necesitar[ií]a|hacen falta|me hacen falta|se necesitan|llevar[ií]an|tendr[ií]an|llevan))?(?: en total)?$/u))){
   a=cantidad(m[1]);d=m[2]
  }else if((m=t.match(/^con (.+?) cu[aá]nt[oa]s ([\p{L}-]+) (?:puedo|podr[ií]a) (?:hacer|armar|construir|montar|fabricar|formar)$/u))){
   const c=cantidad(m[1]);if(c){a={s:forma(m[2]),n:1};d=c.s;disponibles=c.n;inversa=true}
  }else if((m=t.match(/^(?:juega|juguemos|explora|prueba) (?:con )?(?:esa idea|eso|lo que sabes|las posibilidades|otras cantidades|(?:lo que sabes de )?(?:las |los )?([\p{L}-]+))$/u))){
   a=m[1]?{s:forma(m[1]),n:1}:previo?.a;d=m[1]?null:previo?.d;juego=true
  }else if(previo&&(m=t.match(/^(?:si (?:fueran?|tuviera|tengo|hago|son|armo|compro|hiciera|fabrico)|para|con|en) (.+)$/u))){
   const c=cantidad(m[1]),n=cantidad56(m[1])
   if(c&&clave(c.s)!==clave(previo.a.s)||!c&&n===null)return null
   a=c??{...previo.a,n};d=previo.d;simular=true
  }
  if(a&&a.n!==1){
   const opciones=r.candidatos(forma(a.s,2))
   if(opciones.length>1)return 'Ese plural admite más de una definición.'
   if(opciones.length===1)a.s=opciones[0]
  }
  if(!a||!r.fichas.has(clave(a.s))&&!r.piezas.has(clave(a.s)))return null
  const {salida,ciclo,incompleto}=r.rutas(a.s,d)
  if(incompleto||ciclo)return 'Hay una cadena demasiado larga o circular. Necesito aclarar las relaciones antes de contar.'
  if(!salida.length)return 'Me falta saber cuántas unidades de '+(d?forma(d):'cada pieza')+' corresponden a cada '+a.s+'.'
  const relaciones=[...new Map(salida.map(x=>[x.factores.join('x')+' '+clave(x.s),x])).values()]
  if(relaciones.length>1)return 'Encontré varias relaciones para '+a.s+' · '+relaciones.slice(0,4).map(x=>x.factores.join(' × ')+' '+forma(x.s,2)).join(', ')+'. ¿Cuál uso?'
  const x=relaciones[0],multiplica=n=>x.factores.reduce((y,z)=>y===null?null:operar(y,'*',z),n)
  const total=multiplica(a.n)
  if(total===null)return 'La cantidad excede mi cálculo entero comprobable.'
  const prueba=[a.n,...x.factores].join(' × ')+' = '+total+'.'
  explicacion='Usé lo que me enseñaste · '+x.pruebas.join(' → ')+'. '+prueba
  ultimo={a,d:x.s}
  if(inversa){
   if(!total){borrar();return 'Con cero piezas por unidad no puedo deducir ese límite.'}
   const caben=Math.floor(disponibles/total),sobran=disponibles%total
   if(operar(caben,'*',total)!==disponibles-sobran){borrar();return 'No pude verificar la división.'}
   explicacion+=' '+caben+' × '+total+' + '+sobran+' = '+disponibles+'.'
   return 'Alcanza para '+contar(caben,a.s)+' y quedan '+contar(sobran,x.s)+'.'
  }
  if(juego){
   const pruebas=[1,2,3].map(k=>[k,multiplica(k)])
   if(pruebas.some(([,n])=>n===null)){borrar();return 'No pude comprobar todas las cantidades.'}
   return 'Podemos variar la cantidad. '+pruebas.map(([k,n])=>contar(k,a.s)+' → '+contar(n,x.s)).join(' · ')+'. Son ejemplos hipotéticos.'
  }
  return (simular?'En ese supuesto, ':'')+contar(total,x.s)+' para '+contar(a.n,a.s)+'. '+prueba
 }
 return {turno,borrar,retomar(calculo,fuentes){
  ultimo=calculo?{a:{...calculo.a},d:calculo.d}:null
  explicacion=fuentes
 }}
}
export {forma,clave,contar,cantidad,operar,descomponer,leccion,valido}

