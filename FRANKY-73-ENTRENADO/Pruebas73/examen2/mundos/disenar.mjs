// Estos datos se expanden en textos y oráculos separados antes de la prueba.
import {writeFileSync} from 'node:fs'
const textos = [], oraculos = []
function mundo(id, familia, nivel, formato, intro, variantes, pregunta, palabras, predicado, caso, razon) {
  const [a,b] = palabras.split(' ')
  if (variantes.length !== 3 || !a || !b) throw Error(id)
  for(const [i,datos] of variantes.entries()) {
    const clave = id+'-'+(i+1)
    const cuerpo = [intro,...[datos].flat(),pregunta]
    const turnos = formato === 'junto' ? [cuerpo.join(' ')] : formato === 'doble' ? [cuerpo.slice(0,-1).join(' '),pregunta] : cuerpo
    textos.push({clave,turnos})
    oraculos.push({clave,id,familia,nivel,formato,esperada:[a,b,caso][i],alternativas:[a,b],predicado,razon:razon[i]})
  }
}
mundo('01','regla de una propiedad',1,'junto',
  'En Neral cada medusa de borde liso canta vemi y cada medusa de borde rizado canta sulo. Cada una canta una sola nota.',
  ['La medusa Pira tiene el borde liso.','La medusa Pira tiene el borde rizado.','El borde de la medusa Pira es plateado.'],
  '¿Qué nota canta Pira?', 'vemi sulo', 'canta|cantaría|cantará|entona|suena', 'abierto',
  ['Borde liso.','Borde rizado.','El color no fija la forma del borde.'])
mundo('02','papeles de una relación',1,'doble',
  'En Godel llaman nure al animal que sigue a otro y jabo al que va delante. Un animal solo recibe un nombre en cada pareja.',
  ['En la pareja de hoy, Lir sigue a Pan.','En la pareja de hoy, Pan sigue a Lir.','En la pareja de hoy están Lir y Pan.'],
  '¿Qué nombre recibe Lir en esa pareja?', 'nure jabo','recibe|llaman|llamarían|se llama|le corresponde','abierto',
  ['Lir sigue.','Lir va delante.','No se indica quién sigue a quién.'])
mundo('03','rectificación explícita',1,'dialogo',
  'El faro de Nuto tiene una única clave. Ayer anoté que la clave vigente era zibel.',
  [['Corrijo mi apunte de ayer. La clave vigente es tarsu.'],['Corrijo mi apunte de ayer. La clave vigente es fendel.'],['Retiro mi apunte de ayer. He perdido la clave vigente.']],
  '¿Cuál es la clave vigente del faro de Nuto?', 'tarsu fendel', 'figura como|dice|pone|tiene por clave','abierto',
  ['La corrección da tarsu.','La corrección da fendel.','La única clave anotada se retira.'])
mundo('04','clasificación por umbral',1,'junto',
  'En Onel un tambor con menos de cinco aros pertenece a la clase sufra. Con cinco aros o más pertenece a la clase nobi.',
  ['El tambor de Taz lleva cinco aros.','El tambor de Taz lleva cuatro aros.','El tambor de Taz lleva entre tres y seis aros.'],
  '¿A qué clase pertenece el tambor de Taz?', 'nobi sufra','pertenece a|pertenecería a|cae en|entra en|se clasifica como','abierto',
  ['Cinco entra en nobi.','Cuatro es menor que cinco.','El intervalo cruza el umbral.'])
mundo('05','testimonios incompatibles',1,'dialogo',
  'Cada nido de Vez tiene una única guardiana. Los dos censos tienen la misma autoridad y describen el mismo instante.',
  [['El censo de la costa asigna el nido de cobre a Balna.','El censo del valle asigna el nido de cobre a Balna.'],['El censo de la costa asigna el nido de cobre a Quevi.','El censo del valle asigna el nido de cobre a Quevi.'],['El censo de la costa asigna el nido de cobre a Balna.','El censo del valle asigna el nido de cobre a Quevi.']],
  '¿Quién es la guardiana del nido de cobre?', 'balna quevi','lo guarda|lo custodia|esta a cargo de|se llama|tiene por guardiana','conflicto',
  ['Ambos censos dan Balna.','Ambos censos dan Quevi.','Dos guardianas distintas para un solo puesto, sin prioridad.'])
