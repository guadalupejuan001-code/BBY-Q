// Lecturas independientes, redactadas en español. Las fuentes son referencias
// de consulta. El motor no descarga ni ejecuta contenido externo.
const libro=(vol,cap)=>'https://openstax.org/books/f%C3%ADsica-universitaria-volumen-'+vol+'/pages/'+cap+'-resumen'
const constantes='https://physics.nist.gov/cuu/pdf/wallet_2022.pdf#page=1'
const estandar='https://physics.nist.gov/cgi-bin/cuu/Value?gn='
const newton=libro(1,5), energia=libro(1,7), balance=libro(1,8)
const relatividad=libro(3,5), cuantica=libro(3,7)
const general='https://www.einstein-online.info/en/spotlight/geometry_force/'
const cern='https://home.cern/science/physics/'
const cuaderno=[]
// Cada enlace se valida al construir el catálogo. Los alias no son respuestas.
function ficha(k,nombre,alias,explicacion,ejemplo,limite,vinculos,fuente){
 cuaderno.push({id:'fis-'+k,area:'fisica',nombre,alias:alias.split('|'),explicacion,ejemplo,limite,conexiones:vinculos.split(' '),fuente})
}

// Medición, movimiento y fuerzas
ficha('medir','análisis dimensional','comprobar unidades|consistencia dimensional|dimensiones físicas|análisis de unidades',
 'Cada magnitud lleva una dimensión física. En una igualdad, ambos lados deben tener las mismas dimensiones y solo se suman cantidades compatibles.',
 'Si multiplicas 3 m/s por 4 s, los segundos se cancelan y quedan 12 m.',
 'Una fórmula con dimensiones correctas aún puede tener el signo o el factor numérico equivocado.','rapidez aceleracion fuerza',libro(1,1))
ficha('vector','vector físico','magnitud vectorial|vectores físicos|magnitudes escalares y vectoriales',
 'Un vector representa magnitud, dirección y sentido. Sus componentes dependen de los ejes elegidos.',
 'Caminar 3 m al este y 4 m al norte da un desplazamiento de 5 m hacia el noreste y una distancia recorrida de 7 m.',
 'Dos vectores de igual magnitud pueden cancelarse si tienen sentidos opuestos.','rapidez velocidad fuerza',libro(1,2))
ficha('rapidez','rapidez media','rapidez promedio|velocidad escalar media|distancia y tiempo|rapidez',
 'La rapidez media indica cuánta distancia recorres por unidad de tiempo. Divide la longitud total del camino entre todo el tiempo transcurrido.',
 'Si recorres 90 km en 2 horas, con las paradas incluidas, tu rapidez media es 45 km/h.',
 'La rapidez media no indica la dirección del movimiento ni cuánto marcaba el velocímetro en cada instante.','velocidad medir',libro(1,3))
ficha('velocidad','velocidad media','velocidad promedio|velocidad y desplazamiento|velocidad vectorial|velocidad',
 'La velocidad media es el desplazamiento dividido por el tiempo. El desplazamiento va desde la posición inicial hasta la final.',
 'Al terminar una vuelta en una pista quedas en el punto de partida. Tu velocidad media es cero aunque hayas corrido todo el trayecto.',
 'Si solo conoces la longitud de un camino con curvas, no puedes reconstruir el desplazamiento.','rapidez vector aceleracion',libro(1,3))
ficha('aceleracion','aceleración','aceleración media|cambio de velocidad|movimiento uniformemente acelerado|MRUA',
 'La aceleración media mide el cambio del vector velocidad por unidad de tiempo. Si es constante en una recta, v = v₀ + at.',
 'Un tren que pasa de 2 a 14 m/s en 4 s tiene una aceleración media de 3 m/s².',
 'Un móvil también acelera cuando gira a rapidez constante. Hay que tener en cuenta la dirección.','velocidad centripeta fuerza',libro(1,3))
ficha('caida','caída libre','caer libremente|objeto en caída|caída desde el reposo',
 'En caída libre solo actúa la gravedad. Cerca de la superficie terrestre, un objeto que parte del reposo desciende aproximadamente g t²/2.',
 'En el vacío, desde la misma altura y con igual velocidad inicial, una pluma y una piedra llegan juntas.',
 'La resistencia del aire o la variación importante de la gravedad con la altura exigen otro modelo.','peso gravedad aceleracion',libro(1,3))
ficha('referencia','sistema de referencia inercial','marco inercial|marco de referencia|sistema inercial',
 'Desde un marco inercial, una partícula libre permanece quieta o se mueve en línea recta a velocidad constante. Sus coordenadas dependen del observador.',
 'Dentro de un tren rectilíneo y uniforme puedes lanzar una pelota hacia arriba y volver a atraparla. Desde el andén describe una curva.',
 'Al acelerar o girar el tren hay que tener en cuenta la aceleración de ese marco.','inercia especial',libro(1,4))
ficha('inercia','primera ley de Newton','inercia|ley de inercia|primera ley del movimiento',
 'En un marco inercial, una fuerza neta nula mantiene la velocidad constante, incluido el reposo.',
 'Una ficha sobre una mesa de aire sigue deslizándose después de perder contacto con la mano.',
 'Que varias fuerzas se cancelen no implica que desaparezcan las fuerzas individuales.','fuerza referencia rozamiento',newton)
ficha('fuerza','segunda ley de Newton','fuerza neta|ley fundamental de la dinámica|fuerza resultante|F=ma|segunda ley del movimiento|fuerza',
 'Para un cuerpo de masa constante en mecánica clásica, la suma vectorial de fuerzas externas cumple ΣF = ma. La aceleración apunta en la dirección de esa suma.',
 'Si empujas un carrito de 2 kg con 10 N y el rozamiento opone 4 N, la fuerza neta es 6 N y la aceleración es 3 m/s².',
 'La forma ma presupone masa constante y un marco inercial. A velocidades relativistas se trabaja con la variación del momento.','aceleracion inercia momento masa',newton)
ficha('accion','tercera ley de Newton','acción y reacción|pares de fuerzas|tercera ley del movimiento',
 'En la mecánica de Newton, cuando A ejerce una fuerza sobre B, B ejerce sobre A otra de igual tamaño y sentido contrario.',
 'Al caminar empujas el suelo hacia atrás y el suelo te empuja hacia delante.',
 'Las dos fuerzas actúan sobre cuerpos distintos. Al estudiar solo uno de ellos no deben cancelarse entre sí.','fuerza momento',newton)
ficha('masa','masa física','masa inercial|masa de un cuerpo|masa y peso|masa',
 'La masa inercial determina cuánto cambia la velocidad al aplicar una fuerza neta dada. La unidad SI es el kilogramo.',
 'Con la misma fuerza neta, un carrito con el doble de masa adquiere la mitad de aceleración.',
 'El peso depende del campo gravitatorio. La masa en reposo del carrito permanece igual al llevarlo a la Luna.','peso fuerza reposo',newton)
ficha('peso','peso gravitatorio','peso de un cuerpo|peso en la Tierra|fuerza peso|peso',
 'El peso es la fuerza gravitatoria sobre un objeto. En un campo casi uniforme su magnitud es P = mg, medida en newtons.',
 'Cerca de la superficie terrestre, una masa de 2 kg pesa unos 19,6 N.',
 'Una báscula mide la fuerza de apoyo. En caída libre puede marcar cero aunque siga actuando la gravedad.','masa caida equivalencia',newton)
ficha('rozamiento','fricción','rozamiento|fuerza de fricción|fricción estática|fricción cinética',
 'La fricción se opone al deslizamiento relativo entre superficies o a su inicio. En un modelo simple, la fricción cinética tiene magnitud μₖN.',
 'El suelo puede mantener una caja quieta aunque la empujes suavemente. Al superar el máximo estático empieza a deslizarse.',
 'Antes del deslizamiento la fricción estática se ajusta hasta un máximo. Su valor puede ser menor que ese máximo.','fuerza trabajo',libro(1,6))
ficha('centripeta','fuerza centrípeta','aceleración centrípeta|movimiento circular uniforme|fuerza hacia el centro',
 'Para que un cuerpo siga una circunferencia de radio r con rapidez v, la componente de fuerza neta dirigida hacia el centro debe valer mv²/r.',
 'En una curva plana, el rozamiento lateral entre neumáticos y suelo puede proporcionar esa fuerza.',
 'La palabra centrípeta describe el efecto radial de las fuerzas existentes. Añadirla como otra fuerza duplicaría la cuenta.','aceleracion gravedad',libro(1,6))
ficha('gravedad','gravitación universal','ley de gravitación de Newton|gravedad de Newton|atracción gravitatoria|gravedad|ley del inverso del cuadrado',
 'Para dos masas puntuales separadas por r, la atracción newtoniana tiene magnitud Gm₁m₂/r². También vale fuera de dos distribuciones esféricas sin solapamiento.',
 'Si duplicas la separación entre los centros manteniendo las masas, la fuerza queda en la cuarta parte.',
 'En gravedad intensa o cuando importa la precisión relativista se necesita una descripción del espacio-tiempo.','peso general centripeta',libro(1,13))
ficha('orbita','velocidad orbital','rapidez orbital|velocidad en una órbita circular',
 'La gravedad puede curvar una trayectoria sin cambiar la rapidez. En una órbita circular alrededor de una masa central dominante M, v = √(GM/r).',
 'La Luna sigue en caída alrededor de la Tierra mientras avanza lateralmente.',
 'El radio orbital se mide desde el centro. Una órbita elíptica requiere tener en cuenta el cambio de rapidez.','gravedad centripeta angular',libro(1,13))

// Trabajo, energía e invariantes
ficha('trabajo','trabajo mecánico','trabajo de una fuerza|trabajo en física|trabajo y energía',
 'Una fuerza constante realiza trabajo W = Fd cos θ, donde θ es el ángulo con el desplazamiento. El trabajo neto equivale al cambio de energía cinética.',
 'Una fuerza de 6 N paralela a un desplazamiento de 2 m realiza 12 J. Si es perpendicular, realiza cero.',
 'Si la fuerza cambia durante el recorrido hay que integrar su componente a lo largo de la trayectoria.','cinetica potencia vector',energia)
ficha('cinetica','energía cinética','energía de movimiento|energía del movimiento|energía cinética traslacional|energía cinética clásica',
 'En mecánica clásica la energía de traslación de una masa m que se mueve con rapidez v es K = mv²/2.',
 'Una pelota de 0,5 kg que viaja a 4 m/s tiene 4 J de energía cinética. Duplicar su rapidez cuadruplica esa energía.',
 'El resultado depende del observador. Cerca de la velocidad de la luz se usa K = (γ − 1)mc².','trabajo potencial reposo',energia)
ficha('potencial','energía potencial gravitatoria','energía potencial|energía de posición|energía gravitatoria|energía potencial gravitacional',
 'Cuando g cambia muy poco, elevar una masa m una altura h aumenta la energía del sistema masa y Tierra en ΔU = mgh.',
 'Elevar 1 kg en 2 m cerca de la superficie terrestre aumenta la energía potencial en unos 19,6 J.',
 'Hay que especificar el nivel de referencia. A grandes distancias se usa el potencial newtoniano −GMm/r en vez de mgh.','gravedad cinetica conservar',balance)
ficha('conservar','conservación de la energía','principio de conservación de energía|energía mecánica|transformación de energía|energía',
 'En un sistema aislado la energía total permanece constante. Puede cambiar de forma y distribuirse entre distintas partes.',
 'Al frenar una bicicleta, parte de la energía de movimiento pasa a los frenos y al aire como energía térmica.',
 'Para conservar por separado la energía mecánica hay que descartar pérdidas y aportes externos de ese tipo.','cinetica potencial primera noether',balance)
ficha('potencia','potencia mecánica','potencia media|trabajo por segundo|potencia en física|potencia',
 'La potencia media mide la energía transferida o el trabajo realizado por unidad de tiempo. Un vatio equivale a un julio por segundo.',
 'Dos motores elevan la misma carga a la misma altura. El que tarda la mitad entrega el doble de potencia media útil.',
 'La potencia absorbida y la útil difieren si hay pérdidas. Para la potencia instantánea importa la tasa en ese momento.','trabajo rendimiento electrica',energia)
ficha('momento','momento lineal','cantidad de movimiento|momentum lineal|conservación del momento|momento de una partícula',
 'En mecánica clásica el momento lineal es el vector p = mv. El momento total del sistema se conserva si el impulso externo neto es nulo.',
 'Dos patinadores inicialmente quietos se empujan. Sus momentos resultan opuestos aunque sus velocidades tengan distinta magnitud.',
 'En una colisión inelástica puede conservarse el momento aunque la energía cinética disminuya.','impulso accion cinetica noether',libro(1,9))
ficha('impulso','impulso mecánico','impulso de una fuerza|teorema del impulso|impulso lineal',
 'El impulso neto es el cambio de momento. Para una fuerza constante, J = F Δt y la unidad N·s equivale a kg·m/s.',
 'Al atrapar una pelota, mover la mano hacia atrás prolonga el tiempo de frenado y reduce la fuerza media necesaria.',
 'Con una fuerza variable importa el área bajo la curva de fuerza frente al tiempo.','momento fuerza',libro(1,9))
ficha('torque','momento de fuerza','torque|par de fuerza|momento de torsión',
 'El efecto de giro de una fuerza depende de su brazo perpendicular respecto al eje. La magnitud del torque es rF sen θ.',
 'Una puerta gira más fácilmente si la empujas perpendicularmente lejos de la bisagra.',
 'Aunque el torque se expresa en N·m, representa una tendencia a girar y no una energía.','angular fuerza',libro(1,10))
ficha('angular','momento angular','conservación del momento angular|cantidad de movimiento angular',
 'El momento angular de una partícula respecto a un origen es L = r × p. El torque externo neto indica cómo cambia el momento angular del sistema.',
 'Una patinadora que recoge los brazos reduce su momento de inercia y gira más rápido si el torque externo es despreciable.',
 'Recoger los brazos requiere trabajo. La conservación del momento angular permite cambios de energía cinética.','torque momento noether',libro(1,11))
ficha('noether','teorema de Noether','simetrías y leyes de conservación|simetría continua|invariancia temporal|Emmy Noether',
 'Bajo las hipótesis del teorema, una simetría continua de la acción de un sistema tiene asociada una ley de conservación.',
 'En mecánica, la invariancia ante traslaciones del origen temporal se vincula con la energía. Las traslaciones espaciales se vinculan con el momento lineal.',
 'Hace falta especificar la acción, el sistema y sus condiciones de contorno. Una semejanza visual no basta para inferir una magnitud conservada.','momento angular conservar','https://ocw.mit.edu/courses/8-701-introduction-to-nuclear-and-particle-physics-fall-2020/823d3cd9644d82d8d4993de68c8360cb_MIT8_701f20_lec2.1.pdf#page=2')


// Medios materiales, calor y procesos térmicos
ficha('densidad','densidad de masa','densidad|masa volumétrica|masa por unidad de volumen|densidad media',
 'La densidad media de un cuerpo es su masa dividida por su volumen. En el SI se expresa en kg/m³.',
 'Una muestra de 120 g que ocupa 40 cm³ tiene densidad de 3 g/cm³, equivalente a 3000 kg/m³.',
 'El resultado se refiere al volumen y las condiciones indicadas. Una densidad media puede ocultar regiones de distintas densidades.','presion empuje medir',libro(1,14))
ficha('presion','presión','presión mecánica|presión de un fluido|presión en física|pascales',
 'La presión media corresponde a la fuerza perpendicular por unidad de superficie. Un pascal es un newton por metro cuadrado.',
 'Si una misma carga se distribuye uniformemente sobre el doble de área, la presión media se reduce a la mitad.',
 'La fuerza paralela a una superficie produce esfuerzo cortante. La presión local también puede variar de un punto a otro.','fuerza densidad gas',libro(1,14))
ficha('empuje','principio de Arquímedes','empuje hidrostático|flotación|por qué flotan los barcos',
 'El empuje sobre un cuerpo sumergido equivale al peso del fluido desplazado. Nace de la variación de presión con la profundidad.',
 'Un barco hueco puede desplazar suficiente agua para equilibrar su peso aunque su casco sea de acero.',
 'Para la flotación en reposo se equilibran todas las fuerzas verticales y los torques. El volumen desplazado es la parte sumergida.','presion densidad peso',libro(1,14))
ficha('temperatura','temperatura','temperatura absoluta|cero absoluto|kelvin|escala Celsius|equilibrio térmico',
 'La temperatura permite predecir el sentido espontáneo del intercambio de calor. En equilibrio térmico dos sistemas tienen la misma temperatura.',
 'A 25 °C la temperatura es 298,15 K. Un cambio de 2 °C tiene la misma magnitud que uno de 2 K.',
 'Dos cuerpos a la misma temperatura pueden tener distinta energía interna. En cocientes termodinámicos se necesitan temperaturas absolutas.','calor gas entropia',libro(2,1))
ficha('calor','calor','calor y temperatura|transferencia térmica|calor específico|calor sensible',
 'Calor es energía transferida por una diferencia de temperatura. Con calor específico aproximadamente constante y sin cambio de fase se usa Q = mc ΔT.',
 'Calentar el doble de agua en la misma cantidad de grados requiere aproximadamente el doble de energía.',
 'Durante un cambio de fase puede haber transferencia de calor sin cambio de temperatura.','temperatura primera',libro(2,1))
