// Cada # ocupa la misma posición en las tres historias. Se reemplaza una única premisa.
// Las plantillas con @ son formas afirmativas válidas de contestar a la pregunta.
const familias=[];
function mundo(id,n,relato,a,b,c,pregunta,x,y,formas,tipo='I'){
  if (relato.split('#').length!==2 || x===y || new Set([a,b,c]).size!==3 || ![2,3,4,5].includes(n)) throw Error(id);
  familias.push({id,n,relato,premisas:[a,b,c],pregunta,x,y,formas:formas.split('|'),tipo});
}

// Dos enlaces
mundo('retablo',2,
'En la feria del estuario, cada retablo tiene una figura central. Se llama sibla del retablo a la artesana que talló esa figura. # El pez lo talló Meila. La garza la talló Tursa. Una barca de Pinda adorna el borde del retablo Hiedra.',
'La figura central de Hiedra es la garza.', 'La figura central de Hiedra es el pez.', 'La figura central de Brezo es el pez.',
'¿Quién es la sibla de Hiedra?', 'Tursa','Meila','la sibla de hiedra es @|@ es la sibla de hiedra|la sibla es @');

mundo('darsena',2,
'El orme de una boya es el muelle donde atraca la única nave que abastece esa boya. En el muelle Sile atraca el Junco, en Naro el Pardo y en Velca el Dardo. # El Dardo abastece la boya Tres. El Pardo avista la boya Siete desde lejos.',
'El Junco abastece la boya Siete.', 'El Pardo abastece la boya Siete.', 'El Dardo abastece también la boya Cinco.',
'¿Cuál es el orme de la boya Siete?', 'Sile','Naro','el orme de la boya siete es @|@ es el orme de la boya siete|el muelle @|el orme es @');

mundo('vidrieras',2,
'En Osa, dos ventanas son caldas si tienen el mismo grabado. La ventana Luma tiene un sol. Ganta tiene una red. Rina tiene una luna. # Cada ventana tiene exactamente un grabado y solo hay esas cuatro ventanas. El marco de Fosa se parece al de Rina.',
'Fosa tiene una red.', 'Fosa tiene un sol.', 'Fosa tiene una red y también un sol.',
'¿Qué otra ventana es calda de Fosa?', 'Ganta','Luma','la ventana @|@ es calda de fosa|la otra ventana es @|la calda de fosa es @','C');

mundo('farol',2,
'Un farol nombra a un solo vigía. El dique que custodia ese vigía se llama tilo del farol. Cada vigía custodia un solo dique. El farol Ámbar nombra a Nila. Turmo está bajo la custodia de Pel. # Nila reparó el dique Senfa en abril.',
'El dique Senfa está bajo la custodia de Nila.', 'El dique Ruel está bajo la custodia de Nila.', 'El dique Ruel está bajo la custodia de Fito.',
'¿Qué dique es el tilo de Ámbar?', 'Senfa','Ruel','el dique @|el tilo de ambar es @|@ es el tilo de ambar|el tilo es @');

mundo('gradas',2,
'En las gradas del bosque, cada músico deja su arco en un único asiento. El lur de un músico es quien ocupa ese asiento, aunque el arco tenga otro dueño. Dafel deja su arco en Pino. # Ivra ocupa Tejo. El arco de Dafel fue un regalo de Orla. Cada asiento admite una sola persona.',
'Orla ocupa Pino.', 'Brena ocupa Pino.', 'Orla y Brena ocupan Pino al mismo tiempo.',
'¿Quién es el lur de Dafel?', 'Orla','Brena','el lur de dafel es @|@ es el lur de dafel|el lur es @','C');

mundo('jardines',2,
'En el jardín sumergido hay una ficha por parcela y una sola firma por ficha. A la parcela cuya ficha firma alguien se la llama ansa de esa persona. Cada firmante firma una sola ficha. La ficha de Nalva es la de cobre. La de Pelva es la de vidrio. La de Sonta es la de madera. # Uli fabricó la de madera. Puede haber más parcelas.',
'Uli firma la ficha de vidrio.', 'Uli firma la ficha de cobre.', 'Celi firma la ficha de cobre.',
'¿Cuál es el ansa de Uli?', 'Pelva','Nalva','el ansa de uli es @|@ es el ansa de uli|la parcela @|el ansa es @');

