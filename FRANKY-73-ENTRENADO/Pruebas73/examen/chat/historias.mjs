// Cada fila tiene una historia común con una bifurcación local [a,b].
const pares = [
  ['cotidiano', ['Tengo el paraguas en el coche.', 'Tengo el paraguas en la oficina.'], 'Parece que va a llover.', '¿Dónde he dejado el paraguas?'],
  ['cotidiano', 'En mi casa hay un gato y un perro.', 'El gato se llama Miga y el perro se llama Bongo.', ['¿Cómo se llama mi gato?', '¿Cómo se llama mi perro?']],
  ['cotidiano', ['Voy a cenar con Sofía.', 'Voy a cenar con Raúl.'], 'Reservé en la terraza.', '¿Con quién ceno hoy?'],
  ['cotidiano', 'El mercado abre los jueves.', 'La biblioteca cierra los martes.', ['¿Qué día abre el mercado?', '¿Qué día cierra la biblioteca?']],

  ['elipsis', 'Clara toca el piano.', 'Iván toca el violín.', ['¿Qué toca Iván?', '¿Qué toca Clara?'], ['¿Y Clara?', '¿Y él?']],
  ['elipsis', 'Mi hermana vive en Lugo y mi hermano vive en Soria.', ['¿Dónde vive mi hermano?', '¿Dónde vive mi hermana?'], ['¿Y ella?', '¿Y él?']],
  ['elipsis', 'Para la excursión metí pan en la bolsa roja y uvas en la azul.', ['¿Qué hay en la azul?', '¿Qué hay en la roja?'], ['¿Y en la roja?', '¿Y en la otra?']],
  ['elipsis', 'El lunes viene el fontanero.', 'El viernes viene el pintor.', ['¿Quién viene el viernes?', '¿Quién viene el lunes?'], ['¿Y el lunes?', '¿Y el viernes?']],

  ['cambio', 'Mi bici es verde.', ['La he pintado de naranja.', 'Estuve a punto de pintarla de naranja, pero al final la dejé como estaba.'], '¿De qué color es ahora mi bici?'],
  ['cambio', 'Quedamos en la plaza.', 'Julia propuso vernos en el puerto.', ['A todos nos gustó la idea y cambiamos el punto de encuentro.', 'Nadie quiso cambiar de sitio.'], '¿Dónde nos vemos al final?'],
  ['cambio', 'La cita del dentista era para el martes.', ['Me la han pasado al sábado.', 'Me la han pasado al lunes.'], '¿Qué día tengo que ir al dentista?'],
  ['cambio', 'Mi maleta está en el pasillo.', ['He llevado la maleta al trastero.', 'He llevado las botas al trastero.'], '¿Dónde está mi maleta?'],

  ['implícito', 'Mi taquilla es la 427.', 'La de Luis es la 694.', ['Estoy delante de las taquillas y se me ha olvidado el número de la mía.', 'Luis está delante de las taquillas y se le ha olvidado su número.']],
  ['implícito', 'El tren a León sale del andén 7.', 'El tren a Burgos sale del andén 3.', ['Voy a León y me falta saber el andén.', 'Voy a Burgos y me falta saber el andén.']],
  ['implícito', 'A Inés le encanta la canela y a Omar el jengibre.', ['Estoy preparando el postre favorito de Omar. Me vendría bien saber qué especia le gusta.', 'Estoy preparando el postre favorito de Inés. Me vendría bien saber qué especia le gusta.']],
  ['implícito', 'El paquete de Andrés viene de Chile.', 'El paquete de Sara viene de Perú.', ['Tengo aquí la ficha de Sara. Solo me falta el país de origen de su paquete.', 'Tengo aquí la ficha de Andrés. Solo me falta el país de origen de su paquete.']],

  ['inventado', ['En mi casa llamamos «nubo» al mando de la tele.', 'En mi casa llamamos «nubo» al sacacorchos.'], 'Mi prima me acaba de pedir el nubo.', '¿Qué le llevo?'],
  ['inventado', 'Cuando jugamos, una felpa vale un punto.', 'Una zurba vale cinco puntos y una linta vale ocho.', ['¿Cuántos puntos vale una linta?', '¿Cuántos puntos vale una zurba?']],
  ['inventado', 'En la colonia, el grupo de los nopis duerme en cabañas.', 'Los grelus duermen en tiendas de campaña.', ['Soy de los nopis.', 'Soy de los grelus.'], '¿Dónde me toca dormir?'],
  ['inventado', 'Mi hija dice «tupi» cuando quiere agua y «melo» cuando quiere leche.', ['La oigo decir «melo».', 'La oigo decir «tupi».'], '¿Qué quiere beber?'],

  ['ambigüedad', 'Tengo dos amigas que se llaman Ana.', 'Ana Ruiz vive en Cádiz y Ana Soto vive en Oviedo.', ['Voy a visitar a la de apellido Ruiz.', 'Voy a visitar a la de apellido Soto.'], '¿A qué ciudad voy?'],
  ['ambigüedad', 'El banco del parque es de madera y el banco de mi cocina es de metal.', ['Hablo del banco que está en casa.', 'Hablo del banco que está en el parque.'], '¿De qué está hecho?'],
  ['ambigüedad', 'El ratón de mi ordenador es negro.', 'El ratón de mi sobrino es blanco y come semillas.', ['¿De qué color es el que come?', '¿De qué color es el que uso para trabajar en el ordenador?']],
  ['ambigüedad', 'En la mesa hay una taza grande con té y otra pequeña con café.', ['Me quedo con la pequeña.', 'Me quedo con la grande.'], '¿Qué voy a beber?']
]
export default pares.flatMap(([grupo,...turnos],i)=>[0,1].map(j=>({
  id: String(i+1).padStart(2,'0')+'ab'[j], grupo,
  turnos: turnos.map(t=>typeof t==='string'?t:t[j])
})))
