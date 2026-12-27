// Ablación de componentes sobre el tercer examen RETIRADO.
// Sólo se alteran copias temporales. No sirve para obtener una nota inédita.
import {cpSync,mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {strict as assert} from 'node:assert'
const src=fileURLToPath(new URL('../',import.meta.url))
const dir=mkdtempSync(join(tmpdir(),'genesis-aportes-'))
const json=(...p)=>JSON.parse(readFileSync(join(dir,...p)))
const ejecutar=(cwd,cmd,...args)=>execFileSync(cmd,args,{cwd,timeout:300000,stdio:['ignore','pipe','inherit']})
// Reconstruye siempre la versión del cuarto corte para las ablaciones.
const restaurada=execFileSync(process.execPath,[join(src,'Laboratorio72/repetir-corte.mjs'),'--cuarto','--original','--restaurar'],{encoding:'utf8'}).trim()
const leer=nombre=>readFileSync(join(restaurada,'codigo37/app',nombre),'utf8')
const instalar=(nombre,cambios)=>{
 let texto=leer(nombre)
 for(const [a,b] of cambios){
  assert.equal(texto.split(a).length,2,'Cambio no aplicable a '+nombre)
  texto=texto.replace(a,b)
 }
 writeFileSync(join(dir,'codigo37/app',nombre),texto)
}
const datos='Pruebas72/corte3'
const diferenciar=(a,b,clave)=>{
 assert.equal(a.length,b.length)
 const estado=f=>f.acierto?'bien':f.responde===false?'abstencion':'fallo'
 const cambios={}
 a.forEach((p,i)=>{
  const q=b[i],id=clave(p)
  assert.equal(id,clave(q))
  const k=estado(p)+'-'+estado(q)
  ;(cambios[k]??=[]).push(id)
 })
 return Object.fromEntries(Object.entries(cambios).map(([k,ids])=>[k,{n:ids.length,ids}]))
}
try{
 for(const k of ['codigo37','Laboratorio60',datos+'/chat',datos+'/transferencia']){
  cpSync(join(k==='codigo37'?restaurada:src,k),join(dir,k),{recursive:true})
 }
 ejecutar(dir,'sha256sum','--quiet','-c',join(src,'Pruebas72/corte4/sello72.sha256'))
 const chat=join(dir,datos,'chat'),num=join(dir,datos,'transferencia')
 for(const ruta of [chat,num])ejecutar(ruta,'sha256sum','--quiet','-c','SELLO.sha256')
 const informe={examen:'Tercero, de desarrollo',chat:{},numeros:{}}
 for(const relato of [false,true]){
  instalar('genesis72.mjs',relato?[]:[['const local=relato.turno(q)','const local=null']])
  const nombre=relato?'completo':'sinRelato'
  ejecutar(chat,process.execPath,'evaluar.mjs',nombre,'--solo72')
  const {total,corriente,inventada}=json(datos,'chat',nombre,'72-medicion.json')
  informe.chat[nombre]={total,corriente,inventada}
  if(relato)informe.cambioChat=diferenciar(...['resultados',nombre].map(n=>json(datos,'chat',n,'72-evaluacion.json')),p=>p.id)
 }
 const principal=()=>json(datos,'transferencia/predicciones.json').filter(f=>f.condicion==='correcta')
 const antes=principal()
 for(const curvas of [false,true])for(const alinear of [false,true]){
  const cambios=[]
  if(!curvas)cambios.push(['lista.push(...buscarCurvas72(d,verificar,mcd))','void 0'])
  if(!alinear)cambios.push(['const alineadas=alinear(origen,reglas,tabla.limpios,aceptadas)','const alineadas=[]'])
  instalar('induccion72.mjs',cambios)
  ejecutar(num,process.execPath,'evaluar.mjs')
  const {paneles}=json(datos,'transferencia/resultados.json')
  const k=(curvas?'curvas':'sinCurvas')+'+'+(alinear?'alineacion':'sinAlineacion')
  const caso=informe.numeros[k]={}
  for(const tipo of ['total','tipo=ordinaria','tipo=inventada']){
   const {exactas,consultas,abstenciones,completos,grupos}=paneles[tipo].brazos.correcta
   caso[tipo]={exactas,consultas,abstenciones,completos,grupos}
  }
  if(curvas&&alinear)informe.cambioNumerico=diferenciar(antes,principal(),p=>[p.id,p.x,p.y].join('/'))
 }
 console.log(JSON.stringify(informe,null,2))
}finally{
 rmSync(restaurada,{recursive:true,force:true})
 rmSync(dir,{recursive:true,force:true})
}
