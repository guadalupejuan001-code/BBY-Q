// Registro de la conversación actual. Sólo conserva magnitudes, papeles y
// referentes breves. Una respuesta o una hipótesis nunca se vuelve un hecho.
import {norm} from './lengua56.mjs'
import {cantidad56} from './numero56.mjs'
import {clave,contar} from './conexiones57.mjs'

const unidades=new Map()
function definir(dimension,factor,singular,plural,...alias){
 const u={dimension,factor:BigInt(factor),singular,plural}
 for(const s of [singular,plural,...alias])unidades.set(norm(s),u)
}
definir('masa',1,'miligramo','miligramos','mg')
definir('masa',1000,'gramo','gramos','g','gr')
definir('masa',1000000,'kilo','kilos','kg')
definir('masa',1000000,'kilogramo','kilogramos')
definir('volumen',1,'mililitro','mililitros','ml')
definir('volumen',10,'centilitro','centilitros','cl')
definir('volumen',100,'decilitro','decilitros','dl')
definir('volumen',1000,'litro','litros','l')
definir('tiempo',1,'segundo','segundos','s','seg')
definir('tiempo',60,'minuto','minutos','min','mins')
definir('tiempo',3600,'hora','horas','h','hr','hrs')
definir('tiempo',86400,'día','días')
definir('longitud',1,'milímetro','milímetros','mm')
definir('longitud',10,'centímetro','centímetros','cm')
definir('longitud',1000,'metro','metros','m')
definir('longitud',1000000,'kilómetro','kilómetros','km')
definir('sustancia',1,'milimol','milimoles','mmol')
definir('sustancia',1000,'mol','moles')
for(const [s,p] of [['peso','pesos'],['euro','euros'],['dólar','dólares'],['sol','soles'],['quetzal','quetzales']]){
 definir('dinero/'+s,1,s,p)
}
const dinero=u=>u.dimension.startsWith('dinero/')
const tiempo=u=>u.dimension==='tiempo'
const compatible=(a,b)=>a.dimension===b.dimension
const escala=1000n
const seguro=n=>n>=0n&&n<=BigInt(Number.MAX_SAFE_INTEGER)*escala

// Números escritos, decimales y mitades, expresados en milésimas de la
// unidad base. Una conversión periódica no se redondea a escondidas.
function cifra(t){
 if(/^medi[ao]$/.test(t))return escala/2n
 if(t==='un cuarto de')return escala/4n
 if(t==='tres cuartos de')return escala*3n/4n
 if(/^\d{1,16}~\d{1,3}$/.test(t)){
  const [parte,fraccion]=t.split('~')
  return BigInt(parte)*escala+BigInt(fraccion.padEnd(3,'0'))
 }
 const n=cantidad56(t)
 return n===null?null:BigInt(n)*escala
}
function medidas(t){
 const xs=t.split(' '),lista=[]
 let inicio=0
 for(let i=1;i<xs.length;i++){
  const u=unidades.get(xs[i])
  if(!u)continue
  for(let j=Math.max(inicio,i-9);j<i;j++){
   const numero=cifra(xs.slice(j,i).join(' '))
   if(numero===null)continue
   const media=xs[i+1]==='y'&&/^medi[oa]$/.test(xs[i+2])
   const n=(numero+(media?escala/2n:0n))*u.factor
   const fin=i+(media?3:1)
   const anterior=lista.at(-1)
   // «Una hora y veinte minutos» constituye una única reserva. Exigir
   // unidades descendentes y ninguna palabra entre ellas salvo la «y».
   if(anterior&&compatible(u,anterior.u)&&u.factor<anterior.u.factor&&
      /^y?$/.test(xs.slice(anterior.fin,j).join(' '))){
    anterior.n+=n
    anterior.fin=fin
   }else lista.push({u,n,ini:j,fin})
   inicio=fin
   break
  }
 }
 return lista.map((m,i)=>({
  ...m,
  antes:xs.slice(lista[i-1]?.fin??0,m.ini).join(' '),
  despues:xs.slice(m.fin,lista[i+1]?.ini).join(' ')
 }))
}
function expresar(n,u){
 if(!seguro(n))return null
 const divisor=u.factor*escala
 let resto=n%divisor,digitos=''
 while(resto&&digitos.length<9){
  resto*=10n
  digitos+=resto/divisor
  resto%=divisor
 }
 if(resto)return null
 return String(n/divisor)+(digitos?','+digitos:'')+' '+(n===divisor?u.singular:u.plural)+'.'
}

