// Cada posición de un trío conserva su propia conversación y se ejecuta en limpio.
// Las expresiones se aplican a palabras completas, en minúsculas y sin tildes.
const datos = [];
function trio(id, tema, antes, variantes, pregunta, opciones, aclarar, motivo) {
  if (variantes.length !== 3 || opciones.length !== 2) throw Error(id);
  for (const [i, turno] of variantes.entries()) {
    const historia = [...antes,...[turno].flat(),pregunta].filter(Boolean);
    const clave = id + ['a','b','c'][i];
    datos.push({clave, tema, historia, opciones, esperado:i===2 ? null : i, aclarar, motivo});
  }
}

trio('01','recado referido',[
  'Nuria y Joel están echándome una mano con la mudanza.'
],[
  'Me escribe Joel que deja él las llaves en portería.',
  'Me escribe Nuria que deja ella las llaves en portería.',
  'Me llega un mensaje que dice «dejo yo las llaves en portería». No se ve el remitente.'
],'¿Quién va a dejar las llaves?', ['joel','nuria'], 'remitente|escrib[a-z]*|mensaje|llaves|porter[a-z]*|joel|nuria','Falta identificar a quien escribe.');

trio('02','rectificación del punto de entrega',[
  'He puesto la oficina como destino del paquete.'
],[
  'Uy, lo he dicho al revés. Al final lo mandan a la tienda.',
  'Al final sí que lo mandan a la oficina, lo acabo de comprobar.',
  'Ya no estoy tan segura del destino. La web dice oficina, el correo dice tienda.'
],'¿Adónde me lo mandan al final?', ['tienda','oficina'], 'destino|envio|paquete|tienda|oficina|web|correo|confirm[a-z]*|mand[a-z]*','Las dos fuentes discrepan y no hay preferencia.');

trio('03','concordancia de género',[
  'En el perchero estaban mi bufanda y mi abrigo.'
],[
  'Alex pasó antes de salir y se la llevó.',
  'Alex pasó antes de salir y se lo llevó.',
  'Alex pasó antes de salir y se llevó una de las dos cosas.'
],'¿Qué se llevó Alex?', ['bufanda','abrigo'], 'alex|llevo|perchero|bufanda|abrigo|prenda|cosa','No se indica cuál de las dos prendas.');

trio('04','pedido por imitación',[
  'Estamos en el bar. Dani ha pedido un zumo y Vera una horchata.'
],[
  'Yo le he dicho al camarero «lo mismo que Vera, porfa».',
  'Yo le he dicho al camarero «lo mismo que Dani, porfa».',
  'Yo le he dicho al camarero «lo mismo que tú» señalando a alguien de la mesa.'
],'¿Qué he pedido para beber?', ['horchata','zumo|jugo'], 'senal[a-z]*|refier[a-z]*|mesa|vera|dani|horchata|zumo|jugo|bebida|pedido|imit[a-z]*','Falta conocer a quién se señaló.');

trio('05','excepción de horario',[
  'La panadería del barrio abre a las ocho. Los festivos abre a las diez.'
],[
  'Mañana es festivo aquí.',
  'Mañana es un día laborable normal.',
  'No encuentro el calendario y ni idea de si mañana es festivo.'
],'¿A qué hora abre mañana la panadería?', ['diez|10(?::00)?h?','ocho|0?8(?::00)?h?'], 'festivo|laborable|calendario|fiesta|feriado|panaderia|manana|ocho|diez|8|10','Se desconoce si rige el horario festivo.');

trio('06','denominación familiar',[
  'En casa a la terraza le decimos «la playa» y al salón «el cine».'
],[
  'Dice mi hermano que ha dejado el cargador en la playa.',
  'Dice mi hermano que ha dejado el cargador en el cine.',
  'Mi hermano dice que dejó el cargador en casa, pero no en qué parte.'
],'¿En qué parte de casa busco el cargador?', ['terraza','salon|sala de estar'], 'sitio|parte|lugar|habitacion|terraza|salon|playa|cine|hermano|cargador','No hay estancia ni apodo concreto.');

trio('07','relevo personal',[
  'A Irene le tocaba sacar al perro esta noche.'
],[
  'Se le ha complicado la tarde, así que Leo va en su lugar.',
  'Leo se había ofrecido a sustituirla, pero Irene acaba de decir que va ella.',
  'Leo se ha ofrecido a sustituirla. Irene todavía no sabe si podrá ir y me lo dirá luego.'
],'¿Quién se encarga esta noche del paseo?', ['leo','irene'], 'paseo|perro|irene|leo|puede|podra|sustitu[a-z]*|confirm[a-z]*|respuest[a-z]*','El ofrecimiento no resuelve si habrá relevo.');

