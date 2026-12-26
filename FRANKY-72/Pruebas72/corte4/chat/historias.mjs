// Un solo turno por pareja contiene dos variantes. El último turno siempre se comparte.
const casos = []
function par(tema, a, b, ...turnos) {
  const i = casos.length/2+1
  const v = turnos.findIndex(Array.isArray)
  if (turnos.filter(Array.isArray).length!==1 || v===turnos.length-1 ||
      turnos[v].length!==2 || turnos[v][0]===turnos[v][1] || turnos.length<2 || turnos.length>5) throw Error(tema)
  for (const k of [0,1]) {
    const opciones=[a,b][k].split('|')
    casos.push({id:String(i).padStart(2,'0')+'xy'[k], grupo:i<=18?'cotidiano':'inventado', tema, variante:v+1,
      turnos:turnos.map(t=>Array.isArray(t)?t[k]:t), correcta:opciones[0], admite:opciones})
  }
}
par('encargo','Irene|a Irene','Saúl|a Saúl',
  'Anoche le dejé mi mochila a Saúl.',
  ['Esta mañana se la pasó a Irene.','Esta mañana Irene le dijo que se la quedara él.'],
  '¿A quién le pido ahora la mochila?')
par('horno','18:35|18.35|18 h 35|seis y treinta y cinco de la tarde','18:50|18.50|18 h 50|seis y cincuenta de la tarde|siete menos diez de la tarde',
  ['Metí la lasaña al horno a las 18:10.','Metí la lasaña al horno a las 18:25.'],
  'La receta dice que tarda veinticinco minutos.',
  '¿A qué hora la saco?')
par('cita','jueves|el jueves','lunes|el lunes',
  'Tenía fisio el miércoles.',
  'Acaban de llamar de la clínica.',
  ['Me lo han pasado al día siguiente.','Me lo han adelantado dos días.'],
  '¿Qué día voy al final?')
par('alergia','el de pera|pera|de pera|el bizcocho de pera','el de cacao|cacao|de cacao|el bizcocho de cacao',
  'Hay dos bizcochos. El de pera lleva huevo y el de cacao lleva nueces. No comparten ingredientes.',
  ['Mi sobrino es alérgico a las nueces y a nada más.','Mi sobrino es alérgico al huevo y a nada más.'],
  '¿Cuál de los dos puede comer?')
par('ropa','azul|el azul|el jersey azul','gris|el gris|el jersey gris',
  ['Me probé un jersey gris y luego uno azul. Me llevé el segundo.','Me probé un jersey azul y luego uno gris. Me llevé el segundo.'],
  '¿De qué color es el jersey que compré?')
par('turno','Eva|a Eva','Pau|a Pau',
  'En la frutería estamos Eva, Pau y yo, en ese orden.',
  ['Pau se acaba de ir sin comprar.','Eva se acaba de ir sin comprar.'],
  '¿A quién le toca justo antes que a mí?')
par('reparto','6|seis|6 euros|seis euros|6 €','9|nueve|9 euros|nueve euros|9 €',
  'Nos costó 36 euros el taxi al aeropuerto.',
  ['Éramos seis y pagamos todos lo mismo.','Éramos cuatro y pagamos todos lo mismo.'],
  '¿Cuánto puse yo?')
par('objeto','en el cesto|el cesto|cesto|en el cesto del baño|el cesto del baño','en la silla|la silla|silla|en la silla de la cocina|la silla de la cocina',
  'He dejado una toalla en la silla de la cocina.',
  'La bata la he colgado en el baño.',
  ['Al final eché la toalla al cesto del baño.','Al final eché la bata al cesto del baño.'],
  'Me voy a duchar.',
  '¿Dónde está la toalla?')
par('transporte','metro|el metro|en metro','bus|el bus|el autobús|autobús|en bus|en autobús',
  'El bus llega al centro a las 9:20 y el metro a las 9:35.',
  ['Hoy el bus viene con media hora de retraso.','Hoy el metro viene con media hora de retraso.'],
  'El otro va puntual. ¿Con cuál llego antes al centro?')
par('familia','mi tía|tía|mi tia materna|tu tía|tu tía materna','mi prima|prima|tu prima',
  ['Julia es hermana de mi madre.','Julia es hija de la hermana de mi madre.'],
  '¿Qué parentesco tiene Julia conmigo?')
par('llaves','Verde|el verde|el llavero verde','Rojo|el rojo|el llavero rojo',
  'Tengo la llave del garaje en el llavero rojo y la del portal en el verde.',
  ['Mi vecino ya me abrió el garaje. Me falta entrar al portal.','Mi vecino ya me abrió el portal. Me falta entrar al garaje.'],
  '¿Qué llavero saco?')
