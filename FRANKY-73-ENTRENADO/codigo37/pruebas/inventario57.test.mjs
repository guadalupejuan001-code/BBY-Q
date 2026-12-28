import test from 'node:test'
import assert from 'node:assert/strict'
import {crearInventario57,normalInventario57} from '../app/inventario57.mjs'
import {relato56} from '../app/relato56.mjs'

test('Los giros de inicio y la consulta coloquial conservan el saldo y el lugar',()=>{
 const r=relato56()
 const t=q=>r.turno(normalInventario57(q))?.texto
 t('Empecé la jornada con doce panes.')
 t('Hace poco vendí tres.')
 assert.match(t('¿Cuántos panes me quedan para vender ahorita?'),/9 panes/)
 assert.equal(normalInventario57('¿Cuántos tengo ahorita en la caja?'),'¿Cuántos tengo en la caja?')
 assert.equal(normalInventario57('Ahorita vuelvo.'),'Ahorita vuelvo.')
})

test('Una entrega probable solo se proyecta al retomar el mismo objeto',()=>{
 const n=crearInventario57(),r=relato56()
 const t=q=>r.turno(n(q))?.texto
 t('En mi caja hay once fichas.')
 t('Tal vez mi amiga me regale otras dos.')
 assert.match(t('Si me las regala, ¿cuántas fichas tendría?'),/13 fichas/)
 assert.match(t('¿Cuántas fichas hay?'),/11 fichas/)
})

test('La proyección por lugar no cambia hechos y caduca al interrumpir el hilo',()=>{
 const inicio=()=>{
  const n=crearInventario57()
  n('Tenía 15 sillas en la terraza. Luego trasladé tres a la sala.')
  n('Estoy pensando en comprar otras seis para la terraza.')
  return n
 }
 const q='Si compro esas seis y las pongo en la terraza, ¿cuántas sillas habría afuera?'
 const f=inicio(),s=f(q)
 assert.equal(s.evento,null)
 assert.match(s.texto,/18 sillas/)
 assert.equal(f(q),q)
 for(const corte of ['Cambiemos de tema','No guardes esto','/nuevo']){
  const otra=inicio()
  otra(corte)
  assert.equal(otra(q),q)
 }
 const ajena=q.replace('sillas','plantas')
 assert.equal(inicio()(ajena),ajena)
 assert.equal(crearInventario57()(q),q)
})
