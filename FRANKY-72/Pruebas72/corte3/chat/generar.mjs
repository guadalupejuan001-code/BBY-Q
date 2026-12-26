import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const casos=[]
// Una barra separa realizaciones correctas del mismo resultado. El primer
// miembro de cada par espera la primera opción y el segundo la segunda.
function par(id,tipo,a,b,razon,...dialogo) {
  assert.match(id,/^[CI]\d\d$/)
  assert.ok(dialogo.length>=2 && dialogo.at(-1).endsWith('?'))
  assert.ok(dialogo.some(t=>Array.isArray(t)))
  const opciones=[a,b].map(o=>o.split('|'))
  for (const lado of [0,1]) {
    const turnos=dialogo.map(t=>Array.isArray(t)?t[lado]:t)
    assert.ok(turnos.every(t=>typeof t==='string'&&t.length&&!t.startsWith('/')))
    casos.push({id:id+(lado?'b':'a'),par:id,grupo:id[0]==='C'?'corriente':'inventada',
      tipo,turnos,esperada:opciones[lado],rival:opciones[1-lado],razon})
  }
}
par('C01','dato personal','Burgos','Almería','Ciudad de nacimiento, sin confundirla con la residencia.',
 ['Nací en Burgos.','Nací en Almería.'],'Ahora vivo en Vigo.','¿Dónde nací?')
par('C02','nombre propio','Menta','Trufa','El nombre de la gata es el que se presenta.',
 ['Mi gata se llama Menta.','Mi gata se llama Trufa.'],'¿Cómo se llama mi gata?')
par('C03','preferencia','mango','melón','Gusto personal señalado explícitamente.',
 ['Mi fruta favorita es el mango.','Mi fruta favorita es el melón.'],'A mi hermana le gustan los higos.','¿Cuál es mi fruta favorita?')
par('C04','cambio de plan','jueves','martes','Vale el día corregido.',
 'Mi cita con el dentista era el lunes.',['Me han llamado y ahora la cita es el jueves.','Me han llamado y ahora la cita es el martes.'],'¿Qué día tengo que ir al dentista?')
par('C05','localización','cajón','estante|estantería','El traslado sustituye la ubicación inicial.',
 'Dejé el pasaporte en la maleta.',['Luego lo pasé al cajón.','Luego lo pasé al estante.'],'¿Dónde está el pasaporte ahora?')
par('C06','asignación','Sara','Hugo','La responsabilidad se deduce del reparto.',
 ['Sara trae el pan y Hugo trae el queso.','Hugo trae el pan y Sara trae el queso.'],'Yo pongo las bebidas.','¿Quién trae el pan?')
par('C07','parentesco','tía','abuela','Una hermana de mi padre es tía, su madre es abuela.',
 ['Rosa es hermana de mi padre.','Rosa es madre de mi padre.'],'¿Qué parentesco tiene Rosa conmigo?')
par('C08','comparación','Julia','Marta','Se encadenan dos comparaciones de altura.',
 ['Julia es más alta que Inés.','Julia es más baja que Inés.'],['Inés es más alta que Marta.','Inés es más baja que Marta.'],'¿Quién es la más alta de las tres?')
par('C09','horario','once|11|11h','doce|12|12h|mediodía','Se suman dos horas a la hora de salida.',
 ['El autobús sale a las nueve de la mañana.','El autobús sale a las diez de la mañana.'],'El trayecto dura dos horas.','¿A qué hora llega el autobús?')
par('C10','cantidad','tres|3','cinco|5','Cantidad inicial menos las dos que se regalan.',
 ['Tengo cinco entradas para el teatro.','Tengo siete entradas para el teatro.'],'Le regalo dos a mi primo.','¿Cuántas entradas me quedan?')
par('C11','exclusión','pera','manzana','Queda la única fruta que no se comió.',
 'En la cesta había una pera y una manzana.',['Me comí la manzana.','Me comí la pera.'],'¿Qué fruta queda en la cesta?')
par('C12','objeto prestado','Ana','Pablo','Quien recibe la bici la tiene ahora.',
 'Ayer compré una bici.',['Hoy se la he prestado a Ana.','Hoy se la he prestado a Pablo.'],'Todavía no me la han devuelto.','¿Quién tiene mi bici ahora?')
