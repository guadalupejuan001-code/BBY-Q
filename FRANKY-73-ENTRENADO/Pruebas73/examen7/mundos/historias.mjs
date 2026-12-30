const fichas = []
// Cada guion incluye una ranura para el único turno que cambia.
// a y b son conclusiones, x es una premisa insuficiente.
function mundo(clave,profundidad,meta,anclas,guion,giro){
 const [a,b] = meta.split('/')
 const base = guion.split('|')
 if(base.filter(t=>t==='*').length!==1 || giro.split('|').length!==3 || a===b) throw Error(clave)
 for(const [k,cambio] of giro.split('|').entries()){
  const turnos=base.map(t=>t==='*'?cambio:t)
  fichas.push({id:clave+'-'+['a','b','x'][k],clave,profundidad,anclas,objetivos:[a,b],esperado:[a,b,null][k],turnos})
 }
}
mundo('salinas',2,'cobre/marfil','narza salinas costra veta',
'En las salinas de Yute llaman narza al material de la veta que rompe la costra de un pozo.|*|¿Cuál es la narza del pozo del este?',
'En el pozo del este rompe la costra una veta de cobre. En el del sur, una de marfil.|En el pozo del este rompe la costra una veta de marfil. En el del sur, una de cobre.|En el pozo del este asoman dos vetas. En el del sur rompe la costra una de cobre.')
mundo('remos',2,'Zaira/Tobías','milfo canoa remo tallo',
'Cada canoa de Pular tiene un milfo. Así llaman a quien talló su primer remo.|*|¿Quién es el milfo de la canoa Fuga?',
'Tobías talló el último remo de Fuga y Zaira talló el primero.|Zaira talló el último remo de Fuga y Tobías talló el primero.|Zaira pintó el primer remo de Fuga y Tobías talló el último.')
mundo('marea',2,'morado/verde','drifa color bahia marea farol',
'En Arue, la drifa de una bahía es el color del farol que se apaga al subir la marea.|*|¿De qué color es la drifa de la bahía Luna?',
'En Luna el farol morado se apaga al subir la marea. El verde sigue encendido.|En Luna el farol verde se apaga al subir la marea. El morado sigue encendido.|En Luna los faroles morado y verde se encienden al bajar la marea.')
mundo('teatro',2,'clarinete/violín','doral instrumento obra acto suena',
'En el teatro de Nara llaman doral de una obra al instrumento que suena justo antes del segundo acto.|*|¿Qué instrumento es el doral de Ceniza?',
'En Ceniza suena el violín al abrir la sala y el clarinete justo antes del segundo acto.|En Ceniza suena el clarinete al abrir la sala y el violín justo antes del segundo acto.|En Ceniza suena el clarinete al abrir la sala y el violín después del tercer acto.')
mundo('cera',2,'Otilia/Beltrán','veco sello cera rompe pliego',
'*|En la corte de Foz se llama veco de un pliego a la persona que rompe el sello de cera.|¿Quién fue el veco del pliego real?',
'Otilia rompió el sello de cera del pliego real y Beltrán lo leyó.|Beltrán rompió el sello de cera del pliego real y Otilia lo leyó.|Beltrán recibió el pliego real con el sello de cera ya roto. Otilia lo leyó.')
mundo('huertos',3,'Lidia/Dante','urdel huerto acequia riega cuida',
'En Lume, el urdel de un huerto es quien cuida la acequia que lo riega.|Lidia cuida la acequia Clara y Dante cuida la acequia Honda.|*|¿Quién es el urdel del huerto Pino?',
'El huerto Pino recibe el agua de la acequia Clara.|El huerto Pino recibe el agua de la acequia Honda.|El huerto Olmo recibe el agua de la acequia Honda.')
mundo('telares',3,'lino/seda','tamis tela teje traje hilo telar',
'Al hilo que alimenta el telar donde se teje un traje le dicen el tamis de ese traje.|*|En el taller de Fure, el telar alto trabaja con seda y el bajo con lino.|¿Cuál es el tamis del traje de bodas?',
'El traje de bodas se teje en el telar bajo.|El traje de bodas se teje en el telar alto.|El traje de bodas se teje en el taller de Fure.')
mundo('copas',3,'Granada/Ámbar','copa silma aprendiz maestra bebe',
'Las aprendices de Den llaman silma a la copa en la que bebe su maestra.|Adela bebe de la copa Granada y Elia bebe de la copa Ámbar.|*|¿Cómo se llama la silma de Miriam?',
'Miriam es aprendiz de Adela.|Miriam es aprendiz de Elia.|Miriam acaba de llegar como aprendiz a Den.')
mundo('caravana',3,'norte/oeste','caravana rulmo rumbo dirige guia marcha',
'El rulmo de una caravana se define por la dirección en que marcha su guía.|*|La caravana de la arena va guiada por Mauro.|¿Cuál es el rulmo de la caravana de la arena?',
'Mauro marcha hacia el norte y Hugo hacia el oeste.|Mauro marcha hacia el oeste y Hugo hacia el norte.|Hugo marcha hacia el norte y Mauro lleva una brújula.')
mundo('panes',3,'anís/menta','bolla merco fiesta horno perfuma hierba',
'En la fiesta de Sula llaman merco de una bolla a la hierba que perfuma el horno donde se coció.|El horno rojo está perfumado con menta y el gris con anís.|*|¿Qué hierba es el merco de la bolla de plata?',
'La bolla de plata salió del horno gris.|La bolla de plata salió del horno rojo.|La bolla de plata se coció por la tarde.')
mundo('cartas',4,'Roberto/Flora','nubel carta jinete aldea vigila lleva',
'En Vero, el nubel de una carta es quien vigila la aldea donde duerme el jinete que la lleva.|Sira lleva la carta azul y Nuno la blanca.|*|Roberto vigila Peñas y Flora vigila Brumas.|¿Quién es el nubel de la carta azul?',
'Sira duerme en Peñas y Nuno en Brumas.|Sira duerme en Brumas y Nuno en Peñas.|Sira duerme en una aldea del valle y Nuno en Peñas.')
mundo('barro',4,'roble/sauce','furel barro horno quema madera cuenco taller',
'Los alfareros de Ato llaman furel de un cuenco a la madera que se quema en el horno del taller que lo fabricó.|El taller Miga usa el horno Uno y el taller Copa usa el horno Dos.|En el horno Uno se quema sauce y en el Dos, roble.|*|¿Qué madera es el furel del cuenco de Inés?',
'El cuenco de Inés se fabricó en el taller Copa.|El cuenco de Inés se fabricó en el taller Miga.|Inés compró su cuenco en el mercado de Ato.')
mundo('sesion',4,'Berta/Simón','tilva sesion preside lee acta reemplaza',
'En el consejo de Lora, al que lee el acta de una sesión se le llama su nireo.|La tilva de esa sesión es la persona que reemplaza a su nireo en el comedor.|Berta reemplaza a Omar en el comedor y Simón reemplaza a Clara.|*|¿Quién es la tilva de la sesión del jueves?',
'Omar lee el acta del jueves.|Clara lee el acta del jueves.|Clara preside la sesión del jueves.')
mundo('bronce',4,'sur/este','surla arco llave puerta luz torre mira',
'En las torres de Iria, la surla de una llave es el punto cardinal al que mira el arco situado sobre la puerta que abre esa llave.|La llave pequeña abre la puerta de bronce.|*|El arco del sol mira al este y el arco del mar mira al sur.|¿Cuál es la surla de la llave pequeña?',
'Sobre la puerta de bronce está el arco del mar.|Sobre la puerta de bronce está el arco del sol.|La puerta de bronce es la más antigua de la torre.')
mundo('lagos',4,'garza/mirlo','falope isla lago anida ave rio',
'En Mure, un río tiene por falope al ave que anida en la única isla del lago en que desemboca.|*|El río Sordo desemboca en el lago Eco.|En la isla Fina anida el mirlo y en la isla Lisa anida la garza.|¿Qué ave es el falope del río Sordo?',
'La isla del lago Eco se llama Lisa.|La isla del lago Eco se llama Fina.|La isla del lago Eco tiene dos playas.')
mundo('festin',5,'Alba/Marcos','viro banquete cocinero plato fundador gremio saluda',
'En Bima el viro de un banquete es el fundador del gremio del cocinero que preparó el plato que abre el banquete.|Alba fundó el gremio de la Hoja y Marcos fundó el del Grano.|*|El banquete de invierno se abre con sopa. La sopa la preparó Teo.|¿Quién es el viro del banquete de invierno?',
'Teo pertenece al gremio de la Hoja.|Teo pertenece al gremio del Grano.|Teo se afilió a un gremio ayer.')
mundo('fragata',5,'perla/coral','dorva fragata capitan puerto torre piedra adorva',
'La dorva de una fragata es la piedra que adorva la torre del puerto donde nació su capitán.|La fragata Fénix está al mando del capitán Darío.|En Ebro se alza la torre Alta y en Silo la torre Baja.|*|La torre Baja está adorvada con una perla y la Alta con un coral.|¿Qué piedra es la dorva de la fragata Fénix?',
'Darío nació en Silo.|Darío nació en Ebro.|Darío visitó los puertos de Silo y Ebro.')
mundo('reparto',5,'Celia/Julián','gorma pinta reparte bolsa carro casa vive',
'En Olva llaman gorma de una bolsa a quien pintó el carro usado para repartirla.|Cada carro lo pintó la persona que vive en la casa donde se guarda.|La bolsa de trigo se repartió con el carro negro.|Celia vive en la casa de piedra y Julián en la casa de madera.|*|¿Quién es la gorma de la bolsa de trigo?',
'El carro negro se guarda en la casa de piedra.|El carro negro se guarda en la casa de madera.|El carro negro se guarda en una casa junto al molino.')
mundo('recital',5,'Basilio/Olga','zarel recital flor escenario jardin cultiva canta',
'En Ena el zarel de un recital es quien cultiva el jardín de donde viene la flor que decora el escenario de ese recital.|El recital de otoño se celebra en el escenario de cristal, decorado con una dalia.|*|Basilio cultiva el jardín de la plaza y Olga cultiva el jardín del mercado.|¿Quién es el zarel del recital de otoño?',
'La dalia viene del jardín de la plaza.|La dalia viene del jardín del mercado.|La dalia llegó esta madrugada.')
mundo('aguja',5,'rubí/ónice','piren tunica fabrica aguja usa gema costurera',
'En Seno, quien fabrica una aguja le incrusta su gema favorita.|El piren de una túnica es la gema de la aguja que usa la costurera de esa túnica.|Irene es la costurera de la túnica de gala y usa la aguja larga.|*|La gema favorita de Saúl es el ónice y la de Diana es el rubí.|¿Cuál es el piren de la túnica de gala?',
'Diana fabricó la aguja larga.|Saúl fabricó la aguja larga.|La aguja larga se fabricó en marzo.')
if(fichas.length!==60 || new Set(fichas.map(f=>f.id)).size!==60)throw Error('conteo')
export default fichas
