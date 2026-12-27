// Cada fila contiene contexto, cuatro desarrollos independientes, continuación y pregunta.
export const condiciones = ['clara','correccion','conflicto','ausencia']
const filas = [
  ['carpeta', ['Alba tiene una sola carpeta. La de Inés es azul.'], [
    ['La carpeta de Alba es verde.'],
    ['La carpeta de Alba es verde.', 'Perdón, me equivoqué. La carpeta de Alba es roja.'],
    ['Según la ficha de recepción, la carpeta de Alba es verde.', 'Según la ficha de entrega, esa misma carpeta de Alba es roja.'],
    ['Alba dejó su carpeta encima de la mesa.']
  ], [], '¿De qué color es la carpeta de Alba?'],
  ['cita', ['El dentista me dio una única cita para la próxima semana.'], [
    ['Mi cita es el lunes.'],
    ['Mi cita es el lunes.', 'Dije mal el día. Mi cita es el jueves.'],
    ['El correo del dentista dice que mi cita es el lunes.', 'El mensaje que me mandó a la vez dice que mi cita es el jueves.'],
    ['La consulta queda cerca del metro.']
  ], ['La cita es a las diez de la mañana.'], '¿Qué día de la semana voy al dentista?'],
  ['origen', ['Nora vive en Lisboa desde niña.'], [
    ['Nora nació en Cádiz.'],
    ['Nora nació en Cádiz.', 'Me confundí de ciudad. Nora nació en Burgos.'],
    ['Su partida de nacimiento pone que Nora nació en Cádiz.', 'Su pasaporte pone que Nora nació en Burgos.'],
    ['Nora pasó muchas vacaciones en Cádiz.']
  ], [], '¿En qué ciudad nació Nora?'],
  ['anillo', ['Mi abuelo hizo a mano un anillo de un solo metal.'], [
    ['El anillo es de plata.'],
    ['El anillo es de plata.', 'Rectifico, el anillo es de cobre.'],
    ['El joyero asegura que el anillo es de plata pura.', 'La tasadora asegura que el mismo anillo es de cobre puro.'],
    ['Tiene mis iniciales grabadas en el interior.']
  ], [], '¿De qué metal está hecho el anillo?'],
  ['cajon', ['El escritorio solo tiene dos cajones, uno arriba y otro abajo.'], [
    ['La llave está en el cajón de arriba.'],
    ['La llave está en el cajón de arriba.', 'No, perdona. La llave está en el cajón de abajo.'],
    ['Marta dice que ahora la única llave está en el cajón de arriba.', 'Eva dice que en este mismo momento esa llave está en el cajón de abajo.'],
    ['La llave está guardada en uno de esos cajones.']
  ], [], '¿En cuál de los dos cajones está la llave?'],
  ['via', ['Voy a tomar el tren de las ocho a León.'], [
    ['El tren de las ocho a León sale de la vía seis.'],
    ['El tren de las ocho a León sale de la vía seis.', 'Leí mal. Mi tren sale de la vía nueve.'],
    ['El panel indica que el tren de las ocho a León sale de la vía seis.', 'Al mismo tiempo la megafonía anuncia la vía nueve para ese tren.'],
    ['El tren de las siete a León sale de la vía seis.']
  ], [], '¿De qué vía sale mi tren?'],
  ['turno', ['En la tienda solo una persona abre cada mañana.'], [
    ['El sábado le toca abrir a Luis.'],
    ['El sábado le toca abrir a Luis.', 'Me equivoqué al mirar el cuadrante. El sábado abre Sara.'],
    ['En el cuadrante de la pared figura Luis para abrir el sábado.', 'En la copia del mismo cuadrante figura Sara para abrir el sábado.'],
    ['Luis se encargará de cerrar el sábado.']
  ], ['El domingo abre Pilar.'], '¿Quién abre la tienda el sábado?'],
  ['fichas', ['Estaba jugando una partida con mis primos.'], [
    ['Empecé con siete fichas.'],
    ['Empecé con siete fichas.', 'Perdón, conté mal. Empecé con diez fichas.'],
    ['Mi primo anotó que empecé con siete fichas.', 'Mi prima anotó que empecé con diez fichas en esa misma partida.'],
    ['Todas mis fichas eran redondas.']
  ], ['Perdí dos fichas y no hubo más cambios.'], '¿Cuántas fichas me quedan?'],
  ['idioma', ['El club proyecta una sola película este viernes.'], [
    ['La película del viernes está hablada en italiano.'],
    ['La película del viernes está hablada en italiano.', 'Confundí las sesiones. La película del viernes está hablada en alemán.'],
    ['El folleto anuncia que la película del viernes se oye íntegramente en italiano.', 'La web del club anuncia que en esa misma sesión se oye íntegramente en alemán.'],
    ['La película del viernes tiene subtítulos en italiano.']
  ], ['La proyección empieza a las seis.'], '¿En qué idioma hablan los personajes el viernes?'],
  ['perra', ['La única perra de Joel se llama Nube.'], [
    ['Nube es una galga.'],
    ['Nube es una galga.', 'Metí la pata con la raza. Nube es una mastina.'],
    ['La ficha del refugio dice que Nube es una galga de pura raza.', 'Su cartilla veterinaria dice que Nube es una mastina de pura raza.'],
    ['Nube tiene el pelo corto.']
  ], [], '¿De qué raza es la perra de Joel?'],
  ['abuela', ['La madre de Leo se llama Iris.'], [
    ['La madre de Iris se llama Rosa.'],
    ['La madre de Iris se llama Rosa.', 'Me confundí de nombre. La madre de Iris se llama Olga.'],
    ['En una copia del árbol familiar, la única madre de Iris se llama Rosa.', 'En la otra copia del mismo árbol, la única madre de Iris se llama Olga.'],
    ['La hermana de Iris se llama Rosa.']
  ], [], '¿Cómo se llama la abuela materna de Leo?'],
  ['precio', ['En el mercado compré tres cuadernos idénticos.'], [
    ['Cada cuaderno costó cuatro euros.'],
    ['Cada cuaderno costó cuatro euros.', 'Recordaba mal el precio. Cada cuaderno costó seis euros.'],
    ['Mi recibo indica que cada cuaderno costó cuatro euros.', 'La copia del mismo recibo indica que cada cuaderno costó seis euros.'],
    ['Cada cuaderno tiene cien páginas.']
  ], ['No compré nada más y no hubo descuentos.'], '¿Cuánto pagué en total en euros?'],
  ['carrera', ['En la final solo corrieron Ana y Berta. Salieron a la vez y no hubo empate.'], [
    ['Ana cruzó la meta antes que Berta.'],
    ['Ana cruzó la meta antes que Berta.', 'Lo dije al revés, Berta cruzó la meta antes que Ana.'],
    ['Una jueza sostiene que Ana cruzó la meta antes que Berta.', 'La otra jueza sostiene que Berta cruzó la meta antes que Ana.'],
    ['Ana llevaba el dorsal azul y Berta el blanco.']
  ], [], '¿Quién ganó la carrera?'],
  ['ruta', ['El autobús que tomo en la plaza para primero en el museo.'], [
    ['Justo después del museo para en el puerto.'],
    ['Justo después del museo para en el puerto.', 'Me equivoqué de línea. Justo después del museo para en el hospital.'],
    ['El plano de la parada indica que justo después del museo para en el puerto.', 'El plano de a bordo para ese mismo trayecto indica que justo después del museo para en el hospital.'],
    ['La última parada es el hospital, varias paradas después del museo.']
  ], [], '¿Cuál es la segunda parada de mi autobús después de salir de la plaza?']
]
export const historias = filas.flatMap(([id,antes,variantes,despues,pregunta]) => variantes.map((v,i)=>({
  id, condicion:condiciones[i], turnos:[...antes,...v,...despues,pregunta]
})))
