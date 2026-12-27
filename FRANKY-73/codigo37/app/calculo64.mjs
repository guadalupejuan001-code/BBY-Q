// Cuaderno efímero. Cada ejemplo conserva solo cantidades, referentes breves
// y una operación. Nunca interpreta el texto como código o como una orden.
import {cantidad56} from './numero56.mjs'
import {lema62} from './regla62.mjs'
import {calcular61,supuesto61} from './cotejo61.mjs'
import {resolverFisica59} from './fisica59.mjs'

const normal=s=>s.normalize('NFC').toLowerCase().replace(/[áéíóúü]/gu,x=>x.normalize('NFD')[0])
 .replace(/−/g,'-').replace(/(?<=\d),(?=\d)/g,'.').replace(/[¿?¡!;,:]/g,' ')
 .replace(/\.(?!\d)/g,' ').replace(/\s+/g,' ').trim()
function cifras(s){
 const a=s.split(' '),r=[]
 for(let i=0;i<a.length;i++){
  let x=a[i]
  if((cantidad56(x)!=null||x==='ciento')&&!/^una?$/.test(x)&&!/^\d/.test(x)){
   for(let j=Math.min(i+8,a.length);j>i;j--){
    const trozo=a.slice(i,j).join(' ')
    if(/\d/.test(trozo))continue
    const n=cantidad56(trozo)
    if(n!==null){x=String(n);i=j-1;break}
   }
  }
  r.push(x)
 }
 return r.join(' ')
}
const fmt=x=>String(Number(x.toPrecision(12)))
const numero='(-?\\d+(?:\\.\\d+)?)'
const medidasDeTexto=s=>[...s.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>Number(m[0]))
const bien=x=>Number.isFinite(x)&&Math.abs(x)<=1e12&&(x===0||Math.abs(x)>=1e-12)
const igual=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=1e-10*Math.max(Math.abs(x),Math.abs(y))
const esConteo=x=>Number.isSafeInteger(x)&&x>=0
const forma=(x,p)=>x===1?lema62(p):p
const espera=(m,dato,datos='')=>[m,{texto:dato,operacion:m.tema,datos:datos||m.tema,prueba:'Pendiente. '+dato,estado:'pendiente'}]
function respuesta(m,texto,operacion,datos,prueba,ok,valor){
 if(!ok||!bien(valor))return espera(m,'No pude confirmar la cuenta. Revisa las cantidades, las unidades y la precisión.',datos)
 return [m,{texto,operacion,datos,prueba,estado:'comprobado'}]
}
const listo=(m,valor,texto,operacion,datos,prueba,ok)=>respuesta({...m,ultimo:valor},texto,operacion,datos,prueba,ok,valor)
const aNumero=x=>x==='una'||x==='un'?1:Number(x)
const claseOp=s=>/^(?:[+]|mas|sum|agreg|añad)/.test(s)?'+':/^(?:-|menos|quit|rest|descuent)/.test(s)?'−':/^(?:por|veces|x|[×*]|multip)/.test(s)?'×':'÷'
const verboOp='(mas|menos|por|veces|entre|dividido (?:por|entre)|multiplicado por|[+×*÷x/-])'
const expresion=new RegExp('^'+numero+' *'+verboOp+' *'+numero+'(?: *(?:da|es|son|vale|es igual a|=) *'+numero+')?$')
function cuenta(m){
 const {a,b,op,propuesto}=m
 if(op==='÷'&&!b)return espera(m,'No se puede dividir por cero. Necesito un divisor distinto de cero.')
 const v=op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b
 const [x,y,z,inversa]=op==='+'?[v,b,a,'−']:op==='−'?[v,b,a,'+']:op==='×'?(b?[v,b,a,'÷']:a?[v,a,b,'÷']:[0,0,v,'+']):[v,b,a,'×']
 const verificado=inversa==='−'?x-y:inversa==='+'?x+y:inversa==='÷'?x/y:x*y
 const operacion=fmt(a)+' '+op+' '+fmt(b)
 const cotejo=propuesto==null?'':(igual(v,propuesto)?' Sí, la igualdad es correcta. Coincide con ':' No, la igualdad es incorrecta. No coincide con ')+fmt(propuesto)+'.'
 return listo({...m,inicial:m.inicial??v},v,operacion+' = '+fmt(v)+'.'+cotejo,operacion,fmt(a)+' y '+fmt(b),
  'Operación inversa. '+fmt(x)+' '+inversa+' '+fmt(y)+' = '+fmt(z)+'.',igual(verificado,z))
}
// Solo se hereda una cifra sin unidad después de una cuenta comprobada.
// Mantener una base distinta evita que un cambio posterior la sobrescriba.
const sinUnidad=m=>m?.r?.estado==='comprobado'&&['cuenta','porcentaje','fraccion','ecuacion','media'].includes(m.tipo)&&bien(m.ultimo)
const escalas={doble:2,triple:3,cuadruple:4,quintuple:5}
const escalaRE=new RegExp('^(?:(?:y|ahora|cuanto es|cual es|entonces|el|la|su|un|una) )*(doble|triple|cuadruple|quintuple|mitad|tercio|cuarto|quinto|sexta parte|tercera parte|cuarta parte|quinta parte|octava parte|decima parte)(?: del? (?:'+numero+'|(?:ese )?resultado(?: anterior)?|eso))?$')
// Separar la atribución y la petición del contenido matemático. No se
// acepta una igualdad incrustada si quedan números, unidades u operadores.
const pideCotejo=/\b(?:compr[uo]\w*|verific\w*|revisa\w*|coincide|correct[oa]|ciert[oa]|fals[oa]|verdad|igualdad|tiene razon|esta bien|esta mal|cuanto da|corr[ií]\w*|haz|calcula)\b/
function aritmetica(n,m){
 const base={tema:'operación aritmética',tipo:'cuenta'}
 const corta=n.replace(/^(?:oye |ahora |franky |por favor |puedes |dime |porfa )+/,'').replace(/^(?:(?:cuanto|que) (?:es|da|son|vale|resulta)|calcula(?:me)?|resuelve|haz la cuenta|comprueba(?: si)?|verifica(?: si)?) /,'').replace(/ (?:por favor|porfa)$/,'')
 const dicho=corta.match(/^(?:[\p{L} ]{1,140} )?(?:dice|dijo|afirma|asegura|anoto|sostiene|indica|propone|escribio|cree|calculo|penso|contesto|respondio|me sale) (?:que )?(.+)$/u)||
  corta.match(/^segun (?:\p{L}+ ){1,6}(-?\d.+)$/u)
 let inicial=(dicho?.[1]??corta)
 const final=inicial.match(/ (?=(?:es |esta |tiene |que |por que|cuanto |dime |haz |puedes |compr[ou]|verific|revisa|coincide|corrige|te parece|sera ))([\p{L} ]+)$/u)
 if(final&&pideCotejo.test(final[1]))inicial=inicial.slice(0,final.index)
 const verbo=inicial.match(new RegExp('^(suma|resta|multiplica|divide) '+numero+' (y|menos|por|entre) '+numero+'$'))
 const r=verbo&&({suma:'y',resta:'menos',multiplica:'por',divide:'entre'})[verbo[1]]===verbo[3]?
  [null,verbo[2],verbo[1],verbo[4]]:inicial.match(expresion)
 if(r){
  const c={...base,a:+r[1],b:+r[3],op:claseOp(r[2]),propuesto:r[4]==null?null:+r[4]}
  if(dicho&&c.propuesto!=null&&!final&&!/\b(?:me|te|tu|nos|tus|ustedes)\b/.test(n))return [c,null]
  return cuenta(c)
 }
 const escala=corta.match(escalaRE)
 if(escala&&(escala[2]!=null||sinUnidad(m))){
  const factor=escala[1].split(' ')[0]
  const b=escalas[factor]||partes[factor]
  const dato=escala[2]==null?m.ultimo:+escala[2]
  const origen=escala[2]==null?m.base??m.inicial??dato:dato
  return cuenta({...base,a:dato,b,op:escalas[factor]?'×':'÷',base:origen})
 }
 if(m?.tipo==='cuenta'&&m.propuesto!=null&&pideCotejo.test(n)&&!/\d/.test(n))return cuenta(m)
 if(!sinUnidad(m))return null
 const seguir=n.replace(/^(?:si |y |ahora |entonces |luego |que (?:pasa|sucede|pasaria) si )+/,'').replace(/ (?:cuanto (?:queda|da|sale|es)|que (?:queda|da|resultado obtengo))$/,'')
 const referencia=seguir.replace(/\b(?:valor|numero|resultado|total|producto|cociente|suma)(?: anterior| previo| que (?:acabas de |acabamos de )?(?:obtener|calcular|hallar|obtuviste|calculaste|sacaste))?\b/g,'resultado')
  .replace(/\b(?:al|a ese|a ese mismo|a dicho|del|de ese) resultado$/,'al resultado')
  .replace(/^(?:a ese|al|del|de ese) resultado (?:le )?/,'al resultado ')
 const s=referencia.match(new RegExp('^(?:(?:a|al|el|ese|con el) (?:ese |el )?resultado(?: anterior)? (?:le )?|le |lo )?(sumo|suma|sumale|resto|resta|restale|quito|quitale|agrego|agregale|añado|añadele|multiplico|multiplica|multiplicalo|divido|divide|dividelo|mas|menos|por|entre) (?:el resultado |ese resultado |al resultado )?(?:(?:por|entre) )?'+numero+'(?: al resultado)?$'))
 if(s)return cuenta({...base,a:m.ultimo,b:+s[2],op:claseOp(s[1]),inicial:m.inicial,base:m.base??m.inicial??m.ultimo})
 return null
}

