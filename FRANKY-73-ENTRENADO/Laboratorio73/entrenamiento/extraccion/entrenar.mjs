import {proponer73,mejor73} from '../../../codigo37/app/extraccionAprendida73.mjs'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
let s=792843
const r=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s*n/2**32)}
const tomar=lista=>lista[r(lista.length)]
const palabra=xs=>tomar(xs.split(' '))
const nif=()=>palabra('fe ra ti sa ma pa si tu lu fe du se bi po xo ru ne co ji')+palabra('to mi ra ze du tal mar sa tu dos xa be tu ri')
const nueva=()=>palabra('le vi ce nu da mi sal sim bor sol ña jor')+nif()
const construir=(n,validar=false)=>{
 const datos=[],huella=createHash('sha256'),claves=new Set()
 while(datos.length<n){
  const i=datos.length,a=nueva(),b=nueva(),c=nueva(),p=nueva(),z=nueva()
  const nombre=k=>k[0].toUpperCase()+k.slice(1)
  if(new Set([a,b,c,p,z]).size!==5)continue
  const hora=''+(12+r(12)),cuenta=''+(25+r(65))
  const d=palabra(validar?'martes sábado febrero abril':'lunes miércoles jueves viernes domingo enero marzo mayo junio')
  const e=palabra('agosto octubre diciembre')
  const color=palabra(validar?'verde violeta plata':'negro rojo azul gris naranja rosa blanco marrón dorado amarillo')
  const nombre1=nombre(p),nombre2=nombre(z),v=palabra('talla ordena prepara pinta mueve empaqueta busca limpia dibuja')
  const contenedor=palabra('la el')
  const dejar=palabra('mandé puse escondí instalé acomodé guardé deposité llevo llevé coloqué dejé encontré colgué')
  const opciones=[
   ['¿Dónde está '+contenedor+' '+a+'?', ['Traje '+contenedor+' '+a,(contenedor==='el'?'Lo':'La')+' '+dejar+' en '+contenedor+' '+p],p],
   ['¿Dónde quedó '+contenedor+' '+a+'?', ['Ayer conseguí '+contenedor+' '+a,(contenedor==='el'?'Lo':'La')+' '+dejar+' en el '+p],p],
   ['¿Cuántos '+a+' hay?', ['Inicialmente había '+cuenta+' '+a,'Se retiraron '+hora],null],
   ['¿Dónde está la '+a+'?', ['En el '+b+' vi la '+c,'Me traje la '+a,'La guardé en el '+p],p],
   ['¿Dónde dejaron la '+a+'?', ['La '+a+' estaba en el '+z,'Finalmente la movieron al otro lado','Ahora está en el '+p],p],
   ['¿Dónde hallo el '+a+'?', ['El '+a+' está en el '+p,'El '+b+' está en el '+z],p],
   ['¿Qué día es el '+a+'?', ['Organizamos el '+a+' para el '+e,'Finalmente lo pasamos al '+d],d],
   ['¿Cuándo es la '+a+'?', ['La '+b+' cae el '+e,'La '+a+' será el '+d],d],
   ['¿En qué mes se celebra '+a+'?', [a+' se celebra en '+d,b+' se celebra en '+e],d],
   ['¿A qué hora empieza la '+a+'?', ['El '+b+' es a las '+cuenta,'La '+a+' a las '+hora],hora],
   ['¿Cuántas '+a+' hay?', ['Llegaron '+cuenta+' '+a,'Salieron '+hora+' '+b],cuenta],
   ['¿Quién '+v+' el '+a+'?', [nombre1+' '+v+' el '+a,nombre2+' '+v+' el '+b],nombre1],
   ['¿Quién se encarga de la '+a+'?', ['Para la '+a+' contraté a '+nombre1,'Para el '+b+' contraté a '+nombre2],nombre1],
   ['¿De qué color es el '+a+'?', ['El '+a+' era gris','Ahora es '+color,'El '+b+' es crema'],color],
   ['¿De qué color es el '+a+'?', ['El '+b+' es negro y el '+a+' es '+color],color],
   ['¿Quién '+v+' el '+a+'?', [nombre2+' '+v+' otro '+c,'El '+a+' llegó ayer'],null],
   ['¿Dónde está la '+a+'?', ['En el '+b+' busqué la '+a],null],
   ['¿Dónde está la '+a+'?', ['En la '+z+' alguien imaginó una '+a],null],
   ['¿De qué color es el '+a+'?', ['El '+a+' y el '+b+' están juntos','La '+c+' es '+color],null],
   ['¿Cuántas '+a+' hay?', ['Hay '+hora+' '+b+' junto a las '+a],null],
   ['¿Qué día es la '+a+'?', ['El '+d+' pregunté por la '+a],null],
   ['¿Dónde está la '+a+'?', ['En el '+p+' hablaron de la '+a],null],
   ['¿A qué hora llega el '+a+'?', ['Preguntaron por el '+a+' a las '+hora],null]
  ]
  const [pregunta,historia,esperado]=opciones[r(opciones.length)]
  if(r(3)===0)historia.unshift('En el '+nueva()+' trabajan muchos amigos')
  if(r(3)===0)historia.push('Acabé tarde en el '+nueva())
  const ficha=JSON.stringify([pregunta,historia])
  if(claves.has(ficha))continue
  claves.add(ficha);huella.update(ficha)
  const candidatos=proponer73(pregunta,historia.map((s,i)=>({s,i:i+1})))
  datos.push({candidatos,esperado})
 }
 return {n,huella:huella.digest('hex'),datos}
}
const {datos,...ajuste}=construir(12000)
const w={},g={}
ajuste.fragmentos=datos.reduce((a,t)=>a+t.candidatos.length,0)
for(let k=0;k<7;k++){
 for(const {candidatos,esperado} of datos)for(const {valor,rasgos} of candidatos){
  const s=rasgos.reduce((a,k)=>a+(w[k]??0),0)
  const d=Number(valor===esperado)-1/(1+Math.exp(-s))
  for(const k of rasgos){
   g[k]=(g[k]??0)+d*d
   w[k]=(w[k]??0)*.99999+.24*d/Math.sqrt(.01+g[k])
  }
 }
}
for(const k in w)w[k]=+w[k].toFixed(5)
const umbral=3,margen=3
const {datos:otros,...validacion}=construir(2400,true)
const resumen={positivos:0,negativos:0,aciertos:0,abstenciones:0,errores:0,rechazos:0,falsosPositivos:0}
for(const {candidatos,esperado} of otros){
 const [a,b]=mejor73(candidatos,w)
 const v=a&&a.puntos>=umbral&&(!b||a.puntos-b.puntos>=margen)?a.valor:null
 if(esperado===null){resumen.negativos++;if(v===null)resumen.rechazos++;else resumen.falsosPositivos++}
 else{resumen.positivos++;if(v===esperado)resumen.aciertos++;else if(v===null)resumen.abstenciones++;else resumen.errores++}
}
writeFileSync(process.argv[2],JSON.stringify({umbral,margen,w},null,1)+'\n')
console.log(JSON.stringify({ajuste,validacion,resumen},null,1))