const rectifica=/\b(?:perdon|perdona|disculpa|correccion|corrijo|rectifico|me equivoque|quise decir|mejor dicho|en vez de eso)\b/
const negado=/\b(?:no|nunca|tampoco|jamas|ni|sin haber|sin usar|dudo|tal vez|quizas?|puede que|creo que|dijo que|ojala|queria|iba a|voy a|pensaba|planeo)\b/
const ficcion=/\b(?:imagina|imaginemos|supongamos|supon|finge|fingimos|juguemos|vamos a jugar|en (?:el|ese|este|un) (?:juego|cuento|supuesto|sueño)|en esa historia)\b/
const real=/\b(?:de verdad|en (?:la )?realidad|realmente|vida real|termino el juego|fin del juego|acabo el juego)\b/
const hipotetico=/\b(?:si|suponiendo|en ese caso|soñe|hubiera|hubiese|tuviera|tuviese|tendria|quedarian?|serian?|podria|habria|pagaria|costaria|necesitaria|usaria|gastaria)\b/
const pregunta=/\b(?:cuant[oa]s?|que (?:cantidad|importe|precio|tiempo)|cual (?:es|era|fue) (?:el precio|el importe|la cantidad|el costo))\b/
const impreciso=/\b(?:casi|menos de|mas de|al menos|unos|unas|aproximadamente|alrededor de|varios|varias|algunos|algunas|pocos|pocas|muchos|muchas|un poco|la mitad|el doble|cada|o bien)\b/
const precio=/\b(?:pague|pagamos|pagado|(?:me|nos) (?:cobraron|cobro|han cobrado|ha cobrado)|costo|cuesta|costaron|salio en|precio|importe|vale|valio)\b/
const pedido=/\b(?:pedi|pedimos|pedido|encargue|encargamos|encargado|compre|compramos|comprado)\b/
const receta=/\b(?:receta|lleva|llevan|pide|necesita|necesito|necesitamos|requiere|incluye|se prepara con|se hace con|hacen falta|hay que (?:poner|echar|añadir)|debo (?:poner|echar|añadir)|se usan)\b/
const entrada=/\b(?:agregue|agrego|agregado|agregamos|añadi|añado|añadido|añadimos|anadi|anado|incorpore|incorporo|eche|echo|echamos|puse|pongo|verti|vierto|sume|sumo|recibi|dieron|me regalaron|gane|me devolvieron)\b/
const salida=/\b(?:use|usamos|usado|utilice|utilizamos|utilizado|gaste|gastamos|gastado|consumi|consumimos|consumido|saque|sacado|retire|quite|derrame|tire|vendi|di|reparti|regale|bebi|comi|servi|servido|corte|cortado|desconte|reste|perdi|extraje)\b/
const transcurso=/\b(?:(?<!esta |la )tarde|tardamos|tardado|tardo|me llevo|nos llevo|me tomo|nos tomo|dedique|dedicamos|dedicado|emplee|empleamos|inverti|invertimos|pasaron|transcurrieron|han pasado|ocupe|me demore|demoramos|se fueron|duro)\b/
const inicio=/\b(?:tengo|tenemos|tenia|teniamos|hay|habia|traigo|traia|traje|traido|llevo|llevaba|cuento con|contaba con|dispongo de|disponia de|guarde|guardo|empece con|empezamos con|quedan?|quedaban?|contiene|contienen|llene|llenado|aparte|apartamos|reserve|reservamos|reservad[oa]s?|asigne|destine|dieron de plazo|dura|mide|pesa)\b/
const reserva=/\b(?:aparte|apartamos|reserve|reservamos|separe|separamos|destine|destinamos|deje aparte|guarde para)\b/
function accion(t,u){
 if(!tiempo(u)&&reserva.test(t))return 'salida'
 if(dinero(u)&&precio.test(t))return 'pago'
 if(tiempo(u)&&transcurso.test(t))return 'salida'
 if(u.dimension==='volumen'&&/\b(?:tome|tomamos|tomado)\b/.test(t))return 'salida'
 if(salida.test(t))return 'salida'
 if(entrada.test(t))return 'entrada'
 if(pedido.test(t)&&!dinero(u))return 'pedido'
 if(receta.test(t)&&!tiempo(u)&&!dinero(u))return 'receta'
 if(inicio.test(t))return 'inicio'
 return null
}

const articulo='(?:(?:el|la|los|las|un|una|mi|mis|ese|esa|esos|esas|este|esta|estos|estas|otra|otro|mismo|misma) )*'
const nombre='(\\p{L}{2,36}(?: de \\p{L}{2,36})?)'
function objeto(t,preposicion){
 const m=t.match(new RegExp('(?:^| )'+preposicion+' '+articulo+nombre+'(?: |$)','u'))
 if(!m||/^(?:ahi|alli|verdad|tiempo|cambio|nuevo|total|realidad|ahora|principio|inicio|fin|antes|despues|cuant[oa]s?)$/.test(m[1]))return ''
 return m[1].split(' de ').map(clave).join(' de ')
}
function producto(t){
 const por=objeto(t,'por')||objeto(t,'(?:costo|costaron|cuesta|vale|valio|precio (?:de|del|tuvo|tiene))')
 if(por)return por
 const sujeto=t.match(/(?:^| )([\p{L}]+) (?:me )?(?:costo|costaron|cuesta|vale|salio en|valio)(?: |$)/u)
 if(sujeto&&!/^(?:cuanto|me|nos)$/.test(sujeto[1])&&!unidades.has(sujeto[1]))return clave(sujeto[1])
 return objeto(t,'(?:compre|compramos)')
}
const sitio=t=>objeto(t,'en')
function detalle(m,tipo){
 const {u,antes,despues}=m
 if(tiempo(u)){
  const actividad=tipo==='salida'?objeto(despues,'(?:en|para|a)')||despues.split(' ')[0]:objeto(despues,'para')
  return {cosa:'',lugar:'',actividad:actividad||''}
 }
 if(dinero(u)&&tipo==='pago')return {
  cosa:producto(despues)||producto(antes),lugar:'',comercio:sitio(antes)||sitio(despues)
 }
 const propiedad=antes.match(/(\p{L}+) (mide|pesa)$/u)
 if(propiedad)return {cosa:clave(propiedad[1]),lugar:'',propiedad:propiedad[2]}
 const contenido=antes.match(/ de (\p{L}+) de$/u)?.[1]
 const cosa=dinero(u)?'':objeto(despues,'^de')||objeto(antes,'^de')||(contenido?clave(contenido):'')
 return {cosa,lugar:sitio(antes)||(tipo==='salida'?'':sitio(despues))}
}
const mismaCosa=(a,b)=>a===b||a.endsWith(' de '+b)||b.endsWith(' de '+a)
const coincide=(a,b)=>compatible(a.u,b.u)&&(!b.cosa||mismaCosa(a.cosa,b.cosa))&&(!b.lugar||a.lugar===b.lugar)
const base=f=>f.tipo==='inicio'||f.tipo==='pedido'
const sumar=fs=>fs.reduce((n,f)=>n+f.n,0n)

