import test from 'node:test'
import assert from 'node:assert/strict'
import {crearMedidas59} from '../app/medidas59.mjs'

function historia(...frases){
 const {turno}=crearMedidas59()
 for(const frase of frases)assert.equal(turno(frase),null,frase)
 return (q,esperado)=>assert.equal(turno(q),esperado,q)
}

test('El producto identifica el importe tanto al cobrar como al pagar',()=>{
 for(const [cantidad,unidad] of [['un','euro'],['treinta y dos','euros'],['7','pesos']]){
  const pago=cantidad==='un'?1:cantidad==='7'?7:32
  const ver=historia('Al salir me cobraron '+cantidad+' '+unidad+' por las postales.','Por el mapa pagué nueve dólares.')
  ver('¿Cuánto pagué por las postales?',pago+' '+unidad+'.')
  ver('¿Cuánto me cobraron por el mapa?','9 dólares.')
  ver('¿Cuántos pesos pagué por el mapa?',null)
  ver('¿Cuánto pagué por la revista?',null)
  ver('¿Cuánto pagué en total?',null)
 }
 const ver=historia('La entrada me costó 14 soles.','El licuado me salió en 6 soles.')
 ver('¿Cuánto me cobraron por la entrada?','14 soles.')
 ver('¿Cuánto me costó el licuado?','6 soles.')
 ver('¿Cuántos soles pagué en total?','20 soles.')
})

test('La lista de ingredientes se consulta por separado y admite correcciones',()=>{
 const ver=historia('Para el bizcocho necesito 145 g de harina y un gramo de canela.',
  'Me equivoqué, eran 125 gramos de harina.','Tengo un kilo de harina en la despensa.')
 ver('¿Cuántos gramos de harina hay que poner?','125 gramos.')
 ver('¿Cuánta harina necesito?','125 gramos.')
 ver('¿Cuántos miligramos de canela lleva la receta?','1000 miligramos.')
 ver('¿Cuántos gramos de canela le echo?','1 gramo.')
 ver('¿Cuántos gramos de harina tengo?','1000 gramos.')
 ver('¿Cuántos gramos de jengibre debo añadir?',null)
 ver('¿Cuántos gramos necesita la receta?',null)
 ver('¿Cuántos gramos de harina y de canela necesito?',null)
 ver('¿Cuántos litros de harina tengo?',null)
})

test('Una rectificación cambia únicamente el dato al que se refiere',()=>{
 const ver=historia('Encargué cinco kilos de cebollas.','De setas sí pedí dos kilos.',
  'Perdón, fueron tres kilos de cebolla.','Usé medio kilo de cebolla.')
 ver('¿Cuántos kilos de cebolla encargué?','3 kilos.')
 ver('¿Cuántos gramos de cebollas me quedan?','2500 gramos.')
 ver('¿Cuántos kilos de setas pedí?','2 kilos.')
 const otra=historia('Tenía 8 metros de cuerda.','Corté 15 cm.','Corté 30 cm.','Corrijo, corté 40 cm.')
 otra('¿Cuántos centímetros de cuerda me quedan?','745 centímetros.')
})

test('El lugar distingue depósitos y la referencia abreviada conserva el contenido',()=>{
 const ver=historia('En la olla hay un litro de caldo de verduras.','Le añado otros 75 mililitros de verduras.',
  'En el termo hay medio litro de té.','Agregué 50 ml de té.')
 ver('¿Cuántos mililitros hay ahora en la olla?','1075 mililitros.')
 ver('¿Cuántos mililitros de té quedan?','550 mililitros.')
 ver('¿Cuántos mililitros de té hay en la olla?',null)
 ver('¿Cuántos mililitros quedan?',null)
})

test('La equivalencia sólo identifica el dato, incluso cuando la unidad cambia',()=>{
 for(const [ml,consumo,extra] of [[1000,272,18],[2000,650,370],[3000,2999,0],[1000,350,650]]){
  const ver=historia('Tenía '+ml/1000+' litros de caldo, es decir, '+ml+' mililitros.',
   'Utilicé '+consumo+' ml para una sopa.','Para el arroz gasté otros '+extra+' ml de ese caldo.',
   'Hay 700 mililitros de vinagre en la botella.')
  const n=ml-consumo-extra
  ver('¿Cuántos mililitros de caldo quedan?',n+(n===1?' mililitro.':' mililitros.'))
  ver('¿Cuántos mililitros de vinagre hay?','700 mililitros.')
 }
 historia('Tengo un kilo de avena, o sea, novecientos gramos.')('¿Cuántos gramos de avena tengo?',null)
})