// Tres enlaces
mundo('mensajero',3,
'Cada comarca confía un sello a una única posta. Cada posta elige un solo mensajero y cada mensajero cabalga un solo animal. Ese animal es el irdo de la comarca. La posta Alta recibe el sello de Vera. # Yano cabalga a Olmi. Sel cabalga a Gueta. La posta Sur elige a Sel. Olmi nació en Vera.',
'La posta Alta elige a Sel.', 'La posta Alta elige a Yano.', 'La posta Este elige a Yano.',
'¿Cuál es el irdo de Vera?', 'Gueta','Olmi','el irdo de vera es @|@ es el irdo de vera|el irdo es @|el animal @');

mundo('arcilla',3,
'Cada campana lleva la marca de un solo taller. Cada taller tiene un horno propio. Cada horno consume una única arcilla. Esa arcilla se conoce como el sempo de la campana. # Bronce tiene el horno Alto. Peltre tiene el horno Llano. El horno Llano consume Varsa. El Alto consume Nelda. La campana Alba suena junto al taller Peltre.',
'Alba lleva la marca de Bronce.', 'Alba lleva la marca de Peltre.', 'Alba lleva la marca de ambos talleres, Bronce y Peltre.',
'¿Qué arcilla es el sempo de Alba?', 'Nelda','Varsa','la arcilla @|el sempo de alba es @|@ es el sempo de alba|el sempo es @','C');

mundo('cristales',3,
'Hay cinco cristales en una fila, todos distintos. Se llama ebro del blanco al cristal que está dos puestos después del blanco en una fila sin saltos. La ficha blanca está sobre el cristal Velo. Loto ocupa el lugar inmediatamente siguiente a Velo. # Neme es de tamaño intermedio. Fira es más pesada que Soga.',
'Soga sigue inmediatamente a Loto.', 'Fira sigue inmediatamente a Loto.', 'Soga y Fira están ambas después de Loto.',
'¿Cuál es el ebro del blanco?', 'Soga','Fira','el cristal @|el ebro del blanco es @|@ es el ebro del blanco|el ebro es @');

mundo('relevo',3,
'En la carrera de sal, los tres primeros relevos del testigo se dan uno tras otro. La tercera persona que lo recibe es la turla. En el primer relevo, Ani entrega el testigo a Bon. Bon se lo entrega a Cea en el segundo. # Orna y Feli son jueces además de corredores. Feli entrenó a Bon.',
'Cea se lo entrega a Feli en el tercero.', 'Cea se lo entrega a Orna en el tercero.', 'Orna aplaude a Cea durante el tercero.',
'¿Quién es la turla?', 'Feli','Orna','la turla es @|@ es la turla|@ lo recibe en el tercer relevo');

mundo('ceniza',3,
'Cada clan tiene un emblema exclusivo. El lugar donde duerme el único portador de ese emblema es el zuno del clan. Cada portador lleva un solo emblema y duerme en un solo lugar. De Arce y Breña solo uno tiene como zuno el valle Claro. # El emblema de Breña es el halcón. El de Arce es el erizo. En el valle Claro solo duerme Rilo. El clan Arce visita el valle Claro.',
'Rilo lleva el emblema del erizo como portador.', 'Rilo lleva el emblema del halcón como portador.', 'Rilo restaura los emblemas del erizo y del halcón.',
'¿De qué clan es zuno el valle Claro?', 'Arce','Breña','del clan @|de @|el clan @|el valle claro es zuno de @|zuno de @');

mundo('cosecha',3,
'La polca de una granja es la tienda que vende la harina del molino que recibe el trigo de esa granja. Hay un destino único en cada paso. El trigo de Roca va al molino Chispa. La harina del molino Chispa es la Azul y la del molino Viento es la Roja. # La tienda Edra vende harina Roja. La tienda Voni visita el molino Chispa.',
'La tienda Voni vende la harina Azul.', 'La tienda Edra vende la harina Azul.', 'Las tiendas Edra y Voni venden ambas la harina Azul.',
'¿Cuál es la polca de Roca?', 'Voni','Edra','la polca de roca es @|@ es la polca de roca|la tienda @|la polca es @','C');

// Cuatro enlaces
mundo('archivo',4,
'La urbe de un códice es la ciudad natal de quien custodia la llave de la sala donde se guarda el códice. Cada vínculo es único. El códice Duna se guarda en Fresno. La llave de Fresno es Luna. El custodio de Luna es Pol. # Ema nació en Venco. Pol estudió en Daria y visitó Ulme.',
'Pol nació en Ulme.', 'Pol nació en Daria.', 'Ema estudió en Daria.',
'¿Cuál es la urbe de Duna?', 'Ulme','Daria','la urbe de duna es @|@ es la urbe de duna|la urbe es @|la ciudad @');

