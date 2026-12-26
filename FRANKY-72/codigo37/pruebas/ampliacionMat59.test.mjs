import test from 'node:test'
import assert from 'node:assert/strict'
import {resolverAdicionalMat59 as resolver} from '../app/ampliacionMat59.mjs'
import {resolverMatematica59} from '../app/matematica59.mjs'

function obtener(q,r=null){
 const a=resolver(q,r?{r}:null)
 assert.ok(a?.respuesta&&a.tema&&a.metodo&&a.datos.length,q+' → '+JSON.stringify(a))
 assert.match(a.fuente,/^https:\/\/openstax\.org\//)
 assert.doesNotMatch(a.respuesta,/NaN|Infinity|undefined/)
 return a
}
test('Divisores distintos y casos límite',()=>{
 assert.match(obtener('¿Cómo defines los números primos?').respuesta,/dos divisores positivos/)
 assert.match(obtener('¿El 49 es primo?').respuesta,/7 × 7/)
 assert.match(obtener('¿El 1 es primo?').respuesta,/solo tiene un divisor/)
 assert.match(obtener('¿El 23 es primo?').respuesta,/es primo/)
})
test('Repetición de intervalos en unidades comunes',()=>{
 assert.equal(obtener('Calcula el mínimo común múltiplo de 14, 21 y 35').valor,210)
 assert.equal(obtener('Tocan juntas dos campanas. Una suena cada 45 minutos y otra cada hora. ¿Cuándo vuelven a coincidir?').valor,180)
 assert.equal(obtener('Una alarma suena cada 8 segundos y otra cada 14 segundos. ¿Cuándo coinciden?').valor,56)
})
test('Pendiente, raíz y escala de un círculo',()=>{
 assert.match(obtener('¿Cómo se interpreta la pendiente de una recta?').respuesta,/cambio vertical/)
 assert.match(obtener('¿Qué representan las raíces en la gráfica de una función?').respuesta,/eje x/)
 assert.match(obtener('Al cuadruplicar el radio, ¿qué cambia en el área y en la circunferencia?').respuesta,/16.*4/)
})
test('Reutiliza los cálculos existentes para cobros mixtos y superficie',()=>{
 assert.equal(obtener('Se pagan 16 euros por alquilar el local y 5 por cada silla. Pagamos 51 euros en total. ¿Cuántas sillas hay?').valor,7)
 const a=obtener('Una vela triangular tiene 3 m de altura y 400 cm de base. ¿Cuál es su área?')
 assert.equal(a.valor,6)
 assert.equal(a.unidad,'m²')
})
test('Composición de factores sin inventar precio',()=>{
 assert.equal(obtener('El precio sube 25% y luego baja 25%. ¿Qué pasó?').valor,-6.25)
 assert.equal(obtener('El precio baja 40% y después aumenta 50%. ¿Cómo queda?').valor,-10)
})
test('Preserva un precio por unidad y evita cambiar de producto',()=>{
 const a=obtener('Compre 7 platos por 84 euros. ¿Cuánto vale uno?')
 assert.equal(a.valor,12)
 assert.equal(obtener('Si cuestan igual, ¿cuánto pago por once platos?',a).valor,132)
 assert.equal(resolver('¿Cuánto pago por once vasos?',{r:a}),null)
})
test('Actualiza la población observada y distingue reposición',()=>{
 const a=resolverMatematica59('Una urna tiene 3 bolas amarillas y 5 rojas. ¿Cuál es la probabilidad de sacar una roja?')
 const b=obtener('Extraje una amarilla y quedó fuera. ¿Cuál es la probabilidad de sacar una roja?',a)
 assert.equal(b.valor,5/7)
 assert.equal(obtener('Saqué una roja y la devolví. ¿Qué probabilidad hay de repetir una roja?',b).valor,5/7)
 assert.ok(resolver('Saqué una amarilla. ¿Qué probabilidad hay de sacar una roja?',{r:a})?.duda)
})
test('No interfiere con operaciones conocidas ni cambios de tema',()=>{
 for(const q of ['2+2','¿Qué es una fórmula?','Guarda la pendiente de la recta', 'Mi primo tiene 7 años','/ciencias','x'.repeat(500),null,3])assert.equal(resolver(q),null)
})

