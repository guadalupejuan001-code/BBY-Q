// Una lectura local reconstruye los participantes y su evidencia en cada consulta.
// Los sustantivos, nombres propios y valores proceden de las intervenciones.
import {ambiguo} from './semrespuesta72.mjs'
import {esColor,articulo,grupo,ahora,anterior,correccion} from './semlexico72.mjs'

const alguno=(xs,g)=>xs.some(x=>g.has(x.k))
const hay=(xs,k)=>xs.some(x=>x.k===k)
const unicos=xs=>[...new Set(xs)]
const uno=xs=>xs.length===1?xs[0]:null
const verbos=(xs,g)=>xs.some(x=>g.has(x.v))
const excluir=grupo('si salvo excepto quizas quiza podria probablemente posiblemente supongo imagino sospecho dicen nadie nunca jamas tampoco ni o')
const marco=new Set([...ahora,...anterior,...correccion,...grupo('mañana anoche tarde temprano final ultimo mas ya tambien siempre aun todavia solo realmente momento embargo')])
const cliticos=grupo('se me le les te nos lo la los las')
const enlaces=grupo('y e pero mientras sino')
const prepos=grupo('en a al de del por para con entre sobre bajo hacia desde hasta durante junto')
const indeterminado=grupo('alguien uno una alguno alguna otro otra ambos ambas ellos ellas cualquiera')
const funcional=new Set([...articulo,...marco,...prepos,...cliticos,...enlaces,...indeterminado,...grupo('ella yo tu que cual como cuando donde adonde quien no nada cada todo todos todas sin hay muy antes despues')])
const dice=grupo('decir contar comentar afirmar expresar opinar declarar explicar asegurar señalar reconocer escribir pensar')
const cesion=grupo('dar entregar pasar regalar devolver prestar dejar ceder vender')
const traslada=grupo('guardar colocar poner echar tirar colgar dejar llevar pasar mover trasladar meter esconder depositar transportar introducir ocultar sacar retirar quitar')
const adquiere=grupo('recibir conseguir comprar adquirir obtener recoger')
const tenencia=grupo('tener traer llevar conservar guardar dejar')
const buscar=grupo('estar quedar encontrar buscar mirar hallar localizar guardar poner dejar colocar')
const elige=grupo('elegir escoger seleccionar comprar llevar quedar')
const rumbo=grupo('viajar ir volver regresar mudarse partir desplazarse')
const rel=grupo('madre padre hijo hija hermano hermana tio tia abuela abuelo nieto nieta sobrina sobrino prima primo')
const adjetivos=grupo('oval ovalada ovalado ovalo circular circulo redondo redonda cuadrado cuadrada rectangular rectangulo triangular triangulo')
const favorito=grupo('preferido preferida favorito favorita predilecta predilecto')
const propio=x=>x&&/^\p{Lu}/u.test(x.t)&&!funcional.has(x.k)
const pron=x=>x?.k==='ella'||x?.t.toLowerCase()==='él'
const femenino=grupo('ella la una otra esta esa madre hermana hija abuela tia prima sobrina')
const masculino=grupo('el lo un uno otro este ese padre hermano hijo abuelo tio primo sobrino')
const genero=x=>femenino.has(x?.k)?'f':masculino.has(x?.k)?'m':null
const pista=x=>x.k.endsWith('a')?'f':x.k.endsWith('o')?'m':null
const llave=x=>x.raiz.replace(/isim([oa])$/u,'$1')
const participios=new Map()
for(const v of new Set([...traslada,...adquiere,...cesion,...elige,...tenencia,...dice,...rumbo,...grupo('reservar cancelar anular cambiar confundir equivocar pedir preferir perder llamar dormir romper')])){
 participios.set(v.slice(0,-2)+(v.endsWith('ar')?'ado':'ido'),v)
}
for(const [p,v] of Object.entries({puesto:'poner',dicho:'decir',roto:'romper',vuelto:'volver',elegido:'elegir',devuelto:'devolver'}))participios.set(p,v)