// Una elipsis («usé otros 30 ml») sólo se completa con un origen inequívoco.
function anotar(datos,f,corregir){
 if(corregir){
  const anterior=datos.findLast(a=>coincide(a,f)&&(!f.tipo||a.tipo===f.tipo))
  if(!anterior||f.incierta)return
  anterior.n=f.n
  anterior.u=f.u
  anterior.incierta=false
  return
 }
 if(!f.tipo)return
 if(['salida','entrada','pago'].includes(f.tipo)){
  // «De la garrafa saqué ...» identifica el origen por el recipiente.
  if(f.cosa&&!f.lugar&&datos.some(a=>base(a)&&compatible(a.u,f.u)&&a.lugar===f.cosa)){
   f.lugar=f.cosa
   f.cosa=''
  }
  const origenes=datos.filter(a=>base(a)&&coincide(a,f.tipo==='pago'?{u:f.u}:f))
  if(!origenes.length&&f.cosa){
   const otras=datos.filter(a=>base(a)&&mismaCosa(a.cosa,f.cosa)&&!compatible(a.u,f.u))
   if(otras.length)f.ambiguos=otras
  }
  if(origenes.length>1)f.ambiguos=origenes
  if(origenes.length===1){
   const a=origenes[0]
   f.lugar=a.lugar
   if(f.tipo!=='pago')f.cosa=a.cosa
  }
 }
 datos.push(f)
}
const equivale=/\b(?:o sea|es decir|equivale a|equivalen a|lo mismo que|en otras palabras|que son|esto es)\b/
// Un multiplicador sin interpretar no puede tratarse como un solo envase.
function porUnidad(antes,despues){
 if(/\bcada\b/.test(despues)||/\b(?:pague|pagamos|pagado) con\b/.test(antes))return true
 const bulto=antes.match(/(?:^| )(\p{L}+|\d+) \p{L}+s (?:de \p{L}+ )?de$/u)
 return !!bulto&&cantidad56(bulto[1])!==null
}
// «Gasté cuatro» sólo hereda una unidad si no hay dos lecturas posibles.
// Una rectificación sin unidad alude a la última cantidad compatible.
function abreviada(datos,t){
 if(!datos.length)return null
 const ultima=datos.at(-1)
 const corregir=rectifica.test(t)
 const tipo=accion(t,ultima.u)
 if(!corregir&&!['salida','entrada','pago'].includes(tipo))return null
 const xs=t.split(' ')
 for(let fin=xs.length;fin>1;fin--){
  if(fin!==xs.length&&!/^(?:en|para|a)$/.test(xs[fin]))continue
  for(let i=Math.max(1,fin-9);i<fin;i++){
   const n=cifra(xs.slice(i,fin).join(' '))
   if(n===null)continue
   const posibles=datos.filter(f=>base(f)&&accion(t,f.u)===tipo)
   if(!corregir&&new Set(posibles.map(f=>f.u)).size!==1)return null
   const u=corregir?ultima.u:posibles[0].u
   if(fin!==xs.length&&!tiempo(u)&&!dinero(u))return null
   return {u,n:n*u.factor,antes:xs.slice(0,i).join(' '),despues:xs.slice(fin).join(' ')}
  }
 }
 return null
}
function registrar(datos,t){
 let lista=medidas(t)
 if(lista.length===1&&(receta.test(t)||precio.test(t))){
  // En «... gramos de A y veinte de B» la coordinación mantiene la unidad.
  const completo=t.replace(/ y ([\p{L}\d~ ]{1,65}?) (de|por) (?=\p{L})/gu,(s,num,prep)=>
   cifra(num)===null?s:' y '+num+' '+lista[0].u.plural+' '+prep+' ')
  if(completo!==t)lista=medidas(norm(completo))
 }
 if(!lista.length){
  const m=abreviada(datos,t)
  if(m)lista.push(m)
 }
 // «Gasté varios gramos» también cambia la existencia. Conservar el
 // movimiento sin cuantificar evita dar un saldo anterior como si fuera actual.
 if(!lista.length&&(salida.test(t)||entrada.test(t)||transcurso.test(t)||precio.test(t))){
  const cosa=objeto(t,'de')
  const declarada=t.split(' ').map(w=>unidades.get(w)).find(Boolean)
  const afectadas=datos.filter(f=>base(f)&&(impreciso.test(t)||cosa&&mismaCosa(cosa,f.cosa)))
  const posibles=declarada?[declarada]:new Set(afectadas.map(f=>f.u))
  for(const u of posibles)anotar(datos,{u,n:0n,tipo:accion(t,u),cosa,lugar:'',incierta:true},false)
 }
 let previa=null
 for(const m of lista){
  const antes=previa?m.antes.split(/\b(?:y|luego|despues|tambien)\b/).at(-1).trim():m.antes
  const corregir=rectifica.test(antes)
  if(equivale.test(m.antes)){
   const ref=previa??datos.at(-1)
   if(ref&&(!compatible(m.u,ref.u)||m.n!==ref.n))ref.incierta=true
   continue
  }
  const listaSimple=!antes||/^(?:otros?|otras?|de \p{L}+(?: de \p{L}+)?)$/u.test(antes)
  const compra=dinero(m.u)&&pedido.test(t)&&/\bpor$/.test(antes)
  const tipo=compra?'pago':accion(antes,m.u)??(listaSimple?previa?.tipo:null)
  const f={tipo,u:m.u,n:m.n,apartado:tipo==='salida'&&reserva.test(antes),...detalle({...m,antes},tipo)}
  if(compra&&!f.cosa&&previa?.tipo==='pedido')f.cosa=previa.cosa
  if(!seguro(f.n)||impreciso.test(antes)||porUnidad(antes,m.despues))f.incierta=true
  anotar(datos,f,corregir)
  previa=f
 }
}

