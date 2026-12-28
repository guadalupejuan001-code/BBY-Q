// Caja negra. Sólo se copian los instrumentos y las entradas selladas.
// Los resultados deben reaparecer desde cero en una carpeta vacía.
import {mkdirSync,readFileSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {restaurar73,raiz,correr,revisar} from '../restaurar.mjs'
const paneles={libre:'reverse',mundos:'reverse',reglas:'programas73'}
const solicitados=process.argv.slice(2)
const huella=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
for(const nombre of solicitados.length?solicitados:Object.keys(paneles)){
 if(!Object.hasOwn(paneles,nombre))throw Error('Panel desconocido.')
 const c=restaurar73('profundo')
 try{
  const t=join(c.actual,'Pruebas73/examen2',nombre)
  const origen=join(raiz,'Pruebas73/examen2',nombre)
  const sello='SELLO.sha256',resultado='RESULTADOS.sha256'
  revisar(origen,sello)
  revisar(origen,resultado)
  mkdirSync(t,{recursive:true})
  const entradas=readFileSync(join(origen,sello),'utf8').trimEnd().split('\n').map(s=>s.slice(66).replace(/^\.\//u,''))
  for(const f of new Set([...entradas,sello,resultado,'README.md'])){
   if(!/^[A-Za-z_0-9áéíóúñ.-]+$/u.test(f)||f==='.'||f==='..')throw Error('Ruta no permitida.')
   copyFileSync(join(origen,f),join(t,f))
  }
  revisar(t,sello)
  correr(t,process.execPath,'ejecutar.mjs','B')
  if(paneles[nombre])correr(t,process.execPath,'ejecutar.mjs','A',join(c.original,'codigo37/app',paneles[nombre]+'.mjs'))
  correr(t,process.execPath,'comparar.mjs')
  revisar(t,sello)
  revisar(t,resultado)
  c.verificar()
  console.log([nombre,huella(join(t,sello)),huella(join(t,resultado))].join(' '))
 }finally{c.limpiar()}
}