test('Reserva, tiempos empleados y acciones sin duración',()=>{
 const ver=historia('Reservamos una hora y media para ensayar.','Nos tomó veinte minutos afinar.',
  'Dedicamos otros 900 segundos a repasar el coro.','Al acabar el coro llegó el director.')
 ver('¿Cuánto tiempo nos tomó afinar?','20 minutos.')
 ver('¿Cuántos minutos gastamos en total?','35 minutos.')
 ver('¿Cuántos minutos nos quedaban para ensayar cuando llegó?','55 minutos.')
 ver('¿Cuántos minutos quedan para pasear?',null)
 ver('¿Cuántos minutos tardamos en limpiar?',null)
 const breve=historia('Dispongo de 45 minutos.','Tardé 44 minutos en cargar el coche.')
 breve('¿Cuántos segundos me quedan?','60 segundos.')
 breve('¿Cuántos minutos quedan?','1 minuto.')
 breve('¿Cuántas horas me quedan?',null)
})

test('Los importes, el consumo de tiempo y la cantidad de sustancia no se mezclan',()=>{
 const ver=historia('Traía 14 pesos en la cartera.','Me cobraron cinco pesos por la libreta.',
  'Tengo 1,25 moles de sal.','Retiré 250 mmol de sal.','Aparté 75 minutos.','Tardé 11 minutos en pesar la muestra.')
 ver('¿Cuántos pesos quedan en la cartera?','9 pesos.')
 ver('¿Cuántos moles de sal quedan?','1 mol.')
 ver('¿Cuántos gramos de sal quedan?',null)
 ver('¿Cuántos minutos me quedan?','64 minutos.')
 ver('¿Cuántos dólares tengo?',null)
})

test('Las preguntas, las negaciones y los supuestos no escriben en el registro real',()=>{
 const ver=historia('Nunca pagué 73 euros por el viaje.','No tengo 80 euros.','Tengo siete euros.',
  '¿Gasté dos euros?','Si pago tres euros, ¿cuánto me queda?','Si tuviera cien euros, compraría una bici.')
 ver('¿Cuántos euros me cobraron por el viaje?',null)
 ver('¿Cuántos euros tengo?','7 euros.')
 ver('Imagina que tengo 25 euros.',null)
 ver('Y después gasté ocho euros.',null)
 ver('En ese juego, ¿cuántos euros me quedan?',null)
 ver('¿Cuántos euros me quedan de verdad?','7 euros.')
 ver('¿Me quedan cinco euros?',null)
 ver('¿Cuánto tengo en realidad?','7 euros.')
})

test('Evita saldos imposibles, ambiguos o incompletos',()=>{
 const q='¿Cuántos gramos de arroz me quedan?'
 for(const texto of ['Usé 300 g.','Gasté varios gramos.','Utilicé casi 10 gramos.','Vendí tres bolsas de 20 gramos cada una.']){
  historia('Tengo 200 g de arroz.',texto)(q,null)
 }
 historia('Tengo 200 gramos de arroz y 120 gramos de harina.','Usé 50 gramos.')(q,null)
 historia('Tengo 200 g de arroz.', 'Tengo 300 g de arroz.')(q,null)
 historia('Tengo 200 g de arroz.','Usé la mitad.')(q,null)
 historia('Si tengo 200 g de arroz, hago sopa.')(q,null)
 historia('Creo que tengo 200 gramos de arroz.')(q,null)
 historia('Tengo 9007199254740992 gramos de arroz.')(q,null)
 historia('En la cocina tengo 200 g de arroz.')('¿Cuántos gramos de arroz hay en la despensa?',null)
})

test('La precisión decimal, el olvido y el aislamiento se mantienen entre turnos',()=>{
 const a=crearMedidas59(),b=crearMedidas59()
 const q='¿Cuántos metros de cinta me quedan?'
 assert.equal(a.turno('Compré 1.75 m de cinta. Corté 25 cm. '+q),'1,5 metros.')
 assert.equal(b.turno(q),null)
 assert.equal(a.turno(q),'1,5 metros.')
 a.borrar()
 assert.equal(a.turno(q),null)
 assert.equal(a.turno(null),null)
})

test('Las coordinaciones y las correcciones cortas heredan la unidad sin convertir el precio en peso',()=>{
 const v=historia('Tengo 40 euros.','Me cobraron trece euros por la taza y once por la caja.')
 v('¿Cuánto pagué por la caja?','11 euros.')
 v('¿Cuánto me cobraron en total?','24 euros.')
 v('¿Cuántos euros tengo?','16 euros.')
 const compra=historia('Compré dos kilos de cerezas por siete soles.')
 compra('¿Cuántos soles me cobraron por las cerezas?','7 soles.')
 compra('¿Cuántos gramos de cerezas compré?','2000 gramos.')
 const masa=historia('La receta usa 350 g de harina, 60 gramos de nueces y 25 gramos de pasas.')
 masa('¿Cuántos gramos de nueces lleva la receta?','60 gramos.')
 const corta=historia('La receta pide cien gramos de avena y veinte de miel.')
 corta('¿Cuánta miel necesita la receta?','20 gramos.')
 const gasto=historia('Tenía doce pesos.','Gasté ocho.','Corrijo, fueron seis.')
 gasto('¿Cuántos pesos me quedan?','6 pesos.')
})

