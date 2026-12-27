// Diagnóstico posterior al entrenamiento. El oráculo es la habilidad de
// origen. No se prueba la veracidad de esa habilidad sobre el mundo real.
import {mkdtempSync,rmSync,readFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {cards,run} from '../codigo37/app/genesis13.mjs'
import {raiz} from './restaurar.mjs'
import {azar73} from './universos.mjs'
import assert from 'node:assert/strict'
const filas=readFileSync(join(raiz,'Pruebas73/auditoria/habilidades.jsonl'),'utf8').trim().split('\n').map(JSON.parse)
const referencia=JSON.parse(readFileSync(join(raiz,'codigo37/pruebas/referencia.json')))
const archivo=join(raiz,'codigo37/app/reverse.mjs')
const serial=JSON.stringify,registros=[],ids=new Set()
function eligible(x){return Array.isArray(x)&&x.length>=1&&x.length<=4&&x.every(u=>Number.isSafeInteger(u)&&Math.abs(u)<=1e6)}
for(const [i,{id,registro}] of filas.entries()){
 const x=cards[registro].example
 if(!eligible(x))continue
 let ejemplo
 try{ejemplo=run(id,x)}catch{continue}
 if(ejemplo.status!=='answer'||!Number.isSafeInteger(ejemplo.value))continue
 const r=azar73(355009+i)
 const usados=new Set([serial(x),...referencia[registro].map(([a])=>serial(a))])
 const tarea={id,registro,nombre:'p'+i,ajuste:[],control:[],intentos:0}
 for(let j=0;j<512&&tarea.control.length<5;j++){
  tarea.intentos++
  const entrada=x.map(()=>r(31)-15)
  if(usados.has(serial(entrada)))continue
  usados.add(serial(entrada))
  let a
  try{a=run(id,entrada)}catch{continue}
  if(a.status!=='answer'||!Number.isSafeInteger(a.value)||Math.abs(a.value)>1e12)continue
  const campo=tarea.ajuste.length<6?'ajuste':'control'
  tarea[campo].push([...entrada,a.value])
 }
 ids.add(registro)
 registros.push(tarea)
}
let procesos=0
function chat(home,turnos){
 procesos++
 const s=execFileSync(process.execPath,[archivo,'--chat'],{cwd:home,encoding:'utf8',input:[...turnos,'/salir',''].join('\n'),
  maxBuffer:8000000,timeout:240000,env:{HOME:home,XDG_DATA_HOME:join(home,'xdg'),PATH:process.env.PATH,REVERSE_DISTRO:'local',OPENCODE_DB:'',LANG:'C.UTF-8'}})
 assert.match(s,/Cerré FRANKY/)
 return s.split('¿Qué me cuentas?').at(-1).split('Cerré FRANKY')[0].trim().split('\n')
}
const disponibles=registros.filter(t=>t.control.length===5)
const consulta=(t,x)=>'/deduce73 '+t.nombre+' '+serial(x.slice(0,-1))
for(let i=0;i<disponibles.length;i+=20){
 const lote=disponibles.slice(i,i+20)
 const home=mkdtempSync(join(tmpdir(),'captura73-'))
 try{
  const ordenes=lote.flatMap(t=>['/captura73 '+t.nombre+' '+t.id,...t.ajuste.map(x=>'/usa '+t.id+' '+serial(x.slice(0,-1))),'/fin73'])
  chat(home,ordenes)
  const perfil=join(home,'REVERSE/memoria/aprendizaje.json')
  const datos=existsSync(perfil)?JSON.parse(readFileSync(perfil)).memoria73?.tareas??[]:[]
  const pruebas=lote.flatMap(t=>t.control.map(x=>consulta(t,x)))
  const r=chat(home,pruebas)
  assert.equal(r.length,pruebas.length)
  const limpio=mkdtempSync(join(home,'limpio-'))
  const c=chat(limpio,pruebas)
  assert.equal(c.length,r.length)
  for(const [k,t] of lote.entries()){
   const aprendida=datos.find(d=>d.nombre===t.nombre)
   t.filasGuardadas=aprendida?.ajuste.length??0
   t.exacta=serial(aprendida?.ajuste)===serial(t.ajuste)
   t.controlLimpio=c.slice(k*5,k*5+5).every(s=>s.includes('No hay una tarea'))
   t.salidas=r.slice(k*5,k*5+5).map(s=>{
    if(!s.startsWith('{'))return {estado:s,valor:null}
    const {estado,valor,confianza,evidencia}=JSON.parse(s)
    return {estado,valor,confianza,alternativas:evidencia?.alternativas}
   })
   t.aciertos=t.control.filter((x,j)=>x.at(-1)===t.salidas[j].valor).length
   t.errores=t.salidas.filter((v,j)=>v.valor!==null&&v.valor!==t.control[j].at(-1)).length
   t.variada=new Set(t.control.map(x=>x.at(-1))).size>1
   t.completa=t.controlLimpio&&t.exacta&&t.aciertos===5
  }
 }finally{rmSync(home,{recursive:true,force:true})}
}
const cuenta=f=>disponibles.filter(f).length
const total=k=>disponibles.reduce((s,r)=>s+r[k],0)
const resumen={ids:filas.length,ejemploCompatible:registros.length,registros:ids.size,datosSuficientes:disponibles.length,procesos,
 capturaExacta:cuenta(t=>t.exacta),controlLimpio:cuenta(t=>t.controlLimpio),completas:cuenta(t=>t.completa),
 completasVariadas:cuenta(t=>t.completa&&t.variada),registrosCompletosVariados:new Set(disponibles.filter(t=>t.completa&&t.variada).map(t=>t.registro)).size,
 consultas:5*disponibles.length,aciertos:total('aciertos'),errores:total('errores')}
console.log(serial({resumen,registros},null,1))
