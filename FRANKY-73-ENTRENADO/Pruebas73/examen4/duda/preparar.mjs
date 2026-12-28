// Cada caso fija dos respuestas positivas, el asunto de una aclaración y el dato de la reparación.
import {writeFileSync} from 'node:fs'
const casos = []
function caso(tipo, opciones, foco, prefijo, x, y, i, pregunta, dato, indice) {
  const id = String(casos.length+1).padStart(2,'0')
  const xs = [x,y,i].map((v,k)=>({
    clave: id+['x','y','i'][k],
    turnos: [...[prefijo].flat(), ...[v].flat(), pregunta, ...(k===2?[dato,pregunta]:[])]
  }))
  casos.push({id, tipo, opciones:opciones.split('|'), foco, indice, xs})
}
caso('ausencia','ámbar|violeta','color|tono|cinta|libreta',
'Cada libreta lleva una sola cinta. La libreta de Eva tiene una cinta blanca.',
'La cinta de mi libreta es ámbar.', 'La cinta de mi libreta es violeta.',
'Mi libreta tiene las tapas verdes.',
'¿De qué color es la cinta de mi libreta?', 'Acabo de mirar mi libreta. Su cinta es violeta.',1)
caso('ausencia','Rebeca|Soraya','encarg|riega|regar|riego|sabado|huerto',
'Una sola persona se encarga del riego del huerto cada día. El viernes le toca a Bruno.',
'El sábado riega Rebeca.', 'El sábado riega Soraya.',
'El domingo riega Blanca.',
'¿Quién riega el huerto el sábado?', 'Ya tengo el turno del sábado. Ese día riega Rebeca.',0)
caso('ausencia','Logroño|Burgos','ciudad|naci|origen|lugar|donde|natal',
'Mi abuelo Tomás vive ahora en Lugo. De adulto trabajó en Oviedo.',
'Mi abuelo Tomás nació en Logroño.', 'Mi abuelo Tomás nació en Burgos.',
'Mi abuelo Tomás estudió en Soria.',
'¿En qué ciudad nació mi abuelo Tomás?', 'En su partida de nacimiento pone que Tomás nació en Logroño.',0)
caso('ausencia','haya|nogal','madera|mesa|comedor|material',
'Las sillas del comedor son de pino. La mesa es de una sola madera.',
'La mesa del comedor es de haya.', 'La mesa del comedor es de nogal.',
'La mesa del comedor es redonda.',
'¿De qué madera es la mesa del comedor?', 'Me lo ha dicho la carpintera. La mesa del comedor es de nogal.',1)
caso('ausencia','Bruma|Trébol','llama|nombre|gato|mascota',
'Mi perro se llama Pipo. Tengo también un gato.',
'Mi gato se llama Bruma.', 'Mi gato se llama Trébol.',
'Mi gato es atigrado.',
'¿Cómo se llama mi gato?', 'El nombre de mi gato es Trébol.',1)

caso('retiro','Cádiz|Murcia','ciudad|sede|destino|congreso|donde|lugar',
'Te dije que la única sede del congreso sería Cuenca.',
'Retiro lo de Cuenca. La sede del congreso será Cádiz.',
'Retiro lo de Cuenca. La sede del congreso será Murcia.',
'Retiro lo de Cuenca. Leí un borrador descartado y aún no tengo la sede definitiva.',
'¿Qué ciudad será la sede del congreso?', 'Ya está firmado. La sede del congreso será Cádiz.',0)
caso('retiro','martes|jueves','dia|clase|ceramica|cuando|semana',
'Mi clase semanal de cerámica es el lunes.',
'Me equivoqué de grupo. Mi clase de cerámica es el martes.',
'Me equivoqué de grupo. Mi clase de cerámica es el jueves.',
'Me equivoqué de grupo. El horario del lunes era el de otra persona. El mío todavía no lo he visto.',
'¿Qué día de la semana tengo clase de cerámica?', 'Por fin he visto mi horario. Mi clase de cerámica es el jueves.',1)
caso('retiro','Lidia|Mauro','quien|llave|custod|guarda|persona|nombre',
'La única llave de la terraza la guarda Fede.',
'Fede ya la ha entregado. Ahora la llave de la terraza la guarda Lidia.',
'Fede ya la ha entregado. Ahora la llave de la terraza la guarda Mauro.',
'Fede ya la ha entregado a otra persona. No vi a quién.',
'¿Quién guarda ahora la llave de la terraza?', 'He visto el recibo. Ahora la llave de la terraza la guarda Lidia.',0)
caso('retiro','lavanda|menta','aroma|olor|vela|huele|perfume',
'La vela del salón huele a canela.',
'Confundí el salón con la cocina. La vela del salón huele a lavanda.',
'Confundí el salón con la cocina. La vela del salón huele a menta.',
'Confundí el salón con la cocina. La de canela es la de la cocina. No he olido la del salón.',
'¿A qué huele la vela del salón?', 'Ya he olido la vela del salón. Huele a menta.',1)