function predicado(xs){
 for(const [i,x] of xs.entries()){
  if(x.k==='esta'&&x.t.toLowerCase()==='esta'&&marco.has(xs[i+1]?.k)||xs[i-1]?.k==='de')continue
  if(!x.forma||funcional.has(x.k)&&!['hay','esta'].includes(x.k))continue
  if(propio(x)&&(i||xs[i+1]?.forma||cliticos.has(xs[i+1]?.k))&&xs[i+1]?.k!=='que')continue
  const n=xs[i+1]
  if(x.v==='haber'&&participios.has(n?.k))return {i,j:i+1,v:participios.get(n.k)}
  if((x.v==='acabar'||x.v==='ir')&&['de','a'].includes(n?.k)&&xs[i+2]?.v)
   return {i,j:i+2,v:xs[i+2].v,plan:x.v==='ir'}
  return {i,j:i,v:x.v}
 }
 return null
}
function segmentos(s,leer){
 const partes=[]
 for(const trozo of s.split(/[,;:]/u)){
  const xs=leer(trozo)
  let inicio=0
  for(let i=0;i<xs.length;i++){
   if(!enlaces.has(xs[i].k))continue
   // Un par de nombres coordinados comparte sujeto. Un verbo nuevo o
   // un determinante abre otra predicación o un segundo objeto.
   if(xs[i].k==='pero'||predicado(xs.slice(inicio,i))||articulo.has(xs[i+1]?.k)||prepos.has(xs[i+1]?.k)||xs[i+1]?.k==='otra'){
    if(i>inicio)partes.push(xs.slice(inicio,i))
    inicio=i+1
   }
  }
  if(inicio<xs.length)partes.push(xs.slice(inicio))
 }
 return partes
}
function registrarPersonas(partes){
 const personas=new Map()
 for(const {f,xs} of partes){
  for(const [i,x] of xs.entries()){
   if(!propio(x)||i===0&&x.forma&&!xs[1]?.forma&&!cliticos.has(xs[1]?.k))continue
   const ant=xs[i-1]
   if(ant?.k==='en'||ant?.k==='hacia')continue
   const g=genero(ant)??(xs[i+1]?.v==='ser'&&genero(xs[i+2]))??null
   const p=personas.get(x.k)
   if(!p)personas.set(x.k,{x,f,g:g||null})
   else if(g)p.g=g
  }
 }
 return personas
}
function resolverPersona(x,personas,f){
 if(!pron(x))return personas.get(x?.k)
 const posibles=[...personas.values()].filter(p=>p.f.i<=f.i)
 const g=genero(x)
 const candidatas=posibles.filter(p=>!p.g||p.g===g)
 if(candidatas.length===1)return candidatas[0]
 // La terminación de un nombre es un indicio débil. Solo se contrasta
 // si hay dos candidatos y sus indicios de concordancia son opuestos.
 if(candidatas.length===2&&candidatas.every(p=>p.g||pista(p.x)))
  return uno(candidatas.filter(p=>(p.g||pista(p.x))===g))
}
const vacio=grupo('de del color forma material muy bastante completamente tipo')
function rasgos(xs){
 return xs.filter(x=>!articulo.has(x.k)&&!indeterminado.has(x.k)&&
   !vacio.has(x.k)&&!marco.has(x.k)&&x.n===null)
}
function coincide(o,atributos){
 return atributos.length&&atributos.every(x=>[o.nucleo,o.color,o.material,o.forma,...o.rasgos].some(t=>t?.raiz===x.raiz))
}
function atributo(o,x,tipo){
 if(!x)return
 o.rasgos.push(x)
 if(tipo)o[tipo]=x
 else if(esColor(x))o.color=x
 else if(adjetivos.has(x.raiz))o.forma=x
}
function describir(o,xs){
 const i=xs.findIndex(x=>x.k==='de')
 const t=xs.find(x=>['forma','material','color'].includes(x.k))
 for(const x of rasgos(xs)){
  if(propio(x)&&i>=0){o.dueno=x;continue}
  atributo(o,x,t?.k??(i>=0&&xs.indexOf(x)>i?'material':null))
 }
}
function objeto(ctx,xs,f,g){
 const a=rasgos(xs)
 if(!a.length){
  const candidatos=ctx.objetos.filter(o=>g&&(!o.g||o.g===g))
  return uno(candidatos)
 }
 if(a.length>6||a.some(x=>prepos.has(x.k)||x.k==='que'))return null
 const mismo=ctx.objetos.filter(o=>coincide(o,a))
 const nuevo=['un','una','otro','otra','uno'].includes(xs[0].k)
 if(mismo.length&&!nuevo)return uno(mismo)
 const elipsis=xs[1]?.k==='de'||['uno','otra','otro'].includes(xs[0].k)||esColor(a[0])||adjetivos.has(a[0].k)
 const cabeza=elipsis?ctx.clase:a[0]
 if(!cabeza)return null
 const o={nucleo:cabeza,g:genero(xs[0])||g,rasgos:[],filas:[f]}
 describir(o,elipsis?xs:xs.slice(xs.indexOf(cabeza)+1))
 ctx.objetos.push(o)
 ctx.clase=cabeza
 return o
}
function identidad(ctx,xs,f,anterior){
 const nombres=xs.filter(x=>propio(x)&&ctx.personas.has(x.k))
 const verbo=xs.findIndex(x=>['llamar','decir'].includes(x.v)||['apodan','apoda'].includes(x.k))
 const indirecto=hay(xs,'a')&&verbo>0&&(!hay(xs,'que')||xs.findIndex(x=>x.k==='que')<verbo)
 if(indirecto||anterior?.alias&&hay(xs,'a')&&!hay(xs,'que')){
  const real=xs.slice(0,verbo<0?xs.length:verbo).filter(propio).at(-1)??anterior?.nombre
  const alias=verbo<0?nombres[1]:xs.slice(verbo+1).find(propio)
  if(real&&alias&&real!==alias)ctx.alias.push({real,alias,f})
  return {alias:true,nombre:real}
 }
 const r=xs.findIndex((x,i)=>rel.has(x.k)&&(xs[i+1]?.k==='de'||xs[i-1]?.k==='un'))
 if(r>=0&&nombres.length===2){
  const [a,b]=nombres
  const inverso=xs[r+1]?.k==='de'&&xs.indexOf(a)<r
  if(inverso||xs.some(x=>x.v==='tener'||x.v==='ser'))
   ctx.vinculos.push({a:inverso?b:a,b:inverso?a:b,r:xs[r],f})
 }
}
function leerParte(ctx,xs,f,ant){
 const {personas}=ctx
 const prev=!hay(xs,'no')&&identidad(ctx,xs,f,ant)
 if(prev)return prev
 const p=predicado(xs)
 if(!p&&!ant?.coord)return {nombre:xs.filter(propio).at(-1),alias:ant?.alias&&!xs.some(propio)}
 const {i,j,v,plan}=p??{i:0,j:-1,v:ant.v}
 const iz=xs.slice(0,i),der=xs.slice(j+1)
 const nombres=iz.filter(x=>propio(x)||pron(x))
 const sujeto=uno(nombres)
 const agente=resolverPersona(sujeto,personas,f)??(!p?ant.agente:null)
 const hechos={v,agente,coord:true,nombre:xs.filter(propio).at(-1)}
 const neg=hay(iz,'no')
 if(neg&&iz[0]?.k==='para'&&hay(iz,'que')&&cliticos.has(iz.at(-1)?.k)&&traslada.has(v))return leerParte(ctx,xs.slice(i-1),f,null)
 if(neg||['cancelar','anular','equivocar','confundir'].includes(v)){
  if(hay(xs,'ya')||alguno(xs,favorito))ctx.preferencia=null
  if(rumbo.has(v)||['cancelar','anular','equivocar','confundir'].includes(v))ctx.destino=null
  return null
 }
 if(dice.has(v)&&hay(der,'que')){
  ctx.acciones.push({v,agente,der,f})
  return hechos
 }
 if(alguno(xs,favorito)||v==='preferir'||hay(xs,'numero')&&hay(xs,'uno')&&v==='pasar'){
  const lado=v==='preferir'||alguno(iz,favorito)?der:iz
  const final=lado.findIndex(x=>['por','sobre','entre'].includes(x.k))
  const valor=rasgos(lado.slice(0,final<0?lado.length:final)).at(-1)
  // Una persona mencionada sin identificar no equivale al hablante.
  if(sujeto&&!agente){ctx.preferencia=null;return hechos}
  if(valor)ctx.preferencia={valor,f,agente,tema:rasgos(lado===der?iz:der).filter(x=>!favorito.has(x.k))}
  return hechos
 }
 if(rumbo.has(v)&&!plan||v==='cambiar'&&hay(der,'destino')){
  const d=der.findIndex(x=>['a','al','hacia','por'].includes(x.k))
  if(d>=0&&propio(der[d+1]))ctx.destino={valor:der[d+1],agente,f}
  return hechos
 }
 if(plan&&v!=='devolver')return null
 if(v==='quedar'&&hay(iz,'se')&&['dormido','dormida','frito','frita'].includes(der[0]?.k)){
  ctx.acciones.push({v:'dormir',agente,der:[],f})
  return hechos
 }
 ctx.acciones.push({v,agente,der,f})
 const estado=v==='ser'||v==='estar'
 const loc=der.findIndex(x=>['a','al','en','sobre','bajo','hacia','por','para','desde','durante'].includes(x.k))
 let nominal=estado?iz:der.slice(0,loc<0?der.length:loc)
 const lugar=loc>=0?der.slice(loc+1):[]
 const cl=iz.filter(x=>['lo','la'].includes(x.k)).at(-1)
 if(estado){
  if(sujeto||alguno(iz,indeterminado))return hechos
  nominal=iz.filter(x=>!marco.has(x.k))
 }else if(!traslada.has(v)&&!cesion.has(v)&&!tenencia.has(v)&&!adquiere.has(v)&&!elige.has(v)&&!['haber','reservar'].includes(v))return hechos
 if(nominal[0]?.n>1&&nominal[1])ctx.clase=nominal[1]
 if(v==='pasar'&&alguno(nominal,grupo('rato tiempo dia noche hora minuto')))return hechos
 if(cl&&nominal[0]?.k==='de')nominal=[]
 if(cl&&iz.length>=3&&!marco.has(iz[1].k)&&!cliticos.has(iz[1].k)&&iz.at(-1)===cl&&articulo.has(iz[0].k)&&!nominal.length)nominal=iz.slice(0,-1)
 if(hay(nominal,'cada')||hay(nominal,'que')||nominal.some(x=>x.n>1))return hechos
 if(v==='tener'&&hay(der,'forma')){
  const o=objeto(ctx,iz,f)
  if(o)describir(o,der)
  return hechos
 }
 if(v==='quedar'&&nominal[0]?.k==='con')nominal=nominal.slice(1)
 if(!nominal.length&&!cl)return hechos
 const o=objeto(ctx,nominal,f,genero(cl))
 if(!o)return hechos
 o.filas.push(f)
 if(agente)o.filas.push(agente.f)
 if(estado&&loc<0)describir(o,der)
 if(agente&&(adquiere.has(v)||tenencia.has(v))){
  o.titular=agente.x
  if(!o.origen&&!xs.some(x=>['prestad','alquilad'].some(t=>x.k.startsWith(t))))o.origen=agente.x
 }
 if(elige.has(v)||plan)ctx.elegido=o
 if(['sacar','retirar','quitar'].includes(v))o.lugar=null
 if(loc>=0){
  const prep=der[loc].k
  const mencionado=ant?.nombre&&personas.get(ant.nombre.k)
  const local=pron(lugar[0])&&mencionado&&ant.agente&&mencionado!==ant.agente
  const destino=resolverPersona(lugar[0],local?new Map([[mencionado.x.k,mencionado]]):personas,f)
  if(cesion.has(v)&&prep==='a'&&(propio(lugar[0])||pron(lugar[0])||alguno(lugar,indeterminado))){
   o.titular=destino?.x??null
   o.lugar=null
   if(destino)o.filas.push(destino.f)
  }else if((estado||traslada.has(v)||['haber','reservar','tener'].includes(v))&&['a','al','en','sobre','bajo','hacia'].includes(prep)){
   o.lugar=alguno(lugar,grupo('otro otra algun alguna ahi alli'))?null:rasgos(lugar)[0]
   if(v==='reservar'&&hay(lugar,'de'))ctx.reserva=o
  }
 }
 return hechos
}