function ecuacion(n,m){
 const r=n.match(/(?<![\w.+*/^-])([+-]?\d*(?:\.\d+)?)\s*\*?\s*([a-z])\s*(?:([+-])\s*(\d+(?:\.\d+)?))?\s*=\s*(-?\d+(?:\.\d+)?)(?![\d.+*/^-])/)
 let comprobar=false,propuesto
 if(r){
  const resto=n.replace(r[0],' ').trim()
  if(!r[1]&&!r[3]&&!/\b(?:ecuacion|incognita|hall[ae]|despeja|resuelve|comprueba|verifica)\b/.test(resto))return null
  if(/^(?:kg|g|km|m|cm|mm|s|h|litros?|horas?|gramos?|metros?)\b/.test(n.slice(r.index+r[0].length).trim()))return null
  if(/[+*/^=\-]|\b(?:cuadratica|sistema|inecuacion|graficar)\b/.test(resto.replace(/(?:^| )-\d+(?:\.\d+)?\b/,' ')))return null
  const nums=medidasDeTexto(resto)
  if(nums.length>1||nums.length&&!/\b(?:salio|obtuve|resolvi|sustitu|respuesta|solucion|comprue|verifi|vale|igual|resultado|propongo|correcto|cumple)\w*/.test(resto))return null
  propuesto=nums[0]
  const a=r[1]==='-'?-1:r[1]==='+'||!r[1]?1:+r[1]
  m={tipo:'ecuacion',tema:'ecuación lineal',a,x:r[2],b:(r[3]==='-'?-1:1)*Number(r[4]||0),c:+r[5],propuesto}
  if(propuesto!=null&&!/\b(?:comprueb\w*|verific\w*|correct\w*|cumple)\b/.test(n))return [m,null]
 }else if(m?.tipo==='ecuacion'&&/\b(?:sustitu\w*|compr[ou]\w*|verific\w*|resuelv\w*|despeja|solucion|valor|vale)\b/.test(n)){
  const nums=medidasDeTexto(n)
  if(nums.length>1)return null
  propuesto=nums[0]??m.propuesto
  comprobar=/\b(?:sustitu\w*|compr[ou]\w*|verific\w*)\b/.test(n)
 }else return null
 const {a,b,c,x}=m
 const constante=b<0?' − '+fmt(-b):' + '+fmt(b)
 const datos=fmt(a)+x+constante+' = '+fmt(c)
 if(!a)return espera(m,b===c?'La igualdad se cumple para cualquier valor. No determina una solución única.':'Esa igualdad no se cumple para ningún valor.',datos)
 const v=(c-b)/a,p=propuesto??v,z=a*p+b
 const prueba=fmt(a)+' × '+fmt(p)+constante+' = '+fmt(z)+'.'
 const ok=igual(z,c)
 const texto=propuesto!=null?(ok?'Sí, ':'No, ')+x+' = '+fmt(p)+(ok?' cumple la igualdad. ':' no da '+fmt(c)+'. ')+prueba+(ok?'':' La solución es '+x+' = '+fmt(v)+'.'):
  x+' = '+fmt(v)+'. '+(comprobar?'Sustituyo. ':'Compruebo. ')+prueba
 return listo({...m,propuesto},v,texto,'Despejar '+x+' y sustituir',datos,prueba,igual(a*v+b,c)&&ok===igual(v,p))
}
const partes={mitad:2,medio:2,media:2,tercio:3,tercera:3,cuarto:4,cuarta:4,quinto:5,quinta:5,sexto:6,sexta:6,septimo:7,septima:7,octavo:8,octava:8,noveno:9,novena:9,decimo:10,decima:10}
function fraccion(n){
 const r=n.match(/(?<![\d.+-])(\d+)\s*\/\s*(\d+)\b(?!\.)/)
 if(r)return {a:+r[1],b:+r[2]}
 const s=n.match(/\b(?:(\d+|un|una|la) )?(mitad|medi[ao]|tercio|tercera|cuart[ao]|quint[ao]|sext[ao]|septim[ao]|octav[ao]|noven[ao]|decim[ao])s?(?: partes?)?\b/)
 if(!s||!s[1]&&s[2]!=='mitad')return null
 return {a:Number(s[1])||(!s[1]||s[1]==='la'||/^una?$/.test(s[1])?1:0),b:partes[s[2]]}
}
function proporcion(n,m){
 const f=fraccion(n)
 if(f&&medidasDeTexto(n).length<=2&&/\b(?:decimal|porcentaje|por ciento)\b/.test(n)&&!/[+-]\s*\d/.test(n)&&!/\b(?:hay|de los|de las)\b/.test(n))
  m={tipo:'fraccion',tema:'fracción',...f}
 else if(m?.tipo!=='fraccion'||! /^(?:y |ahora |expresalo |expresado |expresada |dame |eso |lo quiero |como |en |su |el |a )*(?:porcentaje|decimal|por ciento)$/.test(n))m=null
 if(!m)return null
 const {a,b}=m
 if(!b)return espera(m,'Necesito una fracción con denominador distinto de cero.')
 const p=/porcentaje|por ciento/.test(n),factor=p?100:1,v=a/b*factor
 const dato=a+'/'+b
 const op=dato+(p?' × 100':'')
 return listo(m,v,op+(igual(+fmt(v)*b,a*factor)&&+fmt(v)===v?' = ':' ≈ ')+fmt(v)+(p?' %':'')+'.',op,dato,
  'Multiplico por el denominador. '+fmt(v)+' × '+b+' ≈ '+fmt(a*factor)+'.',igual(v*b,a*factor))
}
function porcentaje(n,m){
 const r=n.match(new RegExp('^(?:(?:cuanto es|calcula|dame|halla|y|ahora|entonces|cuanto seria|el|un) )*'+numero+' *(?:%|por ciento) del? (.+)$'))
 if(!r)return null
 let b
 if(/^-?\d+(?:\.\d+)?$/.test(r[2]))b=+r[2]
 else if(sinUnidad(m)&&/^(?:(?:esa|la|misma|el|ese|mismo|del) )*(?:cantidad|base|numero|valor|resultado)(?: inicial| original| anterior)?$/.test(r[2]))b=/resultado|anterior/.test(r[2])?m.ultimo:m.base??m.inicial??m.ultimo
 else return null
 const p=+r[1],v=b*p/100
 const op=fmt(p)+' % de '+fmt(b)
 return listo({tipo:'porcentaje',tema:'porcentaje',base:sinUnidad(m)&&!/^[-\d]/.test(r[2])?(m.base??m.inicial??b):b},v,
  op+' = '+fmt(v)+'.',op,fmt(p)+' % y '+fmt(b),'Al multiplicar por 100 recupero '+fmt(p)+' × '+fmt(b)+' = '+fmt(p*b)+'.',igual(v*100,p*b))
}

