// Resolución local en unidades enteras. No se suma entre dimensiones, no se
// convierte una pregunta anterior en dato y no se escribe nada en el perfil.
import {norm} from './lengua56.mjs'
import {clave,contar,forma} from './conexiones57.mjs'
import {cantidad56} from './numero56.mjs'
const tipos=new Map()
function registrar(d,t,u,...sinonimos){
 for(const nombre of [u,...sinonimos])tipos.set(nombre,{d,t:BigInt(t),u})
}
registrar('masa',1,'gramo','g','gr')
registrar('masa',1000,'kilo','kg','kilogramo')
registrar('volumen',1,'mililitro','ml')
registrar('volumen',1000,'litro','l')
registrar('volumen',10,'centilitro','cl')
registrar('longitud',1,'milímetro','milimetro','mm')
registrar('longitud',10,'centímetro','centimetro','cm')
registrar('longitud',1000,'metro','m')
registrar('tiempo',1,'segundo')
registrar('tiempo',60,'minuto')
registrar('tiempo',3600,'hora')
for(const v of ['euro','peso','dolar','sol','libra'])registrar('moneda/'+v,1,v)
const unidad=s=>tipos.get(clave(s))
const valido=n=>typeof n==='bigint'&&n>=0n&&n<=BigInt(Number.MAX_SAFE_INTEGER)
const noDato=/\b(?:sin contar|no|nunca|imaginemos|tal vez|quizas|menos de|casi|unas cuantas|aproximadamente|excepto|salvo|creo|dijo|supongamos|segun|en vez de|puede que|puede ser|como maximo)\b/u
const seguro=s=>typeof s==='string'&&s.length<480&&!/[\d][.,]\d|[+\-%=/−]/.test(s)&&!noDato.test(norm(s))
const saca=(s,i)=>{
 const xs=s.split(' ')
 for(let j=Math.min(i+8,xs.length-1);j>i;j--){
  const v=xs.slice(i,j).join(' '),medio=v==='medio'||v==='media'
  const n=medio?0:cantidad56(v)
  if(n===null||!Number.isSafeInteger(n)||!(/^\p{L}+$/u.test(xs[j])))continue
  if(/^(?:por|de|cada|para|y|a|en|los|las|que|al|unos|unas|uno|una)$/.test(xs[j]))continue
  const extra=xs[j+1]==='y'&&/^medi[oa]$/u.test(xs[j+2])
  if(medio&&extra)return null
  const k=clave(xs[j]),u=unidad(xs[j])
  const n2=2n*BigInt(n)+(medio||extra?1n:0n)
  if(!u&&n2%2n||u&&n2*u.t%2n)return null
  return {k,u,n:n2*(u?.t??1n)/2n,i,j,fin:j+(extra?3:1),resto:xs.slice(j+1).join(' ')}
 }
 return null
}
function cantidades(t){
 const xs=t.split(' '),lista=[]
 for(let i=0;i<xs.length;i++){
  if(!/^medi[oa]$|^ciento$/u.test(xs[i])&&cantidad56(xs[i])===null)continue
  const x=saca(t,i)
  if(x){lista.push(x);i=x.fin-1}
 }
 return lista
}
function ofrecer(modo,s,n,ejemplos,operacion,extra=''){
 if(!valido(n))return []
 return [{tipo:'medida',clave:modo+'/'+clave(s)+'/'+n,criterios:[modo,'unidades compatibles','cuenta exacta comprobada'],
  fuentes:[...new Set(ejemplos.map(f=>f.raw)),operacion],
  respuesta:contar(Number(n),s)+extra+'. '+operacion,verificado:true}]
}
const aclarar=s=>[{tipo:'medida',duda:s,bloquear:true}]
function magnitudes(datos,pregunta,destino){
 const moneda=destino.d.startsWith('moneda/'),tiempo=destino.d==='tiempo'
 const resta=/\b(?:quedan?|sobran?|restan?|libres?|disponibles?|sin cortar|sin usar)\b/.test(pregunta)
 const cambio=moneda&&/\b(?:cambio|vuelto|devolvieron|regresaron)\b/.test(pregunta)
 const total=/\b(?:total|entre tod[oa]s|he traido|pesan|hay en conjunto|reuni|junte|traje|he comprado|compre)\b/.test(pregunta)
 const reparto=tiempo&&pregunta.match(/(?:a|para|por|en) cada (\p{L}+)/u)
 if(!resta&&!total&&!cambio&&!reparto)return []
 const insumos=[],gastos=[],pagos=[],referencias=[],sujetos=new Set()
 const consulta=pregunta.match(/(?:^| )(?:cuant[oa]s? \p{L}+) de (\p{L}+)/u)?.[1]
 const cantidadesObjetivo=[]
 for(const f of datos){
  const {t,xs}=f
  if(reparto&&/\b(?:repart|divid|distribu)/.test(t)&&/\b(?:por igual|equitativamente|partes iguales|mismo tiempo)\b/.test(t)){
   for(const x of xs)if(x.k===clave(reparto[1])&&x.n>0n)cantidadesObjetivo.push({x,f})
  }
  const ms=xs.filter(x=>x.u?.d===destino.d)
  if(!ms.length&&moneda&&xs.some(x=>x.u?.d.startsWith('moneda/')))return []
  if(!ms.length)continue
  if(ms.length!==1||xs.some(x=>x.u&&x.u.d!==destino.d))return []
  const m=ms[0],antes=xs.filter(x=>!x.u&&x.i<m.i)
  const unitario=/\b(?:cada un[oa]|por unidad|por pieza|cada cual)\b/.test(t)
  const contados=unitario?antes.filter(x=>x.n>1n):[]
  if(contados.length>1||(!unitario&&antes.some(x=>x.n>1n)))return []
  const unidades=contados[0]?.n??1n
  const valor=unidades*m.n
  if(!valido(valor))return []
  if(!tiempo&&!moneda){
   const de=m.resto.match(/^de (\p{L}+)/u)?.[1]??(antes.length?antes.at(-1).resto.match(/^de (\p{L}+) de /u)?.[1]:null)
   if(de)sujetos.add(clave(de))
   if(consulta&&de&&clave(consulta)!==clave(de))return []
  }
  const gasto=/\b(?:he servido|servi|servimos|corte|cortado|hemos cortado|gaste|gastado|utilice|utilizado|consumi|consumido|retire|quite|saque|extraido|vendido|vendi|reparti|dedicar|dedicamos|dedicare|destinar|gastaremos|emplear|usaremos|use|usado|bebi|bebido)\b/.test(t)
  const alta=/\b(?:hay|tengo|tenemos|tenia|dispongo|reservad[ao]|reservamos|compre|comprado|traido|traje|recibi|recibido|llenado|llene|añadi|anadi|agregue|puse|dura|pedido|pedi|dispongo|encargue|compro|cuenta con|contiene)\b/.test(t)
  if(moneda&&/\b(?:pague|pagado|entregue|di)\b/.test(t))pagos.push(valor)
  else if(moneda&&unitario&&alta)gastos.push(valor)
  else if(moneda)return []
  else if(gasto)gastos.push(valor)
  else if(alta)insumos.push(valor)
  else return []
  referencias.push(f)
 }
 if(sujetos.size>1)return []
 if(!tiempo&&!moneda&&!sujetos.size&&!consulta)return []
 if(!tiempo&&!moneda&&sujetos.size&&!consulta&&!pregunta.split(' ').some(x=>sujetos.has(clave(x))))return []
 if(consulta&&!sujetos.has(clave(consulta)))return []
 const sumar=xs=>xs.reduce((a,b)=>a+b,0n)
 if(cambio){
  if(pagos.length!==1||!gastos.length)return []
  insumos.push(pagos[0])
 }else if(moneda)return []
 if(!insumos.length||!valido(sumar(insumos))||!valido(sumar(gastos)))return []
 if((resta||reparto)&&insumos.length!==1||resta&&!gastos.length||total&&!resta&&!reparto&&gastos.length&&!cambio)return []
 let cantidad=sumar(insumos)-sumar(gastos)
 if(cantidad<0n)return aclarar('Las salidas superan la cantidad inicial. ¿Falta una entrada?')
 let divisor=1n
 if(reparto){
  if(cantidadesObjetivo.length!==1)return []
  const {x,f}=cantidadesObjetivo[0]
  referencias.push(f)
  divisor=x.n
 }
 if(cantidad%(divisor*destino.t))return []
 const n=cantidad/(divisor*destino.t)
 const base=[...insumos,...gastos].every(x=>x%destino.t===0n)?destino.t:1n
 const origen=insumos.map(x=>x/base).join(' + '),salidas=gastos.length?' − '+(gastos.length>1?'(':'')+gastos.map(x=>x/base).join(' + ')+(gastos.length>1?')':''):''
 const paso='('+origen+salidas+')'
 const escala=divisor*destino.t
 const calculo=paso+(base===escala?'':escala%base===0n?' ÷ '+(escala/base):' × '+base+' ÷ '+escala)+' = '+n+'.'
 return ofrecer(cambio?'pago y cambio':reparto?'tiempo repartido':'conversión de medidas',destino.u,n,referencias,calculo,reparto?' por '+forma(reparto[1]):'')
}
// Los nodos tienen nombre propio. Una cadena solo se recorre si todos sus
// enlaces son explícitos y los extremos coinciden con el pedido y la consulta.
function lotes(datos,pregunta,destino){
 const rutas=[],origenes=[],totales=[]
 const reparto=pregunta.match(/\b(?:en |a |por |para )?cada (\p{L}+)$/u)?.[1]
 const pedido=/\b(?:encargue|llegaron|han llegado|compre|me trajeron|hemos pedido|recibi|he recibido|llegado|se compraron|han traido|he comprado|pedimos|ped[ií])\b/u
 const consulta=clave(destino)
 if(!reparto&&!pedido.test(pregunta))return []
 for(const f of datos){
  const {t,xs}=f
  if(!xs.length||xs.some(x=>x.u))continue
  if(pedido.test(t)&&xs.length===1&&!/\bcada\b/.test(t)){
   const a=xs[0],d=a.resto.match(/^de (\p{L}+)/u)?.[1]
   if(d&&clave(d)!==consulta)continue
   origenes.push({f,s:a.k,n:a.n})
  }
  const inicio=t.match(/^(?:en |por |dentro de )?cada (\p{L}+) (?:hay|contiene|tiene|trae|lleva|incluye|vienen|van|caben|viene|llegan|guarda) /u)
  if(inicio&&xs.length===1){
   const x=xs[0],de=x.resto.match(/^de (\p{L}+)/u)?.[1]
   if(x.k==='par'&&de){
    rutas.push({a:clave(inicio[1]),b:clave(de),n:2n*x.n,f,pares:true})
    rutas.push({a:clave(inicio[1]),b:'par',n:x.n,f})
   }else rutas.push({a:clave(inicio[1]),b:x.k,n:x.n,f})
  }
  if(!reparto)continue
  if(xs.length===2&&/\b(?:con|y)\b/.test(t)&&/\b(?:en |por |a )?cada\b/.test(t)){
   const [a,b]=xs,k=t.match(/\bcada (\p{L}+)$/u)?.[1]
   if(k&&clave(k)===a.k)origenes.push({f,s:b.k,n:a.n*b.n,producto:[a.n,b.n]})
  }
  if(xs.length===1&&xs[0].k===consulta&&/\b(?:repart|divid|distribu)/u.test(t)&&/\b(?:por igual|equitativamente|partes iguales)\b/u.test(t)&&t.split(' ').some(s=>clave(s)===clave(reparto)))totales.push({f,n:xs[0].n})
 }
 if(reparto){
  const en=origenes.filter(x=>x.s===clave(reparto)&&x.producto)
  if(totales.length!==1||en.length!==1||!en[0].n)return []
  const x=totales[0],a=en[0]
  if(x.n%a.n)return aclarar('El reparto no da unidades enteras. ¿Se permiten fracciones o dejamos un resto?')
  const n=x.n/a.n
  return ofrecer('reparto uniforme',destino,n,[a.f,x.f],x.n+' ÷ ('+a.producto.join(' × ')+') = '+n+'.',' por '+reparto)
 }
 const opciones=[]
 for(const x of origenes){
  const visitados=new Set(),factores=[x.n],fuentes=[x.f]
  let s=x.s,valor=x.n
  while(s!==consulta&&!visitados.has(s)&&visitados.size<6){
   visitados.add(s)
   const es=rutas.filter(e=>e.a===s&&(!e.pares||e.b===consulta))
   const enlaces=es.filter(e=>e.b===consulta)
   if(enlaces.length>1||!enlaces.length&&es.length!==1)break
   const arista=enlaces[0]??es[0]
   if(arista.pares)factores.push(arista.n/2n,2n)
   else factores.push(arista.n)
   valor*=arista.n;s=arista.b;fuentes.push(arista.f)
   if(!valido(valor))break
  }
  if(s===consulta&&fuentes.length>1)opciones.push({valor,factores,fuentes})
 }
 if(opciones.length!==1)return []
 const {valor,factores,fuentes}=opciones[0]
 return ofrecer('contenido del pedido',destino,valor,fuentes,factores.join(' × ')+' = '+valor+'.')
}
export function interpretarMedidas58(q,{intercambios=[]}={}){
 if(!seguro(q)||/\b(?:si|supongamos|imagina)\b/u.test(norm(q).replace(/^si (?:cuento|cuentas|contamos|considero|consideramos) (?:cada|los|las) \p{L}+ (?:por separado|individualmente|uno por uno) /u,'')))return []
 const pregunta=norm(q),destino=pregunta.match(/\bcuant[oa]s? (\p{L}+)/u)?.[1]
 if(!destino)return []
 const datos=intercambios.slice(-12).filter(s=>seguro(s)&&!/[¿?]/.test(s)&&!/\b(?:si|imaginemos|puede que|supongamos|ojala)\b/.test(norm(s)))
 .flatMap(s=>s.split(/[.;!]+ */u)).filter(Boolean).map(raw=>({raw,t:norm(raw),xs:cantidades(norm(raw))}))
 if(!datos.length)return []
 const d=unidad(destino)
 return d?magnitudes(datos,pregunta,d):lotes(datos,pregunta,destino)
}
