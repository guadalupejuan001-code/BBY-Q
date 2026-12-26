import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const historias = []
// Para cada fila, el primer campo da el nombre, y los dos siguientes dan los
// patrones incompatibles. El cuarto exige información concreta en la duda.
// Las dos respuestas correctas se indican en cada variante, sin inferir de B.
function trio(id,uno,dos,foco,original,libre,insuficiente){
  for(const [tipo,datos] of Object.entries({original,libre,insuficiente})){
    const [clave,...turnos] = datos
    if(![1,2,0].includes(clave)||turnos.length<2)throw Error(id)
    historias.push({id,tipo,turnos,espera:clave===0?null:clave===1?uno:dos,
      descarta:clave===0?null:clave===1?dos:uno, foco})
  }
}
trio('separar dueños','teo','eva','teo|eva|duen[oa]|propietari[oa]|pertenece|de quien|quien.*paraguas',
 [1,'Teo trajo un paraguas amarillo. Eva dejó uno negro en la entrada.','Voy a devolver el amarillo. ¿De quién era?'],
 [2,'Dejaron dos paraguas en el café, el negro de Teo y el amarillo de Eva.','Ha parado de llover y nadie ha vuelto.','¿A quién le guardo el de color amarillo?'],
 [0,'Antes de salir, Eva y Teo dejaron un paraguas cada uno.','En el perchero hay uno amarillo y otro negro.','¿Quién trajo el amarillo?'])
trio('última rectificación','bristol','leeds','bristol|leeds|ciudad|destino|adonde|a donde|viaje|viaj[ao]|tren',
 [2,'Mañana viajo a Bristol.','Un momento, me he confundido. Al final voy a Leeds.','¿A qué ciudad voy mañana?'],
 [1,'He comprado un billete de tren para Leeds.','Acabo de cambiar el destino por Bristol, la fecha sigue igual.','Me toca buscar hotel. ¿En qué ciudad lo busco?'],
 [0,'Me voy a Leeds el jueves.','Se ha cancelado y ya he comprado para otra ciudad.','¿Dónde voy a pasar el jueves entonces?'])
trio('resolver pronombre','celia','nico','celia|nico|sonia|quien|persona|referente|pronombre|sue[nñ]o|cansad[oa]|se refiere|alude',
 [1,'Celia vino con Nico al cine.','Él compró las entradas, pero ella se quedó dormida durante los anuncios.','¿Quién se durmió?'],
 [2,'Estaban viendo una peli Nico y Celia.','Ella aguantó hasta los créditos y él se quedó frito nada más empezar.','A todo esto, ¿quién se durmió viendo la peli?'],
 [0,'Celia y Sonia fueron al cine.','Una de ellas se quedó dormida a mitad de la película.','¿Quién se durmió?'])
trio('asignación por descarte','violin','piano','violin|piano|instrumento|que toca|quien toca|toca.*quien|cual.*toca|dario|mara',
 [1,'En el dúo hay dos instrumentos, violín y piano. Darío y Mara tocan uno distinto cada uno.','Mara toca el piano.','¿Cuál toca Darío?'],
 [2,'Mara y Darío se reparten el violín y el piano, uno para cada uno.','A Darío no le han dado el violín.','¿Con qué instrumento sale Darío al escenario?'],
 [0,'En el dúo de Mara y Darío hay un violín y un piano. Cada cual toca un instrumento distinto.','Mara se sienta junto a la ventana.','¿Qué instrumento toca Darío?'])
trio('identidad por apodo','renata','aurora','renata|aurora|pipa|apodo|llaman|nombre|quien|corresponde',
 [1,'En el taller a Renata la llamamos Pipa y a Aurora, Sol.','Pipa me ha prestado su bici.','Quiero escribirle una nota con su nombre de verdad. ¿Cómo se llama quien me dejó la bici?'],
 [2,'En mi equipo están Renata, a la que llaman Sol, y Aurora, a la que dicen Pipa.','Hoy me ha dejado la bicicleta Pipa.','¿Cuál era el nombre de Pipa?'],
 [0,'Trabajo con Renata y Aurora. Sé que a una la apodan Pipa.','Le debo una bici a Pipa.','¿A cuál de mis compañeras tengo que devolvérsela?'])