function estadistica(n,m){
 const media=n.match(/^(?:dime |calcula |halla |cual es |cuanto es )*(?:la media(?: aritmetica)?|el promedio) de (.+)$/)
 if(media&&/^-?\d+(?: -?\d+)*(?: y -?\d+)?$/.test(media[1])){
  const xs=medidasDeTexto(media[1])
  if(xs.length<2||xs.length>50)return null
  const total=xs.reduce((s,x)=>s+x,0),v=total/xs.length
  const residuos=xs.reduce((s,x)=>s+(x-v),0)
  return listo({tipo:'media',tema:'media aritmética'},v,'La media es '+fmt(v)+'. '+total+' ÷ '+xs.length+' = '+fmt(v)+'.',
   'Suma entre número de datos',xs.join(', '),'Las diferencias respecto de la media suman cero, dentro del redondeo.',
   Math.abs(residuos)<=1e-10*Math.max(1,...xs.map(Math.abs)))
 }
 const r=n.match(/^(?:el |dime si |averigua si )*(\d+) es (?:un )?(?:numero )?primo$/)||
  m?.tipo==='primo'&&n.match(/^(?:y|ahora) (?:el )?(\d+)(?: por que)?$/)
 if(!r||+r[1]>100000)return null
 const x=+r[1]
 let i=2
 while(i*i<=x&&x%i)i++
 const divisor=i*i<=x?i:0
 let pares=0
 for(let j=1;j<=x;j++)if(x%j===0)pares++
 const primo=x>1&&!divisor
 const texto=x<2?x+' no es primo. Debe ser un entero mayor que 1.':divisor?x+' no es primo porque '+x+' = '+divisor+' × '+x/divisor+'.':
  x+' es primo. Solo lo dividen exactamente 1 y '+x+'.'
 return listo({tipo:'primo',tema:'número primo'},x,texto,'Buscar divisores enteros',String(x),
  x?'Conté '+pares+' divisores positivos.':'Cualquier entero positivo divide a cero.',primo===(pares===2)&&(!divisor||divisor*(x/divisor)===x))
}
const fueraDeConteo=/^(?:gramos?|kilogramos?|kilos?|litros?|mililitros?|miligramos?|metros?|centimetros?|kilometros?|horas?|minutos?|segundos?|kg|ml|mg|cm|km|g|l|h|s|m|min|euros?|pesos?|dolares?|soles?)$/
const atributo=x=>/^(?:roj[ao]|verde|azul(?:e)?|negr[ao]|amarill[ao]|blanc[ao]|marrone|naranj[ao]|morad[ao]|gris(?:e)?|pequeñ[ao]|grande|nuev[ao]|usad[ao]|viej[oa]|alt[ao]|baj[ao]|median[ao])s?$/.test(x)
function grupos(n,m){
 const datos=n.match(/\b(?:hay|tenemos|tengo|juntamos|reunimos|recogimos|compre|compramos|contamos|vimos|trajimos|habia|llevo|traje|son|somos) (\d+) (\p{L}+)(?: (\p{L}+))? y (\d+) (\p{L}+)(?: (\p{L}+))?(?= (?:cuant[oa]s?|dime|en total|entre tod[oa]s|calcula)|$)/u)
 if(datos&&!fueraDeConteo.test(datos[2])&&medidasDeTexto(n).length===2){
  const [,a,obj,uno,b,dos,tres]=datos
  if(lema62(obj)!==lema62(dos)&&!(uno&&atributo(uno)&&atributo(dos)&&!tres))return null
  m={tipo:'grupos',tema:'suma de grupos',obj,a:+a,b:+b}
  if(!/\b(?:cuant[oa]s?|suma|calcula)\b/.test(n))return [m,null]
 }
 if(m?.tipo!=='grupos'||!/\b(?:total|entre tod[oa]s|junt[oa]s|suman|en conjunto)\b/.test(n))return null
 const pedido=n.match(/\bcuant[oa]s (\p{L}+)/u)?.[1]
 if(pedido&&!['hay','son','tengo','tenemos','suman'].includes(pedido)&&lema62(pedido)!==lema62(m.obj))return null
 const {a,b,obj}=m,v=a+b
 return listo(m,v,'En total hay '+v+' '+forma(v,obj)+'. '+a+' + '+b+' = '+v+'.','Sumar los dos grupos',a+' y '+b+' '+obj,
  v+' − '+a+' = '+b+'.',esConteo(v)&&v-a===b)
}
function parteGrupo(n,m){
 const grupo=n.match(/\b(?:hay|habia|son|somos|tengo|tenemos|de los|de las|grupo de|equipo de|clase de|salon de|curso de) (\d+) (\p{L}+)\b/u)
 const f=fraccion(n)
 if(grupo&&f&&!fueraDeConteo.test(grupo[2])&&!/\b(?:media aritmetica|rapidez|hora|litro)\b/.test(n)){
  const pred=n.split(/\b(?:partes?|mitad|tercios?|cuartos?|quintos?|sextos?|octavos?|\d+\/\d+) /).at(-1).split(' ')[0]
  m={tipo:'parte',tema:'fracción de un grupo',obj:grupo[2],base:+grupo[1],pred,...f}
  if(!/\bcuant[oa]s?\b/.test(n))return [m,null]
 }
 if(m?.tipo!=='parte'||!/\bcuant[oa]s?\b/.test(n))return null
 const {obj,base,a,b,pred}=m
 const q=n.split(/\bcuant[oa]s? /).at(-1)
 if(!q.includes(obj)&&!/^(?:son|fueron|quedan|faltan|hay|representa)/.test(q))return null
 if(!b||a>b)return espera(m,'Necesito una fracción del grupo entre cero y uno con denominador positivo.')
 const resto=/\b(?:no|resto|faltan|quedan|restantes)\b/.test(q)
 const accion=x=>x.replace(/(?:aron|ieron|io|o)$/,'')
 if(pred&&!/^(?:de|del|cuant|son|hay|la|el|\d)/.test(pred)&&!q.split(' ').some(x=>x===pred||accion(x)===accion(pred))&&!resto)return null
 const v=base*(resto?b-a:a)/b
 if(!esConteo(v))return espera(m,'La fracción no da un número entero de '+obj+'. Confirma el total y la fracción.')
 const dato=a+'/'+b+' de '+base+' '+obj
 const op=base+' × '+(resto?b-a:a)+' ÷ '+b
 return listo(m,v,(resto?'En el resto hay ':'Son ')+v+' '+forma(v,obj)+'. '+op+' = '+v+'.',op,dato,
   'Al juntar ambas partes recupero '+v+' + '+(base-v)+' = '+base+'.',esConteo(base)&&v*b===base*(resto?b-a:a)&&v+(base-v)===base)
}
function precio(n,m){
 const r=n.match(/\b(\d+) (\p{L}+)(?: iguales| identic[oa]s| del mismo tipo)? (?:me |nos )?(?:costaron|cuestan en total|cuestan|cuesta|vale|valen|salen en) (\d+(?:\.\d+)?) (pesos?|euros?|dolares?|soles|quetzales)\b/u)
 if(r){
  if(/\b(?:descuento|impuesto|envio|oferta|distint\w*|diferent\w*)\b/.test(n))return null
  m={tipo:'precio',tema:'precio unitario',obj:r[2],cantidad:+r[1],total:+r[3],moneda:r[4]}
  if(!/\b(?:cuant[oa]s?|precio por|cada|unitario)\b/.test(n))return [m,null]
 }
 if(/\b(?:descuent\w*|envio|impuesto\w*|oferta|distint\w*|diferent\w*|recargo|promocion|gratis)\b/.test(n))return null
 if(m?.tipo!=='precio'||!/\b(?:cuant[oa]s?|precio|costar\w*|pagari\w*)\b|^(?:y |ahora )?por \d/.test(n))return null
 const {cantidad,total,moneda,obj}=m
 const pedido=(r?n.slice(r.index+r[0].length):n).match(/\b(?:por|pago|compro|comprar|cuestan|cuesta|costarian|llevo|quiero|valen|serian|son|saldrian|costaria) (\d+|un|una)\b/)
 if(pedido){
  const despues=pedido.input.slice(pedido.index+pedido[0].length).trim().split(' ')[0]
  if(despues&&!/^(?:al|con|a|de|si|por|mas|iguales|en|del|ahora|mism[ao]s?)$/.test(despues)&&lema62(despues)!==lema62(obj))return null
 }
 const k=pedido?aNumero(pedido[1]):/\b(?:cada|unitario|por pieza|una sola|un solo)\b/.test(n)?1:null
 if(k==null||!r&&medidasDeTexto(n).length>1)return null
 if(!cantidad)return espera(m,'Necesito saber cuántas piezas había en la compra. Debe ser un número positivo.')
 const unidad=total/cantidad,v=unidad*k
 const op=fmt(total)+' ÷ '+cantidad+' × '+k
 return listo(m,v,'Al mismo precio por pieza, '+k+' '+forma(k,obj)+(k===1?' cuesta ':' cuestan ')+fmt(v)+' '+forma(v,moneda)+'. '+op+' = '+fmt(v)+'.',
  'Precio por pieza y multiplicación',cantidad+' '+obj+' por '+fmt(total)+' '+moneda,
  fmt(v)+' × '+cantidad+' = '+fmt(total)+' × '+k+'.',esConteo(k)&&igual(v*cantidad,total*k))
}

