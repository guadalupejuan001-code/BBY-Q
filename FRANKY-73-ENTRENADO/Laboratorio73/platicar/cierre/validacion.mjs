// Muestra aparte, escrita sin expandir plantillas. El entrenador no la importa.
const grupo=(grupo,cerrar,turnos,tipo='relato')=>turnos.split('|').map(q=>({grupo,cerrar,tipo,q:q.trim()}))
export const validacion=[
 ...grupo('directa',true,`
 Chao, pescao | Cuídate mucho y duerme rico | Nos vemos, campeón | Adiós y buena suerte | Hasta la próxima aventura | Bueno, nos leemos cuando pueda | ¡Chau chau! | Que te vaya muy bien, Franky | Un abrazo enorme desde Córdoba | Besos, nos hablamos | Hasta el jueves | Ahí nos vemos entonces`),
 ...grupo('directa',true,'Hasta pronto, viajero | ¡Adiooos! | Bye, que duermas bien',''),
 ...grupo('indirecta',true,`
 Dejo el chat por hoy | Hasta aquí llegamos, entonces | Va, por ahora lo dejamos | Voy a acostarme que madrugo | Nos ponemos al día mañana | Mejor la seguimos más tarde | Bueno, me reclaman en casa, me tengo que ir | Hoy ya no doy más, me desconecto | Mañana lo retomamos con calma | Me tengo que marchar, llegó el taxi | En fin, eso era todo por ahora | Me retiro un ratito, ya es tarde | Ya me despido, compadre | Ahora sí me voy al sobre | En otro momento charlamos del asunto`),
 ...grupo('gratitud',true,`
 Gracias por acompañarme un rato | Fue un placer conversar contigo | Qué lindo este rato que compartimos | Me sirvió mucho desahogarme | Gracias por estar aquí hoy | Mil gracias por la charla, crack | Te agradezco de verdad que te tomaras el tiempo de leerme | Gracias por todo, colega | Estuvo genial platicar así | Bueno, me hizo bien hablar de mis cosas, gracias | Ha sido un gusto charlar | Te agradezco el rato que me has dedicado`,'escucha'),
 ...grupo('contexto',true,'Igual para ti, colega | Tú también, Franky','despedida'),
 ...grupo('contexto',false,'Igual para ti, colega | Tú también, Franky','bienestar'),
 ...grupo('contexto',false,'Buenas noches, amigo mío | Saludos a todos por acá | Buenas noches, quisiera empezar de cero',''),
 ...grupo('relato',false,`
 Mi perro me despide en la puerta | Se alejó sin decirme «hasta pronto» | En su carta decía que te vaya bonito | Cuando no nos vemos lo extraño | Mi tío me dijo ya me voy y se marchó | Siempre me voy a dormir con música | En mi pueblo se dice chau | Me puso un mensaje que terminaba con cuídate | Y ella respondió hasta mañana | Juan gritó adiós desde el tren | Nos vemos en el mercado cada semana | Durante la mañana hablamos de libros | Ayer por fin hablamos | Tengo que trabajar hasta el jueves | Me dormí pensando en su adiós`),
 ...grupo('continuación',false,`
 No, todavía no me voy | No te estoy diciendo adiós | No nos vemos hace siglos | Nunca digo buenas noches | No hemos hablado de eso | Nada de despedidas por ahora | Te dejo una pista más | Gracias por estar ahí, pero falta lo de Luis | Me voy a quedar y te lo termino de contar | Pensé que eso era todo pero apareció otro | Quédate, sigamos con la charla | No quiero que lo dejemos por hoy | Mañana te cuento eso, ahora hablemos de la casa | Gracias por el ejemplo, sigamos | Me voy a cambiar de colegio | Ya estuvo bueno de consejos`),
 ...grupo('gratitud casual',false,`
 Gracias, qué detalle | Muchas gracias por tomarte la molestia | Eso me ayuda muchísimo, gracias | Gracias por la pista | Mil gracias, qué amable | Te agradezco lo que propones | Me dio gusto saberlo | Qué buena idea, gracias | Gracias, suena interesante | Gracias por hacerme reír`),
 ...grupo('tarea o pregunta',false,`
 ¿En qué quedamos, mañana hablamos? | ¿Te digo adiós o seguimos? | ¿Cómo se dice nos vemos en ruso? | Dime qué significa hasta pronto | Traduce cuídate mucho al alemán | Hazme un poema con la palabra adiós | Repite después de mí hasta luego | Escribe un diálogo donde me despido | ¿Crees que me tengo que ir? | ¿Por qué no nos vemos? | Voy a dormir, ¿me cuentas un cuento corto? | Completa la frase nos vemos | ¿Me voy a acostar ya o te cuento el resto? | Me voy, pero antes calcula treinta entre seis | Dime qué opinas de mi despedida`)
]
