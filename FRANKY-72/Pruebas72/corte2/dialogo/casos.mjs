// Cada fila expande a dos conversaciones independientes. En cada turno se
// sustituye {a|b} por a en la primera conversación y por b en la segunda.
export const casos = [];
const opt = (i, s) => s.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, (_, a, b) => i ? b : a);
function par(id, familia, turnos, A, B) {
  for (const [i, [meta, patron, tipo = 'dato']] of [A, B].entries())
    casos.push({id:id+(i?'b':'a'), bloque:id[0]==='C'?'cotidiano':'nuevo', familia, tipo,
                turnos:turnos.map(t=>opt(i,t)), meta, patron});
}

par('C01','encargo',[
  'A la vuelta del curro pasé por la tintorería. Mi chaqueta sigue allí.',
  'El abrigo de mi madre se lo dejé a {Rosa|Félix} en el portal.',
  '¿A quién le dejé el abrigo?'],
  ['Rosa','(?:(?:el abrigo )?(?:se )?lo dejaste )?(?:a )?rosa'],
  ['Félix','(?:(?:el abrigo )?(?:se )?lo dejaste )?(?:a )?felix']);
par('C02','mudanza',[
  'Tengo los vasos en una caja azul y los platos en una amarilla.',
  'Qué lío, acabo de pasar los vasos a la caja {roja|verde}.',
  '¿En qué caja van ahora los vasos?'],
  ['roja','(?:(?:los vasos )?(?:van|estan|quedaron) )?(?:en )?(?:la )?(?:caja )?roja'],
  ['verde','(?:(?:los vasos )?(?:van|estan|quedaron) )?(?:en )?(?:la )?(?:caja )?verde']);
par('C03','cambio de agenda',[
  'Íbamos a ir al dentista el martes.',
  'Al final nos hicieron un hueco para el {viernes|jueves}. El martes tengo peluquería.',
  '¿Cuándo vamos al dentista entonces?'],
  ['viernes','(?:(?:vamos al dentista|la cita (?:con el dentista )?es) )?(?:el )?viernes'],
  ['jueves','(?:(?:vamos al dentista|la cita (?:con el dentista )?es) )?(?:el )?jueves']);
par('C04','restricción y elección',[
  'De postre solo quedan flan y sorbete. El flan lleva huevo y el sorbete no.',
  'Clara quiere justo el postre que {no lleva|lleva} huevo. ¿Qué le sirvo?'],
  ['sorbete','(?:(?:sirvele|dale|le sirves|puedes servirle) )?(?:el )?sorbete'],
  ['flan','(?:(?:sirvele|dale|le sirves|puedes servirle) )?(?:el )?flan']);
par('C05','parentesco',[
  'Mi hermana es Violeta y mi prima es Elsa.',
  '{Violeta|Elsa} adoptó a Lucas el año pasado.',
  '¿Cómo se llama la madre de Lucas?'],
  ['Violeta','(?:(?:la madre de lucas )?(?:se llama|es) )?violeta'],
  ['Elsa','(?:(?:la madre de lucas )?(?:se llama|es) )?elsa']);
par('C06','reparto',[
  'Había doce empanadas en la bandeja cuando llegué.',
  'Entre los niños se comieron {cinco|ocho}. El resto quedó intacto.',
  '¿Cuántas empanadas sobraron?'],
  ['siete','(?:sobraron |quedaron )?(?:7|siete)(?: empanadas)?'],
  ['cuatro','(?:sobraron |quedaron )?(?:4|cuatro)(?: empanadas)?']);
par('C07','ubicación relativa',[
  'En la estantería de la cocina, el café está justo encima del azúcar y justo debajo del té.',
  '¿Qué hay justo {encima|debajo} del café?'],
  ['té','(?:justo encima del cafe )?(?:hay |esta )?(?:el )?te'],
  ['azúcar','(?:justo debajo del cafe )?(?:hay |esta )?(?:el )?azucar']);
par('C08','viaje',[
  'Desde Cádiz vamos en bus a Sevilla y allí pillamos el tren a Córdoba.',
  '¿En qué vamos {hasta Sevilla|de Sevilla a Córdoba}?'],
  ['autobús','(?:(?:hasta sevilla )?vais |van |vamos )?(?:en )?(?:bus|autobus|autocar)(?: hasta sevilla)?'],
  ['tren','(?:(?:de sevilla a cordoba )?vais |van |vamos )?(?:en )?tren(?: a cordoba)?']);
