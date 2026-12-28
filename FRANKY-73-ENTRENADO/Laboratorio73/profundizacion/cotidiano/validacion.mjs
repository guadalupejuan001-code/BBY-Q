// Historias redactadas por separado. Jamás se importan desde entrenar.mjs.
// Dos preguntas con valor y una laguna por historia. La pregunta opcional
// es otro turno del usuario y no forma parte de las premisas.
export const casos=[]
function trio(id,turnos,...consultas){
 for(const [pregunta,valor,previa] of consultas)casos.push({id,turnos,pregunta,valor,previa})
}
trio('encomienda',['La enfermera entregó un ramo de lilas a Matías.','Matías entregó la revista a Elia.'],
 ['¿Quién recibió un ramo de lilas?','Matías'],['¿A quién entregó Matías la revista?','Elia'],['¿Qué le dio Elia a Matías?',null])
trio('estantería',['Dejé las pilas en la balda inferior y las tijeras en la superior.','Fui al parque a leer.'],
 ['¿Dónde están las pilas?','balda inferior'],['¿Y en la superior?','tijeras','¿Qué dejé en la balda inferior?'],['¿Dónde están los alicates?',null])
trio('artistas',['Mario compone boleros.','Rita compone valses.','La actuación empieza tarde.'],
 ['¿Me recuerdas qué compone Mario?','boleros'],['¿Y ella?','valses','¿Qué compone Mario?'],['¿Qué canta Rita?',null])
trio('mudanza',['Guardé la guitarra en el sótano.','Después la trasladé a la azotea.','El teclado se quedó en la sala.'],
 ['¿En qué lugar está la guitarra?','azotea'],['¿Dónde quedó el teclado?','sala'],['¿Quién trasladó el teclado?',null])
trio('tienda',['Emilia vende limonada los viernes y Ramiro, pasteles los sábados.'],
 ['¿Quién vende los sábados?','Ramiro'],['¿Qué vende Emilia?','limonada'],['¿Qué vende Ramiro el domingo?',null])
trio('cena',['El domingo voy a cenar con Amparo en la taberna.','El lunes voy a almorzar con Germán en la cantina.'],
 ['¿Con quién ceno el domingo?','Amparo'],['¿Dónde almuerzo con Germán?','cantina'],['¿Dónde ceno con Germán?',null])
trio('gustos',['A Pilar le encanta el jazz y a Marcelo el flamenco.'],
 ['¿Qué prefiere Marcelo?','flamenco'],['¿A quién le gusta el jazz?','Pilar'],['¿Qué le gusta a Lourdes?',null])
trio('instrumentos',['Carmela toca la viola.','Ricardo toca la trompeta.','Carmela y Ricardo intercambiaron los instrumentos.'],
 ['¿Qué toca Ricardo ahora?','viola'],['¿Y Carmela?','trompeta','¿Qué toca Ricardo?'],['¿Qué toca Araceli?',null])
trio('ciudades',['Severino viaja desde Rosario hasta Salta.','Celia viaja desde Salta hasta Rosario.'],
 ['¿Desde dónde viaja Celia?','Salta'],['¿Adónde viaja Celia?','Rosario'],['¿A qué hora sale Severino?',null])
trio('identidad',['Mi loro se llama Pirata y mi tortuga se llama Turbo.'],
 ['¿Cuál es el nombre de mi tortuga?','Turbo'],['¿Y el loro?','Pirata','¿Cómo se llama la tortuga?'],['¿Cómo se llama mi canario?',null])
trio('homónimos',['Leo Moya trabaja en Segovia.','Leo Torres trabaja en Zamora.'],
 ['¿En qué ciudad trabaja Leo Torres?','Zamora'],['¿Dónde trabaja Leo Moya?','Segovia'],['¿Dónde trabaja Leo?',null])
trio('materiales',['El marco del cuadro es de nogal.','El marco de la ventana es de aluminio.'],
 ['¿De qué está hecho el marco de la ventana?','aluminio'],['¿Qué material tiene el marco del cuadro?','nogal'],['¿De qué material es el marco?',null])
trio('coincidencia',['Tatiana le prestó la tablet a Guillermo.','Guillermo le prestó el móvil a Tatiana.'],
 ['¿Qué prestó Guillermo a Tatiana?','móvil'],['¿Quién le prestó la tablet a Guillermo?','Tatiana'],['¿Qué le prestó Guillermo a Eva?',null])
trio('pronombre',['Mi chaleco es gris.','Mi chaqueta es blanca.','La he pintado de azul.'],
 ['¿Qué color tiene la chaqueta?','azul'],['¿De qué color es el chaleco?','gris'],['¿De qué material es el chaleco?',null])
trio('hora',['El autobús llega a las seis y el barco llega a las diez.','A las siete llega Juan.'],
 ['¿A qué hora llega el barco?','diez'],['¿Cuándo llega el autobús?','seis'],['¿Cuándo sale el barco?',null])
trio('anonimato',['Una amiga de Julia me llevó a Murcia.','No recuerdo su nombre.','Lidia llegó a Granada el lunes.'],
 ['¿A dónde llegó Lidia?','Granada'],['¿Qué día llegó Lidia?','lunes'],['¿Cómo se llama la amiga de Julia?',null])
trio('retirada',['El delantal estaba en el armario.','Lo saqué.','El babero está en la mesa.','Las servilletas están en el cajón.'],
 ['¿Dónde están las servilletas?','cajón'],['¿Dónde está el babero?','mesa'],['¿Dónde está ahora el delantal?',null])
trio('selección',['Hay una jarra alta con zumo y otra baja con batido.','Voy a elegir la baja.'],
 ['¿Qué voy a tomar?','batido'],['¿Qué hay en la alta?','zumo'],['¿Quién preparó el batido?',null])
trio('relevo',['Micaela trabajó en Lima.','Ella preparó un informe en el hotel.','Marcial preparó el discurso en casa.'],
 ['¿Qué preparó Micaela?','informe'],['¿Dónde preparó Marcial el discurso?','casa'],['¿En qué mes trabajó Micaela?',null])
trio('descripción',['Agustina compró un reloj antiguo en Lisboa.','Joaquín compró un reloj nuevo en Portimão.'],
 ['¿Quién adquirió el reloj antiguo?','Agustina'],['¿En qué ciudad compró Joaquín el reloj?','Portimão'],['¿Quién compró el reloj de oro?',null])