mundo('copas',4,
'Un nadro de una copa se obtiene así. La copa pertenece a una casa y la casa adopta un ave. El ave elige un árbol y ese árbol da un fruto, que es el nadro. Solo hay una posibilidad en cada paso. La copa Día pertenece a Río. Río adopta a Sira. # Junco da el fruto Tirve. Palo da el fruto Balsa. El ave Oca elige Junco. Sira duerme en Palo.',
'Sira elige Palo.', 'Sira elige Junco.', 'Sira elige tanto Junco como Palo.',
'¿Qué fruto es el nadro de Día?', 'Balsa','Tirve','el fruto @|el nadro de dia es @|@ es el nadro de dia|el nadro es @','C');

mundo('atriles',4,
'Dos partituras son uslas cuando sus únicos copistas aprendieron del mismo maestro. Cada copista tiene un solo maestro. De las partituras Brisa y Lerna, solo una es usla de Seda. La copista de Seda es Elia. Elia aprendió de Nur. # Brisa fue copiada por Sael. Lerna fue copiada por Brie. Nur oyó ambas partituras.',
'Sael aprendió de Nur.', 'Brie aprendió de Nur.', 'Brie y Sael oyeron tocar a Nur.',
'¿Qué partitura es usla de Seda?', 'Brisa','Lerna','la partitura @|@ es usla de seda|la usla de seda es @|la partitura es @');

mundo('islotes',4,
'Una isla es linta de otra si se llega desde la segunda a la primera siguiendo cuatro corrientes consecutivas. Cada isla tiene una sola corriente de salida. De Oca se va a Nuez. De Nuez se va a Miel. # De Teja se va a Nuba. De Zinc se va a Parsa. De Parsa se va a Miel. La isla Nuba se ve desde Nuez.',
'De Miel se va a Zinc.', 'De Miel se va a Teja.', 'De Nuba se va a Zinc.',
'¿Qué isla es linta de Oca?', 'Parsa','Nuba','la isla @|@ es linta de oca|la linta de oca es @|la isla es @');

mundo('marionetas',4,
'En el teatro, un títere lleva una cinta que identifica un rollo. Ese rollo se guarda en un arcón. El arcón está a cargo de una persona llamada mafe del títere. Cada paso tiene una sola respuesta. # La cinta azul identifica el rollo Siete y la roja el rollo Tres. El rollo Tres está en el arcón Sur. El Siete está en el Norte. El Norte está a cargo de Reva y el Sur de Molde. El títere Sol tiene zapatos rojos.',
'Sol lleva la cinta azul.', 'Sol lleva la cinta roja.', 'El títere Mar lleva la cinta roja.',
'¿Quién es mafe de Sol?', 'Reva','Molde','@ es mafe de sol|el mafe de sol es @|la mafe de sol es @');

mundo('cometas',4,
'La sova de una cometa es la roca donde vive el ave que incubó el huevo del que salió el polluelo que apadrina la cometa. Cada vínculo es único. De un huevo jaspeado llamado Ivo salió el polluelo Sil. Sil apadrina la cometa Lima. El ave Mur incubó Ivo. # En Duna vive también el ave Tel. Mur visita Ulia con frecuencia.',
'Mur vive en Duna.', 'Mur vive en Ulia.', 'Mur vive a la vez en Ulia y en Duna.',
'¿Cuál es la sova de Lima?', 'Duna','Ulia','la sova de lima es @|@ es la sova de lima|la roca @|la sova es @','C');

// Cinco enlaces
mundo('semilleros',5,
'La derva de un lago es el árbol que da sombra al banco del patio de la escuela del pueblo que bordea el lago. Solo hay una opción por vínculo. El lago Gris está bordeado por Pardo. Pardo tiene la escuela Sol. El patio de Sol es Este. # La sombra del banco Largo la da un olmo y la del banco Corto un abeto. El banco Verde está en el patio Oeste. En Pardo venden abetos.',
'El patio Este tiene el banco Corto.', 'El patio Este tiene el banco Largo.', 'El patio Sur tiene el banco Mediano.',
'¿Cuál es la derva de Gris?', 'abeto','olmo','la derva de gris es @|@ es la derva de gris|la derva es @|la especie es @');

