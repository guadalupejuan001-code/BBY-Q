// Los paneles históricos ya se examinaron durante el desarrollo.
import {restaurar73,raiz,correr,revisar} from '../restaurar.mjs'
import {join} from 'node:path'
import {cpSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const [destino,...seleccion]=process.argv.slice(2)
if(!destino)throw Error('Falta el directorio de salida.')
const paneles=['chat','dialogo','revision','sintesis']
const c=restaurar73('profundo')
try{
 mkdirSync(destino,{recursive:true})
 for(const nombre of seleccion.length?seleccion:paneles){
  if(!paneles.includes(nombre))throw Error('Panel desconocido.')
  const origen=join(raiz,'Pruebas73/examen',nombre)
  const t=join(c.actual,'Pruebas73/examen',nombre)
  revisar(origen,'SELLO.sha256');revisar(origen,'RESULTADOS.sha256')
  cpSync(origen,t,{recursive:true})
  const fichero=nombre==='sintesis'?'programas73.mjs':'reverse.mjs'
  correr(t,process.execPath,'ejecutar.mjs','A',join(c.original,'codigo37/app',fichero))
  correr(t,process.execPath,'ejecutar.mjs','B')
  correr(t,process.execPath,'comparar.mjs')
  revisar(t,'SELLO.sha256')
  writeFileSync(join(destino,nombre+'.json'),readFileSync(join(t,'comparacion.json')))
  console.log(nombre)
 }
 c.verificar()
}finally{c.limpiar()}