par('C13','orientación','oeste|poniente','este|oriente','Con la vista al norte la izquierda queda al oeste y la derecha al este.',
 'Estoy mirando hacia el norte.',['Giro un cuarto de vuelta a la izquierda.','Giro un cuarto de vuelta a la derecha.'],'¿Hacia qué punto cardinal miro ahora?')
par('C14','decisión condicionada','tren','coche|auto|automóvil','La lluvia decide el transporte.',
 'Si llueve iré en tren y si no llueve iré en coche.',['Está lloviendo.','No está lloviendo.'],'¿En qué voy a ir?')
par('C15','calendario','domingo','miércoles','El día siguiente al citado.',
 ['Hoy es sábado.','Hoy es martes.'],'¿Qué día de la semana será mañana?')
par('C16','memoria asociativa','verde','azul','Hay que recuperar el color de la prenda, no el de la mochila.',
 ['Mi abrigo es verde y mi mochila es azul.','Mi abrigo es azul y mi mochila es verde.'],'Estoy haciendo la maleta.','¿De qué color es mi abrigo?')
par('C17','conocimiento contextual','París','Roma','Capital del último país anunciado.',
 'Estoy pensando en hacer un viaje.',['Al final me he decidido por Francia.','Al final me he decidido por Italia.'],'¿Cuál es la capital de ese país?')
par('C18','secuencia','Leo','Clara','La segunda persona es quien llega justo después de Tomás.',
 ['Primero llegó Tomás, luego Leo y al final Clara.','Primero llegó Tomás, luego Clara y al final Leo.'],'Los tres llegaron antes de la cena.','¿Quién llegó en segundo lugar?')

par('I01','diccionario local','frena|frenar','salta|saltar','Significado local de una palabra.',
 ['En ailún, «voski» significa frenar.','En ailún, «voski» significa saltar.'],'¿Qué significa voski en ailún?')
par('I02','composición de marcas','nure','labi','Primero se traduce el grano a su huella y luego a su canto.',
 'En Sobal, el grano pusa deja huella tel y el grano rumi deja huella dosh.','La huella tel canta nure y la huella dosh canta labi.',['Mi grano es pusa.','Mi grano es rumi.'],'¿Qué canto produce su huella?')
par('I03','inversión por testigo','Bral','Omi','El testigo relevante es la figura que ocupa el borde activo.',
 'En Dulen las fichas recuerdan al vecino de la izquierda con sol y al de la derecha con niebla.','De izquierda a derecha están Bral, Uz y Omi.',['Hay sol.','Hay niebla.'],'¿A quién recuerda Uz?')
par('I04','fusión ordenada','vopi','dura','El orden de los dos materiales cambia el resultado.',
 'En el taller Kebi, verter za sobre bi da vopi, pero verter bi sobre za da dura.',['El vaso contiene bi y le echo za.','El vaso contiene za y le echo bi.'],'¿Qué mezcla obtengo?')
par('I05','eco por igualdad','milpa','drenu','Importa la coincidencia de los extremos, sin usar la ficha central.',
 'El arco vema responde milpa cuando coinciden la primera y la última ficha. En otro caso responde drenu.',['Mis fichas son ti, so, ti.','Mis fichas son ti, so, so.'],'¿Qué responde el arco?')
par('I06','rotación cíclica','kebu','asli','Dos toques avanzan dos posiciones en el ciclo cerrado.',
 'La lámpara de Nod cambia con cada toque. Pasa de asli a mido, de mido a kebu y de kebu a asli.',['Empieza en asli.','Empieza en mido.'],'La toco dos veces.','¿En qué estado queda?')
par('I07','regla y excepción','zali','hore','El nudo anula la voz normal.',
 'Los pekis cantan zali, salvo los pekis con nudo, que cantan hore.','Mulo es un peki.',['Mulo no tiene nudo.','Mulo tiene nudo.'],'¿Qué canta Mulo?')
