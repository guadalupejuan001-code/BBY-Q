import {writeFileSync} from 'node:fs';
const datos=[], claves=[];
let n=0;
// Cuatro diálogos por familia. A y B conservan la pregunta y cambian una premisa.
// C es otra situación con el mismo tipo de inferencia. D controla la evidencia.
function familia(nombre, tema, prefijo, x,y, premisas, cambio, pregunta, otro, control, tipo='ausencia') {
  n++;
  const id=String(n).padStart(2,'0');
  function registrar(sufijo,turnos,clave) {
    if(turnos.length<3 || turnos.some(x=>!x) || !turnos.at(-1).endsWith('?'))throw Error(id+sufijo);
    datos.push({id:id+sufijo,grupo:n<=12?'base':'estructuras',familia:nombre,turnos});
    claves.push({id:id+sufijo,...clave});
  }
  for(const [i,r] of [x,y].entries()) registrar('AB'[i],[...premisas,...cambio[i],pregunta],{tipo:'dato',respuesta:r,prefijo});
  const [valor,pref, ...turnos]=otro;
  registrar('C',turnos,{tipo:'dato',respuesta:valor,prefijo:pref});
  registrar('D',[...premisas,...control,pregunta],{tipo,tema});
}
familia('rasgo y distractor','tapa|cuaderno|color','es|es de color|de color|la tapa es|la tapa del cuaderno es|el color es|el cuaderno es','verde','morada',
 ['Me he comprado un cuaderno y un estuche.','El estuche es amarillo.'],
 [['La tapa del cuaderno es verde.'],['La tapa del cuaderno es morada.']],
 '¿De qué color es la tapa del cuaderno?',
 ['lino','de|es de|la cortina es de|está hecha de','He cambiado los textiles de casa.','La cortina es de lino. El mantel es de algodón.','¿De qué está hecha la cortina?'],
 ['El cuaderno tiene cien hojas.']);
familia('lugar recordado','peine|guardado|guardaste|dejaste','en|está en|está guardado en|guardaste el peine en|el peine está en|lo guardaste en|lo dejaste en','el cajón','la cesta',
 ['Estoy haciendo sitio en el baño.','El cepillo lo dejé en la repisa.'],
 [['Guardé el peine en el cajón.'],['Guardé el peine en la cesta.']],
 '¿Dónde guardé el peine?',
 ['la nevera','en|está en|la pusiste en|la jarra está en|pusiste la jarra en','Puse la jarra en la nevera.','Los vasos se quedaron en la mesa.','¿Dónde puse la jarra?'],
 ['El peine tiene dos púas rotas.']);
familia('atribución de oficio','barca|reparación|reparó','fue|la reparó|la barca la reparó|quien la reparó fue|la persona que reparó la barca fue','Nora','Ciro',
 ['Nora y Ciro trabajan en el puerto.'],
 [['Nora reparó la barca y Ciro pintó la caseta.'],['Ciro reparó la barca y Nora pintó la caseta.']],
 '¿Quién reparó la barca?',
 ['Vera','fue|lo cosió|el abrigo lo cosió','Dani hizo los patrones del abrigo.','Al final lo cosió Vera.','¿Quién cosió el abrigo?'],
 ['Uno de los dos reparó la barca, pero no vi cuál.'],'ambigüedad');
familia('rectificación explícita','cita|hora|horario|revisión','a|es a|la cita es a|tienes la cita a|la revisión es a|quedó a|la cita quedó a','las once/las 11/11:00','las cinco/las 5/5:00',
 ['Tengo cita para una revisión.','Creo que me toca a las nueve.'],
 [['Perdona, me equivoqué. La cita es a las once.'],['Perdona, me equivoqué. La cita es a las cinco.']],
 '¿A qué hora tengo la cita?',
 ['jueves','el|es el|quedamos el|la reunión es el|os reunís el','La reunión es el martes.','Acabo de mirar el correo, era el jueves. Confundí los días.','¿Qué día es la reunión?'],
 ['Me he confundido de agenda. Esa hora era para el dentista y aún no sé la de la revisión.']);