const aSegundos=u=>u.startsWith('h')?3600:u.startsWith('min')?60:1
function tiempos(n,m){
 const tiempos=[...n.matchAll(/\b(\d+(?:\.\d+)?) *(segundos?|minutos?|horas?|min|seg|s|h)\b/g)]
 if(tiempos.length===2&&/\b(?:primer[ao]|antes|inicialmente|originalmente|inicio|tardaba|duraba|tomaba)\b/.test(n)&&/\b(?:segund[ao]|ahora|despues|final)\b/.test(n)){
  const [x,y]=tiempos
  m={tipo:'tiempos',tema:'ahorro de tiempo',a:+x[1]*aSegundos(x[2]),b:+y[1]*aSegundos(y[2])}
  if(!/porcentaje|por ciento|%|ahorr/.test(n))return [m,null]
 }else if(m?.tipo==='tiempos'&&tiempos.length===1&&/\b(?:corrijo|rectifico|correccion|quise decir)\b/.test(n)){
  const [x]=tiempos
  const cual=/\b(?:antes|inicial|primera)\b/.test(n)?'a':'b'
  m={...m,[cual]:+x[1]*aSegundos(x[2])}
  if(!/ahorr|reduj|reducc|disminu/.test(n))return [m,null]
 }
 if(m?.tipo!=='tiempos'||!/ahorr|reduj|reducc|disminu|recort|menos tiempo|tiempo menos/.test(n)||/velocidad|rapidez/.test(n))return null
 const {a,b}=m
 if(!/porcentaje|por ciento|%/.test(n)){
  const unidad=n.match(/\b(?:en|cuant[oa]s) (segundos?|minutos?|horas?)\b/)?.[1]||'segundos'
  const v=Math.abs(a-b)/aSegundos(unidad)
  return listo(m,v,(a>=b?'Se ahorraron ':'Se tardó más, la diferencia fue de ')+fmt(v)+' '+unidad+'.',
   'Restar las duraciones',fmt(a)+' s antes y '+fmt(b)+' s después',
   fmt(Math.min(a,b))+' + '+fmt(Math.abs(a-b))+' = '+fmt(Math.max(a,b))+' s.',igual(Math.min(a,b)+v*aSegundos(unidad),Math.max(a,b)))
 }
 if(!a)return espera(m,'Necesito un tiempo de partida positivo para expresar el cambio en porcentaje.')
 const ahorro=a-b,v=Math.abs(ahorro)/a*100
 const op=fmt(Math.abs(ahorro))+' ÷ '+fmt(a)+' × 100'
 return listo(m,v,(ahorro>=0?'Se ahorró el ':'El tiempo aumentó un ')+fmt(v)+' % del tiempo inicial. '+op+' = '+fmt(v)+' %.',
  op,fmt(a)+' s antes y '+fmt(b)+' s después','Con el cambio recupero '+fmt(a)+' × '+fmt(1-ahorro/a)+' = '+fmt(b)+' s.',igual(a*(1-Math.sign(ahorro)*v/100),b))
}
function contraste(n,m){
 const previsto=n.match(/\b(?:guardo|escribio|copio|registro|anoto|conte|anuncio|dijo|esperaba|esperabamos|deberia haber|debian ser|prometio|esperamos|indicaba|informo|debia tener|debia haber|decia que habia) (?:que habia |que guardo |que eran |que serian |que hay |guardar |tener |recuperar )?(\d+) (\p{L}+)\b/u)
 if(previsto&&!fueraDeConteo.test(previsto[2])){
  m={tipo:'contraste',tema:'diferencia de recuentos',a:+previsto[1],obj:previsto[2]}
  n=n.slice(previsto.index+previsto[0].length).trim()
  if(!n)return [m,null]
 }
 if(m?.tipo!=='contraste')return null
 const visto=n.match(/\b(?:hay|habia|encuentr[ao]s?|encontre|encontramos|aparecen|quedan|cuentas|lei|leo|veo|vemos|son|ves|vi|contamos|observo|obser[vb]e|obtuve|recupere|muestra) (?:solo |unicamente )?(\d+)(?: (\p{L}+))?/u)
 if(visto){
  if(visto[2]&&!/^(?:cuant[oa]s?|en|al|de|y|ahora|tras)$/.test(visto[2])&&lema62(visto[2])!==lema62(m.obj))return null
  m={...m,b:+visto[1]}
  if(!/\b(?:cuant[oa]s|faltan|sobran|coincide|diferencia)\b/.test(n))return [m,null]
 }
 if(!/\b(?:faltan|sobran|coincide|diferencia|menos|mas|cumplio|perdieron)\b/.test(n))return previsto?[m,null]:null
 const {a,b,obj}=m
 if(b==null)return espera(m,'Falta contar cuántos '+obj+' hay realmente.')
 const d=Math.abs(a-b)
 return listo(m,d,(a>b?'Faltan ':a<b?'Sobran ':'Coinciden los recuentos. La diferencia es de ')+d+' '+forma(d,obj)+'. '+Math.max(a,b)+' − '+Math.min(a,b)+' = '+d+'.',
  'Comparar lo anunciado con lo observado',a+' '+obj+' previstos y '+b+' observados',Math.min(a,b)+' + '+d+' = '+Math.max(a,b)+'.',Math.min(a,b)+d===Math.max(a,b))
}