par('I08','herencia cruzada','falu','niri','La cría toma la señal del progenitor indicado por la estación.',
 'Cada suvi hereda la marca de su madre en época nim y la del padre en época gor.','La madre de Che tiene marca falu y el padre tiene marca niri.',['Che nació en época nim.','Che nació en época gor.'],'¿Qué marca heredó Che?')
par('I09','dirección de lectura','pimo','relta','El inicio del recorrido determina el primer emblema.',
 'Las varas de Ulin se leen desde la punta si están frías y desde la base si están calientes.','La punta lleva pimo, el centro lleva aru y la base lleva relta.',['Tengo la vara fría.','Tengo la vara caliente.'],'¿Qué emblema se lee primero?')
par('I10','paridad','dugo','fani','Cada pareja se cancela y queda cero o una pieza.',
 'Dentro de un karem se anulan las motas por parejas. Si no queda ninguna suena dugo y si queda una suena fani.',['Dentro caen cuatro motas.','Dentro caen cinco motas.'],'¿Qué suena en el karem?')
par('I11','enlace por coincidencia','tebo','naxi','Se elige el puente cuyo comienzo coincide con el final actual.',
 'En la isla Ebo solo se puede continuar por un puente que empiece con la marca en la que estás.','El puente tebo empieza en ru y el naxi empieza en vo.',['Mi camino termina en ru.','Mi camino termina en vo.'],'¿Qué puente puedo tomar?')
par('I12','clasificación por forma verbal','gesu','opla','La última vocal de la palabra selecciona la clase.',
 'En doral las palabras acabadas en a son gesu y las acabadas en i son opla.',['Acabo de leer la palabra torba.','Acabo de leer la palabra torbi.'],'¿A qué clase pertenece esa palabra?')
par('I13','regla de mayoría','surpa','bemol','Gana la señal que aparece dos veces.',
 'En los tríos de Zuk manda la señal más repetida.','Una piedra muestra surpa y otra muestra bemol.',['La tercera muestra surpa.','La tercera muestra bemol.'],'¿Qué señal manda en este trío?')
par('I14','alcance de un sello','uzri','vema','Se usa exclusivamente el sello interior o el exterior según el cierre.',
 'Un cofín abierto toma el nombre de su sello interior. Cerrado toma el de su sello exterior.','Mi cofín tiene uzri dentro y vema fuera.',['Está abierto.','Está cerrado.'],'¿Qué nombre toma mi cofín?')
par('I15','permutación','lumi','kora','El intercambio afecta solo a los dos huecos mencionados.',
 'En una tira están kora, lumi y vusi en ese orden.',['El golpe nepa intercambia los dos primeros lugares.','El golpe nepa intercambia los dos últimos lugares.'],'Doy un golpe nepa.','¿Qué ficha queda en el primer lugar?')
par('I16','selección por ausencia','nefu','paku','El talismán reproduce el único sonido que falta.',
 'El talismán osh devuelve el sonido ausente de la terna nefu, paku, olti.',['Ha oído paku y olti.','Ha oído nefu y olti.'],'¿Qué sonido devuelve?')
par('I17','umbral con igualdad','nofa','silu','La igualdad pertenece al intervalo inferior.',
 'Un nival de hasta tres alas recibe el título nofa. Con más de tres recibe el título silu.',['Mi nival tiene tres alas.','Mi nival tiene cuatro alas.'],'¿Qué título recibe mi nival?')
par('I18','relevo de identidad','Oru','Bina','La sombra pasa al siguiente participante en el anillo.',
 'El aro de Huva va de Bina a Oru, de Oru a Reka y de Reka a Bina. Cada campanada pasa la sombra al siguiente.',['Al principio la sombra está con Bina.','Al principio la sombra está con Reka.'],'Suena una campanada.','¿Quién tiene la sombra?')
assert.equal(new Set(casos.map(c=>c.id)).size,72)
for (let i=0;i<casos.length;i+=2) {
 const [a,b]=casos.slice(i,i+2)
 assert.equal(a.turnos.at(-1),b.turnos.at(-1))
 assert.notDeepEqual(a.turnos,b.turnos)
}
writeFileSync(new URL('casos.json',import.meta.url),JSON.stringify(casos,null,2)+'\n')
