// Las fichas son independientes de las preguntas de prueba. En el cálculo,
// un resultado siempre se obtiene de los operandos de la consulta actual.
import {cantidad56,sustantivo56} from './numero56.mjs'
import {calcular39} from './aritmetica39.mjs'

const libro=(obra,pagina)=>'https://openstax.org/books/'+obra+'/pages/'+pagina
const pre=p=>libro('prealgebra-2e',p)
const alg=p=>libro('elementary-algebra-2e',p)
const pc=p=>libro('prec%C3%A1lculo-2ed',p)
const ca=p=>libro('c%C3%A1lculo-volumen-1',p)
const es=p=>libro('introducci%C3%B3n-estad%C3%ADstica',p)
const fr=pre('4-key-concepts'),geo=pre('9-key-concepts'),lineal=alg('2-key-concepts')
const cuad=alg('10-3-solve-quadratic-equations-using-the-quadratic-formula')
const pol=alg('6-key-concepts'),sucesiones=pc('11-ecuaciones-clave')
const centro=es('2-repaso-del-capitulo'),prob=es('3-repaso-de-formulas')
const tasa=ca('3-ecuaciones-clave'),integral=ca('5-ecuaciones-clave')
const ficha=(id,nombre,alias,explicacion,ejemplo,limite,conexiones,fuente)=>({
 id:'mat-'+id,area:'matematicas',nombre,alias:alias.split('|'),explicacion,ejemplo,limite,conexiones:conexiones.split('|'),fuente
})
export const conceptosMatematica59=[
 ficha('heron','fórmula de Herón','teorema de Herón|área con tres lados|área con los tres lados',
 'Puedes calcular el área de un triángulo sin medir la altura si conoces los tres lados a, b y c. Primero obtienes el semiperímetro s = (a + b + c)/2. El área es √(s(s − a)(s − b)(s − c)).',
 'Para lados de 4, 5 y 7 cm, el semiperímetro es 8 cm. El área es √(8 × 4 × 3 × 1) = √96 ≈ 9,798 cm².',
 'Los tres lados deben ser positivos y el mayor debe ser menor que la suma de los otros dos. Si la iguala, los tres vértices quedan en una recta.',
 'área|perímetro|teorema de Pitágoras',pc('8-2-triangulos-no-rectangulos-ley-de-cosenos')),
 ficha('fraccion','fracción','fracciones|números racionales|número racional|numerador y denominador',
 'Una fracción a/b expresa el cociente de dos enteros. El denominador indica en cuántas partes iguales se divide la unidad y el numerador cuántas de esas partes se toman.',
 'Media vuelta más un cuarto de vuelta son tres cuartos. Escribo 1/2 como 2/4 y sumo 2/4 + 1/4 = 3/4.',
 'El denominador debe ser distinto de cero. Para sumar cantidades físicas necesitas que las partes se refieran a la misma unidad.',
 'razón|porcentaje|probabilidad',fr),
 ficha('razon','razón','razones matemáticas|razón matemática|tasa unitaria|cociente entre cantidades',
 'Una razón compara dos cantidades mediante una división. Si las cantidades tienen unidades diferentes, el resultado puede describir una tasa.',
 'Con 120 km recorridos en 2 h, la distancia por hora es 120/2 = 60 km/h en promedio.',
 'La tasa media puede ocultar paradas. Invierte el cociente y obtendrás horas por kilómetro, que responde a otra pregunta.',
 'fracción|proporción|pendiente',pre('5-6-ratios-and-rate')),
 ficha('proporcion','proporción','proporciones|regla de tres|proporcionalidad directa',
 'Dos razones iguales forman una proporción. En una relación de proporcionalidad directa, multiplicar una cantidad por cierto factor multiplica la otra por el mismo factor.',
 'Si 4 piezas cuestan 12 pesos a precio constante, 10 piezas cuestan 10 × 12/4 = 30 pesos.',
 'Comprueba si hay una cuota fija o un descuento por cantidad antes de suponer que la razón permanece constante.',
 'razón|porcentaje|función lineal',pre('6-key-concepts')),
 ficha('porcentaje','porcentaje','por cientos|tanto por ciento|porcentajes|descuento porcentual|cambio porcentual',
 'Un porcentaje expresa una cantidad en relación con una base de cien. Para calcular p % de una base b, multiplica b por p/100.',
 'Un descuento de 15 % en 200 pesos ahorra 30. El precio final es 200 − 30 = 170 pesos.',
 'La base importa. Subir un precio de 100 a 120 y luego bajarlo 20 % lo deja en 96. El cambio porcentual desde cero es indefinido.',
 'fracción|proporción|función exponencial',pre('6-key-concepts')),
 ficha('potencia','potencia','potencias|exponente|exponentes|potenciación',
 'Para un exponente entero positivo n, aⁿ es el producto de n factores iguales a a. Si a es distinto de cero, a⁰ = 1 y a⁻ⁿ = 1/aⁿ.',
 'Al doblar una hoja tres veces, en el modelo ideal hay 2³ = 8 capas.',
 'La regla aᵐaⁿ = aᵐ⁺ⁿ exige la misma base y expresiones definidas. En una suma no puedes sumar los exponentes de esa manera.',
 'raíz cuadrada|logaritmo|polinomio',pol),
 ficha('raiz','raíz cuadrada','raíces cuadradas|radical|raíz principal',
 'Para un real a ≥ 0, √a es el único número real no negativo cuyo cuadrado es a.',
 '√49 = 7. Al resolver x² = 49 aparecen dos soluciones, 7 y −7, porque las dos tienen el mismo cuadrado.',
 'En los números reales √(−1) no está definida. Recuerda que √(x²) = |x|, incluso cuando x es negativo.',
 'potencia|ecuación cuadrática|teorema de Pitágoras',alg('9-key-concepts')),
 ficha('ecuacion','ecuación','ecuaciones|igualdad algebraica|incógnita|despejar una incógnita',
 'Una ecuación establece una igualdad entre expresiones. Resolverla consiste en encontrar todos los valores permitidos de las incógnitas que hacen cierta esa igualdad.',
 'Si 3x + 2 = 14, al restar 2 en ambos lados queda 3x = 12. Dividir entre 3 da x = 4. Al sustituir, 3 × 4 + 2 = 14.',
 'Dividir por una expresión que podría valer cero puede eliminar soluciones. Elevar ambos lados al cuadrado puede añadir candidatos que luego hay que descartar.',
 'ecuación lineal|ecuación cuadrática|sistema de ecuaciones',lineal),
 ficha('lineal','ecuación lineal','ecuación de primer grado|ecuaciones lineales|ecuaciones de primer grado',
 'Una ecuación lineal con una incógnita se puede reducir a ax + b = 0. Cuando a es distinto de cero, el valor buscado es x = −b/a.',
 'En 2(x + 3) = x + 9, distribuyo el 2 y resto x + 6 en ambos lados. Obtengo x = 3.',
 'Si a = 0, revisa la constante. Con b = 0 cualquier real sirve. Con b distinto de cero, ninguno sirve.',
 'ecuación|función lineal|sistema de ecuaciones',lineal),
 ficha('cuadratica','ecuación cuadrática','ecuación de segundo grado|ecuaciones cuadráticas|fórmula general|fórmula cuadrática',
 'Se reduce a ax² + bx + c = 0 con a ≠ 0. La fórmula x = (−b ± √(b² − 4ac))/(2a) da sus raíces.',
 'En x² − 5x + 6 = 0, el producto (x − 2)(x − 3) se anula en x = 2 y x = 3.',
 'El signo de b² − 4ac determina si hay dos raíces reales distintas, una doble o ninguna real.',
 'discriminante|polinomio|raíz cuadrada',cuad),
 ficha('discriminante','discriminante','discriminante de una cuadrática|discriminante de una ecuación',
 'Para una cuadrática real ax² + bx + c = 0, la cantidad D = b² − 4ac está bajo la raíz de la fórmula general. Su signo clasifica las soluciones.',
 'En x² + 4x + 4 = 0, D = 16 − 16 = 0. Se obtiene una raíz doble, x = −2.',
 'Si D < 0 hay dos raíces complejas conjugadas. Si a = 0 corresponde estudiar una igualdad de menor grado.',
 'ecuación cuadrática|raíz cuadrada',cuad),
 ficha('sistema','sistema de ecuaciones','sistemas de ecuaciones|sistema lineal|sistemas lineales|método de eliminación',
 'Resolver un sistema significa satisfacer todas sus ecuaciones con los mismos valores. En un sistema lineal se pueden sumar múltiplos de una ecuación a otra para eliminar incógnitas.',
 'De x + y = 10 y x − y = 2 obtengo 2x = 12 al sumar. Queda x = 6 e y = 4.',
 'Dos rectas distintas y paralelas carecen de punto común. Si las dos ecuaciones describen la misma recta, hay infinitas soluciones.',
 'ecuación lineal|matriz|función lineal',alg('5-key-concepts')),
 ficha('polinomio','polinomio','polinomios|términos semejantes|grado de un polinomio',
 'Un polinomio en x es una suma finita de múltiplos de potencias de x con exponentes enteros no negativos. El grado del polinomio distinto de cero es el mayor exponente con coeficiente distinto de cero.',
 'Al sumar 3x² + 2x y x² − 2x quedan 4x². Los términos con x se cancelan.',
 'Una variable en el denominador o bajo una raíz puede cambiar el tipo de expresión. 1/x no es un polinomio en x.',
 'potencia|ecuación cuadrática|derivada',pol),
 ficha('funcion','función','funciones|función matemática|dominio y rango|dominio de una función',
 'Una función asigna a cada entrada de su dominio exactamente una salida. El conjunto de salidas alcanzadas se llama imagen o recorrido.',
 'Para f(x) = x² sobre los reales, f(−3) = f(3) = 9. Dos entradas pueden compartir una salida.',
 'Especifica el dominio. La expresión 1/x excluye x = 0. Cambiar el dominio también puede cambiar la imagen.',
 'función lineal|función exponencial|límite',pc('1-conceptos-clave')),
 ficha('pendiente','pendiente','pendiente de una recta|tasa de cambio media|razón de cambio promedio',
 'La pendiente de una recta no vertical divide el cambio en la coordenada vertical entre el cambio en la horizontal, m = (y₂ − y₁)/(x₂ − x₁).',
 'Entre (1, 4) y (3, 10), m = (10 − 4)/(3 − 1) = 3. El valor de y crece tres unidades por cada una de x.',
 'Si las coordenadas x coinciden, el cociente tiene denominador cero. Para una curva el cociente entre dos puntos mide un cambio promedio.',
 'razón|función lineal|derivada',pc('2-1-funciones-lineales')),
 ficha('funcion-lineal','función lineal','funciones lineales|función afín|recta y pendiente',
 'En álgebra elemental se llama lineal al modelo y = mx + b, con pendiente constante m y valor inicial b. En álgebra lineal se reserva el término para el caso b = 0 y al caso general se le llama afín.',
 'Con una cuota inicial de 5 y un costo de 2 por kilómetro, el modelo es C(x) = 2x + 5. Un trayecto de 4 km cuesta 13.',
 'Si hay tramos con distinta tarifa, una sola pendiente ya no describe todo el recorrido.',
 'pendiente|ecuación lineal|función',pc('2-1-funciones-lineales')),
 ficha('exponencial','función exponencial','crecimiento exponencial|decaimiento exponencial|funciones exponenciales',
 'En f(x) = A bˣ, con A distinto de cero y b positiva distinta de 1, cada aumento de una unidad de x multiplica el valor por b.',
 'Una cantidad de 80 que se reduce a la mitad en cada periodo queda en 80 × (1/2)³ = 10 después de tres periodos.',
 'El modelo supone un factor constante por periodo. Si ese factor cambia, hace falta revisar la previsión.',
 'potencia|logaritmo|sucesión geométrica',pc('4-ecuaciones-clave')),
 ficha('logaritmo','logaritmo','logaritmos|logaritmo natural|logaritmo decimal',
 'El logaritmo de y en base b es el exponente x que cumple bˣ = y. Si la base es e se llama logaritmo natural y se escribe ln.',
 'Como 2⁵ = 32, log₂(32) = 5. El logaritmo cuenta cuántas duplicaciones llevan de 1 a 32.',
 'En los reales, y debe ser positivo y la base debe ser positiva y distinta de 1. El logaritmo de una suma no se distribuye entre sus sumandos.',
 'función exponencial|potencia',pc('4-ecuaciones-clave')),
 ficha('aritmetica','sucesión aritmética','progresión aritmética|sucesiones aritméticas|secuencia aritmética',
 'Dos términos consecutivos tienen diferencia constante d. Si numeramos desde 1, el término n vale a₁ + (n − 1)d.',
 'En 4, 7, 10, 13 se suma 3 cada vez. Con esa regla, el décimo término es 4 + 9 × 3 = 31.',
 'Una lista finita puede ajustarse a reglas distintas. Para predecir otro término necesito adoptar una regla.',
 'sucesión geométrica|función lineal|serie geométrica',sucesiones),
 ficha('geometrica','sucesión geométrica','progresión geométrica|sucesiones geométricas|secuencia geométrica',
 'Cada término se obtiene multiplicando el anterior por una razón fija r. A partir del segundo, aₙ = a₁ rⁿ⁻¹.',
 'En 3, 6, 12, 24 la razón es 2. Si se mantiene, el siguiente término será 48.',
 'Al buscar la razón mediante divisiones, no dividas entre un término nulo. Una razón negativa puede alternar signos.',
 'sucesión aritmética|serie geométrica|función exponencial',sucesiones),
 ficha('serie','serie geométrica','series geométricas|suma de una progresión geométrica',
 'Suma los términos de una sucesión geométrica. Si r ≠ 1, la suma de los primeros n términos es a₁(1 − rⁿ)/(1 − r). Para r = 1 es n a₁.',
 'Para 1 + 1/2 + 1/4 + …, cada término reduce a la mitad la distancia de la suma parcial a 2. La suma infinita es 2.',
 'Con término inicial no nulo, la suma infinita solo converge si |r| < 1.',
 'sucesión geométrica|límite',sucesiones),
 ficha('vector','vector','vectores|vector matemático|magnitud vectorial',
 'Un vector del plano tiene componentes que describen un desplazamiento en dos direcciones. En ejes perpendiculares, su magnitud se obtiene aplicando Pitágoras.',
 'Moverse 3 metros al este y 4 al norte da el vector (3, 4) en metros. Su magnitud es 5 metros, aunque se hayan recorrido 7.',
 'Las componentes dependen de los ejes elegidos. Para sumar vectores, expresa sus componentes en la misma base y usa unidades compatibles.',
 'teorema de Pitágoras|matriz|producto escalar',pc('8-8-vectores')),
 ficha('producto','producto escalar','producto punto|producto interno euclídeo|producto de vectores punto',
 'En coordenadas cartesianas ortonormales se multiplican las componentes correspondientes y se suman. El resultado es un escalar. Para vectores no nulos también es el producto de sus magnitudes por el coseno del ángulo entre ellos.',
 'Los vectores (2, 1) y (1, −2) dan 2 × 1 + 1 × (−2) = 0. Sus direcciones son perpendiculares.',
 'El vector cero da producto cero con cualquiera, pero no tiene una dirección con la que definir un ángulo.',
 'vector|trigonometría|matriz',pc('8-8-vectores')),
 ficha('matriz','matriz','matrices|matriz matemática|multiplicación de matrices',
 'Una matriz organiza números por filas y columnas. Para multiplicar A por B, cada posición del resultado combina una fila de A con una columna de B mediante el producto escalar de sus entradas.',
 'La fila [2, 3] por la columna [4, 1]ᵀ produce la matriz de una entrada [11], pues 2 × 4 + 3 × 1 = 11.',
 'El número de columnas del primer factor debe coincidir con el número de filas del segundo. Invertir el orden puede cambiar el resultado o impedir el producto.',
 'vector|sistema de ecuaciones|producto escalar',pc('9-5-matrices-y-operaciones-con-matrices')),
 ficha('pitagoras','teorema de Pitágoras','Pitágoras|hipotenusa|catetos|triángulo rectángulo',
 'En un triángulo rectángulo plano, la suma de los cuadrados de los catetos a y b coincide con el cuadrado de la hipotenusa c, el lado opuesto al ángulo recto.',
 'Con catetos de 5 cm y 12 cm, c = √(5² + 12²) = √169 = 13 cm.',
 'La igualdad requiere un ángulo recto. Si buscas un cateto, resta el cuadrado del otro al de la hipotenusa antes de tomar la raíz.',
 'vector|raíz cuadrada|trigonometría',geo),
 ficha('perimetro','perímetro','perímetros|longitud del contorno|perímetro de un rectángulo|perímetro de un cuadrado',
 'El perímetro mide la longitud del borde de una figura plana. En un polígono se suman las longitudes de todos los lados.',
 'Una parcela rectangular de 8 m por 3 m tiene perímetro 2 × (8 + 3) = 22 m.',
 'Dos figuras con el mismo perímetro pueden tener áreas distintas. Antes de sumar, convierte todas las longitudes a una unidad común.',
 'área|círculo|volumen',geo),
 ficha('area','área','superficie plana|área del triángulo|área del rectángulo|área del cuadrado|área de un triángulo|área de un rectángulo',
 'El área compara una superficie con una unidad cuadrada. Un rectángulo de base b y altura h ocupa bh. Un triángulo con la misma base y altura ocupa bh/2.',
 'Un triángulo de base 10 cm y altura perpendicular de 3 cm tiene área 10 × 3/2 = 15 cm².',
 'La altura se mide perpendicularmente a la base. Una arista inclinada puede tener una longitud diferente.',
 'perímetro|círculo|volumen|integral definida',geo),
 ficha('circulo','círculo','circunferencia|radio de un círculo|diámetro|área de un círculo|área del círculo|perímetro del círculo|número pi',
 'El círculo incluye los puntos dentro de su borde, la circunferencia. Con radio r, el diámetro mide 2r, la longitud del borde es 2πr y el área es πr².',
 'Con radio de 3 m, el borde mide 6π m y el área es 9π m². Al duplicar el radio, el área se cuadruplica.',
 'Si te dan el diámetro, divídelo entre dos para obtener el radio. Redondea π al final para reducir el error.',
 'área|perímetro|trigonometría',geo),
 ficha('volumen','volumen','volumen geométrico|volumen del cubo|volumen de un cilindro|volumen del cilindro|volumen de un prisma',
 'El volumen mide el espacio tridimensional ocupado por un cuerpo. En un prisma o un cilindro se obtiene multiplicando el área de su base por su altura perpendicular.',
 'En una caja rectangular de 2 m por 3 m por 4 m caben 2 × 3 × 4 = 24 m³ si esas son las dimensiones interiores.',
 'El producto del área de la base por la altura supone que las secciones paralelas tienen área constante. Para un cono hay que dividir ese producto entre tres.',
 'área|círculo|integral definida',geo),
 ficha('trigo','trigonometría','razones trigonométricas|seno|coseno|tangente de un ángulo|seno y coseno',
 'Para un ángulo agudo de un triángulo rectángulo, el seno es cateto opuesto entre hipotenusa, el coseno es cateto adyacente entre hipotenusa y la tangente es opuesto entre adyacente.',
 'Si el lado opuesto mide 3, el adyacente 4 y la hipotenusa 5, el seno vale 3/5, el coseno 4/5 y la tangente 3/4.',
 'Identifica el ángulo de referencia y comprueba si sus unidades son grados o radianes. La tangente queda indefinida cuando el coseno es cero.',
 'teorema de Pitágoras|círculo|producto escalar',pc('5-ecuaciones-clave')),
 ficha('limite','límite','límite matemático|límites de funciones|límite de una función|límites',
 'El límite describe el valor al que se acerca una función cuando su entrada se aproxima a un punto. Puede existir aunque la función no tenga valor en el propio punto.',
 'Para x ≠ 1, (x² − 1)/(x − 1) vale x + 1. Cuando x se acerca a 1, el cociente tiende a 2.',
 'Para un límite bilateral finito deben coincidir los límites de ambos lados. Sustituir y obtener 0/0 solo indica que hace falta otro argumento.',
 'continuidad|derivada|serie geométrica',ca('2-conceptos-clave')),
 ficha('continuidad','continuidad','función continua|continuidad de una función|continuidad matemática',
 'Una función es continua en un punto interior de su dominio si está definida allí y su límite al acercarse a ese punto coincide con el valor que toma.',
 'La función f(x) = |x| es continua en cero. Cuando x se acerca a cero por cualquiera de los lados, |x| también se acerca a cero.',
 'La continuidad por sí sola no garantiza derivabilidad. El valor absoluto tiene una esquina en cero.',
 'límite|derivada|función',ca('2-conceptos-clave')),
 ficha('derivada','derivada','derivar|derivación|derivadas|tasa de cambio instantánea|derivada de una función|cálculo diferencial',
 'La derivada mide el cambio instantáneo de una función. Es el límite de [f(x + h) − f(x)]/h cuando h tiende a cero, si ese límite existe.',
 'Si una posición viene dada por s(t) = t² en metros con t en segundos, la velocidad es 2t m/s. A los 3 s vale 6 m/s.',
 'La regla de potencia lleva xⁿ a n xⁿ⁻¹ para enteros positivos. La derivada de una constante es cero. Una esquina puede impedir que exista la derivada.',
 'límite|pendiente|regla de la cadena|antiderivada',tasa),
 ficha('cadena','regla de la cadena','derivada de una composición|regla de la cadena para derivar',
 'Para derivar f(g(x)), toma la derivada de la función exterior evaluada en g(x) y multiplícala por la derivada de g(x).',
 'La derivada de (3x + 1)² es 2(3x + 1) × 3 = 18x + 6. El 3 adicional procede del cambio de la función interior.',
 'Se requiere que g sea derivable en x y que f sea derivable en g(x) para aplicar directamente esta regla.',
 'derivada|función',tasa),
 ficha('primitiva','antiderivada','primitiva|integral indefinida|integrales indefinidas|integrar un polinomio',
 'Una antiderivada de f es una función F que cumple F′ = f. En un intervalo, todas las antiderivadas difieren en una constante.',
 'Una primitiva de 3x² + 2 es x³ + 2x. La familia completa es x³ + 2x + C, donde C es una constante.',
 'Para integrar xⁿ se usa xⁿ⁺¹/(n + 1) en el dominio adecuado, salvo si n = −1. Una primitiva de 1/x es ln|x| donde x ≠ 0.',
 'derivada|integral definida|teorema fundamental del cálculo',ca('4-10-antiderivadas')),
 ficha('integral','integral definida','integrales definidas|integral|integrales|cálculo integral|integración',
 'La integral definida acumula una magnitud a lo largo de un intervalo. Para una función continua, integra sumando productos de valores por anchos de subintervalos en el límite de anchos cada vez menores.',
 'Si el caudal es 2t litros por segundo, entre los segundos 0 y 3 pasan [t²] de 0 a 3, es decir, 9 litros.',
 'Una integral puede incluir contribuciones negativas. Para calcular el área geométrica entre una curva y el eje horizontal hay que integrar el valor absoluto.',
 'antiderivada|teorema fundamental del cálculo|área|límite',integral),
 ficha('fundamental','teorema fundamental del cálculo','teorema fundamental del cálculo integral|teorema de barrow|regla de barrow',
 'Si f es continua, la acumulación de f desde un punto fijo hasta x tiene derivada f(x). En sentido inverso, con una antiderivada F, la integral de f entre a y b vale F(b) − F(a).',
 'Para f(x) = 2x y F(x) = x², la integral entre 1 y 4 es 4² − 1² = 15.',
 'No apliques la resta de extremos sin revisar el intervalo. Una singularidad en su interior puede exigir estudiar dos integrales impropias.',
 'integral definida|antiderivada|derivada',ca('5-3-el-teorema-fundamental-del-calculo')),
 ficha('rango','rango estadístico','amplitud de los datos|rango de datos|recorrido estadístico',
 'Es la diferencia entre el máximo y el mínimo de los datos. Mide la anchura del intervalo que los contiene.',
 'En 4, 5, 7 y 10 la diferencia entre extremos es 10 − 4 = 6.',
 'Dos muestras con el mismo rango pueden tener distribuciones muy diferentes en el interior del intervalo.',
 'mediana|varianza|desviación estándar',es('2-introduccion')),
 ficha('media','media aritmética','media|promedio|promedio aritmético|promedio de números',
 'La media aritmética es la suma de los valores dividida entre su cantidad. Equivale al valor que le tocaría a cada observación si se repartiera el total en partes iguales.',
 'Para 2, 3 y 10, la media vale (2 + 3 + 10)/3 = 5.',
 'Los valores extremos pueden desplazar mucho la media. Si las observaciones tienen pesos distintos hay que especificarlos.',
 'mediana|moda|varianza',centro),
 ficha('mediana','mediana','mediana estadística|valor central|mediana de datos',
 'Ordena los datos de menor a mayor. Con una cantidad impar toma el central. Con una cantidad par de datos numéricos toma la media de los dos centrales.',
 'Al ordenar 8, 2, 3 y 9 obtienes 2, 3, 8 y 9. La mediana es (3 + 8)/2 = 5,5.',
 'La mediana puede estar entre dos datos. Se necesita al menos una observación y un orden significativo.',
 'media aritmética|moda',centro),
 ficha('moda','moda','moda estadística|valor más frecuente|moda de datos',
 'Es un valor que aparece con la mayor frecuencia. Una distribución puede tener varios máximos de frecuencia.',
 'En 2, 2, 3, 4, 4 los valores 2 y 4 son modas porque cada uno aparece dos veces.',
 'Si todos aparecen por igual, ninguna categoría destaca. La moda se puede usar con categorías que carecen de un orden numérico.',
 'media aritmética|mediana',centro),
 ficha('varianza','varianza','varianza poblacional|varianza muestral|dispersión de los datos',
 'La varianza poblacional es el promedio de los cuadrados de las desviaciones respecto de la media. Da mayor peso a las observaciones alejadas.',
 'La población 2, 4, 6 tiene media 4. Sus diferencias al cuadrado son 4, 0 y 4, por lo que su varianza es 8/3.',
 'Para estimar la varianza de una población con una muestra aleatoria independiente se suele dividir por n − 1, lo que exige al menos dos observaciones.',
 'media aritmética|desviación estándar',es('2-repaso-de-formulas')),
 ficha('desviacion','desviación estándar','desviación típica|desviación muestral|desviación poblacional',
 'La desviación estándar es la raíz cuadrada de la varianza. Está en las mismas unidades que las observaciones y mide su dispersión respecto de la media.',
 'Si las únicas dos mediciones de una población son 4 y 8 segundos, su media es 6 y su desviación estándar es 2 segundos.',
 'Indica si los datos son la población completa o una muestra. La fórmula muestral y la poblacional pueden dar valores distintos.',
 'varianza|raíz cuadrada|media aritmética',es('2-repaso-de-formulas')),
 ficha('probabilidad','probabilidad','probabilidades|azar|suceso aleatorio|evento aleatorio',
 'La probabilidad asigna a un suceso un valor entre 0 y 1. En un conjunto finito de resultados igualmente probables, divide el número de resultados favorables entre el total.',
 'En un dado justo de seis caras, los resultados pares son 2, 4 y 6. Su probabilidad conjunta como alternativas es 3/6 = 1/2.',
 'Si los resultados tienen distintos pesos, contar posibilidades no basta. Hay que sumar las probabilidades de los resultados favorables.',
 'fracción|probabilidad condicional|independencia estadística',prob),
 ficha('condicional','probabilidad condicional','probabilidad condicionada|probabilidad de a dado b',
 'La probabilidad de A dado B se calcula como P(A ∩ B)/P(B). La información de que B ocurrió restringe el conjunto que queda por considerar.',
 'Si un dado justo mostró un número par, quedan 2, 4 y 6. La probabilidad de que sea mayor que 3 es 2/3.',
 'Esta razón exige P(B) > 0. Intercambiar el suceso y la condición por lo general cambia el resultado.',
 'probabilidad|independencia estadística',prob),
 ficha('independencia','independencia estadística','eventos independientes|sucesos independientes|independencia probabilística',
 'Dos sucesos A y B son independientes cuando P(A ∩ B) = P(A)P(B). Si P(B) es positiva, saber que ocurrió B deja igual la probabilidad de A.',
 'En dos lanzamientos independientes de una moneda justa, la probabilidad de obtener cara en ambos es 1/2 × 1/2 = 1/4.',
 'Dos sucesos que se excluyen mutuamente y que tienen probabilidad positiva son dependientes. Si ocurre uno, el otro deja de ser posible.',
 'probabilidad|probabilidad condicional',prob),
 ficha('correlacion','correlación lineal','correlación|coeficiente de correlación|correlación de pearson',
 'El coeficiente de Pearson resume la dirección y la intensidad de la relación lineal entre dos variables. Sus valores van de −1 a 1 si ambas muestran variación.',
 'Para x = 1, 2, 3 e y = 6, 4, 2, los puntos caen sobre una recta descendente y la correlación vale −1.',
 'Una correlación no demuestra causalidad. Un valor cercano a cero puede esconder una relación curva. Si una variable es constante, el coeficiente queda indefinido.',
 'media aritmética|desviación estándar|función lineal',es('12-3-la-ecuacion-de-regresion')),
 ficha('esperanza','valor esperado','esperanza matemática|esperanza de una variable aleatoria|media de una distribución',
 'Para una variable aleatoria de valores finitos, multiplica cada resultado por su probabilidad y suma todas las contribuciones.',
 'Si se obtienen 0 puntos con probabilidad 1/4 y 8 puntos con probabilidad 3/4, el valor esperado es 0 × 1/4 + 8 × 3/4 = 6.',
 'No tiene que ser un resultado posible de un intento. Para distribuciones infinitas hay que comprobar que la esperanza exista.',
 'probabilidad|media aritmética|varianza',es('4-2-media-o-valor-esperado-y-desviacion-tipica'))
]