// Cantidades ligadas a un objetivo explícito. No se registran entradas de
// inventario ni se reutiliza como hecho una operación que no llegó a realizarse.
function trabajo(n,m){
 const lote=n.match(/\b(\d+) (?:lotes|paquetes|grupos|cajas|bolsas|filas|bultos) (?:con|de) (\d+) (\p{L}+) (?:cada|por)\b/u)
 const calidad=n.match(/\b(?:revise|revisamos|inspeccione|controle|examine|analice|probe|comprobe) (\d+) (\p{L}+)(?: y| de los cuales| de las cuales)? (\d+) (?:tenian|tienen|con|presentan|presentaron|salieron|estan|estaban|eran|resultaron|fallaron)\b/u)
 const jornada=n.match(/\b(?:ayer|el primer dia) (?:termine|hice|produje|vendi|fabrique|complete|pinte|lei|resolvi|escribi|prepare|dibuje|junte) (\d+) (\p{L}+).{0,22}\b(?:hoy|el segundo dia)\b.{0,40}\b(doble|triple|cuadruple|mitad)\b/u)
 const venta=n.match(/\b(?:vendi|vendimos|comercialice) (\d+) (\p{L}+) (?:a|por) (\d+(?:\.\d+)?) (pesos|euros|dolares|soles|quetzales) (?:cada|por)\b/u)
 if(lote&&/\b(?:entregar|objetivo|necesito|debo|preparar|conseguir|armar|completar|formar|reunir)\b/.test(n)){
  m={tipo:'meta',tema:'cumplir una cantidad',obj:lote[3],cantidad:+lote[1],unidad:+lote[2]}
 }else if(calidad&&/\b(?:error\w*|fall\w*|incorrect\w*|defect\w*|mal)\b/.test(n)){
  m={tipo:'calidad',tema:'porcentaje del grupo',obj:calidad[2],total:+calidad[1],errores:+calidad[3]}
  if(!/porcentaje|por ciento|%/.test(n))return [m,null]
 }else if(jornada&&!fueraDeConteo.test(jornada[2])){
  m={tipo:'jornadas',tema:'producción de dos días',obj:jornada[2],a:+jornada[1],factor:escalas[jornada[3]]||.5}
  if(!/cuant[oa]s?|calcula/.test(n))return [m,null]
 }else if(venta){
  m={tipo:'venta',tema:'ingresos y ganancia',obj:venta[2],cantidad:+venta[1],precio:+venta[3],moneda:venta[4]}
  return [m,null]
 }
 if(m?.tipo==='meta'){
  const hecho=n.match(/\b(?:junte|reuni|llevo|tengo|complete|prepare|compre|consegui|van|hay|cuento con) (\d+) (\p{L}+)\b/u)
  if(hecho){
   if(lema62(hecho[2])!==lema62(m.obj))return null
   m={...m,hecho:+hecho[1]}
  }
  if(!/\b(?:faltan?|sobran?|pendientes?|necesito aun)\b/.test(n))return lote||hecho?[m,null]:null
  if(m.hecho==null)return espera(m,'Necesito saber cuántos '+m.obj+' hay ya.')
  const total=m.cantidad*m.unidad,d=total-m.hecho
  return listo(m,Math.abs(d),(d>=0?'Faltan ':'Sobran ')+Math.abs(d)+' '+m.obj+'. El objetivo es '+total+'.',
   'Multiplicar y comparar',m.cantidad+' × '+m.unidad+' y '+m.hecho+' reunidos',
   m.hecho+' + ('+d+') = '+total+'.',esConteo(total)&&m.unidad>0&&total/m.unidad===m.cantidad&&m.hecho+d===total)
 }
 if(m?.tipo==='calidad'&&/porcentaje|por ciento|%/.test(n)){
  const bien=/\b(?:bien|correct\w*|sin errores?|sin fall\w*|valid\w*)\b/.test(n)
  const {total,errores,obj}=m
  if(!bien&&!/error|fall|defect|mal/.test(n))return null
  if(!total||errores>total)return espera(m,'Revisa el tamaño del grupo y la cantidad que tuvo errores.')
  const cantidad=bien?total-errores:errores,v=100*cantidad/total
  return listo(m,v,fmt(v)+' % de los '+obj+' '+(bien?'estaban bien':'tenían errores')+'. '+cantidad+' de '+total+'.',
   'Calcular la proporción',errores+' de '+total+' con errores',
   'Al sumar las dos categorías recupero '+total+'.',cantidad+(bien?errores:total-errores)===total&&igual(total*v,100*cantidad))
 }
 if(m?.tipo==='jornadas'&&/\b(?:entre|total|junt[oa]s|ambos)\b/.test(n)){
  const b=m.a*m.factor,v=m.a+b
  if(!esConteo(v))return espera(m,'La segunda cantidad no es entera. Revisa el factor.')
  return listo(m,v,'En los dos días se completaron '+v+' '+m.obj+'. '+m.a+' + '+b+' = '+v+'.','Sumar ambas jornadas',m.a+' y '+b,
   'Al restar el primer día recupero '+b+'.',v-m.a===b&&b/m.factor===m.a)
 }
 if(m?.tipo==='venta'&&/\b(?:gast\w*|cost\w*|gananci\w*|gane|beneficio|ingreso\w*)\b/.test(n)){
  const v=m.cantidad*m.precio,datos=m.cantidad+' × '+fmt(m.precio)+' = '+fmt(v)+' '+m.moneda
  const coste=n.match(/\b(?:gaste|costo total|coste total|gastos totales|me costo) (?:de |fue de )?(\d+(?:\.\d+)?) (\p{L}+)\b/u)
  if(coste&&coste[2]===m.moneda&&!/\bno\b/.test(n))m={...m,coste:+coste[1]}
  if(m.coste==null)return espera(m,'El ingreso bruto es de '+fmt(v)+' '+m.moneda+'. Falta el costo total para calcular la ganancia neta.',datos)
  const neto=v-m.coste
  return listo(m,neto,'La ganancia neta es de '+fmt(neto)+' '+m.moneda+'.','Restar los gastos al ingreso',datos,fmt(neto)+' + '+fmt(m.coste)+' = '+fmt(v)+'.',igual(neto+m.coste,v))
 }
 return null
}

