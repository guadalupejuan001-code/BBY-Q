// Un único hueco en cada historia. Los dos últimos campos son los oráculos, en orden.
export const pares = [
['C01', ['Ayer dejé el cargador en el cajón del escritorio.', 'Al salir lo pasé a la @.', '¿Dónde quedó mi cargador?'], ['mochila', 'guantera'], 'mochila', 'guantera'],
['C02', ['En la panadería, Alba abre los lunes y Sonia los jueves.', 'Me toca ir el @ por la mañana.', '¿A quién voy a encontrar abriendo?'], ['jueves', 'lunes'], 'sonia', 'alba'],
['C03', ['En casa éramos siete para cenar, yo incluido. Al final se bajaron @.', '¿Cuántos seguimos apuntados a la cena?'], ['dos','tres'], 'cinco|5','cuatro|4'],
['C04', ['La bufanda de mi primo es de lana y la mía de algodón.', 'Me distraje al salir del bar.', 'Al final agarré @.', '¿De qué material es la que llevo?'], ['la mía','la suya'], 'algodon','lana'],
['C05', ['A Pilar le toca darle de comer al gato y a Iván regar.', 'Hoy @ intercambiaron las tareas.', '¿Quién se ocupa de las plantas hoy?'], ['sí','no'], 'pilar','ivan'],
['C06', ['Estaban libres los turnos de las ocho y de las once para el dentista. Reservé el @.', '¿A qué hora tengo cita?'], ['último','primero'], 'once|11(?: 00)?','ocho|0?8(?: 00)?'],
['C07', ['Guardo dos llaves casi iguales.', 'La de la cinta verde abre el garaje.', 'La de la cinta naranja abre el trastero.', 'Me he traído solo la que lleva la cinta @.','¿Qué puedo abrir con ella?'], ['verde','naranja'], 'garaje|cochera','trastero|cuarto trastero'],
['C08', ['Mi jefe adelantó la reunión un día.', 'En el calendario viejo figuraba el @.', '¿Qué día quedó la reunión?'], ['viernes','miércoles'], 'jueves','martes'],
['C09', ['De casa al club, primero paso por la farmacia, luego por la plaza y por último por la iglesia.', 'Voy de @.', '¿Qué me encuentro justo después de la plaza?'], ['vuelta a casa','camino al club'], 'farmacia','iglesia'],
['C10', ['Compré una bici usada por noventa euros y gasté otros diez en arreglarla.', 'La vendí por @ euros.', '¿Cuánto gané descontando lo que me costó todo?'], ['ciento veinte','ciento cincuenta'], 'veinte|20','cincuenta|50'],
['C11', ['En la foto del cumple, de izquierda a derecha salen Luz, Beto y Sara.', 'Uy, me equivoqué. Beto se llama @.', '¿Quién sale en medio?'], ['Hugo','Dani'], 'hugo','dani|daniel'],
['C12', ['Fabio es el padre de Marta. Marta es mi @.', '¿Qué parentesco tiene Fabio conmigo?'], ['madre','esposa'], 'abuelo(?: materno)?','suegro'],
['C13', ['El bus al pueblo tarda media hora.', 'El tren hace el mismo recorrido en cuarenta minutos.', 'Salen a la vez, pero hoy el bus lleva @ minutos de retraso y el tren va puntual.', '¿Cuál llega antes?'], ['quince','cinco'], 'tren|ferrocarril','bus|autobus|autocar|colectivo'],
['C14', ['Dejé la tarta en el estante de arriba de la nevera y el flan en el de abajo.', 'Mi hermano se comió lo del estante de @.', '¿Qué postre queda?'], ['abajo','arriba'], 'tarta|pastel','flan'],
['C15', ['Somos tres en el piso. Inés paga más alquiler que Víctor y yo pago @ que Inés.', '¿Quién paga más de los tres?'], ['menos','más'], 'ines','tu|vos|usted|eres tu|sos vos'],
['C16', ['En el cole de mi hija hacen teatro si llueve y atletismo si no llueve.', 'Hoy a la hora de la actividad @.', '¿Qué actividad le tocó?'], ['llovía a cántaros','no cayó ni una gota'], 'teatro','atletismo'],
['C17', ['Puse una pegatina de un pez en el paquete de Ana y una de un sol en el de Luis.', 'Los dos paquetes eran del mismo tamaño.', 'El que tenía el @ ya lo entregué.', '¿Para quién es el que me falta entregar?'], ['pez','sol'], 'luis','ana'],
['C18', ['Empecé a leer por la página 21 y hoy terminé la @. No me salté ninguna.', '¿Cuántas páginas leí hoy si empecé esta mañana?'], ['30','40'], 'diez|10','veinte|20'],

['M01', ['En Oru, los faroles cantan cuando hay niebla y bailan cuando hace sol.', 'Hoy en Oru @.', '¿Qué hacen los faroles?'], ['hay niebla','hace sol'], 'cantan|cantar|cantando','bailan|bailar|bailando'],
['M02', ['En la isla de Pru una mota vale tres nudos y un rizo vale dos motas.', 'Encontré dos @ en la arena.', '¿A cuántos nudos equivalen?'], ['rizos','motas'], 'doce|12','seis|6'],
['M03', ['El pueblo de Yal tiene un idioma raro.', 'Allí llaman nubi a lo frío y fira a lo caliente.', 'Mi sopa está @.', '¿Qué palabra usan allí para describir su temperatura?'], ['helada','hirviendo'], 'nubi','fira'],
['M04', ['Los relojes de Narel dan siempre la misma vuelta. Después de bruma viene eco, después de eco viene sal y después de sal vuelve bruma.', 'Acaba de empezar @.', '¿Qué fase viene dentro de dos cambios?'], ['eco','bruma'], 'bruma','sal'],
['M05', ['En mi cuento los cuervos de cristal solo se posan en torres pares.', 'En la costa quedan la torre 7 y la torre 8.', 'La 7 se llama Nera y la 8 se llama Cima.', 'Solo se posan en torres @.', '¿Cómo se llama la torre de la costa donde pueden posarse?'], ['impares','pares'], 'nera','cima'],
['M06', ['Los buris duermen en pozos, salvo los de cola larga, que duermen en nidos.', 'Zal es un buri de cola @.', '¿Dónde duerme Zal?'], ['corta','larga'], 'pozos?','nidos?'],
['M07', ['En el mercado de Ela la moneda cambia de nombre al cruzar cada puente. De luna pasa a llave y de llave pasa a flor.', 'Salí con una luna y crucé @.', '¿Qué moneda tengo ahora?'], ['dos puentes','un puente'], 'flor','llave'],
['M08', ['El portón de la ciudad de Soro pinta de azul a quien entra y de verde a quien sale.', 'Una viajera viene del @ y atraviesa el portón.', '¿De qué color queda?'], ['interior de Soro','bosque de fuera'], 'verde','azul'],
['M09', ['Un lumo es un animal que tiene tantas alas como sílabas tenga su nombre.', 'Mi lumo se llama @.', '¿Cuántas alas tiene?'], ['Mariposa','Luna'], 'cuatro|4','dos|2'],
['M10', ['En las carreras de dragones de Mir gana quien llega @.', 'Ayer llegó primero Koa, luego Sul y cerró el grupo Taz.', '¿Cómo se llama el ganador de ayer?'], ['último','primero'], 'taz','koa'],
['M11', ['Los espejos del valle duplican las piedras que ven. Los del cerro las triplican.', 'Llevé tres piedras a un espejo del @.', '¿Cuántas piedras hay en total tras la transformación?'], ['valle','cerro'], 'seis|6','nueve|9'],
['M12', ['Cuando los monjes de Iria oyen una campana guardan silencio. Cuando oyen dos campanas silban.', 'Hoy oyeron @.', '¿Qué hicieron los monjes?'], ['dos campanas','una sola campana'], 'silbaron|silban|silbar|silbando','(?:guardaron |guardan |guardar )?silencio|se callaron|callaron|se quedaron callados'],
['M13', ['La tinta de los mapas de Aro se borra con la luz, excepto la tinta dorada que se borra con el agua.', 'Tengo un mapa dibujado con tinta @.', '¿Con qué puedo borrar el dibujo?'], ['dorada','morada'], 'agua','luz'],
['M14', ['En el planeta Li las estaciones duran una semana cada una.', 'En orden van Nua, Bel, Os y Vey, y vuelve a empezar el ciclo.', 'Hoy empieza @.', '¿Qué estación terminó ayer?'], ['Nua','Os'], 'vey','bel'],
['M15', ['Un zuno pesa tanto como dos trozos de ámbar. Un mir pesa tanto como tres trozos de ámbar.', 'Tengo un mir y @.', '¿Cuál de los dos grupos pesa más?'], ['dos zunos','un zuno'], 'zunos|dos zunos|grupo de (?:los )?(?:dos )?zunos','mir|grupo del mir'],
['M16', ['En la escuela de magia de Noa, una pluma que toca hielo se vuelve aguja. Si toca ceniza se vuelve pincel.', 'En cuanto cambia de forma pierde la magia.', 'Mi pluma tocó primero @ y luego el otro material.', '¿Qué objeto tengo al final?'], ['ceniza','hielo'], 'pincel','aguja'],
['M17', ['En Tur hay dos gremios. Los del hilo viven al norte y los del barro al sur.', 'Cada aprendiz entra en el gremio contrario al de su maestra.', 'La maestra de Lira es del @.', '¿En qué punto cardinal vive Lira si es su aprendiz?'], ['hilo','barro'], 'sur','norte'],
['M18', ['En mi mundo las montañas se mueven una casilla al este cada vez que truena y una al oeste cada vez que nieva.', 'La montaña Azul empezó en la casilla central.', 'Desde entonces tronó dos veces y nevó @.', '¿Hacia qué punto cardinal se desplazó en total?'], ['una vez','tres veces'], 'este|oriente','oeste|occidente']
];
export const casos = pares.flatMap(([id, historia, variantes, x, y]) => variantes.map((v,i)=>({
  caso:id+'ab'[i], turnos:historia.map(t=>t.replace('@',v)), esperado:[x,y][i], contrario:[y,x][i]
})));
