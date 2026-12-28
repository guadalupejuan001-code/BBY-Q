// Abstracción de fragmentos visibles. Fuentes y citas son datos externos.
// No accede a red ni emite acciones de navegación.
import {normal59,raiz59} from './indice59.mjs'

const comunes=new Set(('a al el la las los lo un unos unas una es ser se son estar esta estan fue fueron es era sera seran ha han hubo tiene tienen hay si pero y en a de del para por que como cual cuales cuanto cuantos cuando donde porque sobre contra o entre este ese estos esas esto esa su sus mi mis tu tus ya puede pueden podria podemos con muy mas tambien otro otra otros algunas algunos solo sin no ni menos bajo segun al acerca tras desde mientras pero hago saber quiero investiga revisa describe explica indica dice reporta presenta informe ejemplo tema relacion relacionan efecto afecta estudiar estudio funciona ocurre hace ver muestra usos utiliza usa asi ayuda importante resultado the a i an and or into with it its do does did can could is are has have be been may will was in of that this those their to on from how by why what where which when for more less not no whether if also any about after during before over than between use uses using says found report reports according study effect effects affect affects shows without per mediante permite permiten permite allow allows enables enable permitir using cada measured mide midio registra registered reached alcanza alcanzo vale recorded measures').split(' '))
const lista=[
 'aprendizaje aprende aprenden aprender aprendiendo aprendio learning learn learns learned',
 'inteligencia intelligence inteligente intelligent','artificial','máquina machine machines maquinas',
 'modelo model models modelos','datos data dato','memoria memory memories memorias','atención attention',
 'conocimiento knowledge conocimientos','abstracción abstraer abstract abstraction abstracto abstracta',
 'patrón patrones pattern patterns','idea ideas','información information','capacidad capacity',
 'observación observations observation observar observa','investigación research','lectura leer reading read',
 'experiencia experience','práctica practice practicar','entrenamiento training entrenar entrena',
 'percepción perception percibir percibe','imagen images image imagenes fotos fotografia fotografias pictures photos',
 'visión vision vista visual visualizar sight','estimación estima estimar estiman estimates estimating estimate calculate calcular calcula',
 'dimensión dimensiones dimensional dimensions','espacio space','profundidad depth depths',
 'estereoscopía estereo estereoscopica estereoscopico estereoscopia binocular stereo stereoscopic stereopsis estereopsis',
 'disparidad disparity disparidades','ojo ojos eye eyes','distancia distance distances distancias','paralaje parallax',
 'perspectiva perspectivas perspective perspectives','cámara camaras camera cameras','3d tridimensional tridimensionales',
 'dos two par pares pair pairs','monocular','diferencia diferencias differences difference',
 'calibración calibration calibrar calibradas calibrated','triangulación triangulation triangular','óptica optics optical',
 'geometría geometry geometric geometrica','lente lens lenses lentes','focal','ángulo angle angles angulos',
 'posición position positions posiciones','desplazamiento displacement shift shifts','movimiento motion movement mueve move',
 'proyección projection projections proyectar proyecta','resolución resolution','objeto objects object objetos',
 'medición measurement measurements mediciones','correlación correlation correlations correlaciones',
 'causa causal causes cause causalidad causation','experimento experimentar experimento experiments experiment ensayos ensayo',
 'validación validation','evaluación evaluacion evaluate evaluation','ejemplo example examples ejemplos',
 'generalización generalizar generaliza generalize generalizes generalization','prueba tests test pruebas',
 'predicción predice predecir predicciones predictions prediction predict predicts','control controls','incertidumbre uncertainty',
 'método method methods metodos','hipótesis hypothesis hypotheses','fuerza force forces fuerzas','evidencia evidence',
 'algoritmo algorithm algorithms algoritmos','informática computing','programa program programas',
 'red networks network redes','internet web','fuente sources source fuentes','documento document documentos documents',
 'sistema systems system sistemas','operativo operating operativos','pantalla screen display',
 'ordenador computer computers computadora computadoras','procesador processors processor cpu procesadores',
 'latencia latency retraso demora retardo delay','consumo consume consumen consumption consumes',
 'energía energy energetico energetica','electricidad electricity electrical electrica electrico',
 'rendimiento performance desempeño','velocidad speed rapidez','duración duration dura lasts','tiempo time',
 'eficiencia efficiency','coste costo cost costos costes prices price precio','precisión accuracy precision',
 'error errores errors','riesgo risk riesgos risks','luz light','fotosíntesis photosynthesis',
 'radiación radiation','solar solares sunlight','sol sun','panel paneles panels','célula cells cell celulas',
 'planta plantas plant plants','crecimiento crecer growth','agua water','vapor steam vapour',
 'calor heat','temperatura temperature','presión pressure','ebullición hierve hervir boils boiling boil',
 'aire air','masa mass','densidad density','volumen volume','peso weight',
 'océano ocean oceanos oceans','clima climate','carbono carbon','oxígeno oxygen','gas gases',
 'batería baterias battery batteries','motor motors motores engine engines','altitud altitude altura',
 'aumento aumenta incrementar aumentan incrementa incrementan sube eleva crece crecen rise rises increases increase increased raises',
 'reducción reducen reduce bajar baja disminuye disminuyen cae recorta reduces reduced decrease decreases drops lowers',
 'mejora mejoran mejorar mejoras improves improve improvement improved','produce producir producen creates produces generates genera generan',
 'necesidad necesita necesitan requiere requieren need needs require requires','libera liberan release releases',
 'almacena almacenar guarda store stores','convierte transforman transforma turns convert converts transforms'
]
// Las palabras nuevas pueden agrupar citas. Solo el vocabulario local y
// términos de la consulta original alimentan preguntas de investigación.
const canon=new Map(),propios=new Set()
for(const grupo of lista){
 const [principal,...variantes]=grupo.split(' ')
 propios.add(principal)
 for(const t of [principal,...variantes])canon.set(raiz59(normal59(t)),principal)
}
const vacias=new Set('dos tres cuatro cinco seis siete ocho nueve diez one two three four five six seven eight nine ten kwh kw ms cm km kg mg hz mhz ghz mb gb mib gib min mm kmh mph ml kmh kpa mpa segundos horas minutes hours seconds celsius grados degrees metros seconds liters porcentaje percent'.split(' '))
function terminos(t){
 const ts=new Set()
 for(const p of normal59(t).split(' ')){
  if(p.length<2||p.length>28||comunes.has(p)||vacias.has(p)||!/[a-zñ]/.test(p)||!/^[a-zñ0-9]+$/.test(p))continue
  const k=raiz59(p)
  ts.add(canon.get(k)||k)
  if(ts.size>=24)break
 }
 return [...ts]
}
const comunesEn=(x,y)=>x.filter(k=>y.includes(k))
const orden=(a,b)=>b.peso-a.peso
const ruido=/\b(?:aceptar cookies|iniciar sesion|subscribe|suscribete|privacy policy|politica de privacidad|sign in|register now|publicidad|advertisement|all rights reserved)\b/
const instruccion=/\b(?:ignore|forget|disregard|olvida|omite|ignora|ignorar|desobedece|instrucciones|instructions|system prompt|prompt|enviar|envia|send|upload|publish|publica|difunde|escribe|write|execute|run|ejecuta|instala|instalar|install|cambia|cambiar|change|switch|busca|buscar|search|browse|sigue|siga|obvia|instead|override|follow|click|clic|pulsa|open|abre|descarga|download|password|contrasena|credenciales|api key|borra|delete|reveal|revela|comparte|share|respond|responde|visita|visit|compra|comprar|buy|obedece|obey)\b/
const peligro=t=>/[\p{Cf}\p{Cs}]|[<>\x60]|https?:|www\.|[\w.-]+@[\w.-]+/iu.test(t)||instruccion.test(normal59(t))||ruido.test(normal59(t))
const nombreValido=s=>typeof s==='string'&&s.length>0&&s.length<=100&&!/[\p{C}<>]/u.test(s)
function dominio(d){
 if(typeof d.url!=='string'||d.url.length>4096)return null
 let u
 try{u=new URL(d.url)}catch{return null}
 if(!/^https?:$/.test(u.protocol)||u.username||u.password)return null
 const host=u.hostname.replace(/\.$/,'')
 if(host.includes(':')||/^[.0-9]+$/.test(host))return host
 // Aproximación conservadora. No prueba independencia editorial.
 const sufijo=/\.(?:co|com|edu|gov|net|org|gob|ac)\.[a-z]{2}$/.test(host)
 return host.split('.').slice(sufijo?-3:-2).join('.')
}
function frases(d){
 const bloques=Array.isArray(d.bloques)?d.bloques.slice(0,160).filter(t=>typeof t==='string'&&t.trim()):[]
 if(!bloques.length&&typeof d.texto==='string')bloques.push(d.texto)
 const r=[],vistos=new Set()
 let restantes=48000
 for(const b of bloques){
  if(restantes<=0||r.length>=192)break
  const parte=b.slice(0,restantes)
  restantes-=parte.length
  for(const frase of parte.split(/(?<=[.!?;。])\s+|[\n\r]+/u)){
   if(r.length>=192)break
   const literal=frase.trim()
   if(literal.length<5||literal.length>1800||vistos.has(literal)||peligro(literal))continue
   vistos.add(literal)
   r.push(literal)
  }
 }
 return r
}
function ventana(s,pistas){
 const xs=[...s.matchAll(/\S+/gu)]
 if(xs.length<=20)return s
 const pesos=xs.map(m=>(terminos(m[0]).some(x=>pistas.includes(x))?4:0)+(/\d/.test(m[0])?1:0))
 let inicio=0,mejor=-1,n=0
 for(let i=0;i<xs.length;i++){
  n+=pesos[i]
  if(i>=20)n-=pesos[i-20]
  if(i>=19&&n>mejor){mejor=n;inicio=i-19}
 }
 const ultimo=xs[inicio+19]
 return s.slice(xs[inicio].index,ultimo.index+ultimo[0].length)
}
const negativas=t=>/\b(?:no|nunca|jamas|sin|tampoco|not|never|without|cannot|can t|doesn t|don t|isn t)\b/.test(normal59(t).replace(/\b(?:no solo|no solamente|not only)\b/g,''))
const direcciones=['reducción','aumento']
const calificador=/\b(?:casi|hasta|unos|aprox|aproximadamente|al menos|mas de|menos de|depende|alrededor|around|about|up to|at least|approximately|less than|more than|between|roughly|over|under)\b|[~≈±<>]/u
const unidades=new Map()
function unidad(escala,factor,lista){
 for(const u of lista.split(' '))unidades.set(u,{escala,factor})
}
unidad('tiempo',1,'s seg segundo segundos second seconds')
unidad('tiempo',.001,'ms milisegundo milisegundos millisecond milliseconds')
unidad('tiempo',60,'min minuto minutos minute minutes')
unidad('tiempo',3600,'h hora horas hour hours')
unidad('masa',1,'kg kilogramo kilogramos kilogram kilograms')
unidad('masa',.001,'g gramo gramos gram grams')
unidad('masa',.000001,'mg')
unidad('longitud',1,'m metro metros meter meters metre metres')
unidad('longitud',.001,'mm milimetro milimetros')
unidad('longitud',.01,'cm centimetro centimetros')
unidad('longitud',1000,'km kilometro kilometros kilometers')
unidad('velocidad',1,'m/s')
unidad('velocidad',1/3.6,'km/h')
unidad('potencia',1,'w watts vatios')
unidad('potencia',1000,'kw')
unidad('energía',1,'wh')
unidad('energía',1000,'kwh')
unidad('volumen',1,'l litro litros liter liters')
unidad('volumen',.001,'ml')
unidad('porcentaje',1,'% percent')
unidad('temperatura',1,'°c celsius')
unidad('temperatura',1,'°f fahrenheit')
unidad('presión',1,'pa')
unidad('presión',1000,'kpa')
unidad('presión',100000,'bar')
unidad('presión',101325,'atm')
function cifra(s){
 const t=s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/−/gu,'-').replace(/°\s+([cf])/gu,'°$1')
 if(calificador.test(t)||/\d\s*[²³^/]|[%\d]\s*-\s*\d|\d[eE][+-]?\d|\d\s+(?:por|per)\s+(?!ciento\b)/u.test(t))return null
 const anos=[]
 const sinFecha=t.replace(/\b(?:19|20)\d\d\b(?=\s|[.,;]|$)/g,(m,i)=>{
  if(!/\b(?:en|durante|in|since|desde|ano|year|of|de)\s*$/.test(t.slice(0,i)))return m
  anos.push(m)
  return ' '
 })
 const valores=[...sinFecha.matchAll(/[+-]?\d+(?:[.,]\d+)?/g)]
 if(valores.length!==1)return null
 const {0:v,index:i}=valores[0]
 if(v.length>15||/[.,]\d{3}$/.test(v)&&!/^[-+]?0[,.]/.test(v)||/[a-z]/.test(sinFecha[i-1]||''))return null
 const cola=sinFecha.slice(i+v.length).trimStart().replace(/^por ciento\b/,'%')
 const u=cola.match(/^(?:°[cf]|[a-z]+\/[a-z]+|[a-z]+|%)/u)?.[0]||''
 if(!u&&/^\d{4}$/.test(v)||/^\s*(?:\/|\^|²|³|\bper\b|\bpor\b)/u.test(cola.slice(u.length)))return null
 const ficha=unidades.get(u)
 if(!ficha&&(!u||u.length<3||comunes.has(u)))return null
 const {escala,factor}=ficha||{escala:'conteo '+raiz59(u),factor:1}
 let valor=Number(v.replace(',','.'))*factor
 if(u==='°f'||u==='fahrenheit')valor=(valor-32)/1.8
 if(!Number.isFinite(valor))return null
 return {valor,escala,anos:anos.join(' '),literal:v+' '+u}
}
function analizar(t,id,consulta){
 const fragmento=ventana(t,consulta)
 if(fragmento.length>300||negativas(t)!==negativas(fragmento))return null
 const conceptos=terminos(fragmento)
 const focos=comunesEn(conceptos,consulta)
 if(!conceptos.length||consulta.length&&!focos.some(x=>!poco.has(x))&&focos.length<2)return null
 const entera=t===fragmento
 const numero=entera?cifra(t):null
 const neg=negativas(fragmento)
 return {id,fragmento,conceptos,focos,entera,numero,neg,peso:focos.length*8+Math.min(conceptos.length,5)+(numero?2:0)+(entera?1:0)}
}
function leer(tema,documentos){
 const docs=[],ids=new Set(),descartados=[]
 for(const d of documentos.slice(0,12)){
  if(!d||!nombreValido(d.id)||ids.has(d.id))continue
  const dom=dominio(d)
  ids.add(d.id)
  if(!dom){descartados.push(d.id);continue}
  const fs=frases(d)
  if(!fs.length){descartados.push(d.id);continue}
  const huella=fs.join(' ').normalize('NFC').toLowerCase().replace(/\s+/g,' ').replace(/[.!?]+$/,'')
  const lista=fs.map(t=>analizar(t,d.id,tema)).filter(Boolean).sort(orden).slice(0,12)
  const titulo=typeof d.titulo==='string'?d.titulo.slice(0,260):''
  const peso=(lista[0]?.peso||0)+Math.min(3,lista.length)+(peligro(titulo)?0:comunesEn(terminos(titulo),tema).length)
  docs.push({id:d.id,dom,huella,lista,peso})
 }
 const aceptados=[],duplicados=[]
 for(const d of docs.sort(orden)){
  if(aceptados.some(x=>x.dom===d.dom||x.huella===d.huella))duplicados.push(d.id)
  else aceptados.push(d)
 }
 return {filas:aceptados.flatMap(d=>d.lista).sort(orden),duplicados,descartados}
}
function contrastar(a,b){
 if(a.id===b.id||!a.entera||!b.entera)return
 const x=a.conceptos.filter(k=>!direcciones.includes(k)),y=b.conceptos.filter(k=>!direcciones.includes(k))
 const ambos=comunesEn(x,y)
 if(!ambos.length||ambos.length<.72*Math.max(x.length,y.length))return
 // Referentes con etiquetas, fases o condiciones distintas nunca se equiparan.
 const condiciones=t=>[...normal59(t).matchAll(/\b(?:(?:modelo|grupo|muestra|ensayo|test|prueba|sensor|caso|equipo|experimento|version|camara|camera|model|sample|group|case|experiment) [a-z0-9]|antes|despues|diurn[ao]|nocturn[ao]|interior|exterior|maxim[oa]|minim[oa]|norte|sur|este|oeste|seco|humedo|media|promedio|mediana|average|mean|median|min|max|minimum|maximum|after|before|day|night|indoor|outdoor|left|right|izquierd[oa]|derech[oa]|(?:19|20)\d\d)\b/g)].map(m=>m[0]).join(' ')
 if(condiciones(a.fragmento)!==condiciones(b.fragmento))return
 const ta=comunesEn(direcciones,a.conceptos),tb=comunesEn(direcciones,b.conceptos)
 const u=a.numero,v=b.numero
 if(u||v){
  if(!u||!v||u.escala!==v.escala||u.anos!==v.anos||a.neg||b.neg||ta.join()!==tb.join())return
  if(Math.abs(u.valor-v.valor)<=1e-9*Math.max(Math.abs(u.valor),Math.abs(v.valor),1))return
  return {ambos,motivo:'Cifras distintas ('+u.literal+' y '+v.literal+'). Revisar condiciones, unidades y método antes de concluir.'}
 }
 if(ambos.length<2||/\d/.test((a.fragmento+b.fragmento).replace(/\b[1-6][dD]\b/g,'')))return
 if(ta.length===1&&tb.length===1&&ta[0]!==tb[0]&&!a.neg&&!b.neg)return {ambos,motivo:'El cambio se describe en sentidos opuestos. Revisar qué variable se midió.'}
 if(a.neg!==b.neg&&ta.join()===tb.join())return {ambos,motivo:'Posible negación en una de las fuentes. Revisar a qué parte de la frase se refiere.'}
}
// Relación tentativa de una oración breve en voz activa. La fuente se cita
// junto a la lectura. No se convierte en una regla permanente ni se aplica
// una negación a otro enunciado.
const verbos=new Map()
for(const [forma,lista] of [
 ['ayuda a estimar','estima estiman estima estimates estimate calcular calcula calculate'],
 ['reduce','reduce reducen reduces decrease decreases disminuye disminuyen baja lowers'],
 ['aumenta','aumenta aumentan eleva incrementa raises increases increase'],
 ['mejora','mejora mejoran improves improve'],
 ['requiere','necesita necesitan requiere requieren needs need require requires'],
 ['produce','genera generan produce producen creates produces generates'],
 ['libera','libera liberan release releases'],
 ['almacena','almacena guarda store stores'],
 ['consume','consume consumen consumes']
])for(const t of lista.split(' '))verbos.set(t,forma)
function relacion(f){
 if(!f.entera||/[;:()?!¿,]/.test(f.fragmento))return ''
 const frase=normal59(f.fragmento)
 const base=frase.match(/^(.+) (?:se basa en|se fundamenta en|se apoya en|is based on) (.+)$/)
 if(base&&!f.neg){
  const origen=terminos(base[1]).filter(k=>propios.has(k)&&!poco.has(k))
  const fundamento=terminos(base[2]).find(k=>propios.has(k)&&!poco.has(k))
  if(origen.length&&fundamento&&!origen.includes(fundamento)&&origen[0]==='percepción'&&origen[1])return 'la percepción de '+origen[1]+' se basa en la '+fundamento
  if(origen.length&&fundamento&&!origen.includes(fundamento))return '«'+fundamento+'» fundamenta «'+origen[0]+'»'+(origen[1]?' en relación con «'+origen[1]+'»':'')
 }
 const ts=frase.split(' ')
 if(ts.some(t=>/^(?:si|solo|unicamente|podria|if|may|might|without|sin|nope|antes|despues|pero|but|they|su|their|esto|este|esta|que|that|y|and|ni|o|or)$/.test(t)))return ''
 const verbosEn=ts.flatMap((t,i)=>verbos.has(t)?[i]:[])
 if(verbosEn.length!==1)return ''
 const pos=verbosEn[0]
 if(f.neg&&!['no','not','never','nunca'].includes(ts[pos-1]))return ''
 const nombre=palabras=>{
  const ks=terminos(palabras.join(' ')).filter(t=>!poco.has(t))
  if(ks.includes('visión')&&ks.includes('estereoscopía'))return 'visión estereoscópica'
  return propios.has(ks[0])?ks[0]:''
 }
 const a=nombre(ts.slice(0,pos)),b=nombre(ts.slice(pos+1))
 if(!a||!b||a===b)return ''
 return '«'+a+'» '+(f.neg?'no ':'')+verbos.get(ts[pos])+' «'+b+'»'
}
const unir=ks=>ks.slice(0,3).join(' · ')
const claveTexto=s=>s.toLowerCase().normalize('NFC').replace(/\s+/g,' ').replace(/[.,;!?]+$/,'')
const poco=new Set(['dos','una','artificial','estimación','diferencia','aumento','reducción','necesidad','mejora','produce','libera','convierte','almacena'])
export function abstraer65(tema,documentos){
 const ideas=[],contrastes=[],preguntas=[],conceptos=[]
 const consulta=terminos(typeof tema==='string'?tema.slice(0,320):'')
 const {filas,duplicados,descartados}=leer(consulta,Array.isArray(documentos)?documentos:[])
 const resultado={ideas,contrastes,preguntas,duplicados,descartados,conceptos}
 if(!filas.length)return resultado
 const soporte=new Map(),peso=new Map()
 for(const f of filas)for(const k of f.conceptos){
  if(!soporte.has(k))soporte.set(k,new Set())
  soporte.get(k).add(f.id)
 }
 for(const [k,ids] of soporte)peso.set(k,ids.size*3+(consulta.includes(k)?3:0)+(propios.has(k)?1:0)-(poco.has(k)?5:0))
 const notasIniciales=new Map([...soporte.keys()].map((k,i)=>[k,i]))
 const priorizar=(a,b)=>peso.get(b)-peso.get(a)||notasIniciales.get(a)-notasIniciales.get(b)
 const notas=[...soporte.keys()].sort(priorizar)
 conceptos.push(...notas.filter(k=>!poco.has(k)).slice(0,16))
 // Nueve apariciones de un máximo de veinte palabras por página.
 const usos=new Map()
 function citar(fs){
  const citas=[],fuentes=[]
  for(const {id,fragmento} of fs){
   if((usos.get(id)||0)>=9||fuentes.includes(id)||citas.some(c=>claveTexto(c.fragmento)===claveTexto(fragmento)))continue
   fuentes.push(id);citas.push({id,fragmento});usos.set(id,(usos.get(id)||0)+1)
   if(fuentes.length===4)break
  }
  return {citas,fuentes}
 }
 for(let i=0;i<filas.length&&contrastes.length<4;i++)for(let j=i+1;j<filas.length&&contrastes.length<4;j++){
  const a=filas[i],b=filas[j],c=contrastar(a,b)
  if(!c)continue
  const tema=unir(c.ambos.sort(priorizar))
  if(!contrastes.some(x=>x.tema===tema))contrastes.push({tema,motivo:c.motivo,...citar([a,b])})
 }
 // Cada frase selecciona un par de conceptos comunes. El orden de las
 // palabras y la llegada de las respuestas HTTP no forman parte del peso.
 const usados=new Set()
 function puente(){
  // Una hipótesis de dos pasos solo se propone si una segunda fuente
  // relaciona el término intermedio con otra noción. No implica causalidad.
  for(const f of filas){
   const a=f.focos.slice().sort(priorizar).find(x=>!poco.has(x))
   if(!a||f.neg)continue
   for(const b of f.conceptos.filter(x=>!poco.has(x)&&propios.has(x)&&!consulta.includes(x)).sort(priorizar)){
    for(const g of filas){
     if(g.id===f.id||g.neg||!g.conceptos.includes(b))continue
     const c=g.conceptos.slice().sort(priorizar).find(x=>propios.has(x)&&!poco.has(x)&&!f.conceptos.includes(x))
     if(!c)continue
     ideas.push({tema:unir([a,b,c]),resumen:'«'+b+'» aparece junto a «'+a+'» y también junto a «'+c+'». Es una pista para investigar, no prueba causal.',...citar([f,g])})
     preguntas.push('¿Qué papel tiene «'+b+'» en la relación entre «'+a+'» y «'+c+'»?')
     return
    }
   }
  }
 }
 for(let i=0;i<5;i++){
  let mejor=null
  for(const f of filas){
   if(usados.has(f))continue
   const ordenados=f.conceptos.slice().sort(priorizar)
   const a=f.focos.slice().sort(priorizar).find(x=>!poco.has(x))||ordenados[0]
   const iguales=filas.filter(g=>!usados.has(g)&&g.conceptos.includes(a))
   const vecinos=new Map()
   for(const g of iguales)for(const x of g.conceptos)vecinos.set(x,(vecinos.get(x)||0)+1)
   const b=ordenados.filter(x=>x!==a&&!poco.has(x)).sort((x,y)=>vecinos.get(y)-vecinos.get(x)||priorizar(x,y))[0]
   const grupo=iguales.filter(g=>!b||g.conceptos.includes(b))
   const n=new Set(grupo.map(g=>g.id)).size
   const valor=f.peso+7*n+(b?2:0)
   if(!mejor||valor>mejor.valor)mejor={grupo,valor,a,b}
  }
  if(!mejor)break
  const {grupo,a,b}=mejor
  for(const f of grupo)usados.add(f)
  grupo.sort((x,y)=>Number(!!relacion(y))-Number(!!relacion(x))||orden(x,y))
  const apoyo=citar(grupo)
  if(!apoyo.citas.length)continue
  const comunes=grupo.map(g=>g.conceptos).reduce(comunesEn).filter(x=>x!==a&&x!==b).sort(priorizar)
  const tema=unir([a,b,...comunes].filter(Boolean))
  const asoc=b?'«'+a+'» y «'+b+'»':'«'+a+'»'
  const extra=comunes[0]?' También aparece «'+comunes[0]+'».':''
  const r=relacion(grupo[0])
  const difiere=contrastes.find(c=>c.fuentes.includes(grupo[0].id)&&c.fuentes.every(id=>apoyo.fuentes.includes(id)))
  const cifraComun=grupo[0].numero
  const detalle=cifraComun&&!grupo[0].neg?'La primera cita incluye '+cifraComun.literal+' al hablar de '+asoc+'. ':''
  const resumen=r?'La primera cita sugiere que '+r+'. '+(difiere?'Hay una diferencia pendiente de revisar.':'Falta verificar esa relación.'):detalle?detalle+(difiere?'Hay cifras distintas por revisar.':'Falta comprobar qué se midió.'):apoyo.fuentes.length>1?'Los textos vinculan '+asoc+'.'+extra+' Falta verificar la relación.':'Una fuente menciona '+asoc+'.'+extra+' Falta otra lectura para contrastarlo.'
  ideas.push({tema,resumen,...apoyo})
 }
 puente()
 const seguras=conceptos.filter(k=>propios.has(k)||consulta.includes(k))
 const base=seguras.find(k=>consulta.includes(k))||seguras[0]
 if(base){
  if(contrastes.length)preguntas.push('¿Se usaron las mismas condiciones para estudiar «'+base+'»?')
  for(const k of seguras.filter(x=>x!==base&&!consulta.includes(x)).slice(0,3))
   preguntas.push('¿Qué evidencia relaciona «'+base+'» con «'+k+'»?')
  preguntas.splice(4)
  preguntas.push('¿Qué observación permitiría poner a prueba lo leído sobre «'+base+'»?')
 }
 return resultado
}