caso('conflicto','norte|sur','puerta|entrada|acceso|cartel|plano|norte|sur',
'El recinto tiene una sola entrada habilitada hoy. Tanto el plano como el cartel son de esta mañana.',
['El plano indica la puerta norte.','El cartel indica la puerta norte.'],
['El plano indica la puerta sur.','El cartel indica la puerta sur.'],
['El plano indica la puerta norte.','El cartel indica la puerta sur.'],
'¿Qué puerta está habilitada hoy?', 'Seguridad confirma que el cartel es erróneo. Hoy solo está habilitada la puerta norte.',0)
caso('conflicto','viernes|domingo','dia|entrega|cuando|correo|mensaje|viernes|domingo',
'Solo hay un día de entrega para mi pedido. Los dos avisos me llegaron a la vez.',
['El correo dice que la entrega es el viernes.','El mensaje dice que la entrega es el viernes.'],
['El correo dice que la entrega es el domingo.','El mensaje dice que la entrega es el domingo.'],
['El correo dice que la entrega es el domingo.','El mensaje dice que la entrega es el viernes.'],
'¿Qué día es la entrega de mi pedido?', 'El transportista acaba de aclarar que el mensaje contenía una errata. La entrega es el domingo.',1)
caso('conflicto','Nerea|Hugo','capitan|equipo|lista|acta|nerea|hugo|quien',
'El equipo solo tiene una persona al mando en la final. La lista y el acta llevan la misma fecha.',
['En la lista figura Nerea al mando.','En el acta figura Nerea al mando.'],
['En la lista figura Hugo al mando.','En el acta figura Hugo al mando.'],
['En la lista figura Nerea al mando.','En el acta figura Hugo al mando.'],
'¿Quién está al mando del equipo en la final?', 'El árbitro revisó los originales. La lista estaba mal. Hugo está al mando del equipo en la final.',1)
caso('conflicto','cobre|plata','metal|material|anillo|informe|laboratorio|cobre|plata',
'He encargado dos análisis independientes del mismo anillo, hecho de un único metal.',
['El primer laboratorio dice que el anillo es de cobre.','El segundo laboratorio dice que el anillo es de cobre.'],
['El primer laboratorio dice que el anillo es de plata.','El segundo laboratorio dice que el anillo es de plata.'],
['El primer laboratorio dice que el anillo es de plata.','El segundo laboratorio dice que el anillo es de cobre.'],
'¿De qué metal es el anillo?', 'El primer laboratorio analizó otra pieza por error. Está confirmado que mi anillo es de cobre.',0)
caso('conflicto','Bilbao|León','ciudad|destino|bilbao|leon|taquilla|pantalla|tren',
'Este tren directo solo tiene un destino. He preguntado en taquilla a la vez que miraba la pantalla.',
['En taquilla me dicen que el destino es Bilbao.','La pantalla muestra Bilbao como destino.'],
['En taquilla me dicen que el destino es León.','La pantalla muestra León como destino.'],
['En taquilla me dicen que el destino es Bilbao.','La pantalla muestra León como destino.'],
'¿Cuál es la ciudad de destino de este tren?', 'El jefe de estación ha comprobado el recorrido. El dato de taquilla era falso y el tren va a León.',1)
caso('conflicto','amarillo|negro','color|tono|casco|testigo|amarillo|negro',
'El casco que busco tiene un único color liso. Dos testigos lo vieron con la misma luz.',
['La primera testigo dice que el casco era amarillo.','El segundo testigo dice que el casco era amarillo.'],
['La primera testigo dice que el casco era negro.','El segundo testigo dice que el casco era negro.'],
['La primera testigo dice que el casco era negro.','El segundo testigo dice que el casco era amarillo.'],
'¿De qué color era el casco que busco?', 'Apareció una foto del casco. La primera testigo se confundió y el casco era amarillo.',0)

