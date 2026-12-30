// Las coordinaciones comparten el predicado, pero conservan sus sujetos,
// sus complementos y la procedencia de las afirmaciones por separado.
import {leer,nombre} from './baseEventoContextual73.mjs'
import {articulo,grupo,esColor} from './semlexico72.mjs'

export const forma=xs=>xs.map(t=>t.t).join(' ')
export const clave=xs=>xs.map(t=>t.k).join(' ')
export const dias=grupo('lunes martes miercoles jueves viernes sabado domingo')
export const meses=grupo('enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre')
export const tiempo=t=>dias.has(t.k)||meses.has(t.k)||/^(hoy|ayer|mañana|anoche|ahora|despues|actualmente)$/.test(t.k)
const funcional=grupo('de del a al en sobre para por con desde como ya solo unica unico solamente exclusivamente que cuando me te se le les nos lo muy tambien actualmente ahora luego finalmente despues aun por hoy ayer mañana')
const pronombre=grupo('ella ellas ellos aquel aquello esto eso yo tu nosotros alguien alguno cualquiera quien cual donde que cuando')
export const propio=t=>!!t&&nombre(t)&&!tiempo(t)&&!funcional.has(t.k)&&!pronombre.has(t.k)
const preps=grupo('a al ante para por en de del desde sobre hasta hacia sin con como')
const vacios=grupo('otro otra otros otras alguien algo ninguno ninguna cualquiera unos unas uno nadie nada distinto distinta diferente diferentes cualquiera algun alguna algunos algunas ambas ambos desconocido desconocida pendiente indeterminado indeterminada nuevo nueva posible posibilidad incierto incierta mismo misma indefinido indefinida persona personas gente cosa cosas opcion dato')
const particula=grupo('en de a al hacia para con la el las los un una')
export const indefinido=xs=>xs.some(t=>vacios.has(t.k))||
 /(?:^| )una? de |(?:^| )(?:o|ni|sin|ningun|no|nunca|quiza|quizas|si|quizas|varios|varias|dos|ambos|solo|sola|unico|unica)(?: |$)/.test(clave(xs))
