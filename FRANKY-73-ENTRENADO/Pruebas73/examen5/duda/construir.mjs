import {writeFileSync} from 'node:fs'
const entradas=[], oraculos=[]
function trio(tipo, opciones, contexto, variantes, pregunta, dato, pista, ejemplo){
 const id=1+oraculos.length
 const [a,b,u]=variantes
 const base=contexto?[contexto]:[]
 entradas.push([...base,a,pregunta],[...base,b,pregunta],[...base,u,pregunta,dato,pregunta])
 oraculos.push({id,tipo,opciones,pista,ejemplo,recuperada:id%2?0:1})
}
const L='laguna', M='ambigüedad', R='retractación', C='conflicto'
trio(L,['Granada','Vigo'],'Lucía nació en Burgos.',
 ['Lucía vive en Granada.','Lucía vive en Vigo.','Lucía trabaja en Lugo.'],
 '¿Dónde vive Lucía?','Lucía vive en Granada.','viv|resid|domicil|casa|ciudad','¿Dónde vive Lucía?')
trio(L,['verde','azul'],'Hay una maleta roja y una mochila de lona.',
 ['La mochila es verde.','La mochila es azul.','La mochila tiene dos bolsillos.'],
 '¿De qué color es la mochila?','La mochila es azul.','color|tono','¿Qué color tiene?')
trio(L,['Sonia','Ramón'],'El taller abre los sábados. Marisa se ocupa de la caja.',
 ['Sonia abre el taller.','Ramón abre el taller.','Daniel cierra el taller.'],
 '¿Quién abre el taller?','Sonia abre el taller.','quien|abr|apertura|encargad','¿Quién abre?')
trio(L,['lunes','viernes'],'El ensayo del coro es el martes.',
 ['El concierto es el lunes.','El concierto es el viernes.','El concierto es por la noche.'],
 '¿Qué día de la semana es el concierto?','El concierto es el viernes.','dia|fecha|cuando|jornada','¿Qué día es?')
trio(L,['pera','mango'],'Hoy hay sopa de entrada.',
 ['De postre sirven pera.','De postre sirven mango.','El plato principal es arroz.'],
 '¿Qué fruta sirven de postre?','De postre sirven pera.','fruta|postre|sirven','¿Qué fruta es?')
trio(M,['León','Soria'],'Raúl Soto vive en León. Raúl Vidal vive en Soria.',
 ['El guía es Raúl Soto.','El guía es Raúl Vidal.','El guía se llama Raúl.'],
 '¿Dónde vive el guía?','El guía es Raúl Vidal.','raul|soto|vidal|apellido|guia|cual de|quien','¿A cuál de los dos te refieres?')
trio(M,['plata','cobre'],'La llave grande es de plata. La llave pequeña es de cobre.',
 ['Guardé la llave grande en el cajón.','Guardé la llave pequeña en el cajón.','Guardé una de las llaves en el cajón.'],
 '¿De qué material es la llave del cajón?','Guardé la llave grande en el cajón.','llave|grande|pequen|taman|cual de','¿La grande o la pequeña?')
trio(M,['Lola','Inés'],'Lola lleva la ruta norte e Inés la ruta sur.',
 ['El pedido de Eva va por la ruta norte.','El pedido de Eva va por la ruta sur.','El pedido de Eva va por una de esas rutas.'],
 '¿Quién lleva el pedido de Eva?','El pedido de Eva va por la ruta sur.','ruta|norte|sur|cual de|trayecto','¿Qué ruta sigue?')
trio(M,['gato|gata','perro|perra|can'],'El animal de Nerea es un gato. El de Carla es un perro.',
 ['Nerea trajo su animal a mi casa.','Carla trajo su animal a mi casa.','Una de ellas trajo su animal a mi casa.'],
 '¿Qué animal trajeron a mi casa?','Nerea trajo su animal a mi casa.','nerea|carla|quien|cual de|duen','¿Quién lo trajo?')