function intervalo(n,m,q){
 // Los dos puntos contienen información de minutos. Usar la entrada
 // original antes de que la normalización separe hora y minuto.
 if(/\d:\d/.test(q)){
  const lectura=[...q.matchAll(/\b(\d{1,2}):(\d{2})\b/g)]
  if(lectura.length!==2||lectura.some(r=>+r[1]>23||+r[2]>59)||/\d:\d{2}:\d/.test(q))return null
  n=normal(q.replace(/\b(\d{1,2}):(\d{2})\b/g,'$1 y $2'))
 }
 const horas=[...n.matchAll(/\ba las? (\d+)(?: y (media|cuarto|\d+))?(?: de (?:la |esa (?:misma )?)?(mañana|tarde|noche))?/g)]
 if(horas.length===2&&/\b(?:salio|sali|salimos|partio|empezo|inicio|comenzo)\b/.test(n)&&/\b(?:llego|llegue|llegamos|termino|finalizo|acabo)\b/.test(n)){
  const convertir=([,,franja,periodo],i)=>{
   const h=+horas[i][1],min=franja==='media'?30:franja==='cuarto'?15:+franja||0
   if(h>23||min>59||periodo&&h>12)return NaN
   return (periodo?h%12+(periodo==='mañana'?0:12):h)*60+min
  }
  const [a,b]=horas.map(convertir)
  if(!(a<=b))return null
  m={tipo:'intervalo',tema:'duración entre horas',a,b}
  if(!/cuant[oa]s|que tiempo|calcula/.test(n))return [m,null]
 }
 if(m?.tipo!=='intervalo'||!/\b(?:cuantos minutos|cuanto (?:tiempo|tardo|duro)|en minutos)\b/.test(n))return null
 const v=m.b-m.a
 return listo(m,v,'Transcurrieron '+v+' minutos.','Restar las horas en minutos',m.a+' y '+m.b+' minutos desde medianoche',m.a+' + '+v+' = '+m.b+'.',m.a+v===m.b)
}

const escalaLongitud={mm:.001,cm:.01,m:1,km:1000}
function geometria(n,m){
 const nueva=n.match(/\b(triangulo|rectangulo)\b/)?.[1]
 if(nueva&&!(m?.obj===nueva&&/\b(?:mismo|ese|este|anterior)\b/.test(n)))m={tipo:'geometria',tema:nueva,obj:nueva}
 if(m?.tipo!=='geometria'||!/\b(?:base|altura|largo|ancho|area|perimetro|superficie)\b/.test(n))return null
 const xs=[...n.matchAll(/(?<![\w.%+-])(\d+(?:\.\d+)?) *(mm|cm|km|m|milimetros?|centimetros?|kilometros?|metros?)\b/g)]
 if(xs.length>2||xs.length!==medidasDeTexto(n).length||/\b(?:radio|diagonal|hipotenusa|circulo|aumenta en|disminuye en|mas|menos)\b/.test(n))return null
 const etiquetas=new Set()
 for(const x of xs){
  const previo=n.slice(0,x.index).trim().match(/\b(base|altura|largo|ancho)(?: de(?: un| una| el| la)? (?:rectangulo|triangulo))?(?: (?:es|mide|a|de|ahora|vale|fuera|son)){0,3}$/)?.[1]
  const posterior=n.slice(x.index+x[0].length).match(/^ (?:de )?(largo|ancho|base|altura)\b/)?.[1]
  const rotulo=previo||posterior
  const clave=/^(?:base|largo)$/.test(rotulo)?'a':rotulo?'b':null
  if(!clave||etiquetas.has(clave)||!+x[1])return null
  etiquetas.add(clave)
  const u=x[2].replace(/^milimetros?$/,'mm').replace(/^centimetros?$/,'cm').replace(/^kilometros?$/,'km').replace(/^metros?$/,'m')
  m={...m,[clave]:{n:+x[1],u}}
 }
 if(!m.a&&!m.b)return null
 if(/\ben (?:mm|cm|m|km|milimetros?|centimetros?|metros?|kilometros?)(?:²|2| al cuadrado| cuadrados?)?$/.test(n))return null
 const perimetro=n.includes('perimetro')||!/\b(?:area|superficie)\b/.test(n)&&m.perimetro
 if(!/\b(?:perimetro|area|superficie)\b/.test(n)&&!m.ultimo)return [m,null]
 if(!m.a||!m.b)return espera(m,'Falta '+(!m.a?'la base':'la altura')+' con su unidad.')
 if(m.obj==='triangulo'&&perimetro)return espera(m,'Para el perímetro necesito las longitudes de los tres lados. La altura no determina los otros lados.')
 const {a,b}=m,u=a.u
 const x=a.n,y=b.n*escalaLongitud[b.u]/escalaLongitud[u]
 const d=m.obj==='triangulo'?2:1
 const v=perimetro?2*(x+y):x*y/d
 const op=perimetro?'2 × ('+fmt(x)+' + '+fmt(y)+')':fmt(x)+' × '+fmt(y)+(d===2?' ÷ 2':'')
 const unidad=u+(perimetro?'':'²')
 const prueba=perimetro?fmt(v)+' ÷ 2 − '+fmt(x):fmt(v)+' × '+d+' ÷ '+fmt(x)
 return listo({...m,perimetro},v,'El '+(perimetro?'perímetro':'área')+' es '+fmt(v)+' '+unidad+'. '+op+' = '+fmt(v)+'.',op,fmt(a.n)+' '+a.u+' y '+fmt(b.n)+' '+b.u,
  prueba+' = '+fmt(y)+' '+u+'.',igual(perimetro?v/2-x:v*d/x,y))
}