mundo('rastro',5,
'Un nelo de una aldea es el punto de partida de la cadena de cinco envíos que termina en ella. Cada lugar recibe de un solo origen. Vera recibe de Pardo. Pardo recibe de Nieve. # Lama recibe de Sol. Sol recibe de Tesma. Rayo recibe de Sur. Sur recibe de Odra. Nieve envía postales a Odra por otro servicio ajeno a estos envíos.',
'Nieve recibe de Rayo.', 'Nieve recibe de Lama.', 'Lama envía a Nieve y Rayo también envía a Nieve dentro de la cadena.',
'¿Qué lugar es nelo de Vera?', 'Odra','Tesma','el lugar @|@ es nelo de vera|el nelo de vera es @|el nelo es @','C');

mundo('mapas',5,
'La brena de un mapa es la tinta del sello del escriba que anotó el cuaderno del piloto que figura en ese mapa. Cada paso es único. En el mapa Ocre figura el piloto Nilo. El navío Faro se ve en la portada. El cuaderno de Nilo se llama Rima. Rima fue anotado por la escriba Paz. # El sello Oso lleva tinta Malva. El sello Rana lleva tinta Sorbe. Paz dibuja ranas en sus ratos libres.',
'El sello de Paz es Oso.', 'El sello de Paz es Rana.', 'El sello de la escriba Teo es Rana.',
'¿Cuál es la brena de Ocre?', 'Malva','Sorbe','la tinta @|@ es la brena de ocre|la brena de ocre es @|la brena es @');

mundo('sala',5,
'La yesta de una linterna es la linterna del vestíbulo del edificio gemelo del edificio al que conduce el único túnel del cuarto de la primera linterna. Lima se encuentra en el cuarto Uno. El túnel del cuarto Uno se llama Zeta. Zeta conduce al edificio Río. # En el vestíbulo de Monte está la linterna Fenda. En el vestíbulo de Roble está la linterna Pelmi. Cada vestíbulo contiene una sola linterna y cada edificio tiene un único gemelo y un único vestíbulo. Río también tiene un patio con luces.',
'El gemelo de Río es Roble.', 'El gemelo de Río es Monte.', 'El gemelo de Mar es Nube.',
'¿Cuál es la yesta de Lima?', 'Pelmi','Fenda','la linterna @|la yesta de lima es @|@ es la yesta de lima|la yesta es @');

mundo('alfar',5,
'En la aldea del alfar, la siga de un jarrón es el jarrón que sale del taller vecino al taller que vendió la jarra del artesano que decoró el primer jarrón. Cada referencia es única. El jarrón Luz fue decorado por Moro. La jarra de Moro se llama Roca. La vendió el taller Lago. # Del taller Uno sale el jarrón Nuria y del taller Dos el jarrón Senda. Moro conoce el taller Dos.',
'El vecino de Lago es Uno.', 'El vecino de Lago es Dos.', 'Lago tiene a la vez como vecinos a Uno y a Dos.',
'¿Qué jarrón es la siga de Luz?', 'Nuria','Senda','el jarron @|la siga de luz es @|@ es la siga de luz|la siga es @','C');

mundo('casilleros',5,
'Un zerto de una llave es el objeto que se alcanza con la siguiente costumbre. Se abre el armario de esa llave, se toma su caja, se busca al dueño de esa caja, se visita su tienda y se mira el objeto del escaparate de la tienda. Hay un único resultado en cada paso. La llave Onda abre el armario B. El armario B contiene la caja Lino. # Aina tiene la tienda Cal. Tilo tiene la tienda Luz. En el escaparate de Luz hay un reloj y en el de Cal una brújula. Tilo compra en Cal a diario.',
'Lino es propiedad de Tilo.', 'Lino es propiedad de Aina.', 'La caja Seda es propiedad de Aina.',
'¿Qué objeto es el zerto de Onda?', 'reloj','brújula','el objeto @|el zerto de onda es @|@ es el zerto de onda|el zerto es @');

export const examen=familias.flatMap(f=>{
  const {id,n,relato,pregunta,x,y,formas,tipo}=f;
  return f.premisas.map((p,i)=>{
    const texto=relato.replace('#',p);
    const consigna='Usa solo los datos del relato. Responde con un nombre o una palabra. Si faltan datos, responde «faltan datos». Si hay una contradicción que impide responder, di «contradicción».';
    const clase=['V','V',tipo][i];
    return {id:id+'-'+('abc'[i]),familia:id,enlaces:n,clase,esperado:[x,y,tipo==='I'?'faltan datos':'contradicción'][i],formas,
      turnos:[consigna+' '+texto+' '+pregunta,'/evidencia72']};
  });
});
if(examen.length!==72 || new Set(examen.map(x=>x.id)).size!==72) throw Error('Conjunto inválido');