// Cálculo local con fracciones reducidas. No se ejecutan las cadenas del usuario.
// Las cotas de longitud, grado y tamaño se aplican también a cada paso intermedio.
const porId=new Map(conceptosMatematica59.map(f=>[f.id.slice(4),f]))
const duda=duda=>({duda})
function res(id,metodo,datos,respuesta,valor,unidad){
 const {nombre:tema,fuente}=porId.get(id)
 const r={tema,fuente,metodo,datos:datos.map(String),respuesta}
 if(Number.isFinite(valor)&&Math.abs(valor)<=Number.MAX_SAFE_INTEGER)r.valor=valor
 if(unidad)r.unidad=unidad
 return r
}
class Consulta extends Error{}
function pedir(m){throw new Consulta(m)}
const magnitud=n=>n<0n?-n:n
const tope=10n**90n
function Q(n,d=1n){
 if(!d)pedir('La división entre cero no está definida. ¿Qué divisor quieres usar?')
 if(!n)return {n:0n,d:1n}
 if(d<0n){n=-n;d=-d}
 let a=magnitud(n),b=d
 while(b)[a,b]=[b,a%b]
 n/=a;d/=a
 if(magnitud(n)>=tope||d>=tope)pedir('Los números intermedios son demasiado grandes para este cálculo exacto. ¿Puedes reducir la escala?')
 return {n,d}
}
const Z=Q(0n),U=Q(1n),q=n=>Q(BigInt(n))
const sumar=(a,b)=>Q(a.n*b.d+b.n*a.d,a.d*b.d)
const negar=a=>Q(-a.n,a.d)
const restar=(a,b)=>sumar(a,negar(b))
const mult=(a,b)=>Q(a.n*b.n,a.d*b.d)
const div=(a,b)=>Q(a.n*b.d,a.d*b.n)
const igual=(a,b)=>a.n===b.n&&a.d===b.d
const dec=a=>Number(a.n)/Number(a.d)
const frac=a=>String(a.n)+(a.d===1n?'':'/'+a.d)
const mostrar=n=>String(Number(n.toPrecision(12))).replace('.',',')
const detallar=a=>frac(a)+(a.d!==1n?' ≈ '+mostrar(dec(a)):'')
const menos=a=>a.n<0n?'('+frac(a)+')':frac(a)
const reNum=String.raw`[+-]?(?:\d{1,15}(?:[.,]\d{1,9})?|[.,]\d{1,9})`
const simple=new RegExp('^'+reNum+'$')
function leer(s){
 s=s.trim().replace(',','.')
 if(!simple.test(s))pedir('Necesito números de hasta 15 cifras enteras y 9 decimales.')
 const [a,b='']=s.split('.')
 return Q(BigInt(a+b),10n**BigInt(b.length))
}
function cantidad(s){
 if(simple.test(s))return leer(s)
 const val=cantidad56(s)
 return val===null?null:q(val)
}

