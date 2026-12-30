// El examen 6 es ahora una regresión. Conservar las respuestas A ya
// verificadas y cambiar sólo el programa B en la copia temporal.
import {restaurar73,raiz,correr,revisar} from '../restaurar.mjs'
import {cpSync,copyFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
const [salida]=process.argv.slice(2)
if(!salida)throw Error('Indica el directorio de resultados.')
mkdirSync(salida,{recursive:true})
const c=restaurar73('estructura')
try{
 for(const p of ['mundos','dialogo','redes']){
  const dir=join('Pruebas73/examen6',p)
  const t=join(c.actual,dir)
  cpSync(join(raiz,dir),t,{recursive:true})
  revisar(t,'SELLO.sha256')
  revisar(t,'RESULTADOS.sha256')
  correr(t,process.execPath,'ejecutar.mjs','B')
  correr(t,process.execPath,'comparar.mjs')
  revisar(t,'SELLO.sha256')
  copyFileSync(join(t,'comparacion.json'),join(salida,p+'.json'))
  const salidaB=p==='redes'?'B.jsonl':'B.json'
  copyFileSync(join(t,salidaB),join(salida,p+'-'+salidaB))
  console.log(p)
 }
 c.verificar()
}finally{c.limpiar()}
