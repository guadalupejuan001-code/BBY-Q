// node entrenar.mjs BASE DESTINO · ambos directorios son explícitos.
// El modelo queda fijado antes de abrir las etiquetas de validación.
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {rasgosConfianza73} from '../../../codigo37/app/rasgosConfianzaDialogo73.mjs'
import {paneles} from './paneles.mjs'
import {variaciones} from './variaciones.mjs'
import {observador,sha} from './observar.mjs'
import {seleccionar} from './ajuste.mjs'
import {comparar} from './medir.mjs'

export const entrenamiento=()=>[...paneles(),...variaciones()]
export const familias=xs=>new Set(xs.map(x=>x.familia)).size
export function comprobarUnicos(xs){
 for(const clave of ['id','turnos'])assert.equal(new Set(xs.map(x=>JSON.stringify(x[clave]))).size,xs.length,clave)
}
export function registrar(ruta,datos){
 const contenido=ruta.endsWith('.jsonl')?datos.map(x=>JSON.stringify(x)).join('\n'):JSON.stringify(datos,null,2)
 writeFileSync(ruta,contenido+'\n')
}
export async function capturar(observar,casos){
 const filas=[]
 for(const c of casos){
  const {r,filas:contexto,pregunta,motivo,ok,texto}=await observar(c)
  const {panel,id,familia}=c
  const entrada=sha(JSON.stringify(c.turnos))
  const fila={panel,id,familia,entrada,ok,motivo,valor:r?.valor??null,texto:texto??null}
  if(!motivo){
   fila.x=rasgosConfianza73(pregunta,contexto,r)
   fila.original=r.confianza
   assert(Object.values(fila.x).every(Number.isFinite))
  }
  filas.push(fila)
 }
 return filas
}

export function informe(filas){
 const porPanel=Object.entries(Object.groupBy(filas,c=>c.panel))
 return {familias:familias(filas),
  sinCalibrar:Object.fromEntries(Object.entries(Object.groupBy(filas.filter(c=>c.motivo),c=>c.motivo)).map(([k,a])=>[k,a.length])),
  total:comparar(filas),paneles:Object.fromEntries(porPanel.map(([k,a])=>[k,comparar(a,false)]))}
}

if(import.meta.main){
 const [, ,base,destino]=process.argv
 assert(base&&destino,'Uso: node entrenar.mjs BASE DESTINO')
 const casos=entrenamiento()
 comprobarUnicos(casos)
 const filas=await capturar(await observador(base),casos)
 const ejemplos=filas.filter(c=>c.ok!==null)
 const {modelo,fuera,desarrollo}=seleccionar(ejemplos)
 const ajuste={modelo:'dialogo73-logistica-v1',base:'82c3b7351d60123c1aa4c2365175e9fd6c54963a',
  ejemplos:ejemplos.length,huella:sha(JSON.stringify(ejemplos.map(c=>[c.id,c.entrada,c.x,c.ok]))),...modelo}
 const cv=new Map(fuera.map(c=>[c.id,c.p]))
 for(const c of ejemplos)c.p=cv.get(c.id)
 const dir=resolve(destino)
 mkdirSync(dir,{recursive:true})
 registrar(join(dir,'confianzaDialogo73.json'),ajuste)
 registrar(join(dir,'desarrollo.jsonl'),filas)
 registrar(join(dir,'desarrollo.json'),{desarrollo,lambda:ajuste.lambda,...informe(filas)})
 console.log(ajuste.modelo,ajuste.huella,ajuste.ejemplos,'afirmaciones')
}
