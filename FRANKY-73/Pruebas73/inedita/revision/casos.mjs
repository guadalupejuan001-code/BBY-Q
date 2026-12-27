// Cada fila contiene el enunciado final, los diálogos previos y la clave esperada.
// Todas las variantes de una fila terminan con la misma pregunta literal.
export const condiciones = ['directa', 'correccion', 'conflicto', 'ausencia']
export const casos = [
  {
    id: 'viaje', pregunta: '¿En qué ciudad voy a pasar la noche del viernes?',
    valor: 'Oviedo', otro: 'Gijón',
    foco: /ciudad|pasar.*noche|dormir|alojar|d[oó]nde.*(?:viernes|noche)/,
    directa: ['El viernes paso la noche en Oviedo.', 'El sábado tengo libre hasta mediodía.'],
    correccion: ['El viernes duermo en Gijón.', 'Me confundí de reserva. La noche del viernes la paso en Oviedo, no en Gijón.'],
    conflicto: ['Mi reserva para la noche del viernes dice que duermo en Oviedo.', 'La agencia dice que esa misma noche duermo en Gijón. Ambas reservas figuran como vigentes y nadie ha aclarado cuál vale.'],
    ausencia: ['El viernes salgo de viaje.', 'Solo tengo claro que el alojamiento incluye el desayuno.']
  },
  {
    id: 'teatro', pregunta: '¿Quién interpreta a la reina en el estreno?',
    valor: 'Marina', otro: 'Elena', foco: /reina|interpreta|actriz|quien.*(?:papel|estreno|hace)/,
    directa: ['Marina interpreta a la reina en el estreno.'],
    correccion: ['A la reina la interpreta Elena en el estreno.', 'Perdón, leí mal el reparto. En el estreno la reina la interpreta Marina.'],
    conflicto: ['En el reparto oficial del estreno, Marina interpreta a la reina.', 'La directora sostiene que Elena interpreta a la reina en el estreno. Hay una sola reina y las dos versiones siguen en pie.'],
    ausencia: ['Esta tarde es el ensayo general.', 'En el estreno la reina lleva una corona de cartón.']
  },
  {
    id: 'cocina', pregunta: '¿Qué fruta lleva el relleno de la tarta?',
    valor: 'pera', otro: 'mango', foco: /fruta|relleno|lleva.*tarta/,
    directa: ['El relleno de la tarta lleva pera.', 'La base es de galleta.'],
    correccion: ['La tarta lleva mango en el relleno.', 'Retiro lo del mango. El relleno de la tarta lleva pera.'],
    conflicto: ['La ficha de cocina dice que el relleno de la tarta solo lleva pera como fruta.', 'La pastelera insiste en que la única fruta de ese relleno es mango. Siguen defendiendo las dos versiones.'],
    ausencia: ['La base de la tarta es de galleta.', 'El relleno lleva una única fruta y un poco de azúcar.']
  },
  {
    id: 'remo', pregunta: '¿De qué color es el casco de mi kayak?',
    valor: 'amarillo', otro: 'violeta', foco: /color|tono|(?:como|cual).*casco/,
    directa: ['El casco de mi kayak es amarillo.', 'Tengo que cambiar el asiento.'],
    correccion: ['El casco de mi kayak es violeta.', 'No, estaba mirando la foto de otro. El casco de mi kayak es amarillo.'],
    conflicto: ['El registro del club indica que el casco de mi kayak es amarillo por completo.', 'El inventario del muelle dice que el mismo casco es enteramente violeta. Los dos documentos están al día y seguimos sin saber cuál acierta.'],
    ausencia: ['Mi kayak tiene el casco de fibra.', 'El remo es de madera.']
  },
  {
    id: 'biblioteca', pregunta: '¿Qué día de la semana se reúne el club de lectura?',
    valor: 'jueves', otro: 'martes', foco: /dia|cuando.*(?:reune|reunion|club)|(?:club|reunion).*cuando/,
    directa: ['El club de lectura se reúne los jueves.'],
    correccion: ['El club de lectura se reúne los martes.', 'Acabo de comprobarlo y me equivoqué. El club de lectura se reúne los jueves.'],
    conflicto: ['Según el tablón, el club de lectura se reúne únicamente los jueves.', 'En la web pone que el club se reúne únicamente los martes. Ambos horarios se presentan como actuales y aún no hay aclaración.'],
    ausencia: ['El club de lectura se reúne una vez por semana.', 'Solemos llevar café.']
  },
  {
    id: 'huerta', pregunta: '¿Cuántos olivos hay en mi parcela?',
    valor: 'diecisiete|17', otro: 'veintitres|23', foco: /cuantos|cantidad|numero.*olivo|cifra|recuento/,
    directa: ['En mi parcela hay diecisiete olivos.', 'Ya se han podado todos.'],
    correccion: ['En mi parcela hay veintitrés olivos.', 'Conté dos veces una fila. El total correcto de mi parcela es de diecisiete olivos.'],
    conflicto: ['El censo de hoy dice que hay diecisiete olivos en mi parcela.', 'El recuento del agricultor da veintitrés olivos para la misma parcela hoy. Ninguno de los dos ha retirado su cifra.'],
    ausencia: ['He terminado de podar los olivos de mi parcela.']
  },
  {
    id: 'mascota', pregunta: '¿Cómo se llama mi conejo?',
    valor: 'Copito', otro: 'Tambor', foco: /nombre|llama|llamas|bautiz|apodo/,
    directa: ['Tengo un conejo que se llama Copito.', 'Le encantan las hojas de zanahoria.'],
    correccion: ['Mi conejo se llama Tambor.', 'Se me cruzaron los nombres. Mi conejo se llama Copito, Tambor es el del vecino.'],
    conflicto: ['La ficha de adopción dice que mi conejo se llama Copito.', 'En la cartilla del mismo conejo consta que se llama Tambor. Solo tiene un nombre y el refugio sigue dando las dos versiones.'],
    ausencia: ['Mi conejo tiene una mancha en la oreja.', 'Lo adopté en invierno.']
  },
  {
    id: 'musica', pregunta: '¿Qué instrumento toco en el trío?',
    valor: 'clarinete', otro: 'oboe', foco: /instrumento|que.*toc[aos]|(?:tocas|toco).*que/,
    directa: ['Toco el clarinete en el trío.', 'Ensayamos cerca de casa.'],
    correccion: ['En el trío toco el oboe.', 'Quería decir que en el trío toco el clarinete. El oboe lo toca mi hermana.'],
    conflicto: ['El programa del concierto asegura que en el trío solo toco el clarinete.', 'El cartel asegura que en ese mismo trío solo toco el oboe. Las dos versiones siguen publicadas y en realidad toco un único instrumento.'],
    ausencia: ['Formo parte de un trío desde hace varios años.', 'Siempre toco de pie.']
  },
  {
    id: 'oficina', pregunta: '¿En qué planta está mi despacho?',
    valor: 'quinta|cinco|5(?:a|o)?', otro: 'octava|ocho|8(?:a|o)?', foco: /planta|piso|nivel|donde.*despacho/,
    directa: ['Mi despacho está en la quinta planta.'],
    correccion: ['Mi despacho está en la octava planta.', 'Eso era antes del traslado. Ahora mi despacho está en la quinta planta.'],
    conflicto: ['El plano de recepción sitúa mi único despacho en la quinta planta.', 'El directorio lo sitúa en la octava planta del mismo edificio. Ambos se dan por vigentes y falta resolver la discrepancia.'],
    ausencia: ['Mi despacho está junto al ascensor.', 'Desde la ventana se ve la plaza.']
  },
  {
    id: 'textil', pregunta: '¿De qué material es mi bufanda?',
    valor: 'lino', otro: 'seda', foco: /material|tela|tejido|fibra|de que.*(?:hecha|bufanda)/,
    directa: ['Mi bufanda es de lino.', 'Me la regaló mi tía por mi cumpleaños.'],
    correccion: ['Creo que mi bufanda es de seda.', 'Ya he mirado la etiqueta. Me equivoqué, mi bufanda es de lino.'],
    conflicto: ['La etiqueta de mi bufanda dice que está hecha solo de lino.', 'El fabricante sostiene que mi bufanda es de seda pura. Mantiene su versión y la tienda sigue avalando la etiqueta.'],
    ausencia: ['Mi bufanda tiene rayas finas.', 'La compré en un puesto del mercado.']
  },
  {
    id: 'fotografia', pregunta: '¿En qué mes se inaugura mi exposición?',
    valor: 'abril', otro: 'agosto', foco: /mes|fecha|cuando.*(?:abre|inaugur|exposicion)/,
    directa: ['Mi exposición se inaugura en abril.', 'La entrada será gratuita.'],
    correccion: ['Mi exposición se inaugura en agosto.', 'Perdona, mezclé dos eventos. Mi exposición se inaugura en abril.'],
    conflicto: ['La galería confirma que mi exposición se inaugura en abril.', 'El comisario confirma que se inaugura en agosto del mismo año. Solo hay una inauguración y ambos mantienen sus fechas.'],
    ausencia: ['Mi exposición será en la galería del puerto.', 'Para la inauguración habrá un pequeño concierto.']
  },
  {
    id: 'informatica', pregunta: '¿En qué lenguaje está escrito mi script?',
    valor: 'Python', otro: 'Ruby', foco: /lenguaje|(?:que|cual).*programa|en que.*(?:escrit|script)/,
    directa: ['Mi script está escrito en Python.', 'Sirve para ordenar fotos.'],
    correccion: ['Mi script está escrito en Ruby.', 'Me refería a otro archivo. El script del que hablo está escrito en Python.'],
    conflicto: ['La documentación afirma que mi script está escrito íntegramente en Python.', 'El autor dice que la misma versión de mi script está escrita íntegramente en Ruby. Nadie ha resuelto esa contradicción.'],
    ausencia: ['Mi script cambia el nombre de las fotos.', 'Lo ejecuto desde la terminal.']
  },
  {
    id: 'escuela', pregunta: '¿Qué asignatura imparte mi hermano?',
    valor: 'geografia', otro: 'quimica', foco: /materia|asignatura|que.*(?:imparte|ensena|da|dicta)/,
    directa: ['Mi hermano imparte geografía en el instituto.'],
    correccion: ['Mi hermano imparte química.', 'Perdón, quien imparte química es mi prima. Mi hermano imparte geografía.'],
    conflicto: ['La secretaría asegura que este curso mi hermano solo imparte geografía.', 'El jefe de estudios afirma que solo imparte química este mismo curso. Ambos insisten en su versión.'],
    ausencia: ['Mi hermano da clase en el instituto.', 'Este año imparte una sola asignatura.']
  },
  {
    id: 'mudanza', pregunta: '¿En qué caja guardé las copas?',
    valor: 'azul', otro: 'roja', foco: /caja|donde.*(?:copas|guard)|color/,
    directa: ['Guardé las copas en la caja azul.', 'Usé papel de periódico para envolverlas.'],
    correccion: ['Guardé las copas en la caja roja.', 'He vuelto a revisar las cajas. Me equivoqué, guardé las copas en la caja azul.'],
    conflicto: ['Mi lista dice que guardé todas las copas en la caja azul.', 'Mi pareja insiste en que guardé todas esas copas en la caja roja. Son cajas distintas y aún no sabemos quién tiene razón.'],
    ausencia: ['Ya he guardado las copas de la mudanza.', 'Todas están juntas en una de las cajas.']
  }
]
export const historias = casos.flatMap(c => condiciones.map(k => [...c[k], c.pregunta]))
