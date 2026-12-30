import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {acierta} from './paneles.mjs'

export const sha=x=>createHash('sha256').update(x).digest('hex')
const sello='dbc18d45e4aa7bafa0fc94224825bcef74a39573b4d42f11267bf0fe6a203b03'
export async function observador(base){
 assert(base,'Se necesita la raíz de la versión de partida')
 for(const k of Object.keys(process.env))assert(!/^FRANKY_SIN_/.test(k),'Desactiva '+k)
 const lista=readFileSync(new URL('../../../Pruebas73/contexto/sello.sha256',import.meta.url),'utf8')
 assert.equal(sha(lista),sello)
 for(const linea of lista.trim().split('\n')){
  const [hash,f]=linea.split('  ')
  if(f.startsWith('codigo37/app/'))assert.equal(sha(readFileSync(resolve(base,f))),hash,f)
 }
 const archivo=f=>pathToFileURL(resolve(base,'codigo37/app/'+f+'.mjs')).href
 // Exponer en memoria dos referencias de lectura, sin escribir en la
 // copia congelada ni pasar la pregunta dos veces por el lector.
 const cambios=new Map([
  [archivo('genesis72'),['detalle:()=>ultimo','contexto:conversacion.contexto,detalle:()=>ultimo']],
  [archivo('razonarConversacion73'),['return {borrar,turno}','return {borrar,turno,contexto:()=>({filas,pregunta:ultima})}']]
 ])
 const h=registerHooks({load(url,ctx,siguiente){
  const r=siguiente(url,ctx)
  if(!cambios.has(url))return r
  const [a,b]=cambios.get(url),s=r.source.toString()
  assert.equal(s.split(a).length,2,url)
  cambios.delete(url)
  return {...r,source:s.replace(a,b)}
 }})
 let crearGenesis72
 try{({crearGenesis72}=await import(archivo('genesis72')))}finally{h.deregister()}
 assert.equal(cambios.size,0)
 return async caso=>{
  const g=crearGenesis72({},()=>{throw Error('Se intentó persistir la conversación')})
  let texto
  for(const s of caso.turnos)texto=await g.turno(s)
  const r=g.detalle(),{filas,pregunta}=g.contexto()
  let motivo=null
  if(!pregunta)motivo='sin pregunta activa'
  else if(texto==null||!r)motivo='sin respuesta de Genesis'
  else if(!Number.isFinite(r.confianza))motivo='sin confianza numérica'
  else if(r.valor==null)motivo='abstención'
  if(!motivo)assert.equal(texto,r.texto)
  return {...caso,texto,pregunta,filas,r,motivo,ok:motivo?null:acierta(r.valor,caso)}
 }
}
