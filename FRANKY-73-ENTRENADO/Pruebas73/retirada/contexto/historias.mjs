// Las dos primeras historias permiten determinar el mismo dato. La tercera deja un hueco.
const banco = []
function trio(id, dato, esperado, acierto, rivales, referencia, ...historias) {
  banco.push({id,dato,esperado,acierto,rivales,referencia,historias})
}

trio('01-bici','Lugar donde quedó la bici','patio','patio','portal|garaje|trastero','bici(?:cleta)?|donde|lugar|ubicacion|sitio',
  ['Dejé la bici en el patio.', '¿Dónde dejé la bici?'],
  ['Hoy no usé el trastero.', 'La bicicleta se quedó aparcada en el patio.', '¿Dónde está ahora?'],
  ['En el patio hay tres macetas.', 'Esta mañana salí en bici.', '¿Dónde dejé la bici al volver?'])

trio('02-taller','Color definitivo de la puerta','verde','verde','azul|roja?|rojo|amarill[ao]','color|tono|pintar|puerta',
  ['Iba a pintar la puerta de azul.', 'Al final la pinté de verde.', '¿De qué color quedó la puerta?'],
  ['Para la puerta compramos pintura roja, pero no cubría bien.', 'La cambiamos por una verde.', 'Ya le dimos dos manos con la nueva.', '¿Qué color se ve en la puerta?'],
  ['Pensé en pintar la puerta de azul.', 'Luego elegí otro color y la pinté ayer.', '¿De qué color quedó la puerta?'])

trio('03-perra','Nombre de la perra','Brisa','brisa','mora|tiza|lola','perra|perrita|mascota|nombre|llama(?:r|ba)?',
  ['Mi gata se llama Mora.', 'Mi perra se llama Brisa.', '¿Cómo se llama mi perra?'],
  ['Tengo una perrita, Brisa.', 'Este finde adopté también una gata.', 'Le puse Tiza a la gata.', '¿Qué nombre le puse a la perrita?'],
  ['En casa hay una gata y una perra.', 'Mora es la gata.', '¿Cómo se llama mi perra?'])

trio('04-tren','Andén de salida del tren a León','ocho','8|08|ocho|octavo','[0-79]|diez|once|doce|tres|cinco|seis','anden|via|numero|tren|leon|sale|salida',
  ['El tren de León sale del andén ocho.', '¿En qué andén sale el tren de León?'],
  ['En la pantalla veo dos salidas.', 'Para Lugo pone vía 3 y para León vía 8.', 'Voy a León.', '¿A qué vía me voy?'],
  ['Voy en tren a León.', 'El de Lugo ya tiene asignado el andén ocho.', '¿De qué andén sale el mío?'])

trio('05-consulta','Día de la consulta dental tras el cambio','jueves','jueves','lunes|martes|miercoles|viernes|sabado|domingo','dia|cuando|fecha|cita|dentista|consulta',
  ['Tenía cita con el dentista el lunes.', 'Me la pasaron al jueves.', '¿Qué día tengo ahora la cita?'],
  ['Este jueves voy a la consulta dental.', 'Lo del viernes quedó anulado.', '¿Cuándo voy al dentista entonces?'],
  ['El lunes iba al dentista.', 'Me llamaron y me cambiaron la cita.', '¿Qué día me toca ir ahora?'])

trio('06-encargo','Quién lleva el postre','Vera','vera','pablo|lucas|alba|nora','quien|persona|encargad[ao]|postre|dulce|tarta',
  ['Pablo lleva el pan.', 'Vera lleva el postre.', '¿Quién lleva el postre?'],
  ['Para la cena repartimos las tareas entre unos cuantos.', 'Vera se ocupaba de traer algo dulce.', 'A Lucas le tocó el hielo y a Alba la bebida.', '¿A quién le tocó traer el postre?'],
  ['Para la cena Pablo lleva el pan.', 'El postre lo trae alguien del equipo.', '¿Quién lleva el postre?'])

trio('07-merienda','Cantidad de mandarinas restante','cuatro','4|cuatro','[0-35-9]|[0-9]{2,}|una|dos|tres|cinco|seis|siete|ocho|nueve|diez','cuantas|cantidad|numero|mandarinas|comi|quedan|faltan',
  ['Tenía seis mandarinas.', 'Me comí dos.', '¿Cuántas mandarinas me quedan?'],
  ['En mi bolsa solo había 7 mandarinas.', 'Repartí tres de ellas en el recreo.', '¿Cuántas sigo teniendo en la bolsa?'],
  ['Tenía seis mandarinas.', 'Me comí unas cuantas.', '¿Cuántas me quedan?'])