function resolver(datos,t,confirmar,recordarSaldo){
 if(!pregunta.test(t)||/\b(?:cada|mas que|menos que|diferencia|doble|mitad|cuantas veces|cambio|vuelto|faltan|antes de|por persona|sobrarian?|les? quedan?)\b/.test(t))return null
 // La respuesta de un solo producto no resuelve dos consultas coordinadas.
 if(/\b(?:y|o)\b/.test(t.slice(t.search(pregunta))))return null
 const palabras=t.split(' ')
 const unidadesQ=palabras.map(w=>unidades.get(w)).filter(Boolean)
 if(unidadesQ.length>1)return null
 const destino=unidadesQ[0]
 const pago=precio.test(t)
 const esTiempo=destino?tiempo(destino):/\b(?:tiempo|minutos|tarde|demore|me llevo|me tomo)\b/.test(t)
 let fs=datos.filter(f=>(!destino||compatible(destino,f.u))&&(!pago||dinero(f.u))&&(!esTiempo||tiempo(f.u)))
 if(!fs.length)return null
 const saldo=/\b(?:quedan?|quedaban?|quedaron|quedo|restan?|sobran?|disponibles?|libres?|hay(?! que)|tengo(?! que)|tenemos(?! que))\b/.test(t)
 const uso=salida.test(t)||esTiempo&&transcurso.test(t)||destino&&accion(t,destino)==='salida'
 const pedidoQ=pedido.test(t)
 const recetaQ=receta.test(t)||/\b(?:pongo|echo|agrego|añado|poner|echar|añadir)\b/.test(t)
 const total=/\b(?:total|juntos|en conjunto|entre todo|en todo)\b/.test(t)
 if(total&&fs.some(f=>f.incierta&&!f.cosa))return null
 const ubicacion=esTiempo?'':sitio(t)
 const lugar=pago?'':ubicacion
 let cosa=pago?producto(t):esTiempo?'':objeto(t,'de')
 if(pago&&ubicacion)fs=fs.filter(f=>f.comercio===ubicacion)
 const propiedad=t.match(/\b(mide|pesa)\b/)?.[1]
 if(propiedad){
  fs=fs.filter(f=>f.propiedad===propiedad)
  cosa=objeto(t,propiedad)||cosa
 }
 if(!destino&&!pago&&!esTiempo){
  const sustantivo=t.match(/\bcuant[oa]s? (\p{L}+)/u)?.[1]
  if(sustantivo&&!/^(?:me|le|nos|hay|tengo|tenemos|quedan?|sobran?|pongo|echo|use|gaste|necesito|de)$/.test(sustantivo)){
   cosa=objeto(t,'cuant[oa]s?')
  }
 }
 if(lugar)fs=fs.filter(f=>f.lugar===lugar)
 if(cosa)fs=fs.filter(f=>mismaCosa(f.cosa,cosa))
 if(!cosa&&recetaQ&&fs.some(f=>f.tipo==='receta'&&f.incierta))return null
 if(esTiempo){
  const actividad=objeto(t,'para')||(uso?objeto(t,'(?:en|a|tomo|llevo)'):'')
  if(actividad&&!fs.some(f=>f.actividad===actividad))return null
  if(actividad&&uso)fs=fs.filter(f=>f.actividad===actividad)
 }
 if(!fs.length)return null
 const respuesta=(filas,n)=>{
  if(!filas.length||filas.some(f=>f.incierta||!compatible(f.u,filas[0].u)))return null
  if(!destino&&esTiempo){
   for(const nombre of ['hora','minuto','segundo']){
    const u=unidades.get(nombre)
    if(n>0n&&n%(escala*u.factor)===0n)return expresar(n,u)
   }
  }
  return expresar(n,destino??filas[0].u)
 }
 if(saldo){
  fs=fs.filter(f=>f.tipo!=='receta')
  const origenes=fs.filter(base)
  if(origenes.length!==1)return null
  const a=origenes[0]
  if(datos.some(f=>f.ambiguos?.includes(a)))return null
  const cambios=fs.slice(fs.indexOf(a)+1)
  if(cambios.some(f=>!dinero(f.u)&&!coincide(f,a)))return null
  let n=a.n
  for(const f of cambios){
   n+=f.tipo==='entrada'?f.n:-f.n
   if(!seguro(n))return null
  }
  if(cambios.some(f=>f.apartado))confirmar()
  const r=respuesta([a,...cambios],n)
  if(r)recordarSaldo({u:a.u,n})
  return r
 }
 const tipo=pago?'pago':pedidoQ?'pedido':uso?'salida':recetaQ?'receta':entrada.test(t)?'entrada':inicio.test(t)?'inicio':null
 if(!tipo)return null
 const elegidas=fs.filter(f=>f.tipo===tipo||(tipo==='salida'&&f.tipo==='pago'))
 if(elegidas.length>1&&!total)return null
 return respuesta(elegidas,sumar(elegidas))
}

