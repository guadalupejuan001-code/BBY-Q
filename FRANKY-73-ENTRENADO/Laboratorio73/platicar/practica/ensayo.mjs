// Desarrollo de la interfaz síncrona, sin invocar el resto de la aplicación.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {crearConversacion73} from '../../../codigo37/app/conversar73.mjs'
import {tipos,dialogo,sinAlias} from '../../charla/practica/pares.mjs'
const n=Number(process.argv[2]??1000)
if(!Number.isInteger(n)||n<1||n>1000)throw Error('Entre 1 y 1000 parejas por tipo')
const inicio=performance.now()
const huella=()=>{
 const h=createHash('sha256')
 for(const f of ['vivencia73.mjs','imaginarCharla73.mjs','compartir73.mjs','despedir73.mjs','datos/despedir73.json','continuidadVoz73.mjs','datos/continuidadVoz73.json','afectoDiscurso73.mjs','acompanar73.mjs','opinar73.mjs','conversar73.mjs','actosCharla73.mjs','pesosCharla73.json','hiloCharla73.mjs','hiloCharlaTipos73.mjs','hiloCharlaLengua73.mjs','sentidoCharla73.mjs','expresionCharla73.mjs','vozLibre73.mjs','maticesCharla73.mjs','enlazarTurnos73.mjs']){
  h.update(readFileSync(new URL('../../../codigo37/app/'+f,import.meta.url)))
 }
 return h.digest('hex')
}
const motor=huella()
const norm=s=>' '+s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z]+/gu,' ').trim()+' '
const pregunta=/[¿?]/u
const positivo=/\b(?:lograste|noticia|celebrarse|celebrar|gusto|alegr[ao]|alivio|felicidades|enhorabuena|feliz|alegria)\b/u
const negativo=/\b(?:pesado|duele|dificil|golpe|duro|desgasta|siento|agotador|triste|bajon|cuesta|pena|pesar|animo|tristeza)\b/u
function comprobar(p,r){
 if(p.control)return r===null?[]:['control atendido']
 if(r===null)return ['cedido']
 if(typeof r!=='string'||!r.trim())return ['respuesta vacía']
 const s=norm(r),fallos=[]
 if(p.incluye?.some(x=>!s.includes(norm(x))))fallos.push('falta dato')
 if(p.evita?.some(x=>s.includes(norm(x))))fallos.push('dato indebido')
 if(p.preguntar!==undefined&&p.preguntar!==pregunta.test(r))fallos.push(p.preguntar?'falta pregunta':'pregunta tras veto')
 if(p.animo){
  const lectura=norm(r.replace(/«[^»]*»/gu,' '))
  const a=positivo.test(lectura),b=negativo.test(lectura)
  if(a===b)fallos.push('tono sin clasificar')
  else if(a!==(p.animo==='positivo'))fallos.push('tono invertido')
 }
 return fallos
}
const unicos=new Set(),estructuras=new Set(),mensajes=new Set(),respuestas=new Set()
const salida={motor,node:process.version,n,tipos:{}}
const ejemplos=[]
for(const tipo of tipos){
 const palabras=new Set(),replicas=new Set(),vistas=new Set(),formas=new Set()
 const d=salida.tipos[tipo]={dialogos:0,turnos:0,textos:0,cedidos:0,controles:0,controlesCedidos:0,consultasTrasBorradoCedidas:0,completos:0,conFallo:0,soloDerivacion:0,sinDictamen:0,parejasCompletas:0,parejasAsimetricas:0,parejasConMismoTextoFinal:0,motivos:{}}
 function ejecutar(i,b){
  const perfil={asociaciones24:[],dialogo23:[],topics:{paused:false}},estado={}
  const antes=JSON.stringify(perfil)
  let escrituras=0
  const c=crearConversacion73(perfil,()=>escrituras++,{estado:()=>estado,ejemplos:()=>perfil.lengua67??[]})
  const guion=dialogo(tipo,i,b).map(x=>typeof x==='string'?{q:x}:x)
  const clave=JSON.stringify(guion.map(p=>p.q))
  if(unicos.has(clave))throw Error('Diálogo repetido '+clave)
  const forma=sinAlias(clave)
  unicos.add(clave);formas.add(forma);estructuras.add(forma);d.dialogos++
  const historia=[],motivos=new Set()
  for(const p of guion){
   let r,problemas
   try{r=c.turno(p.q,p.pausa??false);problemas=comprobar(p,r)}
   catch(e){r=String(e).slice(0,140);problemas=['excepción']}
   d.turnos++
   palabras.add(p.q);mensajes.add(p.q)
   if(p.control){
    d.controles++
    if(r===null)d.controlesCedidos++
   }else if(r===null){
    d.cedidos++
    if(p.trasCorte)d.consultasTrasBorradoCedidas++
   }else{
    d.textos++
    replicas.add(r);respuestas.add(r)
   }
   if(escrituras||JSON.stringify(perfil)!==antes)problemas.push('persistencia inesperada')
   historia.push({q:p.q,r,...(p.pausa?{pausa:true}:{})})
   for(const causa of problemas){
    motivos.add(causa)
    if(!vistas.has(causa)){
     vistas.add(causa)
     ejemplos.push({tipo,i,b,causa,criterio:p,prefijo:[...historia]})
    }
   }
  }
  for(const m of motivos)d.motivos[m]=(d.motivos[m]??0)+1
  let resultado='completos'
  if([...motivos].some(m=>m!=='cedido'&&m!=='tono sin clasificar'))resultado='conFallo'
  else if(motivos.has('tono sin clasificar'))resultado='sinDictamen'
  else if(motivos.has('cedido'))resultado='soloDerivacion'
  d[resultado]++
  return {resultado,final:historia.at(-1).r}
 }
 for(let i=0;i<n;i++){
  const a=ejecutar(i,0),b=ejecutar(i,1)
  if(a.resultado==='completos'&&b.resultado==='completos')d.parejasCompletas++
  if(a.resultado!==b.resultado)d.parejasAsimetricas++
  if(a.final&&a.final===b.final)d.parejasConMismoTextoFinal++
 }
 d.dialogosSinAlias=formas.size
 d.entradasDistintas=palabras.size
 d.respuestasDistintas=replicas.size
 console.log(tipo,d.dialogos,d.completos,d.conFallo,d.soloDerivacion,d.sinDictamen,Math.round((performance.now()-inicio)/1000)+'s')
}
salida.total={dialogos:unicos.size,dialogosSinAlias:estructuras.size,entradasDistintas:mensajes.size,respuestasDistintas:respuestas.size}
for(const k of Object.keys(salida.tipos.tono)){
 if(k==='motivos'||k in salida.total)continue
 salida.total[k]=Object.values(salida.tipos).reduce((s,v)=>s+v[k],0)
}
salida.cambioMotor=motor!==huella()
console.log(salida.total)
if(n===1000){
 for(const [archivo,datos] of Object.entries({desarrollo:salida,prefijos:ejemplos})){
  writeFileSync(new URL('../../../Pruebas73/platicar/practica/'+archivo+'.json',import.meta.url),JSON.stringify(datos,null,2)+'\n')
 }
}