function consultar(ctx,q,prueba){
 const {objetos,acciones,vinculos,personas}=ctx
 const dar=(x,fs,metodo)=>x?prueba(unicos(fs).sort((a,b)=>a.i-b.i||a.j-b.j),metodo,x.t,.61):null
 const duda=(fs,texto)=>ambiguo(unicos(fs).map(f=>({turno:f.i,clausula:f.j,contenido:f.s,metodo:'referencias compatibles'})),texto)
 const quien=hay(q,'quien'),donde=hay(q,'donde')||hay(q,'adonde')
 const nombre=q.find(x=>personas.has(x.k))
 const persona=nombre??resolverPersona(q.find(pron),personas,{i:Infinity})?.x
 const mismo=p=>p?.x?.k===persona?.k
 const parentesco=q.find(x=>rel.has(x.k))
 if(parentesco&&persona){
  const filas=vinculos.filter(r=>r.r.k===parentesco.k&&r.b.k===persona.k)
  if(filas.length===1)return dar(filas[0].a,[filas[0].f],'vínculo familiar')
 }
 if(hay(q,'nombre')||hay(q,'como')&&q.some(x=>x.v==='llamar')){
  const accion=acciones.filter(a=>a.agente&&q.some(x=>x.v===a.v||x.v==='dejar'&&a.v==='prestar')&&rasgos(a.der).some(t=>hay(q,t.k)))
  const apodo=nombre??uno(accion)?.agente.x
  const par=uno(ctx.alias.filter(a=>a.alias.k===apodo?.k))
  if(par)return dar(par.real,[par.f,...accion.map(a=>a.f)],'identidad y acción')
 }
 if(alguno(q,favorito)||q.some(x=>x.v==='preferir'||x.v==='gustar'&&hay(q,'mas'))){
  const p=ctx.preferencia
  if(p&&mismo(p.agente)&&(!p.tema.length||!alguno(q,favorito)||p.tema.some(x=>hay(q,x.k))))return dar(p.valor,[p.f],'preferencia declarada')
 }
 if((donde||hay(q,'ciudad')||hay(q,'destino'))&&ctx.destino&&mismo(ctx.destino.agente)&&
    (verbos(q,rumbo)||hay(q,'destino')||hay(q,'ciudad')&&verbos(q,buscar)))
  return dar(ctx.destino.valor,[ctx.destino.f],'destino declarado')
 const habla=verbos(q,dice)||hay(q,'parecio')||hay(q,'parece')
 const verbo=q.find(x=>x.forma&&!funcional.has(x.k)&&!propio(x)&&x.v!=='haber')
 const candidatos=acciones.filter(a=>habla?dice.has(a.v):a.v===verbo?.v)
 if(quien&&verbo?.v!=='tener'&&candidatos.length&&(habla||!alguno(q,grupo('a de con')))){
  const gerundio=q.findIndex(x=>x.k.endsWith('iendo')||x.k.endsWith('ando'))
  const filtro=q.slice(q.findIndex(x=>x.k==='quien')+1,gerundio<0?q.length:gerundio).filter(x=>!funcional.has(x.k)&&!x.forma&&!x.v&&!['parecio','parece','mucho','demasiado','muy'].includes(x.k))
  const opciones=candidatos.filter(a=>filtro.every(x=>a.der.some(t=>llave(t)===llave(x))))
  if(opciones.length&&opciones.every(a=>a.agente)&&unicos(opciones.map(a=>a.agente.x.k)).length===1){
   const a=opciones[0]
   return dar(a.agente.x,[a.agente.f,a.f],habla?'autor de una declaración':'agente de una acción')
  }
  if(opciones.length&&personas.size>1)return duda(opciones.map(a=>a.f),'¿Quién realizó la acción?')
 }else if(persona&&hay(q,'que')&&['pedir','comer','cenar','elegir','comprar','leer','preparar','escribir','tocar'].includes(verbo?.v)){
  const a=uno(candidatos.filter(a=>mismo(a.agente)))
  if(a)return dar(uno(rasgos(a.der)),[a.agente.f,a.f],'objeto de una acción')
 }
 const color=hay(q,'color')
 const material=hay(q,'material')||alguno(q,grupo('hecho hecha fabricado fabricada elaborado elaborada'))
 const forma=hay(q,'forma')
 const propietario=quien&&(hay(q,'de')||hay(q,'pertenece')||hay(q,'dueno')||hay(q,'duena'))
 const receptor=quien&&(verbos(q,tenencia)||verbos(q,elige)||alguno(q,grupo('manos pido recibio')))
 const localizar=donde&&verbos(q,buscar)||hay(q,'ciudad')&&hay(q,'reserva')
 if(!color&&!material&&!forma&&!propietario&&!receptor&&!localizar)return null
 const claves=q.filter(x=>!funcional.has(x.k)&&!['color','material','forma'].includes(x.k)&&objetos.some(o=>coincide(o,[x])))
 const opciones=objetos.filter(o=>coincide(o,claves))
 let o=uno(opciones)
 if(!claves.length&&hay(q,'reserva'))o=ctx.reserva
 if(!claves.length&&(verbos(q,elige)||propietario)&&!q.some(x=>!funcional.has(x.k)&&!x.v&&!['material','forma','color','hecha','hecho'].includes(x.k)))o=ctx.elegido
 if(!o&&!claves.length)return null
 if(!o&&opciones.length>1&&localizar&&opciones.every(x=>!x.lugar))return null
 if(!o&&opciones.length>1)return duda(opciones.flatMap(x=>x.filas),'¿Qué objeto te interesa entre los que comparten el rasgo «'+claves[0].t+'»?')
 if(!o)return null
 if(receptor&&o.titular===null)return duda(o.filas,'¿Quién recibió el objeto?')
 const x=color&&!quien?o.color:material?o.material:forma?o.forma:localizar?o.lugar:propietario&&!hay(q,'manos')?o.dueno??o.origen:o.titular??o.dueno
 if(!x&&localizar&&o.lugar===null)return duda(o.filas,'¿Dónde quedó el objeto tras el traslado?')
 return dar(x,o.filas,localizar?'ubicación del objeto':quien?'participante vinculado al objeto':'atributo del objeto')
}
export function participantes72(filas,q,{leer,prueba}){
 if(!filas.length||filas.length>24||q.length>48||!alguno(q,grupo('quien que cual donde adonde como'))||
  alguno(q,grupo('no cuando cuantos cuantas cuanto cuanta primero primera antes despues anterior inicialmente si segun')) )return null
 const partes=[]
 for(const f of filas){
  if(f.s.length>1200)return null
  const trozos=segmentos(f.s,leer)
  if(trozos.some(xs=>xs.some((x,i)=>excluir.has(x.k)&&!(x.k==='dicen'&&xs[i-1]?.k==='que'))))continue
  for(const xs of trozos){
   if(xs.length>40||partes.length>=64)return null
   partes.push({f,xs})
  }
 }
 const ctx={personas:registrarPersonas(partes),objetos:[],acciones:[],alias:[],vinculos:[]}
 let anterior,previa
 for(const {xs,f} of partes){
  anterior=leerParte(ctx,xs,f,previa===f?anterior:null)
  previa=f
 }
 return consultar(ctx,q,prueba)
}
