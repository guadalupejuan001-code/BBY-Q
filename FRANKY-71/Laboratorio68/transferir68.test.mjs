import test from 'node:test'
import assert from 'node:assert/strict'
import {crearTransferencia68} from '../codigo37/app/transferir68.mjs'

const cola='El primero que llega se atiende primero.'
const pila='El último en entrar es el primero en salir.'
const escala='Si duplico la cantidad de muebles, necesito el doble de bisagras.'
const flujo='En una cisterna entra más agua de la que sale.'
function probar(origen,destino){
 const x=crearTransferencia68()
 assert.equal(x.turno(origen),null)
 return x.turno(destino)
}

test('Conserva el orden declarado o lo invierte al cambiar la regla y mantener el relato',()=>{
 for(const [q,a,b] of [
  ['En una cocina llegaron en este orden: tostadas, tamales y agua. ¿Qué debo servir primero?','tostadas → tamales → agua','agua → tamales → tostadas'],
  ['Puse primero Nube, luego Viento y al final Humo. ¿Cuál sale primero?','Nube → Viento → Humo','Humo → Viento → Nube'],
  ['Al otro lado llegaron Iris, Lucas y Noé. ¿Quién sale antes?','Iris → Lucas → Noé','Noé → Lucas → Iris']
 ]){
  assert.ok(probar(cola,q).includes(a))
  assert.ok(probar(pila,q).includes(b))
 }
 assert.match(probar(cola,'Entraron A, B y C. B tiene prioridad. ¿Cuál sale primero?'),/No basta/)
 assert.equal(probar('Los viajeros llegaron en momentos distintos.','Entraron A, B y C. ¿Quién sale primero?'),null)
})
test('La regla de escala se traslada, la razón se extrae del destino en ambas direcciones',()=>{
 const x=crearTransferencia68()
 x.turno(escala)
 assert.match(x.turno('Si 7 videos del mismo tamaño ocupan 14 GB, ¿cuánto ocupan 9 videos?'),/18 GB/)
 assert.match(x.turno('¿Cómo lo comprobaste?'),/9 ÷ 7.*18 GB/)
 assert.match(x.turno('¿Y con 11 videos?'),/22 GB/)
 assert.match(probar(escala,'Ahora, 7 videos iguales ocupan 14 GB. ¿Cuántos videos equivalen a 8 GB?'),/4 videos/)
 assert.match(probar(escala,'Tres mantas iguales requieren ocho ovillos. ¿Cuántos ovillos requieren seis mantas?'),/16 ovillos/)
 assert.match(probar('Cuatro botones iguales pesan 16 gramos.','¿Y con 9 botones?'),/36 gramos/)
})
test('La grafía de las unidades digitales importa y se rechazan hipótesis no justificadas',()=>{
 assert.match(probar(escala,'Si 3 imágenes ocupan 21 Mb, ¿cuánto ocupan 6 imágenes?'),/42 Mb/)
 assert.match(probar(escala,'Si 3 imágenes ocupan 21 MB, ¿cuántas puedo guardar en 42 Mb?'),/equivalencia/)
 for(const q of [
  'Si 6 dibujos de distintos tamaños ocupan 20 MB, ¿qué espacio ocupan 9 dibujos?',
  'Si 3 dibujos ocupan 24 MB y hay un cargo fijo, ¿cuánto ocupan 6 dibujos?',
  'Hay cuatro luces que consumen 12 vatios. ¿Cuánto consumen 9 motores?',
  'Si 3 películas ocupan 24 GB, ¿cuánto ocupan -4 películas?'
 ])assert.match(probar(escala,q),/No puedo|Falta/)
})
test('No confunde un lote de origen con otro que comparte solo el recipiente',()=>{
 const regla='En la estación una bolsa de guantes contiene doce unidades.'
 assert.match(probar(regla,'Tengo 5 bolsas de botones. ¿Puedo asegurar que hay 60 botones?'),/No puedo.*botones/)
 assert.match(probar(regla,'Tengo 5 bolsas de guantes. ¿Cuántos guantes tengo?'),/60 guantes/)
 assert.match(probar(regla,'Tengo 5 bolsas de botones con la misma cantidad por bolsa. ¿Cuántos botones tengo?'),/60 botones/)
 assert.equal(probar(regla,'Cuéntame una historia de dos amigos.'),null)
})
test('Elección del signo por el verbo, duración, inversión del orden y comprobación del saldo',()=>{
 const m=crearTransferencia68()
 m.turno(flujo)
 assert.match(m.turno('¿Qué pasa con mis tareas? Contesto 13 por minuto y recibo 17 por minuto. ¿Cuántas se acumulan?'),/4 tareas por minuto/)
 assert.match(m.turno('¿Y en 3 minutos?'),/12 tareas en 3 minutos/)
 assert.match(m.turno('¿Cómo lo sabes?'),/12 \+ 39 = 51/)
 assert.match(m.turno('¿Y en 3 horas?'),/mismo intervalo/)
 assert.match(probar(flujo,'Una oficina recibe 11 cartas por día, entrega tres por día. ¿Cuántas quedan en espera?'),/8 cartas por día/)
 assert.match(probar(flujo,'Recibo 10 llamadas por hora y puedo atender 14. Empiezo sin pendientes iniciales. ¿Cuántas quedan pendientes?'),/cantidad final es 0 llamadas/)
})
test('No deducir la cantidad del flujo que falta ni mezclar unidades',()=>{
 for(const [q,re] of [
  ['Si recibo 24 pedidos por día, ¿cuántos quedan pendientes?',/falta.*salida/],
  ['Si recibo 24 pedidos por día y despacho 12 por hora, ¿cuántos quedan pendientes?',/intervalos/],
  ['Si recibo 24 cajas por día y retiro 12 piezas por día, ¿cuánto se acumula?',/unidades.*equivalencia/],
  ['Si recibo 24 cajas por día y no retiro 12 por día, ¿cuánto se acumula?',/No puedo/]
 ])assert.match(probar(flujo,q),re)
})
test('Los verbos y objetos determinan el papel de nombres nuevos',()=>{
 for(const [q,re] of [
  ['Un fario mide la duración y un nelmo mide la velocidad.',/medir.*fario.*duración.*nelmo.*velocidad/],
  ['La zeta almacena recuerdos. La viña guarda documentos.',/guardar un recurso.*recuerdos.*documentos/],
  ['Un tulio sirve para separar piedras y una marna sirve para separar granos.',/seleccionar.*piedras.*granos/]
 ])assert.match(probar(q,'¿Qué función tienen ambos en común?'),re)
 assert.equal(probar('Un fario no mide la altura. Un nelmo mide la velocidad.','¿Qué función tienen en común?'),null)
 assert.equal(probar('Un fario mide la altura. Un nelmo corta la madera.','¿Qué función tienen en común?'),null)
})
test('Transferencia con fichas cruzadas, objetos incompatibles, borrado y control de temas ajenos',()=>{
 const m=crearTransferencia68()
 assert.match(m.turno('¿En qué se parecen el menú de una app y la tabla de contenido de un informe?'),/localizar.*acceder.*menú.*tabla de contenido/)
 assert.match(m.turno('¿Dónde se rompe la analogía?'),/mecanismo/)
 assert.equal(m.turno('¿En qué se parecen un menú de restaurante y el índice de un libro?'),null)
 m.turno(cola);m.borrar()
 assert.equal(m.turno('Entraron A, B y C. ¿Quién sale primero?'),null)
 m.turno(cola);m.turno('/nuevo')
 assert.equal(m.turno('Entraron A, B y C. ¿Quién sale primero?'),null)
 assert.equal(m.turno('¿Cómo lo comprobaste?'),null)
 assert.equal(probar('Un bano mide la distancia. Un poeta mide el tiempo.','¿En qué se parecen el reloj y la mesa?'),null)
})
test('Cambios de escala y permutaciones de unidades desconocidas, con control de razón y de signo',()=>{
 for(let i=1;i<=75;i++){
  const u='fi'+String.fromCharCode(97+i%24,97+Math.floor(i/24))+'las'
  const x=i+2,y=i%11+2,z=(i*7)%39+2
  const v=probar(escala,'Si '+x+' '+u+' iguales ocupan '+x*y+' GB, ¿cuánto ocupan '+z+' '+u+'?')
  assert.ok(v.includes(' '+z*y+' GB.'),v)
  for(const frases of [['recibo '+(x+y)+' '+u,'proceso '+x],['proceso '+x,'recibo '+(x+y)+' '+u]]){
   const r=probar(flujo,frases.join(' por hora y ')+' por hora. ¿Cuántas se acumulan en '+z+' horas?')
   assert.ok(r.includes(' '+y*z+' '+u+' en '+z+' horas'),r)
  }
 }
})


