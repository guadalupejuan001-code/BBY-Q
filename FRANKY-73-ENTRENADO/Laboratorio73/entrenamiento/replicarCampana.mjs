import {restaurar73,raiz,correr} from '../restaurar.mjs'
import {copyFileSync,cpSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [variante,ruta]=process.argv.slice(2)
if(!['original','candidato','entrenado'].includes(variante)||!ruta)throw Error('Indica original, candidato o entrenado y un directorio de resultados.')
const c=restaurar73('entrenado')
const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
try{
 const carpeta=join(raiz,'Pruebas73/entrenamiento/campana',variante)
 const salida=resolve(ruta)
 const motor=variante==='original'?c.original:c.actual
 const lab=variante==='original'?'Laboratorio73':'Laboratorio73/entrenamiento'
 cpSync(join(raiz,'Laboratorio73'),join(motor,'Laboratorio73'),{recursive:true})
 if(variante==='candidato'){
  const f='codigo37/app/estrategias73.mjs'
  copyFileSync(join(c.original,f),join(motor,f))
  copyFileSync(join(raiz,'Pruebas73/entrenamiento/politica/decisionesIniciales.json'),join(motor,'codigo37/app/datos/decisiones73.json'))
 }
 mkdirSync(salida,{recursive:true})
 console.error('Generando diez millones de casos para '+variante+'. El directorio admite reanudación por bloques.')
 console.error(correr(motor,process.execPath,lab+'/campana.mjs',salida,'872391'))
 if(variante!=='original'){
  const repasar=(f,...args)=>{
   const s=correr(motor,process.execPath,lab+'/contrastar.mjs',salida,...args)
   writeFileSync(join(salida,f),s)
  }
  repasar('contraste.json')
  repasar('contraste2.json',join(salida,'contraste.json'))
 }
 for(const f of readdirSync(carpeta))assert.equal(digest(join(carpeta,f)),digest(join(salida,f)),f)
 console.log('Coinciden los archivos de '+variante+'.')
}finally{c.limpiar()}
