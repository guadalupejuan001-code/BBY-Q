// El panel histórico ya fue publicado. Se usa una copia temporal y se
// conserva únicamente el resultado agregado. No participa en el ajuste.
import {cpSync,mkdirSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const raiz=new URL('../../../',import.meta.url)
const dir=mkdtempSync(join(tmpdir(),'panel-sintesis-'))
try{
 const cwd=join(dir,'Pruebas73/inedita/aprendiz')
 const app=join(dir,'codigo37/app')
 cpSync(new URL('Pruebas73/inedita/aprendiz/',raiz),cwd,{recursive:true})
 mkdirSync(join(app,'datos'),{recursive:true})
 for(const archivo of ['programas73.mjs','modeloSintesis73.mjs','gramaticaSintesis73.mjs','datos/sintesis73.json','motorDescubrimiento73.mjs','datos/descubrimiento73.json'])
  cpSync(new URL('codigo37/app/'+archivo,raiz),join(app,archivo))
 const hash=archivo=>createHash('sha256').update(readFileSync(join(cwd,archivo))).digest('hex')
 const sello=hash('SELLO.sha256'),referencia=hash('RESULTADOS.sha256')
 assert.equal(sello,'00e258496f25bfd0490c3230f6a96c0187bc013ba17c9310a6055f3aef255302')
 assert.equal(referencia,'4fd6e0b021b8cea177be08eb69117cc18cfc9bb8aadc1d4efe1ac8717490445a')
 const verificar=lista=>execFileSync('sha256sum',['-c',lista],{cwd})
 verificar('SELLO.sha256');verificar('RESULTADOS.sha256')
 function medir(modo){
  const env={...process.env,FRANKY_SIN_DESCUBRIMIENTO:'1',FRANKY_SIN_SINTESIS:modo==='sin'?'1':'0',FRANKY_SINTESIS_UNIFORME:modo==='uniforme'?'1':'0'}
  execFileSync(process.execPath,['ejecutar.mjs','B'],{cwd,env})
  execFileSync(process.execPath,['comparar.mjs'],{cwd,env})
  verificar('RESULTADOS.sha256')
  if(modo==='sin')assert.equal(hash('RESULTADOS.sha256'),referencia)
  return {huella:hash('RESULTADOS.sha256'),...JSON.parse(readFileSync(join(cwd,'resumen.json'))).total}
 }
 console.log(JSON.stringify({sello,referencia,sin:medir('sin'),uniforme:medir('uniforme'),entrenado:medir('entrenado')},null,1))
}finally{rmSync(dir,{force:true,recursive:true})}