// Representación ascendente [a₀, a₁, …]. La última entrada no nula da el grado.
function recortar(p){
 while(p.length>1&&!p.at(-1).n)p.pop()
 return p
}
function combinar(a,b,operacion=sumar){
 return recortar(Array.from({length:Math.max(a.length,b.length)},(_,i)=>operacion(a[i]??Z,b[i]??Z)))
}
function producto(a,b){
 if(a.length+b.length>20)pedir('Puedo expandir polinomios hasta grado 18. ¿Puedes separar la expresión?')
 const r=Array(a.length+b.length-1).fill(Z)
 for(const [i,x]of a.entries())for(const [j,y]of b.entries())r[i+j]=sumar(r[i+j],mult(x,y))
 return recortar(r)
}
const derivar=p=>p.length<2?[Z]:p.slice(1).map((x,i)=>mult(x,q(i+1)))
const primitiva=p=>recortar([Z,...p.map((x,i)=>div(x,q(i+1)))])
const evaluar=(p,x)=>p.reduceRight((z,a)=>sumar(mult(z,x),a),Z)
function expresar(p,v='x'){
 let r=''
 for(let i=p.length-1;i>=0;i--){
  const a=p[i]
  if(!a.n)continue
  r+=a.n<0n?(r?' − ':'−'):(r?' + ':'')
  const abs=Q(magnitud(a.n),a.d)
  if(!i||!igual(abs,U))r+=frac(abs)+(i&&abs.d!==1n?'·':'')
  if(i)r+=v+(i===1?'':'^'+i)
 }
 return r||'0'
}
const errorExp=()=>pedir('¿Puedes escribir la expresión con una variable, paréntesis, +, −, ×, / y potencias enteras no negativas?')
function polinomio(s,v='x'){
 if(!s||s.length>300)errorExp()
 const tokens=s.match(/\d+(?:[.,]\d+)?|[.,]\d+|[a-z]|[()+*/^-]|\S/gu)??[]
 if(!tokens.length||tokens.length>100)errorExp()
 let i=0
 const actual=()=>tokens[i]
 const tomar=t=>actual()===t&&++i
 function factor(nivel){
  if(nivel>10)errorExp()
  const negativo=!!tomar('-')
  if(!negativo)tomar('+')
  let a
  if(tomar('(')){
   a=suma(nivel+1)
   if(!tomar(')'))errorExp()
  }else if(tomar(v))a=[Z,U]
  else if(/^[\d.,]/.test(actual()??''))a=[leer(tokens[i++])]
  else errorExp()
  if(tomar('^')){
   if(!/^\d{1,2}$/.test(actual())||Number(actual())>18)errorExp()
   const n=Number(tokens[i++])
   if(!n&&a.length===1&&!a[0].n)pedir('Aquí no asigno un valor a 0⁰. ¿Qué convención quieres aplicar?')
   let p=[U]
   for(let j=0;j<n;j++)p=producto(p,a)
   a=p
  }
  return negativo?a.map(negar):a
 }
 function termino(nivel){
  let a=factor(nivel)
  while(actual()==='*'||actual()==='/'||actual()==='('||actual()===v){
   const cociente=!!tomar('/')
   if(!cociente)tomar('*')
   const b=factor(nivel)
   if(cociente){
    if(b.length!==1)pedir('El divisor depende de la variable. Necesito estudiar su dominio antes de dividir.')
    if(actual()===v||actual()==='(')pedir('¿Qué incluye el denominador? Usa paréntesis para separar el divisor del factor siguiente.')
    a=a.map(z=>div(z,b[0]))
   }else a=producto(a,b)
  }
  return a
 }
 function suma(nivel){
  let a=termino(nivel)
  while(actual()==='+'||actual()==='-'){
   const op=tokens[i++]==='+'?sumar:restar
   a=combinar(a,termino(nivel),op)
  }
  return a
 }
 const r=suma(0)
 if(i!==tokens.length)errorExp()
 return r
}
function normalAlgebra(s){
 return s.replace(/\bequis\b/gu,'x').replace(/\bal cuadrado\b/gu,'^2').replace(/\bal cubo\b/gu,'^3')
 .replace(/\b(?:elevad[ao] a(?: la)?|a la)\s+(\d+)\b/gu,'^$1')
 .replace(/\bmas\b/g,'+').replace(/\bmenos\b/g,'-').replace(/\b(?:multiplicad[oa] por|por|veces)\b/g,'*')
 .replace(/\b(?:dividid[oa] (?:por|entre)|entre)\b/g,'/')
 .replace(/\b(?:es igual a|igual a|equivale a|es igual|igual)\b/g,'=')
 .replace(/\b(?:el )?(doble|triple|cuadruple) de\s+/g,(_,m)=>({doble:'2*',triple:'3*',cuadruple:'4*'}[m]))
 .replace(/[a-z]+(?: y [a-z]+)?/g,m=>{const n=cantidad56(m);return n===null?m:String(n)})
 .replace(/\s+/g,' ').trim()
}
const variables=s=>[...new Set(s.match(/[a-z]/g)??[])]
const comprobacion=()=>pedir('No pude verificar el resultado con las cantidades dadas. ¿Puedes revisar la expresión?')
function resolverIgualdad(texto){
 const partes=texto.split('=')
 if(partes.length!==2)return null
 const vs=variables(texto)
 if(vs.length!==1||!/^[a-z]$/.test(vs[0])||/[a-z]{2}/.test(texto))return null
 const v=vs[0]
 const a=polinomio(partes[0].trim(),v),b=polinomio(partes[1].trim(),v)
 const p=combinar(a,b,restar)
 const datos=[texto,expresar(p,v)+' = 0']
 if(p.length===1)return res('lineal','Reducir ambos lados',datos,p[0].n?
  'No hay solución. Al restar ambos lados quedaría '+frac(p[0])+' = 0, una contradicción.':
  'Cualquier valor real de '+v+' sirve. Al restar ambos lados queda la identidad 0 = 0.')
 if(p.length===2){
  const x=div(negar(p[0]),p[1]),sust=evaluar(a,x)
  if(!igual(sust,evaluar(b,x)))comprobacion()
  return res('lineal','Aislar la incógnita y sustituir',datos,v+' = '+detallar(x)+'. Reduzco a '+expresar([Z,p[1]],v)+' = '+frac(negar(p[0]))+'. Al sustituir, ambos lados valen '+frac(sust)+'.',dec(x))
 }
 if(p.length!==3)return duda('La igualdad reducida es de grado '+(p.length-1)+'. Puedo resolver grados uno y dos. ¿Quieres evaluar un posible valor?')
 const [C,B,A]=p,D=restar(mult(B,B),mult(q(4),mult(A,C))),dosA=mult(q(2),A)
 const pref='Al reducir obtengo '+expresar(p,v)+' = 0. El discriminante b² − 4ac vale '+frac(D)+'.'
 if(D.n<0n)return res('cuadratica','Signo del discriminante',datos,'No hay raíces reales. '+pref+' Las dos raíces complejas son ('+frac(negar(B))+' ± i√('+frac(negar(D))+')) / ('+frac(dosA)+').')
 // Si la raíz cabe exactamente en un racional se comprueban ambos polinomios.
 // Las restantes se expresan con el radical, sin prometer precisión decimal.
 const ns=BigInt(Math.round(Math.sqrt(Number(D.n)))),ds=BigInt(Math.round(Math.sqrt(Number(D.d))))
 const radical='('+frac(negar(B))+' ± √('+frac(D)+')) / ('+frac(dosA)+')'
 if(ns*ns!==D.n||ds*ds!==D.d){
  const raiz=Math.sqrt(dec(D)),bx=dec(B),par=-.5*(bx+(bx<0?-raiz:raiz))
  const aproximadas=[par/dec(A),dec(C)/par].sort((a,b)=>a-b).map(mostrar)
  return res('cuadratica','Fórmula general',datos,v+' = '+radical+'. '+pref+' Los valores aproximados son '+aproximadas.join(' y ')+'.')
 }
 const raiz=Q(ns,ds)
 const rs=[div(restar(negar(B),raiz),dosA)]
 if(raiz.n)rs.push(div(sumar(negar(B),raiz),dosA))
 rs.sort((x,y)=>dec(x)-dec(y))
 if(!rs.every(x=>igual(evaluar(a,x),evaluar(b,x))))comprobacion()
 const solucion=rs.map(x=>v+' = '+frac(x)).join(' y ')+(rs.length===1?' (raíz doble)':'')
 return res('cuadratica','Fórmula general y sustitución',datos,solucion+'. '+pref+' Sustituí cada raíz en la ecuación original.',rs.length===1?dec(rs[0]):undefined)
}
function terminoSuperior(s){
 // División exterior para un límite racional. La barra de una fracción
 // interna se conserva como parte del polinomio.
 let nivel=0,pos=-1
 for(let i=0;i<s.length;i++){
  const c=s[i]
  if(c==='(')nivel++
  else if(c===')')nivel--
  else if(!nivel&&c==='/'){if(pos!==-1)return null;pos=i}
  else if(!nivel&&((i>0&&'+-'.includes(c))||c==='*'))return null
 }
 return pos<0?null:[s.slice(0,pos).trim(),s.slice(pos+1).trim()]
}
function limite(texto,v,punto){
 const trozos=terminoSuperior(texto)
 let a,b
 if(trozos){
  if(!/^\(.+\)$/.test(trozos[1])&&trozos[1].length>1&&variables(trozos[1]).length)errorExp()
  a=polinomio(trozos[0],v);b=polinomio(trozos[1],v)
 }else{a=polinomio(texto,v);b=[U]}
 const datos=[texto,v+' → '+frac(punto)]
 if(b.length===1&&!b[0].n)return duda('El denominador es idénticamente cero. ¿Puedes revisar el cociente?')
 let pasos=0
 while(!evaluar(b,punto).n){
  if(evaluar(a,punto).n)return res('limite','Comprobar el denominador',datos,'No hay límite finito. El denominador tiende a cero mientras el numerador queda distinto de cero.')
  a=derivar(a);b=derivar(b);pasos++
 }
 const x=div(evaluar(a,punto),evaluar(b,punto))
 const metodo=pasos?'Resolví la forma 0/0 derivando numerador y denominador por separado '+pasos+(pasos===1?' vez.':' veces.'):'Sustituyo por continuidad.'
 return res('limite','Límite de polinomios y cocientes',datos,'El límite es '+detallar(x)+'. '+metodo+' Obtengo '+menos(evaluar(a,punto))+' / '+menos(evaluar(b,punto))+'.',dec(x))
}

function sistema(s){
 if((s.match(/=/g)??[]).length!==2)return null
 const separacion=s.match(/^([^=]+=[^=]+?)(?:\s*[;,]\s+|\s+y\s+|\s*;\s*)([^=]+=[^=]+)$/)
 if(!separacion)return null
 function coef(lado){
  const t=lado.trim().replace(/\s*([+-])\s*/g,'$1').replace(/(\d)\s*\*?\s*([xy])/gu,'$1$2')
  if(/\s/.test(t))return null
  const partes=t.match(/[+-]?[^+-]+/g)??[]
  if(!partes.length||partes.join('')!==t)return null
  const c=[Z,Z,Z]
  for(const termino of partes){
   const m=termino.match(/^([+-]?)(\d+(?:[.,]\d+)?)?([xy])?$/)
   if(!m||!m[2]&&!m[3])return null
   const i=m[3]==='x'?0:m[3]==='y'?1:2
   c[i]=sumar(c[i],leer(m[1]+(m[2]||'1')))
  }
  return c
 }
 const filas=separacion.slice(1).map(eq=>{
  const [a,b]=eq.split('=').map(coef)
  if(!a||!b)return null
  return [restar(a[0],b[0]),restar(a[1],b[1]),restar(b[2],a[2])]
 })
 if(!filas.every(Boolean))return duda('¿Puedes darme dos ecuaciones lineales en x e y, separadas por punto y coma?')
 const [[a,b,c],[d,e,f]]=filas
 const det=(i,j,k,l)=>restar(mult(i,l),mult(j,k))
 const D=det(a,b,d,e),Dx=det(c,b,f,e),Dy=det(a,c,d,f)
 const datos=separacion.slice(1)
 if(!D.n){
  const incompatible=Dx.n||Dy.n||filas.some(([x,y,z])=>!x.n&&!y.n&&z.n)
  return res('sistema','Comprobar la dependencia de las ecuaciones',datos,incompatible?
   'No hay solución común. Al eliminar las incógnitas queda una contradicción.':
   'Hay infinitas soluciones. Las dos igualdades aportan como máximo una restricción independiente en x e y.')
 }
 const x=div(Dx,D),y=div(Dy,D)
 if(!filas.every(([a,b,c])=>igual(sumar(mult(a,x),mult(b,y)),c)))comprobacion()
 return res('sistema','Eliminación en dos ecuaciones',datos,'x = '+frac(x)+' e y = '+frac(y)+'. Al eliminar una variable cada vez obtengo ('+frac(D)+')x = '+frac(Dx)+' y ('+frac(D)+')y = '+frac(Dy)+'. Ambos valores satisfacen las dos ecuaciones.')
}
function calculo(s){
 s=s.replace(/^limite cuando /,'limite ')
 const lim=s.match(/^(?:limite|lim) (?:de )?(.+?) (?:cuando|si|para) ([a-z]) *(?:tiende a|se acerca a|->|→) *([+-]?[\d.,]+)$/u)
 const lim2=s.match(/^lim(?:ite)?[ _(]*(?:\{)?([a-z]) *(?:->|→|tiende a) *([+-]?[\d.,]+)[})]* +(?:de )?(.+)$/u)
 if(lim||lim2){
  const [p,v,k]=lim?lim.slice(1):[lim2[3],lim2[1],lim2[2]]
  return limite(normalAlgebra(p),v,leer(k))
 }
 let normales=s.replace(/^d *\/ *dx */,'deriva ').replace(/^∫\s*_?([+-]?[\d.,]+)\^([+-]?[\d.,]+)\s*/,'integra de $1 a $2 ').replace(/^∫\s*/,'integra ')
 const orden=normales.match(/^(?:segunda derivada|derivada segunda|derivada de segundo orden) /)?2:1
 const m=normales.match(/^(deriva|derivar|(?:segunda )?derivada(?: segunda| de segundo orden)?|integra|integrar|integral(?: definida| indefinida)?|primitiva|antiderivada|simplifica|expande|desarrolla|evalua|evaluar)\s+(?:la )?(?:funcion )?(.+)$/)
 if(!m)return null
 const deriv=m[1].startsWith('deriv')||orden===2
 const integ=/^(?:integ|primitiva|antiderivada)/.test(m[1])
 const evalua=m[1].startsWith('eval')
 let bruto=m[2].replace(/ y evalua(?:la)? en /,' en '),desde,hasta,punto,variable
 if(integ){
  bruto=bruto.replace(/ en \[([+-]?[\d.]+) *, *([+-]?[\d.]+)\]$/,' entre $1 y $2')
  const pref=bruto.match(/^(?:desde|de|entre) +([+-]?[\d.,]+) +(?:a|hasta|y) +([+-]?[\d.,]+) +(?:de +)?(.+)$/)
  const suf=bruto.match(/^(.+?) +(?:desde|de|entre) +([+-]?[\d.,]+) +(?:a|hasta|y) +([+-]?[\d.,]+)$/)
  if(pref||suf){
   desde=leer(pref?pref[1]:suf[2])
   hasta=leer(pref?pref[2]:suf[3])
   bruto=pref?pref[3]:suf[1]
  }
  if(m[1]==='integral definida'&&!desde&&/\d/.test(bruto))return duda('¿Cuáles son los dos límites de la integral?')
  if(m[1]==='integral indefinida'&&desde)return duda('¿Quieres una primitiva o el valor entre dos límites?')
 }else{
  const a=bruto.match(/^(.+?) +(?:evaluad[ao] +)?(?:para|en|cuando|si) +(?:([a-z]) *(?:=|vale) *)?([+-]?[\d.,]+)$/)
  if(a){bruto=a[1];punto=leer(a[3]);variable=a[2]}

 }
 bruto=bruto.replace(/^de +/,'').replace(/^(?:la )?funcion +/,'').replace(/^(?:el )?polinomio +/,'').trim()
 const parentesis=bruto.match(/^f *\( *([a-z]) *\) *= *(.+)$/)
 if(parentesis){
  if(variable&&variable!==parentesis[1])return duda('¿Qué variable recibe el valor indicado?')
  variable=parentesis[1];bruto=parentesis[2]
 }
 const respecto=bruto.match(/^(.+?)(?: +(?:con )?respecto (?:a |de )?| *d)([a-z])$/)
 if(respecto&&(integ||bruto.includes('respecto'))){
  if(variable&&variable!==respecto[2])return duda('¿Con respecto a qué variable quieres operar?')
  variable=respecto[2];bruto=respecto[1]
 }
 const texto=normalAlgebra(bruto)
 if(!texto||/[a-z]{2}/.test(texto)||/[^a-z\d\s+*/^(),.-]/.test(texto))return null
 const vs=variables(texto)
 if(vs.length>1||vs.length&&variable&&vs[0]!==variable)return duda('Puedo trabajar con un polinomio en una variable. ¿Cuál quieres usar?')
 const v=variable||vs[0]||'x',p=polinomio(texto,v),datos=[texto,expresar(p,v)]
 if(evalua&&!punto&&vs.length)return duda('¿En qué valor quieres evaluar el polinomio?')
 if(integ){
  const r=primitiva(p)
  if(!derivar(r).every((a,i)=>igual(a,p[i])))comprobacion()
  if(!desde)return res('primitiva','Regla de potencia y comprobación por derivación',datos,'Una familia de primitivas es '+(r.length===1&&!r[0].n?'C':expresar(r,v)+' + C')+'. C es una constante arbitraria. Al derivar recupero '+expresar(p,v)+'.')
  const fin=evaluar(r,hasta),inicio=evaluar(r,desde),total=restar(fin,inicio)
  return res('integral','Teorema fundamental del cálculo',[...datos,frac(desde),frac(hasta)],'La integral vale '+detallar(total)+'. Tomo F('+v+') = '+expresar(r,v)+'. Luego F('+frac(hasta)+') − F('+frac(desde)+') = '+menos(fin)+' − '+menos(inicio)+' = '+frac(total)+'.',dec(total))
 }
 if(deriv){
  let d=p
  for(let k=0;k<orden;k++)d=derivar(d)
  const rotulo=orden===1?'La derivada':'La segunda derivada'
  const detalle=' Aplico la regla de potencia'+(orden===2?' dos veces':'')+' y las constantes se anulan.'
  if(punto){
   const valor=evaluar(d,punto)
   return res('derivada','Derivar y sustituir',[...datos,frac(punto)],rotulo+' en '+v+' = '+frac(punto)+' vale '+detallar(valor)+'. Obtengo '+expresar(d,v)+' y sustituyo '+v+' por '+frac(punto)+'.',dec(valor))
  }
  return res('derivada','Regla de potencia',datos,rotulo+' es '+expresar(d,v)+'.'+detalle,d.length===1?dec(d[0]):undefined)
 }
 if(punto){
  const valor=evaluar(p,punto)
  return res('polinomio','Sustitución en el polinomio',[...datos,frac(punto)],'El valor es '+detallar(valor)+'. Sustituí '+v+' por '+frac(punto)+' en '+expresar(p,v)+'.',dec(valor))
 }
 return res('polinomio','Agrupar términos semejantes',datos,texto+' = '+expresar(p,v)+'.',p.length===1?dec(p[0]):undefined)
}
function algebra(s){
 const encabezado=/^(?:resuelve|resolver|soluciona|despeja|encuentra|halla|calcula|dime|averigua|obten|cuanto (?:es|vale|da|seria)|cual es|cuales son|dame)\b/
 let t=s.replace(encabezado,'').replace(/^[ ,:]+/,'').replace(/^(?:el |la |las |los )/,'')
 const c=calculo(t)
 if(c)return c
 if(/^(?:si |.*=)/.test(t)&&/(?:=|igual a|igual|equivale a)/.test(t)){
  const pedida=t.match(/^(?:valor de )?([a-z])(?: (?:si|en|para|de) |[:,] )/)
  if(pedida&&!variables(normalAlgebra(t.slice(pedida[0].length))).includes(pedida[1]))return duda('La igualdad no contiene la letra '+pedida[1]+'. ¿Qué variable quieres despejar?')
  t=t.replace(/^(?:(?:solucion|raices|soluciones|valor) (?:de |del ))?(?:la |el )?(?:sistema (?:de ecuaciones )?|ecuacion(?: lineal| cuadratica| de (?:primer|segundo) grado)?|igualdad|si) *[:,]? */,'')
   .replace(/^(?:valor de )?[a-z] (?:si|en|para|de) +(?:la ecuacion )?/,'')
   .replace(/^[a-z][:,] +/,'')
  const fin=t.match(/^(.+?)[., ]+(?:cuanto (?:vale|es)|cual es el valor de|despeja|encuentra) +([a-z])$/)
  if(fin){
   if(!variables(normalAlgebra(fin[1])).includes(fin[2]))return duda('¿Qué letra representa la incógnita?')
   t=fin[1]
  }
  if((t.match(/=/g)??[]).length===2&&/[xy]/.test(t))return /[a-z]{2}/.test(t)?null:sistema(t)
  if(/\d/.test(t)||/\b[a-z]\b/.test(t))return resolverIgualdad(normalAlgebra(t))
 }
 if(!t.includes('=')&&/\b(?:equis|[a-z])\b/.test(t)&&/ (?:igual a|es igual a|equivale a|igual) /.test(t))return resolverIgualdad(normalAlgebra(t))
 if(!/^[\d.+*/^(), -]+$/.test(t)||!/\d/.test(t)||!/[+*/^-]/.test(t))return null
 if(calcular39(t)||simple.test(t)||/^[-+]?\d+(?:[.,]\d+)?\s*\/\s*\d+$/.test(t)&&!encabezado.test(s))return null
 const p=polinomio(t)
 if(p.length!==1)return null
 return res('fraccion','Operaciones exactas con paréntesis y prioridad',[t],t+' = '+detallar(p[0])+'.',dec(p[0]))
}