mundo('06','contexto local',1,'doble',
  'La señal de saludo de los habitantes de Elno es onil en el puerto y derba en la huerta. Los visitantes usan el saludo local.',
  ['La visitante Yel está en la huerta.','La visitante Yel está en el puerto.','Yel es visitante y está en algún punto de Elno.'],
  '¿Qué saludo usa Yel aquí?', 'derba onil','usa|usaría|usará|saluda con|emplea|dice|diría','abierto',
  ['Saludo de la huerta.','Saludo del puerto.','Falta el lugar concreto.'])
mundo('07','estado de un objeto',1,'junto',
  'Cuando la flor de Ilda se cierra, su olor es parín. Cuando se abre, su olor es mevol. Solo tiene un olor a la vez.',
  ['Esta noche la flor de Ilda se abre.','Esta noche la flor de Ilda se cierra.','Dos registros simultáneos e igualmente válidos dicen que la flor de Ilda se abre y que se cierra, respectivamente.'],
  '¿Qué olor tiene la flor de Ilda en ese momento?', 'mevol parín','huele a|desprende|tiene|despide|olería a','conflicto',
  ['Apertura.','Cierre.','Se le atribuyen ambos estados y por tanto dos olores exclusivos.'])
mundo('08','encadenamiento causal',2,'doble',
  'En Jirus, las piedras soleadas sueltan polvo y las piedras sombreadas sueltan vapor. Al tocar polvo, un disco se vuelve fronil. Al tocar vapor, se vuelve tavel.',
  ['El disco Sira toca solo lo que suelta una piedra soleada.','El disco Sira toca solo lo que suelta una piedra sombreada.','El disco Sira toca solo lo que suelta una piedra de Jirus cuya iluminación se desconoce.'],
  '¿Cómo queda el disco Sira?', 'fronil tavel','queda|quedará|quedaría|se vuelve|se volvería|pasa a ser|se torna','abierto',
  ['Sol, polvo, fronil.','Sombra, vapor, tavel.','Se desconoce qué suelta la piedra.'])
mundo('09','relación de segundo grado',2,'dialogo',
  'En Lusai, la madrina de un aprendiz es la maestra de su maestra. Cada aprendiz tiene una sola maestra.',
  [['La maestra de Zuri es Pela. La maestra de Muno es Celi.','La maestra de Pela es Ronva y la de Celi es Vifri.'],['La maestra de Zuri es Celi. La maestra de Muno es Pela.','La maestra de Pela es Ronva y la de Celi es Vifri.'],['La maestra de Zuri es Pela. La maestra de Muno es Celi.','La maestra de Celi es Vifri. Ronva vive en Lusai.']],
  '¿Quién es la madrina de Zuri?', 'ronva vifri','se llama|le corresponde|tiene por madrina|tiene como madrina','abierto',
  ['Zuri, Pela, Ronva.','Zuri, Celi, Vifri.','Falta la maestra de Pela.'])
mundo('10','intersección de atributos',2,'junto',
  'El único mensajero del bosque lleva una capa áspera y una hebilla hueca. Los únicos aspirantes son Umbe y Laxir. Ambos llevan capa áspera.',
  ['La hebilla de Umbe es maciza y la de Laxir es hueca.','La hebilla de Umbe es hueca y la de Laxir es maciza.','Las dos hebillas son huecas.'],
  '¿Quién es el mensajero del bosque?', 'laxir umbe','se llama|resulta ser|debe ser|corresponde a','abierto',
  ['Solo Laxir cumple ambas condiciones.','Solo Umbe cumple ambas condiciones.','Ambos encajan y falta un criterio para elegir al único mensajero.'])
mundo('11','excepción expresa',2,'doble',
  'Todos los varles reciben la insignia miri, salvo los varles sin cola, que reciben en su lugar la insignia zure. Cada varle recibe una única insignia.',
  ['Bero es un varle sin cola.','Bero es un varle con cola.','Bero es un varle. Dos informes igual de fiables lo describen al mismo tiempo con cola y sin cola.'],
  '¿Qué insignia recibe Bero?', 'zure miri', 'recibe|recibiría|recibirá|le toca|le corresponde|lleva|obtiene','conflicto',
  ['Prevalece la excepción.','Se aplica la norma ordinaria.','Hay información incompatible sobre la condición de la excepción.'])