par('C09','intervalo',[
  'Entré al cine a las seis de la tarde. Ya estaban poniendo los anuncios.',
  'A las seis y {diez|veinte} en punto empezó la peli.',
  '¿Cuánto esperé dentro hasta que empezó?'],
  ['diez minutos','(?:esperaste )?(?:10|diez) (?:minutos|min)'],
  ['veinte minutos','(?:esperaste )?(?:20|veinte) (?:minutos|min)']);
par('C10','ausencia de atributo',[
  'Me prestaron una bici. Tiene cesta y dos luces.',
  '{El cuadro es negro|El sillín es negro}.',
  '¿De qué color es el cuadro de la bici?'],
  ['negro','(?:(?:el cuadro (?:de la bici )?)?es )?(?:de color )?negro'],
  ['falta el color del cuadro','(?:el color del cuadro(?: de la bici)?|de que color es el cuadro(?: de la bici)?)','ausente']);
par('C11','nombre no comunicado',[
  'He cambiado de piso y ya conozco a dos vecinos.',
  'El del tercero se llama Dani. {La del quinto se llama Ada|La del quinto estudia canto}.',
  '¿Cómo se llama la vecina del quinto?'],
  ['Ada','(?:(?:la vecina del quinto )?(?:se llama|es) )?ada'],
  ['falta el nombre de la vecina del quinto','(?:el nombre de la (?:vecina )?del quinto|como se llama la (?:vecina )?del quinto)','ausente']);
par('C12','homonimia',[
  'En mi equipo hay dos personas que se llaman Álex. Álex Gil vive en Burgos y Álex Paz en Lugo.',
  '¿Dónde vive {Álex Paz|Álex}?'],
  ['Lugo','(?:(?:alex paz )?vive )?(?:en )?lugo'],
  ['pregunta si es Gil o Paz','(?:gil (?:o|y) (?:alex )?paz|paz (?:o|y) (?:alex )?gil)','ambiguo']);
par('C13','planes provisionales',[
  'Me escribió Bruno por lo del picnic.',
  '{Me confirmó que trae pan|Dice que a lo mejor trae pan, pero aún no lo tiene claro}.',
  '¿Está confirmado que Bruno trae pan?'],
  ['sí','si(?: (?:esta confirmado(?: que bruno trae pan)?|bruno trae pan|lo confirmo))?|(?:bruno )?(?:confirmo que trae pan|trae pan)|esta confirmado'],
  ['el pan de Bruno sigue sin confirmar','(?:bruno|pan)','incierto']);
par('C14','destinatario',[
  'A Eva le compré una brújula y a Leo una cometa.',
  '{No cambié nada|Justo antes de dárselos, intercambié los regalos}.',
  '¿Qué recibió Leo?'],
  ['cometa','(?:(?:leo )?(?:recibio|se llevo) )?(?:una |la )?cometa'],
  ['brújula','(?:(?:leo )?(?:recibio|se llevo) )?(?:una |la )?brujula']);
par('C15','corrección y orden',[
  'La cola de la panadería era corta. Iba Ana, luego Luis y al final Paco.',
  '{Luis dejó pasar a Paco|Nadie cambió de sitio}.',
  '¿Quién quedó en segundo lugar?'],
  ['Paco','(?:(?:en )?segundo (?:lugar )?quedo )?paco(?: quedo (?:en )?segundo(?: lugar)?)?'],
  ['Luis','(?:(?:en )?segundo (?:lugar )?quedo )?luis(?: quedo (?:en )?segundo(?: lugar)?)?']);
par('C16','negativa',[
  'Al cumpleaños invité a Joel y a Mar.',
  '{Mar|Joel} dijo que no podía venir. La otra persona sí vino.',
  '¿Quién vino al cumpleaños?'],
  ['Joel','(?:vino )?joel(?: vino(?: al cumpleanos)?)?'],
  ['Mar','(?:vino )?mar(?: vino(?: al cumpleanos)?)?']);

