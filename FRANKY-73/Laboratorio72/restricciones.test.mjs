import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearRelato72} from '../codigo37/app/relato72.mjs'
import {crearGenesis72} from '../codigo37/app/genesis72.mjs'
const relato=(...afirmaciones)=>{
 const m=crearRelato72()
 for(const a of afirmaciones)m.turno(a)
 return q=>m.turno(q)
}
test('El orden parcial admite actores permutados. Sólo se concluyen posiciones forzosas',()=>{
 const grupo='En la fila están Malena, Rami, Isa y Bruno.'
 const p=relato(grupo,'Malena llegó antes que Rami.','Isa llegó después de Rami.','Bruno entró después de Isa.')
 assert.equal(p('¿Quién llegó tercero?').valor,'Isa')
 assert.equal(p('¿Quién llegó primero?').valor,'Malena')
 const q=relato(grupo,'Rami llegó antes que Malena.','Isa llegó después de Rami.')
 assert.equal(q('¿Quién llegó segundo?').estado,'ambiguo')
 const r=relato(grupo,'Malena llegó antes que Rami.','Rami llegó antes que Malena.')
 assert.equal(r('¿Quién llegó tercero?').estado,'contradiccion')
})
test('Dirección desde el observador y el extremo libre',()=>{
 const p=relato('De derecha a izquierda están sentados Maia, Pablo, Vivi y Elio.')
 assert.equal(p('¿Quién está a la izquierda de Pablo?').valor,'Vivi')
 assert.equal(p('¿Quién está a la derecha de Pablo?').valor,'Maia')
 assert.equal(p('¿Quién está junto a Pablo?').estado,'ambiguo')
 assert.equal(p('¿Quién está junto a Vega?'),null)
})
test('Una condición de la que no se informó sigue abierta',()=>{
 const premisa='Si nieva, Lucía irá en coche. Si no nieva, irá en tren.'
 const q='¿Cómo irá Lucía?'
 assert.equal(relato(premisa,'Nieva.')(q).valor,'coche')
 assert.equal(relato(premisa,'No nieva.')(q).valor,'tren')
 const r=relato(premisa)(q)
 assert.equal(r.estado,'ambiguo')
 assert.match(r.pregunta,/nieva/i)
 assert.equal(relato(premisa,'Nieva.')('¿Cómo irá Nilo?'),null)
})
test('La clasificación permite dos saltos y evita la recíproca y los conflictos',()=>{
 const clases=['Los zorios son unos yaris.','Todos los yaris son verdes.']
 const p=relato(...clases,'Ada es un zorio.')
 assert.equal(p('¿De qué color es Ada?').valor,'verde')
 assert.equal(p('¿De qué color es Lina?'),null)
 const q=relato(...clases,'Los yaris son azules.','Lina es un yaris.')
 assert.equal(q('¿De qué color es Lina?').estado,'ambiguo')
 assert.equal(relato('Los jades son verdes.','Lira es verde.')('¿Qué es Lira?'),null)
})
test('Una preferencia de un tercero y la posesión temporal no identifican al hablante ni al dueño',async()=>{
 const m=crearGenesis72({},()=>assert.fail('escritura inesperada'))
 await m.turno('Ella prefiere el arroz.')
 assert.doesNotMatch(String(await m.turno('¿Qué prefiero yo?')),/arroz/i)
 await m.turno('/nuevo')
 await m.turno('Pablo lleva un reloj prestado.')
 assert.doesNotMatch(String(await m.turno('¿De quién es el reloj?')),/^Pablo/i)
})
test('El léxico de atributos se conserva entre lecturas',()=>{
 const p=relato('Tengo un gorro coral y una falda verde.')
 assert.equal(p('¿De qué color es el gorro?').valor,'coral')
})
test('Una salida sin destino invalida la localización aunque haya un adjunto temporal',()=>{
 const p=relato('El violín estaba en la sala.','Rui se llevó el violín de la sala mientras dormía.')
 assert.equal(p('¿Dónde está el violín?').estado,'ambiguo')
})