// Unidades de venta, capacidades y pesos de envases. Son relaciones, no
// existencias. Una bolsa de 300 g no añade por sí misma 300 g al inventario.
function numeroFinal(t){
 const xs=t.trim().split(' ').slice(-9)
 for(let i=0;i<xs.length;i++){
  const n=cantidad56(xs.slice(i).join(' '))
  if(n!==null)return BigInt(n)
 }
 return null
}
const unica=xs=>xs.length===1?xs[0]:null
const palabras=t=>t.split(' ').map(clave)
const esMagnitud=(u,tipo)=>u?.dimension===tipo
function envase(m){
 if(!/\b(?:cada un[oa]|por (?:pieza|unidad)|por cada|cada cual)\b/.test(m.despues))return null
 // «varios paquetes de producto de X gramos» y «piezas largas de X metros».
 const b=m.antes.match(/(?:^| )(\p{L}+)(?: de (\p{L}+)(?: (\p{L}+))?)? de$/u)
 if(!b)return null
 let nombre=b[1],contenido=b[2],atributo=b[3]
 const previo=m.antes.slice(0,b.index)
 let cantidad=numeroFinal(previo)
 if(!contenido&&cantidad===null){
  const partes=previo.split(' ')
  const n=numeroFinal(partes.slice(0,-1).join(' '))
  if(n!==null){cantidad=n;atributo=nombre;nombre=partes.at(-1)}
 }
 const cosa=contenido?clave(contenido):objeto(m.despues,'^de')
 return {u:m.u,n:m.n,cantidad,envase:clave(nombre),cosa,atributo:atributo?clave(atributo):''}
}
function nuevoContexto(){
 return {capacidades:[],lotes:[],formatos:[],existencias:[],aristas:[],relojes:[],viajes:[],pesajes:[],turnos:0}
}
const capacidad=/\b(?:caben?|capacidad (?:de|para)|admite|puede (?:contener|guardar|albergar)|se llena con|puedo meter)\b/
const estadoPaquete=/\b(?:abrimos|abri|abrieron|abiert[ao]s?|destapamos|destape|destapad[oa]s?|cerrad[oa]s?|intact[oa]s?|sellad[oa]s?|sin abrir)\b/gu
function registrarEnvases(c,t,ms){
 const lote=unica(c.lotes)
 if(lote){
  for(const m of t.matchAll(estadoPaquete)){
   const antes=t.slice(0,m.index).trim().replace(/(?: (?:que|se|quedaron|quedo|siguen|estan|dejamos|siguieron|permanecieron))+$/,'')
   const n=numeroFinal(antes)??cantidad56(t.slice(m.index+m[0].length).trim().split(' ')[0])
   if(n===null)continue
   const campo=/^(?:cerr|intact|sell|sin abrir)/.test(m[0])?'cerradas':'abiertas'
   if(lote[campo]!=null&&lote[campo]!==BigInt(n))lote.dudoso=true
   lote[campo]=BigInt(n)
  }
 }
 if(lote&&/\b(?:derram|tire|tiramos|perdi|desech|desperdici)/.test(t)&&!t.includes('nadie '))lote.dudoso=true
 const tara=unica(c.pesajes)
 if(tara){
  const contenido=objeto(t,'(?:llene|llenamos|llenaron|llena|lleno|llenado|cargue|rellene) (?:de|con)')
  if(contenido)tara.contenido=contenido
 }
 for(const [i,m] of ms.entries()){
  const {u,n,despues}=m
  const antes=i?m.antes.replace(/^.*?\bcada un[oa] y /,''):m.antes
  if(n===0n||!seguro(n))continue
  const formato=antes.match(/\bcada (\p{L}+) (?:contiene|lleva|pesa|incluye|admite|tiene|recibe)$/u)
  if(formato){
   c.formatos.push({u,n,envase:clave(formato[1])})
   continue
  }
  if(impreciso.test(antes))continue
  // El formato describe el reparto del total declarado. Si ya hubo
  // movimientos, ese total puede no seguir disponible para repartir.
  if(['salida','entrada'].includes(accion(antes,u))){
   const cosa=objeto(despues,'^de')
   for(const origen of c.existencias){
    if(compatible(origen.u,u)&&(!cosa||mismaCosa(cosa,origen.cosa)))origen.modificado=true
   }
  }
  if(capacidad.test(antes)){
   const lugar=antes.match(/(?:^| )(?:el|la|al|mi|su|un|una) (\p{L}+)/u)?.[1]
   c.capacidades.push({u,n,cosa:objeto(despues,'^de'),lugar:lugar?clave(lugar):''})
  }
  const paquete=envase({...m,antes})
  if(paquete&&paquete.cantidad>0n&&(inicio.test(t)||pedido.test(t)||/\b(?:adquiri|recibi|consegui|corte|reuni|junte|tienen?|trajimos)\b/.test(t))){
   c.lotes.push(paquete)
  }else if(paquete&&paquete.cantidad===null&&/\b(?:en|por|usa|utiliza|prepara|llena)\b/.test(antes)){
   c.formatos.push(paquete)
  }
  if(!paquete&&/\b(?:tienen?|dispone de|cuenta con|tengo|tenemos|hay|guarda|posee)\b/.test(antes)){
   c.existencias.push({u,n,cosa:objeto(despues,'^de')})
  }
  if(lote&&compatible(lote.u,u)&&/\b(?:sobraron|sobro|quedo|quedaron|quedaban|quedaba|restan|restaban)\b/.test(antes)){
   if(lote.resto!=null||/\b(?:cada|por unidad)\b/.test(t))lote.dudoso=true
   lote.resto=n
  }
  if(u.dimension!=='masa')continue
  const vacio=antes.match(/(\p{L}+) vaci[oa]\b/u)
  if(vacio&&/\b(?:pes\w*|marc\w*|indic\w*|dio|balanza|bascula)\b/.test(antes)){
   c.pesajes.push({envase:clave(vacio[1]),u,n})
  }else if(tara&&/\b(?:pes[ao]|marc[ao]|indic[ao]|dio|balanza|bascula|peso bruto)\b/.test(antes)){
   const lleno=/\b(?:llen[oa]|con|incluid[oa]|peso bruto|en total|incluyendo)\b/.test(t)
   if(lleno&&(tara.contenido||palabras(t).includes(tara.envase))){
    if(tara.bruto!=null)tara.dudoso=true
    tara.bruto=n
    tara.contenido??=objeto(t,'(?:con|de)')
   }
  }
 }
}

