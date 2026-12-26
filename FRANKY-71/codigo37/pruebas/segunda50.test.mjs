import {test} from 'node:test'
import assert from 'node:assert/strict'
import {segunda50} from '../app/segunda50.mjs'
import {calcular39} from '../app/aritmetica39.mjs'
import {medir39} from '../app/magnitudes39.mjs'
import {consultar39} from '../app/catalogo39.mjs'

function comprobar(tipo,r){
 const anterior=structuredClone(r)
 assert.equal(r?.estado,'verificada',JSON.stringify(r))
 assert.match(segunda50(tipo,r),/\S/)
 assert.deepEqual(r,anterior)
}
function corromper(tipo,r,campo,valor){
 const falso=structuredClone(r)
 const [grupo,k]=campo.split('.')
 if(k)falso[grupo][k]=valor
 else falso[grupo]=valor
 assert.throws(()=>segunda50(tipo,falso),/no coincide/,campo)
}

test('50 · La comprobación adicional distingue la ausencia de cálculo de un éxito',()=>{
 assert.equal(segunda50('cuenta',calcular39('1/0')),null)
 assert.equal(segunda50('catalogo',consultar39('¿Qué hace r00001j?')),null)
 assert.equal(segunda50('medidas',medir39('Ahora tarda 10 s, ¿cuánto mejoró?')),null)
 assert.equal(segunda50('otra',calcular39('2 + 3')),null)
})

test('50 · Aritmética con cambios de signo, denominador, coma, extremos y cancelación',()=>{
 for(const q of ['-0 × 12','-0,25 + 1.75','3 / -7','0,000001 / 9999999999',
  '9999999999.999999 * 9999999999.999999','9999999999.999999 - 9999999999.999998',
  '-0,000001 % de 0.000001','¿Qué porcentaje representa 2 de 3?','1,2 - 3,456789',
  '0 / -1','00000012,00 + 0000000,42','+2 + -3']){
  const r=calcular39(q)
  comprobar('cuenta',r)
  corromper('cuenta',r,'datos.resultado',r.datos.resultado===0?1e-24:0)
  corromper('cuenta',r,'prueba','Valor exacto · 1 / 0. Comprobé la operación inversa.')
 }
 const r=calcular39('1/3')
 corromper('cuenta',r,'prueba',r.prueba.replace('1 / 3','1 / 4'))
 corromper('cuenta',r,'datos.a','2')
})

test('50 · Las medidas se contrastan por campo con las bases y unidades originales',()=>{
 for(const q of ['De 1 h a 1 min ¿cuánto ahorré en segundos?', 'De 3 a 4',
  'De 999999999,999999 s a 1000000000 s','De 20% a 60%', 'De 0 s a 1 s',
  'Antes tardaba 2 minutos y ahora 0 s','De 0 a 0','De 30 fps a 45 fps',
  'De 1 tareas/s a 60 tareas/min','De 1 tareas/min a 240 tareas/h',
  'De 1000000000 h a 0.000001 ms','De 0.000001 ms a 1000000000 h']){
  const r=medir39(q)
  comprobar('medidas',r)
  for(const [k,v] of Object.entries(r.calculo)){
   corromper('medidas',r,'calculo.'+k,k==='unidad'?'otra':v===null?0:v===0?1e-25:0)
  }
 }
})

test('50 · Fórmulas del catálogo, con los operadores y atributos presentes en el banco',()=>{
 for(const sufijo of ['00','01','03','04','05','06','07','08','09','0a','0c','0d','0f','0l','0m','0o','0p','0q','0x','1w','td']){
  const id='r0000'+sufijo
  for(const v of [[],[-512,512,-1,0,0,2,1,2]]){
   const r=consultar39('Aplica '+id+' a '+JSON.stringify(v))
   comprobar('catalogo',r)
   corromper('catalogo',r,'datos.resultado',r.datos.resultado+1)
  }
 }
})

test('50 · Entradas generadas con semilla fija y alteraciones mínimas de base',()=>{
 let semilla=50109
 const rand=n=>Math.floor((semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)/4294967296*n)
 const numero=()=>rand(999999999)+'.'+String(rand(1000000)).padStart(6,'0')
 const unidades=['ms','s','min','h']
 let cuentas=0,medidas=0
 for(let i=0;i<512;i++){
  const a=numero(),b=numero(),unidad=()=>unidades[rand(4)]
  const x=(rand(2)?'-':'')+a,y=(rand(2)?'-':'')+b
  const r=calcular39(i%6===0?'¿Qué porcentaje es '+x+' de '+y+'?':x+[' + ',' - ',' / ',' × ',' % de '][rand(5)]+y)
  if(r?.estado==='verificada'){
   comprobar('cuenta',r)
   corromper('cuenta',r,'datos.resultado',r.datos.resultado*(1+1e-8))
   cuentas++
  }
  const t=medir39('De '+a+' '+unidad()+' a '+b+' '+unidad())
  if(t?.estado==='verificada'){
   comprobar('medidas',t)
   corromper('medidas',t,'calculo.factor',t.calculo.factor*(1+1e-8))
   medidas++
  }
 }
 assert(cuentas>480&&medidas>480)
})
