// Un número transferible siempre lleva su unidad y su procedencia. No se
// interpreta como observación cualquier cifra que figure en la respuesta.
import {cantidad56,sustantivo56} from './numero56.mjs'
const norm=s=>s.toLowerCase().normalize('NFC').replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).replace(/(\d),(?=\d)/g,'$1.').replace(/[¿?¡!,;:]/gu,' ').replace(/\.(?!\d)/g,' ').replace(/\s+/g,' ').trim()
const cifra=s=>/^\d+(\.\d+)?$/.test(s)?+s:cantidad56(s)
const num='(?:\\d+(?:\\.\\d+)?|un[ao]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieci[a-z]+|veinte|veinti[a-z]+|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien)'
const rx=p=>new RegExp(p,'u')
const fmt=v=>String(Number(v.toPrecision(12))).replace('.',',')
const valido=v=>Number.isFinite(v)&&Math.abs(v)<=1e13
const base=u=>sustantivo56(u)?.lema||u
const nom=u=>base(u||'')
const forma=(u,v)=>/^[a-zñ]{3,}$/.test(u)&&v===1?(sustantivo56(u)?.singular||u):u
const valor=(v,u)=>fmt(v)+(u?' '+forma(u,v):'')
const clases={g:['masa',1],mg:['masa',.001],kg:['masa',1000],l:['volumen',1],ml:['volumen',.001],km:['longitud',1000],m:['longitud',1],cm:['longitud',.01],'km²':['area',1e6],'m²':['area',1],'cm²':['area',.0001],ha:['area',1e4],s:['tiempo',1],min:['tiempo',60],h:['tiempo',3600]}
const nombres={gramo:'g',kilogramo:'kg',kilo:'kg',miligramo:'mg',litro:'l',mililitro:'ml',metro:'m',kilometro:'km',centimetro:'cm',hora:'h',minuto:'min',segundo:'s',hectarea:'ha'}
const codigo=u=>Object.hasOwn(nombres,nom(u))?nombres[nom(u)]:u
function convertir(v,a,b){
 if(a===b||nom(a)===nom(b))return v
 const x=clases[codigo(a)],y=clases[codigo(b)]
 return Array.isArray(x)&&Array.isArray(y)&&x[0]===y[0]?v*x[1]/y[1]:null
}
export function dato60(v,u,tipo='',origen='resultado anterior',partes=[]){
 if(!valido(v)||typeof u!=='string'||!u||u.length>50)return null
 const unidad=u.trim()
 return {valor:v,unidad,tipo:tipo||clases[codigo(unidad)]?.[0]||'cantidad',origen,partes}
}
function salida(tema,resultado,razon,texto){
 return {tema,estado:{tipo:'cantidad',etiquetas:resultado?[resultado.unidad,resultado.tipo]:[],resultado},texto,razon,resultado,valor:resultado?.valor,unidad:resultado?.unidad}
}
const duda=(s,anterior)=>salida('datos por aclarar',anterior,'Verifiqué unidades y referencias.',s)
const unidadNoContable=/^(?:euros?|pesos?|dolares?|km|m|cm|mg|kg|g|ml|l|h|min|s|[JAWVKNR]|Ω|%|.*[²³]|.*\/.*)$/
function deGrupo(n){
 const a=n.match(rx('(?:hay|tengo|somos|tenemos|son|con|compuesto por|formado por|de los|de las|de|contamos|reune) ('+num+') ([a-zñ]{3,})\\b'))
 const k=n.match(/\b(\d+(?:\.\d+)?) *(?:%|por ciento)/)
 if(!a||!k||!/\bcuant[ao]s\b/.test(n)||/\b(?:precio|ahorra|descuento|interes|rebaja|aumento|cuesta|variacion|probabilidad|subio|bajo|disminuyo|rebajan|peso|euros?|pesos?|personas por|incrementa|porcentuales|resta|quedan|faltan|faltaron|otros|demas|concentracion|queda|falta|no|nunca|despues|restante|salieron|salio)\b/.test(n))return null
 const total=cifra(a[1]),p=+k[1]
 if(!total||p>100||p<0||k.index<a.index||[...n.matchAll(/%|por ciento/g)].length!==1||/[0-9]/.test(n.replace(a[0],'').replace(k[0],'')))return null
 const parte=total*p/100
 if(!valido(parte)||!Number.isInteger(parte)&&!unidadNoContable.test(a[2]))return null
 const op=fmt(total)+' × '+fmt(p)+' / 100 = '+valor(parte,a[2])+'.'
 const r=dato60(parte,a[2],'cantidad','subgrupo')
 return salida('porcentaje',r,'Apliqué la proporción al número total.',op)
}
const dias='lunes|martes|miercoles|jueves|viernes|sabado|domingo'
function sumar(n){
 if(!/\ben total\b|\btotal de\b|\bentre tod[oa]s?\b/.test(n)||!/\b(?:cuant[oa]s|suma|calcula)\b/.test(n)||/[%°=²/]|\b(?:cada|no|menos|perdio|perdieron|regalo|vendio|vende|prest[o]|quedan|falta|diferencia|mitad|despues|salieron|menos|usaron|vuelvo|ya habia|entre ellos|de ellos|sobra|mismos|ayer|antes|recibe de)\b/.test(n))return null
 const t=n.split(/\b(?:cuant[oa]s|suma|calcula)\b/)[0]
 const a=[...t.matchAll(new RegExp('(?:^| )('+num+') ([a-zñ]{2,})\\b','gu'))]
 const m=n.match(/cuant[oa]s ([a-zñ]+)(?: [a-zñ]+){0,4} en total/)
 if(a.length<2||a.length>12||!a[0][1].match(/^\d|^(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)$/))return null
 const fecha=rx('\\bel ('+dias+')\\b').test(t)
 const partes=[]
 for(let j=0;j<a.length;j++){
  const z=a[j],v=cifra(z[1])
  if(!Number.isSafeInteger(v)||v<0)return null
  const dia=fecha&&t.slice(z.index).match(rx('^ ?'+num+' (?:[a-zñ]+ )?el ('+dias+')\\b'))
  if(fecha&&!dia)return null
  const nombre=fecha&&z[2]==='el'?a[0][2]:z[2]
  if(/^(el|la|los|las|del|en|al|con|para|por|dias?|veces|semanas?|a[nñ]os?|meses?|metros?|pesos?|euros?|cajas? de)$/.test(nombre)||clases[codigo(nombre)])return null
  partes.push({nombre:dia?dia[1]:nombre,valor:v,unidad:nombre})
 }
 const misma=partes.every(z=>nom(z.unidad)===nom(partes[0].unidad))
 const pedido=m?.[1]
 const grupo=misma?partes[0].unidad:pedido
 if(!grupo||(!misma&&(!/\b(?:contamos|cuentan|cuento|contaron|hay|tiene|tenemos|censo|reunimos|registramos)\b/.test(t)||partes.some(z=>nom(z.unidad)===nom(grupo))||/^(?:hay|son|fueron|tiene|tenemos|contamos|estaban|viven)$/.test(grupo))))return null
 if(t.replace(new RegExp('(?:^| )('+num+') ([a-zñ]{2,})\\b','gu'),' ').match(/\d/))return null
 const v=partes.reduce((s,p)=>s+p.valor,0)
 if(!valido(v))return null
 const op=partes.map(z=>fmt(z.valor)).join(' + ')+' = '+valor(v,grupo)+'.'
 return salida('suma',dato60(v,grupo,'cantidad','total',partes),'Sumé los grupos indicados una sola vez.',op+(misma?'':' Supongo que son grupos distintos dentro de «'+grupo+'».'))
}
function densidad(n,d){
 if(!/\b(?:densidad|por (?:km|m|kilometro|metro|hectarea)|cada (?:kilometro|metro|hectarea))/.test(n))return null
 const a=n.match(rx('(?:viven|habitan|contamos|vimos|censamos|repartimos|encontramos|registramos|hay|alberga|recibe)(?: alli| ahi| en (?:esa|la) [a-zñ]+| en ella| en el| ahora| dentro)? ('+num+') ([a-zñ]+)'))
 if(!a||/\b(?:mas|menos|no|faltan|aumentan|disminuyen|mueren|nacen|adicionales|varia)\b/.test(n)||/\d/.test(n.replace(a[0],'')))return null
 const u=/hectarea/.test(n)?'ha':/kilometro|km/.test(n)?'km²':/metro|\bm²/.test(n)?'m²':d.unidad
 const area=convertir(d.valor,d.unidad,u)
 if(!(area>0))return duda('¿Cuánto mide la superficie ocupada? Necesito un área positiva.',d)
 const poblacion=cifra(a[1])
 if(poblacion===null||!Number.isInteger(poblacion))return null
 const r=poblacion/area
 if(!valido(r))return null
 const unidad=a[2]+' por '+u
 return salida('densidad de población',dato60(r,unidad,'densidad'),'Dividí el recuento por el área previa.',
   valor(r,unidad)+'. Retomo el área de '+valor(d.valor,d.unidad)+'. '+fmt(poblacion)+' ÷ '+fmt(area)+' = '+valor(r,unidad)+'. Es una media sobre toda esa superficie.')
}
function sobreTotal(n,d){
 if(!/\b(?:porcentaje|por ciento|proporcion|fraccion)\b/.test(n)||!/\b(?:de es[ao]s?|de est[ao]s?|del total|de dicho|de tod[oa]s|de ell[ao]s|que porcentaje|que proporcion)\b/.test(n)||/\b(?:aumento|disminuyo|vario|subio|bajo|descuento|incremento|perdi|sumo|no|mas|menos|aumenta|queda|faltan|resto)\b/.test(n))return null
 const menciones=(d.partes||[]).filter(p=>n.split(' ').some(t=>t===norm(p.nombre)||nom(t)===nom(norm(p.nombre))))
 const cifras=[...n.matchAll(new RegExp('\\b('+num+')\\b','gu'))].filter(m=>!/^un[ao]?$/.test(m[1]))
 if(menciones.length>1||cifras.length>1)return null
 if(!menciones.length&&!cifras.length||!menciones.length&&!/\b(?:ese total|esos|esas|del total|de ell[ao]s|de est[ao]s|de tod[ao]s)\b/.test(n))return null
 const k=menciones[0]?.valor??cifra(cifras[0][1])
 if(k==null)return null
 if(menciones.length&&cifras.length&&cifra(cifras[0][1])!==k)return duda('¿Es una corrección de la cantidad o quieres usar otro grupo?',d)
 if(d.valor<=0||k>d.valor)return duda('¿Qué total debo usar? El grupo debe estar dentro de un total positivo.',d)
 const p=k*100/d.valor,frac=n.includes('fraccion')||n.includes('proporcion')
 return salida('porcentaje',dato60(p,'%','porcentaje'),'Usé el grupo como numerador y el total anterior como denominador.',
  (frac?k+'/'+d.valor+', equivalente a ':'')+fmt(p)+' %. Del total de '+valor(d.valor,d.unidad)+', uso '+k+(menciones.length?' de '+menciones[0].nombre:' para calcular la proporción')+'. '+fmt(k)+' ÷ '+fmt(d.valor)+' × 100 = '+fmt(p)+' %.')
}
export function cantidades60(q,d){
 if(!q||q.length>650||/[\n\r]/.test(q)||q.trimStart().startsWith('/')||/[−-]\d/.test(q))return null
 const n=norm(q)
 if(/\b(?:ignora|olvida|recuerda|cambia de tema|mi historia|en mi cuento|no guardes|guarda|clave|no es|nunca|privado|programa|escribe|conjuga|contraseña|probabilidad)\b/.test(n))return null
 const total=deGrupo(n)||sumar(n)
 if(total){
  const originales=new Map([...q.toLowerCase().matchAll(/\p{L}+/gu)].map(m=>[norm(m[0]),m[0]]))
  const r=total.resultado
  r.unidad=originales.get(r.unidad)||r.unidad
  for(const p of r.partes||[])p.nombre=originales.get(p.nombre)||p.nombre
  total.texto=total.texto.replace(/\p{L}+/gu,s=>originales.get(s)||s)
  return total
 }
 if(!d||!valido(d.valor)||!d.unidad)return null
 if(d.tipo==='area'||clases[d.unidad]?.[0]==='area')return densidad(n,d)
 if(d.tipo==='cantidad'){
  const porcentaje=sobreTotal(n,d)
  if(porcentaje)return porcentaje
 }
 const reparto=n.match(rx('(?:en|entre) ('+num+') (?:partes|porciones|recipientes|trozos|personas|lotes|frascos|pedazos|grupos|paquetes|bolsas|cajas)\\b'))
 if(reparto&&/\b(?:reparto|repartimos|divido|divide|distribuyo|distribuye|parto|separo|fracciono|separamos|reparte|reparten|dividimos|dividen)\b/.test(n)&&/\b(?:eso|es[ao]s?|lo|la|las|los|el resultado|el total|dich[ao]s?)\b/.test(n)&&/\b(?:iguales|equitativamente|igual|mismo|cada)\b/.test(n)){
  const partes=cifra(reparto[1])
  if(!partes)return duda('Necesito un número positivo de partes.',d)
  if(/\d/.test(n.replace(reparto[0],'')))return null
  const pide=n.match(/\bcuant[oa]s? ([a-zñ]+)\b/)?.[1]
  const objetivo=pide&&!/^(?:hay|tiene|recibe|son|vale|toca|quedan?|recibiran|tocan|corresponde|pesan|pesa)$/.test(pide)?codigo(pide):d.unidad
  if(/\bmasa\b/.test(n)&&!['mg','g','kg'].includes(codigo(d.unidad)))return duda('¿Qué masa quieres repartir? La última cantidad lleva otra unidad.',d)
  const v=convertir(d.valor,d.unidad,objetivo)
  if(v===null)return duda('El resultado anterior está en '+d.unidad+'. ¿Quieres repartir ese valor u otra cantidad?',d)
  const z=v/partes
  if(!unidadNoContable.test(objetivo)&&!Number.isInteger(z))return duda('El reparto no es exacto en unidades enteras. ¿Se pueden fraccionar o calculo el sobrante?',d)
  return salida('división',dato60(z,objetivo,d.tipo,'por parte'),'Dividí la cantidad anterior entre partes iguales.',
   valor(z,objetivo)+' por parte. Parto de '+valor(d.valor,d.unidad)+'. '+fmt(v)+' ÷ '+partes+' = '+valor(z,objetivo)+'.')
 }
 if(d.tipo!=='cantidad')return null
 // Recuento posterior a un producto o reparto. Solo afectamos a la
 // cantidad anterior si el hablante la señala y la unidad coincide.
 const baja=n.match(rx('^(?:y |si |ahora |entonces |de (?:esas?|esos?|estas?|estos?) (?:[a-zñ]+ )?|de (?:ellas|ellos|ese total) )*(?:doy|gasto|uso|consumo|entrego|retiro|vendo|regalo|pierdo|saque|di|use|vendi|regale|perdi|entregue|quitamos|vendimos|regalamos) ('+num+')(?: de (?:ellas|ellos)| ([a-zñ]+))? (?:cuant[oa]s (?:[a-zñ]+ )?(?:me |nos )?(?:quedan|sobran|restan|quedarian|conservo|conservamos))$'))
 if(baja&&(/\b(?:ellas|ellos|estas|estos|esas|esos|ese total)\b/.test(n)||baja[2]&&nom(baja[2])===nom(norm(d.unidad)))){
  const k=cifra(baja[1])
  const pedida=n.match(/cuant[oa]s ([a-zñ]+) /)?.[1]
  if((pedida&&!/^(?:me|nos)$/.test(pedida)&&nom(pedida)!==nom(norm(d.unidad)))||baja[2]&&nom(baja[2])!==nom(norm(d.unidad)))return null
  if(!Number.isSafeInteger(k)||k>d.valor)return duda('¿De qué grupo salen? La cantidad que indicas supera el total anterior.',d)
  const v=d.valor-k
  return salida('resta',dato60(v,d.unidad,'cantidad','resto'),'Resté solo las unidades que salieron del grupo anterior.',
   'Quedan '+valor(v,d.unidad)+'. '+fmt(d.valor)+' − '+fmt(k)+' = '+valor(v,d.unidad)+'.')
 }
 const cuota=n.match(/\b(?:vendo|regalo|retiro|quito|uso|gasto|pierdo|entrego|vendi|regale|uso|quitamos|vendemos|se van|se vende|se venden|pierden) (?:la |una? )?(mitad|tercera parte|cuarta parte|tercio|cuarto) de (?:es[oa]s?|ell[oa]s|est[oa]s?|los|las|la|el)(?: ([a-zñ]+))?/)
 if(cuota&&/\b(?:queda|quedan|restan|sobran|conservo|quedarian|restaria)\b/.test(n)&&!/\d/.test(n)){
  const t=cuota[2]
  if(t&&!/^(?:total|que|cuant[oa]s|cuant[oa])$/.test(t)&&nom(t)!==nom(norm(d.unidad)))return null
  const k=cuota[1]==='mitad'?2:cuota[1].startsWith('ter')?3:4
  const resto=d.valor-d.valor/k
  if(!Number.isInteger(resto)&&!unidadNoContable.test(d.unidad))return duda('El reparto exigiría fraccionar una unidad. ¿Qué hago con el sobrante?',d)
  return salida('fracción',dato60(resto,d.unidad,'cantidad','resto'),'Resté la fracción indicada al total.',
   'Quedan '+valor(resto,d.unidad)+'. Del total de '+valor(d.valor,d.unidad)+' salen '+fmt(d.valor/k)+'.')
 }
 const por=n.match(rx('cada (?:uno|una) de (?:esos|esas|estos|estas|los|las|ellos|ellas)(?: ([a-zñ]+))? (?:trae|aporta|recibe|lleva|da|compra|necesita|usa|cuesta|tiene|consigue|produce|reune|gana) ('+num+') ([a-zñ]+)'))
 if(por&&/\b(?:cuant[oa]s|total|suma)\b/.test(n)&&!/\d/.test(n.replace(por[0],''))){
  const factor=cifra(por[2])
  if(factor===null||!valido(d.valor*factor))return null
  if(por[1]&&nom(d.unidad)!==nom(por[1])&&d.origen!=='subgrupo')return duda('¿Usamos los '+valor(d.valor,d.unidad)+' anteriores? Ese grupo tiene otro nombre.',d)
  const v=d.valor*factor
  return salida('multiplicación',dato60(v,por[3],'cantidad','producto'),'Multipliqué el recuento anterior por la cantidad de cada uno.',
   valor(v,por[3])+'. Tomo como grupo a los '+valor(d.valor,d.unidad)+' de antes. '+fmt(d.valor)+' × '+factor+' = '+valor(v,por[3])+'.')
 }
 return null
}
// Adaptador de la respuesta que ya produce la red 57. Sólo se admite un
// producto de enteros cuyo valor pueda recalcularse de forma independiente.
export function producto60(s){
 const m=String(s||'').match(/^(\d+) (\p{L}+) para (\d+) (\p{L}+)\. ((?:\d+ × ){1,8}\d+) = (\d+)\.$/u)
 if(!m||+m[1]!==+m[6]||m[5].split(' × ').reduce((a,b)=>a*Number(b),1)!==+m[6])return null
 return dato60(+m[1],m[2],'cantidad','producto')
}
