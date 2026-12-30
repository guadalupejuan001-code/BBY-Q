// Sólo se copian los instrumentos y los datos sellados, la guía y las
// revisiones humanas (que no se pueden regenerar con un programa).
import {mkdirSync,readFileSync,copyFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {restaurar73,raiz,correr,revisar} from '../restaurar.mjs'
const ronda=process.argv[2]??'7'
if(!['6','7'].includes(ronda))throw Error('Elige el examen 6 o el examen 7.')
const elegidos=process.argv.slice(3)
const paneles=['mundos','dialogo','redes']
const huella=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const carpeta='Pruebas73/examen'+ronda
const c=restaurar73(ronda==='6'?'estructura1':'estructura')
try{
 for(const nombre of elegidos.length?elegidos:paneles){
  if(!paneles.includes(nombre))throw Error('Panel desconocido.')
  const t=join(c.actual,carpeta,nombre),origen=join(raiz,carpeta,nombre)
  const sello='SELLO.sha256',resultado='RESULTADOS.sha256'
  revisar(origen,sello)
  revisar(origen,resultado)
  mkdirSync(t,{recursive:true})
  const entradas=readFileSync(join(origen,sello),'utf8').trimEnd().split('\n').map(s=>s.slice(66).replace(/^\.\//u,''))
  for(const f of new Set([...entradas,sello,resultado,'README.md','auditoria.json'])){
   if(!/^[A-Za-z_0-9áéíóúñ.-]+$/u.test(f)||f==='.'||f==='..')throw Error('Ruta no permitida.')
   if(existsSync(join(origen,f)))copyFileSync(join(origen,f),join(t,f))
  }
  revisar(t,sello)
  correr(t,process.execPath,'ejecutar.mjs','B')
  if(nombre!=='redes')correr(t,process.execPath,'ejecutar.mjs','A',join(c.original,'codigo37/app/reverse.mjs'))
  correr(t,process.execPath,'comparar.mjs')
  revisar(t,sello)
  revisar(t,resultado)
  console.log(nombre,huella(join(t,sello)),huella(join(t,resultado)))
  c.verificar()
 }
}finally{c.limpiar()}