// Dos horas del reloj no son duraciones. Primero se anclan los extremos
// del intervalo y sólo se pasa al día siguiente si se indica ese cambio.
function registrarReloj(c,t){
 if(/\b(?:distintas? (?:zonas|husos)|zonas (?:horarias )?diferentes|cambio de (?:hora|zona|huso))\b/.test(t))c.zonaDudosa=true
 const marcas=[...t.matchAll(/\b(\d{1,2})@(\d{2})\b/g)]
 for(const [i,m] of marcas.entries()){
  const previo=t.slice(i?marcas[i-1].index+marcas[i-1][0].length:0,m.index)
  const resto=t.slice(m.index+m[0].length,marcas[i+1]?.index).split(/\by\b/)[0]
  const salida=/\b(?:sali|salimos|salio|partio|partimos|arranco|empece|empezo|empezamos|comenzo|comence|inicie|inicio|abri|abrio|despego|arranque|desde)\b/.test(previo)
  const llegada=/\b(?:llegue|llego|llegamos|termino|termine|terminamos|acabo|acabe|finalizo|cerro|cerre|aterrizo|regrese|volvi|hasta)\b/.test(previo)
  if(salida===llegada)continue
  let hora=Number(m[1])
  const min=Number(m[2])
  if(hora>23||min>59){c.zonaDudosa=true;continue}
  if(hora<12&&/\b(?:tarde|noche|pm)\b/.test(resto))hora+=12
  if(hora===12&&/\b(?:madrugada|mañana|am)\b/.test(resto))hora=0
  const manana=llegada&&/\b(?:dia siguiente|siguiente dia|otra mañana|mañana siguiente)\b/.test(previo+' '+resto)
  c.relojes.push({salida,minutos:hora*60+min+(manana?1440:0)})
 }
}

