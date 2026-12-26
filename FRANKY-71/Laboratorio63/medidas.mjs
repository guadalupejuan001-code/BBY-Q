// Ejecutar desde la carpeta del proyecto con «node Laboratorio63/medidas.mjs 63».
// La comparación con 62 usa el árbol hermano. Sin CLI, perfil previo ni red.
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
const version=process.argv[2]||'63'
assert.ok(['62','63'].includes(version))
const app=version==='62'?'../../FRANKY-62/codigo37/app/':'../codigo37/app/'
const {crearTrabajo61}=await import(app+'trabajo61.mjs')
const {crearMedidas59}=await import(app+'medidas59.mjs')
const semilla=Number(process.argv[3]||63047)
assert.ok(Number.isSafeInteger(semilla)&&semilla>0&&semilla<2147483647)
let estado=semilla
function azar(n){estado=(estado*48271)%2147483647;return estado%n}
const elegir=a=>a[azar(a.length)]
// Patrón independiente. Magnitudes en SI, escalas y nombres no se importan de Franky.
const medidas={
 m:['masa','kg',1,'g',.001],V:['volumen','m³',1,'mL',1e-6],r:['densidad','kg/m³',1,'g/cm³',1000],
 d:['distancia','m',1,'km',1000],t:['tiempo','s',1,'min',60],v:['rapidez','m/s',1,'km/h',1/3.6],
 F:['fuerza','N',1,'kN',1000],a:['aceleración','m/s²',1,'cm/s²',.01],A:['área','m²',1,'cm²',.0001],
 p:['presión','Pa',1,'kPa',1000],E:['energía','J',1,'kJ',1000],P:['potencia','W',1,'kW',1000],
 U:['voltaje','V',1,'mV',.001],I:['corriente','A',1,'mA',.001],R:['resistencia','Ω',1,'kΩ',1000],
 f:['frecuencia','Hz',1,'kHz',1000],l:['longitud de onda','m',1,'cm',.01],w:['rapidez de onda','m/s',1,'cm/s',.01]
}
const reglas=['rmV/','mrV*','Vmr/','vdt/','dvt*','tdv/','Fma*','mFa/','aFm/','pFA/','AFp/','FpA*','Emv²','PEt/','EPt*','UIR*','IUR/','RUI/','PUI*','wfl*','fwl/','lwf/']
const rotulo=k=>medidas[k][0]
const articulo=k=>'VtAU'.includes(k)?'el ':'la '
const unidad=(k,alt)=>({u:medidas[k][alt?3:1],escala:medidas[k][alt?4:2]})
const mostrar=(n,c)=>String(n).replace('.',c?',':'.')
const enTexto=(u,i)=>i===1?u.replace('²','^2').replace('³','^3'):i===2?u.replace('²','2').replace('³','3'):u
const cerca=(a,b)=>Math.abs(a-b)<=Math.abs(b)*1e-8
const fallos=[],grupos={},etapas={},series=new Set(),chat=[]
function lectura(resp,valor,unidad){
 const m=resp?.match(/(?:^|Me da |el resultado sería )(-?\d+(?:[.,]\d+)?(?:e[+-]?\d+)?) ([^\s.]+)/u)
 return m&&m[2]===unidad&&cerca(Number(m[1].replace(',','.')),valor)?'correctos':m?'incorrectos':'sinRespuesta'
}
let dialogos=0,turnos=0,aciertos=0,red=0
async function probar(grupo,hacer){
 const g=grupos[grupo]??={total:0,correctos:0}
 const errores=[],preguntas=[],oraculos=[]
 async function paso(tipo,q,r,valor,unidad){
  const e=etapas[tipo]??={total:0,correctos:0,incorrectos:0,sinRespuesta:0}
  e.total++
  preguntas.push(q)
  const resp=await r(q)
  oraculos.push({tipo,valor,unidad})
  const clase=lectura(resp,valor,unidad)
  e[clase]++
  if(clase!=='correctos'){
   errores.push({tipo,valor,unidad,respuesta:resp?.slice(0,250)??null})
  }
 }
 const inicio=await hacer(paso)
 const dialogo=[...inicio,...preguntas]
 series.add(JSON.stringify(dialogo).replace(/cuenta\d+\.txt/g,'cuenta.txt'))
 chat.push({grupo,dialogo,oraculos})
 turnos+=dialogo.length;dialogos++;g.total++
 if(errores.length)fallos.push({grupo,dialogo,errores})
 else{aciertos++;g.correctos++}
}
const raiz=mkdtempSync(join(tmpdir(),'medidas-franky-'))
try{
 for(const regla of reglas)for(let i=0;i<30;i++){
  const [k,b,c,op]=regla
  const datos=[b,c].map(x=>({x,n:3+azar(40)+azar(3)/4,...unidad(x,i%3===2&&azar(2))}))
  const salida=unidad(k,i%4===3)
  const objetivo=(k==='E'&&op==='²')?'energía cinética':rotulo(k)
  const texto=datos.map(({x,n,u})=>rotulo(x)+' '+mostrar(n,azar(2))+' '+enTexto(u,azar(3))+'.')
  if(azar(2))texto.reverse()
  const j=azar(2),d=datos[j],sujeto=articulo(d.x)+rotulo(d.x)
  function resultado(valor=d.n){
   const [x,y]=datos.map((z,h)=>z.escala*(j===h?valor:z.n))
   return (op==='/'?x/y:op==='*'?x*y:x*y*y/2)
  }
  const delta=1+azar(Math.floor(d.n)-1),p=elegir([10,15,20,25,50]),otra=unidad(k,salida.u===medidas[k][1])
  const [tipo,cambio,nuevo,u]=[
   ['factor','¿Y con el doble de '+rotulo(d.x)+'?',2*d.n,salida],
   ['sustitución','¿Y si '+sujeto+' fuera de '+delta+' '+d.u+'?',delta,salida],
   ['incremento','¿Y si '+sujeto+' aumenta en '+delta+' '+d.u+'?',d.n+delta,salida],
   ['decremento','¿Qué pasa si '+sujeto+' disminuye en '+delta+' '+d.u+'?',d.n-delta,salida],
   ['porcentaje','¿Y si '+sujeto+' aumenta un '+p+' %?',d.n*(1+p/100),salida],
   ['conversión','¿Y en '+otra.u+'?',d.n,otra]
  ][i%6]
  await probar(tipo,async paso=>{
   const mesa=crearTrabajo61({raiz,solicitar:async()=>{red++;throw Error('Red desactivada')}}),perfil={}
   const r=q=>mesa.turno(q,{perfil})
   const f='cuenta'+dialogos+'.txt'
   const inicio=['Crea '+f+' con "'+texto.join(' ')+'"','Lee '+f]
   assert.match(await r(inicio[0]),/comprobé/)
   assert.match(await r(inicio[1]),/bytes/)
   const q=elegir(['Halla ','Calcula ','Determina '])+articulo(k)+objetivo+' en '+enTexto(salida.u,azar(3))
   await paso('cálculo',q,r,resultado()/salida.escala,salida.u)
   await paso(tipo,cambio,r,resultado(nuevo)/u.escala,u.u)
   await paso('recuperación','¿Y en la original?',r,resultado()/salida.escala,salida.u)
   assert.deepEqual(perfil,{})
   return inicio
  })
 }
}finally{rmSync(raiz,{recursive:true,force:true})}
for(const [grande,menor,factor] of [['kilogramos','gramos',1000],['litros','mililitros',1000],['metros','centímetros',100],['kilómetros','metros',1000]])for(let i=0;i<48;i++){
 const signo=i%2?-1:1,grupo=signo===1?'suma':'resta'
 await probar(grupo,async paso=>{
  const a=3+azar(90),b=2+azar(factor-2)
  const inicio=['Tengo '+a+' '+grande+'.',(signo===1?elegir(['Agregué ','Añadí ']):elegir(['Gasté ','Usé ']))+b+' '+menor+'.']
  const {turno}=crearMedidas59()
  inicio.forEach(turno)
  const saldo=a*factor+b*signo
  await paso(grupo,'¿Cuántos '+menor+(signo===1?' tengo en total?':' me quedan?'),turno,saldo,menor)
  await paso('conversión de saldo','¿Y en '+grande+'?',turno,saldo/factor,grande)
  return inicio
 })
}
assert.equal(red,0)
assert.equal(series.size,dialogos)
const resumen={version,semilla,dialogos,turnos,aciertos,grupos,etapas}
console.log(JSON.stringify(resumen,null,2))
writeFileSync('Pruebas63/medidas-'+version+'-'+semilla+'.json',JSON.stringify({...resumen,fallos},null,2)+'\n')
// El canal real se puede cotejar aparte sin confundir el enrutamiento con
// los módulos anteriores. Se puntúan solo las preguntas numéricas.
if(process.argv.includes('--chat')){
 const {correr}=await import('../Laboratorio60/lotes.mjs')
 const ruta=version==='62'?'../FRANKY-62/codigo37/app/reverse.mjs':'codigo37/app/reverse.mjs'
 const chats=await correr(ruta,chat.map(c=>c.dialogo),{lote:60,paralelo:3})
 const etapas={},fallos=[]
 for(const [i,{grupo,dialogo,oraculos}] of chat.entries()){
  const errores=[]
  for(const [j,{tipo,valor,unidad}] of oraculos.entries()){
   const resp=chats[i][j+2]
   const clase=lectura(resp,valor,unidad)
   const e=etapas[tipo]??={total:0,correctos:0,incorrectos:0,sinRespuesta:0}
   e.total++;e[clase]++
   if(clase!=='correctos')errores.push({tipo,valor,unidad,respuesta:resp?.slice(0,220)??null})
  }
  if(errores.length)fallos.push({grupo,dialogo,errores})
 }
 const r={version,canal:'--chat',semilla,dialogos,turnos,aciertos:dialogos-fallos.length,etapas}
 console.log(JSON.stringify(r,null,2))
 writeFileSync('Pruebas63/medidas-chat-'+version+'-'+semilla+'.json',JSON.stringify({...r,fallos},null,2)+'\n')
}
