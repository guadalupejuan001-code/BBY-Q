// Cada variante sustituye un único «§». Los oráculos se aplican sin tildes.
export const pares=[];
function par(tema,turnos,variantes,objetivos,antes,despues='(?!)'){
  const numero=pares.length+1;
  if(turnos.join('').split('§').length!==2 || turnos.at(-1).includes('§') ||
     turnos.length<2 || turnos.length>5 || variantes[0]===variantes[1]) throw Error(tema);
  pares.push({numero,grupo:numero<=18?'cotidiano':'inventado',tema,turnos,variantes,objetivos,antes,despues});
}
par('Mudanza', [
 'Dejé las llaves del trastero en el frutero al llegar.',
 'Antes de salir las pasé §.',
 '¿Dónde están ahora las llaves del trastero?'
],['al bolsillo de mi abrigo','al cajón de los cubiertos'],['bolsillo(?: de (?:mi|tu|su|el) abrigo)?','cajon(?: de (?:los )?cubiertos)?'],'estan|estarian|quedaron|las (?:tienes|dejaste|pasaste|pusiste|encuentras)');
par('Guardia', [
 'En la clínica, Ciro cubre la mañana y Belén la tarde.',
 'Hoy §.',
 '¿Quién cubre la tarde hoy?'
],['se cambiaron los turnos','mantuvieron sus turnos'],['ciro','belen'],'cubre (?:la tarde|el turno de tarde)|le (?:toca|corresponde)|esta a cargo','cubre|se encarga|esta de guardia|tiene el turno|trabaja');
par('Compra suelta', [
 'En la frutería me cobraron dos euros por cada kilo de peras. Compré § kilos.',
 '¿Cuánto pagué por las peras?'
],['cuatro','seis'],['(?:8|ocho)(?: euros?)?','(?:12|doce)(?: euros?)?'],'pagaste|has pagado|gastaste|te (?:costaron|cobraron|salieron)|(?:en )?total (?:fue|es|son|da)|son');
par('Bici compartida', [
 'Los dos candados de casa son idénticos, salvo por una pegatina.',
 'El de Eva lleva una luna y el de Álex lleva un pez.',
 'Me prestó su candado §.',
 '¿Qué dibujo lleva el candado que me prestaron?'
],['Eva','Álex'],['luna','pez'],'(?:lleva|tiene|muestra)(?: una pegatina (?:de|con)| un dibujo de)?|el dibujo es');
par('Viaje', [
 'Mañana el bus sale a las diez en punto y el trayecto dura § minutos.',
 '¿A qué hora está prevista la llegada?'
],['veinte','cuarenta'],['(?:10 20|10 y 20|diez y veinte)(?: (?:am|de la manana|h|horas))?','(?:10 40|10 y 40|diez y cuarenta|once menos veinte)(?: (?:am|de la manana|h|horas))?'],'llega(?:s|ras|ra|remos|mos)?|la llegada (?:esta prevista|es|sera|seria)|arriba|estara alli');
par('Cine', [
 'Tengo una entrada de sobra. Se la queda quien me escribió primero.',
 'Rita me mandó el mensaje a las cuatro y media de la tarde.',
 'El de Hugo llegó a las § de la tarde.',
 '¿Quién se queda la entrada?'
],['cuatro y cuarto','cinco'],['hugo','rita'],'se la queda|se (?:queda|lleva) (?:con )?la entrada|la entrada (?:es|sera|va)|le toca','se (?:la )?(?:queda|lleva)|recibe|tiene la entrada|es quien');
par('Biblioteca', [
 'Le presté mi atlas a Inés y mi diccionario a Saúl.',
 'Ya me devolvió su libro §. El otro sigue fuera.',
 '¿Qué libro me falta recuperar?'
],['Inés','Saúl'],['diccionario','atlas'],'te (?:falta|queda)(?: por)?(?: recuperar| recibir)?|deben devolverte|sigue (?:fuera|prestado)|tienes pendiente','sigue (?:fuera|prestado)|es el que');
par('Galletas', [
 'Yo suelo hornear las galletas los domingos.',
 'Esta tanda me dio quince y guardé § para el desayuno.',
 'El resto lo llevé al ensayo.',
 '¿Cuántas galletas llevé al ensayo?'
],['seis','ocho'],['(?:9|nueve)(?: galletas)?','(?:7|siete)(?: galletas)?'],'llevaste(?: al ensayo)?|has llevado|quedaron|sobraron|fueron|son');
par('Mensajería', [
 'El repartidor dejó mi paquete en portería.',
 'Luego bajó mi vecino y lo subió a su piso.',
 'Hace un rato lo llevó §.',
 '¿Dónde quedó mi paquete al final?'
],['a mi despacho','a la farmacia'],['despacho','farmacia'],'esta|quedo|se encuentra|lo (?:dejo|llevo|tienes)|termino');
par('Apodos', [
 'En mi familia hay dos Luis. Al mayor le decimos Lucho y al pequeño, Güicho.',
 'El que me recogió en el aeropuerto fue el §.',
 '¿Cómo le decimos al que vino a buscarme?'
],['mayor','pequeño'],['lucho','guicho'],'le (?:decis|dicen|decimos|llaman|llamais|llamamos)|se llama|su apodo es');
par('Escalera', [
 'Vivo en el segundo y mi prima vive § pisos por encima de mí.',
 '¿En qué piso vive mi prima?'
],['dos','cuatro'],['(?:(?:cuarto|4 o|4º|4)(?: piso)?|piso (?:cuatro|4))','(?:(?:sexto|6 o|6º|6)(?: piso)?|piso (?:seis|6))'],'vive|esta|seria');
par('Merienda', [
 'Para la merienda de los peques sólo quedan yogures de coco y de mango.',
 'La profe ya repartió todos los de §.',
 '¿De qué sabor son los que quedan?'
],['coco','mango'],['mango','coco'],'son|(?:solo )?quedan(?: yogures| los)?|el sabor (?:es|que queda es)|queda');
par('Carpintería', [
 'En el taller tenemos dos sierras. La azul corta madera y la roja corta metal.',
 'Ando cortando un listón de pino.',
 'Para la pieza siguiente voy a cortar §.',
 '¿De qué color es la sierra que me sirve para esa pieza siguiente?'
],['una tabla de roble','una chapa de acero'],['azul','roja|rojo'],'es(?: de color)?|(?:necesitas|usa|usaria|utiliza|te sirve|conviene|sirve)(?: la sierra)?','(?:es la que|sirve|corta|te sirve)');
par('Cita', [
 'Tenía el dentista el miércoles.',
 'Al final me movieron la cita § días más tarde, en la misma semana.',
 '¿Qué día de la semana tengo ahora el dentista?'
],['dos','tres'],['viernes','sabado'],'(?:es|sera|seria|cae|queda|quedo|toca)|tienes(?: la cita| el dentista)?|(?:la|lo) tienes|te toca');
par('Liga de barrio', [
 'En la final quedaron empatados los Pinos y los Olmos.',
 'Fueron a penaltis.',
 'Los Pinos marcaron cuatro en la tanda.',
 'Los Olmos anotaron § en esa misma tanda.',
 '¿Quién ganó la final?'
],['tres','cinco'],['pinos','olmos'],'(?:gano|ganaron)(?: la final)?|vencieron|se impusieron|se llevaron la final|los ganadores son','ganaron|ganan|vencieron|se impusieron|se llevaron');
par('Frascos', [
 'Para que no se mezcle nada, en el bote alto tengo arroz, en el bajo lentejas y en el cuadrado sal.',
 'Acabo de intercambiar el contenido del bote cuadrado con el del §.',
 '¿Qué hay ahora en el cuadrado?'
],['alto','bajo'],['arroz','lentejas'],'hay|tiene|contiene|quedo|quedaron|ahora guarda|esta|estan');
par('Parentesco', [
 'Mica es hija única de Tere. Óscar es hijo de Mica.',
 'El domingo comí con § y con Óscar.',
 '¿Qué parentesco tiene con Óscar la mujer que vino a comer?'
],['Tere','Mica'],['abuela(?: materna)?(?: de oscar)?','(?:madre|mama)(?: de oscar)?'],'es|seria|resulta ser');
par('Recado', [
 'Hoy voy a pasar por la papelería, la panadería y el banco, en ese orden.',
 'Al salir de la papelería me avisaron de que § estaba cerrado, así que me lo salté.',
 '¿Cuál fue mi última parada?'
],['el banco','el local de la panadería'],['panaderia','banco'],'(?:ultima parada|ultimo lugar|ultimo sitio) (?:fue|es)|terminaste|acabaste|(?:por )?ultimo (?:fuiste|pasaste)|fuiste al final|fue');
par('Reloj de Auna', [
 'En Auna las horas se llaman brote, nube y brasa. Se repiten siempre en ese orden.',
 'Ahora es la hora de §.',
 '¿Qué hora viene justo después?'
],['brasa','brote'],['brote','nube'],'viene|sigue|toca|sera|la siguiente es|es|despues (?:es|viene|toca)');
par('Lago mudo', [
 'Los botes de Iri sólo avanzan con palabras. Si uno dice «lun» van al norte y si dice «dar» van al sur.',
 'Subí a uno y dije «§».',
 '¿Hacia dónde avanzó el bote?'
],['lun','dar'],['norte','sur'],'avanzo|se movio|fue|se dirigio|ira|va|se desplazo');
par('Piedras de Yaro', [
 'En Yaro cada piedra hueca vale tres soles y cada piedra lisa vale cinco soles.',
 'Tengo dos piedras § y nada más.',
 '¿Cuántos soles vale lo mío?'
],['huecas','lisas'],['(?:6|seis)(?: soles)?','(?:10|diez)(?: soles)?'],'valen|vale|tienes|suman|son|da|equivalen');
par('Jardín lunar', [
 'Los tulos abren una flor gris al amanecer.',
 'Si esa flor oye música se vuelve verde. Si oye un silbido se vuelve rosa.',
 'Mi tulo sólo oyó § hoy.',
 '¿De qué color quedó su flor?'
],['un silbido','música'],['rosa|rosada','verde'],'(?:es|esta|quedo|se (?:pone|volvio|vuelve|torno|torna|hizo|hace)|sera)(?: de color)?');
par('Corona de Tal', [
 'En Tal hereda la corona el más joven de los hermanos, salvo si nació durante un eclipse. En ese caso hereda el mayor.',
 'Los únicos hermanos son Daro, de 34 años, y Vesi, de 22.',
 'Cuando nació Vesi §.',
 '¿Quién hereda la corona?'
],['hubo un eclipse','no hubo eclipse'],['daro','vesi'],'hereda(?: la corona)?|la corona (?:es|va|pasa)|le (?:corresponde|toca)','hereda|recibe|es quien|sera');
par('Espejos', [
 'En la calle Suma cada espejo cambia las capas negras a blancas y las blancas a negras.',
 'Fui con capa negra y pasé frente a § espejos.',
 '¿De qué color salí vestido?'
],['tres','cuatro'],['blanco|blanca','negro|negra'],'(?:saliste|terminaste|quedas|quedaste)(?: vestido| con capa)?|(?:es|queda|sera|quedo)(?: de color)?');
par('Archipiélago', [
 'En las islas de Dua las cartas sin sello viajan en tortuga y las demás en gaviota.',
 'Ayer envié una carta § sello desde el puerto.',
 '¿Qué animal lleva mi carta?'
],['con','sin'],['gaviota','tortuga'],'(?:la )?(?:lleva|transporta|llevara|llevaria)(?: tu carta)?|viaja|es','lleva|transporta|es la que');
par('Trenes de humo', [
 'Desde Ona salen dos trenes, el de humo violeta llega a Numa y el de humo gris llega a Cadi.',
 'Desde Numa sólo se puede seguir a Silo. Desde Cadi sólo se puede seguir a Jena.',
 'Subí en Ona al de humo §.',
 'Hice un solo transbordo y seguí adelante.',
 '¿Dónde acabé?'
],['gris','violeta'],['jena','silo'],'acabas|acabaste|terminaste|llegaste|estas|te encuentras|tu destino(?: final)? (?:fue|es)');
par('Torre de sal', [
 'La torre de sal tiene tres puertas. La del este se abre con un diente, la del oeste con una pluma y la del sur con un hueso.',
 'Melu trajo § como única llave.',
 '¿Qué puerta puede abrir Melu?'
],['un diente','una pluma'],['este|oriente','oeste|occidente'],'(?:puede|podria|logra) abrir|abre|se abre|es');
par('Calendario', [
 'La semana en Api sólo tiene cuatro días. Son Nil, Ras, Pol y Zem, en ese orden circular.',
 'Hoy es §.',
 '¿Qué día fue anteayer?'
],['Ras','Pol'],['zem','nil'],'era|fue|seria|cayo|corresponde');
par('Fogones', [
 'En la cocina de Nira la sopa se convierte en cristal si la remueves a la derecha y en arena si la remueves a la izquierda.',
 'Al chef se le cayó el gorro.',
 'Yo removí la sopa a la § una vez.',
 '¿En qué se convirtió la sopa?'
],['derecha','izquierda'],['cristal','arena'],'se (?:convirtio|convierte|transformo|transforma|volvio|vuelve)|es|acabo|quedo');
par('Concurso de sombras', [
 'En Lumo gana la sombra más corta. Si empatan, gana la de la izquierda.',
 'A la izquierda está Runa con una sombra de siete pasos. A la derecha está Keli con una de § pasos.',
 '¿Quién gana?'
],['siete','seis'],['runa','keli'],'gana|ganaria|vence|se impone|la ganadora es','gana|vence|es la ganadora|se impone');
par('Nidos flotantes', [
 'Cada ave de Eno deja dos huevos por noche. Al amanecer desaparece exactamente un huevo de cada nido ocupado.',
 'Mi nido estaba vacío al anochecer.',
 'Anoche durmieron ahí § aves.',
 '¿Cuántos huevos quedaron en el nido justo después del amanecer?'
],['dos','tres'],['(?:3|tres)(?: huevos)?','(?:5|cinco)(?: huevos)?'],'quedan|quedaron|quedarian|hay|son|tienes|habra');
par('Idioma de Bera', [
 'En Bera «mi» quiere decir agua y «tu» significa fuego. Poner «zo» delante de algo significa que lo pides.',
 'Una viajera acaba de decir «zo §».',
 '¿Qué pide la viajera?'
],['tu','mi'],['fuego','agua'],'pide|esta pidiendo|solicita|quiere|ha pedido');
par('Taller de sueños', [
 'Los sueños de Oru vienen en sobres de seda o de papel.',
 'Los de seda los abre un músico. Los de papel los abre un pintor.',
 'El músico trabaja en el faro y el pintor en el molino.',
 'Encontré un sueño en un sobre de §.',
 '¿Dónde trabaja quien abre ese sueño?'
],['papel','seda'],['molino','faro'],'trabaja|esta|se encuentra|su lugar de trabajo es');
par('Luciérnagas', [
 'Las luciérnagas de Ir sólo saben contar destellos. Con menos de cinco, duermen. Con cinco o más, bailan.',
 'Encendí la linterna § veces delante de ellas.',
 '¿Qué hacen ahora las luciérnagas?'
],['cinco','cuatro'],['bailan|bailando|bailar|danzan','duermen|durmiendo|dormidas|dormir'],'las luciernagas|estan|siguen|se ponen|empiezan|van|deberian|ahora');
par('Bazar de piedra', [
 'En el bazar de Ulo sólo hay dos monedas, lunas y rayos. Una luna se cambia por cuatro rayos.',
 'Llegué con tres lunas.',
 'Cambié todas y gasté § rayos en una taza.',
 '¿Cuántos rayos me quedan?'
],['tres','cinco'],['(?:9|nueve)(?: rayos)?','(?:7|siete)(?: rayos)?'],'te quedan|te quedaron|te quedarian|tienes|sobran|quedan|son');
par('Banderas de niebla', [
 'En el valle de Er una bandera con círculos anuncia lluvia y una con rayas anuncia viento.',
 'Con lluvia suspenden el desfile y con viento lo trasladan al túnel.',
 'Acaban de izar la bandera con §.',
 '¿Qué va a pasar con el desfile?'
],['rayas','círculos'],['tunel','suspendido|suspende|suspendera|suspenderan|suspenden|cancelado|cancelan|cancelara|cancela|cancelaran|suspender|cancelar'],'lo (?:trasladan|trasladaran|llevan|llevaran)|se (?:traslada|trasladara|llevara a cabo|hara|celebrara|mueve|movera)|sera|queda|se|lo|van a|se va a|el desfile se|el desfile queda');
if(pares.length!==36) throw Error('faltan pares');
export const casos=pares.flatMap(p=>p.variantes.map((v,i)=>({
 id:String(p.numero).padStart(2,'0')+'ab'[i], i, p,
 historia:p.turnos.map(t=>t.replace('§',v))
})));
