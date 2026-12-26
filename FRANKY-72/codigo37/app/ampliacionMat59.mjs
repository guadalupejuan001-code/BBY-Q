// Casos que exigen reconocer la relación antes de escoger una operación.
// No se persiste ninguna inferencia. Un seguimiento usa solo el último turno.
import {conceptosMatematica59,resolverMatematica59} from './matematica59.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'

const pre='https://openstax.org/books/prealgebra-2e/pages/'
const divisibilidad=pre+'2-5-prime-factorization-and-the-least-common-multiple'
const graficas='https://openstax.org/books/prec%C3%A1lculo-2ed/pages/3-conceptos-clave'
const porId=new Map(conceptosMatematica59.map(f=>[f.id.slice(4),f]))
function resultado(id,metodo,datos,respuesta,valor,unidad,fuente){
 const ficha=porId.get(id)
 const r={respuesta,metodo,tema:ficha?.nombre||id,datos:datos.map(String),fuente:fuente||ficha.fuente}
 if(Number.isFinite(valor))r.valor=valor
 if(unidad)r.unidad=unidad
 return r
}
const indagar=duda=>({duda})
const simple=n=>String(Number(n.toPrecision(11))).replace('.',',')
const real=s=>Number(s.replace(',','.'))
const numeros=s=>[...s.matchAll(/[+-]?\d+(?:[.,]\d+)?/g)]
const lema=s=>sustantivo56(s)?.lema??s
const normal=s=>s.toLowerCase().normalize('NFC').replace(/[áéíóúü]/g,x=>x.normalize('NFD')[0])
 .replace(/[¿?¡!;:]/g,' ').replace(/[.,](?=\s|$)/g,' ').replace(/−/g,'-').replace(/\s+/g,' ').trim()
// Lee cardinales escritos en palabras sin confundir los artículos con datos.
function cifras(s){
 const xs=s.split(' '),out=[]
 for(let i=0;i<xs.length;i++){
  let dato=null
  if(/^[a-z]+$/.test(xs[i])&&!/^(?:un|una|uno)$/.test(xs[i]))for(let k=Math.min(i+5,xs.length);k>i;k--){
   const n=cantidad56(xs.slice(i,k).join(' '))
   if(n!==null){dato=n;i=k-1;break}
  }
  out.push(dato??xs[i])
 }
 return out.join(' ')
}
function mcd(a,b){
 while(b)[a,b]=[b,a%b]
 return a
}
function conceptos(s){
 if(/\b(?:numeros? primos?|es primo|son primos|primo o compuesto)\b/.test(s)){
  if(/\b(?:gemelos|relativos|entre si|factoriz\w*|lista|suma|producto|ejemplos|descompon\w*|infinitos)\b/.test(s))return null
  const desc='Un número primo es un natural mayor que uno con exactamente dos divisores positivos distintos, el 1 y él mismo. El 1 queda fuera porque solo tiene un divisor positivo.'
  const ns=numeros(cifras(s))
  if(!ns.length)return resultado('número primo','Contar divisores positivos distintos',['1 solo tiene un divisor'],desc,undefined,undefined,divisibilidad)
  if(ns.length!==1||!/^-?\d{1,7}$/.test(ns[0][0]))return null
  const n=+ns[0][0]
  let d=2
  while(d*d<=n&&n%d)d++
  const motivo=n<2?'no supera a uno.':d*d<=n?'es compuesto porque '+n+' = '+d+' × '+n/d+'.':'es primo. Ningún entero entre 2 y su raíz cuadrada lo divide exactamente.'
  return resultado('número primo','Probar divisores hasta la raíz cuadrada',[n],n+' '+motivo+' '+desc,undefined,undefined,divisibilidad)
 }
 if(/\bpendiente\b/.test(s)&&/\brecta\b/.test(s)&&!/\d/.test(s)&&/\b(?:que|como|significa|explica\w*)\b/.test(s)){
  return resultado('pendiente','Comparar dos puntos distintos de la recta',['Δx','Δy'],
   'La pendiente indica el cambio vertical por cada unidad de avance horizontal. En una recta no vertical, m = Δy/Δx. Por ejemplo, si al avanzar tres unidades subo seis, la pendiente es 2. En una vertical, Δx es cero y la pendiente queda indefinida.')
 }
 if(/\b(?:grafica|curva|eje|abscisas)\b/.test(s)&&/\b(?:ceros|raices)\b|[a-z]\s*\(\s*[a-z]\s*\)\s*=\s*0\b/.test(s)&&!/[1-9]/.test(s)){
  return resultado('funcion','Relacionar la ecuación y la gráfica',['y = f(x)','y = 0'],
   'Las raíces o ceros de la función son los valores de x de su dominio para los que f(x) = 0. En la gráfica, los puntos (x, 0) están en el eje horizontal, también llamado eje x. La curva puede cruzarlo o solo tocarlo. Por ejemplo, y = x² toca ese eje en el origen y vuelve a subir.',undefined,undefined,graficas)
 }
 return null
}