// El cálculo de estas magnitudes reutiliza la doble comprobación del lector
// de medidas. Aquí conservamos por separado el problema, los datos y la pregunta.
const modelos=[
 ['distancia',/\bdistancia\b/,'rapidez','tiempo'],
 ['rapidez',/\b(?:rapidez|velocidad media)\b/,'distancia','tiempo'],
 ['energía cinética',/\benergia cinetica\b/,'masa','rapidez'],
 ['densidad',/\bdensidad\b/,'masa','volumen'],
 ['fuerza neta',/\bfuerza(?: neta)?\b/,'masa','aceleracion'],
 ['aceleración',/\baceleracion\b/,'fuerza','masa'],
 ['corriente',/\b(?:corriente|intensidad de corriente|amperios|amperes)\b/,'voltaje','resistencia'],
 ['voltaje',/\bvoltaje\b/,'corriente','resistencia'],
 ['resistencia',/\bresistencia\b/,'voltaje','corriente']
]
const fisicas=new Map()
function registrar(k,u,alias){
 for(const t of [u.toLowerCase(),...alias.split('|')])fisicas.set(t,{k,u})
}
registrar('masa','kg','kilogramos|kilogramo|kilo|kilos')
registrar('masa','g','gramo|gramos')
registrar('volumen','mL','mililitros|mililitro')
registrar('volumen','L','litro|litros')
registrar('volumen','cm³','cm3|cm^3|centimetros cubicos')
registrar('volumen','m³','m3|m^3|metros cubicos')
registrar('distancia','km','kilometro|kilometros')
registrar('distancia','m','metros|metro')
registrar('tiempo','h','horas|hora')
registrar('tiempo','s','segundos|segundo')
registrar('tiempo','min','minuto|minutos')
registrar('rapidez','m/s','metros por segundo|metro por segundo')
registrar('rapidez','km/h','kilometros por hora|kilometro por hora')
registrar('aceleracion','m/s²','m/s2|m/s^2|metros por segundo al cuadrado')
registrar('fuerza','N','newton|newtons')
registrar('voltaje','V','voltios|voltio|volts|volt')
registrar('resistencia','Ω','ohmios|ohmio|ohms')
registrar('corriente','A','amperios|amperio|amperes')
const magnitud=new RegExp('(?<![\\p{L}\\d.,+/-])('+numero.slice(1,-1)+'|una?(?= )) *('+[...fisicas.keys()].sort((a,b)=>b.length-a.length).join('|').replaceAll('^','\\^')+')(?![\\p{L}\\d²³/^])','gu')
const leyenda={tiempo:'el tiempo o duración del trayecto',distancia:'la distancia recorrida',rapidez:'la rapidez',masa:'la masa',volumen:'el volumen',fuerza:'la fuerza neta',aceleracion:'la aceleración',corriente:'la corriente',voltaje:'el voltaje',resistencia:'la resistencia'}
function fisica(n,m,q){
 if(/\b(?:angular|relativista|potencial|poblacion|poblacional|de carga|concentracion|de energia|gravedad|peso|promedio de|circuito en|en serie|en paralelo|altern[ao]|viajes|caida libre|velocidad inicial|velocidad final)\b/.test(n))return null
 if(/\b(?:ML|Ml|Mg|MV|MA|Mm)\b/.test(q))return null
 const xs=[...n.matchAll(magnitud)]
 if(xs.length>2)return null
 const nuevos={}
 let rotuloIncompatible=false
 for(const r of xs){
  const {k,u}=fisicas.get(r[2])
  if(nuevos[k]||k==='corriente'&&r[2]==='a'&&!q.includes('A'))return null
  const nombre=n.slice(0,r.index).trim().match(/\b(masa|volumen|distancia|tiempo|rapidez|velocidad|fuerza|aceleracion|corriente|voltaje|resistencia)(?: neta| media)?(?: es| mide| vale)?(?: de)?$/)?.[1]
  if(nombre&&(nombre==='velocidad'?'rapidez':nombre)!==k)rotuloIncompatible=true
  nuevos[k]={v:aNumero(r[1]),u}
 }
 if(xs.length&&/\d/.test(n.replace(magnitud,'').replace(/(?:m\/s|cm|m)\^?[23]/g,'')))return null
 const movimiento=/\b(?:recorr\w+|viaj\w+|trayecto|avanz\w+|distancia|recorri)\b/.test(n)
 const incompleta=/\b(?:falta|faltan|hace falta|necesit\w+|no conozco|no se cuanto|desconozco|que dato|no tengo)\b/.test(n)
 const pregunta=/\b(?:cuant[oa]s?|cual|que (?:fuerza|rapidez|distancia|aceleracion|corriente|velocidad|densidad|dato)|calcul\w*|halla|determina|averigua|dime|obten|expresalo)\b/.test(n)
 // Una magnitud puede aparecer como dato sin que se pregunte por ella.
 // Evitar convertir el voltaje mencionado en la incógnita de una pregunta de potencia.
 const solicitud=normal(q.split('¿').at(-1))
 const retomado=m?.tipo==='fisica'&&/\b(?:volvamos|retoma\w*|regres\w*|volviendo)\b/.test(n)
 const objetivos=modelos.filter(([,re])=>re.test(solicitud))
 const textoObjetivo=solicitud.replace(/\b(?:a |con )?(?:rapidez|velocidad) constante\b/g,' ')
 const consultaSimple=pregunta&&!/\b(?:potencia|watts?|vatios?|energia potencial|serie|paralelo|direccion|sentido|donde|trayectoria|otros?|otras?|adicional\w*|flota|hunde|empuje)\b/.test(n)
 if(m?.delegada&&xs.length===1){
  if(retomado)return null
  const [,,a,b]=m.modelo
  // La misma medida acompañada de otra operación, o una tercera magnitud,
  // exige el historial anterior, no un reemplazo del dato que se repite.
  if(!(nuevos[a]||nuevos[b])||/\b(?:duplic\w*|triplic\w*|doble|mitad|triple|mism[oa]s? \d|mismo recorrido|otra|otro|adicional\w*)\b/.test(n))return null
 }
 const posible=modelos.filter(([tema,re,a,b])=>nuevos[a]&&nuevos[b]&&(re.test(n)||tema==='rapidez'&&movimiento||tema==='densidad'&&/\b(?:volumen|masa|muestra)\b/.test(n)))
 if(!posible.length&&xs.length===2&&!pregunta){
  const pares=modelos.filter(([,re,a,b])=>nuevos[a]&&nuevos[b])
  if(pares.length===1)return [{tipo:'fisica',tema:pares[0][0],valores:nuevos,modelo:pares[0]},null]
 }
 if(posible.length===1){
  m={tipo:'fisica',tema:posible[0][0],valores:nuevos,modelo:posible[0]}
  if(m.tema==='corriente')m.obj='circuito'
  if(!pregunta)return [m,null]
  if(!consultaSimple||!posible[0][1].test(textoObjetivo))return null
 }else if(xs.length===1&&objetivos.length===1&&objetivos[0].slice(2).some(k=>nuevos[k])&&consultaSimple&&
   (incompleta||/\b(?:calcula\w*|halla|determina|averigua|obten|dime|cual es|cual fue|que rapidez|que fuerza|que aceleracion)\b/.test(textoObjetivo))){
  m={tipo:'fisica',tema:objetivos[0][0],valores:nuevos,modelo:objetivos[0]}
 }else if(m?.tipo==='fisica'){
  const [tema,re,a,b]=m.modelo
  if(tema==='densidad'&&m.calculo&&!xs.length&&/\b(?:partes|mitad\w*|trozos|piezas)\b/.test(n)&&/\b(?:cort\w*|divid\w*|parto|parte|partim\w*)\b/.test(n)&&re.test(n)){
   if(!/\b(?:uniforme|homogene[ao])\b/.test(n)||/\b(?:no|heterogene[ao])\b/.test(n))return espera(m,'Necesito saber si la composición del material es uniforme.')
   const c=m.calculo
   const k=Number(n.match(/(\d+) (?:partes|trozos|piezas) iguales/)?.[1]||(/mitad/.test(n)?2:0))
   if(!k)return null
   const [x,y]=[m.valores[a].v,m.valores[b].v]
   return listo(m,c.resultado,'La densidad se mantiene en '+fmt(c.resultado)+' '+c.unidad+'. En un material uniforme, la masa y el volumen de cada parte disminuyen en la misma proporción.',
    'Conservar la razón masa/volumen',c.datos.join(' y '),'Al dividir tanto la masa como el volumen entre '+k+', su cociente no cambia. '+c.prueba,igual((x/k)/(y/k),x/y))
  }
  const extra=xs.length===1?Object.keys(nuevos)[0]:null
  const factor=/\b(?:doble|duplica\w*|duplico|dobla)\b/.test(n)?2:/\b(?:triple|triplica\w*|triplico)\b/.test(n)?3:/\bmitad\b/.test(n)?.5:null
  const conversion=/^(?:y |ahora |cuanto es |eso |ese resultado |expresalo |damelo |como seria |cuanto seria )*en (?:km\/h|m\/s|metros por segundo|kilometros por hora)$/.test(n)
  if(m.calculo&&/^(?:y |si |ahora |supongamos |con |que pasa si )/.test(n)&&/\b(?:aument\w*|disminu\w*|se reduce|sube|baja)\b/.test(n)){
   const modificacion=q.replace(/^[¿¡ ]*(?:(?:y|ahora|entonces|pues|pero)[, ¿¡]+)+/iu,'').replace(/ (?:sin cambiar|con (?:el|la|esa|ese|esta|este) mism[ao]|manteniendo|y (?:se )?mant\w+)\b.+$/iu,'')
   try{
    const c=supuesto61(m.calculo,modificacion)
    const v={...m.valores}
    for(const [i,k] of [a,b].entries()){
     const [valor,u]=c.datos[i].split(' ')
     v[k]={v:Number(valor.replace(',','.')),u}
    }
    return listo({...m,valores:v,calculo:c},c.resultado,c.resumen,c.metodo,c.datos.join(' y '),c.prueba,true)
   }catch{return espera(m,'Aclara una sola medida, si estás cambiando su valor final o sumando una diferencia, y la unidad.')}
  }
  if(extra){
   if(![a,b].includes(extra))return null
   const etiquetas=n.split(/\b(?:(?:con|a) (?:el|la|esa|ese|esta|este) mism[oa]|sin cambiar|manteniendo|mientras)\b/)[0].match(/\b(?:masa|volumen|tiempo|distancia|aceleracion|fuerza|rapidez|voltaje|corriente|resistencia)\b/g)||[]
   if(etiquetas.some(x=>x!==extra))return espera(m,'La unidad y la magnitud no concuerdan. Aclara qué entrada quieres cambiar.')
   if(/\b(?:mas|menos|aumenta en|disminuye en|aumento en|se duplica|mitad|doble)\b/.test(n))return null
   if(m.valores[extra]&&!/^(?:y |si |ahora |supongamos |cambia |en cambio |en vez |con )/.test(n))return null
   m={...m,valores:{...m.valores,...nuevos}}
  }else if(factor&&/^(?:y |si |ahora |supongamos |con |que pasa si )/.test(n)&&!/\d/.test(n)){
   const foco=n.split(/\b(?:(?:con|a) (?:el|la|esa|ese|esta|este) mism[oa]|y se mantiene|sin cambiar|manteniendo|mientras)\b/)[0]
   const keys=[a,b].filter(k=>new RegExp('\\b'+(k==='rapidez'?'(?:rapidez|velocidad)':k)+'\\b').test(foco))
   if(keys.length!==1||!m.valores[keys[0]])return null
   const k=keys[0],dato=m.valores[k]
   m={...m,valores:{...m.valores,[k]:{...dato,v:dato.v*factor}}}
  }else if(xs.length||!(pregunta&&re.test(n)||incompleta||conversion&&tema==='rapidez'))return null
 }else return null
 if(rotuloIncompatible)return espera(m,'No coincide el nombre de la medida con su unidad. Comprueba qué cantidad corresponde a cada unidad.')
 const resuelta=!retomado&&xs.length===2&&pregunta&&!!resolverFisica59(q)?.respuesta
 const [tema,,a,b]=m.modelo
 const x=m.valores[a],y=m.valores[b]
 const dato=[x,y].filter(Boolean).map(d=>fmt(d.v)+' '+d.u).join(' y ')
 if(!x||!y)return espera(m,'Para calcular '+tema+' me falta '+leyenda[!x?a:b]+' con su unidad.',dato)
 if(incompleta&&!pregunta)return null
 const destino=n.match(/\ben (m|km|metros|kilometros|km\/h|m\/s|cm\/s|metros por segundo|kilometros por hora|g\/ml|kg\/m[³3]|g\/cm[³3]|m\/s[²2]|metros por segundo al cuadrado|n|kn|newtons|j|kj|julios|joules|v|voltios|a|amperios|ω|ohmios)$/)
 if(!destino&&/\ben (?:\p{L}+|[^\s]*[²³/^][^\s]*)$/u.test(n)&&!/\ben (?:el|la|total|promedio|conjunto|movimiento|reposo)$/.test(n))
  return resuelta?null:espera(m,'Indica una unidad de salida compatible con '+tema+'.',dato)
 try{
  const c=calcular61(dato,'Calcula '+tema+(destino?' en '+destino[1]:''))
  // El motor 59 recibe el enunciado crudo para mantener su propio hilo.
  // Conservar una copia numérica permite convertir en un turno aparte.
  if(resuelta)return [{...m,calculo:c,delegada:true},null]
  return listo({...m,calculo:c,delegada:false},c.resultado,c.resumen,c.metodo,dato,'Contrasté la fórmula con los datos en unidades SI. '+c.prueba,true)
 }catch{
  return resuelta?null:espera(m,'No pude confirmar '+tema+'. Revisa las unidades, el signo y los divisores de la cuenta.',dato)
 }
}

