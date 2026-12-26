import {pathToFileURL} from 'node:url'
// Campaña de DESARROLLO. Cada caso cuenta una sola vez, incluidas las
// pruebas con varias condiciones y los diálogos con muchos turnos.
// node Laboratorio72/fuzz.mjs directorio número semilla [familia [índice]]
import {createHash} from 'node:crypto'
import {readdirSync,writeFileSync,readFileSync,existsSync,mkdirSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {Worker,isMainThread,workerData} from 'node:worker_threads'
import {crearSemantica72} from '../codigo37/app/semantica72.mjs'
import {inducir72,transferir72,predecir72} from '../codigo37/app/induccion72.mjs'
import {plan72} from '../codigo37/app/planes72.mjs'
import {crearGenesis72,validarPerfil72} from '../codigo37/app/genesis72.mjs'
import {base72,vacio72} from '../codigo37/app/agenda72.mjs'
export const familias=['semantica','conversacion','logica','matematicas','metamorfica','memoria','transferencia','contradicciones','tiempo','causalidad','composicion','generalizacion','incertidumbre']
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const guardar=(path,x)=>{writeFileSync(path+'.tmp',JSON.stringify(x,null,1)+'\n');renameSync(path+'.tmp',path)}
const lista=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function generador(seed){
 let x=seed>>>0||101
 return n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n}
}
export async function caso(f,i,seed){
 const r=generador((Math.imul(i+1,2654435761)^Math.imul(f+1,23457689)^seed)>>>0)
 const el=a=>a[r(a.length)],ent=n=>r(2*n+1)-n
 const letras='bcdfgjklmnprstvz'
 const palabra=()=>lista(2+r(3),()=>el(letras)+el('aeiou')).join('')
 const nuevos=n=>{const s=new Set();while(s.size<n)s.add(palabra());return [...s]}
 const barajar=a=>{for(let j=a.length-1;j>0;j--){const k=r(j+1);[a[j],a[k]]=[a[k],a[j]]}return a}
 const sem=crearSemantica72()
 const salir=(entrada,esperado,real,nota='',confianza=0)=>({entrada,esperado,real,nota,confianza,ok:igual(esperado,real)})
 const clave=familias[f]
 if(clave==='semantica'){
  const [a,b,c,d,v,w,z]=nuevos(7),R=el(['equipa','habita','inspira','protege',palabra()])
  const inv=r(2),pares=inv?[[b,a],[d,c]]:[[a,b],[c,d]]
  const grafo=barajar([...pares.map(([s,o])=>[s,R,o]),[c,z,w],[v,R,a],[a,w,z],[b,v,c]])
  for(const x of grafo)sem.hecho(...x)
  const y=sem.analogia(a,b,c)
  // Un nombre generado puede coincidir con la etiqueta de una arista
  // distractora. Enumera también los pares inversos, sin asumir unicidad.
  const dirigidas=grafo.flatMap(([s,r,o])=>[[s,r,1,o],[o,r,-1,s]])
  const destinos=new Set()
  for(const [s,r,dir,o] of dirigidas)if(s===a&&o===b)
   for(const [u,v,t,w] of dirigidas)if(u===c&&v===r&&dir===t)destinos.add(w)
  const esperado=destinos.size===1?[...destinos][0]:'ambiguo'
  return salir([grafo,a,b,c],esperado,y.estado==='ambiguo'?y.estado:y.valor,'analogía '+inv,y.confianza)
 }
 if(clave==='conversacion'){
  const [a,obj,otro,...lugares]=nuevos(7)
  const n=1+r(4),dialogo=[]
  let actual
  for(const lugar of lugares.slice(0,n)){
   const v=el(['dejó','puso','colocó','guardó'])
   dialogo.push(el([a+' '+v+' el '+obj+' en la '+lugar+'.','El '+obj+' ahora está en la '+lugar+'.',a+' '+v+' el '+obj+' en el '+lugar+'.']))
   actual=lugar
   if(r(3)===0)dialogo.push('El '+otro+' está en la '+el(lugares.filter(x=>x!==actual))+'.')
  }
  const consulta=el(['¿Dónde está el '+obj+'?','¿Dónde está ahora el '+obj+'?','donde esta el '+obj+'?'])
  dialogo.push(consulta)
  let t
  for(const q of dialogo)t=sem.turno(q)
  const y=t===null?null:sem.detalle()
  return salir(dialogo,actual,y?.valor??null,'turnos '+dialogo.length,y?.confianza)
 }
 if(clave==='logica'||clave==='causalidad'){
  const n=5+r(13),nodos=nuevos(n),arcos=[]
  for(let j=1;j<n;j++)for(let k=0;k<j;k++)if(r(5)===0||k===j-1&&r(2))arcos.push([k,j])
  const R=clave==='logica'?el(['antes','parte','mayor','implica','es']):'causa'
  for(const [a,b] of barajar(arcos))sem.hecho(nodos[a],R,nodos[b])
  if(clave==='logica'){
   // Cierre de Warshall independiente de la búsqueda en anchura.
   const m=lista(n,()=>Array(n).fill(false))
   for(const [a,b] of arcos)m[a][b]=true
   for(let k=0;k<n;k++)for(let j=0;j<k;j++)if(m[j][k])for(let u=k+1;u<n;u++)m[j][u]||=m[k][u]
   const a=r(n),b=(a+1+r(n-1))%n
   const v=m[a][b]?true:m[b][a]&&!['implica','es'].includes(R)?false:null
   const y=sem.consulta(nodos[a],R,nodos[b])
   return salir([nodos,arcos,R,a,b],v,y.valor,R+' '+v,y.confianza)
  }
  const estados=lista(n,()=>el([true,false,null,null])),cerrado=!!r(2)
  const op={presentes:nodos.filter((_,j)=>estados[j]===true),ausentes:nodos.filter((_,j)=>estados[j]===false),cerrado}
  for(let j=0;j<n;j++){
   if(estados[j]!==null)continue
   const padres=arcos.filter(([_,b])=>b===j).map(([a])=>estados[a])
   if(padres.includes(true))estados[j]=true
   else if(cerrado&&padres.length&&padres.every(x=>x===false))estados[j]=false
  }
  // El generador original deja desconocida la activación de raíces sin
  // observación. Cerrar las causas no implica conocer todas las fuentes.
  const y=sem.predecir(nodos.at(-1),{...op,fuentesCompletas:false})
  return salir([nodos,arcos,op],estados.at(-1),y.valor,'cerrado '+cerrado,y.confianza)
 }
 if(clave==='tiempo'||clave==='contradicciones'){
  const [s,p,q,otro,...xs]=nuevos(9),R=el(['en','color','estado','titular'])
  const t=ent(5000),fechas=[t-11-r(100),t-1-r(10),t,t+1+r(10),t+11+r(100)]
  const perspectiva=el(['',p]),interferencia=perspectiva?'':p
  const eventos=fechas.map((tiempo,j)=>[s,R,xs[j],{tiempo,perspectiva}])
  eventos.push([s,R,otro,{tiempo:t,perspectiva:interferencia}],[q,R,otro,{tiempo:t,perspectiva}])
  barajar(eventos)
  const consulta=clave==='tiempo'?t+ent(35):t
  let v=xs[fechas.findLastIndex(a=>a<=consulta)]??null,nota='corte'
  if(clave==='contradicciones'){
   nota=el(['afirma y niega','valor rival','misma fuente','corrección','desacuerdo entre personas'])
   const rival=nota==='afirma y niega'||nota==='misma fuente'?xs[2]:otro
   eventos.push([s,R,rival,{tiempo:t,perspectiva:nota==='desacuerdo entre personas'?q:perspectiva,
    corregir:nota==='corrección',positivo:nota!=='afirma y niega'}])
   v=nota==='corrección'?otro:nota==='valor rival'||nota==='afirma y niega'?'contradiccion':xs[2]
  }
  for(const a of eventos)sem.hecho(...a)
  const y=sem.consulta(s,R,null,{tiempo:consulta,perspectiva})
  return salir([eventos,consulta,perspectiva],v,y.estado==='contradiccion'?y.estado:y.valor,nota,y.confianza)
 }
 if(clave==='memoria'){
  const [s,obj,v,w]=nuevos(4),rel=el(['en','color','estado','titular']),t=ent(20000)
  const h=[[s,rel,v,{tiempo:t}],[s,rel,w,{tiempo:t+1}],[s,rel,obj,{perspectiva:w}]]
  const p={},a=crearGenesis72(p,()=>{})
  for(const x of barajar(h))a.grafo.hecho(...x)
  await a.turno('/guardar72 ensayo')
  a.borrar()
  const restaurado=JSON.parse(JSON.stringify(p));validarPerfil72(restaurado)
  const b=crearGenesis72(restaurado,()=>{})
  await b.turno('/usar72 ensayo')
  const datos=[{tiempo:t},{},{perspectiva:w},{tiempo:t-1}]
  const y=datos.map(op=>b.grafo.consulta(s,rel,null,op).valor)
  return salir(h,[v,w,obj,null],y,rel)
 }
 if(clave==='composicion'){
  const a=ent(30),b=ent(30),z=ent(30),k=(r(6)+1)*el([-1,1]),c=ent(200)
  const xs=[-61,-32,-1,0,9,22,63],datos=xs.map(x=>[x,k*x+c])
  const p={genesis72:{...vacio72(),conceptos:[{...base72('regla'),datos}]}}
  const ini=lista(2+r(6),()=>ent(90)),vel=ini.map(()=>ent(7)),campo=r(ini.length)
  const pasos=barajar([{id:'I-07',usa:['a','b','z','z'],da:'total'},{id:'~regla',usa:['total'],da:'t'},
   {id:'trayectoria',usa:['ini','vel','t'],da:'fin',campo}])
  const plan={datos:{a,b,z,ini,vel},meta:'fin',pasos},y=plan72(p,sem,plan)
  return salir([datos,plan],ini[campo]+vel[campo]*(k*(a+b)+c),y.valor,ini.length+'D',y.confianza)
 }
 const k=(1+r(68))*el([1,-1]),b=ent(450),c=ent(60),a=(1+r(8))*el([1,-1])
 const n=6+r(6),base=ent(40),xs=lista(n,j=>base+j*3+r(3)),x=xs.at(-1)+1+r(27)
 const tipo=el(['recta','cuadrática','cúbica','absoluto','salto','periódica'])
 const corte=xs[Math.floor(n/2)],m=2+r(5)
 const f0=u=>tipo==='recta'?k*u+b:tipo==='cuadrática'?a*u*u+k*u+b:tipo==='cúbica'?a*u*u*u+c*u+b:
  tipo==='absoluto'?k*Math.abs(u-corte)+b:tipo==='salto'?k*u+b+(u>=corte?c||1:0):((u%m+m)%m)*k+b
 if(clave==='incertidumbre'){
  const modo=el(['contradicción','insuficiente','salto invisible','ambigüedad'])
  let d=xs.map(u=>[u,u*k+b]),destino=x
  if(modo==='contradicción')d.push([xs[0],xs[0]*k+b+1])
  if(modo==='insuficiente')d=d.slice(0,1+r(2))
  if(modo==='ambigüedad'){d=[-1,0,1].map(u=>[u,k*u*u+b]);destino=2+r(90)}
  if(modo==='salto invisible')destino+=800
  const y=predecir72(inducir72(d),destino)
  const condicion=!!y.pregunta&&(modo==='salto invisible'?y.confianza<.5:y.valor===null)
  return salir([d,destino],true,condicion,modo,y.confianza)
 }
 if(clave==='transferencia'){
  const f=u=>a*u*u+k*u+b,filas=xs.map(u=>[u,f(u)]),g=u=>f(u)*c+b
  const anclas=[base-13,base-3,base+1,base+6].map(u=>[u,g(u)])
  const y=predecir72(transferir72(inducir72(filas),anclas),x)
  return salir([filas,anclas,x],g(x),y.valor,'cambio de escala',y.confianza)
 }
 const filas=xs.map(u=>[u,f0(u)])
 if(clave==='metamorfica'){
  const otras=barajar(filas.concat([el(filas)]))
  const valor=d=>{const y=predecir72(inducir72(d),x);return [y.estado,y.valor,y.confianza]}
  return salir([filas,otras,x],valor(filas),valor(otras),tipo)
 }
 if(clave==='matematicas'){
  const impares=!!r(2),f=u=>k*u+b+(impares?0:a*u*u)
  const d=xs.map(u=>[u,f(u)]),j=1+r(n-2)
  d[j][1]+=el([-1,1])*(1+r(100))
  const modelo=inducir72(d),y=predecir72(modelo,x)
  return {medir:u=>u===xs[j]?d[j][1]:f(u),...salir([d,x],[f(x),[xs[j]]],[y.valor,modelo.anomalias],impares?'recta':'cuadrática',y.confianza)}
 }
 const y=predecir72(inducir72(filas),x)
 return {medir:f0,...salir([filas,x],f0(x),y.valor,tipo,y.confianza)}
}
async function ejecutar(dir,n,seed,f){
 const nombre=familias[f],archivo=join(dir,nombre+'.json')
 const archivos=readdirSync(new URL('../codigo37/app/',import.meta.url)).filter(x=>x.endsWith('72.mjs')).sort()
 const version=hash(['./fuzz.mjs',...archivos.map(x=>'../codigo37/app/'+x)].map(s=>readFileSync(new URL(s,import.meta.url),'utf8')))
 const previo=existsSync(archivo)?JSON.parse(readFileSync(archivo)):null
 if(previo&&(previo.seed!==seed||previo.objetivo!==n||version!==previo.version))throw Error('Usa otro directorio o la configuración original.')
 if(previo?.completado)return
 const vistos=new Set(),res={nombre,version,seed,objetivo:n,unicos:0,duplicados:0,bien:0,erroresAlta:0,excepciones:0,grupos:{},muestras:[],fallos:[]}
 const huella=createHash('sha256')
 for(let i=0;res.unicos<n;i++){
  if(i>n*3+10)throw Error('Diversidad insuficiente. Detuve la campaña.')
  let e
  try{e=await caso(f,i,seed)}
  catch(err){e={entrada:['excepcion',i],nota:'excepción',real:err.message,ok:false};res.excepciones++}
  const id=hash(e.entrada).slice(0,32)
  if(vistos.has(id)){res.duplicados++;continue}
  vistos.add(id);res.unicos++
  huella.update(id)
  const grupo=res.grupos[e.nota]??={n:0,bien:0,abstenciones:0}
  grupo.n++
  if(e.real===null||nombre==='matematicas'&&e.real[0]===null)grupo.abstenciones++
  if(e.ok){res.bien++;grupo.bien++}
  else{
   if(e.confianza>=.8)res.erroresAlta++
   if(res.muestras.length<8)res.muestras.push({i,...e})
   res.fallos.push(i)
  }
  if(res.unicos%20000===0)guardar(archivo,{...res,completado:false})
 }
 guardar(archivo,{...res,shaEntradas:huella.digest('hex'),completado:true})
 console.log(nombre,res.bien+'/'+res.unicos,res.duplicados+' repetidos excluidos',res.excepciones+' excepciones')
}
if(!isMainThread)await ejecutar(...workerData)
else if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [dir,total='10000',semilla='20031',solo,indice]=process.argv.slice(2)
 const n=Number(total),seed=Number(semilla)
 if(!dir||!Number.isSafeInteger(n)||n<13||!Number.isSafeInteger(seed))throw Error('Indica directorio, total y semilla.')
 if(indice!==undefined)console.log(JSON.stringify(await caso(familias.indexOf(solo),+indice,seed),null,2))
 else{
  mkdirSync(dir,{recursive:true})
  const trabajos=familias.map((k,f)=>[dir,Math.floor(n/13)+Number(f<n%13),seed,f]).filter(a=>!solo||familias[a[3]]===solo)
  const cola=[...trabajos]
  const ejecutarUno=async()=>{while(cola.length)await new Promise((resolve,reject)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:cola.shift()})
   w.on('error',reject).on('exit',c=>c?reject(Error('Interrumpido')):resolve())
  })}
  await Promise.all(lista(3,ejecutarUno))
  const datos=trabajos.map(([,n,seed,f])=>JSON.parse(readFileSync(join(dir,familias[f]+'.json'))))
  const suma=k=>datos.reduce((s,d)=>s+d[k],0)
  guardar(join(dir,'resumen.json'),{n:suma('unicos'),bien:suma('bien'),erroresAlta:suma('erroresAlta'),excepciones:suma('excepciones'),
    excluidos:suma('duplicados'),semilla:seed,familias:datos.map(({fallos,muestras,...resto})=>resto)})
 }
}