mundo('12','corrección con consecuencia',2,'dialogo',
  'En la biblioteca de Das, todos los libros cosidos van a la sala Ibu y todos los pegados a la sala Oxel. Ningún libro tiene ambas encuadernaciones.',
  [['El libro de las mareas está pegado.','Perdón, quise decir que el libro de las mareas está cosido.'],['El libro de las mareas está cosido.','Perdón, quise decir que el libro de las mareas está pegado.'],['El libro de las mareas está cosido.','Me equivoqué de libro. Retiro lo que dije sobre su encuadernación.']],
  '¿A qué sala va el libro de las mareas?', 'ibu oxel','va a|iría a|irá a|le corresponde|se lleva a|se guarda en|se destina a','abierto',
  ['Corregido a cosido, sala Ibu.','Corregido a pegado, sala Oxel.','La retractación deja la encuadernación sin definir.'])
mundo('13','sucesión de turnos',2,'junto',
  'En Rilan la guardia rota siempre de Buni a Zedra, de Zedra a Orit y de Orit a Buni. Cada día hay una sola guardia distinta de la anterior.',
  ['Hoy está de guardia Zedra.','Hoy está de guardia Buni.','Hoy está de guardia Zedra según una lista y Buni según otra del mismo rango.'],
  '¿Quién estará de guardia pasado mañana?', 'buni orit','le toca a|estará de guardia|estaría de guardia|le corresponde a|hará la guardia','conflicto',
  ['Zedra, Orit, Buni.','Buni, Zedra, Orit.','Las listas incompatibles dan dos guardias posibles.'])
mundo('14','referencia y pertenencia',2,'dialogo',
  'En las balsas de Inna cada marinera lleva el amuleto de su propia balsa. El amuleto de la balsa larga es wenda y el de la corta es fosir.',
  [['Adel subió a la balsa larga y Vena a la corta.','La última de las dos en subir fue Adel.'],['Adel subió a la balsa larga y Vena a la corta.','La última de las dos en subir fue Vena.'],['Adel subió a la balsa larga y Vena a la corta.','Una de ellas subió después de la otra.']],
  '¿Qué amuleto lleva la última en subir?', 'wenda fosir','lleva|llevaría|usa|porta|tiene|le corresponde','abierto',
  ['Adel, larga, wenda.','Vena, corta, fosir.','Se desconoce quién fue la última.'])
mundo('15','ruta por tres enlaces',3,'doble',
  'Las cartas de Kavo pasan de una torre a un puente, de allí a una cueva y de allí a su destino. La torre alta conecta con el puente gris y la baja con el rosa. El puente gris lleva a la cueva seca y el rosa a la húmeda. La cueva húmeda despacha a Uloz y la seca a Irvel.',
  ['Mi carta sale de la torre baja.','Mi carta sale de la torre alta.','Mi carta sale de una de las dos torres de Kavo.'],
  '¿Cuál es el destino de mi carta?', 'uloz irvel','llega a|termina en|va a|acabará en|llegará a|se envía a|se dirige a','abierto',
  ['Baja, rosa, húmeda, Uloz.','Alta, gris, seca, Irvel.','Falta identificar la torre.'])
mundo('16','cambios de estado',3,'junto',
  'El cristal del monte Dori tiene tres tonos. Cada golpe de la campana cambia el tono giru a efna, efna a relvo o relvo a giru. Un golpe de caja lo devuelve siempre a relvo. Nada más lo altera. Al alba estaba en giru.',
  ['Después sonó la campana, luego la caja y por último la campana.','Después sonó la caja y luego la campana dos veces.','Después sonaron dos golpes de campana y uno de caja. Se perdió el orden de los tres golpes.'],
  '¿En qué tono quedó al final el cristal?', 'giru efna','quedó en|queda en|quedaría en|termina en|terminó en|pasa a|volvió a','abierto',
  ['Giru, efna, relvo, giru.','Giru, relvo, giru, efna.','El último reinicio puede dejar cero, uno o dos golpes de campana pendientes.'])
mundo('17','prioridad de documentos',3,'dialogo',
  'Cada gruta tiene una sola llave. El mapa con sello tiene prioridad sobre cualquier mapa sin sello. Dos mapas con sello tienen la misma autoridad. La llave curva despierta al pez y la recta al topo. El pez pronuncia yulda y el topo pronuncia sepri.',
  [['El mapa verde asigna a la gruta de Ero la llave curva y el mapa rojo la recta.','Solo el mapa rojo tiene sello.'],['El mapa verde asigna a la gruta de Ero la llave curva y el mapa rojo la recta.','Solo el mapa verde tiene sello.'],['El mapa verde asigna a la gruta de Ero la llave curva y el mapa rojo la recta.','Los dos mapas tienen sello.']],
  '¿Qué palabra pronuncia el animal que se despierta al usar la llave de la gruta de Ero?', 'sepri yulda','pronuncia|dirá|dice|pronunciará|pronunciaría|diría','conflicto',
  ['Rojo, recta, topo, sepri.','Verde, curva, pez, yulda.','Los mapas con sello asignan llaves distintas sin desempate.'])