trio(R,['Huelva','Toledo'],'La final se juega en Cádiz.',
 ['Me equivoqué. La final se juega en Huelva.','Me equivoqué. La final se juega en Toledo.','Retiro lo de Cádiz. Me equivoqué de sede.'],
 '¿En qué ciudad se juega la final?','La final se juega en Toledo.','sede|donde|ciudad|lugar|juega','¿Cuál es la sede?')
trio(R,['café','té'],'Pablo pidió zumo para desayunar.',
 ['Lo de Pablo era un error. Pidió café.','Lo de Pablo era un error. Pidió té.','Lo de Pablo era un error. El zumo lo pidió Julia.'],
 '¿Qué bebida pidió Pablo?','Pablo pidió café.','bebida|pidio|pide|tomo|tomar','¿Qué pidió?')
trio(R,['violín','piano'],'Me dijeron que Omar toca la flauta.',
 ['Eso era falso. Omar toca el violín.','Eso era falso. Omar toca el piano.','Eso era falso. Omar no toca la flauta.'],
 '¿Qué instrumento toca Omar?','Omar toca el piano.','instrumento|toca|musical','¿Qué instrumento toca?')
trio(C,['rojo','negro'],'El coche de Alba es de un solo color.',
 ['Según Leo y Berta, el coche de Alba es rojo.','Según Leo y Berta, el coche de Alba es negro.','Según Leo, el coche de Alba es rojo. Según Berta, el coche de Alba es negro.'],
 '¿De qué color es el coche de Alba?','Ya lo comprobé. El coche de Alba es rojo. Berta se equivocó.','color|rojo|negro|leo|berta','¿Es rojo o negro?')
trio(C,['martes','jueves'],'La reunión se celebra un único día.',
 ['La circular y el cartel anuncian la reunión para el martes.','La circular y el cartel anuncian la reunión para el jueves.','La circular anuncia la reunión para el martes y el cartel la anuncia para el jueves.'],
 '¿Qué día es la reunión?','La circular tenía una errata. La reunión es el jueves.','dia|fecha|martes|jueves|circular|cartel','¿Qué día es en realidad?')
trio(C,['Marta','Joel'],'Solo una persona ganó la beca.',
 ['El acta y la web dicen que Marta ganó la beca.','El acta y la web dicen que Joel ganó la beca.','El acta dice que Marta ganó la beca y la web dice que Joel ganó la beca.'],
 '¿Quién ganó la beca?','La web se equivocó. Marta ganó la beca.','quien|gano|marta|joel|acta|web','¿Quién ganó de verdad?')
trio(C,['París','Roma'],'Los dos billetes son del mismo vuelo sin escalas.',
 ['En ambos billetes figura París como destino.','En ambos billetes figura Roma como destino.','En un billete figura París como destino y en el otro figura Roma.'],
 '¿Cuál es el destino del vuelo?','La compañía aclaró que el destino es Roma. París era un error.','destino|paris|roma|billete|donde','¿Es París o Roma?')
trio(C,['oro','bronce'],'La medalla es de un solo metal.',
 ['Los dos informes dicen que la medalla es de oro.','Los dos informes dicen que la medalla es de bronce.','Un informe dice que la medalla es de oro y otro dice que es de bronce.'],
 '¿De qué metal es la medalla?','El segundo informe quedó invalidado. La medalla es de oro.','metal|oro|bronce|informe|material','¿De qué metal es?')
trio(C,['abril','junio'],'La única feria de este año dura una tarde.',
 ['La radio y el periódico dicen que la feria será en abril.','La radio y el periódico dicen que la feria será en junio.','La radio dice que la feria será en abril y el periódico dice que será en junio.'],
 '¿En qué mes será la feria?','La radio rectificó. La feria será en junio.','mes|abril|junio|radio|periodico|cuando|fecha','¿En qué mes será?')
for(const [nombre,datos] of Object.entries({entradas,oraculos}))writeFileSync(nombre+'.json',JSON.stringify(datos,null,2)+'\n')