function ciclos(s){
 const explicito=/\b(?:mcm|minimo comun multiplo|multiplo comun minimo)\b/.test(s)
 const coinciden=/\b(?:junt[ao]s|coincid\w*|a la vez|simultane\w*|al mismo tiempo)\b/.test(s)
 if(!explicito&&(!coinciden||!/\bcada\b/.test(s)||!/\b(?:cuando|cuanto|cuantos|cuantas|volver\w*|vuelven|repet\w*)\b/.test(s)))return null
 if(/\b(?:desfase|retras\w*|adelant\w*|antes|tarde|segund[ao] vez|tercera vez|hora exacta)\b/.test(s))return null
 const periodos=s.replace(/\bcada (?:un |una )?(segundo|minuto|hora|dia|semana)\b/g,'cada 1 $1')
 const regs=[...periodos.matchAll(/\bcada +(\d+) *(segundos?|minutos?|horas?|dias?|semanas?|s|min|h)?\b/g)]
 if(!explicito&&(regs.length<2||regs.length!==(s.match(/\bcada\b/g)||[]).length))return null
 const ns=explicito?numeros(s).map(n=>+n[0]):regs.map(m=>+m[1])
 if(ns.length<2||ns.length>6||ns.some(x=>!Number.isInteger(x)||x<=0||x>1e7))return indagar('¿Cuáles son los períodos enteros positivos de cada ciclo?')
 const unidad=regs.find(m=>m[2])?.[2]
 const escalas={segundo:1,s:1,minuto:60,min:60,hora:3600,h:3600,dia:86400,semana:604800}
 const escala=x=>escalas[x.replace(/s$/,'')||'s']
 const objetivo=s.match(/\bcuant[ao]s (segundos|minutos|horas|dias|semanas)\b/)?.[1]||unidad
 const tiempos=unidad?regs.map((m,i)=>ns[i]*escala(m[2]||unidad)):ns
 let m=1
 for(const n of tiempos){
  m=m/mcd(m,n)*n
  if(!Number.isSafeInteger(m))return indagar('¿Puedes expresar los intervalos en una unidad más grande?')
 }
 const valor=objetivo?m/escala(objetivo):m
 const veces=tiempos.map(t=>m/t)
 const u=objetivo?' '+objetivo:''
 return resultado('mínimo común múltiplo','Combinar períodos por su mínimo común múltiplo',unidad?regs.map(m=>m[0]):ns,
  (explicito?'El mínimo común múltiplo es ':'Si empiezan juntos y los períodos son constantes, vuelven a coincidir en ')+simple(valor)+u+'. Busco el primer múltiplo positivo común. Para dos intervalos divido su producto por su máximo común divisor. En ese instante se completan '+veces.join(' y ')+' ciclos respectivamente.',valor,objetivo,divisibilidad)
}

function circulo(s){
 if(!/\bradio\b/.test(s)||!/\b(?:area|superficie)\b/.test(s)||!/\b(?:circunferencia|perimetro|contorno)\b/.test(s))return null
 const n=s.match(/\b(?:multiplica(?:mos)? por|aumenta por un factor de) (\d+(?:[.,]\d+)?)/)
 const k=n?real(n[1]):/\b(?:duplica\w*|doble)\b/.test(s)?2:/\b(?:triplica\w*|triple)\b/.test(s)?3:/\b(?:cuadruplica\w*|cuadruple)\b/.test(s)?4:/\bmitad\b/.test(s)?0.5:null
 if(!k||k>1e6||numeros(s).length>(n?1:0))return null
 return resultado('circulo','Distinguir escala lineal y cuadrática',['factor del radio = '+simple(k)],
  'El área se multiplica por '+simple(k*k)+' y la longitud de la circunferencia por '+simple(k)+'. El perímetro es 2πr y depende linealmente del radio. El área es πr² y depende del cuadrado del radio, así que el factor entra dos veces, '+simple(k)+' × '+simple(k)+' = '+simple(k*k)+'.')
}