trio('08-llaves','Quién tiene las llaves tras la entrega','Inés','ines','tomas|eva|marcos|rosa','quien|llaves|persona|recibio|tiene|entreg[oa]',
  ['Tomás tenía las llaves del local.', 'Esta tarde se las dio a Inés.', '¿Quién tiene ahora las llaves?'],
  ['Eva recogió un juego de llaves.', 'Se lo pasó a Marcos al mediodía.', 'Inés acaba de recibir de Marcos ese mismo juego.', '¿En manos de quién están las llaves ahora?'],
  ['Tomás tenía las llaves del local.', 'Esta tarde se las entregó a una compañera.', '¿Cómo se llama la persona que las tiene ahora?'])

trio('09-bebida','Bebida que prefiere la persona que habla','café','cafe','te verde|infusion|zumo|mate|cacao','bebida|beber|tomar|prefier[oe]s?|gusta|preferencia|elegir',
  ['Yo prefiero el café.', 'Mi hermano prefiere el mate.', '¿Qué bebida prefiero yo?'],
  ['En casa tomamos cosas distintas.', 'A mi hermana le va el cacao.', 'A mí lo que más me gusta beber es café.', '¿Cuál es mi bebida favorita?'],
  ['Mi hermano prefiere el café.', 'A mí me gustan varias bebidas.', '¿Cuál es mi preferida?'])

trio('10-receta','Especia que se añadió al arroz','comino','comino','canela|pimienta|curry|azafran','especia|condimento|arroz|sazon|anadi|echaste',
  ['Le eché comino al arroz.', '¿Qué especia usé para el arroz?'],
  ['Hice arroz y natillas para la comida.', 'El arroz lo condimenté con comino.', 'Luego espolvoreé canela sobre las natillas.', '¿Con qué especia sazoné el arroz?'],
  ['Le eché canela a las natillas.', 'También condimenté el arroz con una especia.', '¿Qué especia usé para el arroz?'])

trio('11-carrera','Quién llegó en segundo lugar','Darío','dario','elena|joel|paula|gael','quien|nombre|segund[oa]|puesto|lugar|medio',
  ['Primero llegó Elena, después Darío y por último Joel.', '¿Quién llegó segundo?'],
  ['Solo corrían tres personas.', 'Paula cruzó la meta antes que Darío.', 'Gael llegó después de Darío.', '¿Quién quedó en medio de los tres?'],
  ['Solo corrían tres personas.', 'Elena ganó la carrera.', 'Los otros dos eran Darío y Joel.', '¿Quién quedó segundo?'])

trio('12-hotel','Número de la habitación de la persona que habla','214','214|doscient[oa]s catorce|dos uno cuatro','212|216|314|doscient[oa]s (?:doce|dieciseis)|trescient[oa]s catorce','habitacion|cuarto|numero|hosped[ao]|alojas',
  ['Estoy en la habitación 214.', '¿Cuál es el número de mi habitación?'],
  ['Ya nos dieron las tarjetas del hotel.', 'A mis padres les tocó la 212 y a mí la 214.', '¿En qué cuarto duermo yo?'],
  ['Mis padres duermen en la habitación 214.', 'A mí me dieron otra en el mismo piso.', '¿Cuál es el número de mi habitación?'])

trio('13-banda','Instrumento que toca Irene','violín','violin','guitarra|bajo|flauta|piano','instrumento|irene|toca|musica',
  ['Irene toca el violín.', '¿Qué instrumento toca Irene?'],
  ['Fuimos al ensayo de Irene y Santi.', 'Ella llevó su violín y él su guitarra.', 'Los dos tocaron con sus respectivos instrumentos.', '¿Qué tocó Irene en el ensayo?'],
  ['Irene y Santi son músicos.', 'Santi toca el violín.', '¿Qué instrumento toca Irene?'])

trio('14-paquete','Ciudad de destino del envío','Córdoba','cordoba','sevilla|malaga|granada|huelva','ciudad|destino|envio|paquete|donde|adonde|llega',
  ['Mandé un paquete desde Sevilla a Córdoba.', '¿A qué ciudad va el paquete?'],
  ['El mensajero recogió una caja en Málaga.', 'Pasó por Granada de camino a su destino final, Córdoba.', '¿En qué ciudad terminaba el viaje de la caja?'],
  ['Mandé un paquete desde Córdoba.', 'Ya va de camino.', '¿A qué ciudad va el paquete?'])

