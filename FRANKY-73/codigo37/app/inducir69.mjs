import {dominio70,nuevaCantidad70,equivale70,excepcion70,inversa70,consulta70,pedir70,leerRegla70,corrige70,aplicar70} from './enlace70.mjs'
// Inferencia local. La hipótesis es condicional y se vuelve a ajustar con cada dato.
// No se ejecuta texto del usuario ni se escriben ejemplos en el perfil.
import {inferir59,predecir59} from './induccion59.mjs'
import {normal59 as n} from './indice59.mjs'
import {cantidad56} from './numero56.mjs'
import {disciplina,secuencia} from './transferir68.mjs'
const plano=x=>x.normalize('NFC').toLowerCase().replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0])
const forma=x=>plano(x).replace(/[¿¡]/g,'').replace(/\s+/g,' ').trim()
const comentario=/^(?:ok|entendi|vale|gracias|bien|correcto|entendido|de acuerdo|listo|sigue|ya veo|perfecto|muy bien|sale|va|aj[aá]|oye|si|claro|bueno|continua|un momento|espera|a ver|dale|m[mh]+|jaja+|genial|anotado|lo tengo|ya entendi|y ahora)$/
const traslado=/\b(?:misma (?:regla|relacion|transformacion|logica|operacion|idea|forma|pauta|proporcion)|mismo (?:patron|procedimiento|cambio|criterio|orden|modelo|metodo|principio|sistema)|traslad\w+|transfier\w*|siguiendo (?:la|esa|el|ese)|apli(?:c|qu)\w* (?:lo|el|ese|esa|eso|la)|esa regla|ese patron|lo mismo|como antes|ahora en|con esa (?:logica|idea)|en otro (?:juego|contexto|dominio))\b/
const cambio=/^(?:corrijo|correccion|me equivoque|rectifico|mejor dicho|en realidad|cambia la regla|no era asi|no ahora|nueva regla|otro patron)\b/
const alteracion=/\b(?:excepcion\w*|salvo|a menos|pero (?:si |ahora |esta vez )?(?:hay|tiene|cobra|no|cada|solo)|prioridad\w*|preferencia\w*|limite|tope|maximo|minimo|satur\w+|descuento|cargo fijo|extra|se pierde\w*|faltan|se rompe|distint[ao]s? (?:reglas?|criterios?)|deja de|ya no|no se (?:mantiene|conserva)|varia|intercala\w*|cancel\w*|urgente\w*|empate\w*|a la vez|no siempre|sin (?:mantener|conocer|esa|la regla)|cambi[ao] (?:el orden|la regla|el criterio))\b/
const pregunta=/\b(?:que|cual|cuant[oa]s?|quien|como|calcula|predice|dime|aplica|proyecta|estima|traslada|transfiere|haz lo mismo|repite|ordena)\b/
const numeros='(?:-?\\d{1,6}|cero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete|dieciocho|diecinueve|veinte|veinti\\w+|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien)'
const numeral=s=>/^-?\d+$/.test(s)?Number(s):cantidad56(s)
const separador='(?:->|=>|→|↦|⟶|=|se (?:vuelven?|transforman? en|convierten? en|traducen? en)|dan?(?: como resultado)?|generan?|valen?|producen?|rinden?|equivalen? a|cuestan?|requieren?|representan?|aportan?|llevan?|pasan? a|resultan? en|corresponden?(?: a)?|salen?|obtengo|recibo|gano|consigo|devuelve[n]?|entrega[n]?|se obtienen?|se consiguen?|paga[n]?|por|saca[n]?|necesitan?|se necesitan?|para|en)'
const patronPar=new RegExp('(?:^|[^\\p{L}\\d.+−-])('+numeros+')(?: +([a-zñ]+(?: (?:de|del) [a-zñ]+)?))? *(?:, *|: *)?('+separador+') *(?<![a-zñ])('+numeros+')(?![\\p{L}\\d]|[.,]\\d)(?: +([a-zñ]+))?','gu')
const descartado=/^(?:y|e|en|de|o|a|con|por|para|si|da|dan|son|ahora|cuando|luego|pero|entonces|mas|menos|es|al|la|que|se|del|aqui|el|asi|otra|solo|lo|los)$/
const etiqueta=s=>s&&!descartado.test(s)?s:''
const normalUnidad=s=>s.replace(/s$/,'')
const expresion=s=>s.replace(/\s+/g,' ').trim()
function pares(q){
 const s=forma(q).replace(/\by (?=(?:con |si |de |para )?-?\d)/g,', ').replace(/\b(?:y|e) (?=(?:con |si |de |para )?(?:uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) )/g,', ')
 const grupos=[]
 for(const m of s.matchAll(patronPar)){
  const x=numeral(m[1]),y=numeral(m[4])
  if(x===null||y===null||Math.abs(x)>100000||Math.abs(y)>100000)return []
  if(m[3]==='por'&&!/\b(?:cambi[ao]\w*|sustitu\w*|reemplaz\w*|canje\w*|intercambia\w*)\b/.test(s))continue
  if((m[3]==='para'||m[3]==='en')&&!/\b(?:transform\w+|convier\w+|cambia|ejemplos?|patron|regla|traduce|mapea|lleva|pares?)\b/.test(s))continue
  grupos.push({x,y,u:etiqueta(m[2]),v:etiqueta(m[5])})
 }
 return grupos
}
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a)
const fraccion=(a,b)=>{if(!a)return '0';const d=gcd(a,b);return b===d?String(a/d):a/d+'/'+(b/d)}
const fijo=(valor,nombre='')=>valor+(nombre?' '+nombre:'')
const recordar=d=>d.map(p=>p.x+' → '+p.y).join(', ')
const acotar='La regla supone que por el mismo incremento de entrada siempre cambia lo mismo la salida. Puede fallar ante un tope, una excepción o un cambio de ritmo. Un ejemplo incompatible basta para descartarla.'
function motivo(texto,fuente='',limite=acotar){
 return {texto,fuente,prueba:texto,limite,patron:'Pendiente',duda:true}
}
export function ajustar69(datos){
 if(!datos.length||datos.length>16||datos.some(({x,y})=>![x,y].every(v=>Number.isSafeInteger(v)&&Math.abs(v)<=100000)))return {error:'Admito hasta 16 pares de enteros entre −100000 y 100000.'}
 const [p]=datos
 const z=datos.find(d=>d.x!==p.x)
 for(const a of datos){
  const b=datos.find(b=>a.x===b.x&&a.y!==b.y)
  if(b)return {error:'Hay dos resultados para la misma entrada. Para '+a.x+' tengo '+a.y+' y '+b.y+'. ¿Qué dato debo corregir o qué condición distingue los casos?'}
 }
 if(!z)return {error:'Un solo par admite muchas reglas. Necesito otra entrada distinta y su resultado.'}
 const signo=z.x>p.x?1:-1
 const a=(z.y-p.y)*signo,d=(z.x-p.x)*signo,b=p.y*d-a*p.x
 const mal=datos.find(v=>v.x*a+b!==v.y*d)
 if(mal)return {error:'El par '+mal.x+' → '+mal.y+' contradice la regla que sugerían los dos primeros valores distintos. Esa regla daría '+fraccion(a*mal.x+b,d)+'. Necesito otra explicación o una corrección.'}
 const formula=fraccion(a,d)+' × entrada'+(b?' '+(b<0?'−':'+')+' '+fraccion(Math.abs(b),d):'')
 return {a,b,d,formula}
}
function prediccion(estado,x,unidades=''){
 const r=estado.dominio
 if(!r)return estimar(estado,x,unidades)
 const fuente=recordar(estado.datos)
 if(r.error)return motivo(r.error,fuente)
 const dentro=v=>v>=r.min&&v<=r.max
 const conflicto=estado.datos.find(p=>!dentro(p.x))
 if(conflicto)return motivo(r.nota+' El ejemplo con '+conflicto.x+' queda fuera. ¿Se amplía el intervalo o corrijo el ejemplo?',fuente,r.nota)
 if(x!==undefined&&!dentro(x))return motivo(r.nota+' La entrada '+x+' queda fuera del intervalo. Necesito una regla o una medición válida para ese caso.',fuente,r.nota)
 const calculo=estimar(estado,x,unidades)
 return {...calculo,texto:calculo.texto+' '+r.nota,patron:calculo.patron+' '+r.nota,prueba:calculo.prueba+' '+r.nota,limite:r.nota+' '+calculo.limite}
}
function estimar(estado,x,unidades=''){
 const {datos}=estado,fuente=recordar(datos)
 const {a,b,d,error,formula}=ajustar69(datos)
 const varias=['u','v'].some(k=>new Set(datos.map(z=>normalUnidad(z[k]||'')).filter(Boolean)).size>1)
 if(varias)return motivo('Los pares mezclan unidades. Necesito confirmar qué es entrada y qué es salida en todos ellos.',fuente)
 if(error){
  // Recuperar la inducción anterior solo cuando predice un dato adicional
  // que quedó fuera del ajuste. No interpolar una contradicción.
  const entradas=[...new Map(datos.map(({x,y})=>[x,y])).entries()]
  if(entradas.length>=4&&entradas.length<=16&&error.includes('contradice')){
   const prev=entradas.slice(0,-1),[control,y]=entradas.at(-1)
   const modelo=inferir59(prev)
   if(modelo.estado==='candidata'&&predecir59(modelo,control)===y&&datos.every(p=>predecir59(modelo,p.x)===p.y)){
    const prueba='Usé '+prev.length+' entradas para proponer '+modelo.formula+'. Sin usar la última, predije '+y+' para '+control+' y coincide.'
    const limite='Es una hipótesis. Un dato incompatible, otra escala o un cambio de mecanismo obliga a probarla otra vez.'
    const patron='Una regla compatible es '+modelo.formula+'.'
    const valor=x===undefined?undefined:predecir59(modelo,x)
    if(valor===null)return motivo('No puedo dar una predicción entera exacta con esta regla y esa entrada.',fuente,limite)
    return {texto:valor===undefined?patron+' '+prueba:'Si se conserva '+modelo.formula+', para '+x+' obtengo '+fijo(valor,unidades)+'. '+prueba,valor:valor===undefined?undefined:String(valor),prueba,fuente,patron,limite}
   }
  }
  return motivo(error,fuente)
 }
 const prueba='Comparé la regla con los '+datos.length+' pares. '+fuente+'. El cambio por unidad es '+fraccion(a,d)+' y el término fijo es '+fraccion(b,d)+'.'
 const patron='Salida = '+formula+'.'
 if(x===undefined)return {patron,prueba,fuente,limite:acotar,texto:'Una regla que encaja es '+formula+'. '+(datos.length===2?'Dame una tercera pareja para contrastarla. ':'Puedo aplicarla a otro caso si conserva la relación. ')+'Los ejemplos también admiten otras reglas.'}
 if(!Number.isSafeInteger(x)||Math.abs(x)>100000)return motivo('Necesito una entrada entera entre −100000 y 100000.',fuente)
 const y=fraccion(x*a+b,d)
 const valor=fijo(y,unidades)
 // Comprobación independiente por diferencias cruzadas de dos ejemplos.
 // Evita redondear fracciones y no usa el intercepto del ajuste.
 const [p]=datos,z=datos.find(k=>k.x!==p.x)
 const [num,den=1]=y.split('/').map(Number)
 const lado1=(BigInt(num)-BigInt(p.y)*BigInt(den))*BigInt(z.x-p.x)
 const lado2=BigInt(x-p.x)*BigInt(z.y-p.y)*BigInt(den)
 if(lado1!==lado2)return motivo('El valor propuesto no reproduce el cambio entre los datos. Necesito revisarlo.',fuente)
 const revision=' También comprobé el cambio desde '+p.x+' hasta '+x+' con la pendiente entre '+p.x+' y '+z.x+'.'
 const calculo=formula.replace('entrada','('+x+')')+' = '+y+'.'
 return {texto:'Si se conserva la regla, para '+x+' obtengo '+valor+'. '+calculo+(new Set(datos.map(z=>z.x)).size===2?' Es una hipótesis basada en dos entradas.':''),patron,fuente,limite:acotar,prueba:prueba+' Para el caso nuevo, '+calculo+revision,valor:y}
}
// Volver a ajustar sin mirar una respuesta y distinguir un ensayo externo
// de una comprobación interna. El candidato propuesto aún no es un dato.
function contrastar70(h){
 if(h?.tipo!=='pares')return 'Necesito pares de entrada y salida para comprobar una predicción.'
 const corr=prediccion(h)
 if(corr.duda)return corr.texto
 const vistos=[...new Map(h.datos.map(p=>[p.x,p])).values()]
 if(vistos.length<2)return 'Necesito dos entradas distintas con sus resultados.'
 const regla=ajustar69(vistos)
 if(regla.error)return corr.prueba
 let texto='Solo tengo dos entradas distintas. Aún no puedo dejar una fuera y volver a ajustar una recta.'
 if(vistos.length>=3){
  const puntos=vistos.slice(0,-1),objetivo=vistos.at(-1)
  const ajuste=ajustar69(puntos)
  if(ajuste.error)return ajuste.error
  const y=fraccion(ajuste.a*objetivo.x+ajuste.b,ajuste.d)
  if(y!==String(objetivo.y))return 'El cálculo da '+y+' para '+objetivo.x+' y el dato dice '+objetivo.y+'. Necesito revisar la regla.'
  texto='Volví a calcular la regla sin el último ejemplo distinto. Para '+objetivo.x+' predije '+y+' y coincide. Es una comprobación interna con datos que ya tenía.'
 }
 const min=h.dominio?.min??0,max=h.dominio?.max??100000
 const ocupados=new Set(vistos.map(p=>p.x))
 let x=Math.max(...ocupados)+1
 if(x>max||x<min)x=min
 while(ocupados.has(x)&&x<=max)x++
 if(x>max)return texto+' Ya tengo un dato para cada entrada entera de ese intervalo. Necesito otra medición independiente.'
 const y=fraccion(regla.a*x+regla.b,regla.d)
 return texto+' Para ponerla a prueba de verdad, usaría '+x+'. Predigo '+y+'. Si observas otro resultado en las mismas condiciones, la regla falla. ¿Qué valor obtienes?'
}
function leerEntrada(t){
 const nums=[...t.matchAll(new RegExp('(?:^| )('+numeros+')(?= |$)','g'))]
 const valores=nums.map(m=>numeral(m[1]))
 return valores.length===1?valores[0]:null
}
function lista(s){
 // En «los archivos A, B y C», la clase nombra la lista, no dos elementos.
 const rotulo=/^(?:(?:los|las|unos|unas|mis|tus|estos|estas) [\p{Ll}]{2,24}s|(?:archivos|fichas|paquetes|pedidos|objetos|cajas|tareas|documentos|nombres|sobres|carpetas|fotos|mensajes|piezas)) (?:(?:de|llamad[ao]s) )?(?=[\p{Lu}\d])/u
 const tokens=s.trim().replace(rotulo,'').replace(/^[[(]|[\])]$/g,'').split(/(?:\s*[,;|/]\s*|\s+)/u).filter(t=>t&&!/^(?:y|e|luego|despu[eé]s)$/iu.test(t))
 return tokens.length>=2&&tokens.length<=10&&tokens.every(t=>/^[\p{L}\d_-]{1,25}$/u.test(t))?tokens:null
}
function transformar(q){
 const partes=q.replace(/[.?!]+$/u,'').split(/\s*(?:→|->|=>|↦|⟶|se (?:convierte|transforma) en|pasa a|queda como)\s*/u)
 if(partes.length!==2)return
 const a=lista(partes[0].split(/[.:¿]/u).at(-1).replace(/^.*\b(?:entrada|patrón|observa|entran|llegan|ejemplo|secuencia|orden|tengo)\s+/iu,''))
 const b=lista(partes[1].replace(/^salen\s+/iu,''))
 if(!a||!b)return
 const opciones=b.map(v=>a.map((z,i)=>n(z)===n(v)?i:-1).filter(i=>i>=0))
 if(opciones.some(c=>!c.length))return
 const indices=opciones.map(c=>c[0])
 const ambigua=opciones.some(c=>c.length>1)
 return {tipo:'lista',a,b,indices,ambigua,fuente:a.join(' ')+' → '+b.join(' ')}
}
function reordenar(h,entrada){
 const {a,indices,ambigua,fuente}=h
 const limite='Solo tengo evidencia para listas de '+a.length+' elementos y la misma asignación de posiciones. Otro tamaño o una excepción requiere otra regla.'
 if(ambigua)return motivo('Se repite un elemento en el ejemplo y no puedo distinguir sus posiciones. ¿Puedes probar con elementos diferentes?',fuente,limite)
 const patron='Tomo las posiciones '+indices.map(v=>v+1).join(', ')+' de la lista de entrada.'
 const prueba='En el ejemplo '+fuente+', cada salida se corresponde con una posición. '+patron
 if(!entrada)return {texto:patron+' Es una hipótesis. '+limite,fuente,patron,prueba,limite}
 if(entrada.length!==a.length)return motivo('Hay '+entrada.length+' elementos en lugar de '+a.length+'. No sé si debo ampliar la regla ni cómo hacerlo.',fuente,limite)
 const elementos=indices.map(i=>entrada[i])
 return {texto:'Si mantenemos las posiciones, quedan '+elementos.join(' → ')+'. '+patron,valor:elementos,fuente,patron,prueba,limite}
}
function destinoLista(q){
 const s=q.split(/[.?!¿]+/u).map(x=>x.trim()).filter(Boolean)
 for(const x of s){
  const candidatas=x.split(/(?:\b(?:tengo|llegan|llegaron|entran|entraron|recibo|puse|hay|con|a|lista|son|para|orden|secuencia|recibimos|siguientes|valores)\s*[:=]?\s+|:\s*|\[)/iu)
  const a=candidatas.at(-1)?.replace(/\s+(?:en ese orden|usando|siguiendo|con esa|con el mismo|si aplico)\b.*$/u,'').replace(/[\]]$/,'')
  if(candidatas.length>1||/^[\p{Lu}\d][\p{L}\d]*(?:[ ,]+\p{Lu}[\p{L}\d]*)+$/u.test(x)){
   const l=lista(a)
   if(l&&!/\b(?:regla|si|como|mism[oa]|aplic[oa]|que|son|elementos|ese|otra|ese)\b/.test(n(a)))return l
  }
 }
}


