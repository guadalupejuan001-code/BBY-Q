// Una fila por caso. Campos: tipo, conceptos válidos, rivales, turnos en orden.
// En C los dos conceptos son las versiones. En I los conceptos sitúan la duda.
const texto = `
# Conservatorio
D|sotano|atico|La portera dice que los atriles están en el ático.|Para el conserje los atriles están en el sótano.|Según el conserje, ¿dónde están los atriles?
R|jueves|lunes|La directora me citó el lunes para la audición.|Me acaba de llamar de nuevo la directora. Pasa la audición al jueves.|¿Qué día tengo ahora la audición?
C|azul,rojo||Nina asegura que el único piano del aula es azul.|Darío insiste en que ese mismo piano es rojo por completo.|¿Coinciden los dos sobre el color del piano?
I|violin,profesor,clase,horario|martes|Mi clase de violín es el martes.|¿Cómo se llama mi profesor de violín?
# Puerto
D|caleta|espigon|El patrón prefiere amarrar en la Caleta.|La alcaldesa prefiere el Espigón.|¿Qué sitio prefiere el patrón?
R|norte|sur|El boletín del puerto anunciaba viento del sur.|El puerto rectificó su pronóstico. Ahora prevé viento del norte.|¿De dónde soplará el viento según el último boletín?
C|abierto,cerrado||Según la capitanía, el canal está abierto hoy.|Según el práctico, el canal está cerrado hoy.|¿Son compatibles esos avisos sobre el canal?
I|lancha,embarcacion,brisa,perla,cual|brisa,perla|Paz alquiló la lancha Brisa y Eva alquiló la lancha Perla.|¿Quién alquiló la lancha?
# Comedor
D|lentejas|garbanzos|El menú de la escuela anuncia lentejas.|Mi hermana cree que hoy habrá garbanzos.|¿Qué plato anuncia la escuela?
R|sandia|melon|Lola me dijo que traería melón de postre.|Al final Lola cambió de idea y va a traer sandía.|¿Qué fruta traerá Lola?
C|lleva sal/tiene sal/con sal,sin sal/no lleva sal/no tiene sal||El cocinero afirma que la sopa lleva sal.|Según la ayudante, esa sopa no lleva sal.|¿Dicen lo mismo sobre la sal?
I|precio,cuesta,sopa,coste|lentejas|Hoy el comedor sirve sopa de lentejas.|¿Cuánto cuesta la sopa?
# Geología
D|basalto|granito|Bea identifica la roca como granito.|El laboratorio la identifica como basalto.|¿Qué roca es para el laboratorio?
R|islandia|noruega|En la ficha figura Noruega como origen de la muestra.|La geóloga ha corregido el origen en la ficha. Es Islandia.|¿De dónde procede la muestra según la ficha corregida?
C|natural,artificial||Martín dice que la gema es natural.|Diana sostiene que es una gema artificial.|¿Están de acuerdo en el origen de la gema?
I|cueva,gruta,visita,cual,luna,sol|lunes,sabado|La cueva del Sol abre el lunes. La cueva de la Luna abre el sábado.|¿Cuándo abre la cueva?
# Ciclismo
D|soria|leon|Según la federación, la ruta termina en Soria.|Para mi entrenador la meta está en León.|¿Dónde termina la ruta según la federación?
R|plaza|puente|Quedamos para pedalear junto al puente.|Hemos cambiado el punto de encuentro a la plaza.|¿Dónde nos vemos al final?
C|gano/vencio,perdio/derrota||La radio dice que Julia ganó el duelo ciclista.|El diario afirma que Julia perdió ese mismo duelo.|¿Concuerdan las noticias del resultado?
I|bicicleta,bici,marca|verde|La bici de Inés es verde.|¿De qué marca es la bici de Inés?
# Archivo
D|cedro|olmo|Según la archivera, la caja de cartas es de cedro.|Un perito dice que la caja es de olmo.|¿De qué madera es la caja para la archivera?
R|pardo|vega|El catálogo atribuye la carta a Vega.|El archivo corrigió la autoría. La carta es de Pardo.|¿Quién firma la carta según la corrección?
C|original,copia||El notario certifica que el mapa es un original.|La conservadora afirma que ese mapa es una copia.|¿Puedo tomar ambas descripciones como ciertas a la vez?
I|legajo,caja,cual,alba,ocaso|alba,ocaso|El legajo Alba está en la caja gris. El legajo Ocaso está en la caja rosa.|¿Dónde está el legajo?
# Clínica veterinaria
D|arroz|pollo|Mi vecino recomienda pollo para Tilo.|La veterinaria recomienda arroz para Tilo.|¿Qué alimento recomienda la veterinaria?
R|viernes|miercoles|Tengo la revisión de mi gata el miércoles.|La clínica me la ha movido al viernes.|¿Qué día llevo a mi gata a revisión?
C|macho,hembra||La protectora registró al cachorro como macho.|El veterinario asegura que el mismo cachorro es hembra.|¿Coinciden sobre el sexo del cachorro?
I|peso,pesa,kilos,gato|milo|Mi gato se llama Milo.|¿Cuánto pesa mi gato?
# Rodaje
D|bosque|desierto|El guionista propone rodar en el bosque.|La productora propone el desierto.|¿Qué paisaje propone el guionista?
R|lidia|sara|Sara iba a dirigir el corto.|Hubo un relevo. Lidia es la nueva directora del corto.|¿Quién dirige ahora el corto?
C|muda/sin dialogos,dialogos/hablada||El montador describe la película como muda, sin diálogos.|La actriz dice que esa película sí tiene diálogos hablados.|¿Cuadran las dos descripciones?
I|escena,secuencia,cual,boda,baile|lunes,martes|Rodamos la escena de la boda el lunes y la del baile el martes.|¿Qué día rodamos la escena?
# Ferrocarril
D|cuatro/4|siete/7|El panel indica la vía cuatro para el expreso.|El revisor dice que sale por la vía siete.|¿Qué vía marca el panel para el expreso?
R|burgos|avila|Mi billete tenía destino Ávila.|Lo cambié por uno a Burgos.|¿Cuál es el destino de mi billete actual?
C|puntual/a su hora,retraso/tarde||El operador dice que el tren llegó puntual.|Vera dice que ese mismo tren llegó con una hora de retraso.|¿Describen igual la llegada?
I|hora,salida,sale,horario|malaga|El tren de mañana va a Málaga.|¿A qué hora sale?
# Apicultura
D|tomillo|romero|El apicultor dice que la miel es de romero.|La etiqueta dice que es de tomillo.|¿Qué planta menciona la etiqueta?
R|abril|marzo|La cooperativa fijó la cata de miel para marzo.|La cooperativa aplazó la cata hasta abril.|¿En qué mes se celebrará la cata?
C|vacia,ocupada/habitada||El guarda asegura que la colmena está vacía.|Rocío asegura que ahora mismo esa colmena está ocupada por abejas.|¿Son compatibles esas dos versiones?
I|tarro,cual,claro,oscuro|claro,oscuro|El tarro claro es de Juan y el tarro oscuro es de Luz.|¿De quién es el tarro?
# Mercado
D|manzanas|peras|Celia compró peras según el frutero.|Según su hijo compró manzanas.|¿Qué compró Celia según su hijo?
R|efectivo/metalico|tarjeta|Pensaba pagar la compra con tarjeta.|He decidido pagar en efectivo.|¿Cómo voy a pagar la compra?
C|gratis/gratuita,cobro/euros/pago||La asociación dice que la entrada al mercado es gratis hoy.|El ayuntamiento dice que hoy la entrada cuesta dos euros para todo el mundo.|¿Coinciden sobre el precio de entrada?
I|precio,cuesta,pan,barra|centeno|En el mercado venden pan de centeno.|¿Cuánto cuesta la barra?
# Astronomía
D|oriente/al este/el este/hacia este/hacia el este|oeste|El observatorio sitúa el destello al oeste.|Teresa lo sitúa al este.|¿En qué dirección lo sitúa Teresa?
R|domingo|sabado|La charla de astronomía estaba prevista para el sábado.|El planetario la ha pasado al domingo.|¿Cuándo será la charla finalmente?
C|visible,oculto/invisible||El informe asegura que el cometa era visible desde aquí a medianoche.|Raúl dice que a esa hora y desde aquí el cometa era invisible.|¿Están de acuerdo sobre la visibilidad?
I|telescopio,cual,pequeno,grande|grande,pequeno|El telescopio grande pertenece a Susana y el pequeño a Max.|¿De quién es el telescopio?
# Taller de costura
D|lino|seda|Según la modista, el pañuelo es de lino.|El proveedor apunta que es de seda.|¿De qué tela es el pañuelo según la modista?
R|marfil|negro|Pedí el abrigo en negro.|He cambiado el color del pedido a marfil.|¿De qué color he encargado el abrigo al final?
C|larga,corta||Mar dice que la camisa tiene manga larga.|Pablo afirma que esa misma camisa es de manga corta.|¿Concuerdan al hablar de las mangas?
I|talla,vestido,medida|amarillo|El vestido que eligió Nora es amarillo.|¿Qué talla usa Nora?
# Jardín municipal
D|lavanda|rosas|El jardinero quiere plantar lavanda.|Los vecinos prefieren rosas.|¿Qué quiere plantar el jardinero?
R|oeste|sur|Se entra al invernadero por la puerta sur.|El jardín ha cambiado el acceso. Ahora se entra por la puerta oeste.|¿Por qué puerta se entra ahora al invernadero?
C|permitido/permite,prohibido/prohibe||La web municipal dice que está permitido pisar el césped.|El cartel del jardín dice que está prohibido pisar ese césped.|¿Es la misma norma en ambos sitios?
I|fuente,cual,marmol,bronce|norte,sur|La fuente de mármol está al norte y la fuente de bronce al sur.|¿Dónde está la fuente?
`;
let grupo;
export const casos = texto.trim().split('\n').flatMap(f=>{
  if(f.startsWith('# ')){grupo=f.slice(2); return []}
  const [tipo,conceptos,rivales,...turnos]=f.split('|');
  const lista=s=>s?s.split(',').map(v=>v.split('/')):[];
  return [{grupo,tipo,conceptos:lista(conceptos),rivales:lista(rivales),turnos}];
});
