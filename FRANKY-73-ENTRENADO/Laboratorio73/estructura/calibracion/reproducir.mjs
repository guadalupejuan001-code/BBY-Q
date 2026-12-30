// Con una raíz de partida explícita basta un árbol de archivos.
// Sin argumento se emplea la restauración de la entrega completa.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {restaurar73,raiz} from '../../restaurar.mjs'

const copia=process.argv[2]?null:restaurar73('estructura')
const base=copia?.original??resolve(process.argv[2])
const dir=mkdtempSync(join(tmpdir(),'calibracion73-'))
try{
 for(const tarea of ['entrenar','validar']){
  const script=fileURLToPath(new URL(tarea+'.mjs',import.meta.url))
  execFileSync(process.execPath,[script,base,dir],{stdio:['ignore','ignore','inherit']})
 }
 for(const archivo of ['confianzaDialogo73.json','desarrollo.json','desarrollo.jsonl','validacion.json','validacion.jsonl']){
  const origen=archivo==='confianzaDialogo73.json'?'codigo37/app/datos':'Pruebas73/estructura/calibracion'
  assert(readFileSync(join(raiz,origen,archivo)).equals(readFileSync(join(dir,archivo))),archivo)
  console.log('Reproducción exacta ·',archivo)
 }
 copia?.verificar()
}finally{
 rmSync(dir,{recursive:true,force:true})
 copia?.limpiar()
}