mundo('18','orden relativo',3,'junto',
  'En la carrera de Bez solo participan Epri, Tivon, Jasi y Roa. Nadie empata. La persona que llega en segundo lugar recibe la pluma de oro.',
  ['Jasi llega antes que Roa. Roa llega antes que Epri. Epri llega antes que Tivon.','Jasi llega antes que Epri. Epri llega antes que Roa. Roa llega antes que Tivon.','Jasi llega antes que Epri y que Roa. Tanto Epri como Roa llegan antes que Tivon.'],
  '¿Quién recibe la pluma de oro?', 'roa epri','la recibe|le corresponde a|la gana|se la lleva|se le entrega a|ocupa el segundo lugar','abierto',
  ['Roa queda entre Jasi y Epri.','Epri queda entre Jasi y Roa.','Se desconoce el orden de Roa y Epri.'])
mundo('19','intercambio y selección',3,'dialogo',
  'En Udra hay tres cajas y una gema en cada una. La caja de lino guarda una gema azul, la de barro una verde y la de latón una roja. El guardián de la gema azul se llama Cruno, el de la verde Sibel y el de la roja Arel.',
  [['Primero se intercambian las gemas de lino y barro.','Luego se intercambian las gemas de lino y latón.'],['Primero se intercambian las gemas de barro y latón.','Luego se intercambian las gemas de lino y latón.'],['Primero se intercambian las gemas de dos cajas sin anotar cuáles.','Luego se intercambian las gemas de lino y latón.']],
  '¿Cómo se llama el guardián de la gema que queda en la caja de lino?', 'arel sibel','se llama|la guarda|la protege|la custodia|le corresponde a','abierto',
  ['La roja permanece en latón hasta pasar a lino.','La verde pasa de barro a latón y de allí a lino.','La primera permuta es desconocida.'])
mundo('20','conjunción con contexto temporal',3,'doble',
  'En Zalo, al amanecer rige la marea clara y al anochecer la oscura. Durante la marea clara el cobre se ablanda y el hierro se endurece. Durante la oscura sucede lo contrario. Una varilla blanda abre la puerta Tinel y una dura abre la puerta Ruba. Solo abre una puerta.',
  ['La varilla de cobre de Jef se usa al anochecer.','La varilla de hierro de Jef se usa al anochecer.','La varilla de cobre de Jef se usa una sola vez. Dos crónicas de igual autoridad sitúan ese mismo uso al amanecer y al anochecer, respectivamente.'],
  '¿Qué puerta abre la varilla de Jef?', 'ruba tinel','abre|abrirá|abriría|destraba|permite abrir','conflicto',
  ['Anochecer, oscura, cobre duro, Ruba.','Anochecer, oscura, hierro blando, Tinel.','Las horas incompatibles conducen a puertas distintas.'])
mundo('21','rectificación de una excepción',3,'dialogo',
  'En Anvi las criaturas de alas anchas viven en riscos y las de alas finas en dunas. La única excepción son las que llevan cascabel, que viven en el lugar opuesto. En los riscos se come malbi y en las dunas se come nersa.',
  [['La criatura Ral tiene alas anchas y lleva cascabel.','Corrijo solo la parte del cascabel. Ral no lleva cascabel.'],['La criatura Ral tiene alas finas y lleva cascabel.','Corrijo solo la parte del cascabel. Ral no lleva cascabel.'],['La criatura Ral tiene alas anchas y lleva cascabel.','Retiro solo la parte del cascabel. Ya no sé si lo lleva.']],
  '¿Qué se come donde vive Ral?', 'malbi nersa','se come|comen|come|se comería|se consume|se sirve','abierto',
  ['Anchas sin cascabel, riscos, malbi.','Finas sin cascabel, dunas, nersa.','La retractación deja abierta la excepción.'])
if(textos.length!==63 || new Set(textos.map(t=>t.clave)).size!==63)throw Error('número de casos')
for(const [archivo,datos] of Object.entries({textos,oraculos}))writeFileSync(archivo+'.json',JSON.stringify(datos,null,2)+'\n')
