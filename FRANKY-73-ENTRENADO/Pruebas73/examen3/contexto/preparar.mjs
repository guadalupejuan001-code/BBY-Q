import {writeFileSync} from 'node:fs'
const entradas=[], oraculos=[]
// Una sola intervención varía. Las posiciones de las pistas y el número de turnos son libres.
function trio(id,historia,opciones,respuestas,relacion,foco){
  for(const [i,v] of opciones.entries()){
    const caso=id+'-'+['p','q','u'][i]
    entradas.push({caso,turnos:historia.map(t=>t.replace('@',v))})
    oraculos.push({caso,objetivo:i===2?null:i,respuestas,relacion,foco})
  }
}
trio('tejado', [
  'Ya terminamos de pintar la caseta del huerto.',
  'Las paredes quedaron blancas. El tejado lo dejamos @.',
  'Mañana viene mi hermana a ver cómo quedó.',
  '¿De qué color es el tejado de la caseta?'
],['verde','rojo','de un color más vivo'],['verde','roj[oa]'],'(?:es|quedo|dejamos|pintamos|pintaste|tiene|esta|tejado)(?: de)?(?: color)?','color|tejado|pint|tonalidad')
trio('oficio',[
  'En el taller hay dos personas que se llaman casi igual. Una es Irene y la otra, Iris.',
  '@',
  '¿Cómo se llama la carpintera?'
],['Irene es la carpintera e Iris se ocupa del vidrio.','Iris es la carpintera e Irene se ocupa del vidrio.','Una trabaja la madera y la otra se ocupa del vidrio.'],['irene','iris'],'(?:es|se llama|seria|llaman)|^@ (?:es la carpintera|trabaja la madera|se ocupa de la madera)','carpinter|madera|iren|iris|taller|quien|nombre')
trio('traslado',[
  'He vaciado el desván. Antes guardaba allí el telescopio.',
  'El telescopio ahora está @.',
  'Por cierto, me han regalado un libro de astronomía.',
  '¿Dónde tengo ahora el telescopio?'
],['en el garaje','en el comedor','en otro sitio'],['garaje|cochera','comedor'],'(?:esta|tienes|guardas|pusiste|llevaste|dejaste|encuentra|encuentras|ahora|guarda|guarde|lo tengo) (?:ahora )?en (?:el|la)','telescopio|donde|lugar|ubicacion|sitio|habitacion')
trio('apodo',[
  'Hay un gato que se ha hecho dueño del patio.',
  'Al principio lo llamábamos Bigotes, pero ya nadie le dice así.',
  '@',
  '¿Cómo le decimos ahora al gato?'
],['Ahora le decimos Copito.','Ahora le decimos Trueno.','Entre todos le buscamos un apodo nuevo.'],['copito','trueno'],'(?:es|decimos|dicen|llamais|llaman|llamamos|llama|dices|le decis|pusisteis|apodamos)','gato|apodo|llam|nombre|dec[iu]|mote')
trio('comida',[
  'Estoy preparando la merienda para una excursión. Voy a llevar peras y pan.',
  'A Celia le encantan las peras. En cambio, la fruta favorita de Mauro es @.',
  '¿Qué fruta le gusta más a Mauro?'
],['la piña','la sandía','otra distinta'],['pina|anana','sandia'],'(?:es|gusta|gustan|prefiere|encanta|favorita|elige)(?: mas)?(?: la)?','mauro|fruta|favorit|gust|prefiere')
trio('rectificacion',[
  'El ensayo del coro es el lunes por la tarde.',
  'Acabo de mirar el cartel. Me equivoqué, el ensayo es @.',
  'Lo de la tarde sí estaba bien.',
  'Entonces, ¿qué día ensayamos?'
],['el martes','el jueves','otro día'],['martes','jueves'],'(?:es|sera|ensayamos|ensayas|ensayan|ensayais|ensayo|toca|quedo|cambio|hace|realiza|celebra|seria|hay ensayo)(?: para)?(?: el)?','dia|fecha|cuando|ensay|coro|cartel')
trio('sobra',[
  'Para la fiesta compré un globo azul y uno amarillo, nada más.',
  'Al inflarlos se pinchó @.',
  '¿De qué color es el globo que me queda?'
],['el azul','el amarillo','uno de los dos'],['amarill[oa]','azul'],'(?:es|queda|quedo|tienes|seria|sobrevivio|quedaria|sigue|sera)(?: el)?(?: globo)?(?: de color)?|^@ (?:es el que|sigue|queda|quedo)','globo|pincho|pinchad|revento|color|cual|explot')
trio('llaves',[
  'Olga empezó el día con las llaves del local y luego se las pasó a Luis.',
  'Después Luis se las dio a @.',
  'Ya no han cambiado de manos.',
  '¿Quién tiene las llaves del local?'
],['Silvia','Bruno','otra persona'],['silvia','bruno'],'(?:tiene|recibio|es|quedaron con|las dio a|las paso a|en manos de|tendra)(?: ahora)?|^@ (?:las |se |es |tiene|recibio)','llaves|quien|persona|luis|entreg|recibio')
trio('antes',[
  'El programa del festival solo trae teatro y circo.',
  '@',
  '¿Con qué empieza el festival?'
],['El circo va justo después del teatro.','El teatro va justo después del circo.','No alcanzo a leer las horas.'],['teatro','circo'],'(?:empieza|empezara|comienza|abre|inicia|arranca|va|viene|primero|es|seria)(?: con)?(?: el)?|^@ (?:abre|empieza|va primero|es el primero|da comienzo)','orden|primero|festival|circo|teatro|hora|programa|antes')
trio('escondite',[
  'Mis sobrinos han escondido una canica en una de las dos cajas del salón.',
  'Una caja es de cartón y la otra es de madera.',
  '@',
  '¿En qué caja está la canica?'
],['La de madera está vacía.','La de cartón está vacía.','Desde aquí parecen iguales.'],['carton','madera'],'(?:esta|estara|encuentra|quedo|seria|es|tiene que estar|debe estar|puede estar|escondieron|queda)(?: en)?(?: la)?(?: caja)? de|^@ (?:es la que|contiene|tiene)','caja|canica|vacia|carton|madera')
trio('equipo',[
  'En la liga del barrio tenemos dos equipos, los Lobos y los Linces.',
  'En la final ganaron los @.',
  'Me quedé sin voz de tanto gritar.',
  '¿Quién ganó la final?'
],['Lobos','Linces','que jugaban en casa'],['lobos','linces'],'(?:ganaron|gan[o]|vencieron|son|fueron|eran|campeones|es|gano el equipo de)(?: la final)?(?: los)?|^@ (?:ganaron|vencieron|fueron|son)','lobos|linces|quien|equipo|gana|gano|final|casa')
trio('cantidad',[
  'He hecho cinco empanadas para compartir.',
  'Entre los vecinos se han comido @.',
  '¿Cuántas empanadas me quedan?'
],['dos','tres','unas cuantas'],['tres|3','dos|2'],'(?:quedan|sobran|quedarian|sobrarian|quedaron|tienes|hay|son|resultado es|igual a|=)(?: todavia| aun)?|^@ empanadas (?:quedan|te quedan)','cuantas|numero|cantidad|comi|empanad')
trio('barco',[
  'Estoy leyendo una novela de aventuras que transcurre en un barco llamado Horizonte.',
  'Su capitana se llama @.',
  'El primer capítulo cuenta una tormenta tremenda.',
  '¿Cómo se llama la capitana del Horizonte?'
],['Elvira','Nora','igual que la autora'],['elvira','nora'],'(?:se llama|llamada|llaman|es|seria)|^@ es la capitana','capitana|autora|nombre|llam|horizonte')
trio('preferencia',[
  'He probado dos aficiones este invierno, el dibujo y la costura.',
  'Aunque me entretengo con las dos, prefiero @.',
  '¿Cuál de las dos me gusta más?'
],['el dibujo','la costura','una de ellas'],['dibujo|dibujar','costura|coser'],'(?:prefieres|gusta|prefiero|gusto|favorita es|es|elegirias|seria)(?: mas)?(?: el| la)?|^@ (?:es|te gusta)','aficion|dibujo|costura|cual|gust|pref')
trio('parada',[
  'La línea nueva tiene solo tres paradas. Sale del puerto y termina en la plaza.',
  'En medio para @.',
  'Si subo en el puerto y me bajo en la siguiente, ¿dónde me bajo?'
],['en el museo','en el mercado','en un edificio antiguo'],['museo','mercado'],'(?:bajas|bajarias|bajaras|bajarte|es|queda|esta|para|llegas|seria|sera)(?: en)?(?: el)?','parada|edificio|medio|entre|donde|ruta|lugar')
trio('turno',[
  'Somos tres para leer en voz alta, Ana, Teo y Vera.',
  'Ana lee primero. @',
  '¿A quién le toca leer en segundo lugar?'
],['Vera cierra la ronda.','Teo cierra la ronda.','Los otros dos se están poniendo de acuerdo.'],['teo','vera'],'(?:es|seria|toca|turno de|lee|viene|sigue|corresponde)(?: leer)?(?: en segundo lugar)?(?: a)?|^@ (?:lee|va|es|tiene|le toca)','segund|orden|ultimo|ultima|turno|lee|vera|teo|quien')
trio('material',[
  'En el mercadillo vi un cuenco de barro y un jarrón muy alto.',
  'El jarrón era de @.',
  'Al final solo me llevé el cuenco.',
  '¿De qué estaba hecho el jarrón?'
],['cristal','metal','un material poco común'],['cristal|vidrio','metal'],'(?:era|es|hecho|fabricado|estaba|seria|jarron)(?: de)?','jarron|material|hecho|fabric')
trio('eleccion',[
  'Para la función he preparado un disfraz de búho y otro de zorro.',
  '@',
  '¿De qué se va a disfrazar Leo?'
],['Leo se ha quedado con el de búho.','Leo se ha quedado con el de zorro.','Leo ya ha elegido uno.'],['buho','zorro'],'(?:disfrazar|disfraza|disfrazara|ira|va|vestira|lleva|llevara|eligio|con|es|seria)(?: el)?(?: disfraz)?(?: de)?','leo|disfraz|elig|buho|zorro|cual|eleccion')
trio('planta',[
  'Tenemos albahaca en el balcón y lavanda junto a la puerta.',
  '@',
  'Se me ha olvidado regar hoy.',
  '¿Qué planta hay ahora en el balcón?'
],['Esta mañana cambié las dos plantas de sitio, una por otra.','Esta mañana dejé las dos plantas donde estaban.','Hoy alguien ha estado moviendo macetas y no sé cómo ha quedado todo.'],['lavanda','albahaca'],'(?:hay|queda|es|esta|seria|habra|estara|tienes|tengo|quedo|puse)(?: ahora)?(?: la)?|^@ (?:esta|se encuentra|quedo|es la que)','planta|maceta|balcon|sitio|ubicacion|albahaca|lavanda|cambio')
trio('lengua',[
  'En el cine del pueblo ponen dos películas esta noche.',
  'La comedia es en inglés y el documental en @.',
  'Voy a ver el documental.',
  '¿En qué idioma está la película que voy a ver?'
],['francés','italiano','otro idioma'],['frances','italiano'],'(?:esta|es|sera|veras|hablan|documental|pelicula|idioma|rodado|filmado)(?: en)?','idioma|documental|lengua|pelicula|habla')
trio('altura',[
  'En el jardín hay un pino, un olmo y un roble.',
  'El roble es más bajo que los otros dos.',
  '@',
  '¿Cuál es el árbol más alto del jardín?'
],['El pino supera en altura al olmo.','El olmo supera en altura al pino.','Me cuesta comparar los otros dos desde aquí.'],['pino','olmo'],'(?:es|seria|sera|parece|alto|resulta ser)(?: el)?|^@ (?:es el mas alto|supera|es mas alto)','alto|altura|mide|arbol|olmo|pino|compar')
trio('destino',[
  'Me he apuntado a una salida en bicicleta que empieza en Burgos.',
  'Terminamos la ruta en @.',
  'Es mi primera salida en grupo.',
  '¿En qué ciudad acaba mi ruta?'
],['León','Soria','otra ciudad'],['leon','soria'],'(?:es|sera|termina|terminais|terminamos|terminaras|acaba|acabara|llegas|destino|finaliza|llegada)(?: en| a)?','ciudad|destino|ruta|termin|acaba|llegada|donde')
for(const [file,data] of Object.entries({entradas,oraculos}))writeFileSync(file+'.json',JSON.stringify(data,null,2)+'\n')
