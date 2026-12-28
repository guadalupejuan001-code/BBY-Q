import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compararDatos61 as comparar} from '../codigo37/app/cotejo61.mjs'
import {mirar61} from '../codigo37/app/mirada61.mjs'
import {pagina61} from '../codigo37/app/red61.mjs'

const archivo=nombre=>readFileSync(new URL('escenas/'+nombre,import.meta.url))
const a='Masa 36 g. Volumen 9 mL.', b='Masa 45 g. Volumen 9 mL.'
const ficha=archivo('ficha.txt').toString()

function escenas(x,y){
 const datos=comparar(x,y,'¿Qué dato cambió?')
 assert.match(datos,/masa pasó de 36 g a 45 g\. Aumentó 9 g/)
 assert.match(datos,/volumen se mantuvo en 9 mL/)
 const densidad=comparar(x,y,'¿Qué pasó con la densidad?')
 assert.match(densidad,/densidad pasó de 4 g\/mL a 5 g\/mL\. Aumentó 1 g\/mL/)
 assert.match(densidad,/ρ = m\/V/)
 assert.match(comparar(x,y,'¿Qué volumen tenía la segunda muestra?'),/9 mL/)
 const leida=comparar(x,y,'¿Cuánto pesaba la primera muestra?')
 assert.match(leida,/masa leída es de 36 g/)
 assert.match(leida,/gravedad local/)
 assert.doesNotMatch(leida,/45 g/)
}
test('Comparar ambas páginas por el texto extraído',()=>{
 const leer=f=>pagina61(archivo(f+'.html'),'https://example.org/'+f+'.html').texto
 escenas(leer('panel'),leer('cambio'))
})
test('Comparar ambas capturas por el texto del OCR sin consultar el HTML',t=>{
 const [x,y]=['panel.png','cambio.png'].map(n=>mirar61(archivo(n)))
 if(!x.texto&&/instalado|disponible|faltan/.test(x.ocr)){t.skip(x.ocr);return}
 escenas(x.texto,y.texto)
})
test('Una sola lectura, dos muestras del archivo, ordinales e identificadores',()=>{
 escenas(ficha,null)
 assert.match(comparar(ficha,null,'¿Qué masa tenía la muestra B?'),/Muestra B.*45 g/)
 assert.match(comparar(ficha,null,'¿Qué masa tenía la muestra A?'),/Muestra A.*36 g/)
 assert.match(comparar(a,null,'¿Qué masa tenía?'),/36 g/)
 assert.match(comparar(a,null,'¿Qué masa tiene ahora?'),/36 g/)
 assert.match(comparar('Muestra A. '+a+' Muestra B. '+b,null,'¿Qué masa tenía la segunda muestra?'),/45 g/)
 assert.match(comparar('-2 m/s','1 m/s','¿Qué pasó con la velocidad?'),/velocidad pasó de -2 m\/s a 1 m\/s/)
 assert.match(comparar('Masa 28 kg',null,'¿Cuánto pesaba la primera muestra?'),/28 kg.*gravedad/)
 assert.match(comparar('Muestra 1. 50 g\nMuestra 2. 80 g',null,'¿Qué masa tenía la muestra 2?'),/80 g/)
})
test('Cambio de volumen, masas equivalentes, signos y conversiones',()=>{
 const c='Masa 0,036 kg. Volumen 18 cm³.'
 assert.match(comparar(a,c),/masa se mantuvo en 36 g.*volumen pasó de 9 mL a 18 mL.*Aumentó 9 mL/)
 assert.match(comparar(a,c,'¿Qué pasó con la densidad?'),/4 g\/mL a 2 g\/mL. Disminuyó 2 g\/mL/)
 assert.match(comparar('Masa 1 kg','Masa 500 g','¿Cuántos gramos bajó?'),/1000 g a 500 g. Disminuyó 500 g/)
 assert.match(comparar('Aceleración -2 m/s²','Aceleración 1 m/s²'),/-2 m\/s² a 1 m\/s². Aumentó 3 m\/s²/)
 assert.match(comparar(a,b,'¿Qué cambió en kg?'),/0.036 kg a 0.045 kg. Aumentó 0.009 kg/)
})
test('Mismo método con otras magnitudes derivadas',()=>{
 assert.match(comparar('90 km en 2 h','54 km en 1 h','¿Qué pasó con la rapidez?'),/45 km\/h a 54 km\/h.*v = d\/t/)
 assert.match(comparar('2 kg 3 m/s²','2 kg -1 m/s²','¿Qué pasó con la fuerza?'),/6 N a -2 N. Disminuyó 8 N/)
 assert.match(comparar('36 g 9 mL','0,045 kg 0,009 L','densidad'),/4 g\/mL a 5 g\/mL/)
 assert.match(comparar('1 kg 4 m/s','1 kg 8 m/s','energía cinética'),/8 J a 32 J/)
})
test('Nada de completar por analogía cuando faltan datos o hay contradicciones',()=>{
 for(const datos of [
  [a,null,'¿Qué cambió?'],[a,null,'¿El volumen se mantuvo constante?'],[a,null,'¿Qué masa tenía la segunda muestra?'],[a,'','masa'],
  [a,'Masa 45 g','¿Qué pasó con la densidad?'],[a,'Masa 45 g','¿Qué cambió?'],
  [ficha,null,'¿Qué masa tenía la muestra C?'],[ficha,ficha,'masa'],[ficha+'\nMuestra C. 99 kg',null],
  [a,b,'¿Qué cambió en la masa y el volumen?'],[a,b,'¿Qué color cambió?'],
  ['Masa 1 kg y 2 kg', b, 'masa'],['Muestra A. -36 g\nMuestra B. 45 g',null,'masa'],
  ['36 g 9 mL Densidad 6 g/mL',b,'densidad'],['1 g', '3 mL','densidad'],
  ['36 g','45 g','¿Qué pasaría con 12 g?']
 ])assert.throws(()=>comparar(...datos),undefined,JSON.stringify(datos))
})
