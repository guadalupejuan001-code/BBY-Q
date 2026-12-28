// Fragmentos anotados, sin operaciones ni resultados. Cada @ señala un
// entero. Los campos siguen el orden publicado por curso73.
const campo=(unidad,ejemplos)=>({unidad,ejemplos:ejemplos.split('|')})
const cuenta=s=>campo('',s)
const tiempo=campo('s','durante @ s|en @ segundos|por @ s|un tiempo de @ segundos|transcurren @ s|@ segundos después|tiempo @ s|tras @ s')
const velocidad=campo('m/s','a @ m/s|con velocidad de @ metros por segundo|viaja a @ m/s|velocidad constante @ m/s|se mueve a @ m/s|rapidez de @ m/s|avanza @ m/s')
const masa=campo('kg','masa de @ kg|pesa @ kilos|un cuerpo de @ kilogramos|@ kg de masa|masa @ kg')
const fuerza=campo('N','una fuerza de @ N|aplica @ newtons|actúan @ N|empuje de @ N|@ N de fuerza|fuerza constante de @ N')
const corriente=campo('A','corriente constante de @ A|circulan @ amperios|intensidad de @ A|pasan @ amperios|corriente @ A')
const potencia=campo('W','potencia constante de @ W|consume @ vatios|aporta @ W|trabaja a @ vatios|entrega @ W|con @ W de potencia')
const protones=campo('p','@ protones|tiene @ protones|protones @|hay @ protones|con @ protones')
const base=campo('lado','base @ m|@ cm de base|largo @ cm|@ m de largo|longitud @ mm|mide @ m|@ cm|base @|largo de @ metros')
const altura=campo('lado','altura @ m|@ cm de altura|ancho @ cm|@ m de ancho|anchura @ mm|mide @ m|@ cm|altura @|ancho de @ metros')
const longitud=cuenta('longitud @|@ elementos|una lista de @ elementos|hay @ datos|@ unidades en total|@ registros|@ piezas|un total de @ objetos|@ bytes en total|@ archivos')
const capacidad=cuenta('capacidad @|bloques de @|grupos de @ elementos|@ por bloque|de @ en cada grupo|cada bloque admite @|bloques de tamaño @|paquetes de @ unidades|@ piezas por paquete|@ bytes por bloque')
const ms=s=>campo('ms',s)
const temas={}
function tema(id,objetivos,supuesto,campos,intercambiables=[]){
 temas[id]={objetivos:objetivos.split('|'),supuesto,campos,intercambiables}
}
tema('recorrido','distancia|recorrido|distancia recorrida|cuántos metros recorre|cuánto avanza|qué distancia recorre|cuántos metros viaja|espacio recorrido|cuánto recorre|trayecto|qué distancia habrá recorrido',
 'Rapidez constante, en metros por segundo.',[velocidad,tiempo])
tema('posicion','posición final|posición|dónde acaba|dónde estará|coordenada final|dónde termina|en qué punto queda|dónde llega|posición resultante',
 'Movimiento rectilíneo uniforme sobre un eje orientado.',[campo('m','parte de @ m|posición inicial @ metros|comienza en @ m|está en @ m|origen @ m|sale de @ metros|desde @ m'),velocidad,tiempo])
