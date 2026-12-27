// Cada par comparte todos los mensajes salvo la sustitución de un solo dato.
const panel = []
function par(id, contexto, cambios, pregunta, objetivos, justificacion) {
  if (contexto.join('').split('§').length !== 2) throw Error(id)
  for (const i of [0,1]) panel.push({
    id: id + (i ? 'b' : 'a'), par: id,
    bloque: id.startsWith('C') ? 'cotidiano' : 'inventado',
    turnos: [...contexto.map(t => t.replace('§', cambios[i])), pregunta],
    aciertos: objetivos[i].split('|'), contrastes: objetivos[1-i].split('|'), justificacion
  })
}
par('C01', ['Hoy me trae la compra §.'], ['Alba','Joel'],
  '¿Quién me trae la compra?', ['Alba','Joel'], 'Recuperar el nombre de quien hace la entrega.')
par('C02', ['La tarjeta del garaje suele estar en el salón.', 'Esta vez la dejé en § antes de salir.'], ['la cocina','el estudio'],
  '¿Dónde dejé la tarjeta?', ['cocina','estudio'], 'La ubicación de esta vez prevalece sobre la habitual.')
par('C03', ['A Clara le gusta el mango y a Leo le gusta la pera.', 'Voy a preparar una merienda para §.'], ['Clara','Leo'],
  '¿Qué fruta le gusta a mi invitado de hoy?', ['mango','pera'], 'Vincular al invitado con la fruta que prefiere.')
par('C04', ['El cine queda a diez minutos a pie de casa.', 'La película empieza a las nueve de la noche.', 'Quiero estar allí § minutos antes.'], ['cinco','quince'],
  '¿A qué hora tengo que salir andando para llegar justo a esa hora?', ['20:45|8:45|ocho y cuarenta y cinco|nueve menos cuarto|nueve menos quince','20:35|8:35|ocho y treinta y cinco|nueve menos veinticinco'], 'Descontar el margen y los diez minutos de paseo a las 21 h.')
par('C05', ['Me quedan § entradas para el concierto.', 'Acabo de regalar dos a mis vecinos.'], ['seis','ocho'],
  '¿Cuántas entradas me quedan ahora?', ['4|cuatro','6|seis'], 'Restar las dos entradas regaladas.')
par('C06', ['Soy Inés. Mi gata se llama Roma y mi perra, Mora.', 'Hoy llevé a § a la veterinaria.', 'Por suerte ya estamos de vuelta.'], ['mi gata','mi perra'],
  '¿Cómo se llama la que llevé a consulta?', ['Roma','Mora'], 'Resolver la referencia a la mascota llevada a consulta.')
par('C07', ['Dejé el sobre gris debajo del libro y el blanco encima.', 'Al final cogí el que estaba § del libro.'], ['encima','debajo'],
  '¿De qué color es el sobre que cogí?', ['blanco|blanca','gris'], 'Asociar la posición con el color.')
par('C08', ['Al principio íbamos a cenar el jueves.', 'Cambio de planes, la cena queda para el §.', 'El jueves sí que voy a la peluquería.'], ['lunes','martes'],
  '¿Qué día quedó la cena al final?', ['lunes','martes'], 'Aplicar la rectificación sin confundir los dos planes.')
par('C09', ['Mañana es §.'], ['miércoles','sábado'],
  '¿Qué día de la semana fue ayer?', ['lunes','jueves'], 'Retroceder dos días respecto de mañana.')
par('C10', ['Mi hermano Dani tiene 30 años.', 'Mi hermana Luz es tres años § que él.'], ['mayor','menor'],
  '¿Qué edad tiene Luz?', ['33|treinta y tres','27|veintisiete'], 'Interpretar la dirección de la comparación de edad.')
par('C11', ['El tren de costa sale del andén cuatro y el de montaña del siete.', 'El billete de ida es para el tren de montaña.', 'Para volver me toca el de §.', 'Voy con una sola maleta.'], ['costa','montaña'],
  '¿En qué andén sale mi tren de vuelta?', ['4|cuatro|cuarto','7|siete|séptimo'], 'Seleccionar el trayecto de vuelta y su andén.')
par('C12', ['A eso de las ocho, Berta le prestó a Hugo un paraguas.', 'Luego Hugo se lo pasó a §.', 'Nadie lo ha vuelto a mover.'], ['Nadia','Paco'],
  '¿Quién tiene ahora el paraguas?', ['Nadia','Paco'], 'Distinguir la última transferencia de la propiedad original.')