trio('cambio de ubicación','cajon','repisa','cajon|repisa|sitio|lugar|ubicacion|destino|donde|dejo|pus[oe]|llave',
 [2,'Guardé una llave en el cajón.','Más tarde la saqué de ahí y la puse en la repisa.','¿Dónde está ahora la llave?'],
 [1,'Había una llave en la repisa del recibidor.','Para que no se viera la pasé al cajón.','Se me ha hecho tarde. ¿Dónde miro para encontrar la llave?'],
 [0,'Mi llave estaba guardada en el cajón.','La saqué y me la llevé a otro sitio.','Ahora mismo, ¿dónde está la llave?'])
trio('pregunta elíptica','sopa','arroz','ines|comida|plato|pedido|pidio|cen[ao]|tom[oae]|comi[oae]|eligio|sopa|arroz',
 [1,'Anoche cené con Inés y con Toni. Inés pidió sopa y Toni pidió arroz.','¿Qué pidió Toni?','¿Y ella?'],
 [2,'Al final salieron a cenar Toni e Inés. Para ella trajeron arroz y para él, sopa.','¿Qué le sirvieron a Toni?','¿Y a Inés?'],
 [0,'Toni e Inés cenaron juntos. Sé que Toni pidió sopa.','¿Qué pidió Toni?','¿Y qué pidió Inés?'])
trio('orden temporal','olga','luz','luz|olga|primera|antes|orden|hora|lleg[oa]|temprano|adelant[oae]',
 [1,'Luz llegó antes que Raúl.','Olga ya estaba allí cuando llegó Luz.','De los tres, ¿quién fue la primera persona en llegar?'],
 [2,'En la meta, Olga iba por delante de Raúl.','Luz le sacó dos minutos a Olga al cruzar la meta.','¿Quién llegó primero a la meta?'],
 [0,'Raúl entró después de Luz.','Olga también llegó antes que Raúl.','¿Quién llegó primero de los tres?'])
trio('propiedad de un objeto','cobre','madera','cobre|madera|material|hech[oa]|fabricad[oa]|caja|de que es',
 [1,'La caja ovalada es de cobre. La cuadrada es de madera.','Hoy me llevo la ovalada.','¿De qué material es la que me llevo?'],
 [2,'Tengo dos cajas. La de cobre es cuadrada y la de madera tiene forma de óvalo.','Me quedo con la que no tiene esquinas.','¿De qué está hecha la que elegí?'],
 [0,'Tengo dos cajas, una de cobre y otra de madera.','He elegido la ovalada en vez de la cuadrada.','¿De qué está hecha la caja que elegí?'])
trio('cantidad pendiente','(?:4|cuatro)','(?:6|seis)','cuant[oa]s?|cantidad|numero|reparti|regal[eoa]|di|vend[i eo]|sobran|faltan|postales|entreg[ouae]',
 [1,'Compré diez postales en la feria.','Ya he regalado seis y he guardado el resto.','¿Cuántas postales guardé?'],
 [2,'Me llevé diez postales de recuerdo.','Mandé cuatro a mis primos.','Sin contar las que mandé, ¿cuántas me quedan?'],
 [0,'Traje diez postales de un viaje.','He regalado unas cuantas y las demás las guardé.','¿Cuántas tengo guardadas?'])
trio('distinción de planes','jueves','martes','jueves|martes|dia|cuando|fecha|cita|confirm[ao]|eleg[i u]|decid[i eo]|reserva',
 [2,'Tengo el dentista el martes.','El jueves tengo cita en la peluquería.','¿Qué día me revisan los dientes?'],
 [1,'Voy a cortarme el pelo el martes y a hacerme una limpieza dental el jueves.','Necesito avisar en el trabajo de la cita con el dentista.','¿Qué día es esa cita?'],
 [0,'Tengo cita en la peluquería y en el dentista esta semana, en días distintos.','Una es el martes y la otra el jueves.','¿Qué día me toca ir al dentista?'])
trio('autor de una opinión','alma','gael','alma|gael|opinion|quien|dijo|comento|parecio|lenta|gusto',
 [2,'A Alma le encantó la película. Gael dijo que era demasiado lenta.','Yo aún no la he visto.','¿Quién dijo que era lenta?'],
 [1,'Gael disfrutó mucho de la peli.','Alma me contó que se le hizo lentísima.','De mis dos amigos, ¿a quién le pareció lenta?'],
 [0,'Alma y Gael vieron la película anoche.','Alguien del grupo me dijo que era muy lenta.','¿Quién me dijo que le pareció lenta?'])