// Un recorrido se reconstruye a partir del origen, los lugares de paso y
// el destino. La mera presencia de distancias en el hilo no prueba un viaje.
const puntos=/\b(?:de|desde) (?:(?:el|la|mi|su|un|una) )?(\p{L}+) (?:a|al|hasta) (?:(?:el|la|mi|su|un|una) )?(\p{L}+)\b/u
const marcha=/\b(?:camine|camino|caminamos|ande|anduve|fuimos|fui|viaje|corri|corrimos|recorri|recorrimos|pedalee|pedaleamos|maneje)\b/
function registrarTrayecto(c,t,ms){
 for(const m of ms){
  if(!esMagnitud(m.u,'longitud')||impreciso.test(m.antes))continue
  const par=m.antes.match(puntos)
  if(par&&/\b(?:hay|son|mide|dista|se recorren|separan)\b/.test(m.antes))c.aristas.push({a:par[1],b:par[2],n:m.n})
 }
 const p=t.match(puntos)
 if(p&&marcha.test(t)){
  const via=t.match(/\b(?:pasando por|via|por) (?:(?:el|la|mi) )?(\p{L}+)/u)?.[1]
  c.viajes.push({ruta:[p[1],via,p[2]].filter(Boolean)})
 }
 const viaje=c.viajes.at(-1)
 if(viaje&&/\b(?:regrese|regresamos|volvi|volvimos|retorne|retornamos|regreso|vuelta)\b/.test(t)){
  const destino=t.match(/\b(?:regrese|regresamos|volvi|volvimos|retorne|retornamos) (?:a|al) (?:(?:la|el|mi) )?(\p{L}+)/u)?.[1]
  viaje.vuelta=/\b(?:mism[oa] (?:ruta|camino|recorrido|trayecto)|donde vine|mismos tramos)\b/.test(t)&&(!destino||destino===viaje.ruta[0])
 }
}
function distancia(c,t,u){
 const viaje=unica(c.viajes)
 if(!viaje||viaje.vuelta===false||(!viaje.vuelta&&/\b(?:vuelta|regreso)\b/.test(t)))return null
 let n=0n
 for(let i=1;i<viaje.ruta.length;i++){
  const a=viaje.ruta[i-1],b=viaje.ruta[i]
  const tramo=unica(c.aristas.filter(e=>e.a===a&&e.b===b||e.a===b&&e.b===a))
  if(!tramo)return null
  n+=tramo.n
 }
 const ambos=viaje.vuelta&&!/\b(?:solo la ida|solo de ida|solo de vuelta|solo la vuelta)\b/.test(t)
 return expresar(n*(ambos?2n:1n),u)
}
function lotes(c,t,u){
 const consulta=palabras(t)
 const nombre=t.match(/\bcuant[oa]s (\p{L}+)/u)?.[1]
 const formato=nombre&&unica(c.formatos.filter(f=>f.envase===clave(nombre)))
 if(formato&&/\b(?:llen\w*|repart\w*|divid\w*|distribu\w*|envas\w*|salen|alcanza\w*|prepar\w*)\b/.test(t)){
  const candidatas=c.existencias.filter(f=>compatible(f.u,formato.u))
  const origen=unica(candidatas.filter(f=>consulta.includes(f.cosa)))??unica(candidatas)
  if(!origen||origen.modificado||!formato.n||origen.n%formato.n&&!/\b(?:complet[oa]s|enter[oa]s)\b/.test(t))return null
  const material=t.match(/\b(?:repart\w*|distribu\w*|envas\w*|divid\w*) (?:tod[ao] )?(?:la|el|es[ae]|es[eo]) (\p{L}+)/u)?.[1]
  if(material&&origen.cosa&&!mismaCosa(clave(material),origen.cosa))return null
  const n=origen.n/formato.n
  return n<=BigInt(Number.MAX_SAFE_INTEGER)?contar(Number(n),nombre)+'.':null
 }
 if(!u)return null
 let candidatos=c.lotes.filter(f=>compatible(f.u,u))
 const etiquetados=candidatos.filter(f=>f.atributo&&consulta.includes(f.atributo))
 if(etiquetados.length)candidatos=etiquetados
 const lote=unica(candidatos)
 if(!lote||lote.dudoso)return null
 const tema=objeto(t,'de')
 if(tema&&lote.cosa&&!mismaCosa(tema,lote.cosa))return null
 if(lote.resto!=null&&/\b(?:tom\w*|bebi\w*|usamos|utilizamos|gastamos|consum\w*|servimos|comimos)\b/.test(t)){
  const abiertas=lote.abiertas??(lote.cerradas!=null?lote.cantidad-lote.cerradas:null)
  if(abiertas==null||abiertas<0n||abiertas>lote.cantidad)return null
  if(lote.cerradas!=null&&lote.cerradas+abiertas!==lote.cantidad)return null
  return expresar(abiertas*lote.n-lote.resto,u)
 }
 if(!/\b(?:miden|midan|longitud|pesan|peso|contienen)\b/.test(t)||!/\b(?:total|junt[ao]s|sumad[oa]s|en conjunto|entre tod[oa]s)\b/.test(t))return null
 if(lote.atributo&&!consulta.includes(lote.atributo))return null
 if(!lote.atributo&&!consulta.includes(lote.envase)&&!consulta.includes(lote.cosa))return null
 if(/\b(?:superpuest\w*|solapad\w*|encimad\w*)\b/.test(t))return null
 return expresar(lote.cantidad*lote.n,u)
}
function resolverRelaciones(c,datos,t){
 if(!pregunta.test(t)||/\b(?:menos que|mas que|doble|mitad|diferencia)\b/.test(t))return null
 const destinos=t.split(' ').map(w=>unidades.get(w)).filter(Boolean)
 if(destinos.length>1)return null
 let [u]=destinos
 if(!u&&/\b(?:faltan?|llenar\w*)\b/.test(t))u=unica(c.capacidades)?.u
 if(!u&&/\b(?:pesan?|peso|net[oa])\b/.test(t))u=unica(c.pesajes)?.u
 if(!u&&/\b(?:duracion|duro|tarde|tardo|tiempo)\b/.test(t)&&c.relojes.length===2)u=unidades.get('minuto')
 // Una consulta condicional puede pedir aplicar una proporción o sumar
 // segmentos. Nunca sustituye cifras, agrega lotes ni modifica el registro.
 if(hipotetico.test(t)){
  if(!/\bsi (?:pongo|ponemos|coloco|colocamos|uno|unimos|junto|juntamos|sumo|sumamos|repart\w*|divid\w*|envas\w*|distribu\w*)\b/.test(t)||medidas(t).length)return null
  if(t.split(' ').some(w=>cantidad56(w)>1))return null
  return lotes(c,t,u)
 }
 if(esMagnitud(u,'tiempo')&&/\b(?:duro|duracion|tardo|tarde|pasaron|transcurrieron|demoro|demore|tiempo (?:paso|empleado|transcurrido))\b/.test(t)){
  const [a,b]=c.relojes
  if(!c.zonaDudosa&&c.relojes.length===2&&a.salida&&!b.salida&&b.minutos>=a.minutos){
   return expresar(BigInt(b.minutos-a.minutos)*unidades.get('minuto').factor*escala,u)
  }
 }
 if(esMagnitud(u,'longitud')&&c.viajes.length&&(marcha.test(t)||/\b(?:distancia|recorrido|trayecto)\b/.test(t)))return distancia(c,t,u)
 if(u&&/\b(?:faltan?|espacio libre|caben aun|puedo (?:añadir|agregar|echar)|para llenar\w*)\b/.test(t)){
  const deposito=unica(c.capacidades.filter(f=>compatible(f.u,u)))
  if(!deposito)return null
  const cambios=datos.filter(f=>compatible(f.u,u)&&['entrada','inicio','salida'].includes(f.tipo))
  if(!cambios.length||cambios.some(f=>f.incierta||f.ambiguos||
   deposito.lugar&&f.lugar&&deposito.lugar!==f.lugar||
   deposito.cosa&&f.cosa&&!mismaCosa(f.cosa,deposito.cosa)))return null
  let contenido=0n
  for(const [i,f] of cambios.entries()){
   if(f.tipo==='inicio'&&i!==0)return null
   contenido+=f.tipo==='salida'?-f.n:f.n
   if(contenido<0n||contenido>deposito.n)return null
  }
  return expresar(deposito.n-contenido,u)
 }
 if(esMagnitud(u,'masa')&&/\b(?:pesan?|peso|net[oa]|sin contar|descontando)\b/.test(t)){
  const tara=unica(c.pesajes)
  if(!tara||tara.dudoso||tara.bruto==null)return null
  if(!/\b(?:net[oa]|sin contar|descontando|contenido)\b/.test(t)&&!palabras(t).includes(tara.contenido))return null
  return expresar(tara.bruto-tara.n,u)
 }
 return lotes(c,t,u)
}
function normalizar(parte){
 return norm(parte.replace(/(?<!\p{L})sí(?!\p{L})/giu,' ')
  .replace(/(\d)[.,](?=\d)/g,'$1~').replace(/(\d):(?=\d)/g,'$1@').replace(/(\d)(?=\p{L})/gu,'$1 '))
  .replace(/\bdel\b/g,'de el')
  .replace(/\b(tiene|tenia|tenemos|tengo|hay|dispone de|cuenta con) (kilo|litro|metro|hora|kilogramo) y (medi[oa])\b/g,'$1 un $2 y $3')
}
export function crearMedidas59(){
 const datos=[]
 let supuesto=false,verificada=false,contexto=nuevoContexto(),saldo=null
 function borrar(){saldo=null;datos.length=0;supuesto=false;verificada=false;contexto=nuevoContexto()}
 function turno(q){
  // Solo el saldo del turno inmediato. No se vuelve a interpretar el
  // texto redondeado de una respuesta como si fuera un dato nuevo.
  const previo=saldo
  saldo=null
  verificada=false
  if(typeof q!=='string'||!q.trim()||q.length>650)return null
  if(previo&&!/[-−+%=/]|\b(?:ML|Mg|Mm)\b/.test(q)){
   const en=normalizar(q).match(/^(?:(?:y|ahora|entonces) )?(?:(?:dimelo|damelo|expresalo|cuanto es|cuanto seria) )?en (\p{L}+)$/u)
   const u=en&&unidades.get(en[1])
   if(u&&compatible(previo.u,u)){
    const r=expresar(previo.n,u)
    if(r){saldo=previo;verificada=true}
    return r
   }
  }
  let respuesta=null
  const partes=q.normalize('NFC').split(/[;!]|\.(?!\d)/u).filter(s=>s.trim())
  for(const [i,parte] of partes.entries()){
   let t=normalizar(parte)
   if(!t)continue
   const consulta=pregunta.test(t)||/[¿?]/.test(parte)
   if(real.test(t))supuesto=false
   if(ficcion.test(t)){if(!consulta)supuesto=true;continue}
   if(supuesto||negado.test(t)||/[-−+%=/]/.test(t))continue
   if(consulta){
    const instruccion=normalizar(partes[i+1]??'')
    const unidad=instruccion.match(/^(?:dimelo|damelo|dame el resultado|responde|expresalo|quiero el resultado) en (\p{L}+)$/u)?.[1]
    if(unidad&&unidades.has(unidad))t+=' en '+unidad
    respuesta=resolverRelaciones(contexto,datos,t)
    verificada=!!respuesta
    if(!respuesta&&!hipotetico.test(t))respuesta=resolver(datos,t,()=>{verificada=true},x=>{if(i===partes.length-1)saldo=x})
    verificada=verificada&&!!respuesta
    continue
   }
   if(hipotetico.test(t))continue
   if(++contexto.turnos>48)borrar()
   const ms=medidas(t)
   registrarReloj(contexto,t)
   registrarTrayecto(contexto,t,ms)
   registrarEnvases(contexto,t,ms)
   registrar(datos,t)
   if(datos.length>32)borrar()
  }
  return respuesta
 }
 return {turno,borrar,prioridad:()=>verificada}
}