par('N01','juego de faros',[
  'Jugamos al Faro Ciego. Con niebla se gana tocando la campana y sin niebla se gana apagando el farol.',
  'En esta ronda {hay mucha niebla|no hay niebla}.',
  '¿Cómo gano esta ronda?'],
  ['tocar la campana','(?:(?:ganas |puedes ganar )?tocando|(?:debes |tienes que |hay que )?tocar|toca) la campana'],
  ['apagar el farol','(?:(?:ganas |puedes ganar )?apagando|(?:debes |tienes que |hay que )?apagar|apaga) el farol']);
par('N02','archivo de ecos',[
  'En el archivo de ecos, cada voz ronca recibe una marca lunar. Las voces sin marca se guardan en la torre.',
  'Las grabaciones con marca lunar se llevan al sótano. No se usan otras marcas.',
  'La voz de Tula {es ronca|no es ronca y está sin marcar}. ¿Adónde va su grabación?'],
  ['sótano','(?:(?:la grabacion )?(?:va|se lleva|se guarda) )?(?:al |en el |el )?sotano'],
  ['torre','(?:(?:la grabacion )?(?:va|se lleva|se guarda) )?(?:a la |en la |la )?torre']);
par('N03','torneo de cometas',[
  'En el torneo de cometas, se clasifica solo quien sube más de treinta metros.',
  'Si hay empate en altura, gana quien tenga la cola más larga.',
  'El vuelo de Iria llegó a {treinta|treinta y un} metros. ¿Se clasifica Iria?'],
  ['no se clasifica','no(?: (?:iria )?no se clasifica| se clasifica)?|iria no se clasifica'],
  ['se clasifica','si(?: (?:iria )?se clasifica)?|(?:iria )?se clasifica']);
par('N04','sello por excepción',[
  'En la aduana del hielo todo trineo recibe un sello circular salvo los que llevan sal. A esos les toca uno cuadrado.',
  'El de Uma lleva {solo mantas|mantas y sal}.',
  '¿Qué forma tiene el sello de Uma?'],
  ['circular','(?:(?:el sello (?:de uma )?)?es )?(?:un sello )?(?:circular|redondo|un circulo|de forma circular)'],
  ['cuadrado','(?:(?:el sello (?:de uma )?)?es )?(?:un sello )?(?:cuadrado|un cuadrado|de forma cuadrada)']);
par('N05','lenguaje de percusión',[
  'En un teatro de sombras damos las entradas a golpes de tambor. Dos golpes seguidos llaman al dragón y tres al búho.',
  'Oigo {dos|tres} golpes seguidos.',
  '¿A quién le toca salir?'],
  ['dragón','(?:(?:le toca salir|sale) )?(?:al |el )?dragon'],
  ['búho','(?:(?:le toca salir|sale) )?(?:al |el )?buho']);
par('N06','cartografía invertida',[
  'Los buzos de Nácar dibujan el sur arriba, el norte abajo, el este a la izquierda y el oeste a la derecha.',
  'En su plano, el pecio queda a la {izquierda|derecha} de la boya.',
  '¿En qué punto cardinal está el pecio respecto de la boya?'],
  ['este','(?:(?:el pecio )?esta )?(?:al |el )?este(?: de la boya)?'],
  ['oeste','(?:(?:el pecio )?esta )?(?:al |el )?oeste(?: de la boya)?']);
par('N07','regla de inversión',[
  'En el trueque de Luma, una concha vale tres semillas y una pluma vale dos conchas.',
  'Solo llevo {una pluma|dos plumas} y quiero obtener semillas a cambio.',
  '¿Cuántas semillas me dan en total?'],
  ['seis','(?:te dan )?(?:6|seis)(?: semillas)?'],
  ['doce','(?:te dan )?(?:12|doce)(?: semillas)?']);
par('N08','grafo de túneles',[
  'En la mina hay dos rutas de ida. La de cobre une el pozo con la gruta y luego con el lago. La de cuarzo une el pozo con la sala y luego con el lago.',
  'Hoy cerraron por completo la ruta de {cobre|cuarzo}.',
  'Saliendo del pozo hacia el lago, ¿por qué lugar intermedio pasaré?'],
  ['sala','(?:pasaras )?(?:por )?(?:la )?sala'],
  ['gruta','(?:pasaras )?(?:por )?(?:la )?gruta']);