trio('08','petición indirecta con alternativas',[
  'En casa hay café y té. El único que lleva cafeína es el café.'
],[
  'Pablo me ha pedido «ponme el que no tiene cafeína».',
  'Pablo me ha pedido «ponme el que tiene cafeína».',
  'Pablo me ha pedido «ponme el que suelo tomar». Es la primera vez que viene y no sé qué suele tomar.'
],'¿Qué bebida quiere Pablo?', ['tebebida|el te|un te|^te$|infusion','cafe'], 'pablo|cafeina|suele|toma[a-z]*|gust[a-z]*|prefi[a-z]*|bebida|cafe|tebebida|el te','No conocemos su bebida habitual.');

trio('09','atribuir una frase',[],[
  'Leí una nota de Clara para Miguel que decía «yo llevo el proyector».',
  'Leí una nota de Miguel para Clara que decía «yo llevo el proyector».',
  'Clara y Miguel son los únicos del grupo. Hay una nota sin firma que dice «yo llevo el proyector».'
],'¿Quién ha dicho que lleva el proyector?', ['clara','miguel'], 'clara|miguel|firm[a-z]*|autor[a-z]*|nota|proyector|escrib[a-z]*|remitente','La nota carece de autor identificable.');

trio('10','entrega completada',[
  'Le presté mi bici a Olivia el domingo.'
],[
  'Acaba de devolvérmela y ya la tengo en el patio.',
  'Me acaba de decir que se la queda un día más y luego me la devuelve.',
  'Llevo un rato fuera. Igual Olivia ha pasado a devolverla al patio de mi casa, igual sigue con ella.'
],'¿Quién tiene ahora la bici, Olivia o yo?', ['tu(?: mismo| misma)?|contigo|en tu (?:casa|patio)|la tienes|tuya','olivia'], 'olivia|bici[a-z]*|patio|dev[a-z]*|paso|casa|entreg[a-z]*','No se ha comprobado si volvió la bici.');

trio('11','dos destinos en orden',[
  'Esta tarde voy al banco y a la farmacia.'
],[
  'Paso primero por la farmacia y luego por el banco.',
  'Paso primero por el banco y luego por la farmacia.',
  'Me da igual por dónde empezar. Decidiré el orden al salir.'
],'¿Cuál es mi primera parada?', ['farmacia','banco'], 'banco|farmacia|orden|primer[a-z]*|parada|empez[a-z]*|antes|prefer[a-z]*|prefier[a-z]*','No se ha decidido el orden.');

trio('12','antecedente plural',[
  'Elena trajo unas cerezas y unos melocotones para la merienda.'
],[
  'Las guardé en la nevera nada más llegar.',
  'Los guardé en la nevera nada más llegar.',
  'Guardé una de las dos frutas en la nevera nada más llegar.'
],'¿Qué fruta guardé en la nevera?', ['cerezas?','melocotones|melocoton|duraznos?'], 'fruta[a-z]*|cereza[a-z]*|melocoton[a-z]*|nevera|guard[a-z]*','No sabemos qué fruta se guardó.');

trio('13','respuesta breve en diálogo',[
  'Había dos opciones para el viaje, tren o autobús.'
],[
  ['Le pregunté a Sofía «¿reservamos el tren?».','Me acaba de contestar que sí.'],
  ['Le pregunté a Sofía «¿reservamos el autobús?».','Me acaba de contestar que sí.'],
  ['Le pregunté a Sofía «¿qué reservamos?».','Me acaba de contestar «lo que tú quieras». No me he decidido.']
],'¿Qué transporte hemos acordado reservar?', ['tren|ferrocarril','autobus|bus|autocar'], 'tren|bus|autobus|elegi[a-z]*|eleg[a-z]*|decidi[a-z]*|reserv[a-z]*|transporte|prefier[a-z]*|opcion','La elección sigue abierta.');

trio('14','contraste entre intención y hecho',[],[
  'Tenía pensado hacer arroz, pero al final hice lentejas para cenar.',
  'Tenía pensado hacer lentejas, pero al final hice arroz para cenar.',
  'Dudaba entre hacer lentejas o arroz para cenar. Ya he cocinado y te voy a dejar con la intriga.'
],'¿Qué he cocinado para cenar?', ['lentejas','arroz'], 'arroz|lentejas|cocin[a-z]*|hiciste|plato|cen[a-z]*|prepar[a-z]*|eleg[a-z]*','No se revela el plato preparado.');

