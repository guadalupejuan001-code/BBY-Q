// El entrenamiento aislado elimina los parámetros de cada módulo antes
// de recrearlo. No copia los diálogos ni los oráculos de los exámenes.
import {mkdtempSync,mkdirSync,cpSync,rmSync,readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createHash} from 'node:crypto'
import {raiz} from '../restaurar.mjs'
import assert from 'node:assert/strict'
const base=mkdtempSync(join(tmpdir(),'pesos73-'))
const entradas=[
 ['sintesis','sintesis'],['dialogo','dialogoEntrenado'],['selector','selector'],
 ['contratos','contratos'],['curso','cursoEntrenado'],['enunciados','enunciados'],
 ['extraccion','extraccion'],['dimensiones','dimensiones'],['politica','decisiones'],['series','rasgosSeries']]
const resultado={}
const huella=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
try{
 for(const sub of ['codigo37','Laboratorio73/entrenamiento','Pruebas73/auditoria/habilidades.jsonl']){
  cpSync(join(raiz,sub),join(base,sub),{recursive:true})
 }
 for(const [d,f] of entradas){
  const destino=join(base,'Pruebas73/entrenamiento',d)
  mkdirSync(destino,{recursive:true})
  const ruta='codigo37/app/datos/'+f+'73.json',modelo=join(base,ruta)
  const programa='Laboratorio73/entrenamiento/'+d+'/entrenar.mjs'
  rmSync(modelo)
  execFileSync(process.execPath,[programa,...['dialogo','selector','enunciados'].includes(d)?[]:[modelo]],{
    cwd:base,env:{HOME:base,PATH:process.env.PATH,LANG:'C.UTF-8',TMPDIR:base,NODE_NO_WARNINGS:'1'},
    timeout:900000,maxBuffer:12800000,stdio:['ignore','pipe','inherit']})
  assert(existsSync(modelo),d)
  assert.equal(huella(modelo),huella(join(raiz,ruta)),d)
  resultado[d]={archivo:ruta,sha256:huella(modelo)}
  console.error('Reproducido · '+d)
 }
 console.log(JSON.stringify(resultado,null,1))
}finally{rmSync(base,{recursive:true,force:true})}