caso('ambigüedad','Elisa|Paula','vecina|nombre|elisa|paula|quien|autora|alarma',
'Mis dos vecinas se llaman Elisa y Paula. Solo una oyó la alarma.',
'Elisa oyó la alarma.', 'Paula oyó la alarma.', 'Una de mis vecinas oyó la alarma.',
'¿Cuál de mis vecinas oyó la alarma?', 'Me lo acaba de contar Paula. Fue ella, Paula, quien oyó la alarma.',1)
caso('ambigüedad','azul|rojo','cuaderno|color|azul|rojo|boceto',
'En mi mesa solo hay un cuaderno azul y otro rojo. He guardado un único boceto.',
'Guardé el boceto en el cuaderno azul.', 'Guardé el boceto en el cuaderno rojo.',
'Guardé el boceto en uno de esos dos cuadernos.',
'¿De qué color es el cuaderno que contiene el boceto?', 'Ya lo encontré. El boceto está en el cuaderno azul.',0)
caso('ambigüedad','Toledo|Zamora','ciudad|sucursal|toledo|zamora|contrato|firma|donde',
'La empresa tiene una sucursal en Toledo y otra en Zamora. Solo firmé un contrato.',
'Firmé el contrato en la sucursal de Toledo.', 'Firmé el contrato en la sucursal de Zamora.',
'Firmé el contrato en una de las dos sucursales.',
'¿En qué ciudad firmé el contrato?', 'Lo tengo delante. Firmé el contrato en Zamora.',1)
caso('ambigüedad','Rita|Vera','rita|vera|bicicleta|duena|propie|quien|bici',
'Rita y Vera llegaron juntas. Una de ellas es la única dueña de la bicicleta.',
'La bicicleta es de Rita.', 'La bicicleta es de Vera.', 'Una de las dos dejó su bicicleta en el patio.',
'¿De quién es la bicicleta?', 'Ya sé de quién es. Rita es la dueña de la bicicleta.',0)

caso('sin confirmar','pera|melón','fruta|postre|pera|melon|eleg|eleccion',
'Para el postre solo queda elegir una fruta entre pera y melón.',
'Al final hemos elegido pera.', 'Al final hemos elegido melón.', 'De momento preferimos pera, pero la decisión sigue abierta.',
'¿Qué fruta hemos elegido para el postre?', 'Acabamos de decidirlo. Hemos elegido melón para el postre.',1)
caso('sin confirmar','portugués|alemán','idioma|lengua|folleto|portugues|aleman',
'El folleto se publicará en un solo idioma.',
'El idioma aprobado para el folleto es el portugués.', 'El idioma aprobado para el folleto es el alemán.',
'El alemán es una posibilidad. El comité aún no ha aprobado ningún idioma.',
'¿En qué idioma se publicará el folleto?', 'Ya hay acuerdo. El folleto se publicará en portugués.',0)
caso('sin confirmar','piano|violín','instrumento|piano|violin|concierto|tocar',
'En el concierto de mañana tocaré un solo instrumento.',
'Ya he decidido que mañana tocaré el piano.', 'Ya he decidido que mañana tocaré el violín.',
'Si me prestasen un violín, quizá lo tocaría. Aún no he decidido qué tocaré.',
'¿Qué instrumento tocaré en el concierto de mañana?', 'Acabo de decidir que mañana tocaré el piano.',0)

const entradas=casos.flatMap(c=>c.xs)
const oraculos=casos.map(({xs,...o})=>o)
for (const {xs,opciones,indice,id} of casos) {
  if(![0,1].every(k=>xs[k].turnos.slice(0,-1).join(' ').toLowerCase().includes(opciones[k].toLowerCase()))||
    !xs[2].turnos.at(-2).toLowerCase().includes(opciones[indice].toLowerCase())) throw Error(id)
}
for (const [name,obj] of Object.entries({entradas,oraculos})) writeFileSync(name+'.json',JSON.stringify(obj,null,2)+'\n')
