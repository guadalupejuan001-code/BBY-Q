// Propuestas de lectura pura. Cada operación exige que el número venga unido
// a su medida. Las existencias se consultan en el relato, nunca en el plan.
import {norm} from './lengua56.mjs'
import {cantidad56} from './numero56.mjs'
import {clave,contar,forma,operar,valido} from './conexiones57.mjs'

const limpio=s=>typeof s==='string'&&s.length<=500&&!/[\d][.,]\d|[-−+%=/]/u.test(s)
 &&!/\b(?:no|ni|quiza|quizas|tal vez|creo|supongo|aproximadamente|casi|alrededor|excepto|algunos|menos de|mas de|al menos|entre otros|mitad|doble|triple|en vez de|dijo|dice|parece|sin contar)\b/u.test(norm(s))
const entero=n=>Number.isSafeInteger(n)&&n>=0
const igual=(s,d)=>clave(s)===clave(d)||norm(forma(s,2))===norm(forma(d,2))
const duda=texto=>({tipo:'proporcion',duda:texto,bloquear:true})
function cuenta(a,op,b){
 if(!entero(a)||!entero(b)||(op==='/'&&!b))return null
 const x=BigInt(a),y=BigInt(b)
 const exacto=op==='*'?x*y:op==='+'?x+y:op==='-'?x-y:x%y===0n?x/y:null
 if(exacto===null||exacto<0n)return null
 const n=operar(a,op,b)
 return entero(n)&&BigInt(n)===exacto?n:null
}
function evidencia(tipo,unidad,n,fuentes,operacion,texto){
 if(!entero(n)||!valido(unidad))return null
 return {tipo:'proporcion',clave:tipo+'/'+clave(unidad)+'/'+n,fuentes:[...new Set([...fuentes,operacion])],
  criterios:[tipo,'cantidades con unidades compatibles','aritmética entera verificada'],
  respuesta:(texto??contar(n,unidad)+'.')+' '+operacion,verificado:true}
}
// Una cantidad en cifras o escrita con palabras y el sustantivo al que se refiere.
function pares(t){
 const palabras=t.split(' '),lista=[]
 for(let i=0;i<palabras.length;i++){
  if(cantidad56(palabras[i])===null&&palabras[i]!=='ciento')continue
  for(let j=Math.min(i+9,palabras.length-1);j>i;j--){
   const n=cantidad56(palabras.slice(i,j).join(' ')),s=palabras[j]
   if(!entero(n)||!valido(s)||/^(?:de|del|al|para|por|con|el|la|las|los|mis|sus|y|o|en|a|cada)$/.test(s))continue
   lista.push({n,s,i,j});i=j;break
  }
 }
 return lista
}
function objetivo(textos,unidad,condicion){
 const vistos=[]
 for(const f of textos){
  if(!condicion.test(f.t))continue
  for(const x of pares(f.t))if(igual(x.s,unidad))vistos.push({...x,fuente:f.original})
 }
 return new Set(vistos.map(x=>x.n)).size===1?vistos[0]:null
}
// Si la pregunta incluye su propia cantidad, un dato anterior no sirve para
// tapar una incompatibilidad de unidades o elegir entre dos cantidades.
function cantidadPedida(preg,unidad,datos,condicion){
 const xs=pares(preg.t)
 if(!xs.length)return objetivo(datos,unidad,condicion)
 return xs.length===1&&igual(xs[0].s,unidad)?{...xs[0],fuente:preg.original}:null
}
function ocupacion(datos,preg,destino){
 const opciones=[]
 const personas=/^(?:gente|personas|asistentes|ocupantes)$/.test(destino)
 const real=/\b(?:se sento|se sentaron|se acomodaron|ocuparon|asistieron|entraron|viajaron|hubo|habia|asistio|fueron|se usaron|se colocaron)\b/.test(preg.t)
 if(!real&&!/\b(?:caben|pueden|podrian|capacidad|cabria|cabrian|entran|espacio|sitio)\b/.test(preg.t))return opciones
 for(const f of datos){
  const a=f.t.match(/(?:^| )(?:en |por )?cada (\p{L}+) (?:tiene (?:sitio|espacio|capacidad) para|admite hasta|caben|hay lugar para|pueden (?:entrar|viajar|sentarse)|tiene capacidad de) (.+)$/u)
  if(!a)continue
  const medidas=pares(a[2]);if(medidas.length!==1||medidas[0].i!==0)continue
  const {s,n}=medidas[0]
  if(!(igual(s,destino)||personas&&/^(?:persona|plaza|asiento|lugar|silla|butaca)$/.test(clave(s))))continue
  const llenas=/\b(?:llenos|llenas|completas|completos|por completo|se llenaron|lleno del todo|hasta el tope|al maximo|en su totalidad|totalmente)\b/
  const u=cantidadPedida(preg,a[1],datos,real?llenas:/(?:^| )\S+/)
  const sitio=preg.t.match(/ en (?:el|la|mi|su) ([\p{L} ]+?)(?: en total)?$/u)
  if(sitio&&!f.t.includes(sitio[1])&&!norm(u?.fuente).includes(sitio[1]))continue
  if(real&&u&&!llenas.test(norm(u.fuente)))continue
  if(!u||/\b(?:parcialmente|vaci[oa]s?|medio|salvo|libres?)\b/.test(norm(u.fuente)))continue
  if(real&&!/\b(?:ocuparon|ocupo|lleno|llenaron|llenas|llenos|ocupadas|ocupados|completas|completos)\b/.test(norm(u.fuente)))continue
  const total=cuenta(u.n,'*',n)
  if(total!==null)opciones.push(evidencia(real?'ocupación completa':'capacidad',destino==='gente'?'personas':destino,total,
    [f.original,u.fuente],u.n+' × '+n+' = '+total+'.'))
 }
 return opciones
}
function tasa(datos,preg,destino){
 if(!/\b(?:daran|dan|recibo|recibire|gano|ganare|regalaran|regalan|ganaria|darian|tocan|tocaran|corresponden|obtendre|obtengo|cuestan|cuesta|pagaran|pagan|necesito|llevo|se necesitan|me dan)\b/.test(preg.t))return []
 const opciones=[]
 for(const f of datos){
  const a=f.t.match(/^(?:(?:a mi|yo|nosotros) )?(?:(?:me|nos|se) )?(?:dan|daran|doy|damos|recibo|recibimos|gano|ganamos|pagan|pago|necesito|usamos|uso|otorgan|entregan|regalan|cuestan|son) (.+?) por (?:cada )?(.+)$/u)
  if(!a)continue
  const [pagos,grupos]=[pares(a[1]),pares(a[2])]
  if(pagos.length!==1||grupos.length!==1||pagos[0].i||grupos[0].i)continue
  const pago=pagos[0],grupo=grupos[0]
  if(grupo.n<=1||!igual(pago.s,destino)||igual(grupo.s,destino))continue
  const u=cantidadPedida(preg,grupo.s,datos.filter(x=>x!==f),/\b(?:tengo|llevo|entrego|entregue|vendi|compro|entregare|reuno|consigo|tendre|hay|reuni|cuento con)\b/)
  if(!u)continue
  const bloques=cuenta(u.n,'/',grupo.n)
  if(bloques===null){opciones.push(duda('Queda un grupo incompleto. ¿Se cuentan solo los grupos completos o también una parte?'));continue}
  const total=cuenta(bloques,'*',pago.n)
  if(total!==null)opciones.push(evidencia('proporción por grupos',pago.s,total,[f.original,u.fuente],u.n+' ÷ '+grupo.n+' × '+pago.n+' = '+total+'.'))
 }
 return opciones
}
function envases(datos,preg,destino){
 if(!/\b(?:necesito|necesitamos|compro|comprar|necesitare|hacen falta|debo pedir|pido|llevo|necesitaria|hacen|requiero)\b/.test(preg.t))return []
 const opciones=[]
 for(const f of datos){
  const a=f.t.match(/^(?:las |los |el |la )?(\p{L}+) (?:se venden|vienen|se compran|se empacan|se empaquetan|van|se agrupan|las venden|los venden) en (\p{L}+) de (.+?)(?: unidades| piezas| elementos| cada un[oa])?$/u)
  if(!a||!igual(a[2],destino)||igual(a[1],a[2]))continue
  const n=cantidad56(a[3])
  if(!entero(n)||!n)continue
  const u=cantidadPedida(preg,a[1],datos,/\b(?:necesito|necesitamos|preciso|precisamos|quiero|queremos|me piden|me hacen falta|requiero|debo comprar)\b/)
  if(!u)continue
  const resto=u.n%n,completos=cuenta(u.n-resto,'/',n)
  if(completos===null)continue
  const exacto=/\b(?:exactamente|exactas?|exactos?|justo|justas?|justos?|sin que sobre|sin sobrantes|sin que sobren)\b/.test(preg.t+' '+norm(u.fuente))
  const minimo=cuenta(completos,'+',resto?1:0),total=cuenta(minimo,'*',n),extra=cuenta(total,'-',u.n)
  if(extra===null)continue
  const texto=(resto&&exacto?'No se puede obtener la cantidad exacta con envases enteros. ':'')+contar(minimo,destino)
    +(resto?' para cubrir la cantidad. Quedan '+contar(extra,a[1])+' de más.':'.')
  opciones.push(evidencia('envases enteros',destino,minimo,[f.original,u.fuente],minimo+' × '+n+' = '+total+'.',texto))
 }
 return opciones
}
function sobrantes(ctx,preg,destino){
 if(!ctx.r||!/\b(?:sobran|sobrarian|sobraran|quedaran|quedarian|quedan|faltan|faltarian)\b/.test(preg.t)||
  !/\b(?:si|despues de|tras|al)\s+(?:hago|hiciera|armo|armara|creo|preparo|fabrico|fabricara|construyo|construyera|hacer|armar|montar|fabricar|preparar|construir|preparara|monto)\b/.test(preg.t))return []
 const cantidades=pares(preg.t)
 if(cantidades.length!==1)return []
 const [{n,s}]=cantidades,datos=ctx.r.rutas(s,destino)
 if(datos.incompleto||datos.ciclo||!datos.salida.length)return []
 if(datos.salida.length>1)return [duda('Hay más de una relación de consumo. ¿Cuál aplica aquí?')]
 const stock=ctx.cantidadActual?.(destino)
 if(!entero(stock))return [duda('Me falta la cantidad disponible de '+destino+' antes de preparar el pedido.')]
 const ruta=datos.salida[0],uso=ruta.factores.reduce((a,b)=>cuenta(a,'*',b),n)
 if(!entero(uso))return []
 const falta=stock<uso,resultado=cuenta(Math.max(stock,uso),'-',Math.min(stock,uso))
 if(resultado===null)return []
 const texto='En ese supuesto, '+(falta?'te faltarían ':resultado===0?'te quedarían ':'te sobrarían ')+contar(resultado,destino)+'.'
 const cuentaCompleta=[n,...ruta.factores].join(' × ')+' = '+uso+'. '+Math.max(stock,uso)+' − '+Math.min(stock,uso)+' = '+resultado+'.'
 return [evidencia('saldo tras consumo',destino,resultado,[...ruta.pruebas,contar(stock,destino)+' disponibles',preg.original],cuentaCompleta,texto)]
}
function combinacion(datos,preg,destino){
 if(!/\b(?:entre|en total|ambos|ambas|sumando|junt[oa]s|en conjunto)\b/.test(preg.t))return []
 const opciones=[]
 for(const f of datos){
  const partes=f.t.split(/ y (?=cada )/u)
  if(partes.length!==2)continue
  const a=partes[0].match(/^cada (\p{L}+) (\p{L}+) (?:lleva|trae|requiere|usa|necesita|contiene|tiene|cuesta) (.+?) (\p{L}+)$/u)
  const b=partes[1].match(/^cada (?:(\p{L}+) )?(\p{L}+) (?:lleva|trae|requiere|usa|necesita|contiene|tiene|cuesta) (.+)$/u)
  if(!a||!b||b[1]&&b[1]!==a[1]||!igual(a[4],destino)||igual(a[2],b[2]))continue
  const n1=cantidad56(a[3]),n2=cantidad56(b[3].replace(new RegExp(' '+a[4]+'$','u'),''))
  if(!entero(n1)||!entero(n2))continue
  for(const plan of [...datos,preg]){
   if(!/\b(?:hacer|armar|montar|fabricar|producir|preparar|hare|hago|armo|preparo|tengo|para|necesito|quiero|compro|voy a)\b/.test(plan.t)||plan===f)continue
   const entradas=pares(plan.t)
   if(entradas.length!==2||!plan.t.includes(' y '))continue
   const clases=entradas.map(x=>({...x,s:igual(x.s,a[1])?plan.t.split(' ')[x.j+1]:x.s}))
   const x=clases.find(z=>z.s&&igual(z.s,a[2])),y=clases.find(z=>z.s&&igual(z.s,b[2]))
   if(!x||!y||x===y)continue
   const total=cuenta(cuenta(x.n,'*',n1),'+',cuenta(y.n,'*',n2))
   if(entero(total))opciones.push(evidencia('suma de dos clases',destino,total,[f.original,plan.original],x.n+' × '+n1+' + '+y.n+' × '+n2+' = '+total+'.'))
  }
 }
 return opciones
}
export function interpretarProporciones58(q,ctx={}){
 if(!limpio(q))return []
 const preg={original:q,t:norm(q)}
 const meta=preg.t.match(/\bcuant[oa]s? (\p{L}+)\b/u)
 if(!meta||!valido(meta[1])||preg.t.split('cuant').length!==2||/\b(?:ayer|anteayer|antes de|hubiera|probablemente|segun|si no|o si)\b/.test(preg.t))return []
 const datos=(ctx.enunciados??[]).slice(-12).filter(s=>limpio(s)&&!/[¿?]/.test(s)&&!/\b(?:si|imagina|supongamos|quizas|tal vez)\b/.test(norm(s))).map(original=>({original,t:norm(original)}))
 const candidatos=[...ocupacion(datos,preg,meta[1]),...tasa(datos,preg,meta[1]),...envases(datos,preg,meta[1]),...sobrantes(ctx,preg,meta[1]),...combinacion(datos,preg,meta[1])].filter(Boolean)
 if(new Set(candidatos.map(x=>x.clave)).size>1)return [duda('Hay varias cantidades o reglas posibles. ¿Cuál debo aplicar?')]
 return candidatos.slice(0,1)
}