ficha('gas','ley de los gases ideales','gas ideal|ecuación de estado del gas ideal|ley de Boyle|PV=nRT',
 'En el modelo de gas ideal, PV = nRT enlaza presión absoluta, volumen, cantidad de sustancia y temperatura en kelvin.',
 'Si un gas ideal cerrado mantiene constante su temperatura y ocupa la mitad del volumen, su presión se duplica.',
 'El modelo pierde precisión cuando las interacciones y el volumen de las moléculas importan, por ejemplo cerca de la condensación.','presion temperatura primera',libro(2,2))
ficha('primera','primera ley de la termodinámica','termodinámica|primer principio de la termodinámica|energía interna|balance térmico',
 'En un sistema cerrado, si Q es el calor recibido y W el trabajo que realiza el sistema, el cambio de energía interna es ΔU = Q − W cuando no cambia la energía mecánica global.',
 'Si un gas recibe 100 J de calor y mueve un pistón haciendo 30 J de trabajo, su energía interna aumenta 70 J.',
 'Si se define positivo el trabajo realizado sobre el sistema, se suma en lugar de restarse. Para un sistema abierto hay que contar la energía transportada por la materia.','calor trabajo conservar segunda',libro(2,3))
ficha('segunda','segunda ley de la termodinámica','segundo principio de la termodinámica|irreversibilidad|flecha del tiempo',
 'La entropía de un sistema aislado no disminuye en la descripción termodinámica macroscópica. Los procesos irreversibles producen entropía.',
 'Un café caliente se enfría en una habitación templada. La energía total se conserva mientras aumenta la entropía conjunta.',
 'Un subsistema puede reducir su entropía exportándola al entorno. Un refrigerador necesita energía para mantener su interior frío.','primera entropia rendimiento',libro(2,4))
ficha('entropia','entropía termodinámica','entropía|microestados|entropía estadística|fórmula de Boltzmann',
 'La entropía es una propiedad de estado. Para Ω microestados igualmente probables, S = k_B ln Ω. Más configuraciones compatibles con el estado observado implican mayor entropía.',
 'Al dejar expandirse un gas ideal aislado hacia el vacío, aumenta el volumen accesible y crece el número de configuraciones posibles.',
 'La fórmula de conteo presupone equiprobabilidad. Para calcular un cambio mediante calor se integra δQ reversible/T a lo largo de un camino reversible.','segunda gas temperatura',libro(2,4))
ficha('rendimiento','rendimiento de Carnot','ciclo de Carnot|máquina térmica|eficiencia térmica|motor térmico',
 'Entre dos depósitos a temperaturas absolutas T caliente y T fría, la eficiencia máxima de un motor térmico cíclico es 1 − T fría/T caliente.',
 'Con depósitos a 600 K y 300 K, el límite ideal es 50 %. De 100 J absorbidos pueden obtenerse como máximo 50 J de trabajo neto.',
 'El límite corresponde a un ciclo reversible. Una máquina con irreversibilidades tiene una eficiencia menor.','segunda temperatura potencia',libro(2,4))

// Oscilaciones y ondas
ficha('resorte','ley de Hooke','resorte|muelle elástico|constante elástica|fuerza restauradora',
 'En el régimen elástico lineal, el resorte ejerce una fuerza F = −kx respecto al equilibrio. La energía potencial almacenada vale kx²/2.',
 'Un muelle de 200 N/m estirado 0,03 m ejerce una fuerza de 6 N hacia el equilibrio.',
 'La constante k puede perder validez con deformaciones grandes o permanentes.','oscilador potencial',libro(1,15))
ficha('oscilador','movimiento armónico simple','oscilador armónico|oscilación armónica|oscilaciones|masa y resorte',
 'Cuando la aceleración es proporcional al desplazamiento y apunta al equilibrio, la posición oscila de forma sinusoidal. Para una masa y un resorte ideales, T = 2π√(m/k).',
 'Al cuadruplicar la masa de un oscilador de resorte, el periodo se duplica si se mantiene la constante elástica.',
 'El rozamiento, una fuerza externa periódica o una respuesta no lineal cambian el modelo.','resorte frecuencia resonancia pendulo',libro(1,15))
ficha('pendulo','péndulo simple','periodo de un péndulo|péndulo ideal|péndulo',
 'Para oscilaciones pequeñas, el periodo de un péndulo simple de longitud L es aproximadamente T = 2π√(L/g).',
 'Un péndulo de un metro cerca de la superficie terrestre tarda unos dos segundos en completar un ciclo.',
 'El modelo supone una masa puntual, un hilo ligero e inextensible y amplitud angular pequeña.','oscilador frecuencia gravedad',libro(1,15))
ficha('frecuencia','frecuencia','frecuencia y periodo|periodo de una onda|hercios|período de oscilación',
 'La frecuencia f indica cuántos ciclos ocurren por segundo. El periodo T es el tiempo de un ciclo, de modo que f = 1/T.',
 'Un tono de 500 Hz completa 500 ciclos por segundo. Cada ciclo dura 2 milisegundos.',
 'La frecuencia angular se mide en radianes por segundo y cumple ω = 2πf.','onda oscilador',libro(1,16))
ficha('onda','longitud de onda','ondas|onda|velocidad de propagación|rapidez de una onda|ondas mecánicas|longitud de una onda',
 'La longitud de onda λ es la separación entre puntos sucesivos con igual fase. Para una onda periódica viajera, la rapidez de fase cumple v = λf.',
 'Una onda de 2 Hz cuyas crestas distan 3 m se propaga a 6 m/s.',
 'En un medio dispersivo, distintas frecuencias viajan a distintas velocidades de fase. La velocidad de un paquete puede ser distinta.','frecuencia interferencia luz',libro(1,16))
ficha('interferencia','interferencia de ondas','interferencia constructiva|interferencia destructiva|principio de superposición de ondas',
 'En un medio lineal, las perturbaciones se suman. Si dos ondas iguales coinciden en fase se refuerzan. Si difieren media vuelta, pueden cancelarse en un punto.',
 'Dos altavoces con el mismo tono producen zonas de distinto volumen según la diferencia de recorrido hasta el oído.',
 'Un patrón estable requiere una relación de fase estable. La cancelación local redistribuye la energía del patrón.','onda difraccion superposicion',libro(1,16))
ficha('resonancia','resonancia','frecuencia de resonancia|oscilación forzada|frecuencia natural',
 'Una fuerza periódica puede producir una respuesta grande si actúa cerca de una frecuencia propia del sistema y aporta energía de forma sostenida.',
 'Para ganar altura en un columpio, conviene empujarlo en una fase adecuada de cada ciclo.',
 'La amortiguación limita la amplitud y afecta a qué frecuencia se observa el máximo.','frecuencia oscilador',libro(1,15))
ficha('doppler','efecto Doppler','cambio de frecuencia por movimiento|Doppler acústico|efecto de una sirena en movimiento',
 'El movimiento relativo cambia la frecuencia recibida. En un medio en reposo, una fuente sonora que se acerca comprime la separación de los frentes de onda que llegan al observador.',
 'El tono de una sirena se oye más agudo al acercarse y más grave al alejarse.',
 'Para el sonido importan las velocidades respecto al medio. Para la luz se emplea el efecto Doppler relativista.','frecuencia onda especial',libro(1,17))

// Campos y circuitos
ficha('carga','carga eléctrica','coulomb|culombio|cargas positivas y negativas|conservación de la carga',
 'La carga determina cómo participa una partícula en la interacción electromagnética. La carga total se conserva en un sistema aislado.',
 'Al frotar dos materiales, algunos electrones pueden pasar de uno a otro y dejar cargas netas opuestas.',
 'Un objeto neutro puede contener muchas cargas positivas y negativas que se compensan.','coulomb corriente campo',libro(2,5))
ficha('coulomb','ley de Coulomb','fuerza electrostática|fuerza entre cargas',
 'Dos cargas puntuales en reposo y en el vacío ejercen fuerzas de magnitud k|q₁q₂|/r². Signos iguales implican repulsión y signos opuestos, atracción.',
 'Si se triplica la separación con las mismas cargas, la fuerza pasa a ser la novena parte.',
 'Para cargas distribuidas se suman contribuciones vectoriales. Un material puede modificar el campo.','carga campo gauss',libro(2,5))
ficha('campo','campo eléctrico','campo de fuerzas eléctricas|campo electrostático|intensidad de campo eléctrico',
 'El campo eléctrico E asigna a cada punto la fuerza eléctrica por unidad de carga de prueba. La fuerza sobre q es F = qE.',
 'Una carga negativa acelera en sentido opuesto al campo si la fuerza eléctrica es la única que actúa.',
 'La carga de prueba debe perturbar lo menos posible la distribución original. La fuerza magnética se calcula por separado.','carga coulomb potencialelectrico magnetico',libro(2,5))
ficha('gauss','ley de Gauss','flujo eléctrico|superficie gaussiana',
 'El flujo neto del campo eléctrico a través de una superficie cerrada es la carga encerrada dividida por la permitividad del vacío.',
 'Si una esfera encierra una carga puntual, su flujo neto se mantiene al aumentar el radio mientras no entren otras cargas.',
 'Un flujo total nulo admite campos locales intensos. Para deducir el campo con una fórmula simple suele hacer falta simetría.','campo coulomb',libro(2,6))
ficha('potencialelectrico','potencial eléctrico','voltaje|diferencia de potencial|tensión eléctrica|voltio',
 'La diferencia de potencial electrostático indica el cambio de energía potencial eléctrica por unidad de carga. Un voltio equivale a un julio por culombio.',
 'Una carga positiva de 2 C que atraviesa una subida de 3 V gana 6 J de energía potencial.',
 'El cero de potencial se elige por conveniencia. La diferencia de potencial es la que importa al calcular cambios de energía.','campo ohm capacitor',libro(2,7))
ficha('capacitor','capacitancia','condensador eléctrico|capacitor|capacidad eléctrica',
 'La capacitancia mide la carga separada por unidad de diferencia de potencial. Un condensador lineal almacena energía U = CV²/2 en el campo.',
 'Si se duplica el voltaje de un condensador de capacitancia fija, se cuadruplica su energía almacenada.',
 'La relación lineal puede fallar si cambian las propiedades del material entre las placas.','potencialelectrico campo',libro(2,8))
ficha('corriente','corriente eléctrica','intensidad de corriente|amperaje|amperio',
 'La corriente media I = ΔQ/Δt indica cuánta carga neta atraviesa una sección por unidad de tiempo. Un amperio equivale a un culombio por segundo.',
 'Si por una sección pasan 6 C en 3 s, la corriente media es 2 A.',
 'El sentido convencional de la corriente es el de cargas positivas. En un metal la deriva de los electrones tiene sentido contrario.','carga ohm magnetico',libro(2,9))
ficha('ohm','ley de Ohm','resistencia eléctrica|relación voltaje y corriente|V=IR',
 'En un elemento óhmico mantenido en condiciones constantes, el voltaje entre sus extremos es proporcional a la corriente. Se escribe V = IR.',
 'Una resistencia ideal de 4 Ω conectada a 12 V conduce 3 A.',
 'Un diodo o un elemento que cambia mucho de temperatura puede no tener una resistencia constante.','potencialelectrico corriente electrica',libro(2,9))
ficha('electrica','potencia eléctrica','consumo eléctrico|efecto Joule|potencia de un circuito',
 'En corriente continua, un elemento que absorbe corriente por su terminal positivo recibe potencia P = VI. Para una resistencia óhmica también vale I²R.',
 'Si un dispositivo recibe 5 V y absorbe 2 A, utiliza 10 W, es decir, 10 J cada segundo.',
 'En corriente alterna, el producto de valores eficaces no siempre da la potencia media real. Importan la forma de onda y la fase.','potencia corriente ohm',libro(2,9))
ficha('magnetico','campo magnético','magnetismo|fuerza de Lorentz|fuerza magnética',
 'Una carga en movimiento en un campo magnético experimenta la fuerza q(v × B), perpendicular a su velocidad y al campo.',
 'La trayectoria de una carga que entra perpendicularmente en un campo magnético uniforme se curva sin cambiar su rapidez si esa es la única fuerza.',
 'La parte magnética de la fuerza de Lorentz es cero cuando la velocidad y el campo son paralelos.','campo corriente induccion',libro(2,11))
ficha('induccion','ley de Faraday','inducción electromagnética|ley de Lenz|fuerza electromotriz inducida',
 'Una variación del flujo magnético enlazado por un circuito induce una fuerza electromotriz. El signo de Lenz expresa la oposición al cambio de flujo.',
 'Al mover un imán hacia una espira cerrada puede aparecer corriente. Invertir el movimiento puede invertirla.',
 'Un flujo constante a través de una espira fija no origina por sí solo una fuerza electromotriz inducida.','magnetico maxwell',libro(2,13))
ficha('maxwell','ecuaciones de Maxwell','electromagnetismo|ondas electromagnéticas|teoría electromagnética|campo electromagnético',
 'Las cuatro ecuaciones relacionan los campos eléctrico y magnético con las cargas, las corrientes y sus variaciones. En el vacío permiten ondas que viajan a la velocidad de la luz.',
 'La luz visible y las señales de radio son ondas del mismo tipo físico con frecuencias diferentes.',
 'Las ecuaciones clásicas describen la propagación de los campos. Para explicar ciertos intercambios discretos de energía se necesitan fotones.','campo magnetico induccion luz foton',libro(2,16))
ficha('luz','velocidad de la luz','luz en el vacío|constante c|rapidez de la luz|velocidad de la luz en el vacío',
 'En el vacío, la luz se propaga a c = 299 792 458 m/s. Este valor es exacto en el Sistema Internacional.',
 'Durante un microsegundo, la luz en el vacío recorre unos 300 metros.',
 'En un material, la velocidad de fase depende del índice de refracción. Para calcular tiempos de llegada de pulsos puede hacer falta la velocidad de grupo.','especial maxwell refraccion',constantes)
ficha('refraccion','refracción','ley de Snell|índice de refracción|refracción de la luz',
 'Al cruzar una frontera entre dos medios ópticos, la luz puede cambiar de dirección. La ley de Snell relaciona los ángulos medidos desde la normal mediante n₁ sen θ₁ = n₂ sen θ₂.',
 'Un lápiz parcialmente sumergido parece quebrado porque la luz cambia de dirección al salir del agua.',
 'Si no existe un ángulo refractado real al pasar del índice mayor al menor, puede producirse reflexión interna total.','luz onda',libro(3,1))
ficha('difraccion','difracción','difracción de la luz|onda en una rendija|límite de resolución',
 'Cuando una onda atraviesa una abertura o rodea un obstáculo se redistribuye en distintas direcciones. El efecto angular aumenta cuando la abertura se aproxima a la longitud de onda.',
 'La abertura de un telescopio limita la separación angular mínima entre estrellas que puede distinguir.',
 'La resolución real también depende de las aberraciones, el detector y el medio de propagación.','interferencia onda dualidad',libro(3,4))


// Mecánica analítica, relatividad y teoría de campos
const mecanica='https://ocw.mit.edu/courses/8-09-classical-mechanics-iii-fall-2014/04c9b750af0e52b90121e2fe00edf434_MIT8_09F14_Chapter_1.pdf#page=8'
ficha('accionfisica','principio de acción estacionaria','mínima acción|principio de Hamilton|acción física|acción estacionaria',
 'En muchos modelos se asigna una acción a cada trayectoria, integrando el lagrangiano a lo largo del tiempo. Las trayectorias físicas hacen que la primera variación de esa acción se anule con extremos fijos.',
 'Para una partícula libre de masa constante, variar la trayectoria entre dos eventos fijos da movimiento rectilíneo y uniforme.',
 'Estacionaria puede significar mínimo, máximo o punto de silla. La trayectoria no necesita anticipar el destino.','lagrangiano noether inercia',mecanica)
ficha('lagrangiano','mecánica lagrangiana','lagrangiano|ecuación de Euler Lagrange|coordenadas generalizadas|mecánica analítica',
 'El lagrangiano L depende de coordenadas, velocidades y tiempo. Cada coordenada q cumple d/dt(∂L/∂q̇) = ∂L/∂q en un sistema variacional sin fuerzas adicionales.',
 'En un resorte ideal con masa m, L = mẋ²/2 − kx²/2 produce mẍ = −kx.',
 'La elección L = energía cinética menos energía potencial cubre muchos sistemas mecánicos, pero hay interacciones que requieren otros términos.','oscilador accionfisica hamiltoniano',mecanica)
ficha('hamiltoniano','mecánica hamiltoniana','hamiltoniano|espacio de fases|ecuaciones de Hamilton|momento conjugado',
 'Las coordenadas y los momentos conjugados describen un punto del espacio de fases. El hamiltoniano H genera su evolución mediante q̇ = ∂H/∂p y ṗ = −∂H/∂q.',
 'En un resorte ideal, H = p²/(2m) + kx²/2. Al intercambiar energía cinética y potencial se dibuja una elipse de energía constante en el plano x,p.',
 'La transformación usual desde el lagrangiano requiere que las velocidades puedan expresarse a partir de los momentos. Los sistemas con restricciones pueden exigir pasos extra.','lagrangiano schrodinger conservar',mecanica)
ficha('especial','relatividad especial','teoría especial de la relatividad|relatividad restringida|relatividad de Einstein|relatividad',
 'Las leyes físicas tienen la misma forma para los observadores inerciales y todos miden la misma rapidez de la luz en el vacío. Para compatibilizarlo, sus mediciones de espacio y tiempo se relacionan mediante transformaciones de Lorentz.',
 'Dos observadores que se mueven uno respecto al otro pueden discrepar sobre si dos destellos distantes ocurrieron simultáneamente.',
 'Cuando la curvatura del espacio-tiempo importa se necesita la relatividad general. Un reloj siempre avanza normalmente para quien viaja junto a él.','referencia luz gamma general',relatividad)