par('gasto','7|siete|7 euros|siete euros|7 €','12|doce|12 euros|doce euros|12 €',
  'Salí de casa con un billete de veinte euros.',
  'En la panadería gasté ocho.',
  ['Después pagué cinco en efectivo en la farmacia.','Después pagué cinco con tarjeta en la farmacia.'],
  '¿Cuánto efectivo me queda?')
par('elección','Lugo|a Lugo','León|a León',
  'Ya solo quedan dos destinos para la escapada, Lugo y León.',
  ['Hemos descartado León porque no queda alojamiento.','Hemos descartado Lugo porque no queda alojamiento.'],
  'Entonces, ¿adónde vamos?')
par('estatura','Lara','Vero',
  'Óscar es más alto que Vero.',
  ['Vero es más alta que Lara.','Lara es más alta que Vero.'],
  '¿Quién es la persona más baja de las tres?')
par('calendario','sábado|el sábado','domingo|el domingo',
  ['Ayer fue jueves.','Ayer fue viernes.'],
  'Mañana salgo de viaje. ¿Qué día de la semana será?')
par('recado','leche|la leche|comprar leche','arroz|el arroz|comprar arroz',
  'Me toca comprar leche, arroz y jabón.',
  ['Ada ya ha traído arroz.','Ada ya ha traído leche.'],
  'Acabo de meter el jabón en el carro.',
  '¿Qué me falta coger?')
par('talla','38|la 38|talla 38|treinta y ocho|la talla 38','40|la 40|talla 40|cuarenta|la talla 40',
  'Estas botas solo las tienen en el 38 y en el 40.',
  ['El 40 me queda grande y el otro me va perfecto.','El 38 me aprieta y el otro me va perfecto.'],
  '¿Qué talla me sienta bien?')
par('cine','Noa|con Noa','Dani|con Dani',
  'Iba a ir al cine con Dani y Noa.',
  'Ya tenía las tres entradas.',
  ['Dani se ha puesto malo y se queda en casa.','Noa se ha puesto mala y se queda en casa.'],
  'He devuelto la entrada que sobraba.',
  '¿Con quién voy al cine?')
par('ciclo de mudas','musgo|color musgo','nácar|color nácar',
  'El turli cambia de piel cada vez que llueve. De cobre pasa a nácar, de nácar a musgo y de musgo a cobre.',
  ['El mío amaneció de cobre.','El mío amaneció de musgo.'],
  'Hoy ya han caído dos lluvias separadas.',
  '¿De qué color está ahora mi turli?')
par('alfabeto acústico','luma|una luma','sori|una sori',
  'En el muelle de Niv llaman luma a dos pitidos cortos seguidos de uno largo. Una sori es uno largo seguido de dos cortos.',
  ['Desde la torre oí pip pip piiiiip.','Desde la torre oí piiiiip pip pip.'],
  '¿Qué señal era?')
par('ventana de inhibición','sí|sí se abre|se abre|abierto|se abrirá','no|no se abre|cerrado|sigue cerrado|queda cerrado|no se abrirá',
  'El cajón de Ruma está cerrado. Un golpe lo abre, salvo si hubo una palmada en alguno de los dos instantes anteriores.',
  ['En el primer instante hubo una palmada. En los dos siguientes, silencio.','En el primer instante hubo silencio, en el segundo una palmada y en el tercero silencio.'],
  'Llega el cuarto instante y doy un golpe.',
  '¿Se abre el cajón?')
par('trueque con residuo','1|una|una nira|1 nira','2|dos|dos niras|2 niras',
  'En la lonja, cada tres niras dan un tebu y las niras sueltas se devuelven.',
  ['Llegué con diez niras y cambié todas las que pude.','Llegué con once niras y cambié todas las que pude.'],
  '¿Cuántas niras me devolvieron?')
par('herencia alterna','Beri|de Beri|el de Beri','Nira|de Nira|el de Nira',
  'Cada cría de lupo hereda el canto de su abuela materna y el olor de su madre.',
  'La madre de Nalo es Muna.',
  ['La madre de Muna es Beri.','Muna es hija de Nira y Nira es hija de Beri.'],
  '¿De quién heredó Nalo el canto?')
par('eco de sílabas','mimito','totomi',
  'Los elfos de Vit repiten la primera sílaba de un nombre justo antes de decir el nombre entero.',
  ['A la barca la llaman Mito en mi lengua.','A la barca la llaman Tomi en mi lengua.'],
  '¿Cómo dicen los elfos el nombre de la barca?')
