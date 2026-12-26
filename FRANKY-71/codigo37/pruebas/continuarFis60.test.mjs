import test from 'node:test'
import assert from 'node:assert/strict'
import {continuarFis60 as f} from '../app/continuarFis60.mjs'
test('Tramo adicional y suma de tramos',()=>{
 const h=['Un tren avanza 90 m en 10 s a rapidez constante. ¿Cuánto avanza por segundo?']
 assert.match(f(h[0],[]),/9 m\/s/)
 assert.match(f('¿Y si mantiene ese paso otros 7 s, cuántos metros más avanza?',h),/63 m adicionales/)
 assert.match(f('¿Y si mantiene ese paso otros 7 s, cuántos metros en total?',h),/153 m en total/)
})
test('Fuerza elástica y cambio de unidades',()=>{
 const h=['Un muelle ideal se estira 2 cm con 7 N. ¿Qué ley describe esto?']
 assert.match(f(h[0],[]),/Hooke/)
 assert.match(f('¿Qué fuerza necesito para estirarlo 40 mm?',h),/14 N/)
})
test('Masa conservada',()=>{
 assert.match(f('Con la misma masa, ¿y con 30 N?',['Un bloque de 5 kg recibe una fuerza neta de 8 N. ¿Cuál es su aceleración?']),/6 m\/s²/)
})
test('Tiempo acumulado',()=>{
 assert.match(f('¿Y si funciona medio minuto más, qué energía consume en total?',['Una bombilla de 10 W consume energía durante 20 s. ¿Cuántos julios?']),/500 J/)
})
test('Flotación',()=>{
 const h=['Una pieza de 3 kg ocupa 2 L. ¿Cuál es su densidad?']
 assert.match(f('¿Se hunde en un líquido de 1 g/cm³?',h),/Se hunde/)
 assert.match(f('¿Flota en un líquido de 2 g/cm³?',h),/Flota/)
})
test('Fuerza radial',()=>{
 const h=['Un ciclista va en línea recta a rapidez constante. ¿La fuerza neta es cero?']
 assert.match(f('¿Hacia dónde apunta la fuerza neta en una curva a la misma rapidez?',h),/hacia el centro/)
})
test('Vuelta a un tema y separación',()=>{
 const h=['Una señal viaja a 5 km/s durante 7 s a rapidez constante. ¿Qué distancia recorre?', 'Explícame la luz']
 assert.match(f('Volvamos a la señal. ¿Y en 8 s a la misma rapidez?',h),/40 km/)
 assert.equal(f('¿Y en 8 s a la misma rapidez?',h),null)
 const c=['Una pila de 20 V alimenta una resistencia de 5 Ω. ¿Qué corriente pasa?', '¿Qué es el ADN?']
 assert.match(f('Volvamos a la pila. ¿Qué corriente pasa si cambio a 2 Ω?',c),/10 A/)
 assert.equal(f('¿Y si añado en paralelo otra resistencia de 2 Ω?',c),null)
})
test('Una medición reiterada no sustituye un cambio relativo en otra variable',()=>{
 const h=['Una batería de 40 V alimenta una resistencia de 4 Ω. ¿Cuánta corriente circula?']
 assert.equal(f('Con los mismos 40 V, si duplico la resistencia, ¿qué corriente pasa ahora?',h),null)
 assert.equal(f('Si mantengo 4 Ω y triplico el voltaje, ¿cuántos amperios pasan ahora?',h),null)
})
