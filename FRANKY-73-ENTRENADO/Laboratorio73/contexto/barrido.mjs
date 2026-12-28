// Comprobaciones de propiedades del diálogo. Cada muestra se reconstruye
// desde su índice. Compartir la gramática impide considerarlas inéditas.
import {restaurar73} from '../restaurar.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
const [dir,fase='desarrollo',cantidad='30']=process.argv.slice(2)
const cupo=Number(cantidad),val=fase==='validacion'
if(!dir||!['desarrollo','validacion'].includes(fase)||!Number.isInteger(cupo)||cupo<1||cupo>1000)throw Error('Indica directorio, desarrollo/validacion y cuota de 1 a 1000')
const firma=()=>createHash('sha256')
const semilla=val?752187:158861
const campos=(val?'nexo valor escudo molde engarce timbal matiz código ciclo rastro': 'rasgo anillo tramo timbre margen sello vínculo letrero timón pulso').split(' ')
const dias='domingo lunes martes miércoles jueves viernes sábado'.split(' ')
const colores='roja verde azul amarilla blanca negra violeta'.split(' ')
const objetos=(val?'capa manga falda visera bota tela sandalia banda túnica':'blusa cortina caja copa piedra lámpara mesa chaqueta cesta').split(' ')
const citas=(val?'congreso debate baile desfile almuerzo ensayo concierto':'taller curso partido encuentro viaje festival paseo').split(' ')
const nombres=(val?'Vera Berta José Lía Simón Natalia Alberto Mónica Juan Pilar': 'Rosa Eva Gloria Alba Lara Pedro Luis Ana Lucas Paula').split(' ')
const variantes=['atributo','interferencia','elipsis','retiro','aclaracion','falsaAclaracion','conflicto','reemplazo','incidental','cambioDeEje','parcial','transferencia','coloquial','preguntaIndirecta','datoSupuesto','dosSaltos']
function crear(i){
 let n=(semilla+Math.imul(i,0x9e3779b9))>>>0
 const azar=k=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n*2**-32*k)}
 const varios=xs=>Array.from({length:3},()=>xs.splice(azar(xs.length),1)[0])
 const tomar=xs=>xs[azar(xs.length)]
 const [a,b,c]=varios(nombres.slice()),[d,e]=varios(dias.slice()),[u,v]=varios(colores.slice())
 const o=tomar(objetos),z=tomar(citas),[p,h]=varios(campos.slice())
 const valor=()=>Array.from({length:3},()=>tomar('plkdmrtvz')+tomar('aeiou')).join('')
 const x=valor(),y=valor()
 const declaracion='El '+p+' de '+a+' es '+x+'.',otra='El '+p+' de '+b+' es '+y+'.'
 const q='¿Qué '+p+' tiene '+a+'?',f='¿De qué color es la '+o+'?',j='¿Qué día es el '+z+'?'
 const t='El '+z+' era el '+d+'.',cambio='Cambiaron el día del '+z+'.'
 const pinta='La '+o+' es '+u+'.'
 const base=azar(2)?[declaracion,otra]:[otra,declaracion]
 const casos=[
  [[...base,q],x],
  [[declaracion,'El '+h+' de '+a+' es '+y+'.',otra,'¿Cuál es el '+p+' de '+a+'?'],x],
  [[...base,q,'¿Y el de '+b+'?'],y],
  [[t,cambio,j],null],
  [[t,cambio,j,'El '+e+'.',j],e],
  [[t,cambio,j,'Quizá el '+e+'.',j],null],
  [[declaracion,'El '+p+' de '+a+' es '+y+'.',q],null,'contradiccion'],
  [[declaracion,'Ahora el '+p+' de '+a+' es '+y+'.',q],y],
  [[pinta,'A '+a+' le gusta el color '+v+'.',f],u],
  [[t,'Han cambiado la hora, falta confirmar.',j],d],
  [[a+' llegó antes que '+b+'.',a+' llegó antes que '+c+'.','¿Quién llegó antes, '+b+' o '+c+'?'],null],
  [[a+' tiene la '+o+'.','Se la da a '+b+'.',b+' se la entrega a '+c+'.','¿Quién tiene la '+o+'?'],c],
  [[pinta,'Oye, ¿me puedes decir de qué color es la '+o+', porfa?'],u],
  [[declaracion,otra,'Necesito saber qué '+p+' tiene '+a],x],
  [['Tal vez el '+p+' de '+a+' es '+x+'.',q],null],
  [['Si '+a+' canta, '+b+' baila.','Si '+b+' baila, '+c+' toca el '+x+'.',a+' canta.','¿Qué toca '+c+'?'],x]
 ]
 const jx=i%casos.length
 const [turnos,esperado,estado]=casos[jx]
 return {i,tipo:variantes[jx],turnos,esperado,estado}
}
const normal=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
async function medir(g,r){
 g.borrar()
 let salida
 for(const t of r.turnos)salida=await g.turno(t)
 const d=g.detalle(),valor=d?.valor??null
 const abstencion=valor===null&&['desconocido','ambiguo','contradiccion'].includes(d?.estado)
 const bien=r.esperado===null?abstencion&&(!r.estado||d.estado===r.estado):valor!==null&&normal(r.esperado)===normal(valor)
 return {bien,valor,salida,estado:d?.estado??null,confianza:d?.confianza??null,pregunta:abstencion&&salida?.includes('¿')||false}
}
function inicio(){return {n:0,bien:0,fallaAlta:0,sinDictamen:0,solicita:0}}
function sumar(t,r){
 t.n++
 if(r.bien)t.bien++
 if(!r.bien&&r.valor!==null&&r.confianza>=.8)t.fallaAlta++
 if(r.estado===null)t.sinDictamen++
 if(r.pregunta)t.solicita++
}
const copias=restaurar73('hilo')
try{
 const motores=await Promise.all([copias.original,copias.actual].map(async dir=>(await import(join(dir,'codigo37/app/genesis72.mjs'))).crearGenesis72({},()=>{})))
 const salida={semilla,fase,cupo,duplicados:0,total:{A:inicio(),B:inicio(),sinFoco:inicio()},familias:{}}
 const usados=new Set(),huella=firma(),fallos=[],muestras=[]
 for(let i=0;usados.size<variantes.length*cupo;i++){
  if(i>cupo*variantes.length*50)throw Error('Cuota incompatible con vocabulario.')
  const r=crear(i),id=JSON.stringify(r.turnos)
  const g=salida.familias[r.tipo]??={A:inicio(),B:inicio(),sinFoco:inicio(),ganancias:0,perdidas:0}
  if(g.A.n>=cupo)continue
  if(usados.has(id)){salida.duplicados++;continue}
  usados.add(id)
  const A=await medir(motores[0],r),B=await medir(motores[1],r)
  let sinFoco
  process.env.FRANKY_SIN_FOCO='1'
  try{sinFoco=await medir(motores[1],r)}finally{delete process.env.FRANKY_SIN_FOCO}
  for(const [k,x] of Object.entries({A,B,sinFoco})){
   sumar(g[k],x);sumar(salida.total[k],x)
  }
  if(!A.bien&&B.bien)g.ganancias++
  if(A.bien&&!B.bien)g.perdidas++
  huella.update(JSON.stringify([r,A,B,sinFoco])+'\n')
  if(!B.bien)fallos.push({i,tipo:r.tipo})
  if(g.B.n<=2||!B.bien&&muestras.filter(x=>x.tipo===r.tipo&&!x.B.bien).length<3)muestras.push({...r,A,B,sinFoco})
 }
 salida.huella=huella.digest('hex')
 mkdirSync(dir,{recursive:true})
 for(const [k,v] of Object.entries({resumen:salida,fallos,muestras}))writeFileSync(join(dir,k+'.json'),JSON.stringify(v,null,2)+'\n')
 console.log(salida.total)
 copias.verificar()
}finally{copias.limpiar()}