par('fusión asimétrica','lix|un lix','tor|un tor',
  'En mi taller, verter zum sobre ral da lix. Si el ral cae sobre el zum sale tor.',
  ['El tarro ya tenía ral. Lo único que añadí fue zum.','El tarro ya tenía zum. Lo único que añadí fue ral.'],
  '¿Qué salió del tarro?')
par('espejo de posiciones','ela','uro',
  'En una fila de cinco runas, un soplo intercambia las de los extremos. Una chispa intercambia la segunda y la cuarta.',
  'Las puse de izquierda a derecha así, uro, kas, imu, ari, ela.',
  ['Hubo un soplo y luego una chispa.','Hubo una chispa y luego otra chispa.'],
  '¿Qué runa quedó en el extremo izquierdo?')
par('licencia excluyente','sí|sí puede|puede|puede pasar|sí puede pasar','no|no puede|no puede pasar',
  'En el puente de Oko solo pasa quien lleva justo uno de estos dos sellos, sol o luna.',
  'A Nis le pusieron el sello del sol.',
  ['Nis no tiene más sellos.','Nis recibió también el de la luna.'],
  '¿Puede pasar Nis?')
par('relevo circular','Tila|a Tila','Boro|a Boro',
  'El cuenco viaja de Boro a Tila, de Tila a Quen y de Quen a Boro. Si alguien duerme, se salta su turno.',
  ['Los tres están despiertos.','Solo Tila duerme.'],
  'Quen tiene el cuenco.',
  'Ya se han hecho dos entregas desde entonces.',
  '¿Quién lo tiene ahora?')
par('lectura de huellas','norte|al norte|hacia el norte','sur|al sur|hacia el sur',
  'Los larén dejan en el barro una flecha en sentido contrario al que caminan.',
  ['La única huella de un larén apunta al sur.','La única huella de un larén apunta al norte.'],
  '¿Hacia dónde caminaba?')
par('palabra con hueco','lumoa','lumia',
  'En mi idioma las preguntas llevan una o justo delante de la última letra. Las promesas llevan una i en ese mismo lugar.',
  'La raíz que significa volver es luma.',
  ['Alguien me preguntó si iba a volver.','Alguien me prometió volver.'],
  '¿Qué palabra usó?')
par('desempate invertido','Orbe','Nube',
  'En la copa Tis gana el que menos puntos suma. En caso de empate gana quien llegó más tarde.',
  'Orbe y Nube fueron los únicos equipos. Los dos hicieron siete puntos.',
  ['Nube llegó antes que Orbe.','Nube llegó después que Orbe.'],
  '¿Quién se llevó la copa?')
par('memoria de luz','violeta|la violeta|luz violeta','ámbar|la ámbar|luz ámbar',
  'Una perla de Sif conserva siempre el penúltimo color que vio, aunque solo fuera un destello.',
  ['Pasó primero por luz ámbar y luego por luz violeta.','Pasó primero por luz violeta y luego por luz ámbar.'],
  'Por último vio luz blanca.',
  '¿Qué color conserva?')
par('crecimiento condicionado','4|cuatro|4 hojas|cuatro hojas','2|dos|2 hojas|dos hojas',
  'Una fira dobla sus hojas en cada noche fría y pierde una en cada noche cálida.',
  'Mi fira empezó con tres hojas.',
  ['Pasó una noche cálida y luego una fría.','Pasó dos noches cálidas y luego una fría.'],
  '¿Cuántas hojas tiene ahora?')
par('convención de dibujos','paz','viaje',
  'Los marineros de Iria dibujan un pez para anunciar paz y una garza para anunciar viaje.',
  'Si el dibujo está dentro de un círculo, se lee como si fuese el otro animal.',
  ['La carta muestra una garza rodeada por un círculo.','La carta muestra un pez rodeado por un círculo.'],
  '¿Qué anuncia la carta?')
par('puerta con coste','azul|la azul|puerta azul|la puerta azul','verde|la verde|puerta verde|la puerta verde',
  'Para salir de Er hay que entregar todas las gemas sin que sobre ninguna. La puerta azul exige dos rojas y una negra. La verde, dos negras y una roja.',
  'Tengo una roja y una negra.',
  ['Me regalan otra roja.','Me regalan otra negra.'],
  '¿Por cuál puerta puedo salir?')
par('composición de oficios','temo|un temo','fali|un fali',
  'En Daro, quien cuida los nidos se llama umo. Quien enseña a un umo se llama fali. Quien enseña a un fali se llama temo.',
  'Ari cuida los nidos y Sol enseña a Ari.',
  ['Vim enseña a Sol.','Vim también enseña a Ari.'],
  '¿Cómo se llama el oficio de Vim?')
if(casos.length!==72 || new Set(casos.map(c=>c.tema)).size!==36) throw Error('tamaño')
export default casos