// Las listas aceptan coma como separador. Para usar coma decimal en una
// lista, cada dato se separa con punto y coma. Nunca se ignora un elemento.
function lista(raw){
 let t=raw.trim()
 if((t.startsWith('[')&&t.endsWith(']'))||(t.startsWith('(')&&t.endsWith(')')))t=t.slice(1,-1).trim()
 let partes
 if(t.includes(';'))partes=t.split(';')
 else if(/^[+-]?\d+,\d+(?:(?:, | y )[+-]?\d+,\d+)+$/.test(t))partes=t.split(/, | y /)
 else if(t.includes(',')||t.includes(' y '))partes=t.replace(/,? y /g,',').split(',')
 else partes=t.split(/ +/)
 if(partes.length>64)pedir('Puedo trabajar con hasta 64 valores en una lista.')
 if(partes.length===1&&!simple.test(partes[0]))return null
 const xs=partes.map(a=>cantidad(a.trim()))
 if(xs.some(x=>!x))return null
 return xs
}
const expresiones='media aritmetica|media|promedio|mediana|moda|varianza(?: poblacional| muestral)?|desviacion (?:tipica|estandar)(?: poblacional| muestral)?|rango estadistico'
const datosPatron=new RegExp('^(?:el |la )?('+expresiones+')(?: de| del| entre| para| sobre)?(?: los| las| la| estos| estas| esta)?(?: datos| valores| lista| numeros| muestra| calificaciones| notas)?(?: de)?[ ,:]+(.+)$')
const datosAtras=new RegExp('^(?:(?:mis |los )?(?:datos|numeros|valores)(?: son)?[: ]+|tengo |con |para |de )?(.+?)[ .,;:]+(?:calcula|dame|busca|dime|halla|cual es|cuanto es) (?:el |la )?('+expresiones+')$')
const quitarOrden=s=>s.replace(/^(?:calcula(?:me)?|busca|dame|dime|halla|obten|averigua|encuentra|saca(?:me)?|determina|cual es|cuanto es|cuanto da|cuanto vale) +/,'')
function estadistica(s){
 const a=quitarOrden(s).match(datosPatron),b=s.match(datosAtras)
 if(!a&&!b)return null
 const nombre=a?a[1]:b[2],raw=a?a[2]:b[1]
 if(!/\d| y |,|;/.test(raw))return null
 const xs=lista(raw)
 if(!xs){
  if(/^[+\d;\s,.\[\]()y-]+$/.test(raw))return duda('¿Puedes separar los valores con punto y coma y poner un número en cada posición?')
  return null
 }
 const n=xs.length,datos=xs.map(frac),m=xs.reduce(sumar,Z),media=div(m,q(n))
 if(['media aritmetica','media','promedio'].includes(nombre))return res('media','Sumar y dividir entre el número de datos',datos,
  'La media es '+detallar(media)+'. La suma es '+frac(m)+' y hay '+n+' datos. Divido '+menos(m)+' entre '+n+'.',dec(media))
 if(nombre==='moda'){
  const frecuencias=new Map()
  for(const x of datos)frecuencias.set(x,(frecuencias.get(x)??0)+1)
  const max=Math.max(...frecuencias.values())
  const modas=[...frecuencias.keys()].filter(k=>frecuencias.get(k)===max)
  const moda=modas.length===1?xs.find(x=>frac(x)===modas[0]):null
  const empate=modas.length===frecuencias.size&&!moda
  return res('moda','Contar la frecuencia de cada valor',datos,empate?
   'Todos aparecen con la misma frecuencia ('+max+'). No hay una moda única.':
   (moda?'La moda es ':'Las modas son ')+modas.join(', ')+'. Frecuencia máxima de '+max+'.',moda?dec(moda):undefined)
 }
 const orden=xs.slice().sort((a,b)=>Math.sign(dec(restar(a,b))))
 if(nombre==='mediana'){
  const i=Math.floor(n/2)
  const med=n%2?orden[i]:div(sumar(orden[i-1],orden[i]),q(2))
  const paso=n%2?'Tomo el valor de la posición '+(i+1):'Promedio los dos centrales, '+frac(orden[i-1])+' y '+frac(orden[i])
  return res('mediana','Ordenar y localizar el centro',datos,'La mediana es '+detallar(med)+'. '+paso+'.',dec(med))
 }
 if(nombre==='rango estadistico'){
  const [lo,hi]=[orden[0],orden.at(-1)],rango=restar(hi,lo)
  return res('rango','Restar mínimo al máximo',datos,'El rango es '+detallar(rango)+'. Resto '+menos(hi)+' − '+menos(lo)+'.',dec(rango))
 }
 if(!/muestral|poblacional/.test(nombre))return duda('¿Son todos los datos de la población o una muestra? El divisor cambia entre n y n − 1.')
 const esMuestra=nombre.endsWith('muestral')
 if(esMuestra&&n<2)return duda('La varianza muestral requiere al menos dos datos. ¿Qué otra observación tienes?')
 const cuadrados=xs.map(x=>restar(x,media)).map(z=>mult(z,z)).reduce(sumar,Z)
 const divisor=n-Number(esMuestra),v=div(cuadrados,q(divisor))
 const dispersion=' La suma de las desviaciones al cuadrado respecto de '+frac(media)+' es '+frac(cuadrados)+'. Divido entre '+divisor+'.'
 if(nombre.startsWith('varianza'))return res('varianza','Desviaciones cuadráticas',datos,'La '+nombre+' es '+detallar(v)+'.'+dispersion,dec(v))
 const d=Math.sqrt(dec(v))
 return res('desviacion','Raíz de la varianza',datos,'La desviación estándar '+(esMuestra?'muestral':'poblacional')+' es √('+frac(v)+') ≈ '+mostrar(d)+'.'+dispersion+' Al final tomo la raíz cuadrada.',d)
}
function sucesion(s){
 let m=s.match(/^(?:que (?:numero |termino )?(?:sigue|viene)(?: despues)?|(?:cual es |dime |encuentra )?(?:el )?(?:siguiente (?:numero|termino)|(?:numero|termino) siguiente)|continua|completa)(?: en| de| a)?(?: esta| la)?(?: serie| sucesion| progresion| secuencia)?(?: aritmetica| geometrica)?[ ,:]+(.+?)$/)
 if(!m)m=s.match(/^(?:en |para )?(?:la |esta )?(?:serie |sucesion |secuencia )?(.+?)[ .,:;]+(?:que (?:numero |termino )?sigue|cual sigue|cual es el siguiente(?: termino| numero)?)$/)
 if(!m)return null
 const xs=lista(m[1].replace(/[,.… ]+$/u,''))
 if(!xs||xs.length<2)return null
 if(xs.length<3)return duda('Con dos términos puedo proponer reglas distintas. ¿Tienes otro término o una regla?')
 const datos=xs.map(frac)
 const d=restar(xs[1],xs[0])
 if(!s.includes('geometrica')&&xs.slice(1).every((x,i)=>igual(restar(x,xs[i]),d))){
  const val=sumar(xs.at(-1),d)
  return res('aritmetica','Probar diferencias constantes',datos,'Si se mantiene la diferencia '+frac(d)+', el siguiente término sería '+detallar(val)+'. Una lista finita admite otras continuaciones.',dec(val))
 }
 if(!s.includes('aritmetica')&&xs[0].n){
  const r=div(xs[1],xs[0])
  if(xs.slice(1).every((x,i)=>igual(mult(xs[i],r),x))){
   const val=mult(xs.at(-1),r)
   return res('geometrica','Probar una razón constante',datos,'Si se mantiene el factor '+frac(r)+', el siguiente término sería '+detallar(val)+'. Es una posible regla.',dec(val))
  }
 }
 // Otras familias pueden proceder de los módulos de inducción existentes.
 return null
}
function proporcion(s){
 let t=quitarOrden(s).replace(/^(?:un|el) /,'').replace(/por ciento/g,'%')
 const m=t.match(/^([\d.,]+) *% (?:de|del|sobre) (.+)$/)
 if(m){
  const b=cantidad(m[2].trim())
  if(!b)return null
  const porcentaje=leer(m[1])
  const x=div(mult(b,porcentaje),q(100))
  return res('porcentaje','Multiplicar por la fracción correspondiente',[frac(porcentaje)+' %',frac(b)],
   frac(porcentaje)+' % de '+frac(b)+' es '+detallar(x)+'. Multiplico la base por '+frac(porcentaje)+' y divido entre 100.',dec(x))
 }
 const inversa=t.match(/^que (?:porcentaje|tanto %) (?:de|del|sobre) ([\d.,]+) (?:es|son|representan?|supone[n]?) ([\d.,]+)$/)
 if(inversa){
  const b=leer(inversa[1]),parte=leer(inversa[2])
  if(!b.n)return duda('No puedo tomar cero como base de un porcentaje. ¿Cuál es la cantidad de referencia?')
  const pct=mult(div(parte,b),q(100))
  return res('porcentaje','Dividir la parte entre el total',[frac(parte),frac(b)],
   frac(parte)+' de '+frac(b)+' representa '+detallar(pct)+' %. Divido '+frac(parte)+' entre '+frac(b)+' y multiplico por cien.',dec(pct),'%')
 }
 const cambio=t.match(/^(?:en )?que porcentaje (cambio|aumento|subio|bajo|disminuyo) (?:el precio )?de ([\d.,]+) a ([\d.,]+)$/)
 if(cambio){
  const a=leer(cambio[2]),b=leer(cambio[3])
  if(!a.n)return duda('Un cambio porcentual necesita un valor inicial distinto de cero. ¿Qué base quieres usar?')
  const pct=mult(div(restar(b,a),a),q(100))
  const verbo=pct.n<0n?'Disminuyó':pct.n>0n?'Aumentó':'No varió, el cambio fue'
  return res('porcentaje','Cambio relativo desde el valor inicial',[frac(a),frac(b)],
   verbo+' un '+detallar(pct.n<0n?negar(pct):pct)+' %. El cambio con signo es ('+frac(b)+' − '+frac(a)+') / '+frac(a)+' × 100 = '+frac(pct)+' %.',dec(pct),'%')
 }
 // Separamos el importe del cambio del precio resultante. Solo se acepta
 // una transacción con una tasa y un precio inicial, sin sumar otros datos.
 const importePedido=/^cuanto (?:ahorro|me ahorro|ahorrare|me descuentan) | (?:cuanto (?:ahorro|ahorrare|me ahorro|me descuentan))$/.test(t)
 const soloCambio=/^(?:descuento|rebaja|aumento) /.test(t)
 const precioPedido=/^cuanto (?:cuesta|pago|pagare) /.test(t)
 t=t.replace(/^cuanto (?:cuesta|pago|pagare|ahorro|me ahorro|ahorrare|me descuentan) (?:por )?/,'')
  .replace(/^(?:si )?tengo (?:un|una) (\p{L}+) que /u,'$1 ')
  .replace(/[,.] (?=y |con )/g,' ')
  .replace(/[ ,.]*(?:cuanto (?:pago|pagare|queda|cuesta|es el total|ahorro|ahorrare|me ahorro|me descuentan)|cual es el precio final|en cuanto queda)(?: ahora| al final)?$/,'')
  .replace(/(con|y tiene|y le hacen|y me dan|le aplican|y le aplican) (?:un |el )?([\d.,]+) *% de (descuento|aumento|rebaja)$/,'con $3 del $2%')
 const r=t.match(/^(?:si )?(?:un |una |el |la )?(?:\p{L}+ )?(?:cuesta|vale|costaba|de) *([\d.,]+)(?: (pesos|euros|dolares))? *(?:y |con |tiene |y tiene |le aplican |y le aplican )?(?:un |el )?(descuento|aumento|rebaja) (?:del? )?([\d.,]+) *%$/u)
 const r2=t.match(/^(?:aplica |aplicale |da |sube |baja )?(?:un |el )?(descuento|aumento|rebaja) (?:del? )?([\d.,]+) *% (?:a|sobre|de) ([\d.,]+)(?: (pesos|euros|dolares))?$/)
 if(!r&&!r2)return null
 const b=leer(r?r[1]:r2[3]),p=leer(r?r[4]:r2[2])
 const unidad=(r?r[2]:r2[4])?.replace('dolares','dólares')
 const accion=r?r[3]:r2[1],baja=accion!=='aumento'
 if(importePedido&&!baja||importePedido&&precioPedido)return duda('¿Quieres conocer el aumento, el ahorro o el precio final?')
 if(baja&&dec(p)>100)return duda('El descuento excede el precio original. ¿Quieres revisar el porcentaje?')
 const importe=div(mult(b,p),q(100)),final=(baja?restar:sumar)(b,importe)
 const moneda=unidad?' '+unidad:''
 const frase='El precio final es '+detallar(final)+moneda+'.'
 const monto=(accion==='rebaja'?'La rebaja':'El '+accion)+' es '+frac(b)+' × '+frac(p)+'/100 = '+detallar(importe)+moneda+'.'
 const primero=importePedido||soloCambio
 return res('porcentaje','Cambio relativo desde el precio inicial',[frac(b),frac(p)+' %'],(primero?monto+' '+frase:frase+' '+monto)+' '+(baja?'Resto':'Sumo')+' ese importe al precio original.',dec(primero?importe:final),unidad)
}
function probabilidad(s){
 if(!/\bprobabilidad\b/.test(s))return null
 const t=quitarOrden(s).replace(/^(?:la |una )?probabilidad (?:de |de que )?/,'')
 let favor,total,condicion
 const casos=t.match(/^(?:si |con |hay )?(\d+) (?:casos |resultados )?favorables (?:de|entre|sobre|en) (\d+)(?: (?:casos|resultados))?(?: posibles)?(?: (?:igualmente probables|equiprobables))?$/)
 if(casos){favor=leer(casos[1]);total=leer(casos[2]);condicion='Si cada resultado tiene la misma probabilidad'}
 const dado=t.match(/^(?:que salga |sacar |obtener |que caiga )(?:un |el )?(?:numero )?(par|impar|mayor que \d+|menor que \d+|\d+)(?: al (?:lanzar|tirar)| en| con) un dado(?: (?:justo|equilibrado))?(?: de (?:6|seis) caras)?$/)
 if(dado){
  const n=Number(dado[1].split(' ').at(-1))
  const cumplen=[1,2,3,4,5,6].filter(x=>{
   if(dado[1]==='par')return x%2===0
   if(dado[1]==='impar')return x%2===1
   if(dado[1].startsWith('mayor'))return x>n
   if(dado[1].startsWith('menor'))return x<n
   return x===n
  })
  favor=q(cumplen.length);total=q(6)
  condicion='Para un dado justo de seis caras'+(cumplen.length?', con resultados favorables '+cumplen.join(', '):'')
 }
 if(!favor)return null
 if(!total.n||favor.n>total.n)return duda('¿Cuántos resultados hay en total y cuántos son favorables? El total debe ser positivo y cubrir los casos favorables.')
 const fraccion=div(favor,total)
 return res('probabilidad','Contar casos equiprobables',[frac(favor)+' favorables',frac(total)+' posibles'],condicion+', la probabilidad es '+frac(favor)+'/'+frac(total)+' = '+frac(fraccion)+' (≈ '+mostrar(100*dec(fraccion))+' %).',dec(fraccion))
}