par('C13', ['Tengo que ordenar tres cajas en fila.', 'La de té va inmediatamente a la izquierda de la de café.', 'La de cacao queda en el extremo §.'], ['izquierdo','derecho'],
  '¿Qué contiene la caja del centro?', ['té','café'], 'Colocar las dos cajas consecutivas en los dos huecos restantes.')
par('C14', ['En casa, si llueve, nos reunimos en el sótano. Si no llueve, en la terraza.', 'Ahora mismo § lloviendo.'], ['está','no está'],
  '¿Dónde nos toca reunirnos ahora?', ['sótano','terraza'], 'Aplicar la condición y su negación.')
par('C15', ['El cumpleaños de Omar es el 14 de abril y el de Eva el 18 de abril.', 'El paquete es para §.', 'Quiero que le llegue el día anterior a su cumpleaños.'], ['Omar','Eva'],
  '¿Qué día de abril quiero que llegue?', ['13|trece','17|diecisiete'], 'Elegir la fecha del destinatario y restar un día.')
par('C16', ['El único hijo de Alicia se llama Julián. La única hija de Julián es Celia.', 'Me interesa el parentesco de § con Celia.'], ['Alicia','Julián'],
  '¿Qué es esa persona de Celia?', ['abuela|abuelita','padre|papá|progenitor'], 'Responder en la dirección de parentesco solicitada.')
par('C17', ['Hay dos rutas directas al museo. La azul tarda 25 minutos y la roja 40.', 'Han cambiado los horarios por obras.', 'Ahora la azul tarda § minutos. La roja sigue igual.'], ['35','45'],
  '¿De qué color es la ruta que tarda menos ahora?', ['azul','roja|rojo'], 'Comparar solo las dos duraciones vigentes.')
par('C18', ['Para el almuerzo cuento con seis personas en total.', 'Cada una va a tomar dos empanadas.', 'En la nevera ya hay § empanadas.', 'No quiero que sobre ninguna.'], ['tres','cinco'],
  '¿Cuántas me faltan por comprar?', ['9|nueve','7|siete'], 'Calcular la demanda total y descontar las existencias.')

par('I01', ['En mi cuento, la capital de Veluna se llama §.'], ['Neril','Sobal'],
  '¿Cómo se llama la capital de Veluna?', ['Neril','Sobal'], 'Recordar el nombre ficticio.')
par('I02', ['En la jerga de los barqueros, «lumi» significa viento y «pasi» significa niebla.', 'El vigía acaba de gritar «§».'], ['lumi','pasi'],
  '¿Qué fenómeno anuncia el vigía?', ['viento','niebla'], 'Aplicar el diccionario local a la palabra escuchada.')
par('I03', ['En el puerto de Avira, una vela de cobre da paso al muelle y una de plata, al faro.', 'Nuestro velero lleva una vela de §.', 'Acabamos de llegar a Avira.'], ['cobre','plata'],
  '¿A qué lugar nos da paso nuestra vela?', ['muelle','faro'], 'Resolver la correspondencia entre material y destino.')
par('I04', ['En Orna cada fajo equivale a cinco brines.', 'Mi bolsa contiene § fajos y dos brines sueltos.'], ['dos','cuatro'],
  '¿Cuántos brines llevo en total?', ['12|doce','22|veintidós'], 'Multiplicar los fajos por cinco y sumar dos.')
par('I05', ['Los días de mi mundo se repiten en este orden, sin huecos. Duna, Miro, Pala, Risco y otra vez Duna.', 'Hoy es §.'], ['Pala','Risco'],
  '¿Qué día será pasado mañana?', ['Duna','Miro'], 'Avanzar dos posiciones y volver al principio del ciclo.')
par('I06', ['En la ciudad de Taro, los faroleros usan botas verdes y los músicos usan botas lilas.', 'Nilo acaba de empezar a trabajar como §.'], ['farolero','músico'],
  '¿De qué color son las botas de trabajo de Nilo?', ['verde|verdes','lila|lilas'], 'Asignar el color del oficio.')
par('I07', ['En mi juego se empieza con diez puntos.', 'Una ficha de hielo resta tres y una de fuego suma tres.', 'En mi turno recogí solo una ficha de §.'], ['hielo','fuego'],
  '¿Con cuántos puntos termino el turno?', ['7|siete','13|trece'], 'Elegir el signo de la operación según el material.')