tema('impulso','impulso|impulso mecánico|impulso total|variación de la cantidad de movimiento|impulso recibido','Fuerza constante sobre un solo eje.',[fuerza,tiempo])
tema('trabajo','trabajo|trabajo mecánico|trabajo realizado|trabajo de la fuerza|qué trabajo realiza','La fuerza indicada es la componente constante paralela al desplazamiento.',[fuerza,campo('m','desplaza @ m|recorre @ metros|desplazamiento @ m|a lo largo de @ m|una distancia de @ metros|avanza @ m')])
tema('potencial','energía potencial|energía potencial gravitatoria|energía gravitacional|potencial gravitatorio|energía de posición','Gravedad uniforme y altura respecto al nivel de referencia.',[masa,campo('m/s²','gravedad @ m/s²|g = @ m/s2|aceleración gravitatoria de @ metros por segundo cuadrado|gravedad de @ m/s^2'),campo('m','altura de @ metros|a @ m de altura|elevado @ m|a @ m del suelo')])
tema('carga','carga eléctrica|carga|cuántos culombios|qué carga circula|carga transferida|carga transportada','Intensidad constante en el intervalo.',[corriente,tiempo])
tema('tension','tensión|voltaje|diferencia de potencial|cuántos voltios|caída de tensión|voltaje aplicado','Resistencia óhmica constante.',[corriente,campo('Ω','resistencia @ Ω|resistencia de @ ohmios|resistor de @ ohm|@ ohmios de resistencia')])
tema('energia','energía|energía consumida|consumo de energía|energía aportada|cuántos julios|energía producida|energía eléctrica|energía suministrada','Potencia constante durante todo el intervalo.',[potencia,tiempo])
tema('energiainicial','energía final|energía acumulada|energía total|cuántos julios habrá|energía almacenada al final','Aporte constante sin pérdidas adicionales.',[campo('J','parte de @ J|ya tiene @ julios|inicialmente @ J|energía inicial de @ julios|acumula @ J'),potencia,tiempo])
tema('momento','momento lineal|cantidad de movimiento|momento|momento de la partícula|momentum','Movimiento clásico en un eje.',[masa,velocidad])
tema('atomos','cuántos átomos|total de átomos|número de átomos|átomos en total|átomos hay','Todas las moléculas tienen la misma composición.',[campo('moléculas','@ moléculas|hay @ moléculas|dispongo de @ moléculas|se cuentan @ moléculas'),campo('átomos','@ átomos por molécula|@ átomos cada una|cada molécula tiene @ átomos|con @ átomos por unidad')])
tema('muestra','masa de la muestra|masa total|cuántos gramos|masa en gramos|masa|qué masa tiene','Una sola sustancia con la masa molar indicada.',[campo('mol','@ mol|hay @ moles|cantidad de sustancia @ mol|una muestra de @ moles'),campo('g/mol','masa molar de @ g/mol|@ gramos por mol|@ g/mol de masa molar|masa molar @ g/mol')])
tema('particulas','nucleones|cuántos nucleones|número másico|masa nuclear en nucleones|total de nucleones','Se cuenta un único núcleo.',[protones,campo('n','@ neutrones|neutrones @|tiene @ neutrones|con @ neutrones')])
tema('ion','carga del ion|carga neta|carga iónica|carga eléctrica del ion|carga en unidades elementales|carga resultante|carga del átomo|carga','Se expresa la carga en unidades de carga elemental positiva.',[protones,campo('e','@ electrones|electrones @|con @ electrones|tiene @ electrones')])
tema('poblacion','población final|población|cuántos quedan|cuántos individuos quedan|cuántos hay al final|tamaño final de la población|censo final|población resultante','Las altas y bajas indicadas son los únicos cambios de la población.',[cuenta('al principio hay @|inicialmente @ individuos|hay @ individuos|parten de @ animales|hay @ aves|población inicial @|una colonia de @ aves|había @ animales|partimos de @|@ individuos iniciales|hay @ conejos|comienza con @'),cuenta('nacen @|nacieron @|@ nacimientos|nacimientos @|@ altas|se suman @|aumenta en @|se incorporan @'),cuenta('mueren @|murieron @|@ bajas|fallecen @|bajas @|@ muertes|se pierden @|desaparecen @|se van @')])
tema('balance','saldo migratorio|balance migratorio|saldo neto|balance|cambio neto|variación neta|saldo','Se cuentan llegadas y salidas de la misma población y periodo.',[cuenta('llegan @|llegaron @|@ llegadas|entran @ aves|inmigran @|@ entradas|@ inmigrantes|se incorporan @'),cuenta('salen @|salieron @|@ salidas|se marchan @|emigran @|se van @|@ emigrantes|parten @')])
tema('conteo','cuántos individuos|cuántos hay en total|cuántos hay en conjunto|cuántos animales hay en total|cuántos ejemplares hay en total|cuántos animales|total de individuos|conteo total|tamaño de la población','Grupos disjuntos del mismo tamaño y ejemplares sueltos adicionales.',[cuenta('@ grupos|hay @ grupos|@ manadas|@ bandadas|@ colonias'),cuenta('@ por grupo|@ individuos cada uno|cada grupo contiene @|de @ animales|@ aves por bandada|@ ejemplares por grupo'),cuenta('@ sueltos|@ individuos sueltos|@ aislados|@ aparte|@ más sin grupo|otros @ sueltos')])
tema('censo','cuántos distintos|censo sin duplicados|cuántos individuos distintos|total sin repetir|unión de los censos|cuántos en total sin duplicados','Solo hay dos censos y se conoce el solapamiento.',[cuenta('zona A @|@ en el primer sector|@ en el sector A|@ en una zona'),cuenta('zona B @|@ en el segundo sector|@ en el sector B|@ en otra zona'),cuenta('@ en ambos|@ comunes|@ repetidos|coinciden @|@ en las dos zonas|@ compartidos')],[0,1])
tema('rectangulo','área del rectángulo|superficie rectangular|área rectangular|área de un rectángulo|superficie del rectángulo|área del terreno rectangular|área|superficie|cuántos metros cuadrados','Rectángulo con lados perpendiculares en la misma unidad.',[base,altura],[0,1])
tema('perimetro','perímetro del rectángulo|perímetro rectangular|contorno del rectángulo|perímetro|cuánto mide el contorno|longitud del borde','Rectángulo con lados perpendiculares en la misma unidad.',[base,altura],[0,1])
tema('prisma','volumen del prisma|volumen de la caja|volumen del prisma rectangular|volumen de un ortoedro|volumen|volumen de la caja rectangular|cuántos metros cúbicos','Prisma rectangular con tres dimensiones perpendiculares en la misma unidad.',[base,altura,campo('lado','alto @ cm|@ m de alto|altura de @ m|profundidad @ cm|@ cm|alto @')],[0,1,2])
tema('indice','índice lineal|índice plano|posición lineal|desplazamiento lineal|índice en memoria','Filas contiguas, numeración desde cero.',[cuenta('fila @|en la fila @|número de fila @'),cuenta('ancho @|@ columnas|anchura @|@ columnas por fila'),cuenta('columna @|en la columna @|número de columna @')])
tema('bloques','cuántos bloques completos|bloques completos|cuántos grupos completos|cuántos paquetes completos|cuántos bloques se llenan|grupos enteros|bloques enteros','Bloques de igual capacidad, solo se cuentan los completos.',[longitud,capacidad])
tema('sobrante','cuántos sobran|sobrante|resto|cuántos elementos sobran|qué sobra|residuo|cuántas unidades quedan fuera','Los bloques tienen capacidad fija y se llenan por completo antes de abrir el siguiente.',[longitud,capacidad])
tema('anillo','posición circular|índice circular|posición final del anillo|posición en el anillo|índice final|dónde queda en el anillo','Anillo numerado desde cero, salto con signo en posiciones.',[cuenta('posición inicial @|índice actual @|parto de @|inicio @|posición @'),cuenta('salto @|avanzo @|desplazamiento @|muevo @ posiciones|@ pasos'),cuenta('longitud @|tamaño @|anillo de @ posiciones|@ casillas|@ posiciones en total')])
tema('libre','espacio libre|capacidad libre|cuántos quedan libres|cuántas plazas libres|sitios disponibles|cuántos caben todavía|espacio disponible|cuántos quedan','Capacidad fija, disponibilidad mínima de cero.',[cuenta('capacidad de @|caben @|tiene @ plazas|aforo @|capacidad @|@ plazas en total|hay @ sitios|admite @ elementos'),cuenta('@ usados|@ ocupados|se usan @|hay @ ocupadas|se ocuparon @|se utilizan @|@ plazas ocupadas|@ elementos usados|ocupa @')])
tema('espera','tiempo de espera|cuánto espera|cuánto debe esperar|espera total|cuántos milisegundos espera','Ambos instantes comparten reloj y la espera mínima es cero.',[ms('llegada @ ms|llega a los @ ms|entró en @ ms|llegó a @ ms|solicitud a @ ms'),ms('inicio @ ms|empieza a los @ ms|se inicia en @ ms|comienza en @ ms|atención a los @ ms|se atiende a @ ms')])
tema('tiempoparalelo','tiempo paralelo|tiempo total en paralelo|duración total|tiempo de ejecución|cuánto tarda en paralelo','Dos ramas simultáneas y una etapa común en serie.',[ms('rama A @ ms|@ ms en la primera rama|primer hilo @ ms|una tarea de @ ms'),ms('rama B @ ms|@ ms en la segunda rama|segundo hilo @ ms|otra tarea de @ ms'),ms('parte común @ ms|etapa final @ ms|@ ms extra|@ ms comunes|tramo serial de @ ms')],[0,1])
tema('almacen','tamaño del archivo|cuántos bytes|espacio total|tamaño total|almacenamiento total|cuánto ocupa','Registros de longitud fija y una sola cabecera.',[cuenta('@ registros|@ filas|hay @ registros|@ entradas|@ muestras|@ datos|@ elementos|@ archivos|@ paquetes|@ mensajes|@ objetos|@ páginas'),campo('bytes','@ bytes por registro|@ bytes cada uno|cada fila pesa @ bytes|@ bytes por fila'),campo('bytes','cabecera de @ bytes|@ bytes de cabecera|encabezado @ bytes|@ bytes adicionales')])
tema('variacion','variación de registros|cambio de registros|cambio neto|variación|cuánto cambió|aumento neto','Diferencia con signo entre dos instantes de la misma colección.',[cuenta('al final @ registros|ahora hay @|termina con @|fin @|@ registros finales|pasa a @'),cuenta('al inicio @ registros|antes había @|comienza con @|inicio @|@ registros iniciales|pasa de @')])
tema('pendientes','registros pendientes|cuántos faltan|cuántos quedan por procesar|cuántos registros quedan|cuántos pendientes|cuántos quedan|pendientes','Lote fijo, pendientes con mínimo de cero.',[cuenta('@ registros|@ en total|hay @ registros|hay @ en total|lote de @|total @|@ tareas en total'),cuenta('@ procesados|se procesaron @|ya procesé @|procesados @|@ completados|se han leído @|ya se procesaron @|@ registros procesados')])
// Vocabulario de contexto que por sí solo no identifica una incógnita.
export const contexto='rectangulo rectangular terreno prisma caja ortoedro ion atomo molecula registro registros elementos animales individuos electrica numero neta final inicial lineal comun completa principal ultimo misma general total'.split(' ')
export const exclusiones='triangulo triangular circulo circularmente esfera piramide trapecio rombo poligono cilindro cono radio hipotenusa diagonal circunferencia elipse cinetica angular acelerado acelerada deceleracion rozamiento inclinada inclinacion oblicua angulo descuentos porcentaje promedio media mediana'.split(' ')
// Ampliación de vocabulario por campos semánticos. Solo se anotan
// indicios en fragmentos, nunca parejas de problemas y respuestas.
const objetivos={
 recorrido:'cuánto se desplaza|longitud del trayecto|cuántos metros avanza|distancia cubierta|cuánto camino habrá hecho|qué distancia habrá viajado|desplazamiento',
 posicion:'dónde se encuentra|posición al cabo del tiempo|posición de llegada|punto final',
 impulso:'impulso impartido|variación del momento lineal|cambio de momento|impulso neto',
 trabajo:'trabajo efectuado|cuántos julios de trabajo|trabajo desarrollado',
 potencial:'energía de altura|energía potencial gravitacional|cuántos julios de energía potencial',
 tension:'diferencia de voltaje|voltaje entre extremos|diferencia de potencial eléctrico',
 carga:'cuántos coulombs|cantidad de carga|carga total que pasa',
 energia:'energía entregada|energía térmica|energía gastada|julios consumidos|energía transferida|consumo eléctrico|cuántos joules|energía disipada|energía total consumida',
 energiainicial:'cuánta energía habrá acumulado|energía al final|energía disponible al terminar',
 momento:'momento de traslación|cantidad de movimiento lineal|momento del objeto',
 muestra:'masa del compuesto|peso en gramos|cuánto pesa la muestra',
 atomos:'cuántos átomos contiene|recuento de átomos|cantidad de átomos',
 particulas:'cuántos nucleones hay|número de masa|suma de nucleones',
 ion:'carga elemental neta|carga total del ión',
 poblacion:'cuántos habitan|cuántos quedan ahora|cuántos quedan vivos|cuántos quedaron|cuántos habrá después|cuántos hay ahora|cuántos sobreviven|cuántos permanecen|cuántos quedan al terminar|cuántos seres hay al final|tamaño de la colonia|total al finalizar|cuántos viven allí|cuántos hay en total|cuántos habrá en total|cuántos residen',
 balance:'flujo neto|saldo de movimientos|aumento neto|migración neta|balance de entradas',
 conteo:'número de individuos|recuento de animales|total de ejemplares|suma de individuos|cuántos ejemplares',
 censo:'cuántos únicos|total de individuos diferentes|cuántos sin contar dos veces',
 rectangulo:'extensión de la superficie|cuántos centímetros cuadrados|metros cuadrados de superficie|área cubierta|superficie ocupada',
 perimetro:'borde exterior|cuánta valla|longitud de la cerca|longitud total del contorno|cuánto se necesita para rodearlo|cuánto mide alrededor|longitud del cerco',
 prisma:'espacio interior|capacidad en metros cúbicos|volumen interior|centímetros cúbicos',
 sobrante:'qué cantidad queda sin repartir|cuántos quedan sueltos|cuántas sobran|restantes tras repartir|sobrantes|cuánto queda de resto|cuántos no caben|remanente|cuántos quedan sin agrupar',
 bloques:'número de lotes completos|cuántos equipos completos|cuántos bloques llenos|cuántos conjuntos enteros',
 almacen:'memoria necesaria|tamaño en bytes|espacio ocupado|cuántos bytes ocupa|cuánto ocupa en memoria|tamaño del fichero',
 libre:'cuántos huecos quedan|espacio restante|cuántos quedan disponibles|cuántos quedan vacíos|cuántas vacantes',
 indice:'índice del elemento|índice absoluto|offset lineal',
 pendientes:'cuántos quedan sin procesar|cuántos faltan por procesar|cuántos sin atender',
 espera:'espera|cuánto esperó|tiempo en cola',
 tiempoparalelo:'duración del proceso|tiempo total|tiempo de finalización'
}
for(const [k,v] of Object.entries(objetivos))temas[k].objetivos.push(...v.split('|'))
function ampliar(id,i,lexico){temas[id].campos[i].ejemplos.push(...lexico.split('|'))}
ampliar('poblacion',0,'tenía @|contaba con @|inicia con @|arranca con @|empieza con @|@ al inicio|al comienzo @|existen @|se censaron @|eran @|albergaba @|había @|partió con @|se contaban @')
ampliar('poblacion',1,'ingresaron @|se añadieron @|nacieron @|@ nacidos|@ crías|@ nuevas altas|@ incorporaciones|se agregan @|@ llegadas|recibe @|llegan @|llegaron @|entran @|se unieron @|vinieron @|aumentó en @|@ nuevos|emigraron hacia aquí @')
ampliar('poblacion',2,'salieron @|se marcharon @|abandonaron @|se fueron @|perdió @|pierde @|@ defunciones|@ fallecimientos|@ emigraciones|bajó en @|partieron @|se retiraron @|@ salidas|desaparecieron @|fallecieron @|@ muertos|murieron @')
ampliar('balance',0,'entraron @|inmigraron @|recibió @|@ ingresos|vinieron @')
ampliar('balance',1,'se fueron @|emigraron @|partieron @|se marcharon @|se retiraron @|abandonaron @')
ampliar('sobrante',0,'contiene @|distribuir @|@ piezas en total|@ piezas para distribuir|se distribuyen @|repartir @|se reparten @|reparte @|repartimos @|hay @ objetos|@ fichas|separar @|dividir @|agrupar @|formar grupos con @|dispone de @|se agrupan @|tiene @|@ unidades')
ampliar('sobrante',1,'grupos de @|lotes de @|equipos de @|grupos de @|entre @|en grupos de @|lotes de @|equipos de @|cada @|@ cada uno|@ en cada paquete|cajas de @|@ por caja')
ampliar('almacen',1,'@ bytes por elemento|@ bytes por muestra|@ bytes cada una|@ bytes por unidad|@ bytes de longitud|@ bytes por dato|@ bytes por entrada')
ampliar('almacen',2,'cabecera @ bytes|@ bytes de encabezado|se añaden @ bytes|@ bytes extra')
ampliar('pendientes',1,'@ atendidas|@ terminadas|@ ya leídos|@ completadas|se procesan @|procesaron @|se atendieron @|@ procesadas')
ampliar('libre',0,'@ de capacidad|@ asientos|admite @|pueden entrar @|dispone de @|límite @')
ampliar('libre',1,'utilizados @|@ utilizadas|@ reservados|@ ocupadas|@ ocupados|se ocuparon @|@ consumidos')
export {temas}