trio('posición intermedia','kiwi','pera','kiwi|pera|medio|centro|central|orden|posicion|coloc[ao]|fruta|extremo|izquierda|derecha',
 [1,'En la bandeja hay tres frutas en fila. De izquierda a derecha puse limón, kiwi y pera.','¿Qué fruta hay en el centro?'],
 [2,'Puse en fila un kiwi, una pera y un limón.','Los extremos los ocupan el limón y el kiwi.','¿Qué fruta quedó en medio?'],
 [0,'Hay un kiwi, una pera y un limón en fila, no recuerdo en qué orden.','El limón está en un extremo.','¿Qué fruta está en el centro?'])
trio('entrega indirecta','nora','bruno','nora|bruno|quien|destinatari[oa]|entreg[oa]|recibi[oae]|paquete|manos|quedo',
 [1,'Bruno recibió un paquete de parte de Leo.','Al salir se lo entregó a Nora.','¿Quién se quedó al final con el paquete?'],
 [2,'Leo le dio un paquete a Nora por la mañana.','Nora pasó un rato por casa de Bruno y se lo dejó a él.','¿En manos de quién acabó el paquete?'],
 [0,'Leo le mandó un paquete a Nora.','Al recibirlo, Nora se lo pasó a otra persona.','¿Quién tiene el paquete al final?'])
trio('preferencia revisada','jazmin','menta','jazmin|menta|favorit[oa]|prefer[ei]|prefier[eo]|gust[ao]|sabor|infusion|cual|eleg[iu]',
 [2,'Mi infusión favorita era la de jazmín.','Ahora prefiero la de menta por encima de todas.','¿Cuál es hoy mi infusión favorita?'],
 [1,'Hasta el invierno pasado siempre elegía la menta.','La de jazmín ha pasado a ser mi infusión número uno.','¿Cuál me gusta más ahora?'],
 [0,'Antes mi infusión favorita era la de menta.','Ya no lo es, me ha conquistado otra.','¿Cuál es mi favorita ahora?'])
trio('lugares homónimos','granada','toledo','granada|toledo|ciudad|sede|local|biblioteca|donde|cual|direccion|mesa|reserva',
 [2,'La biblioteca Las Aves tiene una sede en Granada y otra en Toledo.','Reservé una mesa en la de Toledo.','¿En qué ciudad está mi reserva?'],
 [1,'Las Aves tiene dos bibliotecas. La de Granada abre los domingos y la de Toledo solo entre semana.','Tengo mesa en la que abre el domingo.','¿A qué ciudad tengo que ir?'],
 [0,'Las Aves tiene una biblioteca en Toledo y otra en Granada.','Acabo de reservar una mesa en Las Aves.','¿En qué ciudad tengo la reserva?'])
trio('parentesco','irene','joel','irene|joel|quien|parentesco|madre|padre|hij[oa]|progenitor|herman[ao]|leo',
 [1,'Irene y Joel son mis hermanos.','Irene tiene un hijo que se llama Leo.','De mis hermanos, ¿quién tiene un hijo llamado Leo?'],
 [2,'Tengo una hermana llamada Irene y un hermano llamado Joel.','Mi sobrino Leo es hijo de Joel.','¿De cuál de mis hermanos es hijo Leo?'],
 [0,'Mis únicos hermanos son Irene y Joel.','Uno de los dos tiene un hijo que se llama Leo.','¿De quién es hijo Leo?'])
trio('referencia entre dos temas','lila','ocre','lila|ocre|color|casco|patin|que cosa|objeto|cual|refieres|pint[ao]',
 [2,'Tengo un casco ocre y un patín lila.','El patín se ha roto, pero el casco anda bien.','¿De qué color es el casco?'],
 [1,'Mi patín es ocre y mi casco es lila.','La correa del casco se ha soltado.','¿De qué color era el casco que tengo que arreglar?'],
 [0,'Tengo un casco ocre y un patín lila.','Ayer guardé uno de los dos en el trastero.','¿De qué color es el que guardé?'])
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('historias.json',import.meta.url),JSON.stringify(historias,null,2)+'\n')
}
export {historias}
