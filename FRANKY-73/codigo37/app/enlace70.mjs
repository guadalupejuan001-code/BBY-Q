// Recupera una incógnita a través de turnos. No inventa pares observados
// para justificar una operación que el hablante ha dado explícitamente.
import {cantidad56} from './numero56.mjs'
const limpia=q=>q.normalize('NFC').toLowerCase().replace(/[¿?¡!,.:;]+/gu,' ').replace(/\s+/gu,' ').trim()
const plano=x=>x.replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
const numero=t=>/^\d{1,6}$/.test(t)?Number(t):cantidad56(t)
const entero=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000
const nombre=/^[a-záéíóúüñ]{2,28}$/u
const palabras=/^(?:de|en|sin|por|para|es|son|se|con|me|un|una|del|al|y|los|las|que|como|dan|hay|tiene|tengo|mas|menos|entre|cada|ya|otro|da|si|salen|sale|vale|serian|seria|cuantos|cuantas|deben|eran|esos|estos|y)$/u
const unidad=t=>t&&nombre.test(t)&&!palabras.test(plano(t))&&numero(t)===null
export function equivale70(a,b){
 if(!a||!b)return false
 const [u,v]=[a,b].map(plano).sort((x,y)=>x.length-y.length)
 return v===u||v===u+'s'||v===u+'es'||v===u.replace(/z$/,'c')+'es'
}
const igual=equivale70
export const excepcion70=t=>/\b(?:si no|no (?:tengo|entran|son|hay|tuviera|dispongo|recibo|sale|salen)|pero|vaci[ao]s?|algun[oa]s?|excep\w+|excluy\w+|fals[ao]s?|mentira\w*|errone\w*|incorrect\w*|desmentid\w*|tal vez|aproximadamente|se pierde\w*|se rompen|rota\w*|a veces|quizas|solo si|a menos que)\b/.test(t)
export const inversa70=(h,d)=>!!(h&&d&&igual(h.entrada,d.salida)&&igual(h.salida,d.entrada)&&!igual(h.entrada,h.salida))