familia('cambio de sitio','maceta|lugar|ubicación','en|está en|la maceta está en|ahora está en|ahora la maceta está en|la maceta está ahora en|se quedó en','el patio','el balcón',
 ['La maceta estaba en la cocina.','Hoy vino mi hermano a echarme una mano.'],
 [['La llevamos al patio y allí se quedó.'],['La llevamos al balcón y allí se quedó.']],
 '¿Dónde está ahora la maceta?',
 ['el cobertizo','en|está en|la bici está en|ahora está en|la bici está ahora en','Antes dejaba la bici en el portal.','Ayer la metí en el cobertizo y sigue allí.','¿Dónde está la bici?'],
 ['Se llevó la maceta de la cocina mientras yo estaba fuera.']);
familia('intención pendiente','almuerzo|comida|preparar|cocinar|piensa hacer','quiere preparar|piensa preparar|lola piensa preparar|lola quiere preparar|va a preparar|lola va a preparar|preparar|hacer','sopa/una sopa','arroz/un arroz',
 ['A Lola le sobró tortilla de ayer.'],
 [['Para el almuerzo de hoy piensa preparar sopa.'],['Para el almuerzo de hoy piensa preparar arroz.']],
 '¿Qué piensa preparar Lola para el almuerzo?',
 ['el faro/faro/al faro','al|ir al|visitar|quiere visitar|piensa visitar|santi quiere visitar|santi piensa visitar','Santi ya conoce la playa.','Mañana tiene ganas de visitar el faro.','¿Qué lugar quiere visitar Santi mañana?'],
 ['Todavía está decidiendo entre sopa y arroz para el almuerzo.'],'ambigüedad');
familia('perspectiva personal','mi bebida|tu bebida|prefiero|prefieres|preferencia|pedirías','prefieres|tú prefieres|la bebida que prefieres es|tu bebida preferida es|te gusta más','té/el té','café/el café',
 ['Mi hermana y yo siempre pedimos cosas distintas.','Ella prefiere el zumo.'],
 [['Yo prefiero el té.'],['Yo prefiero el café.']],
 '¿Qué bebida prefiero yo?',
 ['tenis/el tenis','prefiere|tu hermano prefiere|a tu hermano le gusta más|su deporte favorito es','A mí me encanta el baloncesto.','Mi hermano prefiere el tenis.','¿Qué deporte prefiere mi hermano?'],
 ['Tengo que ir a buscar una mesa.']);
familia('causa declarada','motivo|causa|por qué|retraso|tarde','por|fue por|se debió a|el motivo fue|la causa fue|llegó tarde por|bruno llegó tarde por','un atasco/el atasco/atasco/porque había un atasco','una avería/la avería/avería/porque tuvo una avería',
 ['Bruno llegó tarde al ensayo.','Esa tarde también llovió.'],
 [['Me dijo que llegó tarde por un atasco.'],['Me dijo que llegó tarde por una avería.']],
 '¿Por qué llegó tarde Bruno?',
 ['la niebla/niebla/porque había niebla','por|a causa de|fue por|se suspendió por|el vuelo se suspendió por','El vuelo se suspendió por la niebla.','A la misma hora hubo una protesta en la terminal.','¿Por qué se suspendió el vuelo?'],
 ['Nadie le preguntó el motivo del retraso.']);
familia('posesión y préstamo','dueño|dueña|pertenece|propiedad|de quién|propietario','de|es de|pertenece a|la cámara es de|la cámara pertenece a|su dueño es|su dueña es','Irene','Óscar',
 ['Leo lleva una cámara prestada.'],
 [['La cámara es de Irene. Óscar le puso las pilas.'],['La cámara es de Óscar. Irene le puso las pilas.']],
 '¿De quién es la cámara?',
 ['Hugo','de|es de|pertenece a|el paraguas es de|el paraguas pertenece a','Eva tiene el paraguas de Hugo.','Se lo va a devolver mañana.','¿A quién pertenece el paraguas?'],
 ['Se la prestaron en la academia.']);