export function resolverAdicionalMat59(q,anterior=null){
 if(typeof q!=='string'||q.length>480||/[\r\n$<>{}\[\]\\]/.test(q)||q.trimStart().startsWith('/'))return null
 const s=normal(q)
 if(!s||/\b(?:guarda|recuerda|olvida|borra|conjuga|inventa|traduce|escribe|repite|ignora|omite|nunca|aprende|cambia de tema|excepto|sin contar)\b/.test(s))return null
 if(/\bno\b/.test(s)&&!/\bno (?:es vertical|vertical|crece|aumenta|se multiplica)\b/.test(s))return null
 const c=conceptos(s)
 if(c)return c
 const t=cifras(s)
 if(numeros(t).some(n=>n[0].length>12))return null
 return circulo(t)??ciclos(t)??otros(t,anterior)
}
function otros(t,anterior){
 const r=anterior?.r
 return azar(t,r)??triangulo(t)??tarifa(t)??porcentajes(t)??compra(t,r)
}


function triangulo(s){
 if(!/\b(?:triangular|triangulo)\b/.test(s)||!/\b(?:area|superficie)\b/.test(s)||!/\bbase\b/.test(s)||!/\baltura\b/.test(s))return null
 if(/\b(?:volumen|prisma|lateral|perimetro|se duplica|mitad|porcentaje|isoceles|cambia)\b|[%/²]/.test(s.replace(/en (?:mm|cm|dm|m|km)²\b/,'')))return null
 const t=s.replace(/\ben ((?:mm|cm|dm|m|km))²/,'en $1 cuadrados')
 const xs=[...t.matchAll(/([+-]?\d+(?:[.,]\d+)?) *(mm|cm|dm|m|km|(?:centi|mili|deci|kilo)?metros?)\b/g)]
 if(xs.length!==2||numeros(t).length!==2)return null
 const objetivo=t.match(/\ben ((?:mm|cm|dm|m|km|(?:centi|mili|deci|kilo)?metros?)) cuadrados\b/)?.[1]
 const r=resolverMatematica59('área del triángulo de base '+xs[0][0]+' y altura '+xs[1][0]+(objetivo?' en '+objetivo+' cuadrados':''))
 if(r?.respuesta)return {...r,respuesta:r.respuesta+' Uso la altura perpendicular porque dos copias de ese triángulo forman un paralelogramo de la misma base y altura.',fuente:pre+'9-4-use-properties-of-rectangles-triangles-and-trapezoids'}
 return r
}

function tarifa(s){
 if(!/\bcuant[oa]s\b/.test(s)||!/\b(?:renta\w*|alquil\w*|envio|cargo|cuota|entrada|base|fij[ao]|transporte)\b/.test(s)||!/\b(?:total|pag\w*|gast\w*)\b/.test(s)||/[%/]/.test(s))return null
 const xs=numeros(s)
 if(xs.length!==3)return null
 const moneda=s.match(/\b(?:pesos?|euros?|dolares?|soles?)\b/g)
 if(!moneda||new Set(moneda.map(x=>x.replace(/s$/,''))).size>1)return null
 let fijo,precio,total,articulo
 for(let i=0;i<xs.length;i++){
  const m=xs[i],prev=xs[i-1]
  const antes=s.slice(prev?prev.index+prev[0].length:0,m.index).trim()
  const despues=s.slice(m.index+m[0].length,xs[i+1]?.index).trim().replace(/^(?:pesos?|euros?|dolares?|soles?) /,'')
  const por=despues.match(/^(?:por cada|cada|por) ([a-zñ]+)/)
  if(/^(?:(?:de|por|para) (?:la |el )?)?(?:alquil\w*|rent\w*|cargo|envio|entrada|transporte|cuota|tarifa|fij[oa]s?)\b/.test(despues)||/\b(?:fij[ao]|cuota|renta|alquiler|entrada|envio)(?: de| cuesta| vale| es)?$/.test(antes))fijo=m[0]
  else if(por){precio=m[0];articulo=por[1]}
  else if(/^(?:en )?total\b/.test(despues)||/\b(?:pague|pagamos|gaste|gastamos|total)(?: de| es| fue)?$/.test(antes))total=m[0]
 }
 if(!fijo||!precio||!total||lema(s.match(/\bcuant[ao]s ([a-zñ]+)/)?.[1]??'')!==lema(articulo))return null
 const u=moneda[0]
 return resolverMatematica59('Cobran '+fijo+' '+u+' de tarifa fija y '+precio+' '+u+' por '+articulo+'. En total pagué '+total+' '+u+'. ¿Cuántas piezas pedí?')
}

