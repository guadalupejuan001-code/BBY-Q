import test from 'node:test'
import assert from 'node:assert/strict'
import {conjuntos72} from '../codigo37/app/conjuntos72.mjs'
import {recursosRelato72 as api} from '../codigo37/app/relato72.mjs'

function historia(...ss){
 const filas=Object.freeze(ss.map((s,i)=>Object.freeze({i:i+1,j:1,s})))
 return q=>conjuntos72(filas,api.leer(q),api)
}

test('El reparto exige exclusividad y acepta preguntas en ambas direcciones',()=>{
 const a='Tam, Ilú y Varo se reparten brel, taf y zuco, uno para cada uno'
 const b='Tam recibe brel',c='Varo no recibe taf'
 const p=historia(a,b,c)
 assert.equal(p('¿Qué recibe Ilú?')?.valor,'taf')
 assert.equal(p('¿Quién recibe zuco?')?.valor,'Varo')
 assert.equal(p('¿Qué recibe Pan?'),null)
 assert.equal(historia(a,b)('¿Qué recibe Varo?')?.estado,'ambiguo')
 assert.equal(historia(a,b,'Ilú recibe brel')('¿Qué recibe Varo?'),null)
 assert.equal(historia('Tam y Varo usan taf y brel',b)('¿Qué usa Varo?'),null)
})
test('Se permite una respuesta única aunque el resto del reparto siga abierto',()=>{
 const p=historia('Fio, Mar y Nú usan lok, delpa y tel, uno distinto cada uno',
  'Fio no usa lok','Mar no usa lok')
 assert.equal(p('¿Qué usa Nú?')?.valor,'lok')
 const r=p('¿Qué usa Mar?')
 assert.equal(r?.estado,'ambiguo')
 assert.match(r.pregunta,/delpa/)
 assert.doesNotMatch(r.pregunta,/lok/)
})
test('La posición puede conocerse por retirada, orden explícito o restricciones parciales',()=>{
 const a='Estamos en fila Lír, Mora, Val y yo, en ese orden'
 const p=historia(a,'Val se ha ido')
 assert.equal(p('¿Quién está delante de mí?')?.valor,'Mora')
 assert.equal(p('¿Quién sigue después de Lír?')?.valor,'Mora')
 assert.equal(p('¿Quién está delante de Lír?'),null)
 const b='Hay un hach, una dera y un pom en fila, no sé en qué orden'
 const q='¿Qué está en el centro?'
 assert.equal(historia(b,'El hach está en un extremo')(q)?.estado,'ambiguo')
 assert.equal(historia(b,'En los extremos están pom y hach')(q)?.valor,'dera')
 assert.equal(historia('La fila es de sol y foz')(q),null)
})
test('Una permutación se aplica tantas veces como se indique',()=>{
 const p='Un pulso intercambia los extremos'
 const a='De izquierda a derecha coloqué jet, num, va y tel'
 for(const [orden,v] of [['Hubo un pulso','tel'],['Hubo un pulso y luego otro pulso','jet']]){
  const q=historia(p,a,orden)
  assert.equal(q('¿Qué quedó en el extremo izquierdo?')?.valor,v)
 }
})
test('Opciones eliminadas, pendientes y seleccionadas con evidencia local',()=>{
 const q='¿Qué opción queda?'
 for(const [eliminada,queda] of [['Pex','Mat'],['Mat','Pex']]){
  const p=historia('Solo quedan dos opciones para la cena, Mat y Pex','Descartamos '+eliminada)
  assert.equal(p(q)?.valor,queda)
  assert.deepEqual(p(q).evidencia.map(e=>e.turno),[1,2])
  assert.equal(p('¿Cuándo cenamos?'),null)
 }
 const a='Debo comprar pan, café y agua'
 assert.equal(historia(a,'Compré agua','Ya he traído pan')('¿Qué falta?')?.valor,'café')
 assert.equal(historia(a,'No compré agua','Ya he traído pan')('¿Qué falta?')?.estado,'ambiguo')
 assert.equal(historia('Probé un abrigo blanco y luego uno ocre','Elegí el primero')('¿Qué abrigo compré?')?.valor,'blanco')
})
test('Cardinalidad exacta, faltan datos mientras haya elementos desconocidos',()=>{
 const a='Solo entra quien lleva exactamente uno de estos dos pases, xel o sop'
 const b='Lira tiene el pase sop',q='¿Puede entrar Lira?'
 assert.equal(historia(a,b)(q)?.estado,'ambiguo')
 assert.equal(historia(a,b,'Lira no tiene más pases')(q)?.valor,'Sí')
 assert.equal(historia(a,b,'Lira recibió el pase xel')(q)?.valor,'No')
 assert.equal(historia(a,b,'Vila recibió el pase xel')(q)?.estado,'ambiguo')
 assert.equal(historia(a,b)('¿Puede volar Lira?'),null)
})