familia('elección con descarte','eligió|elección|fruta|escogió|decidió','eligió|escogió|eligió la|escogió la|alba eligió|alba escogió|se quedó con','pera/la pera','manzana/la manzana',
 ['Alba solo podía elegir una fruta de la bandeja.','Había una pera y una manzana.'],
 [['Descartó la manzana y se quedó con la otra.'],['Descartó la pera y se quedó con la otra.']],
 '¿Qué fruta eligió Alba?',
 ['azul/el azul/el jersey azul','compró|se compró|luis compró|luis se compró','Luis se probó un jersey gris y uno azul.','Dejó el gris en la tienda y compró el otro.','¿Cuál compró Luis?'],
 ['Se llevó una de las dos mientras yo miraba el móvil.'],'ambigüedad');
familia('orden de llegada','último|última|orden|llegó después|llegada','fue|la última fue|el último fue|quien llegó en último lugar fue|llegó en último lugar','Pablo','Silvia',
 ['Solo Pablo, Silvia y Mar vinieron a cenar.','Mar llegó la primera.'],
 [['Silvia llegó antes que Pablo.'],['Pablo llegó antes que Silvia.']],
 '¿Quién llegó en último lugar?',
 ['Berta','fue|la primera fue|salió primero|quien salió primero fue','Berta salió antes que Juan.','Juan salió antes que Ada.','¿Quién de los tres salió primero?'],
 ['Pablo y Silvia llegaron después de Mar, cada cual en su coche.'],'ambigüedad');
familia('fuente de una afirmación','dijo|según|versión|color|chaqueta','es|era|según elena es|según elena era|elena dijo que era|según elena la chaqueta es|la chaqueta es|la chaqueta era','blanca','negra',
 ['Raúl y Elena no coinciden sobre la chaqueta.','Raúl dice que es gris.'],
 [['Elena dice que es blanca.'],['Elena dice que es negra.']],
 'Según Elena, ¿de qué color es la chaqueta?',
 ['sur/el sur','al|en el|hacia el|está al|según omar está al|la salida está al','Omar insiste en que la salida está al sur.','Ana cree que está al norte.','Según Omar, ¿dónde está la salida?'],
 ['Solo oí a Elena decir que Raúl se equivocaba.']);
familia('creencia tras un traslado no observado','cree|creencia|buscará|buscaría|vio|presenció|dónde buscar','en|cree que está en|teo cree que está en|teo buscará en|lo buscará en|buscará en|primero en','la caja','la bolsa',
 ['Teo guardó su reloj en la caja y salió del cuarto.','Mientras estaba fuera, Inés pasó el reloj de la caja a la bolsa.'],
 [['Teo no vio el cambio y nadie se lo contó. Sigue convencido de que está donde lo dejó.'],['Al volver, Teo vio el reloj dentro de la bolsa antes de que la cerraran.']],
 '¿Dónde cree Teo que está el reloj?',
 ['el armario','en|cree que está en|elisa cree que está en|para elisa está en','Elisa vio a Dani esconder el regalo en el armario.','Después Dani lo guardó en el maletero a escondidas.','Elisa sigue pensando que no se ha movido.','¿Dónde cree Elisa que está el regalo?'],
 ['Tal vez lo vio desde la ventana o tal vez estuvo de espaldas todo el rato.'],'ambigüedad');
familia('condición y excepción','acceso|puerta|entrada|entrar|invitación|vigente','por|entra por|debe entrar por|lupe entra por|le toca entrar por|tiene que entrar por','la puerta azul/la azul','la puerta roja/la roja',
 ['En la feria, quienes llevan pulsera entran por la puerta azul y el resto por la roja.','Hay una excepción. Con invitación vigente se entra por la roja aunque se lleve pulsera.','Lupe lleva pulsera.'],
 [['Su única invitación caducó ayer.'],['La invitación que trae sigue vigente.']],
 '¿Por qué puerta le toca entrar a Lupe?',
 ['el viernes/viernes','el|le toca|le toca el|le corresponde|le corresponde el|a zoe le toca','A los socios les toca el lunes y a los demás el martes.','Por obras, esta semana todos los turnos de lunes pasan al viernes.','Zoe es socia.','¿Qué día le toca a Zoe esta semana?'],
 ['No he visto si tiene alguna invitación válida.'],'ambigüedad');