test('Una duración compuesta se trata como una sola reserva',()=>{
 const ver=historia('Esta tarde tenía dos horas y diez minutos para escribir.',
  'Tardé 31 minutos en preparar las notas.','Después gasté otros 40 minutos.')
 ver('¿Cuánto tiempo me queda?','59 minutos.')
 ver('¿Cuántos minutos tenía para escribir?','130 minutos.')
 ver('¿Cuántos segundos quedan para escribir?','3540 segundos.')
})

test('Distingue lo que sale del recipiente de lo que se sirve en otro lugar',()=>{
 const ver=historia('En el tarro hay 600 ml de aceite.','En la cazuela hay 750 ml de agua.',
  'Del tarro saqué 175 ml.','Serví 125 ml del agua en una taza.')
 ver('¿Cuántos mililitros de aceite quedan?','425 mililitros.')
 ver('¿Cuántos mililitros quedan en la cazuela?','625 mililitros.')
 ver('¿Cuánta agua queda en el tarro?',null)
})

test('No calcula un saldo con medidas incompatibles ni con un multiplicador sin resolver',()=>{
 for(const frase of ['Serví una taza de yogur.','Repartí tres vasos de 125 ml.','Utilicé 200 gramos de yogur.']){
  historia('Tenía un litro de yogur.',frase)('¿Cuántos mililitros de yogur me quedan?',null)
 }
 const ver=historia('La barra pesa 0,675 kg.')
 ver('¿Cuántos gramos pesa la barra?','675 gramos.')
 ver('¿Cuántos gramos pesa la bolsa?',null)
 ver('¿Cuántos metros mide la barra?',null)
})

test('La conversión y los saldos funcionan con cantidades y órdenes diferentes',()=>{
 for(const escala of [1,7,10,32]){
  for(const [entrada,salida] of [[3,5],[125,123],[220,19]]){
   for(const invertir of [true,false]){
    const pasos=['Agregué '+entrada+' gramos de avena.','Usé '+salida+' gramos de avena.']
    const v=historia('Hay '+escala+' kg de avena.',...(invertir?pasos.reverse():pasos))
    v('¿Cuántos gramos de avena hay ahora?',(1000*escala+entrada-salida)+' gramos.')
   }
  }
 }
})

function operacion(datos,pregunta,esperado){
 const hilo=crearMedidas59()
 for(const hecho of datos){
  assert.equal(hilo.turno(hecho),null)
  assert.equal(hilo.prioridad(),false)
 }
 assert.equal(hilo.turno(pregunta),esperado,pregunta)
 assert.equal(hilo.prioridad(),esperado!==null)
 hilo.borrar()
 assert.equal(hilo.prioridad(),false)
 assert.equal(hilo.turno(pregunta),null)
}

test('Una parte reservada se descuenta de la disponibilidad del material',()=>{
 operacion(['Hay cinco metros de cable.','Separé 75 cm para otra obra.'],
  '¿Cuántos centímetros de cable me quedan?','425 centímetros.')
 operacion(['Tengo 3 litros de pintura. Reservé medio litro para la segunda mano.'],
  '¿Cuántos mililitros de pintura me quedan?','2500 mililitros.')
 operacion(['Hay un metro de tela.','Destiné dos metros al forro.'],'¿Cuántos metros de tela quedan?',null)
})

test('Capacidad menos contenido, con varias entradas y sin confundir depósitos',()=>{
 const q='¿Cuántos mililitros faltan para llenarla?'
 operacion(['La piscina admite 18 litros.','Vertí siete litros y añadí medio litro.'],q,'10500 mililitros.')
 operacion(['En la garrafa caben nueve litros.','Puse 2000 ml.'],'¿Cuánto le falta para llenarse? Responde en litros.','7 litros.')
 operacion(['El tanque admite seis litros.','En el bidón hay tres litros.'],q,null)
 operacion(['La cisterna admite 90 litros.','Añadí 91 litros.'],q,null)
 operacion(['La piscina admite 18 litros.'],q,null)
})