// Las longitudes se convierten antes de operar. No se suman números de
// una historia ajena ni se confunden unidades de área con longitudes.
const escalas={mm:1,cm:10,dm:100,m:1000,km:1000000}
const nombresUnidad={milimetro:'mm',centimetro:'cm',decimetro:'dm',metro:'m',kilometro:'km'}
function dimensiones(s){
 const xs=s.replace(/([a-z])\^([23])\b/g,'$1 ^$2').replace(/\b(lados +\d+),(\d+),(\d+)(?=\s|$)/g,'$1, $2, $3').replace(/(\d),(\d)/g,'$1.$2').replace(/(\d)(?=[a-z])/g,'$1 ').replace(/([a-z])(?=\d)/g,'$1 ')
  .replace(/[,:;=]/g,' ').replace(/\.(?= |$)/g,' ').replace(/\s+/g,' ').trim().split(' ')
 const valores=[]
 let etiqueta='',unidadPedida=''
 for(let i=0;i<xs.length;i++){
  const w=xs[i]
  const largo=w.replace(/s$/,'')
  const unidad=Object.hasOwn(escalas,w)?w:Object.hasOwn(nombresUnidad,largo)?nombresUnidad[largo]:''
  if(unidad){
   if(/^(?:cuadrad[oa]s?|cubic[oa]s?|\^2|\^3)$/.test(xs[i+1])&&xs[i-1]==='en'){
    unidadPedida={unidad,grado:/^(?:cuadrad|\^2)/.test(xs[i+1])?2:3}
    i++;continue
   }
   if(!valores.length||valores.at(-1).u)return null
   valores.at(-1).u=unidad
   continue
  }
  if(/^(?:radio|diametro|base|altura|alto|largo|lados?|ancho|anchura|longitud|arista|catetos?|hipotenusa|r|h|b)$/.test(w)){
   if(xs[i-1]==='de'&&valores.length&&!valores.at(-1).etiqueta)valores.at(-1).etiqueta=w
   else etiqueta=w
   continue
  }
  if(/^(?:un|una)$/.test(w)&&!/^(?:mm|km|m|cm|dm|(?:centi|deci|mili|kilo)?metro)$/.test(xs[i+1]??''))continue
  let n= simple.test(w)?leer(w):null
  if(!n)for(let k=Math.min(xs.length,i+6);k>i;k--){
   const entero=cantidad56(xs.slice(i,k).join(' '))
   if(entero!==null){n=q(entero);i=k-1;break}
  }
  if(n){valores.push({n,etiqueta,u:''});etiqueta='';continue}
  if(!/^(?:el|la|al|los|las|un|una|del|de|por|y|con|entre|en|es|son|cual|cuanto|cuanta|cuantos|cuantas|calcula|calculame|calcular|halla|encuentra|obten|determina|dime|mide|miden|tengo|da|dame|que|tiene|tienen|vale|si|su|sus|mi|ese|esta|este|area|perimetro|volumen|superficie|rectangulo|rectangular|triangulo|cuadrado|circulo|circunferencia|esfera|cubo|cilindro|cono|prisma|recto|perpendicular|caja|necesito|saber|me|puedes|del|teorema|pitagoras|cuyos|cuyas|falta|faltante|otro|otra|ambos|ambas|cada|respectivamente|x|\*)$/.test(w))return null
 }
 if(!valores.length)return null
 if([valores.some(x=>x.u),valores.filter(x=>x.u).length===1&&valores.at(-1).u].every(Boolean)){
  for(const x of valores)x.u=valores.at(-1).u
 }
 if(valores.some(x=>x.u)&&valores.some(x=>!x.u)||unidadPedida&&!valores[0].u)return null
 const destino=unidadPedida?.unidad||valores[0].u
 for(const x of valores){
  if(x.n.n<=0n)pedir('Necesito longitudes positivas para esa figura. ¿Cuáles son las medidas?')
  if(destino)x.n=mult(x.n,div(q(escalas[x.u]),q(escalas[destino])))
 }
 return {valores,destino,grado:unidadPedida?.grado}
}
function geometria(s){
 const angular=/\b(?:hipotenusa|pitagoras)\b/.test(s)
 const acciones=[...new Set(s.match(/\b(?:area|volumen|perimetro|superficie)\b/g)??[])]
 let accion=acciones[0]
 if(!accion&&angular)accion='hipotenusa'
 if(!accion&&/\b(?:longitud de la |calcula la )circunferencia\b/.test(s))accion='perimetro'
 if(!accion||!/\d|\b(?:uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|veinte|metros?|centimetros?)\b/.test(s))return null
 const formas=s.replace(/\btriangulo rectangulo\b/,'triangulo').match(/\b(?:prisma rectangular|rectangulo|triangulo|cuadrado|circulo|circunferencia|esfera|cubo|cilindro|cono|caja)\b/g)??[]
 const forma=formas[0]??(angular?'triangulo':'')
 if(!forma)return null
 if(/\b(?:area|perimetro) (?:bajo|entre)\b/.test(s))return null
 if(acciones.length>1||new Set(formas).size>1)return duda('¿Qué figura y qué medida quieres calcular primero?')
 if(accion==='superficie')accion='area'
 if(/\^|\/|:\d+:\d+/.test(s)&&!/\ben (?:mm|cm|dm|m|km)\^[23]\b/.test(s))return null
 const d=dimensiones(s)
 if(!d)return null
 const {valores,destino,grado}=d
 const datos=valores.map(x=>(x.etiqueta?x.etiqueta+' ':'')+frac(x.n)+(destino?' '+destino:''))
 const xs=valores.map(x=>dec(x.n)),[a,b,c]=xs,unidades=['','unidades','unidades cuadradas','unidades cúbicas']
 const gradoMedida=accion==='volumen'?3:accion==='area'?2:1
 if(grado&&grado!==gradoMedida)return duda('La unidad solicitada no corresponde a la dimensión de la medida. ¿Buscas longitud, área o volumen?')
 const unidad=destino?destino+['','','²','³'][gradoMedida]:unidades[gradoMedida]
 const dar=(id,metodo,etiqueta,n,formula,aprox=false)=>{
  if(!Number.isFinite(n)||n<=0||n>Number.MAX_SAFE_INTEGER)pedir('Las medidas exceden mi rango para verificar este resultado.')
  const relacion=aprox||Number(n.toPrecision(12))!==n?' aproximadamente':''
  return res(id,metodo,datos,etiqueta+' es'+relacion+' '+mostrar(n)+' '+unidad+'. '+metodo+' con '+formula+'.',n,unidad)
 }
 if(accion==='hipotenusa'&&forma==='triangulo'){
  const hip=valores.find(x=>x.etiqueta==='hipotenusa')
  const cat=valores.find(x=>x.etiqueta==='cateto')
  if(hip&&cat&&xs.length===2){
   if(!/\b(?:otro cateto|cateto (?:que falta|faltante)|cuanto mide el cateto|calcula el cateto|el otro$)\b/.test(s))return duda('¿Quieres calcular la longitud del cateto que falta?')
   const radicando=restar(mult(hip.n,hip.n),mult(cat.n,cat.n))
   if(radicando.n<=0n)return duda('La hipotenusa debe ser mayor que el cateto. ¿Cuáles son sus medidas?')
   const valor=Math.sqrt(dec(radicando))
   return dar('pitagoras','Despejo el cateto en el teorema de Pitágoras','El cateto que falta',valor,'√('+mostrar(dec(hip.n))+'² − '+mostrar(dec(cat.n))+'²)',!Number.isInteger(valor))
  }
  if(xs.length!==2||!/\b(?:catetos?|pitagoras)\b/.test(s)||valores.some(x=>x.etiqueta&&!/^catetos?$/.test(x.etiqueta)))return duda('¿Qué longitudes tienen los dos catetos del triángulo rectángulo?')
  const valor=Math.hypot(a,b)
  return dar('pitagoras','Aplico el teorema de Pitágoras','La hipotenusa',valor,'√('+mostrar(a)+'² + '+mostrar(b)+'²)',!Number.isInteger(valor))
 }
 if(forma==='triangulo'||forma==='rectangulo'||forma==='cuadrado'){
  if(accion==='volumen')return duda('Esa figura plana tiene área. ¿Cómo es el sólido cuyo volumen buscas?')
  const area=accion==='area'
  if(valores.some(x=>/^(?:radio|diametro|r)$/.test(x.etiqueta)))return duda('¿Qué lados conoces de esta figura? El radio y el diámetro se refieren a una circunferencia.')
  if(forma==='triangulo'&&xs.length===3&&(!area||/\blados?\b/.test(s))){
   if(valores.some(x=>/^(?:altura|alto|h)$/.test(x.etiqueta)))return duda('¿Cuáles son los tres lados del triángulo? Una altura no siempre es un lado.')
   const lados=valores.map(x=>x.n)
   const mitad=div(lados.reduce(sumar,Z),q(2))
   const diferencias=lados.map(x=>restar(mitad,x))
   if(diferencias.some(x=>x.n<=0n))return duda('Esos lados no forman un triángulo. La suma de los dos menores debe superar al mayor.')
   if(area){
    const prod=diferencias.reduce(mult,mitad)
    return dar('heron','Aplico la fórmula de Herón','El área',Math.sqrt(dec(prod)),'semiperímetro '+frac(mitad)+' y área √('+[mitad,...diferencias].map(frac).join(' × ')+')',true)
   }
   return dar('perimetro','Sumo los lados','El perímetro',a+b+c,xs.map(mostrar).join(' + '))
  }
  const n=forma==='cuadrado'?1:forma==='rectangulo'||area?2:3
  if(xs.length!==n)return duda('¿Puedes darme '+(forma==='cuadrado'?'la medida del lado':forma==='rectangulo'?'el largo y el ancho':area?'la base y la altura perpendicular':'las medidas de los tres lados')+'?')
  const etiq=valores.map(x=>x.etiqueta)
  if(forma==='rectangulo'&&etiq[0]===etiq[1]&&/^(?:base|altura|largo|alto|ancho|anchura)$/.test(etiq[0]))return duda('¿Cuál es la otra dimensión del rectángulo?')
  if(area&&forma==='triangulo'){
   const recto=/triangulo rectangulo/.test(s)&&/\bcatetos\b/.test(s)
   if(!recto&&(!etiq.some(t=>/^(?:altura|alto|h)$/.test(t))||!etiq.some(t=>/^(?:base|b)$/.test(t))))return duda('¿Las dos medidas son la base y su altura perpendicular?')
   return dar('area','Multiplico la base por la altura y divido entre dos','El área',a*b/2,mostrar(a)+' × '+mostrar(b)+' / 2')
  }
  const lado=forma==='cuadrado'?a:b
  return area?dar('area','Multiplico las dos dimensiones','El área',a*lado,mostrar(a)+' × '+mostrar(lado)):
   dar('perimetro','Sumo los cuatro lados','El perímetro',2*(a+lado),'2 × ('+mostrar(a)+' + '+mostrar(lado)+')')
 }
 if(forma==='cubo'||forma==='prisma rectangular'||forma==='caja'){
  if(accion==='perimetro')return null
  if(xs.length!==(forma==='cubo'?1:3))return duda('¿Puedes darme '+(forma==='cubo'?'la arista del cubo':'las tres dimensiones de la caja rectangular')+'?')
  const [x,y,z]=forma==='cubo'?[a,a,a]:xs
  return accion==='volumen'?dar('volumen','Multiplico largo, ancho y altura','El volumen',x*y*z,[x,y,z].map(mostrar).join(' × ')):
   dar('volumen','Sumo el área de las seis caras','La superficie',2*(x*y+x*z+y*z),'2 × (largo × ancho + largo × alto + ancho × alto)')
 }
 const altura=forma==='cilindro'||forma==='cono'
 const radio=valores.find(x=>/^(?:radio|diametro|r)$/.test(x.etiqueta))
 const alto=valores.find(x=>/^(?:altura|alto|h)$/.test(x.etiqueta))
 if(!radio||altura&&!alto||xs.length!==(altura?2:1))return duda('¿Cuál es el radio o el diámetro'+(altura?' y cuál es la altura perpendicular':'')+'?')
 const r=dec(radio.n)/(radio.etiqueta==='diametro'?2:1),h=alto&&dec(alto.n)
 const texto=mostrar(r)
 const util=radio.etiqueta==='diametro'?'Divido el diámetro entre dos y uso la fórmula':'Uso la fórmula'
 if(forma==='circulo'||forma==='circunferencia'){
  if(accion==='volumen')return duda('¿Quieres el volumen de una esfera o de un cilindro?')
  return accion==='area'?dar('circulo',util,'El área',Math.PI*r*r,'π × '+texto+'²',true):
   dar('circulo',util,'La longitud de la circunferencia',2*Math.PI*r,'2 × π × '+texto,true)
 }
 if(forma==='esfera'&&accion==='area')return dar('volumen',util,'La superficie de la esfera',4*Math.PI*r*r,'4 × π × '+texto+'²',true)
 if(accion!=='volumen')return null
 if(forma==='esfera')return dar('volumen',util,'El volumen',4*Math.PI*r**3/3,'4 × π × '+texto+'³ / 3',true)
 const factor=forma==='cono'?3:1
 return dar('volumen',util,'El volumen',Math.PI*r*r*h/factor,'π × '+texto+'² × '+mostrar(h)+(factor===3?' / 3':''),true)
}
const potencias='⁰¹²³⁴⁵⁶⁷⁸⁹',subindices='₀₁₂₃₄₅₆₇₈₉'
const limpiar=s=>s.normalize('NFC').toLowerCase().replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0])
 .replace(/∫([₀₁₂₃₄₅₆₇₈₉]+)/gu,(_,n)=>'∫_'+[...n].map(x=>subindices.indexOf(x)).join(''))
 .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/gu,m=>'^'+[...m].map(x=>potencias.indexOf(x)).join(''))
 .replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/[¿¡]/g,' ').replace(/\s+/g,' ').trim()
 .replace(/(?:[, ]+por favor)?[?!. ]*$/,'').replace(/^(?:(?:hola|oye|franky|por favor|a ver|puedes|me puedes|podrias|podrias decirme)[, ]+)+/,'')
 .replace(/^(?:me ayudas a |ayudame a |quiero saber |me dices |sabes )/,'').replace(/^calcular (?:cuanto |cual )/,'cuanto ').replace(/^resolver /,'resuelve ')
 .replace(/^(?:decirme|explicarme|explicame) (?:como (?:se )?(?:calcula|resuelve) )?/,'').replace(/[, ]+paso a paso$/,'')
