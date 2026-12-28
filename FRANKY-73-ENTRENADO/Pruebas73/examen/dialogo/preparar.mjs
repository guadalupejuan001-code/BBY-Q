// Las variantes comparten el contexto y la pregunta. Cada frase intermedia es un turno independiente.
const casos = []
function grupo(tema, contexto, opciones, cierres, pregunta, duda) {
  const n = casos.length / 3 + 1
  for (let i = 0; i < 3; i++) {
    casos.push({
      id: String(n).padStart(2,'0') + 'abc'[i],
      dominio: n <= 12 ? 'cotidiano' : 'inventado', tema,
      turnos: [...contexto, ...cierres[i], pregunta],
      opciones, correcta: opciones[i] ?? null, motivoControl: i === 2 ? duda : null
    })
  }
}
grupo('recogida', ['Esta tarde a Vera la recoge del cole su abuelo, Ramón.', 'Inés también se ofreció a ir.'],
 ['Ramón','Inés'], [
 ['Al final él sí llega a tiempo y ella se va a trabajar.'],
 ['Él se ha quedado sin coche. Al final va ella.'],
 ['La profe me dice que solo irá uno de los dos. Todavía no sabe quién.']
 ], 'Entonces, ¿quién va a por Vera?', 'Falta elegir entre las dos personas.')
grupo('táper', ['Puse el arroz en el táper azul y la sopa en el verde.', 'Voy a llevarme el arroz al trabajo.'],
 ['azul','verde'], [
 ['Acabo de mirar y cada cosa sigue donde la dejé.'],
 ['Uy, al contártelo te he dicho los colores al revés.'],
 ['Me han cambiado el arroz de táper y no he visto en cuál lo han puesto.']
 ], '¿De qué color es el que me llevo?', 'El nuevo recipiente no está identificado.')
grupo('cambio de cita', ['Me dieron hora en la peluquería para el lunes.', 'También tenían un hueco el jueves.'],
 ['lunes','jueves'], [
 ['Me he quedado con la primera cita.'],
 ['Les he dicho que me pasen al segundo día y me lo han confirmado.'],
 ['Me anularon la del lunes y sigo esperando que me den otra.']
 ], '¿Qué día tengo la cita, entonces?', 'La alternativa no está confirmada.')
grupo('parada', ['En la línea de bus, después de Robles viene Mercado y luego Alameda.', 'Acabo de subir en Robles.'],
 ['Mercado','Alameda'], [
 ['Me bajo en la que viene.'],
 ['La que viene me la salto, me bajo en la siguiente.'],
 ['Voy a bajarme en una de las dos próximas paradas, aún no sé en cuál.']
 ], '¿Cómo se llama la parada donde me bajo?', 'No se ha elegido parada.')
grupo('encargo', ['Mi hermano me ha pedido pan y mi vecina, café.', 'Solo me queda un recado.'],
 ['pan','café'], [
 ['Ya le he llevado lo suyo a la vecina.'],
 ['Ya le he llevado lo suyo a mi hermano.'],
 ['Uno ya está hecho, pero no me acuerdo de cuál.']
 ], '¿Qué me falta comprar?', 'Se desconoce el recado terminado.')
grupo('maleta', ['Mi maleta se quedó en Bilbao y la de Sara en Vigo.', 'Las dos estamos en León.'],
 ['Bilbao','Vigo'], [
 ['Yo sigo esperando que traigan la mía de allí.'],
 ['Perdona, la mía es la que te dije que era de Sara y al revés.'],
 ['Nos dicen que han llevado ambas a otro almacén, pero no nos dan la dirección.']
 ], '¿En qué ciudad está ahora mi maleta?', 'Se ignora la ciudad del nuevo almacén.')
grupo('llaves', ['Al entrar dejé las llaves en la repisa.', 'Luego fui hasta el escritorio.'],
 ['repisa','escritorio'], [
 ['Las gafas sí me las llevé conmigo, las llaves ni las toqué.'],
 ['Me traje también las llaves y las dejé encima de ese mueble.'],
 ['Después las guardó mi pareja sin decirme dónde.']
 ], '¿Dónde están las llaves ahora?', 'Se desconoce el último lugar donde quedaron las llaves.')