const evadir=/\b(?:distint\w*|cada|otro criterio|no|nunca|sin saber|por (?:hora|minuto|dia|segundo)|cambi\w*|excepto|tope|descuento|menor|mayor|prioridad|menos|mas|letras|palabras|caracteres|edad|deletrea|traduce|significa|dias|minutos|horas|dinero|porcentaje|precio|costo|orden|promedio|falta\w*)\b/
export function consulta70(q){
 if(/[-+−=×÷/*%→]|\d[.,]\d/u.test(q))return null
 const s=limpia(q),t=plano(s)
 if(!/\b(?:(?:es[ae]|mism[oa]|aquell[ao]) (?:regla|patron|relacion|transformacion|operacion|pauta|logica|proporcion|modelo|metodo)|(?:regla|relacion|patron|proporcion|transformacion|pauta|metodo|procedimiento|operacion|modelo) (?:se (?:mantiene|conserva|repite)|anterior|de antes)|(?:aplica|traslada|usa|transfiere|lleva) (?:esa|la misma) idea|lo mismo|como antes)\b/u.test(t)||evadir.test(t)||excepcion70(t))return null
 const palabras=s.split(' '),p=t.split(' ')
 const salida=palabras[p.findIndex(w=>/^cuant[ao]s$/.test(w))+1]
 if(!p.some(w=>/^cuant[ao]s$/.test(w))||!unidad(salida))return null
 const cantidades=p.flatMap((w,i)=>/^(?:un|una)$/.test(w)||numero(w)===null?[]:[i])
 if(cantidades.length!==1)return null
 const i=cantidades[0],entrada=palabras[i+1],x=numero(p[i])
 if(!entero(x)||!unidad(entrada)||!/(?:^| )(?:si|al|para|con|de|a|entran|recibo|tengo|hay|entrar|llegan|pongo|uso|meto|entrego|coloco|van|ingresan|llegaran|llegaron|entraron)$/.test(p.slice(0,i).join(' ')))return null
 return {x,entrada,salida}
}
export function pedir70({x,entrada,salida}){
 const texto='Me falta la regla que relaciona '+entrada+' con '+salida+'. Tengo '+x+' '+entrada+'. ¿Qué operación aplico? También puedes darme dos o más ejemplos de entrada y salida.'
 return {texto,prueba:texto,limite:'Una cantidad inicial por sí sola no indica cómo se transforma.',patron:'Pendiente',fuente:'',duda:true}
}
export const corrige70=t=>/^(?:no era asi|no en realidad|corrijo|correccion|rectifico|me equivoque|mejor dicho|la regla correcta es|en realidad|no es asi)\b/.test(t)
export function leerRegla70(q,consulta){
 if(/[¿?=→+−×÷/%-]|\d[.,]\d/.test(q))return null
 const t=plano(limpia(q)).replace(/^(?:no era asi|no en realidad|corrijo|correccion|rectifico|me equivoque|mejor dicho|la regla correcta es|en realidad|no es asi) /,'').replace(/^(?:(?:la )?(?:regla|operacion|relacion) es |hay que |tienes que |debes |se )/,'')
 const fuente=q.trim()
 const op=t.match(/^(?:(multiplic(?:a|ar)|multiplicalo|multiplicala) (?:la entrada |el numero |el valor )?por|(sum(?:a|ar)|suma(?:le|lo)|agreg(?:a|ar)|anad(?:e|ir)|añad(?:e|ir))|(rest(?:a|ar)|restale)) ([a-zñ]+|\d{1,6})(?: a (?:la entrada|ese numero|cada entrada))?$/u)
 if(op){
  const x=numero(op[4])
  if(entero(x))return {a:op[1]?x:1,b:op[1]?0:op[2]?x:-x,fuente}
 }
 if(/^(?:el doble|el triple|el cuadruple|duplica|triplica|cuadruplica)(?: de la entrada| la entrada)?$/.test(t))return {a:/doble|duplica/.test(t)?2:/triple|triplica/.test(t)?3:4,b:0,fuente}
 const m=t.match(/^(?:(?:por|para) )?cada ([a-zñ]+) (?:da|produce|genera|equivale a|aporta|hay|salen|obtengo|recibo|son|entrega|rinde) ([a-zñ]+|\d{1,6}) ([a-zñ]+)$/u)
 const z=t.match(/^(?:(?:hay|son|obtengo|recibo|salen|da|dame) )?([a-zñ]+|\d{1,6}) ([a-zñ]+) por (?:cada )?([a-zñ]+)$/u)
 if(!m&&!z)return null
 const [u,k,v]=m?m.slice(1):[z[3],z[1],z[2]]
 if(!entero(numero(k)))return null
 if(!igual(u,consulta.entrada)||!igual(v,consulta.salida))return {error:true}
 return {a:numero(k),b:0,fuente}
}
export function aplicar70(regla,consulta){
 const {a,b,fuente}=regla,{x,entrada,salida}=consulta
 const y=a*x+b
 const formula=(a===1&&b?'entrada':a+' × entrada')+(b?' '+(b<0?'−':'+')+' '+Math.abs(b):'')
 const calculo=formula.replace('entrada',String(x))+' = '+y+'.'
 const texto='Con esa regla, para '+x+(entrada?' '+entrada:'')+' obtengo '+y+(salida&&y!==1?' '+salida:'')+'. '+calculo
 return {texto,valor:String(y),fuente,patron:'Salida = '+formula+'.',prueba:'Me indicaste «'+fuente+'». Sustituí la entrada en tu regla. '+calculo+' Es un cálculo condicional.',limite:'Solo se aplica mientras se conserve la regla que me diste. El cálculo no demuestra que el fenómeno real siga esa relación.'}
}

// Una regla deducida conserva las condiciones que acompañan a los ejemplos.
// Las entradas de muestra por sí solas no declaran límites de validez.
export function dominio70(t){
 if(!/\b(?:intervalo|rango|valida|valido|cumple|funciona|regla|aplica|lineal|relacion|comprobad[oa]|patron)\b/.test(t))return
 const zona=/\b(?:desde|de|entre) ([a-zñ]+|\d{1,6}) (?:hasta|a|y) ([a-zñ]+|\d{1,6})\b/gu
 const zonas=[...t.matchAll(zona)].filter(m=>entero(numero(m[1]))&&entero(numero(m[2])))
 if(!zonas.length)return
 const [m]=zonas
 const min=numero(m[1]),max=numero(m[2])
 if(zonas.length>1||min>max||/\b(?:no aplica|menos de|excepto|sin incluir|exclusive|excluid[oa]s?|salvo|fuera de|abierto)\b/.test(t))
  return {error:'No puedo determinar los extremos válidos. ¿Cuál es el mínimo y el máximo y se incluyen ambos?'}
 return {min,max,nota:'El intervalo indicado va de '+min+' a '+max+', incluidos ambos extremos.'}
}
export function nuevaCantidad70(t,consulta){
 const m=t.match(/^(?:(?:y|pues|entonces|ahora|mejor|en ese caso) )*(?:para|con|si (?:tengo|son|uso|entran|pongo|llegan)) ([a-zñ]+|\d{1,6})(?: ([a-zñ]+))?$/u)
 if(!m||!entero(numero(m[1]))||m[2]&&!equivale70(m[2],consulta.entrada))return
 return {...consulta,x:numero(m[1])}
}
