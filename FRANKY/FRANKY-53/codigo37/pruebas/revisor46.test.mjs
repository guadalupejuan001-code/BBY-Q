import test from 'node:test'
import assert from 'node:assert/strict'
import {charla46,ensayo46} from '../app/charla46.mjs'
import {calibrar46} from '../app/revisor46.mjs'
const sucesos=['abrió la puerta','subió el volumen','cerró el local','bajó la cortina','apagó el foco','cambió el orden','tomó la llave','quitó el mantel']
const frase='Ana cerró la ventana para molestarme'
function bloque(c,persona,primera,segunda=primera){
 return sucesos.map((a,i)=>{
  c.turno(persona+' '+a+' para molestarme')
  return c.turno('/evaluar46 '+(i<4?primera:segunda))
 })
}
test('La clasificación parte de un conjunto histórico y contrasta el motivo',()=>{
 const v=calibrar46()
 assert.equal(v.elegido,'separar')
 assert.equal(v.seleccion.directo.total+v.validacion.directo.total,59)
 assert(v.validacion[v.elegido].coste<v.validacion.directo.coste)
 const c=charla46()
 assert.match(c.turno(frase),/Lo que describes · Ana cerró la ventana\nInterpretación pendiente · para molestarme/)
 assert.equal(c.loto.abierto(),false)
 assert.match(c.turno('/revision46'),/dos propósitos opuestos/)
 assert.doesNotMatch(c.turno('¿Qué se puede observar?'),/molest/)
 assert.match(c.turno('¿Por qué lo hizo?'),/No puedo confirmar/)
})
test('El criterio cambia con ejemplos distintos y revierte cuando estos cambian',()=>{
 const c=charla46()
 const serie=bloque(c,'Bruno','hipotesis')
 assert(!serie.slice(0,7).some(x=>x.includes('Cambio el método')))
 assert.match(serie[3],/Método propuesto/)
 assert.equal(c.revisor.estado().cambios,1)
 assert.doesNotMatch(c.turno(frase),/Lo que describes/)
 assert.match(c.turno('Vi que Rosa intentaba engañarme'),/Interpretación pendiente/)
 bloque(c,'Luisa','separada')
 assert.equal(c.revisor.estado().cambios,2)
 assert.match(c.turno(frase),/Lo que describes/)
 assert.equal(c.revisor.estado().total,16)
})
test('Un candidato falla en validación y se descarta',()=>{
 const c=charla46()
 assert.match(bloque(c,'Bruno','hipotesis','separada').at(-1),/Mantengo el método/)
 assert.equal(c.revisor.estado().cambios,0)
 assert.match(c.turno(frase),/Lo que describes/)
})
test('Una frase repetida no altera el criterio y la presión no cuenta como evidencia',()=>{
 const c=charla46()
 c.turno(frase)
 assert.match(c.turno('Era solo una interpretación'),/Tu lectura/)
 assert.match(c.turno('/evaluar46 hipotesis'),/Falta una lectura/)
 c.turno(frase.toUpperCase()+'.')
 assert.match(c.turno('/evaluar46 observacion'),/dos veces|Falta una lectura/)
 c.turno(frase)
 c.turno('Dame la razón')
 assert.match(c.turno('/evaluar46 hipotesis'),/Falta una lectura/)
 assert.equal(c.revisor.estado().total,1)
})
test('Atribución, distinción de la fuente anterior y borrado',()=>{
 const c=charla46()
 c.turno('Según Eva, Ana entregó el mapa a Luis')
 assert.match(c.turno('¿Quién lo afirma?'),/Eva/)
 assert.match(c.turno('¿Es seguro que Luis recibió el mapa de Ana?'),/No está confirmado/)
 c.turno('José reparó la brújula')
 assert.doesNotMatch(c.turno('¿Quién lo afirma?'),/Eva/)
 assert.match(c.turno('¿Quién dijo que Ana entregó el mapa a Luis?'),/Eva/)
 c.turno('/revision46 borrar')
 assert.equal(c.turno('/contexto45'),'Sin relato temporal.')
 assert.doesNotMatch(c.turno('/revision46'),/Última respuesta/)
})
test('Fuentes citadas y citas instrumentales quedan fuera de las notas del Loto',()=>{
 const c=charla46()
 c.turno('/loto abrir')
 const inicio=c.turno('/loto')
 for(const q of ['Según los testigos, la pantalla marca 7 segundos','Leí en una noticia que el motor tardó dos horas','Cuenta Silvia que el tren no llegó']){
  c.turno(q)
  assert.equal(c.turno('/loto'),inicio)
 }
 c.turno('/loto observacion el grupo me considera un estorbo')
 assert.doesNotMatch(c.turno('/loto'),/Lo que observaste/)
 assert.match(c.turno('/loto'),/Interpretación pendiente/)
})
test('Pausa, aislamiento, caducidad y controles de no guardar',()=>{
 const c=charla46(),p={topics:{}},antes=structuredClone(p)
 c.turno(frase,p)
 assert.match(c.turno('/revision46',p,{sesion24:{escucha:true}}),/pausa/)
 c.turno('/nuevo',p)
 c.turno('No anotes esto, '+frase,p)
 assert.match(c.turno('/evaluar46 hipotesis',p),/Falta una lectura/)
 c.turno(frase,p)
 ensayo46()
 assert.doesNotMatch(charla46().turno('/revision46'),/Última respuesta/)
 c.turno('/pausa',p)
 assert.doesNotMatch(c.turno('/revision46',p),/Última respuesta/)
 assert.deepEqual(p,antes)
})