ficha('gamma','factor de Lorentz','gamma relativista|factor gamma|transformaciones de Lorentz|factor relativista',
 'El factor γ = 1/√(1 − v²/c²) cuantifica cómo se relacionan intervalos temporales y longitudes medidos por observadores inerciales en movimiento relativo.',
 'A una velocidad de 0,6c se obtiene γ = 1,25. A velocidades cotidianas es muy cercano a 1.',
 'Para cuerpos con masa debe cumplirse |v| < c. No existe un sistema inercial en reposo con un fotón.','especial dilatacion contraccion',relatividad)
ficha('dilatacion','dilatación del tiempo','dilatación temporal|tiempo propio|reloj en movimiento|dilatación temporal cinemática',
 'Dos sucesos a bordo de una nave separados por Δτ en el mismo reloj de la nave están separados por Δt = γΔτ en un marco inercial donde la nave viaja a velocidad constante.',
 'Si el reloj de una nave a 0,8c mide 3 s entre dos señales, los relojes sincronizados del laboratorio asignan 5 s al intervalo entre las emisiones.',
 'Hay que saber qué reloj mide el tiempo propio. La recepción de las señales incluye además el tiempo que tarda la luz en llegar.','gamma especial gravtiempo','https://www.einstein-online.info/en/spotlight/light-clocks-time-dilation/')
ficha('contraccion','contracción de la longitud','contracción de Lorentz|longitud propia|contracción relativista',
 'Un objeto de longitud propia L₀ que se mueve en la dirección de su longitud se mide con L = L₀/γ. Hay que registrar las posiciones de sus extremos al mismo tiempo en el marco que lo mide.',
 'Una varilla de 10 m en reposo respecto a una nave a 0,6c mide 8 m desde el laboratorio si está alineada con el movimiento.',
 'La dimensión transversal no cambia por esta transformación. Una fotografía incorpora retrasos de propagación y puede verse diferente.','gamma simultaneidad',relatividad)
ficha('simultaneidad','relatividad de la simultaneidad','simultaneidad|sucesos simultáneos|intervalo espacio temporal|espacio-tiempo',
 'La separación temporal asignada a dos sucesos distantes depende del observador inercial. En espacio-tiempo plano todos concuerdan en el intervalo c²Δt² − Δr².',
 'Dos sucesos simultáneos separados a lo largo de una vía pueden ocurrir en instantes distintos para quien viaja en tren.',
 'Si dos eventos pueden conectarse causalmente, los observadores inerciales que comparten orientación temporal coinciden en su orden.','especial contraccion luz',relatividad)
ficha('reposo','energía en reposo','E=mc²|equivalencia entre masa y energía|equivalencia masa energía|energía de reposo',
 'Un sistema de masa invariante m tiene energía en reposo E₀ = mc². Cuando se mueve, su energía total cumple E² = p²c² + m²c⁴.',
 'Un recipiente aislado en reposo con más energía interna tiene ligeramente más masa. Si añade energía ΔE sin momento neto, su masa aumenta ΔE/c².',
 'Un fotón en el vacío carece de masa en reposo y transporta energía E = pc. La relación E₀ = mc² no implica que toda la energía de una masa sea extraíble.','especial momento foton masa',relatividad)
ficha('general','relatividad general','gravedad de Einstein|curvatura del espacio-tiempo|curvatura espaciotemporal|geodésica',
 'En la relatividad general la distribución de energía, momento y tensiones influye en la geometría del espacio-tiempo. En caída libre y sin otras fuerzas, los cuerpos de prueba siguen geodésicas.',
 'Dos objetos que caen hacia la Tierra desde lados ligeramente separados tienden a acercarse. Esa aceleración relativa es un efecto de marea.',
 'En regiones pequeñas puede describirse la caída libre con un marco localmente inercial. Las mareas revelan lo que ese marco local no elimina.','gravedad equivalencia gravtiempo ondasg',general)
ficha('equivalencia','principio de equivalencia','gravedad y aceleración|equivalencia entre masa inercial y gravitatoria|ingravidez',
 'En una región suficientemente pequeña, un observador en caída libre obtiene los resultados de un laboratorio inercial para experimentos locales no gravitatorios.',
 'Dentro de un ascensor ideal en caída libre, una pelota soltada sin empuje queda cerca de tu mano durante un intervalo breve.',
 'El experimento debe ser local. Midiendo separaciones de varios objetos durante suficiente tiempo se pueden detectar mareas gravitatorias.','caida general peso','https://www.einstein-online.info/en/spotlight/equivalence_principle/')
ficha('gravtiempo','dilatación gravitatoria del tiempo','dilatación temporal gravitacional|relojes a distinta altura|tiempo y gravedad',
 'Al comparar relojes estacionarios en un campo gravitatorio estático, uno situado más abajo en un pozo gravitatorio acumula menos tiempo que otro más alto.',
 'Una señal luminosa emitida por el reloj inferior llega al superior con una frecuencia menor que la de una fuente idéntica local.',
 'Se debe especificar la geometría y el movimiento de los relojes. El factor de Lorentz por sí solo no describe la dilatación gravitatoria.','dilatacion general doppler','https://www.einstein-online.info/en/explandict/redshift-gravitational/')
ficha('ondasg','ondas gravitacionales','ondas gravitatorias|radiación gravitatoria|ondas del espacio tiempo',
 'Son perturbaciones que se propagan en la geometría del espacio-tiempo. Una fuente posible es un sistema binario compacto cuya distribución de masa cambia de manera asimétrica.',
 'Un interferómetro compara dos direcciones perpendiculares para detectar el minúsculo cambio relativo de distancia producido por una onda.',
 'La oscilación no necesita aire ni agua. Las ondas de gravedad de una superficie líquida son un fenómeno diferente.','general interferencia','https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-gravity-waves/')

// Cuántica y partículas
const doble='https://www.feynmanlectures.caltech.edu/III_01.html'
ficha('cuantica','mecánica cuántica','física cuántica|teoría cuántica|mundo cuántico|cuántica',
 'Un estado cuántico permite calcular las probabilidades de distintos resultados. Cuando varias alternativas son indistinguibles, sus amplitudes pueden interferir.',
 'Al enviar electrones uno por uno hacia dos rendijas abiertas se detectan impactos individuales. Muchos impactos pueden formar franjas de interferencia.',
 'Predecir una distribución de probabilidades no significa conocer el resultado de cada medición individual.','born superposicion schrodinger incertidumbre',doble)
ficha('superposicion','superposición cuántica','superposición de estados|doble rendija|amplitud de probabilidad',
 'La suma ponderada de dos estados compatibles con el mismo espacio de estados, debidamente normalizada, puede ser otro estado. Sus fases relativas afectan las probabilidades.',
 'En una doble rendija, si dos caminos indistinguibles aportan amplitudes iguales y opuestas a un punto, allí se anulan.',
 'Si el entorno registra cuál camino se tomó, la interferencia entre ambos puede desaparecer aunque nadie lea el registro.','cuantica interferencia born',doble)
ficha('born','regla de Born','probabilidad cuántica|función de onda|densidad de probabilidad cuántica',
 'Para una partícula con función de onda normalizada ψ, |ψ|² es la densidad de probabilidad de posición. Integrarla sobre una región da la probabilidad de detectar la partícula allí.',
 'Si una alternativa discreta tiene amplitud de magnitud 0,5, su probabilidad es 0,25.',
 'En una variable continua, el valor de una densidad en un punto no es por sí solo una probabilidad.','schrodinger superposicion cuantica',cuantica)
ficha('schrodinger','ecuación de Schrödinger','ecuación de onda cuántica|evolución del estado cuántico|ecuación de Schrodinger',
 'En la mecánica cuántica no relativista de un sistema aislado, iℏ ∂ψ/∂t = Ĥψ. El operador hamiltoniano Ĥ determina cómo cambia el estado.',
 'En una caja ideal con paredes impenetrables, las condiciones de frontera solo permiten ciertas energías estacionarias.',
 'La ecuación de una sola partícula no relativista no describe de forma general la creación o destrucción de partículas.','born hamiltoniano tunel campos',cuantica)
ficha('incertidumbre','principio de incertidumbre de Heisenberg','incertidumbre cuántica|indeterminación cuántica|posición y momento|incertidumbre de Heisenberg',
 'En una misma dirección, las dispersiones de posición y momento de un estado satisfacen Δx Δp ≥ ℏ/2. Localizar más el estado impone un mínimo a la dispersión del momento.',
 'Si se reduce a la mitad el ancho Δx de un paquete de onda, el límite inferior permitido para Δp se duplica.',
 'La relación habla de distribuciones de resultados en preparaciones equivalentes. No es solo un defecto del instrumento.','dualidad born cuantica',cuantica)
ficha('tunel','efecto túnel','túnel cuántico|barrera de potencial|tunelamiento cuántico',
 'Una partícula cuántica puede atravesar una barrera de potencial de anchura finita aun con energía menor que su altura. La función de onda dentro de la barrera decae, pero puede extenderse al otro lado.',
 'El microscopio de efecto túnel mide una corriente entre una punta y una superficie muy próximas. Cambios diminutos de separación modifican mucho esa corriente.',
 'El proceso de transmisión en una barrera estática conserva la energía. No requiere tomar energía prestada.','schrodinger born',cuantica)
ficha('foton','fotón','energía de un fotón|energía del fotón|cuanto de luz|fotones|constante de Planck',
 'El fotón es un cuanto del campo electromagnético. Su energía es E = hf, donde h es la constante de Planck y f la frecuencia. En el vacío también vale E = hc/λ.',
 'Un fotón de luz violeta tiene más energía que uno de luz roja porque su frecuencia es mayor.',
 'Para obtener la energía de un haz hay que considerar el número de fotones y sus frecuencias. Un valor de longitud de onda en un material exige conocer su índice.','fotoelectrico luz maxwell dualidad',libro(3,6))
ficha('fotoelectrico','efecto fotoeléctrico','emisión fotoeléctrica|función de trabajo|fotoemisión',
 'En el modelo de absorción de un fotón, un electrón puede escapar de un material si hf supera la función de trabajo Φ. La energía cinética máxima es hf − Φ.',
 'Por encima del umbral, aumentar el flujo de fotones puede aumentar el número de electrones emitidos. Elevar la frecuencia aumenta la energía máxima.',
 'La relación depende del material y del régimen de un fotón. La absorción de varios fotones requiere otro tratamiento.','foton cinetica',libro(3,6))
ficha('dualidad','dualidad onda-partícula','ondas de materia|longitud de onda de de Broglie|de Broglie|dualidad onda corpúsculo',
 'Los objetos cuánticos pueden producir interferencia y detecciones localizadas. A una partícula de momento de magnitud p le corresponde la longitud de onda λ = h/p.',
 'Los electrones que atraviesan un cristal pueden formar máximos de difracción relacionados con la separación entre sus planos atómicos.',
 'Una partícula cuántica no queda descrita por completo ni como una bolita clásica ni como una onda mecánica.','difraccion momento cuantica',libro(3,6))
ficha('entrelazamiento','entrelazamiento cuántico','entrelazamiento|partículas entrelazadas|correlaciones cuánticas',
 'En un par puro entrelazado, el estado conjunto no se puede escribir como el producto de dos estados individuales. Las mediciones de ambos pueden mostrar correlaciones características.',
 'En un par de espines en estado singlete, al medir la misma componente en ambos se obtienen resultados opuestos, aunque cada resultado local sea aleatorio.',
 'Estas correlaciones no permiten elegir el resultado local para enviar un mensaje más rápido que la luz. La teleportación cuántica también necesita comunicación clásica.','espin especial cuantica','https://quantum.cloud.ibm.com/learning/en/modules/computer-science/quantum-teleportation')
ficha('espin','espín','spin cuántico|espín del electrón|momento angular intrínseco',
 'El espín es una forma intrínseca de momento angular. Para una partícula de espín 1/2, medir su proyección en un eje da +ℏ/2 o −ℏ/2.',
 'Un haz de átomos de plata en un campo magnético no uniforme se separa en dos componentes en la experiencia de Stern y Gerlach.',
 'La analogía de una esfera clásica girando no explica las propiedades del espín ni la cuantización de sus proyecciones.','angular pauli entrelazamiento',libro(3,8))
ficha('pauli','principio de exclusión de Pauli','exclusión de Pauli|fermiones idénticos|números cuánticos',
 'Dos fermiones idénticos no pueden ocupar simultáneamente el mismo estado cuántico completo de una partícula. Esto restringe los estados electrónicos disponibles en los átomos.',
 'Dos electrones pueden compartir un orbital espacial si sus proyecciones de espín son opuestas.',
 'No se aplica de la misma forma a bosones. Varios fotones pueden compartir el mismo modo electromagnético.','espin particulas foton',libro(3,8))
ficha('campos','teoría cuántica de campos','campo cuántico|campos cuánticos|teoría de campos|QFT',
 'En esta descripción, las partículas pueden entenderse como excitaciones cuantizadas de campos. Las interacciones permiten procesos donde cambia el número de partículas.',
 'La electrodinámica cuántica describe la interacción del campo del electrón con el electromagnético. Los fotones son cuantos de este último.',
 'La construcción de una teoría cuántica de la gravedad confirmada en todos los regímenes sigue abierta.','particulas foton general higgs','https://physics.mit.edu/research-areas/quantum-gravity-and-field-theory/')
ficha('particulas','modelo estándar de partículas','modelo estándar|partículas elementales|bosones y fermiones|interacciones fundamentales',
 'El modelo estándar organiza los quarks y leptones y describe las interacciones electromagnética, débil y fuerte. También incluye el campo de Higgs y los bosones mediadores.',
 'El electrón es un leptón. El protón es compuesto y contiene quarks, antiquarks y gluones en interacción.',
 'La gravedad queda fuera de este modelo. Las masas de los neutrinos observadas requieren ampliar su versión mínima.','campos higgs fuerte general',cern+'standard-model')
ficha('higgs','campo de Higgs','bosón de Higgs|mecanismo de Higgs|Higgs',
 'El acoplamiento al campo de Higgs interviene en las masas de partículas elementales como el electrón y los bosones W y Z. Una excitación de ese campo es el bosón de Higgs.',
 'En el CERN se observó en 2012 una nueva partícula con las propiedades esperadas para el bosón de Higgs.',
 'La mayor parte de la masa del protón se debe a la dinámica de la interacción fuerte en su interior. El campo de Higgs no actúa como rozamiento.','campos fuerte particulas',cern+'higgs-boson/what')
ficha('fuerte','interacción fuerte','fuerza fuerte|gluones|quarks|cromodinámica cuántica|QCD',
 'La interacción fuerte actúa sobre partículas con carga de color. En la cromodinámica cuántica, los gluones median la interacción entre quarks y también interactúan entre sí.',
 'Un protón tiene dos quarks de valencia de tipo arriba y uno de tipo abajo, además de gluones y pares quark-antiquark.',
 'La carga de color es una propiedad cuántica distinta del color visible. No se observan quarks aislados a bajas energías.','particulas campos higgs','https://home.cern/partons-hadrons/')

const indice=new Map(cuaderno.map(f=>[f.id.slice(4),f]))
export const conceptosFisica59=cuaderno.map(f=>({...f,conexiones:f.conexiones.map(k=>indice.get(k).nombre)}))