export function crearCalculo64(){
 let activo=null,t=0,recientes=[]
 function borrar(){activo=null;t=0;recientes=[]}
 function turno(q){
  if(typeof q!=='string'||q.length>640||!q.trim()||q.trim().startsWith('/')){borrar();return null}
  let texto=normal(q)
  const sinTema=texto.replace(/^(?:(?:ahora |mejor |oye |franky )?(?:cambiando de tema|cambiemos de tema|cambio de tema|otra cosa|otra pregunta|otra duda|otro tema|pasemos a otra cosa|por otro lado|aparte|dejemos eso)(?: |$))+/,'')
  if(sinTema!==texto){activo=null;texto=sinTema}
  if(activo?.tipo==='geometria'&&/\b(?:perimetro|area)\b/.test(texto))texto=texto.replace(/\bolvida (?:el |la )?(?:area|perimetro) (?=.*\b(?:perimetro|area)\b)/,'')
  if(/\b(?:olvida|borra todo|borra el hilo|no guardes|no aprendas|privado|pausa|cambio de tema)\b/.test(texto)){borrar();return null}
  t++
  recientes=recientes.filter(c=>t-c.t<=8)
  let m=activo
  activo=null
  const volver=texto.match(/^(?:volviendo|regresando|retomando|vuelvo|volvamos|regresemos|sobre) (?:a |al |lo de |el |la |las |los )*(\p{L}+) /u)
  if(volver){
   const candidatos=recientes.filter(c=>c.obj&&lema62(c.obj)===lema62(volver[1]))
   if(candidatos.length!==1)return null
   m=candidatos[0]
  }
  if(!m&&!/\d|\b(?:cero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|veinti\w+|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|mil)\b/.test(texto))return null
  if(/^(?:crea|abre|edita|guarda|descarga|lee|mira|escribe|busca|borra|instala|ejecuta|enseña|recuerda)\b/.test(texto)||/\b(?:aproximadamente|al menos|tal vez|posiblemente|quizas|sin contar|excepto|ignora|descarta|nunca|no uses|no tomes|menos de|mas de)\b/.test(texto))return null
  const n=cifras(texto)
  if(/\b(?:no (?:hay|son|es|fueron|tenemos|habia|cuesta|valen|cuestan|recorrio|tarda|tardo|tardamos|tengo|mide|tiene|tienen|guardo)|menos de|mas de|entre \d+ y \d+)\b[^.]{0,45}\d|[<>±~≈]/.test(n))return null
  if(/\b(?:alrededor de|a lo sumo|unas? cuantas?|varios|varias)\b/.test(n))return null
  if(m?.r&&m.propuesto==null&&/^(?:por que|como lo sabes|como lo comprobaste|como lo calculaste|que datos usaste|que operacion usaste|compruebalo|explicamelo)$/.test(n)){
   activo=m
   return {...m.r,texto:m.r.datos+'. '+m.r.prueba}
  }
  if(medidasDeTexto(n).some(x=>!bien(x)))return null
  for(const resolver of [ecuacion,estadistica,porcentaje,proporcion,geometria,intervalo,tiempos,trabajo,contraste,parteGrupo,grupos,precio,aritmetica,fisica]){
   const par=resolver(n,m,q)
   if(!par)continue
   const [modelo,r]=par
   activo={...modelo,t,r}
   if(activo.obj)recientes=[activo,...recientes.filter(c=>c.obj!==activo.obj)].slice(0,6)
   return r
  }
  return null
 }
 return {turno,borrar,contraste:()=>activo?.delegada && !activo.r ? activo.calculo : null}
}
