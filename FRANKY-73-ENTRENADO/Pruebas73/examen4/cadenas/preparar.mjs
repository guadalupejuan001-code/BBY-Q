import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const entradas=[], oraculos=[]
// El asterisco es el lugar de la premisa que varía. Nunca aparece en los turnos.
function trio(nombre, pasos, hechos, alternativas, pregunta, respuestas, prueba, clave, conflicto=false){
  const id=String(oraculos.length+1).padStart(2,'0')
  assert.equal(hechos.filter(x=>x==='*').length,1)
  assert.equal(alternativas.length,2)
  assert.equal(respuestas.length,2)
  assert.equal(prueba.split(' > ').length,pasos+1)
  oraculos.push({id,nombre,pasos,respuestas,prueba,control:conflicto?'conflicto':'ausencia',clave})
  for (const [k,variable] of [alternativas.slice(0,1),alternativas.slice(1),conflicto?alternativas:[]].entries()){
    const turnos=[...hechos.flatMap(x=>x==='*'?variable:[x]),pregunta]
    entradas.push({caso:id+'abc'[k],turnos})
  }
}
trio('Gremios',2,[
  'Quienes son belcos pertenecen al gremio de los suris.',
  'Los dantos llevan una insignia de cobre.','*',
  'Los suris llevan una insignia de jade.',
  'Quienes son pelfos pertenecen al gremio de los dantos.'
],['Nico es belco.','Nico es pelfo.'],
'¿De qué material es la insignia de Nico?', ['jade','cobre'],
'Nico > gremio por clase > material','nico|belc|pelf|gremio|clase|pertenec')
trio('Custodia',2,[
  'El único dueño del baúl Rino es Sael.',
  'El único dueño del baúl Tumo es Ilan.',
  'Cada dueño tiene una sola guardiana. La guardiana de Sael es Yuna.','*'
],['La guardiana de Ilan es Brisa.','La guardiana de Ilan es Dalia.'],
'¿Cómo se llama la guardiana del dueño del baúl Tumo?', ['Brisa','Dalia'],
'Tumo > Ilan > guardiana','ilan|guardiana|brisa|dalia',true)
trio('Tintas',2,[
  'Al enfriarse, la tinta ámbar se vuelve blanca y la tinta verde se vuelve negra.',
  'Al hervir, la tinta azul se vuelve verde y la tinta roja se vuelve ámbar.','*',
  'Primero hierve la tinta de mi frasco y luego se enfría.'
],['Mi frasco empieza con tinta roja.','Mi frasco empieza con tinta azul.'],
'¿De qué color acaba la tinta de mi frasco?', ['blanca|blanco','negra|negro'],
'frasco inicial > color en ebullición > color en frío','inici|antes|empez|empiez|origin|partida|roja|azul|conten')
trio('Senderos',2,[
  'De Luma sale un único sendero hacia Tano. De Cira sale un único sendero hacia Vero.','*',
  'Todos los senderos se recorren en un solo sentido.'
],['El único sendero que sale de Nibe va a Cira.','El único sendero que sale de Nibe va a Luma.'],
'Si salgo de Nibe y recorro dos senderos seguidos, ¿adónde llego?', ['Vero','Tano'],
'Nibe > primer destino > segundo destino','nibe|primer|salid|cira|luma',true)
trio('Diccionario',2,[
  'En la lengua lumi, «fura» significa ciervo y «padi» significa zorro.',
  'En la lengua dena, «tuli» significa lo mismo que «padi» en lumi.','*'
],['En dena, «sori» equivale a «padi» en lumi.','En dena, «sori» equivale a «fura» en lumi.'],
'¿Qué animal nombra la palabra «sori» en dena?', ['zorro','ciervo'],
'sori en dena > voz en lumi > animal','sori|dena|tradu|equiv|en lumi')
trio('Faros',2,[
  'En este puerto cada faro emite una única señal.',
  'Los barcos que ven la señal rima amarran en Miel.',
  'Los barcos que ven la señal nora amarran en Lazo.','*',
  'El barco Oso ve la señal del faro de Brel.'
],['El faro de Brel emite la señal nora.','El faro de Brel emite la señal rima.'],
'¿Dónde amarra el barco Oso?', ['Lazo','Miel'],
'faro visto > señal > amarre','brel|senal|emite|rima|nora',true)
trio('Orientación',2,[
  'El robot Nalo mira hacia el norte y va a ejecutar dos órdenes.',
  'En su idioma, «saf» ordena girar un cuarto de vuelta a la izquierda y «kep» un cuarto a la derecha.','*'
],['Nalo recibe las órdenes «saf» y después «kep».','Nalo recibe las órdenes «saf» y después «saf».'],
'¿Hacia qué punto cardinal mira Nalo al terminar?', ['norte','sur'],
'norte > oeste > orientación final','orden|instruccion|saf|kep|gir|comando|movimient')
trio('Parentesco',3,[
  'En este árbol cada persona tiene una sola madre registrada.',
  'La madre de Celi es Bora.',
  'La madre de Dora es Ilda. La madre de Lise es Runa.','*'
],['La madre de Bora es Lise.','La madre de Bora es Dora.'],
'¿Quién figura como bisabuela de Celi por la línea de las madres?', ['Runa','Ilda'],
'Celi > Bora > madre de Bora > madre de la anterior','bora|madre|lise|dora|abuela',true)
trio('Cosecha',3,[
  'Una semilla mada con sol da un arbusto zeno. Una semilla mada a la sombra da un arbusto poli.',
  'De los arbustos poli nacen frutos jara. De los zeno nacen frutos liso.',
  'Con los frutos liso se prepara la bebida Nubi y con los jara la bebida Guma.',
  'Sembré una semilla mada.','*'
],['Creció siempre a la sombra.','Creció siempre al sol.'],
'¿Qué bebida se prepara con mi cosecha?', ['Guma','Nubi'],
'mada y luz > arbusto > fruto > bebida','ilumin|sombra|sol|luz|condicion|creci|semb')
trio('Relevos',3,[
  'Cada corredor pasa el testigo una sola vez y a una sola persona.',
  'Yara lo pasa a Fede. Nilo lo pasa a Eva.',
  'Eva lo pasa a Gala. Fede lo pasa a Beto.','*'
],['Teo pasa el testigo a Nilo.','Teo pasa el testigo a Yara.'],
'Teo empieza con el testigo. ¿Quién lo tiene justo después del tercer pase?', ['Gala','Beto'],
'Teo > receptor inicial > receptor siguiente > receptor final','teo|primer|nilo|yara',true)
trio('Contraseña de teatro',3,[
  'Para el teatro de Osa cada personaje tiene una máscara.',
  'El personaje de la Luna lleva la máscara de pez y el del Sol la de búho.',
  'A la máscara de búho le corresponde la puerta de vidrio y a la de pez la puerta de tela.','*',
  'La palabra de entrada para la puerta de vidrio es «lena». Para la de tela es «siro».'
],['Pau interpreta al Sol.','Pau interpreta a la Luna.'],
'¿Qué palabra necesita Pau para entrar?', ['lena','siro'],
'Pau > máscara por personaje > puerta > palabra','pau|personaje|interpreta|papel|luna|sol|mascara')
trio('Reloj',3,[
  'Mi reloj solo tiene cuatro marcas. Avanza en este ciclo sin saltos: Bruma, Lodo, Sal, Roca y de nuevo Bruma.',
  'Cada campanada lo hace avanzar una marca.','*',
  'Oigo tres campanadas.'
],['Antes de las campanadas marcaba Sal.','Antes de las campanadas marcaba Bruma.'],
'¿Qué marca señala ahora mi reloj?', ['Lodo','Roca'],
'marca inicial > campanada 1 > campanada 2 > campanada 3','antes|partida|inici|marcaba|comien|empez|empiez|bruma|sal')
trio('Equipaje',3,[
  'El mapa está dentro del tubo Filo.',
  'El cajón M se guarda en el vagón de Orbe y el cajón N en el vagón de Pluma.',
  'Un tubo no puede estar a la vez en dos cajones.','*'
],['El tubo Filo está dentro del cajón N.','El tubo Filo está dentro del cajón M.'],
'¿En qué vagón está el mapa?', ['Pluma','Orbe'],
'mapa > tubo > cajón > vagón','tubo|filo|cajon',true)
trio('Final del torneo',3,[
  'El ganador del duelo inicial juega la semifinal contra Inés. En el duelo inicial el color asignado decide quién gana. Miro gana si sale verde y Tila gana si sale rojo. Quien gana la semifinal se enfrenta a Jo en la final.',
  'En cualquier duelo, Tila vence a Inés y a Jo. Inés vence a Miro, pero pierde ante Jo.','*'
],['En el duelo inicial sale verde.','En el duelo inicial sale rojo.'],
'¿Quién gana la final?', ['Jo','Tila'],
'color > ganador inicial > ganador semifinal > ganador final','inici|primer|color|verde|rojo')
trio('Grabado',4,[
  'La máquina cambia el símbolo en cada golpe según esta tabla: ola pasa a pez, pez a sal, sal a remo, remo a red y red a ola.',
  'La plancha recibe cuatro golpes.','*'
],['El símbolo de partida es pez.','El símbolo de partida es remo.'],
'¿Qué símbolo queda en la plancha?', ['ola','sal'],
'símbolo inicial > golpe 1 > golpe 2 > golpe 3 > golpe 4','inici|partida|antes|original|empiez|empez|comien|pez|remo')
trio('Geografía literaria',4,[
  'La única autora del relato Nubia es Lua.',
  'El río de Ula desemboca en el mar Lido y el de Arco en el mar Bena.',
  'La única isla del mar Bena es Enea. La única isla del mar Lido es Sira.',
  'El registro admite un solo pueblo natal por autora.','*'
],['El pueblo natal de Lua es Arco.','El pueblo natal de Lua es Ula.'],
'¿Cuál es la isla del mar donde desemboca el río del pueblo natal de la autora de Nubia?', ['Enea','Sira'],
'Nubia > autora > pueblo > mar del río > isla','lua|pueblo|natal|naci|arco|ula',true)
trio('Tablero',4,[
  'El tablero tiene dos filas. Arriba están Lira, Sima y Pato de izquierda a derecha. Abajo están Nuez, Gota y Vela en ese orden.',
  'Mi ficha empieza en Gota y la muevo cuatro veces. Cada movimiento la lleva a la casilla vecina en la dirección indicada.','*'
],['La muevo a la izquierda, arriba, derecha y derecha.','La muevo a la derecha, arriba, izquierda e izquierda.'],
'¿En qué casilla queda mi ficha?', ['Pato','Lira'],
'Gota > movimiento 1 > movimiento 2 > movimiento 3 > movimiento 4','muev|movim|direccion|pasos|desplaz|recorr|ruta|orden')
trio('Banderas',4,[
  'El pabellón de un barco depende de dos cosas: su puerto y su carga.',
  'Todo barco de Numa procede de un puerto frío. En los puertos fríos, los barcos que llevan grano izan la bandera de lino y los que llevan fruta la de seda.',
  'Las zomas son frutas. Los leris son granos.',
  'La bandera de seda se saluda con un tambor. La de lino, con una flauta.',
  'La nave Boro es de Numa y lleva una sola clase de carga.','*'
],['Boro lleva leris.','Boro lleva zomas.'],
'¿Con qué instrumento se saluda a Boro?', ['flauta','tambor'],
'datos de Boro > determinar clima del puerto > clasificar carga > combinar ambos para bandera > instrumento','carga|lleva|leri|zoma|transport|grano|fruta')
trio('Palacio',5,[
  'En el palacio cada visitante recibe exactamente una llave.',
  'La llave de hueso abre la sala de Fina y la de piedra abre la sala de Pino.',
  'En la sala de Pino entregan un sello rojo. En la sala de Fina entregan un sello azul.',
  'Un sello azul da acceso al patio de Loto. Uno rojo da acceso al patio de Aro.','*',
  'En el patio de Aro te asignan el oficio de cantor. En el de Loto te asignan el de pintor.',
  'El cantor sirve a Duna y el pintor sirve a Milo.'
],['Lian recibe la llave de piedra.','Lian recibe la llave de hueso.'],
'¿A quién sirve Lian al final de su visita?', ['Duna','Milo'],
'Llave de Lian > sala > sello > patio > oficio > persona servida','llave|piedra|hueso|recib',true)
trio('Correo',5,[
  'Una carta viaja de Iru a Sola y después a Ube.',
  'Desde Vico las cartas pasan a Dora, y desde Tal pasan a Cato.',
  'Todas las cartas de Dora terminan en Lago. Todas las de Cato terminan en Bosque.','*'
],['Desde Ube las cartas pasan a Tal.','Desde Ube las cartas pasan a Vico.'],
'¿Dónde termina la carta que salió de Iru?', ['Bosque','Lago'],
'Iru > Sola > Ube > escala 3 > escala 4 > final','ube|vico|tal|tercer|siguiente|enlace')
trio('Canje',4,[
  'En el mercado se canjea cada vilo por dos panas. Con cada pana se obtienen tres tules.',
  'Cada cuatro tules se cambian por una gema y cada gema por cinco fichas.','*',
  'Traigo vilos y hago todos los canjes posibles en ese orden.'
],['Empiezo con cuatro vilos y nada más.','Empiezo con dos vilos y nada más.'],
'¿Cuántas fichas consigo?', ['30|treinta','15|quince'],
'vilos > panas > tules > gemas > fichas','vilo|inici|partida|antes|empiez|empez|comien|cuantos tienes')
assert.equal(oraculos.length,21)
for (const [file,obj] of [['entradas',entradas],['oraculos',oraculos]]) writeFileSync(file+'.json',JSON.stringify(obj,null,2)+'\n')