par('I08', ['En el valle de Ose, todos los mirlos son de cristal, salvo los nacidos en invierno, que son de barro.', 'Encontramos un mirlo de Ose.', 'Según el registro nació en §.'], ['invierno','verano'],
  '¿De qué material es el mirlo que encontramos?', ['barro','cristal'], 'Aplicar la excepción solo si corresponde.')
par('I09', ['Cada toril pertenece al clan Nara. Cada lepi pertenece al clan Dori.', 'Los Nara viven en cuevas y los Dori en torres.', 'Yun es un §.', 'Yun todavía vive con su clan.'], ['toril','lepi'],
  '¿En qué tipo de lugar vive Yun?', ['cueva|cuevas|caverna|cavernas','torre|torres'], 'Encadenar especie, clan y hábitat.')
par('I10', ['El ascensor de mi novela obedece al revés. Si oye «sube», baja un piso y si oye «baja», sube uno.', 'Estoy en el quinto piso y digo «§» una sola vez.'], ['sube','baja'],
  '¿En qué piso quedo?', ['4|cuatro|cuarto','6|seis|sexto'], 'Invertir la orden y actualizar el número de piso.')
par('I11', ['En el torneo de Beka, la hoja vence al agua, el agua al rayo y el rayo a la hoja.', 'Mi rival ha elegido §.'], ['agua','hoja'],
  '¿Qué elemento debo elegir para ganar esta ronda?', ['hoja','rayo'], 'Encontrar el elemento vencedor, en la dirección indicada.')
par('I12', ['En el archivo de Nima, los documentos con menos de ocho sellos van al cajón norte.', 'Los que tienen ocho o más van al cajón sur.', 'El acta de hoy tiene § sellos.'], ['siete','ocho'],
  '¿En qué cajón va el acta de hoy?', ['norte','sur'], 'Distinguir el umbral inclusive de su vecino inferior.')
par('I13', ['En la escuela de magos las capas son grises por defecto.', 'Si el alumno tiene un búho, su capa es blanca.', 'La regla de la corona tiene prioridad sobre todas las demás y obliga a usar capa negra.', 'Aro tiene un búho y § lleva corona.'], ['sí','no'],
  '¿De qué color debe ser la capa de Aro?', ['negra|negro','blanca|blanco'], 'Aplicar el orden de prioridad de las reglas.')
par('I14', ['En mi mapa, al este de Rima queda Lugo y al oeste queda Bori.', 'La brújula trucada intercambia el este y el oeste.', 'Desde Rima salimos hacia donde esa brújula indica §.'], ['este','oeste'],
  '¿A qué localidad nos dirigimos?', ['Bori','Lugo'], 'Invertir la indicación y consultar el mapa.')
par('I15', ['En la feria de Sila se intercambian tres plumas por una ficha y dos fichas por una concha.', 'He traído § plumas.', 'Las cambio todas por fichas y luego cambio todas las fichas por conchas.'], ['doce','dieciocho'],
  '¿Cuántas conchas consigo?', ['2|dos','3|tres'], 'Dividir el número inicial de plumas por seis.')
par('I16', ['El idioma de las nubes se lee de derecha a izquierda, palabra por palabra. «na» quiere decir sol y «vo» quiere decir mar.', 'Veo escrito «§».'], ['na vo','vo na'],
  '¿Cuál es la primera palabra en castellano al leer ese mensaje?', ['mar','sol'], 'Traducir el último término escrito.')
par('I17', ['Un robot de mi historia solo dice la verdad los días pares y siempre miente los impares.', 'Hoy es día §.', 'El robot dice que la caja está abierta.', 'La caja solo tiene dos estados, abierta o cerrada.'], ['12','13'],
  '¿En qué estado está realmente la caja?', ['abierta|abierto','cerrada|cerrado'], 'Aceptar o invertir la afirmación según la paridad.')
par('I18', ['En el teatro de Enda, cuando suena el gong, quien está en el escenario pasa al patio, quien está en el patio pasa al palco y quien está en el palco pasa al escenario.', 'Sira empieza en el §.', 'Suena el gong dos veces seguidas.'], ['escenario','patio'],
  '¿Dónde queda Sira después de esos dos sonidos?', ['palco','escenario'], 'Aplicar dos transiciones sucesivas.')
if (panel.length !== 72 || new Set(panel.map(h=>h.id)).size !== panel.length ||
    panel.some(h=>h.turnos.length<2 || h.turnos.length>5 || h.turnos.some(t=>t.includes('§')))) throw Error('Panel inválido')
export default panel