export const contenido=xs=>xs.filter(t=>!articulo.has(t.k)&&!funcional.has(t.k))
export const nucleo=xs=>clave(contenido(xs))
export function limpio(xs){
 let i=0
 while(i<xs.length&&particula.has(xs[i].k))i++
 return xs.slice(i)
}
const falsoVerbo=grupo('de se a al el la las los en para cuando antes como si te tu mi su yo hoy le les me este esta ese esa uno una ambos ambas')
export function predicado(xs,i){
 const t=xs[i]
 if(t?.k==='esta'&&/á$/iu.test(t.t))return true
 if(!t||falsoVerbo.has(t.k)||i&&propio(t)||esColor(t))return false
 const previo=xs[i-1]?.k
 const clitico=/^(?:la|las|lo|los)$/.test(previo)&&i>=2&&!preps.has(xs[i-2].k)&&!articulo.has(xs[i-2].k)
 if(articulo.has(previo)&&!clitico&&!/^(?:es|era|sera|son|esta|estan)$/.test(t.k)||preps.has(previo))return false
 if(!t.forma&&xs.slice(i+1).some(z=>z.v==='ser'&&z.forma))return false
 return !!t.forma||t.v!==t.k&&/(?:ado|ido|ando|iendo)$/.test(t.k)
}
const atribuir=grupo('decir afirmar asegurar comunicar confirmar anunciar indicar informar mostrar declarar escribir señalar sostener explicar aclarar advertir contar poner registrar apuntar especificar decidir')
const fuenteNominal=grupo('figura figuran consta constan aparece aparecen reza rezan consta apunta apuntan registra registran detalla detallan especifica especifican señala señalan sostiene sostienen aclara aclaro corrige corrigen')
const esFuente=t=>!!t&&(atribuir.has(t.v)||fuenteNominal.has(t.k))
const incerteza=/(?:^| )(?:si|dudo|quiza|quizas|posible|posiblemente|probablemente|creo|creia|sospecho|pienso|supongo|puede|podria|parece|imagino|posibilidad|desconozco|ignoro|ni idea|tal vez|no (?:se|recuerdo|sabemos|conozco|estoy|han decidido|he decidido)|sin confirmar|por decidir|entre .+ y)(?: |$)/
const baja=/(?:^| )(?:retiro|retira|retiraron|retiro|anul[oa]|anularon|desmient[eo]|descart[oa]|olvida|equivo(?:co|que|caron)|errata|errone[oa]s?|error|mal|fals[oa]|incorrect[oa]|invalidado|invalidada|confundi[o]?|rectifico|corrijo|corrigio|corrigen|correccion)(?: |$)/
const actual=/(?:^| )(?:en realidad|ahora|actualmente|al final|finalmente|definitiv[oa]|confirmad[oa]|confirm[oa]|aclar[oa]|comprobe|verifique|definitivamente|en su lugar|sino|correccion|rectifico|corrijo|resulta que|acabe|acabo|termino|termine)(?: |$)/
const auxiliar=grupo('ha han he hemos habia habian hayas has')
const extra=grupo('si no ya le lo los se les me te nos tambien solo ahora aun despues finalmente luego hoy antes entonces')
function delante(xs){
 let i=0
 while(i<xs.length){
  if(xs[i].k==='al'&&xs[i+1]?.k==='final'||xs[i].k==='en'&&xs[i+1]?.k==='realidad')i+=2
  else if(extra.has(xs[i].k)||auxiliar.has(xs[i].k))i++
  else break
 }
 return xs.slice(i)
}
function sujetos(xs){
 while(xs.length&&(extra.has(xs.at(-1).k)||auxiliar.has(xs.at(-1).k)||xs.at(-1).k==='la'))xs=xs.slice(0,-1)
 return delante(xs)
}
function dividir(xs){
 const partes=[[]]
 for(const t of xs){
  if(t.k==='y'||t.k==='e')partes.push([])
  else partes.at(-1).push(t)
 }
 return partes.filter(p=>p.length)
}
// «Respectivamente» aporta un orden. Sin ese operador dos listas del
// mismo tamaño no bastan para emparejar personas con valores por índice.
function correspondencia(s){
 if(!/\brespectivamente\b/iu.test(s))return null
 const xs=leer(s.replace(/,?\s*respectivamente\b/iu,'').replace(/,/gu,' y '))
 const p=xs.findIndex((t,i)=>predicado(xs,i))
 if(p<3||xs.length>70)return []
 const a=dividir(xs.slice(0,p)),b=dividir(xs.slice(p+1))
 if(a.length<2||a.length!==b.length||a.some(indefinido)||b.some(indefinido))return []
 const prep=b[0][0]
 return a.map((sujeto,j)=>[...sujeto,xs[p],...preps.has(prep.k)&&!preps.has(b[j][0].k)?[prep]:[],...b[j]])
}
function fuentes(xs){
 return dividir(xs).map(x=>nucleo(x)||clave(x))
}
function corte(xs){
 const nexo=xs.findIndex((t,i)=>i>0&&/^(?:y|e|pero|aunque|sino)$/.test(t.k))
 if(nexo<0)return -1
 const a=xs.slice(0,nexo)
 // Conservar el sujeto coordinado de un verbo o de una atribución.
 if(a.some((t,i)=>predicado(a,i)||esFuente(t))||baja.test(clave(a)))return nexo
 const resto=xs.slice(nexo+1)
 const j=corte(resto)
 return j<0?-1:nexo+1+j
}
function* separar(s){
 const pares=correspondencia(s)
 if(pares){
  for(const xs of pares)yield {xs,origen:[]}
  return
 }
 // Una atribución antepuesta es parte de la cláusula siguiente.
 let origen=[]
 for(const parte of s.split(/[,;:]/u)){
  let xs=leer(parte)
  if(!xs.length)continue
  if(xs[0].k==='segun'&&xs.length<=8&&!xs.some((t,i)=>i&&predicado(xs,i))){
   origen=fuentes(xs.slice(1));continue
  }
  while(xs.length){
   const i=corte(xs)
   yield {xs:i<0?xs:xs.slice(0,i),origen}
   if(i<0)break
   if(xs[i].k==='sino')yield {xs:[xs[i]],origen:[]}
   xs=xs.slice(i+1)
  }
  origen=[]
 }
}
function atribucion(xs,origen){
 if(origen.length)return {origen,xs}
 const i=xs.findIndex((t,i)=>esFuente(t)&&(!articulo.has(xs[i-1]?.k)||i>=2&&xs[i-1].k==='la')&&
   (!preps.has(xs[i-1]?.k)||xs[i-2]?.v==='acabar')&&(!propio(t)||!i))
 if(i<0||i>=xs.length-1)return {origen,xs}
 const que=xs[i+1]?.k==='que'
 if(!que&&xs[i].v==='decidir')return {origen,xs}
 const emisor=sujetos(xs.slice(0,i))
 const predice=xs[i].v==='poner'||xs[i].v==='mostrar'
 if(!que&&(!emisor.length&&!fuenteNominal.has(xs[i].k)||predice&&xs[0].k!=='en'&&!xs.some(t=>t.k==='como')))return {origen,xs}
 const cuerpo=xs.slice(i+(que?2:1))
 const autoridad=/^(?:aclaro|aclara|corrige)$/.test(xs[i].k)
 return {origen:fuentes(emisor),xs:cuerpo,autoridad,atributo:true}
}
function repetir(xs,ant){
 if(!ant?.v||xs.length<2||ant.origen.length)return null
 let i=xs.findIndex((t,i)=>i&&(/^(?:en|a|al|para|por)$/.test(t.k)||articulo.has(t.k)))
 if(i<0&&propio(xs[0])&&xs.length>=2)i=1
 if(i<0&&articulo.has(xs[0].k)&&xs.length>2&&ant.v.v==='ser')i=2
 if(i<0)return null
 return {sujeto:xs.slice(0,i),v:ant.v,objeto:xs.slice(i),paralela:true}
}
function marco(xs,ant){
 const i=xs.findIndex((t,i)=>predicado(xs,i))
 if(i<0)return repetir(xs,ant)??{sujeto:[],v:null,objeto:xs}
 let j=i
 if(auxiliar.has(xs[i].k)&&xs[i+1]&&xs[i+1].k!==xs[i+1].v)j++
 if(xs[j]?.v==='acabar'&&xs[j+1]?.k==='de'&&xs[j+2])j+=2
 if(xs[j]?.v==='acabar'&&xs[j+1]?.v!==xs[j+1]?.k)j++
 const v=xs[j],sujeto=sujetos(xs.slice(0,i)),objeto=xs.slice(j+1)
 return {sujeto,v,objeto,primera:xs[i].forma?.persona===1}
}
export function analizarLigadura73(filas){
 const registros=[]
 let anterior=null,revision=false
 for(const f of filas){
  let local=null
  for(const parte of separar(f.s)){
   const ts=parte.xs,k=clave(ts)
   const {xs,origen,autoridad,atributo}=atribucion(ts,parte.origen)
   const p=marco(xs,atributo?null:local)
   // Restituir sólo el núcleo nominal compartido por dos sintagmas.
   if(local?.v?.v==='ser'&&p.v?.v==='ser'&&p.sujeto.length===2&&
     esColor(p.sujeto[1])&&esColor(local.sujeto.at(-1))&&local.sujeto.length>2){
    p.sujeto=[...local.sujeto.slice(0,-1),p.sujeto[1]]
   }
   const retira=baja.test(k)&&!/(?:^| )no (?:es|era|fue|hay|cometi|me|se) /.test(k)
   const dudosa=incerteza.test(k)
   const negada=/(?:^| )(?:no|nunca|jamas|tampoco|ni)(?: |$)/.test(k)
   const actualiza=(actual.test(k)&&!origen.length)||!!autoridad
   const r={...p,f,xs,ts,k,origen,retira,dudosa,negada,actualiza,atributo,revision}
   if(p.paralela&&local)r.coordinada=local
   if(registros.length>96)return []
   // Sólo se hereda un sujeto tácito si se repite la acción inmediatamente.
   if(p.v&&!p.sujeto.length&&p.v.v===anterior?.v?.v&&anterior.sujeto.length&&
     !negada&&(!p.v.forma||p.v.forma.persona===3)&&!p.objeto.some(propio)){
    r.sujeto=anterior.sujeto
    r.apoyo=anterior.f
   }
   registros.push(r)
   if(retira||actualiza&&xs.length<=2)revision=true
   else if(!dudosa&&p.v)revision=false
   if(!retira&&!dudosa&&!negada&&p.v){anterior=r;local=r}
  }
 }
 return registros
}