grupo('concierto', ['Para el concierto nos dejaban elegir entre grada y pista.', 'A Julia le apetecía la grada y a mí la pista.'],
 ['grada','pista'], [
 ['Al final compré dos entradas para donde quería ella.'],
 ['Al final compré dos entradas para donde quería yo.'],
 ['Mi primo nos compró las dos y aún no nos ha dicho dónde nos tocan.']
 ], '¿En qué zona vamos a estar?', 'Las preferencias no determinan la compra.')
grupo('plantas', ['En el balcón tengo albahaca y en la cocina, menta.', 'He regado solo una de las dos.'],
 ['albahaca','menta'], [
 ['La de dentro sigue seca, me falta esa.'],
 ['La de fuera sigue seca, me falta esa.'],
 ['Las dos tienen la tierra húmeda por la lluvia de ayer y ya no recuerdo cuál fue.']
 ], '¿Cuál he regado yo?', 'No hay evidencia que distinga la planta regada.')
grupo('turno', ['Hoy abre la tienda Nerea y mañana le toca a Bruno.', 'La encargada acaba de llamar.'],
 ['Nerea','Bruno'], [
 ['Dice que para abrir se mantiene el reparto tal cual.'],
 ['Dice que esos dos se cambian los días de apertura.'],
 ['Dice que ha puesto a otra persona a abrir hoy y no me ha dicho el nombre.']
 ], '¿Quién abre hoy?', 'La sustitución es anónima.')
grupo('sobremesa', ['Pedimos una tarta de limón y otra de queso.', 'De la primera quedaba un trozo y de la segunda también.'],
 ['limón','queso'], [
 ['Me comí el de la segunda y guardé el otro.'],
 ['Me comí el de la primera y guardé el otro.'],
 ['Guardé uno para mañana y me comí el otro, pero ya no los distingo.']
 ], '¿De qué es el trozo que guardé?', 'No se identifica el trozo que sobró.')
grupo('viaje', ['Tengo un billete de ida a Lugo y otro de vuelta a Cádiz.', 'Voy con la bici.'],
 ['Lugo','Cádiz'], [
 ['Acabo de subir al tren de ida.'],
 ['La ida fue ayer. Ya estoy en el tren de vuelta.'],
 ['Me he equivocado y he subido a un tren que hace otra ruta. No conozco el destino.']
 ], '¿A qué ciudad va el tren en el que estoy?', 'El tren equivocado no tiene destino indicado.')
grupo('depósitos', ['En Zeria guardamos el trumo en Darel y la fisa en Gomar.', 'Con el temporal nos tocó mover cosas.'],
 ['Darel','Gomar'], [
 ['Solo movimos la fisa. El trumo se quedó en su sitio.'],
 ['El trumo y la fisa intercambiaron sus lugares.'],
 ['El trumo salió en una barca y se perdió su rastro.']
 ], '¿En qué lugar está ahora el trumo?', 'Se perdió el rastro del trumo.')
grupo('jerga', ['Los yunes decían «melco» para saludar y «sular» para despedirse.', 'Desde la reforma hablan un poco distinto.'],
 ['melco','sular'], [
 ['El saludo sigue igual. Lo que cambió fue la despedida.'],
 ['Ahora al llegar dicen lo que antes decían al irse, y viceversa.'],
 ['Han inventado un saludo nuevo que aún no he oído.']
 ], 'Acabo de llegar a su casa, ¿qué palabra usan ahora para saludar?', 'No se ha dado la palabra nueva.')
grupo('relevo', ['En la nave Otil, Parel manda la ronda y Zunia lleva el mapa.', 'Solo quien manda la ronda puede tocar el jorbe.'],
 ['Parel','Zunia'], [
 ['Han cambiado de mapa pero mantienen sus funciones.'],
 ['Justo ahora se han intercambiado las funciones.'],
 ['Acaban de nombrar a alguien de otra nave para mandar la ronda.']
 ], '¿Quién puede tocar el jorbe ahora?', 'Falta el nombre de quien manda.')
grupo('piedras', ['Una luma al sol se vuelve turquesa y a la sombra, violeta.', 'Esta mañana puse una al sol.'],
 ['turquesa','violeta'], [
 ['La cambié de mesa, pero sigue a pleno sol.'],
 ['La he pasado a la sombra. Ya ha cambiado de color.'],
 ['Una amiga se la ha llevado y no sé si le da el sol.']
 ], '¿De qué color está ahora esa luma?', 'Se ignora la exposición actual.')