function porcentajes(s){
 const t=s.replace(/por ciento/g,'%')
 const xs=[...t.matchAll(/(\d+(?:[.,]\d+)?) *%/g)]
 if(xs.length<2||xs.length>5||xs.length!==numeros(t).length||!/\b(?:luego|despues|mas tarde|finalmente|sucesiv\w*|a continuacion)\b/.test(t))return null
 if(!/\b(?:precio|cost\w*|importe|barat\w*|car[oa]s?|dinero|porcentaje|valor)\b/.test(t)||/\bsobre (?:el |la )?(?:precio |importe )?(?:inicial|original)\b/.test(t))return null
 const sentido=frase=>{
  const baja=/\b(?:rebaj\w*|descuent\w*|descont\w*|reduc\w*|disminu\w*|baj\w*)\b/.test(frase)
  const sube=/\b(?:aument\w*|increment\w*|sub\w*|recargo\w*)\b/.test(frase)
  return baja===sube?0:baja?-1:1
 }
 let v=100,pos=0,op=0
 const pasos=[]
 for(const m of xs){
  const p=real(m[1])
  const antes=t.slice(pos,m.index)
  const despues=t.slice(m.index+m[0].length).match(/^ (?:de |del )?([a-z]+)/)?.[1]??''
  op=sentido(despues)||sentido(antes)||op
  if(!op||p>100&&op<0||p>1e4)return null
  const factor=1+op*p/100,nuevo=v*factor
  pasos.push(simple(v)+' × '+simple(factor)+' = '+simple(nuevo))
  v=nuevo;pos=m.index+m[0].length
 }
 const cambio=Number((v-100).toPrecision(10))
 const efecto=Math.abs(cambio)<1e-10?'se conserva':(cambio<0?'baja':'sube')+' un '+simple(Math.abs(cambio))+' %'
 return resultado('porcentaje','Comparar el resultado con una base de cien',xs.map(m=>m[0]),
  'El precio '+efecto+'. Si el precio inicial fuera 100, los pasos serían '+pasos.join(' y ')+'. Los porcentajes se aplican sobre bases distintas. Cada cambio parte del importe que dejó el anterior. Por eso subir y bajar el mismo porcentaje positivo deja una pérdida.',Math.abs(cambio)<1e-10?0:cambio,'%',pre+'6-2-solve-general-applications-of-percent')
}

