// Los paneles de la edición anterior ya están abiertos y son de desarrollo.
import {restaurar73,raiz,correr,revisar} from './restaurar.mjs'
import {cpSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
const c=restaurar73()
const grupos=['contexto','chat','revision','transferencia','replica']
const salida={}
try{
 for(const nombre of grupos){
  const t=join(c.actual,'Pruebas73/retirado',nombre)
  cpSync(join(raiz,'Pruebas73/desarrollo/panel72',nombre),t,{recursive:true})
  revisar(t,'SELLO.sha256')
  const numerico=['transferencia','replica'].includes(nombre)
  const archivo=numerico?'induccion72.mjs':'reverse.mjs'
  correr(t,process.execPath,'ejecutar.mjs','B')
  correr(t,process.execPath,'ejecutar.mjs','A',join(c.original,'codigo37/app',archivo))
  correr(t,process.execPath,'comparar.mjs')
  revisar(t,'SELLO.sha256')
  const leer=k=>JSON.parse(readFileSync(join(t,k+'.json')))
  salida[nombre]=nombre==='transferencia'?leer('resultados'):nombre==='replica'?leer('resultado'):
   nombre==='revision'?{notas:leer('notas'),A:leer('respuestas-A'),B:leer('respuestas-B')}:leer('comparacion')
  console.error('Repetido · '+nombre)
 }
 c.verificar()
 console.log(JSON.stringify(salida,null,1))
}finally{c.limpiar()}
