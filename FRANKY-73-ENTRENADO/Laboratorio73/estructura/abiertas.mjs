// Los paneles históricos ya se examinaron durante el desarrollo.
import {restaurar73,raiz,correr,revisar} from '../restaurar.mjs'
import {join} from 'node:path'
import {cpSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const [destino,...seleccion]=process.argv.slice(2)
if(!destino)throw Error('Falta el directorio de salida.')
const paneles=['chat','dialogo','revision','libre','mundos','contexto','transferencia',...[4,5].flatMap(i=>['cadenas','duda','libre'].map(x=>x+i))]
const c=restaurar73('estructura')
try{
 mkdirSync(destino,{recursive:true})
 for(const nombre of seleccion.length?seleccion:paneles){
  if(!paneles.includes(nombre))throw Error('Panel desconocido.')
  const sub='Pruebas73/examen'+(['libre','mundos'].includes(nombre)?'2':['contexto','transferencia'].includes(nombre)?'3':'')
  const ruta=/[45]$/.test(nombre)?join(sub+nombre.at(-1),nombre.slice(0,-1)):join(sub,nombre)
  const origen=join(raiz,ruta)
  const t=join(c.actual,ruta)
  revisar(origen,'SELLO.sha256');revisar(origen,'RESULTADOS.sha256')
  cpSync(origen,t,{recursive:true})
  const fichero=nombre==='sintesis'?'programas73.mjs':'reverse.mjs'
  correr(t,process.execPath,'ejecutar.mjs','A',join(c.original,'codigo37/app',fichero))
  correr(t,process.execPath,'ejecutar.mjs','B')
  correr(t,process.execPath,'comparar.mjs')
  revisar(t,'SELLO.sha256')
  writeFileSync(join(destino,nombre+'.json'),readFileSync(join(t,'comparacion.json')))
  if(sub.endsWith("3"))writeFileSync(join(destino,nombre+"-respuestas.json"),readFileSync(join(t,nombre==="contexto"?"salidas-B.json":"B.json")))
  console.log(nombre)
 }
 c.verificar()
}finally{c.limpiar()}
