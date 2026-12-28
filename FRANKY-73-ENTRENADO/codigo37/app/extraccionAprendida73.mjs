// Selección de un fragmento ya presente en el hilo. Los parámetros no
// codifican nombres de entidades. Los ejemplos enseñan a ponderar rasgos
// de concordancia, proximidad, continuidad y tipo de la respuesta solicitada.
import {readFileSync} from 'node:fs'
import {recursosRelato72 as api} from './relato72.mjs'
import {grupo,articulo,esColor,negacion,mental,copula} from './semlexico72.mjs'
const fechas=grupo('lunes martes miercoles jueves viernes sabado domingo enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre')
const enlace=grupo('lo la los las ello alli ahi esto eso este esta mismo misma ese esa')
const clitico=grupo('lo la los las')
const inespecifico=grupo('otro otra otros otras algun algun alguna cierto cierta cualquier cualquiera desconocido desconocida')
const deja=grupo('que cual a al con sin por para en de del desde hacia y o pero si tras como cuando quien donde cuantos cuantas dia hora color un una unos unas cada ya me te se le nos les ahora aqui solo finalmente hoy el la los las mi mis tus su sus ha hemos han hay')
const condicional=grupo('creo creemos crees creer digo diria supongo suponemos pienso pensamos pensar puede parecer probable posible igual quiza quizas podria serian debia parece posiblemente tal falta nadie iban si salvo segun ignoro desconozco hubiera fuese seria acaso sueno supongamos pendiente dudoso duda supon variar')
const interlocutor=grupo('te ti tu tus contigo usted ustedes vosotros os vuestro vuestra')
const veto=grupo('cree creeis penso creia antes entonces por si salvo excepto primer principio seria pudo hubiera podria pasaria dondequiera segun alguien dijeron quienquiera')
const lug=grupo('en sobre bajo entre hacia dentro junto tras alrededor')
const cambio=grupo('ahora final finalmente luego nuevo nueva despues cambie cambiamos cambiaron corrijo rectifico definitivo definitiva ultimo ultima')
const tipo=t=>fechas.has(t.k)?'fecha':esColor(t)?'color':t.n!==null?'numero':/^\p{Lu}/u.test(t.t)?'persona':'lugar'
const util=t=>!articulo.has(t.k)&&!deja.has(t.k)&&!copula.has(t.k)&&!fechas.has(t.k)&&!esColor(t)&&t.k.length>=3
const base=t=>t.v??t.raiz
const categoria=t=>!t?'borde':t.v?'verbo':deja.has(t.k)?t.k:'contenido'
const tiene=(xs,conjunto)=>xs.some(x=>conjunto.has(x.k))
const filtrar=xs=>xs.some(t=>negacion.has(t.k)||mental.has(t.k)||condicional.has(t.k)||condicional.has(t.v))
function objetivo(q){
 if(q.some(x=>veto.has(x.k)||negacion.has(x.k)||mental.has(x.k)))return null
 const claves=new Set(q.slice(0,4).map(t=>t.k))
 if(claves.has('color'))return 'color'
 if(claves.has('dia')||claves.has('cuando')||claves.has('mes'))return 'fecha'
 if(claves.has('donde'))return 'lugar'
 if(claves.has('quien'))return 'persona'
 if(claves.has('cuantos')||claves.has('cuantas')||claves.has('hora'))return 'numero'
 return null
}
export function proponer73(pregunta,filas){
 const q=api.leer(pregunta),clase=objetivo(q)
 if(!clase||q.length>18||!filas.length||filas.length>24)return []
 const anclas=new Set(q.filter(util).map(base)),palabras=new Set(q.map(t=>t.k))
 if(!anclas.size)return []
 const candidatas=[]
 let previa=false
 for(let j=0;j<filas.length;j++){
  const f=filas[j],xs=api.leer(f.s)
  // Un fragmento aislado de una cantidad compuesta no es una medición.
  if(clase==='numero'&&/\d[,:/.]\d/u.test(f.s))return []
  // Una cantidad posterior puede cambiar el saldo aun con sujeto elíptico.
  // El lector extractivo no está autorizado a resolver la operación.
  if(clase==='numero'&&xs.some(t=>t.n!==null))candidatas.length=0
  const posiciones=xs.flatMap((t,i)=>util(t)&&anclas.has(base(t))?[i]:[])
  // El artículo de un complemento no retoma el sujeto del turno anterior.
  const retoma=xs.some((t,i)=>i<4&&enlace.has(t.k)&&(clitico.has(t.k)?!!xs[i+1]?.v:!i)&&!lug.has(xs[i-1]?.k))
  const enlaza=previa&&(retoma||tiene(xs,cambio))
  previa=posiciones.length>0
  if(filtrar(xs)){if(previa||enlaza)return [];continue}
  if(!previa&&!enlaza)continue
  if(q.some(t=>t.v&&t.forma?.persona&&xs.some(z=>z.v===t.v&&z.forma?.persona&&
    (z.forma.persona!==t.forma.persona||z.forma.numero!==t.forma.numero))))continue
  const concuerda=xs.filter(t=>util(t)&&anclas.has(base(t))&&!t.v).length
  for(let i=0;i<xs.length;i++){
   const t=xs[i],ant=xs[i-1],sig=xs[i+1],par=xs[i-2]
   if(palabras.has(t.k)||deja.has(t.k)||articulo.has(t.k)||copula.has(t.k)||tiene([t],enlace))continue
   const rol=tipo(t),lugar=lug.has(ant?.k)||articulo.has(ant?.k)&&lug.has(par?.k)
   if(rol!==clase&&!(clase==='lugar'&&rol==='persona'&&lugar))continue
   if(clase==='lugar'&&!lugar)continue
   if(clase==='lugar'&&inespecifico.has(t.k))return []
   if(clase==='persona'&&(lugar||i===0&&t.v))continue
   const antes=posiciones.filter(z=>z<i),despues=posiciones.filter(z=>z>i)
   const d=Math.min(20,...posiciones.map(z=>Math.abs(z-i)))
   const rasgos=['sesgo','tipo '+clase,'rol '+rol,'anclas '+Math.min(3,posiciones.length),
    'dist '+Math.min(7,d),'anteriores '+Math.min(2,antes.length),'posteriores '+Math.min(2,despues.length),
    'concordancia '+Math.min(2,concuerda),'tramo '+Math.min(3,filas.length-j),
    'previa '+Number(enlaza),'cambio '+Number(tiene(xs,cambio)),
    'fin '+Number(!sig),'inicio '+Number(!ant),'tras '+categoria(ant),
    'pre '+categoria(par),
    'sig '+categoria(sig),
    'trasVerbo '+Number(!!ant?.v),'referente '+Number(retoma),
    'verbo '+Number(xs.some(t=>t.v&&anclas.has(t.v))),
    'cubre '+Number(anclas.size===new Set(posiciones.map(k=>base(xs[k]))).size)]
   candidatas.push({valor:t.t,clave:t.k,turno:f.i,frase:f.s,clase,rasgos:[...rasgos,...rasgos.slice(3).map(k=>clase+' '+k)]})
  }
 }
 return candidatas
}
let pesos
export function mejor73(candidatas,w){
 const r=new Map()
 for(const c of candidatas){
  const puntos=c.rasgos.reduce((a,k)=>a+(w[k]??0),0)
  if(!r.has(c.clave)||r.get(c.clave).puntos<puntos)r.set(c.clave,{...c,puntos})
 }
 return [...r.values()].sort((a,b)=>b.puntos-a.puntos)
}
export function extraerRespuesta73(q,filas,previos){
 if(process.env.FRANKY_SIN_EXTRACCION==='1'||previos.some(r=>r&&(r.decisivo||r.estado!=='desconocido')))return null
 // Las preguntas personales dirigidas al interlocutor requieren resolver
 // los roles de hablante y oyente. Una cantidad en la consulta puede
 // requerir calcular. La extracción literal cede a los motores anteriores.
 const palabras=api.leer(q)
 if(tiene(palabras,interlocutor)||palabras.some(t=>t.forma?.persona===2||t.n!==null))return null
 const propuestas=proponer73(q,filas)
 if(!propuestas.length)return null
 const {w,umbral,margen}=pesos??=JSON.parse(readFileSync(new URL('./datos/extraccion73.json',import.meta.url)))
 const [primera,segunda]=mejor73(propuestas,w)
 if(primera.puntos<umbral||segunda&&primera.puntos-segunda.puntos<margen)return null
 const {valor,turno,frase,clase}=primera
 return {estado:'hipotesis',valor,confianza:.5,texto:'Por el contexto, '+valor+'.',
   evidencia:[{metodo:'extracción de contexto',turno,frase,clase}],conversacion:true}
}