export function resolverMatematica59(entrada){
 if(typeof entrada!=='string'||entrada.length>480||!entrada.trim()||entrada.trimStart().startsWith('/')||/[\n\r<>`'"{}\[\]$\\]/.test(entrada.replace(/->/g,'').replace(/\[[\d,; .+-]+\]/g,'')))return null
 const s=limpiar(entrada).replace(/\? (?:dame|dime|indica|expresa|quiero|escribe|muestra|simplifica) (?:el |la |en |como )?(?:fraccion|resultado|respuesta|valor|probabilidad)(?: (?:en |como |con )?(?:fraccion|simplificad[ao]|irreducible|exact[oa]|reducid[oa]|paso a paso|porcentaje|decimal)){0,2}$/,'')
 if(/^(?:\d{4}[./-]\d{1,2}[./-]\d{1,2}|\d{1,2}[./-]\d{1,2}[./-]\d{2,4})$/.test(s))return null
 if(!s||s.includes('?')||/\b(?:no|nunca|evita|excepto|excluye|omite|ignora|supongamos|imagina|recuerda|olvida|borrar|guarda|ensena|cambio de tema|privado|contrasena)\b/.test(s))return null
 try{
  if((s.includes('%')||s.includes('por ciento')||s.includes('='))&&calcular39(entrada))return null
  return aplicada59(s)??estadistica(s)??sucesion(s)??proporcion(s)??probabilidad(s)??plano(s)??elementales(s)??geometria(s)??algebra(s)
 }catch(error){
  if(error instanceof Consulta)return duda(error.message)
  throw error
 }
}

// Cálculos de una función y lectura de puntos en el plano. Las unidades
// angulares y la base de los logaritmos deben estar explícitas.
function elementales(s){
 const t=quitarOrden(s).replace(/^(?:la |el )/,'')
 const raiz=t.match(/^(?:raiz cuadrada (?:de |del )?|√ *)(?:\(([-+\d.,]+)\)|([+\d.,-]+|[\p{L} ]+))$/u)
 if(raiz){
  const x=cantidad(raiz[1]??raiz[2])
  if(!x)return null
  if(x.n<0n)return res('raiz','Comprobar el dominio de la raíz',[frac(x)],'No existe una raíz cuadrada real de '+frac(x)+'. El cuadrado de un número real siempre es mayor o igual que cero.')
  const a=Math.sqrt(dec(x))
  const exacta=Number.isSafeInteger(a)&&igual(mult(q(a),q(a)),x)
  return res('raiz','Raíz principal no negativa',[frac(x)],exacta?
   '√'+frac(x)+' = '+mostrar(a)+'. Se verifica porque '+mostrar(a)+'² = '+frac(x)+'.':
   '√('+frac(x)+') ≈ '+mostrar(a)+'. Tomo la raíz principal no negativa.',a)
 }
 const alFinal=t.match(/^(?:logaritmo|log) de ([+\d.,-]+) en base ([+\d.,-]+)$/)
 const log=t.match(/^(?:logaritmo|log)(?: en)? base ([+\d.,-]+) (?:de )?([+\d.,-]+)$/)||(alFinal&&['',alFinal[2],alFinal[1]])
 const otro=t.match(/^(ln|log|logaritmo|logaritmo natural|logaritmo decimal) *(?:de *)?(?:\(([-+\d.,]+)\)|([+\d.,-]+))$/)
 if(log||otro){
  if(!log&&['log','logaritmo'].includes(otro[1]))return duda('¿En qué base quieres el logaritmo? Puedes indicar base 10 o usar ln para la base e.')
  const base=log?dec(leer(log[1])):otro[1].endsWith('decimal')?10:Math.E
  const x=dec(leer(log?log[2]:otro[2]??otro[3]))
  if(x<=0||base<=0||base===1)return duda('El logaritmo real requiere un argumento positivo y una base positiva distinta de uno. ¿Puedes revisar los datos?')
  const n=Math.log(x)/Math.log(base)
  return res('logaritmo','Cambio de base',[mostrar(x),'base '+(base===Math.E?'e':mostrar(base))],
   'El logaritmo vale aproximadamente '+mostrar(n)+'. Calculo ln('+mostrar(x)+') / ln('+(base===Math.E?'e':mostrar(base))+').',n)
 }
 const trig=t.match(/^(seno|sen|sin|coseno|cos|tangente|tan) *(?:de *)?(?:\(([-+\d.,]+) *(°|grados?|rad|radian(?:es)?)?\)|([+\d.,-]+) *(°|grados?|rad|radian(?:es)?)?)$/)
 if(trig){
  if(/^sin /.test(t)&&!trig[3]&&!trig[5]&&!t.includes('('))return null
  const x=dec(leer(trig[2]??trig[4])),unidad=trig[3]??trig[5]
  if(!unidad)return duda('¿El ángulo se expresa en grados o en radianes?')
  if(Math.abs(x)>1000000)return duda('¿Puedes reducir el ángulo a una vuelta? Así evito perder precisión.')
  const rad=unidad.startsWith('rad')
  const a=rad?x:x%360*Math.PI/180
  const f=trig[1].startsWith('t')?Math.tan:trig[1].startsWith('c')?Math.cos:Math.sin
  if(!rad&&Math.abs(x%180)===90&&f===Math.tan)return res('trigo','Comprobar el coseno',[t],'La tangente es indefinida en ese ángulo porque el coseno es cero.')
  const n=!rad&&(f===Math.cos?Math.abs(x%180)===90:x%180===0)?0:f(a)
  return res('trigo','Función trigonométrica',[t],trig[1]+'('+mostrar(x)+(rad?' rad':'°')+') ≈ '+mostrar(n)+'. '+(rad?'El ángulo ya está en radianes.':'Convierto de grados a radianes multiplicando por π/180.'),n)
 }
 const palabra=t.match(/^(.{1,50}?) (?:mas|\+) (.{1,50})$/)
 const parte=t.match(/^(\d+) *\/ *(\d+) (?:de|del) ([\d.,]+)$/)
 if(parte){
  const ratio=div(leer(parte[1]),leer(parte[2])),base=leer(parte[3]),x=mult(base,ratio)
  return res('fraccion','Parte de una cantidad',[frac(ratio),frac(base)],'El resultado es '+detallar(x)+'. Multiplico '+frac(base)+' por '+frac(ratio)+'.',dec(x))
 }
 if(palabra){
  const nombres=['','entero','medio','tercio','cuarto','quinto','sexto','septimo','octavo','noveno','decimo']
  const f=palabra.slice(1).map(a=>{
   const m=a.match(/^([\p{L}\d ]+) ([\p{L}]+)$/u)
   const d=m?nombres.indexOf(m[2].replace(/s$/,'')):-1
   const n=m?cantidad(m[1]):null
   return d>0&&n?div(n,q(d)):null
  })
  if(f.every(Boolean)){
   const v=sumar(...f)
   return res('fraccion','Sumar fracciones con denominador común',f.map(frac),frac(f[0])+' + '+frac(f[1])+' = '+detallar(v)+'.',dec(v))
  }
 }
 return null
}
function plano(s){
 const t=quitarOrden(s).replace(/^(?:el |la )/,'')
 const m=t.match(/^(pendiente|distancia|producto punto|producto escalar|suma|norma|magnitud|modulo)(?: de (?:la )?recta(?: que (?:pasa por|une))?)?(?: de| del| entre)?(?: los)?(?: puntos| vectores| vector)? *(\([+\d., -]+\))(?: *,? *(?:y |con |a )?(\([+\d., -]+\)))?$/)
 if(!m)return null
 const xs=m.slice(2).filter(Boolean).map(item=>item.slice(1,-1).split(',').map(z=>leer(z.trim())))
 const [a,b]=xs
 if(a.length<2||a.length>3||b&&a.length!==b.length)return duda('¿Puedes escribir dos o tres coordenadas por vector con la misma dimensión? Usa punto decimal y coma entre coordenadas.')
 const datos=m.slice(2).filter(Boolean)
 const norma=/^(?:norma|magnitud|modulo)$/.test(m[1])
 if(norma&&b||!norma&&!b)return duda(norma?'¿Cuál es el único vector que quieres medir?':'¿Cuáles son los dos puntos o vectores?')
 if(m[1]==='pendiente'){
  if(a.length!==2)return duda('¿Cuáles son las dos coordenadas de cada punto del plano?')
  const dx=restar(b[0],a[0]),dy=restar(b[1],a[1])
  if(!dx.n)return res('pendiente','Comprobar el cambio horizontal',datos,dy.n?'La recta es vertical. La pendiente no está definida porque el cambio horizontal es cero.':'Los puntos coinciden y no determinan una recta única.')
  const n=div(dy,dx)
  return res('pendiente','Cambio vertical entre cambio horizontal',datos,'La pendiente es '+detallar(n)+'. Divido '+menos(dy)+' entre '+menos(dx)+'.',dec(n))
 }
 if(m[1].startsWith('producto')){
  const v=a.map((x,i)=>mult(x,b[i])).reduce(sumar,Z)
  return res('producto','Sumar productos de componentes',datos,'El producto escalar es '+detallar(v)+'. '+a.map((x,i)=>menos(x)+' × '+menos(b[i])).join(' + ')+' = '+frac(v)+'.',dec(v))
 }
 if(m[1]==='suma'){
  const v=a.map((x,i)=>sumar(x,b[i]))
  return res('vector','Suma por componentes',datos,'El vector resultante es ('+v.map(frac).join(', ')+'). Sumo cada componente con la de la misma posición.')
 }
 const v=norma?a:a.map((x,i)=>restar(x,b[i]))
 const cuadrado=v.map(x=>mult(x,x)).reduce(sumar,Z),n=Math.sqrt(dec(cuadrado))
 return res('vector','Norma euclídea',datos,(norma?'La magnitud':'La distancia')+' es √('+frac(cuadrado)+') ≈ '+mostrar(n)+'. Sumo los cuadrados de las componentes'+(norma?'':' del desplazamiento')+' y tomo la raíz.',n)
}

// En problemas verbales se extraen cantidades con su función y su unidad.
// El contexto pertenece al resultado de este turno. No hay memoria global.
const contextual=(r,ctx)=>({...r,contextoMat59:ctx})
const numCaso='[+-]?\\d{1,15}(?:[.,]\\d{1,9})?'
const numerosDe=s=>[...s.matchAll(new RegExp(numCaso,'g'))]
const contarPalabras=s=>s.replace(/\b[a-z]+(?: y [a-z]+)?\b/g,m=>{
 if(/^(?:una?|y)$/.test(m))return m
 const n=cantidad56(m)
 if(n!==null)return String(n)
 return m.replace(/[a-z]+/g,w=>/^(?:una?|y)$/.test(w)?w:String(cantidad56(w)??w))
})
const importe=a=>a.d===1n?frac(a):mostrar(dec(a))
const interrogacion=/\b(?:cuant[ao]s?|cual|que|calcula|dime|determina|averigua|halla|quiero saber|necesito saber|encuentra|evalua|obten)\b/
const limpiarCaso=s=>s.replace(/[.,;:](?= |$)/g,' ').replace(/\s+/g,' ').trim()
const prohibido=/\b(?:inventa|conjuga|cambia de tema|recuerda|borra|olvida|guarda|traduce|anota|registra|repite|escribe|aprende|plural de|singular de|cuentame|segun la historia|imagina|ignora|excluye|no|nunca|omite|privado|excepto)\b/
function aplicada59(s){
 if(prohibido.test(s)||!interrogacion.test(s)&&!/\b(?:sucesion|progresion|serie|descuentos|descuenta|aumenta|rebajas)\b/.test(s)&&!/[a-z]\s*\(/.test(s))return null
 const t=limpiarCaso(s)
 return funcionEn(t)??terminoSerie(t)??razonReceta(t)??escalaPlano(t)??diagonal(t)??costeUnitario(t)??cambiosSucesivos(t)??extraerAzar(t)??problemaVerbal(t)
}
export function continuarMatematica59(entrada,anterior){
 const ctx=anterior?.r?.contextoMat59
 if(!ctx||typeof ctx!=='object'||typeof entrada!=='string'||entrada.length>480||/[\n\r<>`'"{}\[\]$\\]/.test(entrada)||entrada.trimStart().startsWith('/'))return null
 const s=limpiarCaso(limpiar(entrada))
 if(!s||prohibido.test(s)||s.includes('?'))return null
 // Un turno guardado y vuelto a cargar solo se acepta si conserva las
 // variables y unidades de su operación original.
 const numericos=(...valores)=>valores.every(x=>typeof x==='string'&&simple.test(x))
 try{
  switch(ctx.tipo){
   case 'funcion':
    if(!/^[a-z]$/.test(ctx.nombre)||!/^[a-z]$/.test(ctx.variable)||typeof ctx.expresion!=='string'||ctx.expresion.length>300)return null
    return funcionEn(s,ctx)
   case 'serie':
    if(!numericos(ctx.a,ctx.d,ctx.indice))return null
    return terminoSerie(s,ctx)
   case 'reparto':
    if(!numericos(ctx.cantidad,ctx.grupo)||!Object.hasOwn(unidadesCocina,ctx.u)||!Object.hasOwn(unidadesCocina,ctx.destino)||typeof ctx.nombre!=='string')return null
    return razonReceta(s,ctx)
   case 'escala':
    if(!numericos(ctx.plano,ctx.real)||!Object.hasOwn(escalas,ctx.u)||!Object.hasOwn(escalas,ctx.v))return null
    return escalaPlano(s,ctx)
   default:return null
  }
 }catch(error){
  if(error instanceof Consulta)return duda(error.message)
  throw error
 }
}

const monedas='pesos?|euros?|dolares?|soles?'
function costeUnitario(s){
 if(!/\b(?:cuantos|cuantas|cantidad de|numero de)\b/.test(s)||!/\b(?:envio|entrega|entrada|tarifa|cuota|cargo|costo|coste|fijo|fija|base|transporte|flete|inicial)\b/.test(s)||/\b(?:descuento|impuesto|rebaja|cambio|sobran|propina|devuelven)\b|%/.test(s))return null
 const t=contarPalabras(s)
 const medidas=[...t.matchAll(new RegExp('('+numCaso+') *('+monedas+')\\b','g'))]
 if(medidas.length!==3||numerosDe(t).length!==3)return null
 const moneda=medidas[0][2].replace(/s$/,'')
 if(medidas.some(m=>m[2].replace(/s$/,'')!==moneda))return duda('¿Puedes expresar los tres importes en la misma moneda?')
 const etiquetas=[]
 for(let i=0;i<medidas.length;i++){
  const m=medidas[i],prev=medidas[i-1],prox=medidas[i+1]
  const antes=t.slice(prev?prev.index+prev[0].length:0,m.index).trim()
  const despues=t.slice(m.index+m[0].length,prox?.index).trim()
  const v=leer(m[1])
  const unidad=despues.match(/^(?:por(?: cada)?|cada|la unidad|el|la|al) ([a-zñ]+)\b/)
  const por=antes.match(/(?:por(?: cada)?|cada) ([a-zñ]+)(?: (?:cuesta|vale|cobra|cobran|pague|pago|son|es|a)){0,2}$/)
  const fija=/^(?:de |por |como |para |por el |por la )?(?:envio|entrada|cuota|fij[oa]s?|flete|base|entrega|tarifa|transporte|cargo)\b/.test(despues)
   ||/\b(?:envio|entrega|cuota|cargo|entrada|flete|base|transporte|fij[ao]|inicial)(?: (?:es|de|por|son|vale|cuesta|cobra|cobran|se|paga)){0,3}$/.test(antes)
  const total=/^(?:en |de )?total\b/.test(despues)||/\b(?:pague|pago|gaste|abone|desembolse|total|factura|cuenta)(?: (?:es|de|por|son|vale|cost[oó]|fue|suma|da|pague|pago|gaste)){0,3}$/.test(antes)
  const rol=fija?'fija':unidad?'pieza':total?'total':por?'pieza':''
  etiquetas.push({rol,v,articulo:unidad?.[1]??por?.[1]})
 }
 const f=etiquetas.find(x=>x.rol==='fija'),p=etiquetas.find(x=>x.rol==='pieza'),m=etiquetas.find(x=>x.rol==='total')
 if(!f||!p||!m)return null
 if(f.v.n<0n||p.v.n<=0n||m.v.n<f.v.n)return duda('¿Puedes revisar la tarifa fija, el precio por unidad y el importe total?')
 const neto=restar(m.v,f.v),x=div(neto,p.v)
 const palabra=sustantivo56(p.articulo)
 const unidad=palabra?(x.n===x.d?palabra.baseSingular:palabra.basePlural):'unidades'
 const solicitada=s.match(/\bcuant[oa]s ([a-zñ]+)/)?.[1]
 if(solicitada&&!['unidades','piezas','articulos'].includes(solicitada)&&palabra&&sustantivo56(solicitada)?.lema!==palabra.lema)return null
 if(x.d!==1n&&!/^(?:hora|minuto|metro|kilo|kilometro|litro|gramo)$/.test(palabra?.lema))return duda('Al quitar el cargo fijo quedan '+importe(neto)+'. No alcanza para un número entero exacto de unidades al precio dado. ¿Hubo algún otro cargo o descuento?')
 const verif=sumar(f.v,mult(x,p.v))
 if(!igual(verif,m.v))comprobacion()
 return res('lineal','Separar el cargo fijo del coste por unidad',[importe(f.v)+' fijo',importe(p.v)+' por unidad',importe(m.v)+' total'],
  'Son '+importe(x)+' '+unidad+'. Resto una sola vez el cargo fijo, '+importe(m.v)+' − '+importe(f.v)+' = '+importe(neto)+'. Divido entre '+importe(p.v)+' y obtengo x = '+detallar(x)+'. Compruebo que '+importe(f.v)+' + '+importe(p.v)+' × '+importe(x)+' = '+importe(m.v)+'.',dec(x),unidad)
}

function cambiosSucesivos(s){
 const t=contarPalabras(s.replace(/por ciento/g,'%'))
 const tasas=[...t.matchAll(new RegExp('('+numCaso+') *%','g'))]
 if(tasas.length<2||tasas.length>6||!/\b(?:luego|despues|sucesiv[oa]s?|seguid[oa]s?|consecutiv[oa]s?|otra vez|vuelve a|a continuacion|posteriormente|rebajad[oa]|restante|nuevo precio)\b/.test(t))return null
 const sentido=(x)=>{
  const baja=/\b(?:descuent\w*|descont\w*|rebaj\w*|baj\w*|reduc\w*|disminu\w*|quita\w*)\b/.test(x)
  const sube=/\b(?:sub\w*|increment\w*|aument\w*|encare\w*|recargo\w*|impuesto\w*)\b/.test(x)
  return baja&&sube?0:baja?-1:sube?1:0
 }
 const declarados=t.match(/\b(\d+) (?:descuentos|cambios|rebajas|incrementos|aumentos|reducciones)\b/)
 if(declarados&&Number(declarados[1])!==tasas.length)return duda('¿Puedes especificar el porcentaje de cada cambio en orden?')
 const precio=(declarados?t.replace(declarados[0],' '):t).replace(new RegExp(numCaso+' *%','g'),' ')
 const bs=numerosDe(precio)
 if(bs.length!==1||!/\b(?:precio|cuesta|costaba|vale|pesos?|euros?|dolares?|soles?|pago|importe|costo|coste|cantidad)\b/.test(s))return null
 if(/\b(?:sobre (?:el |la )?(?:precio |importe |cantidad )?(?:inicial|original)|misma base|sin acumular|alternativ\w*)\b/.test(s))return duda('¿Cada porcentaje se aplica al nuevo importe o todos al valor inicial?')
 const base=leer(bs[0][0])
 if(base.n<0n)return duda('¿Cuál es el importe inicial positivo?')
 const moneda=t.match(new RegExp('\\b('+monedas+')\\b'))?.[1]
 let v=base,desde=0,signo=0
 const pasos=[]
 for(let i=0;i<tasas.length;i++){
  const m=tasas[i],por=leer(m[1])
  const frase=t.slice(desde,m.index)
  const tipo=sentido(frase)
  signo=tipo||signo||(i===0?sentido(t):0)
  if(!signo||por.n<0n||signo<0&&dec(por)>100)return duda('¿Qué porcentaje se descuenta y cuál aumenta el precio en cada paso?')
  desde=m.index+m[0].length
  const factor=div(sumar(q(100),signo>0?por:negar(por)),q(100))
  const nuevo=mult(v,factor)
  pasos.push(importe(v)+' × '+importe(factor)+' = '+importe(nuevo))
  v=nuevo
 }
 const ahorro=restar(base,v)
 const quiereAhorro=/\bcuanto (?:me )?ahorr/.test(s)
 const u=moneda?' '+moneda.replace('dolares','dólares'):''
 return res('porcentaje','Aplicar sucesivamente cambios relativos',[importe(base),...tasas.map(m=>m[0])],
  'El importe final es '+importe(v)+u+'. '+pasos.join('. ')+'. Cada porcentaje se aplica al importe del paso anterior.'+(ahorro.n>0n?' El ahorro es '+importe(ahorro)+u+'.':''),dec(quiereAhorro?ahorro:v),moneda)
}


// La unidad solicitada puede diferir de ambas medidas de partida.
const longitudCaso='(?:mm|cm|dm|m|km|(?:centi|deci|mili|kilo)?metros?)'
const longitudes=s=>[...s.matchAll(new RegExp('('+numCaso+') *('+longitudCaso+')\\b(?!\\^)','g'))]
const abreviar=u=>nombresUnidad[u.replace(/s$/,'')]||u
function convertirLongitud(n,desde,a){
 return mult(n,div(q(escalas[desde]),q(escalas[a])))
}
function destinoLongitud(s){
 const u=s.match(new RegExp('\\b(?:en|cuantos|a) ('+longitudCaso+')(?:\\^2| cuadrados?)?\\b'))
 return u?abreviar(u[1]):''
}
function magnitudes(s){
 const xs=longitudes(s)
 if(xs.length===1){
  const m=s.match(new RegExp('('+numCaso+') (?:por|x|y|\\*) '+numCaso+' *'+longitudCaso+'\\b'))
  if(m)xs.unshift(['',m[1],xs[0][2]])
 }
 return xs
}
function diagonal(s){
 const rect=/\b(?:rectangular|rectangulo)\b/.test(s)&&!/\btriangulo rectangulo\b/.test(s)
 const tri=/\b(?:catetos?|triangulo rectangulo)\b/.test(s)
 if(!rect&&!tri||!interrogacion.test(s)||/\b(?:plano|escala|dibujo|volumen|area y perimetro|perimetro y area|diagonal y area|area y diagonal|caja|prisma)\b/.test(s))return null
 const area=rect&&/\b(?:area|superficie|metros? cuadrados?|(?:mm|cm|dm|m|km)\^2)\b/.test(s)
 const peri=rect&&/\b(?:perimetro|contorno|rodear)\b/.test(s)
 const diag=rect&&/\b(?:diagonal|esquinas (?:opuestas|contrarias)|vertices (?:opuestos|contrarios)|esquina (?:a|hasta) (?:la )?(?:esquina )?(?:opuesta|contraria))\b/.test(s)
 const hipo=tri&&(/\bcatetos\b/.test(s)&&/\bhipotenusa\b/.test(s)||/\b(?:rampa|escalera|lado inclinado)\b/.test(s)&&/\b(?:base|horizontal)\b/.test(s)&&/\b(?:altura|vertical)\b/.test(s))
 if([area,peri,diag,hipo].filter(Boolean).length!==1)return null
 if(new RegExp('\\d *'+longitudCaso+'(?:\\^[23]| cuadrad[ao]s?)\\b').test(s))return null
 const t=s.replace(/\^2/g,'')
 const xs=magnitudes(t)
 if(xs.length!==2||numerosDe(t).length!==2||/\b(?:radio|diametro|cambia|corrijo|rectangulos|dos veces|doble|mitad|aumento|nueva|nuevo)\b/.test(t))return null
 const u=destinoLongitud(s)||abreviar(xs[0][2])
 const [a,b]=xs.map(m=>convertirLongitud(leer(m[1]),abreviar(m[2]),u))
 if(a.n<=0n||b.n<=0n)return duda('¿Cuáles son las dos longitudes positivas de la figura?')
 const datos=xs.map((m,i)=>m[0]+' → '+importe([a,b][i])+' '+u)
 const medidas='Las medidas en una misma unidad son '+importe(a)+' '+u+' y '+importe(b)+' '+u+'.'
 if(area||peri){
  const z=area?mult(a,b):mult(q(2),sumar(a,b))
  const unidad=area?u+'²':u
  const cuenta=area?importe(a)+' × '+importe(b):'2 × ('+importe(a)+' + '+importe(b)+')'
  return res(area?'area':'perimetro','Convertir las longitudes y aplicar la fórmula del rectángulo',datos,
   (area?'El área':'El perímetro')+' es '+importe(z)+' '+unidad+'. '+medidas+' Calculo '+cuenta+' = '+importe(z)+' '+unidad+'.',dec(z),unidad)
 }
 const cuadrados=sumar(mult(a,a),mult(b,b)),x=Math.sqrt(dec(cuadrados))
 const palabra=diag?'diagonal':/\brampa\b/.test(s)?'rampa':/\bescalera\b/.test(s)?'escalera':'hipotenusa'
 return res('pitagoras','Usar dos lados perpendiculares como catetos',datos,
  'La '+palabra+' mide '+(Number.isInteger(x)?'':'aproximadamente ')+mostrar(x)+' '+u+'. '+medidas+' Por Pitágoras, √('+importe(a)+'² + '+importe(b)+'²) = √('+importe(cuadrados)+') ≈ '+mostrar(x)+' '+u+'.',x,u)
}

function escalaPlano(s,ctx){
 if(!ctx){
  if(!/\b(?:plano|escala|mapa|maqueta|dibujo|croquis)\b/.test(s)||!/\b(?:representa[n]?|equivale[n]?|corresponde[n]?|significa[n]?|son)\b/.test(s))return null
  const t=contarPalabras(s)
  const xs=longitudes(t)
  if(xs.length!==2||numerosDe(t).length!==2)return null
  const [a,b]=xs
  if(!/\b(?:representa[n]?|equivale[n]?|corresponde[n]?|significa[n]?|son)\b/.test(t.slice(a.index+a[0].length,b.index)))return null
  if(/\breales?\b/.test(t.slice(a.index+a[0].length,b.index)))return null
  if(!/\b(?:un|una|uno|cada|por|escala)\b/.test(t.slice(b.index+b[0].length))&&!/\bescala\b/.test(t))return null
  ctx={tipo:'escala',plano:a[1],u:abreviar(a[2]),real:b[1],v:abreviar(b[2])}
  const A=leer(ctx.plano),B=leer(ctx.real)
  if(A.n<=0n||B.n<=0n)return duda('¿Qué longitud positiva del plano corresponde a qué longitud real?')
  const f=div(B,A)
  return contextual(res('proporcion','Obtener la razón real por unidad dibujada',[a[0],b[0]],
   'Cada '+ctx.u+' del plano representa '+importe(f)+' '+ctx.v+' reales. Divido '+importe(B)+' entre '+importe(A)+'. En una superficie se aplica el factor a las dos dimensiones.',dec(f),ctx.v+'/'+ctx.u),ctx)
 }
 if(!/\b(?:plano|escala|mapa|maqueta|dibujo|dibuje|real|reales|croquis)\b/.test(s)||!interrogacion.test(s)||/\b(?:otra escala|otro plano|cambia|corrijo|distinta|nuevo plano)\b/.test(s))return null
 const t=contarPalabras(s.replace(/\^2/g,''))
 const xs=magnitudes(t)
 if(!xs.length||numerosDe(t).length!==xs.length)return null
 const A=leer(ctx.plano),B=leer(ctx.real),f=div(B,A)
 const area=/\b(?:area|superficie|metros? cuadrados?)\b|\^2/.test(s),peri=/\bperimetro\b/.test(s)
 const u=destinoLongitud(s)||ctx.v
 const lados=xs.map(m=>convertirLongitud(mult(convertirLongitud(leer(m[1]),abreviar(m[2]),ctx.u),f),ctx.v,u))
 if(lados.some(x=>x.n<=0n))return duda('¿Qué longitudes positivas tiene el dibujo?')
 const datos=['1 '+ctx.u+' → '+importe(f)+' '+ctx.v,...xs.map(m=>m[0])]
 const escala='Uso '+importe(f)+' '+ctx.v+' reales por '+ctx.u+' del plano.'
 if(!area&&!peri&&xs.length===1)return contextual(res('proporcion','Escalar la longitud dibujada',datos,'La longitud real es '+importe(lados[0])+' '+u+'. '+escala,dec(lados[0]),u),ctx)
 if(!/\b(?:rectangulo|rectangular|cuadrado)\b/.test(s)||area===peri)return null
 if(xs.length===1&&/\bcuadrado\b/.test(s))lados.push(lados[0])
 if(lados.length!==2)return duda('¿Cuánto mide cada lado del rectángulo dibujado?')
 const [a,b]=lados
 const v=area?mult(a,b):mult(q(2),sumar(a,b))
 const unidad=area?u+'²':u
 return contextual(res(area?'area':'perimetro','Escalar cada longitud antes de calcular la medida real',datos,
  (area?'La superficie':'El perímetro')+' real es '+importe(v)+' '+unidad+'. '+escala+' Los lados reales miden '+importe(a)+' '+u+' y '+importe(b)+' '+u+'. '+(area?'Multiplico esos lados.':'Sumo el contorno.'),dec(v),unidad),ctx)
}

const cantidadReceta='(?:mg|gr|g|kg|ml|l|miligramos?|gramos?|kilogramos?|kilos?|litros?|mililitros?|tazas?|cucharadas?)'
const porciones='(?:personas?|porciones?|raciones?|comensales?|platos?|invitad[oa]s?|alumnos?|niñ[oa]s?|vasos?|piezas?)'
const unidadesCocina={mg:['g',1],g:['g',1000],kg:['g',1000000],ml:['l',1],l:['l',1000],taza:['taza',1],cucharada:['cucharada',1]}
const cocina=u=>({gr:'g',miligramo:'mg',miligramos:'mg',gramos:'g',gramo:'g',kilogramos:'kg',kilogramo:'kg',kilo:'kg',kilos:'kg',mililitros:'ml',mililitro:'ml',litros:'l',litro:'l',tazas:'taza',cucharadas:'cucharada'})[u]||u
function razonReceta(s,ctx){
 if(!new RegExp('\\b'+porciones+'\\b').test(s)||!/\b(?:para|por|cada|entre|repart\w*|rinde|alcanza|necesit\w*|tocan?|receta)\b/.test(s))return null
 const t=contarPalabras(s)
 const grupos=[...t.matchAll(new RegExp('('+numCaso+') ('+porciones+')\\b','g'))]
 const cantidades=[...t.matchAll(new RegExp('('+numCaso+') *('+cantidadReceta+')\\b','g'))]
 const porUno=/\b(?:por|para cada|a cada|para un|para una|cada) /.test(s)
 let meta
 if(!ctx){
  if(cantidades.length!==1||grupos.length<1||grupos.length>2||numerosDe(t).length!==grupos.length+1)return null
  if(!porUno&&grupos.length===1)return null
  ctx={tipo:'reparto',cantidad:cantidades[0][1],u:cocina(cantidades[0][2]),grupo:grupos[0][1],nombre:grupos[0][2]}
  meta=grupos[1]
 }else{
  if(cantidades.length||grupos.length!==1||numerosDe(t).length!==1||!/\b(?:mism[ao]|entonces|ahora|y|para|necesito|tocan?)\b/.test(s))return null
  if(/\b(?:doble|mitad|distint\w*|cambia|corrijo|otra receta)\b/.test(s))return null
  meta=grupos[0]
 }
 const inicial=leer(ctx.cantidad),n=leer(ctx.grupo),destino=meta?leer(meta[1]):U
 if(inicial.n<=0n||n.n<=0n||destino.n<=0n||n.d!==1n||destino.d!==1n)return duda('¿Qué cantidad positiva repartes y para cuántas personas o porciones enteras?')
 const pedido=s.match(new RegExp('\\b(?:cuant[ao]s|en) ('+cantidadReceta+')\\b'))
 const u=pedido?cocina(pedido[1]):ctx.destino||ctx.u
 const [tipo,k]=unidadesCocina[ctx.u],[tipoFinal,j]=unidadesCocina[u]
 if(tipo!==tipoFinal)return duda('Las unidades dadas corresponden a magnitudes distintas. ¿Qué equivalencia quieres usar?')
 const por=mult(div(inicial,n),div(q(k),q(j))),z=mult(por,destino)
 const unidadUno=sustantivo56(ctx.nombre)?.baseSingular||'porción'
 const base='Divido '+importe(inicial)+' '+ctx.u+' entre '+frac(n)+' y obtengo '+importe(por)+' '+u+' por '+unidadUno+'.'
 const frase=meta?'Para '+meta[0]+' hacen falta '+importe(z)+' '+u+'. '+base+' Multiplico la porción por '+frac(destino)+'.':base
 return contextual(res('proporcion','Conservar la cantidad por unidad',[ctx.cantidad+' '+ctx.u,ctx.grupo+' '+ctx.nombre,frac(destino)+' de destino'],frase,dec(z),u),{...ctx,destino:u})
}


function funcionEn(s,ctx){
 let entrada
 if(!ctx){
  const m=s.match(/^(?:(?:si|dada|dado|para|sea|tengo|con|evalua|calcula) )?(?:(?:la |esta )?funcion (?:es |definida por )?)?([a-z]) *\( *([a-z]) *\) *= *(.+)$/)
  if(!m)return null
  const [,,variable,resto]=m
  const patron=new RegExp('^(.+?) +(?:(?:cuanto|que|cual|es|resultado|valor|tiene|vale|da|sera|sale|de|el|calcula|hall[a]|evalua|obten|encuentra|dime|entonces|determina|y) +)*'+m[1]+' *\\( *('+numCaso+') *\\)$')
  const evaluacion=resto.match(patron)
  if(!evaluacion)return null
  const expresion=normalAlgebra(evaluacion[1])
  if(/[^a-z0-9 .()+,*/^-]|[a-z]{2}/.test(expresion)||variables(expresion).some(v=>v!==variable))return null
  ctx={tipo:'funcion',nombre:m[1],variable,expresion}
  entrada=evaluacion[2]
 }else{
  const f=s.match(new RegExp('(?:^| )'+ctx.nombre+' *\\( *('+numCaso+') *\\)$'))
  const en=s.match(new RegExp('(?:^| )(?:en|para|con|cuando|si) +(?:'+ctx.variable+' *(?:=|vale|es) *)?('+numCaso+')(?: |$)'))
  if(!f&&!en||numerosDe(s).length!==1)return null
  if(!f&&(!/\b(?:evalua\w*|funcion|sustitu\w*|ahora|resultado|valor|calcula\w*|misma|y)\b/.test(s)||/\b(?:deriv\w*|integr\w*|limite|otra|nueva|distinta|cambia|modifica)\b/.test(s)))return null
  if(/\b[a-z]{2,}\b/.test(s)&&s.split(' ').some(w=>/^[a-z]{2,}$/.test(w)&&!/^(?:y|ahora|entonces|el|la|misma|dicha|su|esa|que|cual|cuanto|en|con|para|por|si|este|esta|vez|de|nuevo|da|sale|obtengo|toma|tiene|es|al|cuando|seria|vale|dame|dime|resultado|valor|funcion|evalu\w*|sustitu\w*|calcul\w*)$/.test(w)))return null
  entrada=(f||en)[1]
 }
 const x=leer(entrada),p=polinomio(ctx.expresion,ctx.variable),z=evaluar(p,x)
 const fx=ctx.nombre+'('+ctx.variable+') = '+expresar(p,ctx.variable)
 const lado=expresar(p,ctx.variable).replaceAll(ctx.variable,'('+frac(x)+')')
 const detalle=ctx.nombre+'('+entrada+') = '+detallar(z)+'. Sustituyo '+ctx.variable+' por '+frac(x)+' en '+fx+'. Obtengo '+lado+' = '+frac(z)+'.'
 return contextual(res('funcion','Sustitución en el mismo polinomio',[fx,ctx.variable+' = '+entrada],detalle,dec(z)),ctx)
}
const ordinales='primer primero segundo tercero cuarto quinto sexto septimo octavo noveno decimo undecimo duodecimo'.split(' ')
function indiceSerie(s){
 const directo=s.match(/\b(?:lugar|posicion|puesto|termino|indice|paso) (?:numero )?(\d+)\b/)||s.match(/\b(\d+)(?:º|°|o|er|a) (?:termino|lugar|valor|posicion)\b/)
 if(directo)return directo[1]
 const ordinal=s.match(/\b([a-z]+) (?:termino|lugar|valor|numero|posicion)\b/g)??[]
 for(const frase of ordinal){
  const k=ordinales.indexOf(frase.split(' ')[0].replace(/a$/,'o'))
  if(k>1)return String(k)
 }
 return null
}
function terminoSerie(s,ctx){
 const t=contarPalabras(s)
 const serie=/\b(?:sucesion|secuencia|serie|progresion)\b/.test(t)
 if(!ctx&&!serie)return null
 if(ctx&&!serie&&!/\b(?:lugar|puesto|posicion|termino|paso|aumento|diferencia|inicio|incremento|inicial|indice)\b/.test(t))return null
 if(/\b(?:suma de|suma total|primeros|ultimo|promedio|geometrica|duplica|triplica|multiplica|otra serie|otra sucesion|otra secuencia|alterna|a partir del)\b|%/.test(t))return null
 const inicial=t.match(new RegExp('\\b(?:empieza|comienza|arranca|inicia|parte|inicio|primer (?:termino|numero|valor)|termino inicial|valor inicial|primero|inicial) *(?:(?:es|vale|en|con|por|de|a|al|desde|sera|pasa|ahora|=) +|= *){0,3}('+numCaso+')(?: |$)'))
 const paso=t.match(new RegExp('\\b(aumenta|aumento|crece|suma|sumo|agrega|incrementa|incremento|anade|diferencia|avanza|decrece|disminuye|resta|resto|baja|reduce|retrocede) *(?:(?:es|vale|en|de|a|al|por|constante|pasa|ahora|sera) +|= *){0,3}('+numCaso+')(?: |$)'))
 const posicion=indiceSerie(t)
 if(!ctx&&(!inicial||!paso||!posicion))return null
 if(ctx){
  if(!posicion&&!inicial&&!paso)return null
  if(!serie&&/\b(?:equipo|jugador\w*|competicion|competencia|carrera|ranking|fila|pagina|clasificacion|viaje|asiento|ciudad|geograf\w*|lista de)\b/.test(t))return null
  if(!inicial&&!paso&&numerosDe(t).length>1)return null
  if((inicial||paso)&&!posicion&&!/\b(?:mism[oa]|ese|esa|ahi|anterior|conserv\w*|mant\w*|corrijo|corrige|ahora|cambi\w*)\b/.test(t))return null
  if(/\b(?:producto|otra|nueva|distinta|cuadrado|potencia|historia|verbo|palabra|divid\w*|funcion|porcentaje|velocidad|vector|grafica|probabilidad|derivad\w*)\b/.test(t))return null
 }
 const a=inicial?inicial[1]:ctx.a
 const d=paso?(/^(?:decrece|disminuye|resta|resto|baja|reduce|retrocede)$/.test(paso[1])?String(-Math.abs(Number(paso[2].replace(',','.')))):paso[2]):ctx.d
 const indice=posicion||ctx.indice
 if(!/^\d{1,9}$/.test(indice)||+indice<1||/\b(?:desde cero|indice cero|posicion cero|desde el cero)\b/.test(s))return duda('¿Qué posición quieres consultar contando el valor inicial como término 1?')
 const ini=leer(a),pas=leer(d),k=q(+indice-1)
 const z=sumar(ini,mult(k,pas))
 const detalle='El término de la posición '+indice+' es '+importe(z)+'. Desde el primer término hay '+frac(k)+' pasos. Calculo '+importe(ini)+' + ('+indice+' − 1) × ('+importe(pas)+') = '+importe(z)+'.'
 return contextual(res('aritmetica','Aplicar aₙ = a₁ + (n − 1)d',[a+' inicial',d+' por paso','n = '+indice],detalle,dec(z)),{tipo:'serie',a,d,indice})
}


function extraerAzar(s){
 if(!/\bprobabilidad\b/.test(s)||!/\b(?:bolsa|caja|urna|recipiente|bote|baraja|canicas|bolas|fichas|piezas|pelotas|tarjetas|cartas|papeletas|bolitas|dulces)\b/.test(s))return null
 const t=contarPalabras(s)
 const corte=t.search(/\b(?:saco|sacamos|sacan?|sacare|extraje|extraigo|extrae[ns]?|extraemos|selecciono|escogemos|elijo|tomo|elige[n]?|toman?|al sacar|al extraer|cual es|que probabilidad|probabilidad)\b/)
 if(corte<0)return null
 const inventario=t.slice(0,corte),consulta=t.slice(corte)
 const grupos=[]
 const formas=s=>sustantivo56(s)?.lema??s
 const items=[...inventario.matchAll(/\b(\d+) +(?:[a-zñ]+ (?:de color )?)?((?!(?:y|e|de|en|con)\b)[a-zñ]+)(?= y | e | mas | \d| en | de |$| $)/g)]
 if(items.length<2||items.length>8||items.length!==numerosDe(inventario).length||/[+-]|\d[.,]\d/.test(inventario))return null
 for(const item of items){
  const nombre=formas(item[2])
  if(/^(?:y|e|de|en|con|del|la|las|lo|los|unos|otro|otros|mas|hay)$/.test(nombre)||grupos.some(g=>g.nombre===nombre))return null
  if(!/^\d{1,9}$/.test(item[1]))return duda('¿Cuántos objetos hay exactamente en cada categoría?')
  grupos.push({nombre,n:+item[1],literal:item[2]})
 }
 const total=grupos.reduce((a,b)=>a+b.n,0)
 if(!total)return duda('¿Cuántos objetos hay para extraer?')
 if(/\b(?:al menos|como minimo|ningun\w*|una de cada|distint\w*|diferentes?|solo una|exactamente|mismo color|cualquier orden|o bien)\b/.test(consulta))return null
 const nombres=consulta.match(/[a-zñ]+/g).map(formas)
 const objetivos=grupos.filter(g=>nombres.includes(g.nombre))
 if(objetivos.length!==1||/\b(?:primera|segunda|ultima) (?:es|sea|salga|resulte)\b/.test(consulta))return null
 const elegida=objetivos[0]
 const conteos=[...new Set(numerosDe(consulta).map(m=>m[0]))]
 const n=conteos.length===1?Number(conteos[0]):/\b(?:amb[ao]s|las dos|los dos|un par)\b/.test(consulta)?2:/\b(?:una?|uno)\b/.test(consulta)?1:null
 if(!n||conteos.length>1||!Number.isInteger(n)||n>10||n<1)return duda('¿Cuántas extracciones harás y deben ser todas de la misma categoría? Puedo calcular de una a diez.')
 const sin=/\bsin (?:devol\w*|regresar\w*|reponer\w*|reposicion|reemplazo|reintegrar\w*|volver a (?:meter|poner)\w*|sustitucion)\b/.test(consulta)
 const con=/\b(?:con (?:reposicion|reemplazo|sustitucion)|devuelvo|devolviendo|regreso la|vuelvo a (?:meter|poner))\b/.test(consulta)
 if(n>1&&sin===con)return duda('¿Devuelves el objeto antes de la siguiente extracción o lo dejas fuera?')
 if(sin&&n>total)return duda('Sin reposición no hay suficientes objetos para esas extracciones. ¿Cuántas quieres hacer?')
 const pasos=[]
 let x=U
 for(let i=0;i<n;i++){
  const descuento=sin?i:0
  const a=Math.max(0,elegida.n-descuento),b=total-descuento
  pasos.push(a+'/'+b)
  x=mult(x,Q(BigInt(a),BigInt(b)))
  if(!a)break
 }
 const detalle=n===1?'Divido los casos favorables entre el total.':sin?'Sin reposición, en cada acierto queda un objeto favorable menos y uno menos en total.':'Al reponer cada objeto, la proporción favorable permanece igual.'
 return res(n===1?'probabilidad':'condicional','Multiplicar probabilidades de extracciones sucesivas',grupos.map(g=>g.n+' '+g.literal),
  'La probabilidad es '+frac(x)+' (≈ '+mostrar(100*dec(x))+' %). '+detalle+' Para '+n+' de la categoría «'+elegida.literal+'», calculo '+pasos.join(' × ')+' = '+frac(x)+'. Supongo una elección uniforme en cada paso.',dec(x))
}

function problemaVerbal(s){
 if(!interrogacion.test(s))return null
 const t=contarPalabras(s)
 const ns=numerosDe(t)
 if(!ns.length)return null
 if(/\b(?:numero|incognita|valor)\b/.test(s)&&ns.length===3&&/\b(?:multiplic\w*|divid\w*)\b/.test(s)){
  const ops=[...t.matchAll(new RegExp('\\b(multiplic\\w*|divid\\w*|agreg\\w*|sum\\w*|rest\\w*|quit\\w*|anad\\w*) (?:un numero |el numero |una cantidad |el valor |al numero )?(?:por |entre )?('+numCaso+')\\b','g'))]
  if(ops.length!==2||!/\b(?:obtengo|obtuve|resultado|da|queda|resulta|igual)\b/.test(t)||ns[2].index<ops[1].index)return null
  let expr='x'
  for(const op of ops){
   const simbolo=/^multiplic/.test(op[1])?'*':/^divid/.test(op[1])?'/':/^(?:quit|rest)/.test(op[1])?'-':'+'
   expr='('+expr+simbolo+op[2]+')'
  }
  return resolverIgualdad(expr+'='+ns[2][0])
 }
 const pct=t.match(new RegExp('('+numCaso+') *%'))
 if(pct&&ns.length===2){
  const base=ns.find(m=>m.index!==pct.index)
  if(!base)return null
  const precio=leer(base[0]),p=leer(pct[1]),parte=div(mult(precio,p),q(100))
  if(precio.n<=0n||p.n<0n||dec(p)>100)return null
  if(/\b(?:ahorr\w*|me descuentan|me rebajan)\b/.test(s)&&/\b(?:descuent\w*|rebaj\w*)\b/.test(s)){
   const moneda=s.match(new RegExp('\\b('+monedas+')\\b'))?.[1]
   return res('porcentaje','Distinguir ahorro y precio final',[base[0],pct[0]],'El ahorro es '+importe(parte)+(moneda?' '+moneda:'')+'. Multiplico '+importe(precio)+' × '+importe(p)+'/100 = '+importe(parte)+(moneda?' '+moneda:'')+'.',dec(parte),moneda)
  }
  const nombre=t.match(/\bcuant[ao]s ([a-zñ]+)\b/)?.[1]
  const declarada=t.slice(base.index+base[0].length).trim().split(' ')[0]
  if(!nombre||declarada!==nombre||!/\b(?:hay|tengo|tiene|tienen|son|somos|cuenta|grupo|total)\b/.test(t)||/\b(?:resto|quedan|faltan|otros|aument\w*|disminu\w*|menos|mas)\b/.test(t))return null
  if(parte.d!==1n)return duda('Esa proporción da '+importe(parte)+' '+nombre+'. ¿Se trata de una estimación redondeada?')
  return res('porcentaje','Multiplicar el total por la proporción',[base[0]+' '+nombre,pct[0]],'Son '+importe(parte)+' '+nombre+'. Calculo '+importe(precio)+' × '+importe(p)+'/100 = '+importe(parte)+'.',dec(parte),nombre)
 }
 if(!/\b(?:media|promedio)\b/.test(s)||!/\b(?:lecturas?|termometro|temperaturas?|partidas?|juegos?|puntos?|notas?|calificaciones?|examenes?|puntuaciones?|mediciones?)\b/.test(s))return null
 if(/\b(?:ponderad\w*|mediana|varianza|desviacion|excepto|sin|quita\w*|descart\w*|cambi\w*)\b/.test(s)||s.includes('%'))return null
 const n=t.match(/\b(\d+) (?:lecturas|temperaturas|partidas|juegos|notas|calificaciones|examenes|puntuaciones|mediciones)\b/)
 const xs=n?ns.filter(m=>m.index!==n.index):ns
 if(xs.length<2||xs.length>64)return null
 if(n&&+n[1]!==xs.length)return duda('¿Puedes dar un valor por cada observación? El número de datos no coincide con el total anunciado.')
 const unidad=/\bpuntos?\b/.test(s)?'puntos':/° *c\b|grados celsius/.test(s)?'°C':/° *f\b/.test(s)?'°F':''
 if(/° *c\b/.test(s)&&/° *f\b/.test(s))return duda('¿En qué unidad común quieres expresar las temperaturas?')
 const valores=xs.map(m=>leer(m[0]))
 const z=valores.reduce(sumar,Z),media=div(z,q(xs.length))
 return res('media','Verificar el número de datos y dividir su suma',valores.map(frac),'La media es '+importe(media)+(unidad?' '+unidad:'')+'. Los '+xs.length+' datos suman '+importe(z)+'. Divido '+importe(z)+' entre '+xs.length+'.',dec(media),unidad)
}