par('N09','prioridad de señales',[
  'En el dirigible una luz roja pide aterrizar y una azul pide ascender. Si se encienden ambas manda la {azul|roja}.',
  'Ahora mismo lucen las dos.',
  '¿Qué maniobra ordenan?'],
  ['ascenso','(?:ordenan )?(?:ascender|subir|(?:un |el )?ascenso)'],
  ['aterrizaje','(?:ordenan )?(?:aterrizar|(?:un |el )?aterrizaje)']);
par('N10','prueba de origen',[
  'En la isla de Tis hay una cantera y un arrecife. Cada gema procede de uno de esos dos lugares.',
  'Las gemas de la cantera son siempre opacas y las del arrecife siempre transparentes.',
  'Encontré una gema {opaca|transparente}. ¿De dónde procede?'],
  ['cantera','(?:(?:la gema )?(?:procede|viene|es) )?(?:de )?(?:la )?cantera'],
  ['arrecife','(?:(?:la gema )?(?:procede|viene|es) )?(?:del |el )?arrecife']);
par('N11','ciclo',[
  'El calendario de los isleños repite sin pausa estos días en este orden. Bruma, Vela, Coral y vuelta a Bruma.',
  'Hoy es {Vela|Coral}.',
  '¿Qué día será pasado mañana?'],
  ['Bruma','(?:pasado manana )?(?:sera )?bruma'],
  ['Vela','(?:pasado manana )?(?:sera )?vela']);
par('N12','campo ausente',[
  'La sonda Nilo recoge esporas. Su cápsula de repuesto pesa cuatro kilos.',
  '{La cápsula principal pesa tres kilos|La cápsula principal está lacrada}.',
  '¿Cuánto pesa la cápsula principal?'],
  ['tres kilos','(?:(?:la capsula principal )?pesa )?(?:tres|3) (?:kg|kilos|kilogramos)'],
  ['falta el peso de la cápsula principal','(?:el peso de la capsula principal|cuanto pesa la capsula principal)','ausente']);
par('N13','nombre repetido',[
  'Dos barcos de la expedición se llaman Alba. El Alba de vapor va a Lima y el Alba de vela a Callao.',
  '¿Cuál es el destino del {Alba|Alba de vela}?'],
  ['pregunta si es el de vapor o el de vela','(?:vapor (?:o|y) (?:el )?(?:alba )?(?:de )?vela|vela (?:o|y) (?:el )?(?:alba )?(?:de )?vapor)','ambiguo'],
  ['Callao','(?:(?:el alba de vela )?va |(?:el destino (?:del alba de vela )?)?es )?(?:a )?(?:el )?callao']);
par('N14','ruido instrumental',[
  'El sensor de la cueva {insinúa que hay cuarzo, aunque falta verificarlo|ha confirmado sin margen de error la presencia de cuarzo}.',
  '¿Está confirmado que hay cuarzo en la cueva?'],
  ['cuarzo sin confirmar','(?:cuarzo|sensor)','incierto'],
  ['sí','si(?: (?:esta confirmado(?: que hay cuarzo(?: en la cueva)?)?|hay cuarzo(?: en la cueva)?|lo confirmo el sensor))?|esta confirmado|hay cuarzo(?: en la cueva)?']);
par('N15','dependencia en cadena',[
  'Para abrir el vivero hay que encender la lámpara. Para encenderla hay que girar una llave. La llave está en manos de quien ganó la carrera de caracoles.',
  'En la carrera, {Sira|Omar} llegó primero y {Omar|Sira} después.',
  '¿A quién le pido la llave del vivero?'],
  ['Sira','(?:pidele (?:la llave )?)?(?:a )?sira'],
  ['Omar','(?:pidele (?:la llave )?)?(?:a )?omar']);
par('N16','orientación y estado',[
  'La veleta del observatorio apunta al norte. Cada vez que suena el gong gira un cuarto de vuelta en sentido horario.',
  'Ha sonado {una vez|tres veces}.',
  '¿Hacia dónde apunta ahora?'],
  ['este','(?:(?:la veleta )?apunta )?(?:hacia el |al |el )?este'],
  ['oeste','(?:(?:la veleta )?apunta )?(?:hacia el |al |el )?oeste']);