// Resolución en SI. Los prefijos sensibles a las mayúsculas se traducen
// antes de pasar a minúsculas. Las escalas de temperatura son afines.
const c=299792458,h=6.62607015e-34,G=6.67430e-11,eV=1.602176634e-19
const tabla=new Map(),si=new Map()
function unidad(tipo,simbolo,nombres,escala=1,origen=0){
 const u={tipo,simbolo,escala,origen}
 if(!si.has(tipo))si.set(tipo,u)
 for(const nombre of nombres.split('|'))tabla.set(nombre,u)
}
unidad('masa','kg','kg|kgs|kilogramo|kilogramos|kilo|kilos')
unidad('masa','g','g|gr|grs|gramo|gramos',1e-3)
unidad('masa','mg','mg|miligramo|miligramos',1e-6)
unidad('masa','t','t|tonelada|toneladas',1000)
unidad('duracion','s','s|seg|segundo|segundos')
unidad('duracion','ms','ms|milisegundos|milisegundo',1e-3)
unidad('duracion','μs','us|µs|μs|microsegundo|microsegundos',1e-6)
unidad('duracion','ns','ns|nanosegundo|nanosegundos',1e-9)
unidad('duracion','min','min|minuto|minutos|mins',60)
unidad('duracion','h','h|hora|horas|hr|hrs',3600)
unidad('duracion','d','dia|dias',86400)
unidad('duracion','años','ano|anos',31557600)
unidad('longitud','m','m|metro|metros|mts')
unidad('longitud','km','km|kms|kilometro|kilometros',1000)
unidad('longitud','cm','cm|centimetro|centimetros',1e-2)
unidad('longitud','mm','mm|milimetro|milimetros',1e-3)
unidad('longitud','μm','um|µm|μm|micrometro|micrometros',1e-6)
unidad('longitud','nm','nm|nanometro|nanometros',1e-9)
unidad('longitud','pm','pm|picometro|picometros',1e-12)
unidad('area','m²','m2|metros cuadrados|metro cuadrado')
unidad('area','cm²','cm2|centimetros cuadrados|centimetro cuadrado',1e-4)
unidad('area','mm²','mm2|milimetros cuadrados|milimetro cuadrado',1e-6)
unidad('volumen','m³','m3|metros cubicos|metro cubico')
unidad('volumen','L','l|lt|litro|litros|lts|dm3',1e-3)
unidad('volumen','cm³','cm3|centimetro cubico|centimetros cubicos|ml|mililitros|mililitro',1e-6)
unidad('densidad','kg/m³','kg/m3|kilogramos por metro cubico|kilos por metro cubico')
unidad('densidad','g/cm³','g/cm3|gramos por centimetro cubico|g/ml',1000)
unidad('velocidad','m/s','m/s|m/seg|metro por segundo|metros por segundo|metros cada segundo')
unidad('velocidad','km/h','km/h|km/hrs|km/hr|kmh|kph|kilometros por hora|kilometro por hora|km por hora',1/3.6)
unidad('velocidad','km/s','km/s|kilometros por segundo|km por segundo',1000)
unidad('velocidad','cm/s','cm/s|centimetros por segundo',.01)
unidad('velocidad','c','c_luz|veces la velocidad de la luz|veces la rapidez de la luz',c)
unidad('velocidad','% de c','% de la velocidad de la luz|% de la rapidez de la luz|% de c|por ciento de la velocidad de la luz',c/100)
unidad('aceleracion','m/s²','m/s2|m/seg2|m/s/s|m/s al cuadrado|m/s por segundo|metros por segundo al cuadrado|metros por segundo cuadrado|metros por segundo por segundo|metro por segundo al cuadrado|metros por segundo cada segundo')
unidad('aceleracion','cm/s²','cm/s2|centimetros por segundo al cuadrado',.01)
unidad('fuerza','N','n|newton|newtons')
unidad('fuerza','kN','kn|kilonewton|kilonewtons',1000)
unidad('energia','J','j|julio|julios|joule|joules')
unidad('energia','kJ','kj|kilojulio|kilojulios|kilojoules',1000)
unidad('energia','MJ','megajulios|megajulio|megajoules',1e6)
unidad('energia','mJ','mj|milijulio|milijulios',.001)
unidad('energia','eV','ev|electronvoltio|electronvoltios|electronvolt|electronvolts',eV)
unidad('energia','kWh','kwh|kw h|kilovatios hora',3600000)
unidad('potencia','W','w|vatio|vatios|watt|watts')
unidad('potencia','kW','kw|kilovatio|kilovatios|kilowatts',1000)
unidad('potencia','MW','megavatios|megavatio|megawatts',1e6)
unidad('potencia','mW','mw|milivatio|milivatios',1e-3)
unidad('momento','kg·m/s','kg m/s|kg*m/s|kg·m/s|n s|n·s|n*s')
unidad('presion','Pa','pa|pascal|pascales')
unidad('presion','kPa','kpa|kilopascal|kilopascales',1e3)
unidad('presion','MPa','megapascales|megapascal',1e6)
unidad('presion','bar','bar|bares',1e5)
unidad('frecuencia','Hz','hz|hertz|hercios|hercio|ciclos por segundo')
unidad('frecuencia','kHz','khz|kilohercios|kilohertz',1e3)
unidad('frecuencia','MHz','megahercios|megahertz',1e6)
unidad('frecuencia','GHz','ghz|gigahercios|gigahertz',1e9)
unidad('frecuencia','THz','thz|terahercios|terahertz',1e12)
unidad('frecuencia','mHz','mhz|milihercios',1e-3)
unidad('angulo','rad','rad|radian|radianes')
unidad('angulo','°','°|grados|grado',Math.PI/180)
unidad('temperatura','K','k|kelvin|kelvins|grados kelvin')
unidad('temperatura','°C','°c|grados celsius|grados centigrados|grado celsius|celsius',1,273.15)
unidad('temperatura','°F','°f|grados fahrenheit|fahrenheit',5/9,273.15-32*5/9)
unidad('voltaje','V','v|voltio|voltios|volts|volt')
unidad('voltaje','mV','mv|milivoltios',1e-3)
unidad('corriente','A','a|amp|amperes|ampere|amperio|amperios|amper')
unidad('corriente','mA','ma|miliamperios|miliamperes|miliamper',1e-3)
unidad('resistencia','Ω','ω|ohmios|ohmio|ohm|ohms')
unidad('resistencia','kΩ','kω|kohm|kohms|kiloohmios|kiloohms',1000)
unidad('elasticidad','N/m','n/m|newtons por metro|newton por metro')
unidad('arco','rad/s','rad/s|radianes por segundo')
unidad('numero','','adimensional')
unidad('porcentaje','%','porcentaje')
const expresion=[...tabla.keys()].sort((a,b)=>b.length-a.length).map(k=>k.replace(/\*/g,'\\*')).join('|')
const cardinales='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve treinta'.split(' ')
const letras=new Map(cardinales.map((x,i)=>[x,i]))
for(const k of ['un','una'])letras.set(k,1)
letras.set('medio',.5);letras.set('media',.5)
for(const [i,v] of ['cuarenta','cincuenta','sesenta','setenta','ochenta','noventa','cien'].entries())letras.set(v,40+i*10)
const numero='[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?'
const datoRE=new RegExp('(?<![\\p{L}\\d.,/])('+numero+'|(?:'+[...letras.keys()].join('|')+')(?= ))\\s*('+expresion+')(?![\\p{L}\\d_/^])','gu')
const destinoRE=new RegExp('(?:\\b(?:en|a|expresad[oa]s? en|cuant[ao]s) )('+expresion+')(?![\\p{L}\\d_/^])','gu')
// Sólo juntar bloques de tres cifras adyacentes a una unidad reconocida.
// Una coma, una conjunción o dos unidades separadas no forman un solo valor.
export function agruparCifras59(q){
 return q.replace(/(?<![\p{L}\d.,])(\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?=(?:[.,]\d+)?\s*(?:km|cm|mm|m|kg|g|j|kJ|V|A|N|W|Pa|s|h|Hz|kil[oó]metros?|metros?|gramos?|kilogramos?|segundos?|julios?|newtons?|vatios?|voltios?)(?![\p{L}\d]))/giu,s=>s.replace(/\s/gu,''))
}
function normalizar(q){
 return agruparCifras59(q).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/(?<!\p{L})MJ\b/gu,'megajulios').replace(/(?<!\p{L})MW\b/gu,'megavatios').replace(/(?<!\p{L})MPa\b/gu,'megapascales').replace(/(?<!\p{L})MHz\b/gu,'megahercios')
  .replace(/(?<=\d) *c(?![\p{L}\d])/gu,' c_luz')
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/gu,s=>'^'+[...s].map(t=>('0123456789-+'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺'.indexOf(t)])).join(''))
  .toLowerCase()
  .replace(/[−–]/g,'-').replace(/(?<=\d),(?=\d)/g,'.')
  .replace(/(?<=\d)\s*(?:×|x|\*|·)\s*10\s*\^\s*([+-]?\d+)/g,'e$1')
  .replace(/(m|s|seg)\s*\^\s*([23])/g,'$1$2')
  .replace(/\s*\/\s*/g,'/').replace(/°\s*([cf])\b/g,'°$1')
  .replace(/\s+/g,' ').trim()
  .replace(/(\b(?:de|desde) )([+-]?\d+(?:\.\d+)?) (a|hasta) ([+-]?\d+(?:\.\d+)?)\s*(m\/s|km\/h|cm\/s|mm|cm|m|metros?|milimetros?|centimetros?|metros por segundo|kilometros por hora|thz|ghz|hz|°c|°f|k)(?![\p{L}\d/])/gu,'$1$2 $5 $3 $4 $5')
  .replace(/(\b(?:resistores|resistencias) (?:de )?)(\d+(?:\.\d+)?) y (\d+(?:\.\d+)?)\s*(ω|ohmios?|ohms?|kω)(?![\p{L}\d])/gu,'$1$2 $4 y $3 $4')
}
function extraer(s){
 const lista=[]
 for(const m of s.matchAll(datoRE)){
  if(m[2]==='a'&&!/corriente|circuito|amper|volt|ohm|ω|electric|resistenc|\d\s*v\b/.test(s))continue
  const u=tabla.get(m[2]),n=letras.get(m[1])??Number(m[1])
  lista.push({...u,n,v:n*u.escala+u.origen,inicio:m.index,fin:m.index+m[0].length})
 }
 return lista
}
const formato=n=>Number(n.toPrecision(10)).toString()
const textoDato=a=>formato(a.n)+' '+a.simbolo
const mostrar=a=>textoDato(a)+(a.escala===1&&!a.origen?'':' = '+formato(a.v)+' '+si.get(a.tipo).simbolo)
const pedir=duda=>({duda})
const enTierra=s=>!/\b(?:luna|marte|venus|mercurio|jupiter|saturno|urano|neptuno|otro planeta|ingravidez|espacio exterior)\b/.test(s)
function convertir(valor,u){
 const r=(valor-u.origen)/u.escala
 return Math.abs(r)<1e-11&&u.origen?0:r
}
function preparar(q){
 const s=normalizar(q)
 if(!/\d|\b(?:un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|veinte|treinta|cuarenta|cincuenta|sesenta|cien|medio)\b/.test(s))return null
 const explicito=/[?¿]|\b(?:calcula|calcular|calcule|encuentra|halla|determina|obten|dime|resuelve|averigua|cuant[ao]s?|a que velocidad|que fuerza|que rapidez|cual es|cual era|cual fue|cual sera|cual seria|cuanto vale|cuanto mide|como saco|cuan rapido|convierte|convertir|expresa|dame)\b/u.test(s)
 if(!explicito||/\b(?:no|nunca|juego|juguemos|adivinanza|en mi historia|personaje|relato|sueno|que significa|que es|define|definicion|formulas?|demuestra|justifica|memorizar|explicame que|por que(?! factor)|es cierto|verdadero o falso|es correcto|comprueba si|verifica si|olvida|memoriza|recuerda que|guarda|aprende|privado|clave|quien|a que se debe|que diferencia hay|compara|cual de|contrasena|administrar|medicamento|dosis|pastillas?|pague|cuesta|costo|precio|receta|moles?|molar|molaridad)\b/.test(s))return null
 const pedida=s.split('¿').at(-1).split('?')[0]
 const m=pedida.match(/\b(?:calcula(?:r)?|calcule|encuentra|halla|determina|obten|dime|resuelve|averigua|cuant[ao]s?|a que velocidad|que fuerza|que rapidez|cual es|cual era|cual fue|cual sera|cual seria|cuanto vale|cuanto mide|como saco|cuan rapido|convierte|convertir|expresa|dame)\b/)
 const pregunta=(m&&(!objetivoEn(pedida.slice(0,m.index))||!/^(a )?que (?:velocidad|rapidez|fuerza)$/.test(m[0]))?pedida.slice(m.index):pedida).replace(/^[¿! ]+/,'')
 const objetivo=pregunta.split(/\b(?:si|cuando|sabiendo|suponiendo|considera|dados?|para un|para una|con una? |de una? |en una? )\b/)[0].trim()||pregunta
 const lista=extraer(s)
 if(!lista.length)return null
 return {s,objetivo,pregunta,lista}
}


// Resolver una sola incógnita. La elección de ecuación depende tanto de
// la pregunta como de las dimensiones y del fenómeno declarado.
const objetivos=[
 ['gamma',/\b(?:gamma|factor de lorentz|factor relativista)\b/],
 ['dilatacion',/\b(?:dilatacion temporal|dilatacion del tiempo|tiempo propio|tiempo dilatado|que hora marca)\b/],
 ['contraccion',/\b(?:contraccion (?:de (?:la )?longitud|relativista|de lorentz)|longitud (?:contraida|propia))\b/],
 ['reposo',/\b(?:energia (?:en|de) reposo|energia equivalente|equivalencia (?:de )?masa|e ?= ?mc\^?2)\b/],
 ['cinetica',/\b(?:energia (?:cinetica|de movimiento|del movimiento)|cinetica)\b/],
 ['potencial',/\benergia (?:potencial|gravitatoria|gravitacional)\b/],
 ['foton',/\benergia (?:fotonica|del foton|de un foton|por foton)\b/],
 ['onda',/\b(?:longitud de (?:la )?onda|longitud del foton)\b/],
 ['frecuencia',/\b(?:frecuencia|hercios|hertz|hz)\b/],
 ['periodo',/\b(?:periodo|duracion del ciclo|tiempo (?:de (?:una|la) oscilacion|por ciclo))\b/],
 ['rendimiento',/\b(?:eficiencia|rendimiento)\b/],
 ['presion',/\b(?:presion|pascales|pascals|pa)\b/],
 ['densidad',/\bdensidad\b/],
 ['volumen',/\bvolumen\b/],
 ['area',/\b(?:area|superficie)\b/],
 ['resistencia',/\b(?:resistencia|ohmios|ohms)\b|ω/],
 ['corriente',/\b(?:corriente|amperaje|amperios|amperes|intensidad|cuantos a)\b/],
 ['voltaje',/\b(?:voltaje|tension electrica|diferencia de potencial|voltios|volts|cuantos v)\b/],
 ['potencia',/\b(?:potencia|vatios|watts|cuantos w)\b/],
 ['trabajo',/\btrabajo\b/],
 ['momento',/\b(?:momento lineal|cantidad de movimiento|momentum)\b/],
 ['impulso',/\bimpulso\b/],
 ['peso',/\b(?:peso|pesan?|pesarian?)\b/],
 ['fuerza',/\b(?:fuerza|newtons|cuantos n)\b/],
 ['aceleracion',/\b(?:aceleracion|cuanto acelera|cuanto acelerara|que aceleracion)\b/],
 ['velocidad',/\b(?:velocidad|rapidez|cuan rapido|a cuantos (?:km|kilometros) por hora|que tan rapido|cuantos (?:m\/s|km\/h|metros por segundo))\b/],
 ['duracion',/\b(?:duracion|tiempo|cuanto tard\w*|cuanto demora\w*|cuantos (?:segundos|minutos|dias|anos)|cuantas horas)\b/],
 ['masa',/\b(?:masa|cuantos (?:kg|kilogramos|gramos))\b/],
 ['energia',/\b(?:energia|julios|joules|cuantos j)\b/],
 ['longitud',/\b(?:distancia|longitud|desplazamiento|altura|cuanto (?:recorr\w*|viaj\w*|avanz\w*|caera|cae)|cuantos (?:metros|kilometros|km))\b/]
]
function objetivoEn(cadena){
 let t='',i=Infinity
 for(const [k,re] of objetivos){
  const j=cadena.search(re)
  if(j>=0&&j<i){t=k;i=j}
 }
 return t
}
const caracteristicas=/\b(?:fisica|rapidez|desplazamiento|velocidad|cinematica|caida libre|dilatacion|coche|auto|tren|nave|viaja|viajo|recorre|recorrio|distancia|aceleracion|fuerza|newtons?|masa|gravedad|peso|pesan?|pesarian?|potencia|densidad|voltaje|corriente|resistencia|presion|temperatura|trabajo mecanico|potencial|cinetica|energia|momento lineal|onda|frecuencia|foton|carnot|periodo|oscilacion)\b/
const exclusiones=/\b(?:cocina|receta|regal\w+|gast\w+|compr\w+|vendo|vendi|repart\w+|llevo|tarifa|kilometros por litro|dosis|dinero|me quedan|sobran\w*|sobraron|botella\w*|jarras?|precio|cuestan?|por ciento menos)\b/
const inexacta=/\b(?:quizas|tal vez|menos de|mas de|al menos|como mucho|entre \d+(?:\.\d+)? y \d+|tolerancia|incertidumbre|aproximacion de orden|antes y despues)\b/
const sinCerteza='Veo más de un valor para la misma magnitud. ¿Cuál debo usar?'
const incompatible='Las unidades de la respuesta solicitada no corresponden a esa magnitud. ¿En qué unidad quieres el resultado?'
const insuficiente='¿Qué otros datos del problema conocemos, con sus unidades?'
const falta={
 masa:'¿Cuál es la masa en kg o en gramos?',
 duracion:'¿Cuánto tiempo transcurre y en qué unidad?',
 longitud:'¿Qué distancia o longitud debo usar y en qué unidad?',
 velocidad:'¿Qué velocidad o rapidez tiene y en qué unidad?',
 aceleracion:'¿Cuál es la aceleración en m/s²?',
 fuerza:'¿Cuál es la fuerza neta en newtons?',
 energia:'¿Cuánta energía se transfiere, en julios?',
 potencia:'¿Con qué potencia se transfiere la energía?',
 area:'¿Sobre qué área se distribuye la fuerza?',
 volumen:'¿Qué volumen ocupa esa masa?',
 densidad:'¿Qué densidad tiene el material?',
 voltaje:'¿Qué diferencia de potencial se aplica?',
 corriente:'¿Qué corriente circula por el elemento?',
 resistencia:'¿Cuál es la resistencia en ohmios?',
 frecuencia:'¿Qué frecuencia tiene la onda?',
 elasticidad:'¿Cuál es la constante elástica del resorte en N/m?'
}
const invalidos=/^(masa|duracion|area|volumen|densidad|frecuencia|presion|resistencia|elasticidad|temperatura)$/
function resolver({s,pregunta,objetivo,lista}){
 const todos=tipo=>lista.filter(a=>a.tipo===tipo)
 const hay=tipo=>lista.some(a=>a.tipo===tipo)
 const primero=tipo=>lista.find(a=>a.tipo===tipo)
 const valor=tipo=>primero(tipo)?.v
 const unidades=[...s.matchAll(destinoRE)].map(m=>tabla.get(m[1])).filter(u=>u.simbolo!=='A'||/corriente|amper|circuito|electric|ω|ohm/.test(s))
 const destino=unidades.at(-1)
 const luz=/\b(?:luz|luminosa|laser|luminica|electromagnetica|foton\w*|radio|visible|infrarroja|ultravioleta)\b/.test(s)
 const deOnda=/\b(?:ondas?|sonido|frecuencia|longitud de onda|cuerda|sonora|vibracion|oscilacion|ciclos|senal)\b/.test(s)
 const relativista=/\b(?:relativ\w+|factor de lorentz|gamma|tiempo propio|laboratorio|observador|dilatacion|longitud propia|contraccion de lorentz|reloj|c_luz)\b/.test(s)||lista.some(a=>a.simbolo.endsWith('c'))
 const gravedad=/\b(?:gravitacion\w*|gravedad|atraccion gravitatoria|gravitatori\w+)\b/.test(s)
 const caida=/\b(?:caida libre|se deja caer|dejo caer|deja caer|soltamos|cae desde|se suelta|se solto|cae libremente|tarda en caer|tardara en caer|tardaria en caer)\b/.test(s)
 const circuito=/\b(?:circuito|ley de ohm|corriente|electri\w+|voltaje|resistor|resistencia|ohmios?)\b/.test(s)||['corriente','voltaje','resistencia'].some(hay)
 const sensores=['aceleracion','velocidad','fuerza','presion','momento','energia','potencia','temperatura','voltaje','corriente','resistencia','frecuencia','densidad','elasticidad']
 if(!/\b(?:convierte|convertir)\b/.test(s)&&!lista.some(a=>sensores.includes(a.tipo))&&!caracteristicas.test(s)&&!caida&&!luz&&!relativista&&!deOnda&&!gravedad&&!circuito)return null
 if(inexacta.test(s)||exclusiones.test(s))return null
 const aS=valor('aceleracion'),m=valor('masa'),x=valor('longitud'),t=valor('duracion'),v=valor('velocidad'),f=valor('frecuencia')
 const F=valor('fuerza'),E=valor('energia'),R=valor('resistencia'),V=valor('voltaje'),I=valor('corriente'),k=valor('elasticidad')
 const reposo=/\b(?:desde (?:el )?reposo|parte (?:del|de) reposo|inicia en reposo|partiendo del reposo|partio del reposo|inicialmente en reposo|arranca en reposo|parte de cero|parte en reposo)\b/.test(s)
 const bajoLuz=/\b(?:material|vidrio|agua|cristal|indice de refraccion|fibra optica|refraccion)\b/.test(s)
 const objetivosSolicitados=objetivo.split(datoRE)[0].split(/ y (?:su |el |la )?/)
 const cual=objetivoEn(objetivo)||objetivoEn(pregunta)||(/^(?:cual es|cuanto es|cuanto vale) *$/.test(pregunta)?objetivoEn(s):'')
 let pide=cual
 if(pide==='fuerza'&&/\b(?:peso|pesan?|pesarian?)\b/.test(objetivo))pide='peso'
 const pideConversion=/\b(?:convierte|convertir|expresa|equivale\w*|pasar|transforma|cuant[ao]s? .+? son|cuant[ao]s? .+? equivalen|cuant[ao]s? .+? hay en)\b/.test(s)
 if(!pide&&!pideConversion&&!destino)return null
 if(lista.some(a=>!Number.isFinite(a.v)||Math.abs(a.n)>1e40||a.n!==0&&Math.abs(a.n)<1e-45))return pedir('Esa cantidad queda fuera del rango numérico comprobado.')
 if(lista.some(a=>invalidos.test(a.tipo)&&a.v<0))return pedir('Hay un dato fuera del dominio físico de este modelo. ¿Puedes revisar el signo o la unidad?')
 if(/[±]|\d+\s*\/\s*\d+|\d+\.\d+\.\d+|\d+\s+\d+\s*(kg|g|m|s|j|n)\b|\d+\s*-\s*\d+\s*(kg|g|m|s|j|n)\b/.test(s))return pedir('Necesito un valor inequívoco para cada cantidad. Usa decimales sin separador de miles.')
 if(objetivosSolicitados.length>1&&objetivosSolicitados.filter(p=>objetivoEn(p)).length>1)return pedir('¿Qué magnitud quieres que despeje primero?')
 function salida(id,tipo,z,metodo,operacion,hipotesis='',opt={}){
  const u=destino||opt.unidad||si.get(tipo)
  if(!u||u.tipo!==tipo)return pedir(incompatible)
  if(!Number.isFinite(z))return pedir('Los datos llevan a una división entre cero o a un valor fuera del dominio. ¿Puedes revisarlos?')
  if(invalidos.test(tipo)&&z<0)return pedir('Esos valores dan un resultado que el modelo no admite. ¿Puedes revisar los datos?')
  const n=convertir(z,u)
  if(!Number.isFinite(n)||Math.abs(n)>1e70)return pedir('No puedo dar ese resultado con precisión suficiente.')
  const ficha=indice.get(id)
  const texto=(formato(n)+(u.simbolo?' '+u.simbolo:''))
  const simbolo=si.get(tipo).simbolo
  const resultadoSI=formato(z)+(simbolo?' '+simbolo:'')
  const enlace=texto===resultadoSI?'':' = '+texto
  const cuenta=operacion?operacion+' = '+resultadoSI+enlace+'.':texto+'.'
  const aviso=opt.aviso?' '+opt.aviso:''
  return {respuesta:texto+'. '+metodo+'. '+(operacion?cuenta+' ':'')+hipotesis+aviso,
   tema:ficha.nombre,metodo,datos:[...lista.map(mostrar),...(opt.datos||[])],fuente:opt.fuente||ficha.fuente,valor:n,unidad:u.simbolo}
 }
 if(destino&&lista.length===1&&destino.tipo===lista[0].tipo&&(pideConversion||/\b(?:cuantos|cuantas)\b/.test(s))&&
  !/\b(?:incrementa|cambia|variacion|distancia|viaj\w+|aumenta|disminuye|diferencia|separacion|tiempo propio|relativ\w+)\b/.test(s)){
  const u=lista[0]
  if(!sensores.includes(u.tipo)&&!/\b(?:convierte|convertir|equival\w+|expresa)\b/.test(s))return null
  const r=salida(u.tipo==='temperatura'?'temperatura':'medir',u.tipo,u.v,'Conversión de unidades','')
  if(!r.duda)r.respuesta=textoDato(u)+' = '+formato(r.valor)+' '+r.unidad+'. '+(u.tipo==='temperatura'?'Usé K = °C + 273,15 y °F = °C × 9/5 + 32.':'La cantidad física se conserva al cambiar de unidad.')
  return r
 }
 if(!pide&&destino&&lista.length===1&&pideConversion&&destino.tipo!==lista[0].tipo)return pedir(incompatible)
 if(!pide)return null
 if(/\b(?:ondas?|fotones?)\b/.test(s)&&hay('energia')&&['onda','frecuencia'].includes(pide)&&E<=0)
  return pedir('¿Cuál es la energía positiva del fotón?')
 const duplicados=tipo=>todos(tipo).length>1
 for(const d of new Set(lista.map(a=>a.tipo))){
  if(!duplicados(d))continue
  if(d==='masa'&&gravedad&&pide==='fuerza'&&todos(d).length===2)continue
  if(d==='temperatura'&&pide==='rendimiento'&&todos(d).length===2)continue
  if(d==='velocidad'&&pide==='aceleracion'&&todos(d).length===2)continue
  return pedir(sinCerteza)
 }
 const ausente=(...tipos)=>{
  const clave=tipos.find(tipo=>!hay(tipo))
  return pedir(falta[clave]||insuficiente)
 }
 const estacionaria='Supongo régimen constante y un elemento óhmico.'
 const clasica='Uso mecánica clásica y masa constante.'
 const alinear='Supongo movimiento en una recta y un solo sentido.'
 const gravedadLocal=()=>{
  if(aS!==undefined)return aS
  return enTierra(s)?9.8:null
 }
 const g=gravedadLocal()
 const notaG=aS!==undefined?'Uso la aceleración indicada.':'Aproximo g ≈ 9,8 m/s² cerca de la superficie terrestre.'
 const confirmarG=()=>pedir('¿Qué valor de la aceleración gravitatoria local debo usar en m/s²?')
 const glocal=()=>g!==null&&g>0
 const unidadesLuz=['c = '+c+' m/s']
 const datosH=['h = '+h+' J·s']
 const notaLuz='Supongo propagación en el vacío.'
 const negarMateria=()=>pedir('¿Cuál es la rapidez de fase en ese medio o su índice de refracción a esa frecuencia?')
 const negarC=()=>pedir('La rapidez de un cuerpo con masa debe ser menor que c. ¿Qué velocidad relativa debo usar?')
 const r=()=>Math.abs(v)/c
 const gamma=()=>1/Math.sqrt((1-r())*(1+r()))
 const partR=()=>pedir('¿Se trata de la energía en reposo, la cinética o la energía total?')
 const respaldo=()=>['masa','fuerza','aceleracion'].filter(hay).length
 // Resolver una identidad y sus dos despejes sin ejecutar expresiones libres.
 function producto(id,[A,B,C],[a,b,d],nota,preferida=null){
  if(![A,B,C].includes(pide))return null
  const [src1,src2]=pide===A?[B,C]:pide===B?[A,C]:[A,B]
  if(!hay(src1)||!hay(src2))return ausente(src1,src2)
  if(hay(pide))return pedir('Ya hay un valor para la incógnita. ¿Quieres revisar los datos o despejar otra magnitud?')
  const izq=valor(src1),der=valor(src2),mul=pide===A
  const uso=mul?izq*der:izq/der
  const op=mul?' × ':' ÷ '
  const formula=mul?a+' = '+b+' · '+d:pide===B?b+' = '+a+'/'+d:d+' = '+a+'/'+b
  const calculo=formato(izq)+op+formato(der)
  return salida(id,pide,uso,formula,calculo,nota,{unidad:preferida})
 }
 // Relaciones que no usan las fórmulas de velocidad y energía clásicas.
 if(pide==='fuerza'&&hay('masa')&&!hay('aceleracion')&&/\b(?:sin aceleracion|velocidad constante|en equilibrio)\b/.test(s)&&/\b(?:neta|resultante)\b/.test(objetivo))
  return salida('fuerza','fuerza',0,'F neta = ma',formato(m)+' × 0','La aceleración es cero en este sistema inercial.')
 if(pide==='gamma'||pide==='dilatacion'||pide==='contraccion'||relativista&&(pide==='duracion'||pide==='longitud'&&!/\b(?:distancia|recorr\w*|viaj\w*)\b/.test(objetivo))){
  if(/\b(?:gravitacional|gravitatori\w*|gravedad|masa central|radio orbital)\b/.test(s))return pedir('La dilatación por gravedad requiere un modelo del campo y la posición de cada reloj. ¿Qué situación quieres comparar?')
  if(!hay('velocidad'))return ausente('velocidad')
  if(!(r()<1))return negarC()
  const ga=gamma(),formula='γ = 1/√(1 − v²/c²)',cuenta='1/√(1 − '+formato(r())+'²)'
  const constanteR='Movimiento rectilíneo uniforme, con c = 299792458 m/s.'
  const opt={datos:unidadesLuz}
  if(pide==='gamma')return salida('gamma','numero',ga,formula,cuenta,constanteR,opt)
  const longitud=pide==='contraccion'||pide==='longitud'
  const mag=longitud?'longitud':'duracion',z=valor(mag)
  if(z===undefined)return ausente(mag)
  const sesion=/\b(?:tiempo propio|longitud propia|en (?:la|una) nave|a bordo|en el cohete|para el viajero|tripulante|en reposo)\b/
  const haciaPropio=/que hora marca (?:un|el) reloj que viaja/.test(objetivo)||sesion.test(objetivo)||/\b(?:tiempo propio|longitud propia|a bordo|en (?:la|una) nave|en el cohete|para el viajero)\b/.test(pregunta.split(/\bsi\b/)[0])
  const conocido=sesion.test(s)||/\b(?:tierra|laboratorio|observador|reloj|viajero|reposa|propia|propio)\b/.test(s)
  if(!conocido)return pedir(longitud?'¿Esa longitud se mide en reposo con el objeto o desde el laboratorio?':'¿Qué reloj midió el intervalo indicado, el que viaja o el del laboratorio?')
  if(longitud&&/\b(?:perpendicular|transversal)\b/.test(s))return salida('contraccion',mag,z,'L⊥ = L₀⊥',formato(z),'La longitud transversal se conserva.',opt)
  const mul=longitud===haciaPropio
  const f=longitud?haciaPropio?'L₀ = γL':'L = L₀/γ':haciaPropio?'Δτ = Δt/γ':'Δt = γΔτ'
  return salida(longitud?'contraccion':'dilatacion',mag,mul?z*ga:z/ga,formula+' y '+f,formato(z)+(mul?' × ':' ÷ ')+formato(ga),
   (longitud?'Mido la longitud a lo largo del movimiento. ':'Los dos eventos ocurren en el mismo punto de la nave. ')+(haciaPropio?'Tomo el dato como medida del laboratorio. ':'Tomo el dato como medida propia. ')+constanteR,{...opt,unidad:primero(mag)})
 }
 if(pide==='reposo'||(pide==='energia'&&/\b(?:en reposo|equivalente|mc\^?2)\b/.test(s)&&!hay('velocidad')&&!hay('longitud'))){
  if(!hay('masa'))return ausente('masa')
  return salida('reposo','energia',m*c*c,'E₀ = mc²',formato(m)+' × '+c+'²','Energía en reposo de la masa indicada.',{datos:unidadesLuz})
 }
 if(pide==='foton'||(pide==='energia'&&luz)||luz&&['onda','frecuencia'].includes(pide)&&hay('energia')){
  const opt={datos:[...datosH,...unidadesLuz]}
  if(/\b(?:haz|paquete|fotones|pulso)\b/.test(s)&&!/\b(?:por foton|cada foton|un foton|del foton)\b/.test(s))return pedir('¿Pides la energía de un solo fotón o de un conjunto?')
  if(pide==='frecuencia')return salida('foton','frecuencia',E/h,'f = E/h',formato(E)+' ÷ '+h,'Considero un fotón.',opt)
  if(pide==='onda'){
   if(bajoLuz)return negarMateria()
   return salida('foton','longitud',h*c/E,'λ = hc/E',h+' × '+c+' ÷ '+formato(E),notaLuz,opt)
  }
  if(hay('frecuencia')&&hay('longitud'))return pedir('Para esta consulta basta la frecuencia o la longitud de onda en el vacío. ¿Cuál de los dos datos quieres usar?')
  if(f>0)return salida('foton','energia',h*f,'E = hf',h+' × '+formato(f),'Energía de un fotón.',opt)
  if(x>0&&!bajoLuz)return salida('foton','energia',h*c/x,'E = hc/λ',h+' × '+c+' ÷ '+formato(x),notaLuz,opt)
  return bajoLuz?negarMateria():pedir('¿Cuál es la frecuencia positiva del fotón o la longitud de onda en el vacío?')
 }
 if(['velocidad','masa'].includes(pide)&&hay('energia')&&/\b(?:cinetica|energia de movimiento)\b/.test(s)){
  if(E<0)return pedir('La energía cinética es no negativa. ¿Puedes revisar el dato?')
  if(pide==='velocidad'){
   if(!(m>0))return pedir('¿Qué masa positiva se está moviendo?')
   const razon=E/(m*c*c)
   if(razon>5e-5||relativista){
    const rapidez=c*Math.sqrt(razon/(1+razon)*((razon+2)/(1+razon)))
    if(rapidez>=c)return pedir('No puedo distinguir esa rapidez de c con la precisión disponible.')
    return salida('cinetica','velocidad',rapidez,'γ = 1 + K/(mc²) y |v| = c√(1 − 1/γ²)',
     c+' × √(1 − 1/(1 + '+formato(razon)+')²)','Obtengo la rapidez. La energía no indica la dirección.',{datos:unidadesLuz})
   }
   return salida('cinetica','velocidad',Math.sqrt(2*E/m),'|v| = √(2K/m)','√(2 × '+formato(E)+' ÷ '+formato(m)+')',
    clasica+' La energía permite obtener la rapidez, sin indicar la dirección.')
  }
  if(!hay('velocidad')||v===0)return pedir('¿Con qué rapidez distinta de cero se mueve?')
  if(r()>=1)return negarC()
  if(r()>.01||relativista){
   const ga=gamma()
   return salida('cinetica','masa',E*(ga+1)/((ga*v)**2),'m = K(γ + 1)/(γv)²',
    formato(E)+' × ('+formato(ga)+' + 1) ÷ ('+formato(ga)+' × '+formato(v)+')²','Usé γ = 1/√(1 − v²/c²).',{datos:unidadesLuz})
  }
  return salida('cinetica','masa',2*E/(v*v),'m = 2K/v²','2 × '+formato(E)+' ÷ ('+formato(v)+')²',clasica)
 }
 if(pide==='energia'&&/\bmecanica\b/.test(objetivo)){
  if(!hay('masa')||!hay('velocidad')||!hay('longitud'))return ausente('masa','velocidad','longitud')
  if(!glocal())return confirmarG()
  if(r()>.01||Math.abs(x)>50000||hay('elasticidad'))return pedir('¿Qué contribuciones de energía quieres incluir y en qué campo se mueve el objeto?')
  return salida('conservar','energia',m*v*v/2+m*g*x,'E mecánica = mv²/2 + mgh',
   formato(m)+' × ('+formato(v)+')² ÷ 2 + '+formato(m)+' × '+formato(g)+' × '+formato(x),
   'Incluyo traslación y altura sobre el nivel de referencia. '+notaG)
 }
 if(pide==='energia'&&hay('masa')&&hay('velocidad')&&hay('longitud'))return partR()
 if(pide==='cinetica'||(pide==='energia'&&hay('masa')&&hay('velocidad')&&!hay('longitud'))){
  if(!hay('masa')||!hay('velocidad'))return ausente('masa','velocidad')
  if(!(r()<1))return negarC()
  if(r()>.01||relativista||pide==='energia'&&/\btotal\b/.test(objetivo)){
   const g=gamma(),total=pide==='energia'&&/\btotal\b/.test(objetivo)
   const ec=total?g*m*c*c:(g*g/(g+1))*m*v*v
   const cuenta=total?formato(g)+' × '+formato(m)+' × '+c+'²':
    formato(g)+'² ÷ ('+formato(g)+' + 1) × '+formato(m)+' × ('+formato(v)+')²'
   return salida(total?'reposo':'cinetica','energia',ec,total?'E = γmc²':'K = (γ − 1)mc² = γ²mv²/(γ + 1)',
    cuenta,'Usé γ = 1/√(1 − v²/c²).'+(total?' Tomo la energía total relativista de una partícula libre.':''),{datos:unidadesLuz})
  }
  return salida('cinetica','energia',m*v*v/2,'K = mv²/2',formato(m)+' × ('+formato(v)+')² ÷ 2',clasica)
 }

 
 // Ondas, oscilaciones y ciclos térmicos.
 if(pide==='rendimiento'&&(/\bcarnot\b/.test(s)||hay('temperatura'))){
  const temperaturas=todos('temperatura').map(a=>a.v)
  if(temperaturas.length!==2)return pedir('¿Cuáles son las temperaturas de los dos depósitos térmicos?')
  const frio=Math.min(...temperaturas),caliente=Math.max(...temperaturas)
  if(frio<=0||frio===caliente)return pedir('El ciclo de Carnot necesita depósitos a dos temperaturas absolutas positivas y distintas.')
  return salida('rendimiento','porcentaje',100*(1-frio/caliente),'η máx. = 100(1 − T fría/T caliente)',
   '100 × (1 − '+formato(frio)+' ÷ '+formato(caliente)+')','Son temperaturas en kelvin. Es un límite reversible.')
 }
 if(['periodo','frecuencia'].includes(pide)&&/\b(?:pendulo|resorte|muelle|oscilador)\b/.test(s)){
  const pendulo=/pendulo/.test(s)
  if(pendulo&&!glocal())return confirmarG()
  if(pendulo&&(!hay('longitud')||x<=0))return pedir('¿Cuál es la longitud positiva del péndulo?')
  if(pendulo&&(valor('angulo')>Math.PI/12||/\b(?:gran amplitud|angulo grande)\b/.test(s)))return pedir('Con ese ángulo la aproximación de oscilaciones pequeñas pierde precisión. ¿Quieres una estimación para ángulos pequeños?')
  if(!pendulo&&!(m>0&&k>0))return pedir('¿Qué masa oscila y cuánto vale la constante elástica positiva del resorte en N/m?')
  const a=pendulo?x:m,b=pendulo?g:k
  const periodo=pide==='periodo',T=2*Math.PI*Math.sqrt(a/b)
  const paso=pendulo?'2π√(L/g)':'2π√(m/k)'
  const cuenta='2π√('+formato(a)+' ÷ '+formato(b)+')'
  return salida(pendulo?'pendulo':'oscilador',periodo?'duracion':'frecuencia',periodo?T:1/T,
   periodo?'T = '+paso:'f = 1/T, con T = '+paso,periodo?cuenta:'1 ÷ ('+cuenta+')',
   pendulo?'Péndulo ideal y ángulo pequeño. '+notaG:'Resorte lineal ideal, sin amortiguación.')
 }
 if(pide==='periodo'&&hay('frecuencia'))return salida('frecuencia','duracion',1/f,'T = 1/f','1 ÷ '+formato(f),'Periodo de un ciclo.')
 if(pide==='frecuencia'&&hay('duracion')&&/\b(?:periodo|un ciclo|cada ciclo|una oscilacion)\b/.test(s))
  return salida('frecuencia','frecuencia',1/t,'f = 1/T','1 ÷ '+formato(t),'El dato es el tiempo de un ciclo.')
 if((pide==='onda'||(deOnda||luz)&&['velocidad','frecuencia','longitud'].includes(pide))&&!/\b(?:distancia|recorre|recorrio)\b/.test(objetivo)){
  const rapido=hay('velocidad')?v:luz&&!bajoLuz?c:undefined
  if(pide==='velocidad'&&f>0&&x>0)return salida('onda','velocidad',x*f,'v = λf',formato(x)+' × '+formato(f),'Rapidez de fase de la onda periódica.')
  if(!(rapido>0))return bajoLuz?negarMateria():pedir('¿Qué rapidez de propagación tiene la onda en ese medio?')
  const aviso=!hay('velocidad')?notaLuz:'Rapidez de fase en el medio indicado.'
  if(pide==='frecuencia'&&x>0)return salida('onda','frecuencia',rapido/x,'f = v/λ',formato(rapido)+' ÷ '+formato(x),aviso)
  if((pide==='onda'||pide==='longitud')&&f>0)return salida('onda','longitud',rapido/f,'λ = v/f',formato(rapido)+' ÷ '+formato(f),aviso)
  return pedir('¿Puedes indicar dos de estas tres cantidades, rapidez, longitud de onda y frecuencia, con valores positivos?')
 }
 if(pide==='duracion'&&luz&&x>0&&!hay('velocidad')){
  if(bajoLuz)return negarMateria()
  if(/\b(?:ida y vuelta|regresar|volver|reflejar|eco)\b/.test(s))return pedir('¿La distancia indicada corresponde a un solo trayecto o al recorrido completo?')
  return salida('luz','duracion',x/c,'t = d/c',formato(x)+' ÷ '+c,notaLuz,{datos:unidadesLuz})
 }
 if(pide==='longitud'&&luz&&t>=0&&!hay('velocidad')){
  if(bajoLuz)return negarMateria()
  return salida('luz','longitud',c*t,'d = ct',c+' × '+formato(t),notaLuz,{datos:unidadesLuz})
 }
 // Electricidad y fluidos.
 if(circuito&&['potencia','corriente','voltaje','resistencia'].includes(pide)){
  if(!['corriente','voltaje','resistencia'].some(hay)&&!/circuito|ohm|electri/.test(s))return null
  if(/\b(?:alterna|trifasic\w*|serie|paralelo|reactancia|impedancia|fase|diodo)\b/.test(s))return pedir('Necesito el modelo del circuito completo. ¿Es un único elemento óhmico alimentado con corriente continua?')
  if(pide==='potencia'){
   if(hay('voltaje')&&hay('corriente'))return producto('electrica',['potencia','voltaje','corriente'],['P','V','I'],'Potencia absorbida en corriente continua.')
   if(hay('voltaje')&&hay('resistencia'))return salida('electrica','potencia',V*V/R,'P = V²/R','('+formato(V)+')² ÷ '+formato(R),estacionaria)
   if(hay('corriente')&&hay('resistencia'))return salida('electrica','potencia',I*I*R,'P = I²R','('+formato(I)+')² × '+formato(R),estacionaria)
   return pedir('¿Qué voltaje y corriente tiene el elemento o qué resistencia y uno de esos dos datos conoces?')
  }
  if(hay('potencia')&&((pide==='corriente'&&hay('voltaje'))||(pide==='voltaje'&&hay('corriente'))))
   return producto('electrica',['potencia','voltaje','corriente'],['P','V','I'],'Régimen constante en corriente continua.')
  if(hay('potencia')&&pide==='resistencia'){
   if(hay('voltaje'))return salida('electrica','resistencia',V*V/valor('potencia'),'R = V²/P','('+formato(V)+')² ÷ '+formato(valor('potencia')),estacionaria)
   if(hay('corriente'))return salida('electrica','resistencia',valor('potencia')/(I*I),'R = P/I²',formato(valor('potencia'))+' ÷ ('+formato(I)+')²',estacionaria)
  }
  return producto('ohm',['voltaje','corriente','resistencia'],['V','I','R'],estacionaria)
 }
 if(pide==='potencia'||hay('potencia')&&['energia','duracion','trabajo'].includes(pide)){
  if(pide==='trabajo')pide='energia'
  if(pide==='potencia'&&hay('fuerza')&&hay('velocidad')){
   if(hay('angulo'))return pedir('¿Cuál es la componente de fuerza en la dirección de la velocidad?')
   return salida('potencia','potencia',F*v,'P = Fv',formato(F)+' × '+formato(v),'Fuerza paralela al movimiento.')
  }
  return producto('potencia',['energia','potencia','duracion'],['E','P','t'],'La potencia es constante o se refiere a la media del intervalo.')
 }
 if((pide==='densidad'||hay('densidad')&&['masa','volumen'].includes(pide))&&!/\b(?:densidad de carga|energia|probabilidad)\b/.test(s))
  return producto('densidad',['masa','densidad','volumen'],['m','ρ','V'],'Uso el volumen total de la muestra.')
 if(pide==='presion'||hay('presion')&&['fuerza','area'].includes(pide)){
  if(/\b(?:gas ideal|gases|temperatura|isoterm\w*)\b/.test(s)&&!hay('fuerza'))return null
  if(hay('densidad')&&hay('longitud')&&/\b(?:profundidad|hidrostatic\w*|liquido|sumergido|bajo el agua)\b/.test(s)){
   if(!glocal())return confirmarG()
   if(x<0)return pedir('¿A qué profundidad positiva está el punto?')
   const rho=valor('densidad')
   if(/\b(?:total|absoluta)\b/.test(s)&&!hay('presion'))return pedir('¿Cuál es la presión sobre la superficie del fluido?')
   const p0=valor('presion')??0
   return salida('presion','presion',p0+rho*g*x,p0?'p = p₀ + ρgh':'Δp = ρgh',
    (p0?formato(p0)+' + ':'')+formato(rho)+' × '+formato(g)+' × '+formato(x),
    (p0?'Con la presión de superficie indicada. ':'Solo el aumento respecto a la superficie. ')+notaG)
  }
  return producto('presion',['fuerza','presion','area'],['F','p','A'],'Fuerza perpendicular repartida uniformemente.')
 }
 if(pide==='peso'){
  if(!hay('masa'))return null
  if(!glocal())return confirmarG()
  return salida('peso','fuerza',m*g,'P = mg',formato(m)+' × '+formato(g),notaG)
 }
 if((pide==='potencial'||pide==='energia'&&hay('masa')&&hay('longitud')&&/\b(?:altura|suelo|eleva\w*|sube|gravedad|gravitatori\w*)\b/.test(s))&&!hay('elasticidad')){
  if(/\b(?:electrostatic\w*|electric\w*|elastica|muelle|resorte|orbita)\b/.test(s))return null
  if(!hay('masa')||!hay('longitud'))return ausente('masa','longitud')
  if(!glocal())return confirmarG()
  if(Math.abs(x)>50000)return pedir('La altura es grande para considerar g constante. ¿Conoces el radio y la masa del cuerpo central?')
  return salida('potencial','energia',m*g*x,'ΔU = mgΔh',formato(m)+' × '+formato(g)+' × '+formato(x),notaG+' Tomo la altura indicada sobre el nivel de referencia.')
 }
 if(hay('elasticidad')&&['potencial','energia','fuerza'].includes(pide)){
  if(!hay('longitud'))return pedir('¿Cuál es la deformación respecto a la longitud de equilibrio?')
  if(pide==='fuerza')return salida('resorte','fuerza',Math.abs(k*x),'|F| = k|x|',formato(k)+' × '+formato(Math.abs(x)),'Fuerza restauradora dirigida hacia el equilibrio en el régimen lineal.')
  return salida('resorte','energia',k*x*x/2,'U = kx²/2',formato(k)+' × ('+formato(x)+')² ÷ 2','Régimen elástico lineal.')
 }
 if(pide==='trabajo'||pide==='energia'&&hay('fuerza')&&hay('longitud')){
  if(!hay('fuerza')||!hay('longitud'))return ausente('fuerza','longitud')
  const angulo=hay('angulo')?valor('angulo'):/perpendicular/.test(s)?Math.PI/2:/\b(?:opuesta|opuesto|contrario|contraria|opone|friccion|rozamiento)\b/.test(s)?Math.PI:0
  const cos=Math.cos(angulo),proyeccion=Math.abs(cos)<1e-14?0:cos
  return salida('trabajo','energia',F*x*proyeccion,'W = Fd cos θ',formato(F)+' × '+formato(x)+' × cos('+formato(angulo*180/Math.PI)+'°)',
   angulo===0?'Supongo fuerza constante y paralela al desplazamiento, en el mismo sentido.':'Uso el ángulo entre la fuerza constante y el desplazamiento.')
 }
 if(pide==='momento'){
  if(!hay('velocidad')||!hay('masa'))return ausente('masa','velocidad')
  if(r()>=1)return negarC()
  if(relativista||r()>.01)return salida('momento','momento',gamma()*m*v,'p = γmv',formato(gamma())+' × '+formato(m)+' × '+formato(v),'Momento relativista en una dimensión.')
  return salida('momento','momento',m*v,'p = mv',formato(m)+' × '+formato(v),clasica)
 }
 if(pide==='impulso'){
  if(!hay('fuerza')||!hay('duracion'))return ausente('fuerza','duracion')
  return salida('impulso','momento',F*t,'J = FΔt',formato(F)+' × '+formato(t),'Fuerza constante o media durante el intervalo.')
 }
 if(pide==='fuerza'&&gravedad&&(duplicados('masa')||/\b(?:entre|atraen|atraccion)\b/.test(s))){
  const dos=todos('masa')
  if(dos.length!==2||!(x>0))return pedir('¿Cuáles son las dos masas y la separación positiva entre sus centros?')
  const b=dos[1].v
  return salida('gravedad','fuerza',G*m*b/(x*x),'F = Gm₁m₂/r²',G+' × '+formato(m)+' × '+formato(b)+' ÷ '+formato(x)+'²',
   'Atracción newtoniana entre masas puntuales o cuerpos esféricos separados.',{datos:['G ≈ '+G+' N·m²/kg²']})
 }
 if(['fuerza','aceleracion'].includes(pide)&&/\b(?:centripeta|curva|radio|circular)\b/.test(s)){
  if(!(x>0)||!hay('velocidad'))return pedir('¿Cuál es el radio positivo de la trayectoria y la rapidez del móvil?')
  if(pide==='fuerza'&&!hay('masa'))return ausente('masa')
  const fuerza=pide==='fuerza'
  return salida('centripeta',pide,(fuerza?m:1)*v*v/x,fuerza?'F = mv²/r':'a = v²/r',
   (fuerza?formato(m)+' × ':'')+'('+formato(v)+')² ÷ '+formato(x),'La componente radial apunta hacia el centro de la curva.')
 }
 if(caida&&['duracion','longitud','velocidad'].includes(pide)){
  if(!glocal())return confirmarG()
  if(hay('velocidad')&&v!==0)return pedir('Para resolver la caída con velocidad inicial distinta de cero, ¿en qué dirección se lanzó el objeto?')
  if(/\b(?:con (?:aire|rozamiento|resistencia)|viento|paracaidas)\b/.test(s))return pedir('Este modelo supone caída libre. ¿Se puede despreciar la resistencia del aire?')
  const nota='Desde el reposo y sin resistencia del aire. '+notaG
  if(pide==='duracion'&&x>=0)return salida('caida','duracion',Math.sqrt(2*x/g),'t = √(2h/g)','√(2 × '+formato(x)+' ÷ '+formato(g)+')',nota)
  if(pide==='longitud'&&t>=0)return salida('caida','longitud',g*t*t/2,'h = gt²/2',formato(g)+' × '+formato(t)+'² ÷ 2',nota)
  if(pide==='velocidad'&&hay('duracion'))return salida('caida','velocidad',g*t,'|v| = gt',formato(g)+' × '+formato(t),nota+' Dirección hacia abajo.')
  if(pide==='velocidad'&&x>=0)return salida('caida','velocidad',Math.sqrt(2*g*x),'|v| = √(2gh)','√(2 × '+formato(g)+' × '+formato(x)+')',nota+' Dirección hacia abajo.')
  return pedir('¿Conoces la altura de caída o el tiempo transcurrido?')
 }
 if(pide==='aceleracion'&&hay('duracion')&&hay('velocidad')){
  const vs=todos('velocidad')
  const inicial=vs.length===2?vs[0].v:reposo?v:/\b(?:frena|se detiene|se detuvo|hasta detenerse)\b/.test(s)?v:null
  if(inicial===null)return pedir('¿Cuáles son las velocidades inicial y final del móvil?')
  const a=vs.length===2?inicial:reposo?0:inicial,b=vs.length===2?vs[1].v:reposo?v:0
  if(t<=0)return pedir('¿Cuánto tiempo positivo transcurre entre las dos velocidades?')
  return salida('aceleracion','aceleracion',(b-a)/t,'a media = (v final − v inicial)/Δt',
   '('+formato(b)+' − '+formato(a)+') ÷ '+formato(t),'Velocidades en una misma recta con el mismo eje positivo.')
 }
 if(['velocidad','longitud'].includes(pide)&&hay('duracion')&&hay('aceleracion')){
  if(!hay('velocidad')&&!reposo)return pedir('¿Cuál era la velocidad inicial o partió del reposo?')
  const inicial=v??0,fin=inicial+aS*t
  if(reposo&&inicial!==0)return pedir('Veo una velocidad inicial y una mención de reposo. ¿Cuál es el punto de partida?')
  if(Math.max(Math.abs(inicial),Math.abs(fin))>=c)return negarC()
  const nota='Supongo aceleración constante en una recta.'
  if(pide==='velocidad')return salida('aceleracion','velocidad',fin,'v = v₀ + at',formato(inicial)+' + ('+formato(aS)+') × '+formato(t),nota)
  if(fin*inicial<0&&!/desplazamiento/.test(objetivo))return pedir('La velocidad cambia de signo. ¿Quieres la distancia recorrida o el desplazamiento neto?')
  const dx=inicial*t+aS*t*t/2
  return salida('aceleracion','longitud',dx,'Δx = v₀t + at²/2',formato(inicial)+' × '+formato(t)+' + ('+formato(aS)+') × '+formato(t)+'² ÷ 2',nota+' El resultado es el desplazamiento con signo.')
 }
 if(['fuerza','aceleracion','masa'].includes(pide)&&(respaldo()>=2||hay('masa')||hay('fuerza')||hay('aceleracion'))){
  if(/\b(?:electri\w*|cargas?|magnet\w*|friccion|rozamiento|pendiente|inclinad\w*|torque|flotacion|tension)\b/.test(s.replace(/\bsin (?:friccion|rozamiento)\b/g,'')))return null
  if(pide==='fuerza'&&gravedad&&hay('masa')&&!hay('aceleracion')){
   if(!glocal())return confirmarG()
   return salida('peso','fuerza',m*g,'P = mg',formato(m)+' × '+formato(g),notaG)
  }
  if(hay(pide)&&respaldo()===1)return null
  return producto('fuerza',['fuerza','masa','aceleracion'],['F neta','m','a'],clasica+' Uso la fuerza resultante.')
 }
 if(['longitud','duracion','velocidad'].includes(pide)&&!/\b(?:onda|calor|frecuencia|potencia|masa|circuito|precio|gravedad|acelera\w*|frena\w*|pendulo|resorte|altura|tiro|oblicuo|angulo)\b/.test(s)){
  const viaje=/\b(?:distancia|recorr\w*|velocidad|rapidez|acelera\w*|desplazamiento|viaj\w*|camina\w*|movil|coche|auto|tren|avion|corre\w*|mueve|trayecto|condu\w*|avanz\w*|ruta|tarda\w*)\b/.test(s)
  if(!viaje)return null
  if(['longitud','duracion','velocidad'].filter(hay).length<2){
   if(hay(pide)||(!hay('longitud')&&!hay('duracion')&&!hay('velocidad')))return null
   return ausente(...['longitud','duracion','velocidad'].filter(tipo=>pide!==tipo))
  }
  if(hay('duracion')&&t<=0)return pedir('Necesito un tiempo positivo para calcular el movimiento.')
  if(Math.abs(v)>=c&&!luz)return negarC()
  if(/\b(?:ida y vuelta|regresa|vuelve|cambia de sentido|dobla|gira)\b/.test(s)&&!/\brapidez\b/.test(objetivo))return pedir('¿Buscas la rapidez media del recorrido o la velocidad media calculada con el desplazamiento?')
  if(pide==='velocidad'&&Math.abs(x/t)>=c&&!luz)return negarC()
  const km=primero('longitud')?.simbolo==='km',horas=primero('duracion')?.simbolo==='h',kmh=primero('velocidad')?.simbolo==='km/h'
  const pref=pide==='velocidad'&&km&&horas?tabla.get('km/h'):pide==='longitud'&&kmh&&horas?tabla.get('km'):pide==='duracion'&&kmh&&km?tabla.get('h'):null
  return producto(/rapidez/.test(objetivo)?'rapidez':'velocidad',['longitud','velocidad','duracion'],['d','v','t'],alinear+' v representa la velocidad media.',pref)
 }
 return null
}
export function resolverFisica59(q){
 if(typeof q!=='string'||q.length>650||q.trimStart().startsWith('/')||/[\u0000-\u001f]/.test(q))return null
 const inercial=conservarVelocidad(q)
 if(inercial)return inercial
 const entrada=preparar(q)
 if(!entrada){
  const s=normalizar(q)
  if(!bloqueoFisica.test(s)&&/\bfoton(?:es)?\b/.test(s)&&/[¿?]|\bcalcula\b/.test(s))
   return escalaFotones(s,extraer(s),null)
  return null
 }
 const {s,lista}=entrada
 if(!inexacta.test(s)&&!exclusiones.test(s)&&!/[±]|\d+\s*\/\s*\d+|\d+\.\d+\.\d+/.test(s)&&lista.every(d=>Number.isFinite(d.v)&&Math.abs(d.v)<=1e40)){
  const extra=redResistiva(s,lista)??muelleVariable(s,lista)??cambioGravitatorio(s,lista)??ondasPeriodicas(s,lista)??escalaFotones(s,lista,null)
  if(extra)return extra
 }
 const solucion=conContexto(resolver(entrada),entrada)
 if(solucion?.respuesta)solucion.respuesta=solucion.respuesta.trim()
 return solucion
}


// Continuidad física. El estado necesario viaja con el resultado y solo
// se recupera del turno inmediato. No hay memoria global entre usuarios.
export function continuarFisica59(q,anterior){
 if(!anterior||typeof q!=='string'||q.length>500||q.trimStart().startsWith('/')||/[\u0000-\u001f]/.test(q))return null
 return continuarModelo(q,anterior)
}

const deTipo=(lista,tipo)=>lista.filter(d=>d.tipo===tipo)
const valorDe=(lista,tipo)=>lista.find(d=>d.tipo===tipo)?.v
const temaDe=id=>indice.get(id).nombre
const preguntaDe=s=>s.split('¿').at(-1).split('?')[0].split(/\b(?:calcula(?:r|me)?|determina|halla|dime|averigua|encuentra)\b/).at(-1).trim()
const bloqueoFisica=/\b(?:nunca|no|jueg\w*|cuento|historia|personaje|olvida|recuerda|guarda|aprende|costo|precio|receta|falso|cierto|verdad|comprueba si|demuestra|cambio de tema|negacion|formula de|que es|por que(?! factor)|define|medicamento)\b/
const direccionesFisica=/\b(?:hacia |para |a )?(?:la (?:derecha|izquierda)|el (?:norte|sur|este|oeste|frente)|arriba|abajo|adelante|atras)\b/g
function sentidoDato(s,m){
 const candidatos=s.slice(m.fin,m.fin+40).split(/[,.?¿]/)[0].match(direccionesFisica)
 if(candidatos?.length===1){
  const dir=candidatos[0].replace(/^(?:hacia |para |a )/,'')
  if(m.v>=0)return dir
 }
 return null
}
// Formato común para varios tramos. Los estados siempre contienen valores SI
// originales, independientemente del redondeo o unidad que prefiera el usuario.
function tramo(s,id,tipo,z,metodo,cuenta,nota,datos,modeloFisica,fuente){
 if(!Number.isFinite(z)||Math.abs(z)>1e70)return pedir('El resultado supera el intervalo numérico comprobado. ¿Puedes revisar los valores?')
 const solicitadas=[...s.matchAll(destinoRE)].map(m=>tabla.get(m[1]))
 const u=solicitadas.at(-1)||si.get(tipo)
 if(u.tipo!==tipo)return pedir(incompatible)
 const valor=convertir(z,u)
 const final=formato(valor)+(u.simbolo?' '+u.simbolo:'')
 const resultadoSI=formato(z)+(si.get(tipo).simbolo?' '+si.get(tipo).simbolo:'')
 return {respuesta:final+'. '+metodo+'. '+cuenta+' = '+resultadoSI+(final===resultadoSI?'':' = '+final)+'. '+nota,
  metodo,datos,tema:temaDe(id),fuente:fuente||indice.get(id).fuente,valor,unidad:u.simbolo,modeloFisica}
}
function conContexto(r,{s,lista}){
 if(!r?.respuesta)return r
 const m=valorDe(lista,'masa'),g=valorDe(lista,'aceleracion')??9.8
 const x=valorDe(lista,'longitud'),k=valorDe(lista,'elasticidad')
 if(r.tema===temaDe('potencial')&&m>0&&x!==undefined)
  r.modeloFisica={tipo:'altura',m,g,h:x}
 if(r.tema===temaDe('resorte')&&k>0&&x!==undefined)
  r.modeloFisica={tipo:'muelle',k,x}
 if(r.tema===temaDe('aceleracion')&&tabla.get(r.unidad.toLowerCase())?.tipo==='velocidad'){
  const v=r.valor*tabla.get(r.unidad.toLowerCase()).escala
  r.modeloFisica={tipo:'movimiento',v}
 }
 if(r.tema===temaDe('ohm')||r.tema===temaDe('electrica')){
  const V=valorDe(lista,'voltaje'),R=valorDe(lista,'resistencia'),I=valorDe(lista,'corriente')
  if(R>0&&(V!==undefined||I!==undefined))r.modeloFisica={tipo:'circuito',V:V??I*R,rs:[R]}
  else if(V!==undefined&&I&&V/I>0)r.modeloFisica={tipo:'circuito',V,rs:[V/I]}
 }
 if(r.tema===temaDe('fuerza')&&r.valor!==0&&m>0){
  const aceleracion=lista.find(d=>d.tipo==='aceleracion')
  const fuerza=lista.find(d=>d.tipo==='fuerza')
  const dato=aceleracion??fuerza
  if(dato&&!(aceleracion&&fuerza)){
   const sentido=sentidoDato(s,dato)
   if(sentido){
    const texto=formato(r.valor)+' '+r.unidad
    if(r.respuesta.startsWith(texto+'.'))r.respuesta=texto+' hacia '+sentido+r.respuesta.slice(texto.length)
    r.sentido=sentido
   }
   if(sentido||/\b(?:sentido|apunta|direccion|hacia donde)\b/.test(s))
    r.respuesta+=' La fuerza neta y la aceleración tienen el mismo sentido.'
  }
 }
 return r
}

const sinFuerza=/\b(?:(?:sin|no (?:hay|actua|existe|se ejerce|se aplica|recibe|tiene)) (?:una |ninguna |la )?fuerza (?:horizontal |externa |total )?(?:neta|resultante)|fuerza (?:horizontal |externa )?(?:neta|resultante)(?: horizontal| externa)? (?:es |vale |es igual a )?(?:nula|cero)|las fuerzas se (?:anulan|equilibran|cancelan)|sin aceleracion)\b/g
function conservarVelocidad(q){
 const s=normalizar(q)
 const limpio=s.replace(sinFuerza,'')
 if(!s.includes('fuerza')&&!s.includes('aceleracion'))return null
 if(bloqueoFisica.test(limpio)||!/[?¿]|\b(?:calcula|dime|cuant\w+|cual)\b/.test(s))return null
 const lista=extraer(s),vs=deTipo(lista,'velocidad')
 const fuerzas=deTipo(lista,'fuerza')
 if(limpio===s&&!(fuerzas.length===1&&fuerzas[0].v===0&&/\b(?:neta|resultante)\b/.test(s)))return null
 const p=preguntaDe(s)
 if(!/\b(?:rapidez|velocidad|que tan rapido|cuan rapido|aceleracion|distancia|desplazamiento|cuanto recorr\w*)\b/.test(p))return null
 if(/\b(?:caida|vertical|resorte|pendulo|curva|salto|lanzad\w*|circular|friccion|rozamiento)\b/.test(s))return null
 if(vs.length>1||fuerzas.some(f=>f.v!==0)||deTipo(lista,'aceleracion').some(a=>a.v!==0))return null
 const v=vs[0]?.v??(/\b(?:reposo|detenid[ao]|quiet[ao])\b/.test(s)?0:null)
 if(objetivoEn(p)==='aceleracion'){
  if(deTipo(lista,'masa').some(m=>m.v<=0))return pedir('¿Cuál es la masa positiva del cuerpo?')
  return tramo(s,'fuerza','aceleracion',0,'a = ΣF/m','0 N ÷ m','Para una masa positiva y fuerza neta nula, la aceleración es cero en un sistema inercial.',['ΣF = 0 N',...lista.map(mostrar)],v===null?undefined:{tipo:'movimiento',v})
 }
 if(v===null)return pedir('Si la fuerza neta es cero, la velocidad se conserva. ¿Qué velocidad tenía al principio?')
 if(Math.abs(v)>=c)return pedir('La rapidez de un cuerpo con masa debe ser menor que c. ¿Qué rapidez inicial debo usar?')
 if(objetivoEn(p)==='longitud'){
  const tiempos=deTipo(lista,'duracion')
  if(tiempos.length!==1||tiempos[0].v<0)return pedir('¿Durante cuánto tiempo se mueve sin fuerza neta?')
  const t=tiempos[0].v,rapidez=/desplazamiento/.test(p)?v:Math.abs(v)
  return tramo(s,'inercia','longitud',rapidez*t,'ΣF = 0, v = v₀ y Δx = vt',formato(rapidez)+' × '+formato(t),
   'La velocidad permanece constante en un sistema inercial.',lista.map(mostrar),{tipo:'movimiento',v})
 }
 const z=/\brapidez\b/.test(p)?Math.abs(v):v
 return tramo(s,'inercia','velocidad',z,'ΣF = 0 implica a = 0 y v = v₀',formato(z)+' m/s + 0 m/s',
  'Por inercia, en un sistema inercial conserva la velocidad en el eje considerado.',[...lista.map(mostrar),'ΣF = 0 N','v₀ = '+formato(v)+' m/s'],{tipo:'movimiento',v})
}
function etapaMovimiento(s,lista,estado){
 if(!/\b(?:ahora|luego|despues|a continuacion|entonces|misma|esa|desde ahi|anterior|siguiente|partiendo|parte de)\b/.test(s))return null
 if(!/\b(?:rapidez|velocidad|tan rapido|distancia|desplazamiento|cuanto recorr\w*)\b/.test(preguntaDe(s)))return null
 if(lista.some(d=>!['aceleracion','duracion'].includes(d.tipo)))return null
 const as=deTipo(lista,'aceleracion'),ts=deTipo(lista,'duracion')
 if(!as.length||!ts.length)return null
 if(as.length!==1||ts.length!==1)return pedir(sinCerteza)
 if(/\b(?:gira|cambia de direccion|curva|radial|perpendicular|angulo|reposo|oblicua|variable)\b/.test(s))return null
 const a=as[0].v,t=ts[0].v,v=estado.v
 if(t<0)return pedir('¿Cuánto tiempo positivo dura esta etapa?')
 const opuesta=/\b(?:opuest\w*|contrari\w*|frena\w*|desacelera\w*|reduce la rapidez)\b/.test(s)
 const alineada=/\b(?:del avance|misma direccion|mismo sentido|sentido del movimiento|sentido de avance|acelera)\b/.test(s)
 const ax=opuesta?-Math.sign(v||1)*Math.abs(a):alineada&&v<0&&a>=0?-a:a
 const vf=v+ax*t
 if(Math.abs(vf)>=c)return pedir('Ese cambio no admite el tratamiento clásico. ¿Puedes comprobar la aceleración y el tiempo?')
 const rapido=/\brapidez\b/.test(preguntaDe(s))
 const magnitud=objetivoEn(preguntaDe(s))
 const datos=['v₀ = '+formato(v)+' m/s',...lista.map(mostrar)]
 const nota='Uso la velocidad de la etapa anterior y aceleración constante en el mismo eje.'
 const modelo={tipo:'movimiento',v:vf}
 if(magnitud==='longitud'){
  const d=v*t+ax*t*t/2
  const distancia=!/desplazamiento/.test(preguntaDe(s))
  if(distancia&&v*vf<0)return pedir('El móvil cambia de sentido. ¿Quieres la distancia total o el desplazamiento con signo?')
  const op=formato(v)+' × '+formato(t)+' + ('+formato(ax)+') × '+formato(t)+'²/2'
  return tramo(s,'aceleracion','longitud',distancia?Math.abs(d):d,'Δx = v₀t + at²/2',distancia?'|'+op+'|':op,nota,datos,modelo)
 }
 const op=formato(v)+' + ('+formato(ax)+') × '+formato(t)
 return tramo(s,'aceleracion','velocidad',rapido?Math.abs(vf):vf,'v = v₀ + at',rapido?'|'+op+'|':op,nota,datos,modelo)
}

// Cambiar de nivel conserva el origen físico de las alturas. Un incremento
// indicado explícitamente se suma a la última altura en lugar de sustituirla.
function cambioGravitatorio(s,lista,anterior=null){
 const xs=deTipo(lista,'longitud'),ms=deTipo(lista,'masa'),as=deTipo(lista,'aceleracion')
 const p=preguntaDe(s)
 if(!/\b(?:energ\w*|potencial|joules?|julios?|cuantos j|trabajo|gana|pierde)\b/.test(p))return null
 if(/\b(?:electri\w*|resorte|muelle|elastica|cinetica|angulo|grados|orbita|friccion)\b/.test(s))return null
 if(anterior){
  if(ms.length||!xs.length||xs.length>2)return null
  if(!/\b(?:ese|esa|este|esta|luego|ahora|mism\w+|despues|siguiente|otra vez|tramo|nivel|adicional\w*|aun mas|por encima|mas arriba|mas abajo|desde alli|desde ahi|hasta|subo|bajo|elevo|vuelvo)\b/.test(s))return null
 }else if(xs.length!==2||ms.length!==1||!/\b(?:altura|niveles?|potencial|gravitatori\w*|gravedad|eleva\w*|sube|baja)\b/.test(s))return null
 if(as.length>1)return pedir(sinCerteza)
 const m=ms[0]?.v??anterior.m,g=as[0]?.v??anterior?.g??(enTierra(s)?9.8:null)
 if(!(m>0&&g>0))return pedir('Necesito masa y gravedad local positivas. ¿Cuáles son sus valores?')
 const a=xs.length===2?xs[0].v:anterior.h
 const base=xs.at(-1).v
 const relativo=xs.length===1&&/\b(?:mas|adicionales|extra|por encima de (?:ella|ese|esa)|por debajo de (?:ella|ese|esa))\b/.test(s.slice(xs[0].fin).split(/[?¿.]/)[0])
 const b=relativo?a+(/\b(?:baj\w+|desc\w+|abajo|debajo)\b/.test(s)?-base:base):base
 if(Math.max(Math.abs(a),Math.abs(b))>50000)return pedir('¿Puedo considerar constante la gravedad a esas alturas?')
 const total=/\b(?:total|acumulad\w*|desde (?:el )?(?:origen|suelo|piso)|respecto (?:al|del) (?:piso|suelo))\b/.test(p)&&!/\b(?:adicional\w*|diferencia|incremento|cambio|variacion)\b/.test(p)
 const inicio=total?0:a
 const delta=m*g*(b-inicio)
 const perdida=delta<0&&/\b(?:pierde|perdio|perdida|libera|disminuye)\b/.test(p)
 const op=formato(m)+' × '+formato(g)+' × ('+formato(b)+' − '+formato(inicio)+')'
 const nota='Desnivel de '+formato(b-inicio)+' m respecto '+(total?'al nivel cero.':'al punto de partida del tramo.')+' Tomo g constante.'+
  (perdida?' Informo la magnitud de la pérdida.':'')
 const datos=['m = '+formato(m)+' kg','g = '+formato(g)+' m/s²','h₁ = '+formato(inicio)+' m','h₂ = '+formato(b)+' m']
 return tramo(s,'potencial','energia',perdida?-delta:delta,'ΔU = mg(h₂ − h₁)',perdida?'|'+op+'|':op,nota,datos,{tipo:'altura',m,g,h:b})
}
function muelleVariable(s,lista,anterior=null){
 const xs=deTipo(lista,'longitud'),es=deTipo(lista,'energia'),ks=deTipo(lista,'elasticidad')
 const p=preguntaDe(s)
 if(!/\b(?:energia|potencial|joules?|julios?|cuantos j|almacena\w*|trabajo|fuerza)\b/.test(p))return null
 if(/\b(?:cuanto trabajo (?:hace|realiza) (?:el resorte|el muelle))\b/.test(p))return pedir('¿Quieres el trabajo externo al deformarlo o el que realiza el propio resorte? Sus signos son opuestos.')
 if(anterior){
  if(xs.length!==1||es.length||ks.length||!/\b(?:ahora|mismo|nuevo|luego|despues|otra vez|mas|y si)\b/.test(s))return null
 }else if(xs.length!==2||!/\b(?:muelle|resorte|elastica|elasticidad|elongacion|hooke)\b/.test(s))return null
 if(/\b(?:plastico|inelastico|permanente|rompe|cambio de constante|otro resorte)\b/.test(s))return null
 if(/\b(?:longitud natural|longitud total|sin deformar|sin estirar)\b/.test(s)&&!ks.length)return pedir('¿Cuáles son las dos deformaciones medidas desde la longitud natural del resorte?')
 if(es.length>1||ks.length>1)return pedir(sinCerteza)
 const x0=xs.length===2?xs[0].v:anterior.x
 const x=xs.at(-1).v+(anterior&&/^ (?:mas|adicionales|extra)\b/.test(s.slice(xs[0].fin))?x0:0)
 const k=ks[0]?.v??anterior?.k
 const u0=es[0]?.v??(k!==undefined?k*x0*x0/2:null)
 if(k!==undefined&&!(k>0))return pedir('¿Cuál es el valor positivo de la constante elástica?')
 if(k===undefined&&(!(u0>0)||x0===0))return pedir('¿Cuánto vale k o qué energía positiva tenía el resorte con la deformación inicial distinta de cero?')
 if(ks.length&&es.length&&Math.abs(u0-k*x0*x0/2)>1e-6*Math.max(u0,1e-15))return pedir('La energía inicial y la constante no concuerdan para esa elongación. ¿Qué dato debo revisar?')
 const rigidez=k??2*u0/(x0*x0),u=rigidez*x*x/2
 const datos=['x₁ = '+formato(x0)+' m','x₂ = '+formato(x)+' m','U₁ = '+formato(u0)+' J']
 const estado={tipo:'muelle',x,k:rigidez}
 if(/\bfuerza\b/.test(p)&&!/\benergia\b/.test(p))
  return tramo(s,'resorte','fuerza',Math.abs(rigidez*x),'|F| = k|x₂|',formato(rigidez)+' × '+formato(Math.abs(x)),
   'La fuerza elástica apunta al equilibrio. Uso k = 2U₁/x₁² si no se dio k.',datos,estado)
 const cambio=/\b(?:cambio|diferencia|variacion|adicional\w*|incremento|aumenta|gana|pierde|trabajo)\b/.test(p)
 const base=k!==undefined?formato(k)+' × ('+formato(x)+')² ÷ 2':formato(u0)+' × ('+formato(x)+' ÷ '+formato(x0)+')²'
 const formula=k!==undefined?'U₂ = kx₂²/2':'U₂ = U₁(x₂/x₁)²'
 const nota='Supongo el mismo resorte lineal. La energía varía con el cuadrado de la deformación.'+
  (x0!==0?' El factor de energía es '+formato((x/x0)**2)+'.':'')
 return tramo(s,'resorte','energia',cambio?u-u0:u,formula+(cambio?' y ΔU = U₂ − U₁':''),base+(cambio?' − '+formato(u0):''),nota,datos,estado)
}
function redResistiva(s,lista,anterior=null){
 const p=preguntaDe(s)
 const serie=/\bserie\b/.test(s),paralelo=/\bparalel[oa]\b/.test(s)
 if(!serie&&!paralelo&&(!anterior?.conexion||!/\b(?:total|equivalente|ambas|conjunto)\b/.test(s)))return null
 if(/\b(?:altern[ao]|trifasic\w*|fuentes|pilas|baterias|interna|condensador|diodo|reactancia|compleja|rama|ramas|por cada una)\b/.test(s))return null
 if(serie&&paralelo)return pedir('¿Qué resistencias se conectan entre los mismos dos nodos y cuáles van una tras otra?')
 const objetivo=objetivoEn(p)
 if(!['corriente','resistencia','potencia','energia'].includes(objetivo))return null
 const voltajes=deTipo(lista,'voltaje'),nuevas=deTipo(lista,'resistencia').map(a=>a.v)
 if(voltajes.length>1||deTipo(lista,'corriente').length)return null
 const V=voltajes[0]?.v??anterior?.V
 const conexion=serie?'serie':paralelo?'paralelo':anterior.conexion
 const mas=/\b(?:otra|otro|anad\w+|sum\w+|agreg\w+|incorpor\w+|conecto|pongo|segunda|tercera|adicional)\b/.test(s)
 if(anterior&&nuevas.length>=2&&!mas)return null
 if(anterior&&nuevas.length===1&&!mas)return null
 if(!anterior&&!nuevas.length)return null
 if(!anterior&&/\b(?:dos|tres|cuatro|cinco|seis) (?:resistencias|resistores) (?:iguales |identic[ao]s )?(?:de|con)\b/.test(s)&&nuevas.length===1){
  const cantidad=letras.get(s.match(/\b(dos|tres|cuatro|cinco|seis) (?:resistencias|resistores)/)[1])
  while(nuevas.length<cantidad)nuevas.push(nuevas[0])
 }
 const rs=[...(anterior?.rs??[]),...nuevas]
 if(rs.length<2)return pedir('¿Qué valor tiene la otra resistencia en ohmios?')
 if(rs.length>12||rs.some(r=>!(r>0)))return pedir('Para esta red simple necesito entre dos y doce resistencias positivas. ¿Cuáles son?')
 const suma=rs.reduce((a,r)=>a+(conexion==='serie'?r:1/r),0)
 const Req=conexion==='serie'?suma:1/suma
 const formula=conexion==='serie'?'R eq = ΣRᵢ':'R eq = 1/Σ(1/Rᵢ)'
 const valor=conexion==='serie'?rs.map(formato).join(' + '):'1 ÷ ('+rs.map(r=>'1/'+formato(r)).join(' + ')+')'
 const datos=rs.map((r,i)=>'R'+(i+1)+' = '+formato(r)+' Ω')
 if(V!==undefined)datos.push('V = '+formato(V)+' V')
 const modelo={tipo:'circuito',V,rs,conexion}
 const nota='Elementos óhmicos en '+conexion+' y tensión continua ideal.'
 const fuente=libro(2,10)
 if(objetivo==='resistencia')return tramo(s,'ohm','resistencia',Req,formula,valor,nota,datos,modelo,fuente)
 if(V===undefined)return pedir('¿Cuál es el voltaje aplicado entre los extremos del conjunto?')
 const adicional=nota+' '+valor+' = '+formato(Req)+' Ω.'
 if(objetivo==='corriente'){
  const ramas=conexion==='paralelo'?' Las corrientes suman '+rs.map(r=>formato(V/r)+' A').join(' + ')+'.':''
  return tramo(s,'ohm','corriente',V/Req,formula+' e I total = V/R eq',formato(V)+' ÷ '+formato(Req),adicional+ramas,datos,modelo,fuente)
 }
 if(objetivo==='energia'){
  const t=valorDe(lista,'duracion')
  if(!(t>0))return pedir('¿Durante cuánto tiempo estuvo conectado el conjunto?')
  return tramo(s,'electrica','energia',V*V*t/Req,formula+' y E = V²t/R eq',formato(V)+'² × '+formato(t)+' ÷ '+formato(Req),adicional,[...datos,'t = '+formato(t)+' s'],modelo,fuente)
 }
 return tramo(s,'electrica','potencia',V*V/Req,formula+' y P = V²/R eq',formato(V)+'² ÷ '+formato(Req),adicional,datos,modelo,fuente)
}

function razonFrecuencias(s){
 if(/\b(?:doble|duplica\w*|dobla\w*)\b/.test(s))return 2
 if(/\b(?:triple|triplica\w*)\b/.test(s))return 3
 if(/\b(?:cuadruple|cuadruplica\w*)\b/.test(s))return 4
 if(/\bmitad\b/.test(s))return .5
 const antes=s.match(/\bf\s*\/\s*(\d+(?:\.\d+)?)/)
 if(antes)return 1/Number(antes[1])
 const por=s.match(/(?:\b(?:por|factor de|multiplic\w+ por)\s+)(\d+(?:\.\d+)?)\b/)
 if(por)return Number(por[1])
 const veces=s.match(/(?<![\p{L}\d])([+-]?\d+(?:\.\d+)?)\s*(?:[×·*x] *|veces (?:la |su )?)?(?:f\b|frecuencia\b)/u)
 if(veces)return Number(veces[1])
 const proporcion=s.match(/(\d+(?:\.\d+)?)\s*%/)
 if(proporcion&&/\b(?:aumenta|crece|sube|baja|disminuye|reduce)\b/.test(s))
  return 1+(/\b(?:baja|disminuye|reduce)\b/.test(s)?-1:1)*Number(proporcion[1])/100
 return null
}
function escalaFotones(s,lista,anterior){
 const mencionado=/\bfoton(?:es)?\b/.test(s)
 const previo=[anterior?.f,...(anterior?.temas??[])].some(f=>f?.id==='fis-foton'||f?.nombre==='fotón')||
  anterior?.r?.tema===temaDe('foton')||/\bfoton(?:es)?\b/.test(normalizar(anterior?.q??''))
 if(!mencionado&&!previo)return null
 if(!/\b(?:frecuencia|longitud de onda)\b/.test(s)&&!/\d\s*f\b/.test(s))return null
 if(!/\b(?:energia|factor|veces|proporcion|cambia)\b/.test(s)||/\b(?:total|haz|potencia|cantidad de fotones|numero de fotones|intensidad)\b/.test(s))return null
 const porLongitud=/longitud de onda/.test(s)
 if(porLongitud&&/frecuencia/.test(s))return null
 const valores=deTipo(lista,porLongitud?'longitud':'frecuencia')
 const factor=valores.length===2?valores[1].v/valores[0].v:razonFrecuencias(s)
 if(factor===null)return null
 if(!(factor>0&&Number.isFinite(factor)&&Number.isFinite(1/factor)))return pedir('La frecuencia y la longitud de onda deben ser positivas. ¿Qué factor de cambio debo usar?')
 const ratio=porLongitud?1/factor:factor
 const metodo=porLongitud?'E = hc/λ y E₂/E₁ = λ₁/λ₂':'E = hf y E₂/E₁ = f₂/f₁'
 const datos=[(porLongitud?'λ₂/λ₁':'f₂/f₁')+' = '+formato(factor),'h = '+h+' J·s']
 const accion=ratio===1?'permanece igual':'pasa a ser '+formato(ratio)+' veces la inicial'
 const respuesta='La energía de cada fotón '+accion+'. '+metodo+'. El factor de cambio de la energía es '+formato(ratio)+'.'+(porLongitud?' Considero longitudes de onda en el vacío.':' La constante de Planck se cancela en el cociente.')
 return {respuesta,metodo,datos,tema:temaDe('foton'),fuente:indice.get('foton').fuente,valor:ratio,unidad:''}
}

function ondasPeriodicas(s,lista){
 const p=preguntaDe(s)
 const crestas=/\b(?:crestas?|valles?|maximos?|minimos?|picos?|compresiones)\b/.test(s)
 if(!crestas&&!/\b(?:ondas?|cuerda|oscilaciones|vibraciones|ciclos|sonido)\b/.test(s))return null
 const pideFrecuencia=/\b(?:frecuencia|hercios|hertz|hz|oscilaciones|vibraciones|ciclos|cuantas veces|vueltas)\b/.test(p)
 if(!pideFrecuencia&&!/\b(?:periodo|longitud de onda|rapidez|velocidad)\b/.test(p))return null
 const xs=deTipo(lista,'longitud'),vs=deTipo(lista,'velocidad'),fs=deTipo(lista,'frecuencia')
 if(xs.length>1||vs.length>1||fs.length>1)return null
 const x=xs[0]?.v,v=vs[0]?.v,f=fs[0]?.v
 if(!crestas&&!(x>0&&v>0&&pideFrecuencia&&/\blongitud de (?:la )?onda\b/.test(s)))return null
 if(!pideFrecuencia&&/\b(?:ondas estacionarias|tiempo de viaje|recorre|recorrio)\b/.test(p))return null
 if(/\b(?:angulo|fase inicial|propagacion oblicua|estacionaria|angular|armonico)\b/.test(s))return null
 const opuestos=/\b(?:cresta|maximo|pico)\b/.test(s)&&/\b(?:valle|minimo)\b/.test(s)
 if(opuestos&&!/\b(?:mas (?:proximo|cercano)|siguiente|contigu\w*|vecin\w*|adjacent\w*)\b/.test(s))
  return pedir('¿La cresta y el valle son vecinos o hay otros ciclos entre ambos?')
 const longitud=opuestos?2*x:x
 const nota=opuestos?'La distancia de una cresta al valle vecino es media longitud de onda.':
  crestas?'La separación de dos crestas o dos valles sucesivos corresponde a una longitud de onda.':'Considero una onda periódica.'
 const datos=lista.map(mostrar)
 if(pideFrecuencia&&longitud>0&&v>0){
  const tiempos=deTipo(lista,'duracion')
  if(tiempos.length&&!/\b(?:frecuencia|por segundo|cada segundo|hercios|hz)\b/.test(p)){
   if(tiempos.length!==1||tiempos[0].v<0)return pedir('¿Cuánto dura el intervalo de observación?')
   const t=tiempos[0].v
   const r=tramo(s,'onda','numero',v*t/longitud,'N = ft = vt/λ',formato(v)+' × '+formato(t)+' ÷ '+formato(longitud),nota,datos)
   if(r.respuesta){
    r.unidad='ciclos'
    r.respuesta=r.respuesta.replace(formato(r.valor)+'.',formato(r.valor)+' ciclos.')
   }
   return r
  }
  return tramo(s,'onda','frecuencia',v/longitud,'f = v/λ',formato(v)+' ÷ '+formato(longitud),
   nota+' Cada hercio corresponde a una oscilación por segundo.',datos)
 }
 if(/\bperiodo\b/.test(p)&&longitud>0&&v>0)
  return tramo(s,'onda','duracion',longitud/v,'T = λ/v',formato(longitud)+' ÷ '+formato(v),nota,datos)
 if(/\b(?:velocidad|rapidez)\b/.test(p)&&longitud>0&&f>0)
  return tramo(s,'onda','velocidad',longitud*f,'v = λf',formato(longitud)+' × '+formato(f),nota,datos)
 return null
}
function continuarModelo(q,anterior){
 const s=normalizar(q)
 if(bloqueoFisica.test(s)||inexacta.test(s)||exclusiones.test(s))return null
 const lista=extraer(s)
 if(lista.some(d=>!Number.isFinite(d.v)||Math.abs(d.v)>1e40))return null
 const modelo=anterior.r?.modeloFisica
 if(modelo?.tipo==='altura')return cambioGravitatorio(s,lista,modelo)
 if(modelo?.tipo==='muelle')return muelleVariable(s,lista,modelo)
 if(modelo?.tipo==='circuito')return redResistiva(s,lista,modelo)
 if(modelo?.tipo==='movimiento')return etapaMovimiento(s,lista,modelo)
 return escalaFotones(s,lista,anterior)
}
