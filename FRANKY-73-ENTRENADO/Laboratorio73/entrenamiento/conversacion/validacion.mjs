// Control propio de la lectura extractiva. Unidades distintas de los tres
// conjuntos retirados. Los contrastes cambian sólo una premisa de la historia.
const panel=[]
function par(grupo,pregunta,izq,der,...contexto){
 for(const valor of [izq,der])panel.push({grupo,turnos:[...contexto.map(t=>t.replace('@',valor)),pregunta],valor})
}
function caso(grupo,valor,...turnos){panel.push({grupo,valor,turnos})}
par('acción','¿Qué cultivo sembró Leonor?','trigo','centeno','Leonor sembró @ en otoño.','Pedro sembró patatas.')
par('acción','¿Qué vehículo conduce mi abuela?','motocicleta','furgoneta','Mi abuela conduce una @.','Mi abuelo conduce un camión.')
par('acción','Dime qué bebida pedí en la terraza','limonada','horchata','En la terraza pedí una @.','En la barra pedí un café.')
par('acción','¿Qué herramienta compró la restauradora?','espátula','lijadora','La restauradora compró una @ en la feria.')
par('agenda','¿En qué mes debuta la orquesta?','marzo','septiembre','La orquesta debuta en @.','El coro debuta en junio.')
par('agenda','¿Qué día abre el mercado?','lunes','miércoles','El mercado abre el @.','La piscina abre el viernes.')
par('agenda','¿En qué año nació la asociación?','1948','2007','La asociación nació en @.')
par('revisión','¿Qué deporte practica Raquel?','tenis','voleibol','Raquel practica fútbol.','Lo dije mal. Raquel practica @.')
par('revisión','¿Cuántas palmeras hay en la avenida?','trece','doce','Hay seis palmeras en la avenida.','Me equivoqué al contarlas. Hay @ palmeras en la avenida.')
par('revisión','¿Qué día zarpa la fragata?','martes','sábado','La fragata zarpa el domingo.','Perdón, es el @.')
caso('fuentes',['marzo','junio'],'El folleto indica que el festival empieza en marzo.','La guía dice que el festival empieza en junio.','¿En qué mes empieza el festival?')
caso('fuentes',['limonada','infusión'],'Según Nadia, el bar ofrece limonada.','El menú dice que el bar ofrece infusión.','¿Qué bebida ofrece el bar?')
caso('fuentes',['quince','veinte'],'El registro dice que hay quince barcos en el canal.','La crónica indica que hay veinte barcos en el canal.','¿Cuántos barcos hay en el canal?')
caso('fuentes',['Mónica','Rosa'],'El equipo dice que Mónica preside la asamblea.','La radio indica que Rosa preside la asamblea.','¿Quién preside la asamblea?')
caso('seguimiento','avena','En la granja siembran maíz.','En la finca siembran avena.','¿Qué cereal siembran en la granja?','¿Y en la finca?')
caso('seguimiento','junio','El teatro cierra en diciembre.','La biblioteca cierra en junio.','¿En qué mes cierra el teatro?','¿Y la biblioteca?')
caso('seguimiento','danés','Lucas estudia ruso.','Aurora estudia danés.','¿Qué idioma estudia Lucas?','¿Y Aurora?')
caso('seguimiento','ciruelas','Aída compra naranjas.','Sara compra ciruelas.','¿Qué fruta compra Aída?','¿Y Sara?')
caso('sin apoyo',null,'Creo que mi prima cocina arroz.','¿Qué plato cocina mi prima?')
caso('sin apoyo',null,'El carnaval se celebra en febrero.','¿En qué mes se celebra la feria?')
caso('sin apoyo',null,'Tengo tres carpetas y quince separadores.','¿Cuántos lápices tengo?')
caso('sin apoyo',null,'Si estudio, prepararé pasta.','¿Qué plato prepararé?')
caso('sin apoyo',null,'El estadio no abre el domingo.','¿Qué día abre el estadio?')
caso('sin apoyo',null,'El guía habla francés.','¿Qué idioma habla mi vecino?')
caso('sin apoyo',null,'Mi tío compró un patinete.','¿Qué vehículo compré?')
caso('sin apoyo',null,'¿Qué ciudad visitó Rebeca en otoño?','¿En qué mes visitó Rebeca la ciudad?')
export {panel}