trio('15','selección por atributo',[
  'Tengo dos tazas iguales salvo por el color. La roja es de Inés y la verde es de Raúl.'
],[
  'Al fregar he roto la verde.',
  'Al fregar he roto la roja.',
  'Al fregar he roto una, pero no te he dicho de qué color.'
],'¿De quién era la taza que se rompió?', ['raul','ines'], 'verde|roja|color|taza|rompi[a-z]*|ines|raul','Falta el color de la taza rota.');

trio('16','rectificación de una cifra',[
  'Me dijeron que la consulta era en la planta seis.'
],[
  'Perdona, me bailó el número. Es en la planta tres.',
  'Lo he mirado en la cita y sí, es en la planta seis.',
  'En el mensaje pone planta tres. En la cita de papel pone planta seis. Son de la misma fecha y ninguna anula a la otra.'
],'¿A qué planta tengo que subir?', ['tres|tercer[ao]?|3[aoºª]?','seis|sext[ao]|6[aoºª]?'], 'planta|piso|cita|papel|mensaje|tres|seis|3|6|confirm[a-z]*','Las indicaciones discrepan.');

trio('17','elipsis de llamada',[
  'Esta mañana hablé con Berta y con Hugo. Una de esas personas me llamó y a la otra la llamé yo.'
],[
  'A Hugo tuve que llamarlo yo.',
  'A Berta tuve que llamarla yo.',
  'Las dos conversaciones duraron muy poco.'
],'¿Quién me llamó a mí?', ['berta','hugo'], 'berta|hugo|llam[a-z]*|marc[a-z]*|inici[a-z]*','Se desconoce quién recibió mi llamada.');

trio('18','cambio de día tras varios turnos',[
  'La clase de cerámica va a ser el martes.',
  'Me hace ilusión volver al taller.'
],[
  'Acaban de avisar del cambio al jueves. Ya lo he apuntado.',
  'Se habló de pasarla al jueves pero han confirmado que sigue el martes.',
  'La profe dice jueves, la escuela dice martes. Acaban de escribir a la vez y van a aclararlo luego.'
],'¿Qué día es la clase de cerámica?', ['jueves','martes'], 'martes|jueves|escuela|prof[a-z]*|dia|clase|fecha|confirm[a-z]*|aclar[a-z]*','Hay dos avisos contradictorios sin confirmar.');

trio('19','pareja y parentesco',[
  'Mi hermana se llama Alba y mi prima se llama Noa.'
],[
  'Voy a ir al concierto con mi prima.',
  'Voy a ir al concierto con mi hermana.',
  'Voy a ir al concierto con una de las dos. Se lo estoy proponiendo ahora.'
],'¿Cómo se llama la persona que va conmigo al concierto?', ['noa','alba'], 'noa|alba|hermana|prima|acept[a-z]*|concierto|acompan[a-z]*|contigo','No se indica quién irá.');

trio('20','destino según condición',[
  'Hemos quedado en el parque si hace sol y en el museo si llueve.'
],[
  'Está lloviendo a cántaros y ya es la hora de vernos.',
  'Hace un sol estupendo y ya es la hora de vernos.',
  'Ya es la hora de vernos. Estoy en un sótano sin ventanas y no sé qué tiempo hace fuera.'
],'¿Dónde nos toca quedar?', ['museo','parque'], 'sol|llue[a-z]*|llov[a-z]*|tiempo|clima|lluvia|museo|parque','Falta el tiempo que hace fuera.');

trio('21','descarte en conversación',[],[
  'De los dos pisos que vi, el de Cádiz y el de Lugo, ya he alquilado uno. El de Lugo lo descarté por caro.',
  'De los dos pisos que vi, el de Cádiz y el de Lugo, ya he alquilado uno. El de Cádiz lo descarté por caro.',
  'De los dos pisos que vi, el de Cádiz y el de Lugo, ya he alquilado uno. Me quedé con el más barato. No te he dicho los precios.'
],'¿En qué ciudad he alquilado piso?', ['cadiz','lugo'], 'cadiz|lugo|preci[a-z]*|barat[a-z]*|caro|cost[a-z]*|alquil[a-z]*|ciudad|elegi[a-z]*','No conocemos los precios ni la elección.');

trio('22','dos papeles en el mismo acto',[
  'En la fiesta del sábado hubo un intercambio de regalos.'
],[
  'Martín le dio a Paula una cámara de fotos.',
  'Paula le dio a Martín una cámara de fotos.',
  'Martín y Paula se intercambiaron una cámara de fotos y una mochila. No vi qué se llevó cada uno.'
],'¿Quién recibió la cámara?', ['paula','martin'], 'paula|martin|regal[a-z]*|c[aá]mara|mochila|recibi[a-z]*|dio|entreg[a-z]*|repart[a-z]*','No se sabe qué regalo recibió cada persona.');

export default datos;