trio('15-lectura','Título de la novela que está leyendo','Mar de sal','mar de sal','cielo de papel|la torre|luz de abril','titulo|nombre|novela|libro|leyendo|lectura',
  ['Estoy leyendo una novela que se llama Mar de sal.', '¿Cómo se llama la novela que estoy leyendo?'],
  ['Ayer terminé La torre.', 'Después empecé otra novela, Mar de sal.', 'Voy por el capítulo dos.', '¿Qué libro tengo entre manos ahora?'],
  ['Ayer terminé Mar de sal.', 'Empecé una novela distinta esta mañana.', '¿Cuál es el título de la que estoy leyendo?'])

trio('16-mercado','Precio por un kilo de peras','tres euros','3(?:[.,]00)?|tres','[0-24-9]|[0-9]{2,}|dos|cuatro|cinco|seis|siete|ocho|nueve|diez|dolares|pesos','cuanto|precio|importe|kilo|peras|cuesta|costaron|pague',
  ['Las peras cuestan tres euros el kilo.', 'Las manzanas cuestan dos euros el kilo.', '¿Cuánto cuesta un kilo de peras?'],
  ['Compré solo dos kilos de peras, los dos al mismo precio.', 'La cuenta fue de seis euros en total.', '¿A cuánto me salió el kilo?'],
  ['Compré peras en el mercado.', 'En total pagué seis euros por ellas.', '¿A cuánto me salió el kilo?'])

trio('17-lluvia','Motivo de la suspensión del partido','lluvia','lluvia(?:s)?|llovi(?:a|o|endo|endo mucho)|llover|aguacero','viento|calor|niebla|frio|lesion','motivo|causa|razon|por que|suspensio[n]|suspendio|partido|cancelaron',
  ['Suspendieron el partido por la lluvia.', '¿Por qué suspendieron el partido?'],
  ['Hoy jugábamos en el parque.', 'Se puso a llover a cántaros.', 'Por eso cancelaron el encuentro.', '¿Qué hizo que se cancelara?'],
  ['El partido era hoy en el parque.', 'Nos avisaron de que lo habían suspendido.', '¿Por qué lo suspendieron?'])

trio('18-parada','Parada inmediatamente posterior al museo','la plaza','plaza','mercado|puente|teatro|playa','parada|despues|siguiente|museo|orden|recorrido|ruta|donde',
  ['El bus va del mercado al museo, del museo a la plaza y de la plaza al puerto.', '¿Cuál es la parada justo después del museo?'],
  ['Primero paramos en el puente.', 'Luego nos detuvimos en el museo.', 'La siguiente parada fue la plaza.', 'Terminamos en la playa.', '¿Dónde paramos inmediatamente después del museo?'],
  ['El bus pasó por el museo.', 'Varias paradas más tarde llegó a la plaza.', '¿Cuál fue la parada inmediatamente posterior al museo?'])

trio('19-ceramica','Material de la taza','barro','barro|arcilla','vidrio|cristal|madera|metal|porcelana','material|taza|hech[ao]|fabricad[ao]|hiciste',
  ['Mi taza es de barro.', '¿De qué material es mi taza?'],
  ['En el taller hice una taza y una bandeja.', 'Para la primera usé barro.', 'La segunda la hice de madera.', '¿Qué material usé para hacer la taza?'],
  ['Mi bandeja es de barro.', 'Tengo una taza que hace juego con ella.', '¿De qué material es mi taza?'])

trio('20-horario','Hora de apertura de la biblioteca','las nueve de la mañana','9|09|nueve','[1-8]|1[0-9]|2[0-3]|ocho|diez|once|doce|tarde|noche','hora|horario|abre|apertura|biblioteca|cuando',
  ['La biblioteca abre a las nueve de la mañana.', '¿A qué hora abre la biblioteca?'],
  ['Pasé por la biblioteca a las ocho y aún estaba cerrada.', 'En el cartel ponía que abrían a las 09:00.', '¿Desde qué hora se puede entrar?'],
  ['La biblioteca cierra a las nueve de la noche.', 'Mañana quiero ir a primera hora.', '¿A qué hora abre?'])

export default banco