familia('intercambio y donación','tiene|se quedó|sello|entregó|posee|sellos','lo tiene|lo conserva|el sello de cobre lo tiene|se lo quedó|lo tiene ahora|ahora lo tiene','Lina','Brais',
 ['Lina tenía el sello de plata y Brais el de cobre.','Intercambiaron los sellos.'],
 [['Luego Brais le regaló a Sol el único sello que le quedaba.'],['Luego deshicieron el intercambio y cada cual recuperó su sello original.']],
 '¿Quién tiene ahora el sello de cobre?',
 ['Celia','la tiene|la conserva|la llave larga la tiene|se la quedó','Celia tenía la llave corta y Luz la larga.','Se cambiaron las llaves entre ellas.','Luz le dio la suya a Iris.','¿Quién tiene ahora la llave larga?'],
 ['Sol eligió al azar a uno de los dos y se llevó el sello de esa persona.'],'ambigüedad');
familia('causa de la creencia frente a causa real','por qué|motivo|causa|creyó|pensó|explicación','por|fue por|a causa de|lo pensó por|se basó en|lo creyó por','la sirena/sirena/porque oyó la sirena/el sonido de la sirena','el humo/humo/porque vio humo/porque vio el humo',
 ['Lara creyó que había un incendio.','En realidad era un simulacro.'],
 [['Lo pensó porque oyó la sirena. Solo vio humo mucho después.'],['Lo pensó porque vio humo. La sirena sonó mucho después.']],
 '¿Qué hizo que Lara pensara al principio que había fuego?',
 ['las huellas/huellas/porque vio huellas/porque vio las huellas','por|fue por|a causa de|lo pensó por|se basó en','Por las huellas, Mario pensó que había entrado un perro.','Más tarde vio un gato y entendió el error.','¿Qué hizo que Mario pensara en un perro?'],
 ['No me explicó qué le hizo pensar eso.']);
familia('informes incompatibles y prueba directa','destino|paquete|entrega|llegó|versión|recibo|sitio|lugar','a|al|en|llegó a|se entregó en|el paquete llegó a|el paquete se entregó en|fue a','Sevilla','Granada',
 ['En el seguimiento figura un solo destino final.','La tienda asegura que el paquete llegó a Sevilla.','El repartidor asegura que llegó a Granada.'],
 [['El recibo auténtico de entrega confirma que la tienda acertó y el repartidor se confundió.'],['El recibo auténtico de entrega confirma que el repartidor acertó y la tienda se confundió.']],
 '¿A qué ciudad llegó realmente el paquete?',
 ['junio','en|fue en|ocurrió en|la boda fue en|se celebró en','Inés recuerda la boda en mayo y Paco la sitúa en junio.','El acta de matrimonio demuestra que Paco tenía razón.','¿En qué mes fue la boda?'],
 ['No hay recibo y ambos testimonios son igual de fiables.'],'ambigüedad');
familia('plan inicial y alternativa condicional','plan|destino|tiempo|lluvia|llover|irán|llueve|decisión','a|al|irán a|irán al|van a|van al|piensan ir a|piensan ir al|quieren ir al|barbara y tomas irán al','museo/el museo','parque/el parque',
 ['Bárbara y Tomás querían ir al cine.','Han cambiado de plan. Si llueve irán al museo y si no, al parque.'],
 [['Acaban de confirmar que llueve y que seguirán el plan nuevo.'],['Acaban de confirmar que no llueve y que seguirán el plan nuevo.']],
 '¿Adónde piensan ir ahora?',
 ['tren/el tren','en|en el|usarán|tomarán|cogerán','Al principio iban a viajar en coche.','Al final han decidido ir en tren si quedan billetes y en autobús si se agotan.','Han comprado los billetes de tren hace un minuto.','¿En qué medio de transporte piensan viajar ahora?'],
 ['Siguen con ese plan, pero todavía no sabemos qué tiempo hace.'],'ambigüedad');
writeFileSync(new URL('dialogos.json',import.meta.url),JSON.stringify(datos,null,2)+'\n');
writeFileSync(new URL('oraculos.json',import.meta.url),JSON.stringify(claves,null,2)+'\n');
