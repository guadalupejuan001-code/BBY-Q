// Las bifurcaciones comparten el comienzo. Cada lado tiene después cuatro
// mensajes libres. Sumar por sesión, no comparar como si fueran entradas iguales.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {candidata,sha} from './examen.mjs'
import {raiz} from '../restaurar.mjs'
import assert from 'node:assert/strict'
const dir=join(raiz,'Pruebas73/platicar/vivo')
const resumen={situaciones:0,porVersion:0,base:0,nueva:0,completasBase:0,completasNueva:0,preferencia:{base:0,nueva:0,empate:0},detalle:[]}
for(const id of ['uno','dos','tres']){
 const archivo=n=>readFileSync(join(dir,id,n),'utf8')
 const sesion=JSON.parse(archivo('sesion.json'))
 assert.equal(sesion.sello,sha(archivo('inicios.json')+archivo('criterio.md')))
 const juicio=JSON.parse(archivo('juicio.json'))
 const inicios=JSON.parse(archivo('inicios.json'))
 assert.equal(sesion.turnos.length,20)
 assert.equal(juicio.length,2)
 for(const i of [1,2]){
  const j=juicio.find(x=>x.id===i)
  assert(j&&['X','Y','='].includes(j.ganador)&&j.motivo.length>=10)
  const nueva=candidata('vivo'+id,i),anterior=nueva==='X'?'Y':'X'
  const ganador=j.ganador==='='?'empate':j.ganador===nueva?'nueva':'base'
  const d={id,i,nueva,ganador}
  for(const v of [anterior,nueva]){
   const t=sesion.turnos.filter(k=>k.situacion===i&&k.letra===v)
   assert.equal(t.length,5)
   assert.equal(t[0].q,inicios[i-1])
   assert.equal(j[v].length,5)
   assert(j[v].every(x=>[0,1].includes(x)))
   assert(t.every((x,k)=>x.j===k+1&&x.q&&x.r))
   const n=j[v].reduce((x,y)=>x+y)
   if(v===nueva){
    d.despues=n
    resumen.nueva+=n
    resumen.completasNueva+=Number(n===5)
   }else{
    d.antes=n
    resumen.base+=n
    resumen.completasBase+=Number(n===5)
   }
  }
  resumen.porVersion+=5
  resumen.situaciones++
  resumen.preferencia[ganador]++
  resumen.detalle.push(d)
 }
}
const f=join(dir,'resumen.json'),j=JSON.stringify(resumen,null,2)+'\n'
if(process.argv.includes('--verificar'))assert.equal(readFileSync(f,'utf8'),j)
else writeFileSync(f,j)
console.log(j)