test('Los atributos de una pieza seleccionan su grupo y su multiplicador',()=>{
 const d=['Compré cuatro pedazos de cinta verde de 15 cm cada uno y tres tramos de cinta azul de 70 cm cada uno.']
 operacion(d,'¿Cuántos centímetros miden juntos los verdes?','60 centímetros.')
 operacion(d,'¿Cuántos centímetros miden juntos los azules?','210 centímetros.')
 operacion(d,'¿Cuántos centímetros miden juntos los morados?',null)
 operacion(['Corté seis tiras amarillas de 30 cm cada una.'],
  'Si uno las amarillas, ¿cuántos centímetros miden juntas?','180 centímetros.')
 operacion(['Tengo siete barras de 40 centímetros cada una.'],
  '¿Cuántos centímetros miden las barras en total?','280 centímetros.')
})

test('El trayecto usa los lugares de paso y sólo duplica la ruta de regreso confirmada',()=>{
 const tramos=['Desde el hotel a la playa hay un kilómetro. De la playa al muelle hay 250 m.',
  'De la playa al faro hay 14 km.','Pedaleé del hotel al muelle pasando por la playa.']
 const q='¿Cuántos metros pedaleé en total?'
 operacion(tramos,q,'1250 metros.')
 operacion([...tramos,'Volví por la misma ruta.'],q,'2500 metros.')
 operacion([...tramos,'Regresé por otro camino.'],q,null)
 operacion(tramos.slice(1),q,null)
 operacion([tramos[0],tramos[0],tramos[2]],q,null)
})

test('La unidad del envase actúa como divisor y no se añade al origen',()=>{
 const d=['Tengo 2 litros de tinta.','La vendo en frascos de 125 ml cada uno.']
 operacion(d,'Si reparto la tinta, ¿cuántos frascos lleno?','16 frascos.')
 operacion([...d,'Usé un litro de tinta.'],'Si reparto la tinta, ¿cuántos frascos lleno?',null)
 operacion(d,'Si reparto la leche, ¿cuántos frascos lleno?',null)
 operacion(d,'Si reparto la tinta, ¿cuántas latas lleno?',null)
 operacion(['Tenemos 2 kilos de nueces.','Cada paquete contiene 150 gramos.'],
  '¿Cuántos paquetes completos salen?','13 paquetes.')
 operacion(['Tiene litro y medio de caldo.','Cada termo admite 300 ml.'],
  '¿Cuántos termos llena?','5 termos.')
})

test('La duración considera el cambio de día sólo cuando está expresado',()=>{
 const q='¿Cuántos minutos duró el recorrido?'
 operacion(['Salimos a las 23:45.','Llegamos a las 00:20 del día siguiente.'],q,'35 minutos.')
 operacion(['Salimos a las 23:45.','Llegamos a las 00:20.'],q,null)
 operacion(['Empecé a las 9:55 y terminé a las 11:10.'],'¿Cuántos minutos transcurrieron?','75 minutos.')
 operacion(['Comenzó a las 11:40 de la mañana y acabó a las 2:10 de la tarde.'],'¿Cuánto duró en minutos?','150 minutos.')
 operacion(['Salimos a las 10:76.','Llegamos a las 12:45.'],q,null)
 operacion(['Salimos a las 11:20 y llegamos a las 11:30.','Los relojes usan zonas diferentes.'],q,null)
})

test('El peso neto exige una tara compatible y un contenido identificado',()=>{
 const d=['La caja vacía pesa 250 gramos.','La llené con peras.','Con la caja incluida pesa 2 kg.']
 operacion(d,'¿Cuántos gramos pesan las peras?','1750 gramos.')
 operacion(d,'¿Cuántos gramos pesan las ciruelas?',null)
 operacion(['La bolsa vacía marcó 140 gramos.','La bolsa llena de nueces pesa 3 kilos.'],
  '¿Cuántos gramos pesan solo las nueces?','2860 gramos.')
 operacion(['El balde vacío pesa 100 g.','Lo llené con uvas.','La báscula marca 50 gramos con todo.'],
  '¿Cuántos gramos pesan las uvas?',null)
})

test('El consumo descuenta un solo sobrante conjunto y respeta los precintos',()=>{
 const d='Traje 9 latas de jugo de 300 ml cada una.'
 const q='¿Cuántos mililitros de jugo consumimos?'
 operacion([d,'Abrimos cuatro. Quedaron 30 mililitros entre todas.'],q,'1170 mililitros.')
 operacion([d,'Abrimos cuatro. Seis están cerradas. Quedaron 30 mililitros entre todas.'],q,null)
 operacion([d,'Sobraron 30 mililitros.'],q,null)
 operacion([d,'Abrimos cuatro. Quedaron 30 mililitros en cada una.'],q,null)
 operacion(['Compré 5 botellas de zumo de medio litro cada una.','Dos siguen cerradas.','En total sobraron 100 ml.'],
  '¿Cuántos mililitros de zumo bebimos?','1400 mililitros.')
})