test('La red de la 67 conserva los pares de fichas anteriores y el sentido de sus propias preguntas',()=>{
 const x=crearTransferencia68()
 assert.equal(x.turno('¿Qué tienen en común una caja y una batería?'),null)
 assert.equal(x.turno('¿Qué tienen en común una mochila y un bolsillo?'),null)
 assert.equal(x.turno('¿Cómo se usa un dibujo?'),null)
})
test('Comprobar el enrutamiento antiguo sin usar ningún caso de la nueva reserva',async()=>{
 const fs=await import('node:fs')
 const leer=n=>JSON.parse(fs.readFileSync(new URL('../'+n+'.json',import.meta.url),'utf8'))
 const series=[
  leer('Pruebas67/regreso').nombres.flatMap(n=>leer('Pruebas60/'+n).casos),
  ['finalista/final','cierre/final','reserva/repaso','sellado/repaso','repaso-chat','repaso94','trabajos'].flatMap(n=>leer('Pruebas64/'+n).casos),
  ['repaso1-67','repaso2-67','reserva3-67'].flatMap(n=>leer('Pruebas67/'+n).filter(x=>x.acierto))
 ]
 const cuentas=[]
 for(const casos of series){
  let vistos=0
  for(const c of casos){
   const x=crearTransferencia68()
   for(const q of c.turnos){
    assert.equal(x.turno(q),null,q)
    vistos++
   }
  }
  cuentas.push(vistos)
 }
 assert.deepEqual(cuentas,[841,2431,123])
})

