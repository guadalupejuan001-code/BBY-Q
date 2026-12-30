// Dos copias verificadas de FRANKY. Cada intercambio conserva el mismo
// interlocutor dentro del diálogo. El orden cambia entre diálogos.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {correr} from '../../Laboratorio60/lotes.mjs'
import {restaurar73,raiz} from '../restaurar.mjs'
import {pathToFileURL} from 'node:url'

const primero=process.argv.includes('--primera')
const segundo=process.argv.includes('--segunda')
assert(!primero||!segundo)
export const carpeta=join(raiz,'Pruebas73/charla',primero?'examen':segundo?'segunda/examen':'final')
export const leer=r=>readFileSync(r,'utf8')
export const sha=s=>createHash('sha256').update(s).digest('hex')
const sello=sha(leer(join(raiz,'Pruebas73/charla',primero?'primera':segundo?'segunda':'','sello.sha256')))
const clave=leer(process.env.CLAVE_CHARLA||join(carpeta,'clave.txt'))
assert.equal(sha(clave),leer(join(carpeta,'compromiso.txt')).trim())
export const candidata=(tema,id)=>parseInt(sha([clave,tema,id].join('/'))[0],16)%2?'X':'Y'
export function entrada(tema){
 assert.match(tema,/^[a-z]+$/)
 const dir=join(carpeta,tema)
 const guiones=leer(join(dir,'guiones.json')),criterio=leer(join(dir,'criterio.md'))
 const g=JSON.parse(guiones)
 assert(Array.isArray(g)&&g.length>0&&g.length<=32&&criterio.trim().length>60)
 for(const d of g){
  assert(Array.isArray(d)&&d.length>=2&&d.length<=12)
  for(const s of d)assert(typeof s==='string'&&s.trim()&&!s.trim().startsWith('/')&&!/[\r\n]/.test(s)&&s.length<600)
 }
 assert.equal(new Set(g.map(d=>JSON.stringify(d))).size,g.length)
 const manifiesto=[sello,sha(guiones),sha(criterio)].join('\n')+'\n'
 const archivo=join(dir,'preparado.sha256')
 if(!existsSync(archivo))writeFileSync(archivo,manifiesto,{flag:'wx'})
 assert.equal(leer(archivo),manifiesto)
 return {dir,g}
}
async function ejecutar(tema){
 const {dir,g}=entrada(tema)
 const cortes=restaurar73(primero?'charla1':segundo?'charla2':'charla')
 try{
  const aplicar=root=>correr(join(root,'codigo37/app/reverse.mjs'),g,{lote:32,paralelo:1})
  const a=await aplicar(cortes.original),b=await aplicar(cortes.actual)
  cortes.verificar()
  const pares=g.map((turnos,i)=>{
   const id=i+1,x=candidata(tema,id)==='X'
   return {id,turnos,X:x?b[i]:a[i],Y:x?a[i]:b[i]}
  })
  const ruta=join(dir,'pares.json'),contenido=JSON.stringify(pares,null,1)+'\n'
  if(existsSync(ruta))assert.equal(leer(ruta),contenido)
  else writeFileSync(ruta,contenido,{flag:'wx'})
  console.log(tema,g.length,g.flat().length,sha(contenido))
 }finally{cortes.limpiar()}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)await ejecutar(process.argv[2])