const ordenPedido=t=>/\b(?:salen?|saldr\w*|pasan?|public\w*|atendera\w*|atiend\w*|atendid\w*|saco|sacaria|retir\w*|escog\w*|elijo|proces\w*|imprim\w*|turno|despach\w*)\b/.test(t)&&/\b(?:primero|primera|ultimo|ultima|quien|cual|orden|siguiente)\b/.test(t)
const reglaOrden=d=>d===1?'El primero en llegar sale primero.':'El último en llegar sale primero.'
function memorizarOrden(d,q){
 const patron=reglaOrden(d)
 return {tipo:'orden',fuente:q,patron,d,limite:'La regla requiere un orden de llegada definido, sin prioridades ni cancelaciones. También importa cuándo se inicia la salida.',prueba:'La pista fue «'+q+'». '+patron}
}
const dudaOrden='No basta con saber quién llegó antes. ¿Se atiende por orden de llegada, en orden inverso o por prioridad?'
const noAsumir='Me falta la regla del ejemplo de origen. Dame los ejemplos o el criterio que debo trasladar.'
const condicion=/\b(?:si (?:fueran?|hay|son|tengo|uso)|y (?:con|para|si)|ahora (?:con|para)|para|cuant\w*|apli\w*|predice|resultado|salida|que (?:da|obtengo|sale|pasa|ocurre|valor))\b/
export function crearInduccion69(){
 let actual=null
 function borrar(){actual=null}
 function turno(q){
  if(typeof q!=='string'||q.length>850||/[\p{C}]/u.test(q)||q.startsWith('/')){borrar();return null}
  const t=n(q),s=forma(q)
  if(!t){borrar();return null}
  if(comentario.test(t)){
   if(actual&&++actual.edad>3)borrar()
   return null
  }
  const previo=actual
  borrar()
  const fijar=(dato,r)=>{actual={...dato,edad:0};return r}
  const negado=/\b(?:no uses|no sigas|olvida|descarta|ignora|deja (?:atras|de lado)|cancelar|no quiero|no apliques|sin aplicar|sin usar|no tengo esa|no aprendas)\b/.test(t)
  // Evitar capturar cuentas, comprobaciones de igualdades y el cuaderno de la 59.
  if(negado||/^(?:aprende|deduce|descubre|te enseno|te enseño|infiere)(?: la| una)? (?:regla|funcion|secuencia)(?: llamada)? [a-zñ]+ /.test(t)&&/(?:[:→]|->)/.test(q)||
    /(?:\d|[a-z])\s*[+*/÷×−-]\s*(?:\d|[a-z])|\d+\s*%|\d+[.,]\d+/iu.test(q)||
    /=/.test(q)&&!/(?:=>|→|->)/.test(q)&&!/\b(?:pares|ejemplos?|patron|regla)\b/.test(t))return null
  const observado=previo?.tipo==='pares'&&!/[?¿]/.test(q)&&/^(?:pero |y |sin embargo |ahora )?(?:(?:acabo de |he )?(?:observar|observado|ver|visto|comprobar|comprobado|medir|medido|notar|notado)|observo|observe|vi|comprobe|medi|veo|noto|descubri|resulta|me consta) que /.test(t)
  if(!observado&&excepcion70(t)&&(/\d/.test(q)||/\b(?:fals\w+|mentira|incorrect\w+)\b/.test(t))&&(['pares','explicita','espera'].includes(previo?.tipo)||/\b(?:fals\w+|mentira|incorrect\w+)\b/.test(t)&&pares(q).length>=2))
   return motivo('Hay una negación, duda o excepción. Necesito saber qué datos siguen siendo válidos antes de calcular.')
  const destino=consulta70(q)
  const trasladoExpreso=!!destino||traslado.test(t)
  const pendiente=previo?.pendiente
  if(pendiente||previo?.tipo==='explicita'&&corrige70(t)){
   const consulta=pendiente||previo.consulta
   const nueva=pendiente&&nuevaCantidad70(t,consulta)
   if(nueva)return fijar({...previo,pendiente:nueva},pedir70(nueva))
   const regla=leerRegla70(q,consulta)
   if(regla?.error)return fijar({tipo:'espera',pendiente:consulta},motivo('Las unidades no coinciden. '+pedir70(consulta).texto))
   if(regla)return fijar({tipo:'explicita',consulta,regla},aplicar70(regla,consulta))
  }
  const hayPregunta=/[¿?]/.test(q)||!observado&&pregunta.test(t)
  const hayFlecha=/(?:→|->|=>|↦|⟶|=)/.test(q)
  // Los verbos de entrada y salida pueden delimitar una demostración sin flecha.
  const mostra=q.match(/\b(?:entraron|entran|ingresan|llegan|llegaron|recibo|pongo|env[ií]o|meti|meto|puse)\s+(?:(?:as[ií]|como|en (?:este|ese) orden)\s*[: ]+)?(.{3,145}?)\s*[,;.]?\s+(?:y |pero )?(?:luego |despu[eé]s )?(?:salen|salieron|saldr[aá]n|se atienden|se procesan|devuelve|recibo|obtengo|retiro)\s+(?:(?:as[ií]|como|en (?:este|ese) orden)\s*[: ]+)?(.{3,145}?)\.?$/iu)
  const r=mostra&&!/[?¿]/.test(q)?transformar(mostra[1]+' → '+mostra[2]):transformar(q)
  if(r&&(!/[\d]/.test(q)||/[\[\]]/.test(q))&&!/\b(?:no|sin|nunca|quizas)\b/.test(t))return fijar(r,reordenar(r))
  // Conservar un solo episodio activo. Los ejemplos solo se combinan cuando el
  // hablante marca continuidad o corrige un par ya observado.
  const continuacion=previo?.tipo==='pares'&&(observado||/^(?:otro|ademas|tambien|agrega|anade|te doy otro|y (?:si|el|otro)|prueba|ahora prueba|corrijo|correccion|rectifico|me equivoque)\b/.test(t)||hayFlecha||/^ejemplos /.test(t))
  const dominio=dominio70(t)
  const datos=(pendiente||hayFlecha||/\d|ejemplo|casos|regla|patron|transforma|pares|maquina/.test(t))?pares(q):[]
  const claro=/\b(?:se vuelven?|casos|ejemplos?|patron|regla|transforma\w*|convierte\w*|cambi[ao]\w*|canje\w*|reemplaz\w*|sustitu\w*|maquina|correspondencia|mapea|pares|relacion|serie de entradas)\b/.test(t)
  if((datos.length>=2||datos.length===1&&(continuacion||hayFlecha||(claro||pendiente)&&!hayPregunta))&&
     !/\b(?:no|sin|nunca|salvo|excepto|aproximadamente|hora|minuto|segundo|horas|minutos|segundos|por dia|por semana|quizas)\b/.test(t)&&
     (!/\bentre\b/.test(t)||dominio)&&
     (hayFlecha||claro||continuacion||!hayPregunta&&/\b(?:dan?|requieren?|necesitan?|generan?|producen?|rinden?|equivalen|aportan|pagan?|cuestan?|obtengo|recibo|gano|representan?)\b/.test(t))){
   let d=datos
   if(continuacion&&!/\b(?:otra regla|nuevos ejemplos|nueva regla|en otro|empieza de nuevo)\b/.test(t)){
    const prev=cambio.test(t)?previo.datos.filter(a=>!datos.some(b=>b.x===a.x)):previo.datos
    d=[...prev,...datos]
   }
   if(d.length>16)return motivo('Alcancé el límite de 16 ejemplos. Reinicia la serie con una selección más corta.')
   const h={tipo:'pares',datos:d}
   if(dominio)h.dominio=dominio
   else if(continuacion&&previo.dominio&&d!==datos)h.dominio=previo.dominio
   const cual=q.includes('¿')?q.split('¿').at(-1):''
   const x=cual&&condicion.test(n(cual))?leerEntrada(forma(cual).replace(/[?!.]/g,'')):null
   const reanudar=pendiente&&!hayPregunta&&!/\b(?:otra regla|otro tema|otro problema|en vez de|empieza de nuevo)\b/.test(t)
   if(reanudar&&d.some(p=>p.u&&!equivale70(p.u,pendiente.entrada)||p.v&&!equivale70(p.v,pendiente.salida)))
    return fijar({tipo:'espera',pendiente},motivo('Los ejemplos usan otras unidades o están al revés. '+pedir70(pendiente).texto))
   const respuesta=prediccion(h,reanudar?pendiente.x:x??undefined,reanudar?pendiente.salida:'')
   if(reanudar&&respuesta.duda)h.pendiente=pendiente
   return fijar(h,{...respuesta,enmienda:continuacion?recordar(previo.datos):null})
  }
  const d=/[?¿]/.test(q)?null:disciplina(t)||(/\b(?:se atiende (?:al )?primero en (?:llegar|entrar)|primero en entrar primero en salir|fifo|de primero a ultimo|por orden de llegada|respet\w* el orden de (?:entrada|llegada))\b/.test(t)?1:/\b(?:se atiende (?:al )?ultimo en (?:llegar|entrar)|lifo|en orden inverso|de ultimo a primero)\b/.test(t)?-1:null)
  if(!/[¿?]/.test(q)&&d&&!alteracion.test(t)&&!/\b(?:no|tal vez|nunca|sin saber|puede ser|ni|quizas|o bien|o el)\b/.test(t)){
   const h=memorizarOrden(d,q)
   return fijar(h,{...h,texto:'Entendido. '+h.patron})
  }
  if(previo?.tipo==='orden'&&alteracion.test(t)&&hayPregunta)return motivo('El orden ya no está garantizado. Necesito saber cómo se aplica esa excepción o prioridad antes de decidir.',previo.fuente,previo.limite)
  if(previo?.tipo==='orden'&&ordenPedido(t)){
   const h=previo
   const salida=secuencia(q.replace(/[¿¡«»“”"]/gu,' ').trim(),h.d)
   if(alteracion.test(t)||salida&&!salida.texto.includes('→'))return motivo('No basta el orden anterior. Necesito saber qué prioridad, excepción o empate cambia la salida.',h.fuente,h.limite)
   if(salida)return fijar(h,{...h,...salida})
  }
  if(previo?.tipo==='lista'&&(hayPregunta||trasladoExpreso)){
   if(ordenPedido(t)&&!alteracion.test(t)){
    const d=secuencia(q.replace(/[¿¡«»“”"]/gu,' ').trim(),1)
    const lista=d?.prueba?.match(/fue (.+?)\. /)?.[1]?.split(' → ')
    if(lista)return fijar(previo,reordenar(previo,lista))
   }
   if(alteracion.test(t))return motivo('La asignación puede cambiar. ¿Qué nueva posición o condición se debe respetar?',previo.fuente)
   const entrada=destinoLista(q)
   if(entrada)return fijar(previo,reordenar(previo,entrada))
   if(trasladoExpreso)return fijar(previo,motivo('Indica en orden los elementos de la nueva lista.',previo.fuente))
  }
  if(previo?.tipo==='explicita'&&(trasladoExpreso||/^(?:y |ahora )?(?:para|con|si (?:entran|tengo|son)) /.test(t))){
   const {regla,consulta}=previo
   if(alteracion.test(t)||/\b(?:no|cambia\w*|otra tasa|excepto|solo|se (?:suma|resta|agrega)|distint\w*|diferente\w*|sin saber|al reves)\b/.test(t))
    return motivo('Ha cambiado la condición. ¿Qué nueva regla se aplica?',regla.fuente)
   if(inversa70(consulta,destino))return motivo('Has intercambiado la entrada y la salida. La relación inversa exige despejar la entrada antes de calcular.',regla.fuente)
   if(destino)return fijar({...previo,consulta:destino},aplicar70(regla,destino))
   const nueva=s.replace(/^(?:y |ahora )?(?:para|con|si (?:entran|tengo|son)) /,'').replace(/[?!.]$/,'')
   const x=leerEntrada(nueva)
   if(x!==null&&Math.abs(x)<=100000&&(nueva===String(x)||numeral(nueva)===x||nueva.endsWith(' '+plano(consulta.entrada))&&numeral(nueva.split(' ')[0])===x&&nueva.split(' ').length===2)){
    const c={...consulta,x}
    return fijar({...previo,consulta:c},aplicar70(regla,c))
   }
   if(trasladoExpreso)return motivo('¿Qué cantidad de entrada y qué salida quieres relacionar?',regla.fuente)
  }
  if(previo?.tipo==='pares'&&/^(?:y |entonces |ahora )?(?:que (?:daria|dara|obtendria|saldria|obtengo|da)|cuanto (?:daria|dara|obtendria|saldria|obtengo|da)) (?:con|para) (?:\d{1,5}|[a-zñ]+)$/.test(t)){
   const x=leerEntrada(t)
   if(x!==null)return fijar(previo,prediccion(previo,x))
  }
  if(previo?.tipo==='pares'&&(trasladoExpreso||condicion.test(t)||/^-?\d+\??$/.test(s))){
   const h=previo
   const u0=h.datos.find(p=>p.u)?.u,v0=h.datos.find(p=>p.v)?.v
   if(inversa70({entrada:u0,salida:v0},destino))return motivo('Has intercambiado la entrada y la salida. La relación inversa exige despejar la entrada antes de calcular.',recordar(h.datos))
   const directa=t.match(/^(?:y |ahora )?(?:para|con|si (?:entran|tengo|hay|son)) (?:\d+|[a-zñ]+) ([a-zñ]+)$/u)
   if(!trasladoExpreso&&directa&&u0&&!equivale70(u0,directa[1])&&numeral(directa[1])===null)
    return motivo('La entrada era «'+u0+'» y ahora indicas «'+directa[1]+'». ¿Quieres trasladar la misma regla?',recordar(h.datos))
   // Distinguir el dato pedido de una cifra incidental y de una consulta inversa.
   if(/\b(?:cuantas letras|cuantos caracteres|escribe|deletrea|pronuncia|significa|color|material|edad|anos tengo|años tengo|por si mismo|rima|traduce|ortografia|idioma|origen de)\b/.test(t))return null
   if(/\b(?:cual (?:seria|es) la entrada|que entrada|invertir|al reves|a la inversa|si (?:el resultado|la salida) (?:vale|es|fuera|da))\b/.test(t))
    return motivo('La regla calcula una salida desde la entrada. Aquí preguntas por la entrada. Necesito distinguir la dirección y saber si hay una solución única.',recordar(h.datos))
   const condicionNueva=/\b(?:excepto|excluy\w*|salvo|menos las|solo (?:algunas?|si|una parte|sirv\w*)|nada garantiza|falla\w*|fugas?|perdidas?|caduc\w+|rot[oa]s?|sin (?:seguir|cumplir|respetar)|otras? (?:escalas?|unidades?|reglas?|tasas?|condiciones)|no (?:es|sigue|se cumple|vale|funciona)|variabl\w*|varia\w*|distint\w*|diferent\w*|cambia\w* (?:la|el|los|las) (?:tasa\w*|regla\w*|costo\w*|coste\w*|precio\w*|ritmo\w*|valor\w*|relacion\w*|cantidad\w*|unidad\w*|escala\w*)|se (?:reduce|aumenta|pierde|rompe|descuenta|satura|agota|duplica|triplica|detiene|resta)\w*|intervalo|o mas|o menos)\b/
   if(alteracion.test(t)||condicionNueva.test(t)||/\b(?:en lugar de \d|sin (?:saber|conocer)|se (?:suma|resta)|aumenta el precio|multiplica|despues de|disminuye|se agrega|cuesta mas)\b/.test(t))
    return motivo('La condición cambió. No puedo extrapolar la relación sin saber cómo afecta al resultado.',recordar(h.datos))
   if(/[+*/%]|\d[.,]\d|\b\d+\s*[−-]\s*\d/.test(s))return motivo('Necesito una sola entrada entera. No aplicaré la regla a una operación o una fracción sin aclararlo.',recordar(h.datos))
   const x=leerEntrada(s.replace(/[^a-zñ0-9 -]+/g,' ').trim())
   if(x!==null&&(trasladoExpreso||/^(?:y |ahora |entonces |si |para |con |que (?:sale|da|valor|obtengo|resultado)|cuanto (?:da|sale)|predice|calcula|[-\d])/.test(t))){
    const salida=h.datos.find(p=>p.v)?.v
    const u=salida&&t.split(' ').includes(salida)?salida:''
    return fijar(h,prediccion(h,x,u))
   }
   if(trasladoExpreso)return fijar(h,motivo('Para aplicar la regla necesito una entrada nueva y única. ¿Cuál es?',recordar(h.datos)))
  }
  if(destino&&!datos.length&&!alteracion.test(t))return fijar({tipo:'espera',pendiente:destino},pedir70(destino))
  if(!d&&ordenPedido(t)&&!/\b(?:se atiende en orden de llegada|fifo|lifo|orden inverso)\b/.test(t)&&!/\b(?:cuant\w*|porcentaje|energia|velocidad|horas|minutos)\b/.test(t)&&/\b(?:entraron|llegaron|llegan|entran|puse|pongo|envie|enviamos|llego|llega|coloque|subi|en ese orden|en este orden)\b/.test(t)&&/[,→]/.test(q)&&!/\b(?:quien llego|quien entro|quien entra|quien llega|primero en llegar|en que orden llegaron|a que hora|mas (?:alto|bajo|rapido|lento))\b/.test(t))
   return motivo(dudaOrden,'','Hace falta distinguir el orden de entrada del de salida.')
  if(trasladoExpreso&&/\b(?:misma regla|mismo patron|esa regla|mismo criterio|misma transformacion|misma operacion)\b/.test(t)&&
   !datos.length&&leerEntrada(t)!==null&&!/\b(?:cada|por hora|por minuto|precio|cada uno|primero|ultimo|pasos|por ciento|regla de tres)\b/.test(t))return motivo(noAsumir)
  return null
 }
 return {turno,borrar,contrastar:()=>contrastar70(actual),copiar:()=>actual?structuredClone(actual):null,restaurar:h=>{actual=h?structuredClone(h):null}}
}