grupo('mensajería', ['Los drenes llevan los mensajes de Ubra a Pindo y los de Celo a Naris.', 'Mi mensaje iba a salir de Ubra.'],
 ['Pindo','Naris'], [
 ['Cambié el papel, pero salió de donde estaba previsto.'],
 ['Rectifico, al final lo envié desde Celo.'],
 ['Lo mandó otro dren y no quedó constancia del origen ni del destino.']
 ], '¿A qué sitio va mi mensaje?', 'No se conoce el origen real.')
grupo('semillas', ['En el huerto de Sena, las semillas de vilo dan coras y las de mepo dan linces verdes.', 'En mi maceta había sembrado vilo.'],
 ['coras','linces verdes'], [
 ['Cambié de maceta sin tocar las semillas.'],
 ['Saqué todas esas semillas y puse las de mepo en su lugar.'],
 ['Se vació la maceta y alguien la sembró de nuevo sin dejar etiqueta.']
 ], '¿Qué va a brotar en mi maceta?', 'No se ha indicado la nueva semilla.')
grupo('carrera', ['En la carrera de nufos, Bire iba primero y Talo segundo.', 'No había más participantes.'],
 ['Bire','Talo'], [
 ['Al final aceleraron los dos pero entraron en ese orden.'],
 ['En la meta el que venía detrás pasó al otro y se quedó delante.'],
 ['La foto de llegada se ha perdido y nadie vio quién cruzó antes.']
 ], '¿Cómo se llama el nufo que ganó?', 'Falta el orden de llegada.')
grupo('campanas', ['Un golpe en el drom avisa de niebla y dos seguidos, de granizo.', 'Desde el muelle creí oír un golpe.'],
 ['niebla','granizo'], [
 ['Me corrigieron la hora, pero confirmaron que solo sonó una vez.'],
 ['Me corrigieron los del faro, fueron dos golpes seguidos.'],
 ['Una grabación marca uno y otra marca dos. No sabemos cuál falla.']
 ], '¿De qué nos avisaban?', 'Las grabaciones discrepan.')
grupo('moneda', ['En Torvia se paga con lures de día y con tefos de noche.', 'Pensaba comprar una frola por la mañana.'],
 ['lures','tefos'], [
 ['Lo he retrasado hasta el mediodía.'],
 ['Me he entretenido y ya es de noche. Voy a comprarla ahora.'],
 ['El pedido se cobrará cuando llegue y nadie sabe a qué hora será.']
 ], '¿Con qué moneda me toca pagar la frola?', 'No se sabe si se cobra de día o de noche.')
grupo('gremios', ['En la isla de Ema, los del gremio Sovan llevan una pluma y los del gremio Retil, una concha.', 'Nilo llevaba una pluma en la solapa.'],
 ['Sovan','Retil'], [
 ['Estrenó otra pluma y confirmó que sigue en su gremio.'],
 ['Esta mañana pasó al otro gremio y cambió la pluma por una concha.'],
 ['Ha dejado su gremio y se ha ido a uno recién fundado del que no sé el nombre.']
 ], '¿Cómo se llama el gremio de Nilo ahora?', 'El gremio nuevo carece de nombre conocido.')
grupo('brújula', ['La aguja de una sema apunta al este cuando suena y al oeste cuando calla.', 'La mía estaba en silencio.'],
 ['este','oeste'], [
 ['Le he dado cuerda y ya suena.'],
 ['La hice sonar un rato pero se ha vuelto a callar.'],
 ['La dejé en otra sala y desde aquí no sé si sigue callada o suena.']
 ], '¿Hacia dónde apunta ahora la aguja de mi sema?', 'Falta el estado sonoro actual.')
grupo('archivo', ['En el archivo de Iri, el tomo de Yeda se llama «Faren» y el de Omu, «Tiril».', 'Anoté que me prestaban el de Yeda.'],
 ['Faren','Tiril'], [
 ['Rectifico el día del préstamo, fue ayer. Lo del tomo estaba bien.'],
 ['Me confundí al apuntarlo, me prestaron el de Omu.'],
 ['He encontrado otro recibo que dice Omu y no puedo saber cuál de los dos registros es correcto.']
 ], '¿Cuál es el título del tomo que me prestaron?', 'Los registros discrepan.')
if (casos.length !== 72) throw Error('Faltan casos')
console.log(JSON.stringify(casos,null,2))
