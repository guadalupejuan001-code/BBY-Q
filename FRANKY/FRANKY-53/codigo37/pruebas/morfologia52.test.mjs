import test from 'node:test'
import assert from 'node:assert/strict'
import {completada52 as hecha,referencia52 as ref} from '../app/morfologia52.mjs'

test('52 · identifica la acción por el verbo y sus complementos, con determinantes omitidos',()=>{
 const xs=Object.freeze(['abrir la ventana','abrir el candado','limpiar el cristal con agua','escribir en el diario'])
 for(const [q,i] of [['Ya abrí la ventana',0],['YA ABRÍ EL CANDADO.',1],['Ya abri candado',1],['Ya la abrí',0],['Ya lo abrí',1],
  ['Yo ya limpié cristal con agua',2],['Ya lo limpié con agua',2],['Ya escribí en diario',3]]){
  assert.equal(hecha(q,xs),i,q)
 }
 assert.equal(ref('abrir candado',xs),1)
 assert.equal(ref('abrirla',xs),0)
 assert.equal(ref('limpiar el cristal con agua',xs),2)
 assert.equal(ref('abrir',xs),-1)
 assert.equal(ref('cerrar el candado',xs),null)
})

test('52 · conjuga pretéritos, incluidos cambios ortográficos, prefijos e irregulares',()=>{
 const verbos={
  terminar:'terminé',correr:'corrí',elegir:'elegí',sacar:'saqué',apagar:'apagué',organizar:'organicé',
  averiguar:'averigüé',seguir:'seguí',reír:'reí',leer:'leí',traer:'traje',atraer:'atraje',
  rehacer:'rehice',hacer:'hice',mantener:'mantuve',venir:'vine',convenir:'convine',
  traducir:'traduje',prever:'preví',poner:'puse',proponer:'propuse',deshacer:'deshice',
  dar:'di',ver:'vi',ir:'fui',andar:'anduve',construir:'construí',devolver:'devolví',salir:'salí'
 }
 for(const [inf,forma] of Object.entries(verbos)){
  assert.equal(hecha('Ya '+forma,[inf]),0,inf)
  assert.equal(hecha('Ya he '+forma,[inf]),null,inf)
 }
})

test('52 · reconoce participios y desplaza pronombres conservando el destinatario',()=>{
 const xs=['mandárselo a Luis','mandárselo a Ana','lavarme las manos','ponerlo en la mesa']
 assert.equal(hecha('Ya se lo mandé a Ana',xs),1)
 assert.equal(hecha('Ya se lo he mandado a Luis',xs),0)
 assert.equal(hecha('Ya me lavé las manos',xs),2)
 assert.equal(hecha('Ya lo he puesto en la mesa',xs),3)
 assert.equal(hecha('Ya terminé de ponerlo en la mesa',xs),3)
 assert.equal(hecha('Ya acabo de ponérselo en la mesa',xs),null)
 assert.equal(hecha('Ya se lo mandé a Mario',xs),null)
 assert.equal(hecha('Ya se lo mandé a Ana',['mandárselo a Luis']),null)
 assert.equal(hecha('Ya he escrito tres cartas',['escribir tres cartas']),0)
 assert.equal(hecha('Ya me he preparado para salir',['prepararse para salir']),0)
 assert.equal(hecha('Ya he rehecho el trabajo',['rehacer el trabajo']),0)
 assert.equal(hecha('Ya he abierto la puerta',['abrir la puerta']),0)
})

test('52 · pide precisión si la referencia es insuficiente y conserva los contrastes',()=>{
 const xs=['reservar el hotel de Granada','reservar el hotel de Sevilla','hacer la compra','hacer la cama']
 assert.equal(hecha('Ya reservé el hotel',xs),-1)
 assert.equal(hecha('Ya reservé',xs),-1)
 assert.equal(hecha('Ya la hice',xs),-1)
 assert.equal(hecha('Ya reservé el hotel de Sevilla',xs),1)
 assert.equal(hecha('Ya reservé el hotel de Madrid',xs),null)
 assert.equal(hecha('Ya reservé el hotel de Sevilla para mañana',xs),null)
 assert.equal(hecha('Ya reservé la cena',xs),null)
 assert.equal(hecha('Ya he hecho la compra',xs),2)
 assert.equal(hecha('Ya he hecho el equipaje',xs),null)
})

test('52 · evita marcar metas por una pregunta, una negación, una cita o un parecido',()=>{
 const xs=['abrir la caja','lavar el plato','ver el canal']
 for(const q of ['¿Ya abrí la caja?','Ya abrí la caja?','Ya no abrí la caja','Ya casi abrí la caja',
  'Yo no dije que ya abrí la caja','Ya abriré la caja','Ya abrimos la caja','Ya abrí la caja pero no pude',
  'Ya vi una serie','Ya abrí la caja del reloj','Ya lavé el plato y la cuchara','Ya dijo «abrí la caja»',
  'Ya abrí la caja. Luego lavé el plato','Ya la abrí y la lavé','Ya la abrí\nNo lo hagas',
  'Ya '.repeat(800),null,{},123]){
  assert.equal(hecha(q,xs),null,String(q).slice(0,60))
 }
 assert.equal(hecha('Ya abrí la caja',[]),null)
 assert.equal(hecha('Ya abrí la caja',[null,{}]),null)
})
