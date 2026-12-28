import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sesion62} from '../codigo37/app/dialogo62.mjs'
const hablar=(...qs)=>{
 const s=sesion62()
 return qs.map(q=>s.turno(q,{})).at(-1)
}
test('Separa el color del sujeto y el de su accesorio',()=>{
 const r='Ningún pedal naranja lleva cable.'
 assert.match(hablar(r,'Vi un pedal con cable naranja.','¿Es una excepción?'),/se limita/)
 assert.match(hablar(r,'Vi un pedal naranja con cable.'),/Hay un contraejemplo/)
 assert.match(hablar(r,'Vi un pedal blanco con cable.'),/fuera del grupo/)
})
test('No mezcla un lugar explícito con otro ni un intervalo con otro',()=>{
 const r='En el museo cada biombo es rojo.'
 assert.match(hablar(r,'En el museo vi un biombo verde.'),/Hay un contraejemplo/)
 assert.doesNotMatch(hablar(r,'Vi un biombo verde en el comedor.','¿Qué concluyes?')||'',/Hay un contraejemplo/)
 const s='Todas las cortinas se abren de noche.'
 assert.match(hablar(s,'De día la cortina quedó cerrada.','¿Qué concluyes?'),/momentos distintos/)
 assert.match(hablar(s,'Anoche la cortina del patio se abrió y la del fondo se cerró.'),/segundo caso contradice.*patio.*sí encaja.*fondo.*contraejemplo/)
})
test('Considera los dos elementos de la muestra y los pendientes',()=>{
 const r='Paz piensa que todos los guantes del cajón son grises.'
 assert.match(hablar(r,'Extrajo un guante gris y otro gris.','Aún quedan guantes.','¿Ya lo demostró?'),/dos casos.*no demuestran.*quedan/i)
 assert.match(hablar(r,'Extrajo un guante gris y otro blanco.'),/segundo caso contradice/)
})
test('No infiere la recíproca ni mezcla individuos',()=>{
 const r='Si una nave lleva hielo, tiene una cámara.'
 const p='La nave de Vera lleva hielo.'
 const q='La nave de Vera tiene una cámara.'
 assert.match(hablar(r,q,'¿Puedo deducir que Vera lleva hielo?'),/No podemos asegurar que lleva hielo/)
 assert.match(hablar(r,p,'¿Puedo deducir que Vera tiene una cámara?'),/sí podemos deducir/)
 assert.match(hablar(r,p,'¿Puedo deducir que la nave de Luisa tiene una cámara?'),/otra persona u objeto/)
 assert.match(hablar(r,p,'La nave de Vera no tiene una cámara.'),/Hay un contraejemplo/)
 assert.doesNotMatch(hablar(r,p,'La nave de Luisa no tiene una cámara.'),/Hay un contraejemplo/)
 assert.equal(hablar(r,p,'/nuevo','¿Qué concluyes?'),null)
})
test('Distingue el retractarse de confirmar una suposición',()=>{
 const r='Ningún artesano lleva pintura.'
 const h='Vimos a Iria con pintura y pensé que era artesana.'
 assert.match(hablar(r,h),/suposición/)
 assert.match(hablar(r,h,'Rectifico, Iria era una clienta.','¿Qué concluyes?'),/Retiro.*Iria.*clienta/)
 assert.match(hablar(r,h,'Corrijo, Iria era una artesana.'),/Hay un contraejemplo/)
})
test('Una corrección de precio conserva sujeto, lugar y moneda explícitos',()=>{
 const r='En el parque cada botella vale 2 pesos.'
 const h='Vi una botella que vale 4 pesos en el parque.'
 assert.match(hablar(r,h,'Corrijo, cuesta 2 pesos.'),/compatible/)
 assert.match(hablar(r,h,'Rectifico, vale 4 euros.'),/monedas son distintas/)
 assert.equal(hablar(r,h,'Corrijo, cuesta 8.'),null)
})