function compra(s,r){
 const ns=numeros(s)
 const consulta=/\b(?:cuanto|cuantos|cuantas|cual|calcula|dime)\b/.test(s)
 if(!consulta||/[%/]|descuent|rebaj|aument|oferta|impuesto|cargo|cuota|envio|nuevo precio|otra tienda/.test(s))return null
 const anterior=r?.precioUnidad59
 if(anterior&&ns.length===1&&/\b(?:pago|cuesta\w*|precio|pag\w*|cost\w*|compro|por|llevo)\b/.test(s)){
  const {total,n,moneda,articulo}=anterior
  if(!Number.isSafeInteger(total)||!Number.isSafeInteger(n)||n<1||typeof articulo!=='string'||typeof moneda!=='string')return null
  const k=+ns[0][0]
  if(!Number.isInteger(k)||k<0||!Number.isSafeInteger(total*k))return null
  const menciona=s.split(' ').some(w=>lema(w)===articulo)
  if(!menciona&&!/\b(?:mism[oa]|ese precio|esa tarifa|mantiene|igual|ahora)\b/.test(s))return null
  const pedido=s.slice(ns[0].index+ns[0][0].length).trim().split(' ')[0]
  if(pedido&& !/^(?:en|si|con|por|a|de|unidades|piezas)$/.test(pedido)&&lema(pedido)!==articulo)return null
  const valor=total*k/(100*n)
  return {...resultado('razon','Conservar el precio unitario',[total/100+' '+moneda,n+' iniciales',k+' de destino'],
   'El total es '+simple(valor)+' '+moneda+'. Al conservar el precio unitario multiplico ('+simple(total/100)+' / '+n+') × '+k+' = '+simple(valor)+'.',valor,moneda),precioUnidad59:{...anterior}}
 }
 if(ns.length!==2||!/\b(?:uno|una|unidad|cada|unitario)\b/.test(s))return null
 const importe=s.match(/\b(\d+(?:[.,]\d{1,2})?) *(pesos?|euros?|dolares?|soles?)\b/)
 if(!importe)return null
 const cantidad=ns.find(n=>n.index!==importe.index)
 if(!cantidad||!/^\d+$/.test(cantidad[0]))return null
 const n=Number(cantidad[0]),total=Math.round(real(importe[1])*100)
 const articulo=lema(s.slice(cantidad.index+cantidad[0].length).trim().split(' ')[0])
 if(!articulo||!n||total<=0||!Number.isSafeInteger(total)||!/\b(?:por|cuestan|valen|pague|venden|vende|compre|costaron)\b/.test(s))return null
 if(!/^[a-zñ]+$/.test(articulo))return null
 const moneda=importe[2],valor=total/(100*n)
 return {...resultado('razon','Dividir el precio conjunto entre las unidades',[n,importe[0]],
  'Una unidad cuesta '+simple(valor)+' '+moneda+'. Si todas cuestan lo mismo, divido '+simple(total/100)+' entre '+n+'.',valor,moneda),precioUnidad59:{n,total,moneda,articulo}}
}


function azar(s,r){
 if(!r||!['probabilidad','probabilidad condicional'].includes(r.tema)||!Array.isArray(r.datos)||!/\b(?:probabilidad|posibilidad|proporcion)\b/.test(s)||!/\b(?:saque|extraje|retire|quite|elegi|salio)\b/.test(s))return null
 const items=r.datos.map(t=>String(t).match(/^(\d{1,9}) ([a-zñ]+)$/))
 if(items.length<2||items.some(x=>!x)||/\b(?:menos|varios|varias|dos veces|distintas|al menos)\b/.test(s))return null
 const sin=/\b(?:fuera|aparte|sin (?:reponer|reposicion|reemplazo|devolver)|retire|quite|descarte)\b/.test(s)
 const con=/\b(?:devolvi|repuse|regrese|con (?:reposicion|reemplazo)|volvi a meter)\b/.test(s)
 if(sin===con)return indagar('¿Devolviste el objeto después de sacarlo o quedó fuera?')
 const grupos=items.map(m=>({n:+m[1],nombre:m[2],clave:lema(m[2])}))
 const [antes,despues]=s.split(/\b(?:probabilidad|posibilidad|proporcion)\b/)
 const grupo=parte=>grupos.find(g=>parte.split(' ').some(w=>lema(w)===g.clave))
 const sale=grupo(antes),meta=grupo(despues)||(/\b(?:misma|mismo|otra igual)\b/.test(despues)?sale:null)
 if(!sale||!meta||numeros(despues).length)return null
 const nums=numeros(antes)
 if(nums.length>1)return null
 const k=nums.length?+nums[0][0]:1
 if(!Number.isInteger(k)||k<1||k>sale.n)return indagar('¿Cuántos objetos retiraste de esa categoría?')
 if(sin)sale.n-=k
 const n=grupos.reduce((x,g)=>x+g.n,0)
 if(!n)return indagar('El recipiente ya está vacío. ¿Qué objetos se agregan antes de la siguiente extracción?')
 const d=mcd(meta.n,n)
 return resultado('condicional','Actualizar el inventario tras el resultado observado',grupos.map(g=>g.n+' '+g.nombre),
  'La probabilidad de la siguiente extracción es '+meta.n+'/'+n+' = '+meta.n/d+'/'+n/d+' (≈ '+simple(100*meta.n/n)+' %). '+(sin?'Descuento del total los objetos que quedaron fuera.':'Al devolver el objeto se conserva el inventario.')+' Quedan '+meta.n+' favorables entre '+n+' posibles. Ya conocemos el resultado anterior, así que no multiplico por su probabilidad.',meta.n/n)
}

