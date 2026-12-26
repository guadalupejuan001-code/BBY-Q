// Material de consulta. Las respuestas numéricas se construyen más abajo
// a partir de los datos de la pregunta. No se ejecuta ni descarga ningún enlace.
import {cantidad56,sustantivo56} from './numero56.mjs'

const bio=n=>'https://openstax.org/books/biology-2e/pages/'+n+'-chapter-summary'
const glosario='https://www.genome.gov/es/genetics-glossary'
const tierra='https://ciencia.nasa.gov/ciencias-terrestres/datos-sobre-la-tierra/'
const cielo='https://ciencia.nasa.gov/sistema-solar/'
const luna=cielo+'la-luna/'
const sol='https://ciencia.nasa.gov/sol/'
const eclipses='https://ciencia.nasa.gov/eclipseslunares/'
const estaciones='https://spaceplace.nasa.gov/seasons/sp/'
const equinoccio='https://science.nasa.gov/solar-system/skywatching/night-sky-network/embracing-the-equinox/'
const agua='https://www.usgs.gov/water-science-school/science/el-ciclo-del-agua-water-cycle-spanish'
const clima='https://ciencia.nasa.gov/cambio-climatico/'
const tiempo=clima+'preguntas-frecuentes/cual-es-la-diferencia-entre-tiempo-y-clima/'
const invernadero=clima+'preguntas-frecuentes/que-es-el-efecto-invernadero/'
const placas='https://pubs.usgs.gov/gip/dynamic/understanding.html'
const sismos='https://www.usgs.gov/programs/earthquake-hazards/science-earthquakes'
const rocas='https://pubs.usgs.gov/bul/2195/b2195.pdf#page=9'
const volcanes='https://www.usgs.gov/programs/vhp/about-volcanoes'
const estrellas='https://ciencia.nasa.gov/universo/ciclo-de-vida-de-las-estrellas/'
const galaxia='https://starchild.gsfc.nasa.gov/docs/StarChild_Spanish/docs/StarChild/universe_level1/milky_way.html'
const agujero='https://science.nasa.gov/universe/black-holes/anatomy/'
const expansion='https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-cosmological-redshift/'
const distancias='https://science.nasa.gov/universe/cosmic-distances/'
const constantes='https://aa.usno.navy.mil/downloads/publications/Constants_2021.pdf#page=1'
const uaParsec='https://www.iau.org/static/resolutions/IAU2015_English.pdf#page=5'
const kepler='https://science.nasa.gov/solar-system/orbits-and-keplers-laws/'

function ficha(area,id,nombre,alias,explicacion,ejemplo,limite,conexiones,fuente){
 return {id:(area==='biologia'?'bio-':'cie-')+id,area,nombre,alias,explicacion,ejemplo,limite,conexiones,fuente}
}
const b=(fuente,...campos)=>ficha('biologia',...campos,typeof fuente==='number'?bio(fuente):fuente)
const c=(fuente,...campos)=>ficha('ciencias',...campos,fuente)

export const conceptosVida59=[
 b(1,'biologia','biología',['ciencias de la vida','estudio de los seres vivos'],
 'La biología estudia a los seres vivos, sus funciones, su historia y sus relaciones con el entorno.',
 'La caída de hojas puede estudiarse a escala de una célula, del árbol o de un bosque.',
 'Cada escala pide evidencias distintas. Observar un árbol dice poco sobre todos los bosques.',
 ['célula','evolución biológica','ecología']),
 b(4,'celula','célula',['células','unidad básica de la vida','unidad de los seres vivos'],
 'La célula es la unidad básica de los seres vivos. Una membrana delimita un interior donde ocurren procesos que mantienen la vida.',
 'Una neurona y una célula de una hoja tienen formas y tareas diferentes.',
 'Un organismo puede constar de una sola célula o de muchas células especializadas.',
 ['membrana celular','tejido','célula eucariota']),
 b(4,'eucariota','célula eucariota',['eucariotas','células eucariontes','eucarionte'],
 'Las células eucariotas suelen tener el ADN principal dentro de un núcleo y compartimentos internos rodeados de membrana.',
 'Un árbol y un hongo están hechos de células eucariotas.',
 'Algunas células especializadas pierden el núcleo al madurar, como los glóbulos rojos de los mamíferos.',
 ['núcleo celular','mitocondria','célula procariota']),
 b(4,'procariota','célula procariota',['procariotas','células procariontes','procarionte'],
 'La organización procariota carece de núcleo rodeado por una membrana. El ADN principal ocupa una región del interior celular.',
 'Las bacterias y las arqueas tienen esta organización.',
 'Compartir esa organización celular es compatible con una gran diversidad de formas de vida.',
 ['célula eucariota','membrana celular','ADN']),
 b(5,'membrana','membrana celular',['membrana plasmática','membrana de la célula','bicapa lipídica'],
 'La membrana celular es una barrera selectiva de lípidos y proteínas que regula el intercambio con el exterior y recibe señales.',
 'El oxígeno puede atravesar la bicapa. Muchos iones necesitan una proteína de paso.',
 'La pared celular de una planta queda por fuera y aporta una función de soporte distinta.',
 ['difusión','ósmosis','célula']),
 b(4,'nucleo','núcleo celular',['núcleo de la célula','núcleos celulares'],
 'El núcleo celular es un compartimento que encierra la mayor parte del ADN de una célula eucariota.',
 'En una célula de una hoja hay información genética tanto en el núcleo como en otros compartimentos.',
 'Mitocondrias y cloroplastos también contienen ADN.',
 ['ADN','célula eucariota','cromosoma']),
 b(4,'mitocondria','mitocondria',['mitocondrias','función de las mitocondrias'],
 'En la mitocondria ocurren etapas de la respiración celular aerobia que permiten obtener ATP aprovechando la energía química de los nutrientes.',
 'Las células musculares que sostienen un esfuerzo prolongado suelen contener muchas mitocondrias.',
 'Las plantas también tienen mitocondrias y respiran de día y de noche.',
 ['respiración celular','ATP','cloroplasto']),
 b(4,'cloroplasto','cloroplasto',['cloroplastos','función del cloroplasto'],
 'El cloroplasto es el compartimento donde las plantas y muchas algas realizan la fotosíntesis. Sus pigmentos captan luz.',
 'En una hoja verde hay células con numerosos cloroplastos.',
 'Las células de muchas raíces carecen de cloroplastos activos.',
 ['fotosíntesis','mitocondria','célula vegetal']),
 b(4,'vegetal','célula vegetal',['células vegetales','célula de las plantas'],
 'La célula vegetal tiene membrana plasmática y una pared rica en celulosa. Muchas poseen una gran vacuola central y las células fotosintéticas contienen cloroplastos.',
 'Una célula de una hoja mantiene parte de su rigidez gracias al agua de la vacuola y a la resistencia de su pared.',
 'Una raíz puede contener células vegetales sin pigmentos verdes.',
 ['célula animal','cloroplasto','ósmosis']),
 b(4,'animal','célula animal',['células animales'],
 'Las células animales son eucariotas, con membrana plasmática y sin pared de celulosa ni cloroplastos.',
 'Una célula muscular posee estructuras que permiten la contracción.',
 'La función y la forma varían entre tipos celulares, incluso en un mismo animal.',
 ['célula vegetal','célula eucariota','tejido']),
 b(4,'ribosoma','ribosoma',['ribosomas'],
 'El ribosoma es una estructura compuesta de ARN y proteínas que participa en la formación de proteínas al leer un mensaje celular.',
 'Las células de una hoja y las del corazón tienen ribosomas.',
 'El ribosoma es un complejo molecular sin membrana propia.',
 ['ARN','proteína','célula']),
 b(5,'difusion','difusión',['difusión simple','difusión pasiva','difusión de moléculas'],
 'La difusión es la dispersión por movimiento aleatorio de partículas. Un gradiente de concentración puede dar lugar a un flujo neto hacia la región menos concentrada.',
 'Una gota de colorante se extiende en agua quieta.',
 'Cuando la distribución se equilibra, las partículas siguen moviéndose aunque el flujo neto sea cero.',
 ['ósmosis','membrana celular','intercambio gaseoso']),
 b(5,'osmosis','ósmosis',['flujo osmótico','movimiento osmótico del agua'],
 'La ósmosis es el movimiento neto de agua a través de una membrana selectiva por una diferencia de potencial del agua.',
 'A igual presión, el agua tiende hacia el lado con más solutos que no atraviesan la membrana.',
 'Una diferencia de presión puede compensar esa tendencia.',
 ['difusión','membrana celular','célula vegetal']),
 b(3,'proteina','proteína',['proteínas','función de las proteínas'],
 'Una proteína está formada por una o varias cadenas de aminoácidos. Su estructura y su movimiento condicionan las tareas que realiza.',
 'La queratina aporta resistencia y la hemoglobina participa en el transporte de oxígeno.',
 'Las proteínas cumplen muchas funciones distintas de la catálisis.',
 ['enzima','ribosoma','gen']),
 b(6,'enzima','enzima',['enzimas','catalizador biológico','catálisis enzimática'],
 'Una enzima acelera una reacción química al facilitar una vía con menor energía de activación.',
 'La amilasa participa en la digestión del almidón.',
 'El catalizador modifica la rapidez de llegada al equilibrio sin cambiar la posición del equilibrio.',
 ['proteína','metabolismo','ATP']),
 b(6,'metabolismo','metabolismo',['metabolismo celular','rutas metabólicas'],
 'El metabolismo reúne las reacciones con que un ser vivo transforma materia y energía. El catabolismo descompone moléculas y el anabolismo construye otras.',
 'Una planta forma azúcares y también utiliza parte de ellos para obtener energía disponible.',
 'Un organismo intercambia materia y energía con su entorno.',
 ['ATP','respiración celular','fotosíntesis','enzima']),
 b(6,'atp','ATP',['adenosín trifosfato','trifosfato de adenosina','adenosina trifosfato'],
 'El ATP es una molécula cuyas transformaciones permiten acoplar procesos que liberan energía con otros que la requieren.',
 'Durante la contracción muscular interviene la hidrólisis del ATP.',
 'La célula regenera el ATP continuamente. Sus reservas duraderas pueden estar en grasas o carbohidratos.',
 ['metabolismo','mitocondria','respiración celular']),
 b(8,'fotosintesis','fotosíntesis',['fotosíntesis de las plantas','fotosíntesis oxigénica','cómo producen alimento las plantas'],
 'En la fotosíntesis oxigénica, la luz aporta energía para formar materia orgánica a partir de dióxido de carbono y agua. El oxígeno que se libera procede del agua.',
 'Las hojas de un árbol incorporan carbono del aire que puede acabar en la madera.',
 'La luz aporta energía. Los átomos de carbono vienen del CO₂ y las plantas también realizan respiración celular.',
 ['cloroplasto','respiración celular','ciclo del carbono','productor primario']),
 b(7,'respiracion','respiración celular',['respiración aerobia','respiración aeróbica','respiración de las células'],
 'La respiración celular aprovecha la energía química de los nutrientes para formar ATP. En la respiración aerobia, el oxígeno actúa como aceptor final de electrones.',
 'Al respirar de forma aerobia a partir de glucosa se producen dióxido de carbono y agua y se libera calor.',
 'Ventilar los pulmones mueve aire. Obtener ATP es un proceso celular que también ocurre en plantas.',
 ['mitocondria','fotosíntesis','ATP','intercambio gaseoso']),
 b(glosario,'genetica','genética',['herencia biológica','herencia genética'],
 'La genética estudia la herencia y la variación de las características entre organismos.',
 'En una familia de plantas puede variar el color de las flores entre generaciones.',
 'Los rasgos observables también dependen del ambiente y del desarrollo.',
 ['gen','genotipo','fenotipo','alelo']),
 b(14,'adn','ADN',['DNA','ácido desoxirribonucleico'],
 'El ADN es la molécula que almacena información hereditaria de los organismos celulares. Habitualmente forma una doble hélice.',
 'En un árbol, las células de una raíz y de una hoja suelen compartir gran parte de su información genética.',
 'Compartir ADN es compatible con realizar tareas distintas, porque la actividad de los genes puede cambiar.',
 ['ARN','gen','cromosoma','núcleo celular']),
 b(3,'arn','ARN',['RNA','ácido ribonucleico'],
 'El ARN es un ácido nucleico que puede transmitir mensajes celulares, participar en estructuras y regular procesos.',
 'El ARN mensajero lleva información para formar proteínas y el ARN ribosómico forma parte del ribosoma.',
 'El ARN adopta varias formas. Una descripción como simple copia temporal omite otras funciones.',
 ['ADN','ribosoma','gen']),
 b(glosario,'gen','gen',['genes','unidad de herencia'],
 'Un gen es una región de información hereditaria que contribuye a producir un ARN funcional o una proteína.',
 'Hay genes que contribuyen a la producción de pigmentos en las flores.',
 'Un rasgo complejo puede depender de muchos genes y del entorno.',
 ['ADN','alelo','fenotipo']),
 b(glosario,'cromosoma','cromosoma',['cromosomas'],
 'Un cromosoma es una estructura que organiza una molécula de ADN y proteínas asociadas. Un cromosoma puede contener muchos genes.',
 'Durante la división de una célula eucariota los cromosomas se condensan y se distribuyen entre sus descendientes.',
 'El número de cromosomas por sí solo dice poco sobre la complejidad de un organismo.',
 ['ADN','gen','mitosis','meiosis']),
 b(glosario+'/Alelo','alelo','alelo',['alelos','variante de un gen'],
 'Un alelo es una de las variantes posibles en una posición del genoma.',
 'En un modelo sencillo de herencia, dos plantas pueden tener combinaciones distintas de variantes para un pigmento.',
 'Que un alelo sea dominante para un rasgo no implica que sea el más frecuente.',
 ['gen','genotipo','genética']),
 b(glosario,'genotipo','genotipo',['genotipos','composición genética'],
 'El genotipo describe las variantes genéticas de un individuo, ya sea en una región concreta o en un conjunto más amplio.',
 'Dos plantas pueden compartir el mismo genotipo para un rasgo y crecer a distintas alturas en ambientes diferentes.',
 'Observar una sola característica rara vez permite reconstruir el genotipo completo.',
 ['fenotipo','alelo','genética']),
 b(glosario,'fenotipo','fenotipo',['fenotipos','rasgos observables'],
 'El fenotipo es el conjunto de características observables o medibles que resultan de la interacción entre genotipo, desarrollo y ambiente.',
 'La altura y el color de las hojas de un árbol forman parte de su fenotipo.',
 'Dos individuos parecidos pueden tener combinaciones genéticas diferentes.',
 ['genotipo','genética','selección natural']),
 b(10,'mitosis','mitosis',['división mitótica'],
 'La mitosis reparte las copias de los cromosomas entre dos núcleos y conserva normalmente el número de cromosomas de cada núcleo.',
 'El crecimiento de una raíz incluye divisiones mitóticas.',
 'Separar físicamente el citoplasma de las células hijas es otro proceso, la citocinesis.',
 ['meiosis','cromosoma','célula eucariota']),
 b(11,'meiosis','meiosis',['división meiótica'],
 'La meiosis comprende dos divisiones tras una sola duplicación de ADN. Reduce a la mitad el número de juegos de cromosomas y contribuye a la diversidad genética.',
 'En muchos animales da lugar a las células que originan los gametos.',
 'En las plantas terrestres la meiosis produce esporas. El ciclo de vida cambia entre grupos.',
 ['mitosis','cromosoma','genética']),
 b(18,'evolucion','evolución biológica',['evolución','evolución de las especies','teoría de la evolución','evolución darwiniana'],
 'La evolución biológica es el cambio de características hereditarias en poblaciones a lo largo de las generaciones. La selección natural, la deriva y el flujo génico son mecanismos diferentes.',
 'En una isla, la proporción de aves con diferentes formas de pico puede variar entre generaciones.',
 'El crecimiento o el entrenamiento de un individuo durante su vida es distinto de la evolución de una población.',
 ['selección natural','deriva genética','especiación','ancestro común']),
 b(19,'seleccion','selección natural',['selección darwiniana','selección de Darwin','teoría de Darwin'],
 'Si existen diferencias heredables y algunas favorecen dejar más descendientes en un ambiente, esas variantes pueden hacerse más frecuentes.',
 'Cuando predominan semillas duras, ciertos picos pueden facilitar la alimentación y favorecer el éxito reproductivo de algunas aves.',
 'La selección depende del ambiente y de la reproducción. La fuerza física por sí sola no determina el resultado.',
 ['evolución biológica','adaptación evolutiva','fenotipo']),
 b(19,'deriva','deriva genética',['deriva génica','azar evolutivo'],
 'La deriva genética es el cambio aleatorio en las frecuencias de variantes hereditarias de una generación a otra.',
 'Una población pequeña que llega por azar a una isla puede llevar consigo solo parte de las variantes de la población de origen.',
 'Su influencia suele ser mayor en poblaciones pequeñas. Un aumento de frecuencia no demuestra por sí solo una ventaja.',
 ['selección natural','evolución biológica','alelo']),
 b(18,'adaptacion','adaptación evolutiva',['adaptación biológica','adaptaciones evolutivas'],
 'Una adaptación evolutiva es un rasgo heredable que favorece el éxito reproductivo en un entorno y se ha extendido por selección.',
 'El aislamiento térmico de un pelaje abundante puede ser ventajoso en un clima frío.',
 'El mismo rasgo puede tener costos en otro clima. Aclimatarse durante la vida es un proceso diferente.',
 ['selección natural','fenotipo','hábitat']),
 b(18,'especiacion','especiación',['formación de especies','origen de nuevas especies'],
 'La especiación ocurre cuando poblaciones de un linaje se separan evolutivamente hasta originar especies distintas.',
 'Una cordillera puede reducir el intercambio entre poblaciones y permitir que diverjan durante muchas generaciones.',
 'Una barrera geográfica por sí sola no garantiza que aparezcan especies nuevas.',
 ['evolución biológica','especie','ancestro común']),
 b(18,'especie','especie',['especie biológica','especies'],
 'Según el concepto biológico de especie, las poblaciones de una especie pueden reproducirse entre sí en la naturaleza y están reproductivamente aisladas de otros grupos.',
 'Las razas de perro muestran mucha diversidad dentro de una misma especie doméstica.',
 'En fósiles y organismos de reproducción asexual se emplean otros criterios para distinguir especies.',
 ['población biológica','especiación','biodiversidad']),
 b(20,'ancestro','ancestro común',['antepasado común','ascendencia común','parentesco evolutivo'],
 'Un ancestro común es un organismo o población ancestral del que descienden dos o más linajes.',
 'La disposición de huesos en un brazo humano, una aleta de ballena y un ala de murciélago refleja parte de su historia compartida.',
 'Dos especies actuales pueden compartir ancestros sin que una descienda directamente de la otra.',
 ['evolución biológica','especiación','biodiversidad']),
 b(33,'tejido','tejido',['tejido biológico','tejidos de los seres vivos'],
 'Un tejido es una organización de células y de los materiales que las rodean que permite cumplir funciones coordinadas.',
 'El tejido muscular se contrae y forma parte de órganos como el corazón.',
 'Un órgano combina varios tejidos, a menudo con funciones diferentes.',
 ['célula','órgano','sistema circulatorio']),
 b(33,'organo','órgano',['órganos','órgano biológico'],
 'Un órgano reúne tejidos que cooperan para realizar una o varias funciones dentro de un organismo.',
 'Una hoja intercambia gases, transporta sustancias y participa en la fotosíntesis.',
 'Tanto las plantas como los animales tienen órganos. Algunos organismos carecen de ellos.',
 ['tejido','célula','fotosíntesis']),
 b(33,'homeostasis','homeostasis',['homeostasia','equilibrio interno','regulación interna'],
 'La homeostasis mantiene variables internas dentro de ciertos intervalos mediante mecanismos de regulación ante cambios internos o externos.',
 'Un mamífero puede perder calor mediante la evaporación de agua y conservarlo reduciendo el flujo sanguíneo en la piel.',
 'Se trata de un equilibrio dinámico. Los valores oscilan y los intervalos dependen de la especie y del contexto.',
 ['retroalimentación negativa','sistema nervioso','sistema circulatorio']),
 b(33,'retroalimentacion','retroalimentación negativa',['realimentación negativa','feedback negativo'],
 'En la retroalimentación negativa, la respuesta del sistema tiende a reducir la desviación inicial de una variable.',
 'Una subida de la temperatura corporal puede activar mecanismos que aumentan la pérdida de calor.',
 'La palabra negativa describe el sentido del efecto y no su utilidad. Con retrasos pueden aparecer oscilaciones.',
 ['homeostasis','sistema nervioso']),
 b(35,'neurona','neurona',['neuronas','célula nerviosa'],
 'Una neurona es una célula especializada en recibir, integrar y transmitir información mediante cambios eléctricos y señales químicas.',
 'Una neurona sensorial puede comunicar al sistema nervioso la presencia de una vibración.',
 'La actividad de una neurona aislada no explica por sí sola una experiencia consciente.',
 ['sinapsis','sistema nervioso','membrana celular']),
 b(35,'sinapsis','sinapsis',['conexión neuronal','conexiones neuronales','sinapsis neuronal'],
 'La sinapsis es una zona de comunicación funcional entre una neurona y otra célula. Puede transmitir señales químicamente o mediante conexión eléctrica.',
 'Una neurona motora comunica una señal a una fibra muscular mediante una sinapsis especializada.',
 'Una señal puede aumentar o reducir la probabilidad de actividad posterior según la célula y sus receptores.',
 ['neurona','sistema nervioso','membrana celular']),
 b(35,'nervioso','sistema nervioso',['sistema nervioso central','sistema nervioso periférico'],
 'El sistema nervioso integra señales y coordina respuestas. En vertebrados, el encéfalo y la médula espinal forman la parte central y los nervios comunican gran parte de la periferia.',
 'En un reflejo intervienen vías sensoriales y motoras que permiten responder a un cambio.',
 'También intervienen otras células, como las gliales, y otros sistemas de comunicación del organismo.',
 ['neurona','sinapsis','homeostasis']),
 b(39,'intercambio','intercambio gaseoso',['intercambio de gases','respiración pulmonar','función de los pulmones'],
 'El intercambio gaseoso permite el paso de gases a través de una superficie. En el pulmón el oxígeno y el CO₂ se difunden siguiendo sus gradientes de presión parcial.',
 'En los alvéolos, el oxígeno suele pasar del aire a la sangre y el dióxido de carbono en la dirección opuesta.',
 'Las branquias y la piel de ciertos animales también permiten intercambiar gases con el entorno.',
 ['difusión','respiración celular','sistema circulatorio']),
 b(40,'circulacion','sistema circulatorio',['circulación sanguínea','aparato circulatorio','función del corazón'],
 'El sistema circulatorio transporta sustancias entre zonas del cuerpo. En los vertebrados el corazón impulsa la sangre por una red cerrada de vasos.',
 'El oxígeno que entra en la sangre en los pulmones puede llegar hasta un músculo.',
 'Arteria y vena indican la dirección respecto al corazón. La arteria pulmonar lleva sangre relativamente pobre en oxígeno.',
 ['intercambio gaseoso','homeostasis','tejido']),
 b(30,'xilema','xilema',['vasos leñosos','transporte de savia bruta'],
 'El xilema conduce agua y minerales disueltos a través de la planta y contribuye al sostén de sus órganos.',
 'Cuando se evapora agua en una hoja, la tensión en las columnas de agua puede favorecer el ascenso desde las raíces.',
 'La capilaridad por sí sola no explica el ascenso del agua en árboles muy altos.',
 ['floema','transpiración vegetal','ciclo del agua']),
 b(30,'floema','floema',['transporte de savia elaborada','vasos liberianos'],
 'El floema distribuye compuestos orgánicos, especialmente azúcares, desde las zonas que los aportan hacia zonas que los consumen o almacenan.',
 'Los azúcares formados en hojas maduras llegan por el floema a un fruto en crecimiento.',
 'La dirección depende del lugar de origen y del destino. Puede cambiar durante el desarrollo.',
 ['xilema','fotosíntesis','célula vegetal']),
 b(30,'transpiracion','transpiración vegetal',['transpiración de las plantas','transpiración de las hojas','estomas'],
 'La transpiración vegetal es la salida de agua en forma de vapor, sobre todo a través de los estomas de las hojas.',
 'Parte del vapor de agua del aire sobre un bosque procede de sus árboles.',
 'La apertura de los estomas relaciona el intercambio de CO₂ con la pérdida de agua.',
 ['xilema','fotosíntesis','ciclo del agua']),
 b(32,'polinizacion','polinización',['polinización de las flores','polinizadores'],
 'En una planta con flor, la polinización transfiere polen desde la antera hasta un estigma.',
 'Una abeja puede llevar polen de una flor a otra mientras busca alimento.',
 'La fecundación es un paso distinto. El viento también puede transportar polen.',
 ['mutualismo','biodiversidad','especie']),
 b(44,'ecologia','ecología',['relaciones ecológicas','ecología de los seres vivos'],
 'La ecología estudia la distribución y abundancia de los seres vivos y sus interacciones entre sí y con el entorno físico.',
 'Explicar dónde vive un ave puede requerir datos de alimento, temperatura, depredadores y lugares de anidación.',
 'Dos variables que cambian a la vez pueden depender de una tercera. La asociación por sí sola no establece la causa.',
 ['ecosistema','hábitat','población biológica','comunidad biológica']),
 b(45,'poblacion','población biológica',['población ecológica','población de animales','dinámica de poblaciones'],
 'Una población reúne individuos de una misma especie en una zona y periodo definidos. Su tamaño cambia por nacimientos, muertes, inmigración y emigración.',
 'En una laguna con 24 patos, si llegan 6 y se van 4, quedan 26, suponiendo que no haya otros cambios.',
 'Para comparar dos censos hay que conservar los límites de la zona y distinguir individuos de avistamientos.',
 ['densidad de población','comunidad biológica','especie']),
 b(45,'densidad','densidad de población',['densidad poblacional','densidad ecológica'],
 'La densidad de una población es el número de individuos dividido entre el área o volumen que se considera.',
 'Si un conteo registra 30 venados en 5 km², la densidad media es de 6 venados por km².',
 'Una media espacial permite que los individuos estén agrupados de manera desigual.',
 ['población biológica','hábitat']),
 b(45,'comunidad','comunidad biológica',['comunidad ecológica','biocenosis'],
 'Una comunidad agrupa las poblaciones de especies distintas que conviven en una zona e interactúan.',
 'Las garzas, los peces y las plantas acuáticas de un lago forman parte de su comunidad.',
 'Temperatura, luz y agua son factores del entorno físico que se incorporan al analizar el ecosistema.',
 ['población biológica','ecosistema','red trófica']),
 b(46,'ecosistema','ecosistema',['ecosistemas','componentes de un ecosistema'],
 'Un ecosistema comprende una comunidad de seres vivos y su entorno físico, conectados por transferencias de energía y materia.',
 'En un bosque, la luz permite la fotosíntesis y las hojas caídas devuelven materia al suelo al descomponerse.',
 'Los límites elegidos para estudiar un ecosistema pueden cruzarlos agua, energía y organismos.',
 ['comunidad biológica','red trófica','ciclo del carbono']),
 b(44,'habitat','hábitat',['hábitats','lugar donde vive una especie'],
 'El hábitat es el lugar y el conjunto de condiciones físicas donde vive un organismo.',
 'Una charca temporal puede ser hábitat de anfibios durante parte del año.',
 'El nicho incluye también qué recursos utiliza una especie y cómo se relaciona con las demás.',
 ['nicho ecológico','ecosistema','población biológica']),
 b(45,'nicho','nicho ecológico',['nicho de una especie','papel ecológico'],
 'El nicho ecológico describe los recursos, condiciones e interacciones que permiten a una especie persistir.',
 'Dos aves pueden vivir en el mismo árbol y buscar alimento a horas o alturas diferentes.',
 'Otras especies pueden restringir la parte del nicho potencial que una población ocupa de hecho.',
 ['hábitat','competencia ecológica','ecología']),
 b(45,'mutualismo','mutualismo',['relación mutualista','simbiosis mutualista'],
 'En el mutualismo, dos especies obtienen beneficios de su interacción.',
 'Una flor ofrece néctar y un visitante que lo consume puede transportar polen entre flores.',
 'El beneficio puede variar con el ambiente. No toda asociación estrecha entre especies es mutualista.',
 ['polinización','comunidad biológica','competencia ecológica']),
 b(45,'competencia','competencia ecológica',['competencia entre especies','competencia por recursos'],
 'Existe competencia cuando el uso de un recurso limitado por un individuo reduce su disponibilidad o el acceso de otros.',
 'En un bosque, la copa de un árbol puede reducir la luz que recibe otro.',
 'El solapamiento en el uso de un recurso abundante no demuestra por sí solo competencia intensa.',
 ['nicho ecológico','comunidad biológica','hábitat']),
 b(46,'productor','productor primario',['productores primarios','organismo autótrofo','autótrofos'],
 'Un productor primario forma materia orgánica a partir de carbono inorgánico usando una fuente de energía.',
 'Las algas fotosintéticas sostienen numerosas cadenas alimentarias acuáticas.',
 'Producir materia orgánica requiere energía y nutrientes. Algunos productores usan energía química en lugar de luz.',
 ['fotosíntesis','cadena trófica','ciclo del carbono']),
 b(46,'cadena','cadena trófica',['cadena alimentaria','cadena alimenticia','cadenas alimentarias'],
 'Una cadena trófica representa un camino de transferencia de materia y energía entre organismos. Una flecha puede trazarse desde el alimento hacia quien lo consume.',
 'Pasto → conejo → águila representa un productor, un consumidor primario y un consumidor secundario.',
 'Una sola cadena simplifica la dieta real. La red alimentaria conecta varios caminos.',
 ['productor primario','nivel trófico','red trófica']),
 b(46,'nivel','nivel trófico',['niveles tróficos','consumidor primario','consumidor secundario','posición trófica'],
 'El nivel trófico identifica un lugar en una cadena alimentaria. El productor ocupa el primero y su consumidor directo ocupa el segundo.',
 'En hierba → saltamontes → rana, la rana ocupa el tercer nivel y es consumidora secundaria.',
 'Un omnívoro puede ocupar niveles diferentes según el alimento considerado.',
 ['cadena trófica','red trófica','productor primario']),
 b(46,'red','red trófica',['red alimentaria','red alimenticia','redes tróficas'],
 'Una red trófica conecta varias cadenas y representa las relaciones de alimentación dentro de una comunidad.',
 'Una lechuza puede alimentarse tanto de roedores como de insectos, conectando caminos distintos de transferencia de energía.',
 'Las flechas de una red cualitativa muestran vínculos, pero no bastan para medir cuánto alimento circula por cada uno.',
 ['cadena trófica','comunidad biológica','ecosistema']),
 b(47,'biodiversidad','biodiversidad',['diversidad biológica','diversidad de especies'],
 'La biodiversidad incluye la variación genética dentro de las especies, la variedad de especies y la diversidad de ecosistemas.',
 'Dos bosques con el mismo número de especies pueden diferir en sus especies dominantes y su diversidad genética.',
 'Contar especies mide la riqueza, una sola dimensión de la diversidad.',
 ['genética','especie','ecosistema','especiación']),
 b(46,'carbono','ciclo del carbono',['ciclo de carbono','ciclo biogeoquímico del carbono'],
 'El carbono circula entre atmósfera, agua, organismos, suelos y rocas mediante procesos de distintas duraciones.',
 'Una planta incorpora CO₂ al crecer. La respiración puede devolver parte de ese carbono al aire.',
 'Algunos depósitos retienen carbono durante periodos geológicos. Las entradas y salidas pueden estar desequilibradas.',
 ['fotosíntesis','respiración celular','efecto invernadero','ciclo de las rocas']),

 c(agua,'agua','ciclo del agua',['ciclo hidrológico','ciclo del agua en la naturaleza'],
 'El agua circula entre los océanos, el aire, los continentes y los seres vivos. La energía solar y la gravedad impulsan gran parte de sus movimientos.',
 'El agua de un lago puede evaporarse, formar una nube y volver al suelo como lluvia.',
 'El agua puede permanecer mucho tiempo en el hielo o el subsuelo. Existen rutas y duraciones diferentes.',
 ['evaporación','condensación','precipitación','acuífero','transpiración vegetal']),
 c(agua,'evaporacion','evaporación',['evaporación del agua','agua que se evapora'],
 'En la evaporación, moléculas de la superficie de un líquido pasan al estado gaseoso y se llevan energía.',
 'Un charco puede secarse a temperatura ambiente porque parte de sus moléculas escapa al aire.',
 'La evaporación puede ocurrir por debajo de la temperatura de ebullición. La humedad del aire influye en la rapidez neta.',
 ['condensación','ciclo del agua','atmósfera terrestre']),
 c(agua,'condensacion','condensación',['condensación del vapor de agua','formación de nubes'],
 'La condensación convierte vapor en líquido. En la atmósfera, el aire húmedo que asciende y se enfría puede formar gotitas de nube.',
 'El agua líquida que aparece por fuera de un vaso frío puede proceder de la humedad del aire.',
 'El vapor de agua es invisible. Una nube visible contiene gotas o cristales de hielo.',
 ['evaporación','precipitación','ciclo del agua']),
 c(agua,'lluvia','precipitación',['precipitación atmosférica','lluvia','por qué llueve','cómo se forma la lluvia'],
 'La precipitación es agua líquida o sólida que cae de las nubes cuando las gotas o los cristales crecen y pueden vencer las corrientes ascendentes.',
 'Lluvia, nieve y granizo son formas de precipitación.',
 'Muchas nubes se disipan sin dar lluvia que llegue al suelo.',
 ['condensación','ciclo del agua','tiempo atmosférico']),
 c('https://water.usgs.gov/gotita/earthgwaquifer.html','acuifero','acuífero',['acuíferos','agua subterránea'],
 'Un acuífero es una formación de roca o sedimento capaz de almacenar y transmitir agua subterránea en cantidades apreciables.',
 'El agua infiltrada puede ocupar poros conectados entre granos de arena y salir después en un manantial.',
 'El agua subterránea suele ocupar poros o grietas. Solo en ciertos entornos forma grandes cavidades o conductos.',
 ['ciclo del agua','precipitación','ciclo de las rocas']),
 c('https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/','atmosfera','atmósfera terrestre',['atmósfera','capas de la atmósfera','troposfera','estratosfera'],
 'La atmósfera es la envoltura de gases que la gravedad mantiene alrededor de la Tierra. En la troposfera, su capa inferior, ocurre la mayor parte del tiempo meteorológico.',
 'Sobre la troposfera, la estratosfera contiene una región rica en ozono que absorbe parte de la radiación ultravioleta.',
 'Los límites de las capas dependen de la variación de la temperatura con la altitud y pueden cambiar.',
 ['tiempo atmosférico','clima','efecto invernadero']),
 c(tiempo,'meteorologia','tiempo atmosférico',['tiempo meteorológico','estado del tiempo','meteorología'],
 'El tiempo atmosférico describe las condiciones del aire en un lugar y momento concretos mediante temperatura, humedad, viento, nubes y precipitación.',
 'Una tarde calurosa con viento en una ciudad es una observación meteorológica.',
 'Un día cálido o frío aislado tiene poco valor para identificar una tendencia climática.',
 ['clima','precipitación','atmósfera terrestre']),
 c(tiempo,'clima','clima',['clima de una región','climatología'],
 'El clima describe la distribución y variabilidad del tiempo atmosférico de una región durante periodos largos. Para muchas comparaciones se usan intervalos de treinta años.',
 'Decir que los veranos de una región suelen ser secos resume muchas observaciones.',
 'Dos regiones con la misma lluvia media anual pueden diferir en la estación de lluvias y la frecuencia de sequías.',
 ['tiempo atmosférico','cambio climático','ciclo del agua']),
 c(invernadero,'invernadero','efecto invernadero',['gases de efecto invernadero','efecto de los gases invernadero'],
 'Gases como el vapor de agua, el CO₂ y el metano absorben y emiten radiación infrarroja. Aumentan la temperatura media de la superficie respecto a una atmósfera transparente a esa radiación.',
 'Al aumentar el CO₂ atmosférico se reduce inicialmente la salida de energía al espacio para una misma temperatura.',
 'Existe un efecto natural. Las emisiones humanas lo intensifican y alteran el balance energético.',
 ['atmósfera terrestre','ciclo del carbono','cambio climático']),
 c(clima+'evidencia/','climatico','cambio climático',['calentamiento global','cambio del clima','cambio climático actual'],
 'El cambio climático es una alteración persistente de los patrones del clima. El calentamiento global actual se debe principalmente a las emisiones humanas de gases de efecto invernadero.',
 'Las mediciones de temperatura, el contenido de calor oceánico y la pérdida de hielo permiten contrastar señales independientes.',
 'Una tendencia global admite diferencias regionales y años más fríos que el anterior.',
 ['clima','efecto invernadero','ciclo del carbono']),
 c(placas,'tectonica','tectónica de placas',['placas tectónicas','movimiento de las placas','deriva continental'],
 'La litosfera terrestre está dividida en placas que se desplazan unas respecto de otras. En sus límites pueden separarse, acercarse o deslizarse lateralmente.',
 'En las dorsales oceánicas se forma nueva corteza al separarse dos placas.',
 'Una placa puede incluir tanto corteza continental como oceánica. Continente y placa tienen límites diferentes.',
 ['subducción','terremoto','volcán']),
 c(placas,'subduccion','subducción',['zona de subducción','subducción de placas'],
 'La subducción ocurre cuando una placa se hunde bajo otra en un límite convergente y desciende hacia el manto.',
 'El descenso de una placa oceánica puede ir acompañado por una fosa marina, terremotos y una cadena de volcanes.',
 'En una colisión entre dos continentes puede predominar el engrosamiento de la corteza y la formación de montañas.',
 ['tectónica de placas','terremoto','volcán']),
 c(sismos,'sismo','terremoto',['sismo','seísmo','temblor de tierra','ondas sísmicas','por qué tiembla la tierra'],
 'Muchos terremotos comienzan cuando se libera bruscamente tensión acumulada al deslizarse rocas a ambos lados de una falla. Parte de la energía viaja como ondas sísmicas.',
 'El foco es el punto de inicio de la ruptura en profundidad y el epicentro es su proyección sobre la superficie.',
 'Conocer la actividad de una falla no permite fechar con exactitud su siguiente ruptura.',
 ['tectónica de placas','subducción','Tierra']),
 c(volcanes,'volcan','volcán',['volcanes','erupción volcánica','diferencia entre magma y lava','magma','lava'],
 'Un volcán incluye una abertura por la que salen materiales del interior terrestre y la estructura que se construye en torno a ella. La roca fundida en profundidad se llama magma y en la superficie, lava.',
 'Al enfriarse una colada de lava puede formarse roca volcánica.',
 'La actividad volcánica también puede aparecer en el interior de una placa, lejos de un límite de subducción.',
 ['subducción','ciclo de las rocas','tectónica de placas']),
 c(rocas,'rocas','ciclo de las rocas',['ciclo litológico','rocas ígneas','rocas sedimentarias','rocas metamórficas'],
 'Las rocas ígneas se forman al solidificarse material fundido. Las sedimentarias pueden originarse al consolidarse sedimentos y las metamórficas proceden de rocas transformadas en estado sólido.',
 'Una caliza puede transformarse en mármol por efecto de la temperatura y la presión.',
 'Las transformaciones siguen varios caminos. No hay un orden único que toda roca deba recorrer.',
 ['tectónica de placas','volcán','ciclo del carbono']),
 c(tierra,'tierra','Tierra',['planeta Tierra','nuestro planeta','estructura de la Tierra'],
 'La Tierra es el tercer planeta desde el Sol y tiene una superficie rocosa con agua líquida abundante. Su interior incluye corteza, manto y núcleo.',
 'La rotación de la Tierra explica la alternancia de día y noche en la mayor parte de la superficie.',
 'La Tierra se aproxima a una esfera algo achatada en los polos. La distancia al centro varía según el lugar.',
 ['rotación terrestre','traslación terrestre','atmósfera terrestre','tectónica de placas']),
 c(tierra,'rotacion','rotación terrestre',['rotación de la Tierra','por qué hay día y noche','día y noche','día sideral'],
 'La rotación es el giro terrestre sobre su eje. Una vuelta respecto a las estrellas tarda unas 23 horas y 56 minutos.',
 'De un mediodía solar al siguiente pasan en promedio unas 24 horas porque la Tierra también avanza por su órbita.',
 'El día solar aparente cambia ligeramente a lo largo del año.',
 ['traslación terrestre','Tierra','estaciones del año']),
 c(tierra,'traslacion','traslación terrestre',['traslación de la Tierra','revolución de la Tierra','vuelta al Sol'],
 'La traslación es el movimiento del centro de la Tierra en torno al Sol. Completar la órbita lleva algo más de 365 días.',
 'Los años bisiestos ayudan a que el calendario siga de cerca el ciclo anual de las estaciones.',
 'El periodo respecto a las estrellas difiere un poco del tiempo entre dos equinoccios de marzo consecutivos.',
 ['rotación terrestre','órbita','estaciones del año']),
 c(estaciones,'estaciones','estaciones del año',['estaciones terrestres','estaciones astronómicas','por qué hay estaciones','por qué existen las estaciones','verano','invierno','otoño','primavera'],
 'La inclinación del eje de la Tierra y su traslación cambian las horas de luz y el ángulo con que llegan los rayos solares a cada hemisferio.',
 'Cuando en el hemisferio norte es verano, en el sur es invierno.',
 'La variación de la distancia al Sol no explica estaciones opuestas. Cerca del ecuador puede ser más útil distinguir épocas secas y lluviosas.',
 ['solsticio','equinoccio','traslación terrestre']),
 c(estaciones,'solsticio','solsticio',['solsticios','solsticio de junio','solsticio de diciembre','día más largo del año'],
 'Un solsticio ocurre cuando el Sol alcanza su posición aparente más al norte o al sur del ecuador celeste en el ciclo anual.',
 'El solsticio de junio marca el comienzo del verano astronómico en el hemisferio norte y del invierno en el sur.',
 'La duración de la luz diurna depende de la latitud. La fecha civil exacta depende también del año y del huso horario.',
 ['equinoccio','estaciones del año','Tierra']),
 c(equinoccio,'equinoccio','equinoccio',['equinoccios','equinoccio de marzo','equinoccio de septiembre'],
 'Un equinoccio es el instante en que el centro aparente del Sol cruza el ecuador celeste. Ocurre una vez en marzo y otra en septiembre.',
 'El equinoccio de septiembre inicia el otoño astronómico en el norte y la primavera en el sur.',
 'La refracción de la luz y el tamaño aparente del Sol hacen que día y noche duren aproximadamente lo mismo, sin exigir doce horas exactas.',
 ['solsticio','estaciones del año','traslación terrestre']),
 c(kepler,'orbita','órbita',['órbitas','órbita planetaria','movimiento orbital','por qué orbitan los planetas'],
 'En una órbita gravitatoria la atracción cambia la dirección del movimiento de un cuerpo. Una velocidad lateral adecuada permite rodear a otro cuerpo mientras se está en caída libre.',
 'La Luna cae continuamente hacia la Tierra y al mismo tiempo se mueve de lado.',
 'La órbita elíptica ideal supone dos cuerpos aislados. Otros cuerpos pueden alterar la trayectoria.',
 ['leyes de Kepler','Luna','sistema solar']),
 c(kepler,'kepler','leyes de Kepler',['ley de Kepler','primera ley de Kepler','segunda ley de Kepler','tercera ley de Kepler'],
 'Para planetas en torno al Sol, las órbitas ideales son elipses con el Sol en un foco, el radio vector barre áreas iguales en tiempos iguales y el cuadrado del periodo es proporcional al cubo del semieje mayor.',
 'Si el semieje mayor se multiplica por 4, el periodo se multiplica por 8 alrededor de la misma estrella, para planetas de masa despreciable.',
 'Comparar órbitas alrededor de estrellas de distinta masa exige cambiar la constante de proporcionalidad.',
 ['órbita','unidad astronómica','sistema solar']),
 c(sol,'sol','Sol',['el Sol','nuestra estrella','energía del Sol','por qué brilla el Sol'],
 'El Sol es la estrella del sistema solar. En su núcleo la fusión de hidrógeno en helio libera energía que termina llegando al espacio como radiación.',
 'Parte de esa radiación aporta la energía que impulsa la fotosíntesis y el ciclo del agua en la Tierra.',
 'La luz tarda algo más de ocho minutos en viajar desde las cercanías de la superficie solar hasta la Tierra.',
 ['estrella','sistema solar','fotosíntesis','unidad astronómica']),
 c(cielo,'sistema','sistema solar',['planetas del sistema solar','planetas alrededor del Sol','ocho planetas','cuántos planetas hay en el sistema solar'],
 'El sistema solar está formado por el Sol y los cuerpos ligados a él. Sus ocho planetas, en orden de cercanía media, son Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno.',
 'Entre Marte y Júpiter se encuentra el cinturón principal de asteroides.',
 'Además de planetas hay satélites, planetas enanos como Plutón, cometas y otros cuerpos menores.',
 ['Sol','órbita','Tierra','galaxia']),
 c(luna,'luna','Luna',['nuestra Luna','satélite natural de la Tierra','por qué brilla la Luna'],
 'La Luna es el satélite natural de la Tierra. La vemos brillar principalmente porque refleja la luz del Sol.',
 'La Luna completa un giro sobre su eje en aproximadamente el mismo tiempo en que da una vuelta a la Tierra, por lo que solemos ver la misma cara.',
 'La cara oculta también recibe luz solar. La expresión cara oculta se refiere al punto de vista terrestre.',
 ['fases de la Luna','eclipse','órbita']),
 c(luna,'fases','fases de la Luna',['fases lunares','por qué cambia de forma la Luna','luna llena','luna nueva','cuarto creciente','cuarto menguante'],
 'Al orbitar la Tierra, la Luna nos muestra porciones distintas de su mitad iluminada. El ciclo de fases dura aproximadamente 29,5 días.',
 'En cuarto creciente vemos iluminada aproximadamente la mitad del disco lunar visible.',
 'La sombra terrestre solo explica el oscurecimiento durante un eclipse lunar.',
 ['Luna','eclipse','Sol']),
 c(eclipses,'eclipse','eclipse',['eclipse solar','eclipse lunar','eclipses','eclipse de Sol','eclipse de Luna'],
 'En un eclipse solar la Luna se interpone entre la Tierra y el Sol. En un eclipse lunar, la Luna pasa por la sombra de la Tierra.',
 'Un eclipse solar requiere luna nueva y un eclipse lunar requiere luna llena.',
 'La inclinación de la órbita lunar impide que haya eclipses en cada luna nueva y cada luna llena.',
 ['Luna','fases de la Luna','Sol']),
 c(estrellas,'estrella','estrella',['estrellas','vida de las estrellas','ciclo de vida de las estrellas','cómo nacen las estrellas'],
 'Una estrella nace cuando una región densa de gas y polvo se contrae y su centro llega a sostener fusión nuclear. Su masa influye en su luminosidad, duración y destino.',
 'Durante buena parte de su vida, el Sol convierte hidrógeno en helio en su núcleo.',
 'Las estrellas muy masivas suelen agotar antes su combustible principal aunque dispongan de más material.',
 ['Sol','supernova','galaxia']),
 c(estrellas,'supernova','supernova',['supernovas','explosión de una estrella'],
 'Una supernova es una explosión estelar muy luminosa. Una de sus causas es el colapso del núcleo de una estrella masiva al final de su evolución.',
 'Parte de los elementos formados en estrellas puede dispersarse por el espacio durante una supernova.',
 'También hay supernovas de origen termonuclear en enanas blancas. El Sol aislado carece de masa suficiente para acabar por colapso del núcleo.',
 ['estrella','agujero negro','galaxia']),
 c(agujero,'agujero','agujero negro',['agujeros negros','hoyo negro','horizonte de sucesos','horizonte de eventos'],
 'Un agujero negro es una región del espacio-tiempo de cuyo interior, más allá del horizonte de sucesos, ninguna señal puede escapar al exterior, ni siquiera la luz.',
 'La materia caliente que orbita fuera del horizonte puede emitir radiación detectable.',
 'A gran distancia, un agujero negro atrae de manera parecida a otros objetos de la misma masa.',
 ['estrella','órbita','galaxia']),
 c(galaxia,'galaxia','galaxia',['galaxias','Vía Láctea','nuestra galaxia'],
 'Una galaxia es un sistema ligado por la gravedad que reúne estrellas, gas, polvo y, en general, una gran cantidad de materia oscura.',
 'El sistema solar pertenece a la Vía Láctea, una galaxia espiral barrada.',
 'Una estrella es solo uno de los numerosos objetos de una galaxia y existen muchas galaxias en el universo observable.',
 ['estrella','sistema solar','corrimiento al rojo']),
 c('https://openstax.org/books/f%C3%ADsica-universitaria-volumen-3/pages/11-6-el-big-bang','bigbang','Big Bang',['teoría del Big Bang','gran explosión','expansión del universo','origen del universo'],
 'El modelo del Big Bang describe la evolución del universo observable desde una etapa mucho más caliente y densa. La expansión aumenta las distancias entre regiones lejanas que siguen el flujo cósmico.',
 'La radiación cósmica de fondo conserva rastros de una época temprana en la que el universo se volvió transparente a la luz.',
 'El modelo no establece por sí solo qué hubo antes ni requiere un punto central desde el que todo se aleje.',
 ['corrimiento al rojo','galaxia','año luz']),
 c(expansion,'rojo','corrimiento al rojo',['desplazamiento al rojo','redshift','corrimiento al rojo cosmológico'],
 'En el corrimiento al rojo recibimos luz con una longitud de onda mayor que la emitida. En el caso cosmológico, la expansión del universo estira la luz en su viaje.',
 'Si una línea espectral pasa de 500 a 750 nanómetros, el corrimiento relativo z es (750 − 500) / 500 = 0,5.',
 'El movimiento relativo y la gravedad también producen corrimientos. Obtener una distancia cosmológica exige un modelo.',
 ['Big Bang','galaxia','año luz']),
 c(constantes,'ua','unidad astronómica',['unidades astronómicas','unidad astronómica de distancia','distancia entre la Tierra y el Sol'],
 'La unidad astronómica, abreviada ua, es una distancia definida exactamente como 149 597 870,7 kilómetros y cercana a la separación media entre la Tierra y el Sol.',
 'Una distancia de 2 ua equivale a 299 195 741,4 kilómetros.',
 'La distancia real entre la Tierra y el Sol cambia durante la órbita. La unidad permanece fija.',
 ['año luz','órbita','Sol']),
 c(uaParsec,'parsec','pársec',['parsecs','distancia de un pársec'],
 'El pársec es una unidad de distancia astronómica de 648 000/π unidades astronómicas. Corresponde aproximadamente a 3,26 años luz.',
 'Una estrella con un paralaje anual de medio segundo de arco está, en la aproximación de ángulo pequeño, a dos pársecs.',
 'El paralaje se mide en ángulos y el pársec en distancia. Inferir distancias a partir de ángulos muy inciertos exige cautela.',
 ['año luz','unidad astronómica','estrella']),
 c(distancias,'luz','año luz',['años luz','año-luz','año de luz','a qué distancia equivale un año luz'],
 'Un año luz es la distancia recorrida por la luz en el vacío en un año juliano de 365,25 días, unos 9,461 × 10¹² kilómetros.',
 'Si una estrella cercana está a cuatro años luz, la luz que recibimos salió de allí hace aproximadamente cuatro años.',
 'Es una unidad de distancia. A escalas cosmológicas, la expansión obliga a distinguir distancia actual y tiempo de viaje.',
 ['unidad astronómica','galaxia','corrimiento al rojo'])
]


// Unidades y relaciones explícitas. No se deduce una especie por proximidad
// de palabras ni se reutilizan valores de consultas anteriores.
const porNombre=new Map(conceptosVida59.map(f=>[f.nombre,f]))
const fallo=duda=>({duda})
function responder(tema,metodo,datos,respuesta,valor,unidad,fuente=porNombre.get(tema)?.fuente){
 if(typeof valor==='number'&&!Number.isFinite(valor))return fallo('La magnitud queda fuera del intervalo que puedo representar.')
 return {tema,metodo,datos,respuesta,fuente,...(valor===undefined?{}:{valor,unidad})}
}
const limpiar=q=>q.normalize('NFC').toLowerCase().replace(/[áéíóúü]/gu,x=>x.normalize('NFD')[0])
 .replace(/(?<=\d),(?=\d)/g,'.').replace(/(?<=\d)[\u00a0\u202f ](?=\d{3}(?:\D|$))/g,'')
 .replace(/(?:\s*[-–=]+\s*>|\s*⇒)\s*/g,' → ').replace(/[¿?¡!,:;«»“”]/g,' ').replace(/\.(?!\d)/g,' ')
 .replace(/\s+/gu,' ').trim()
const unicos=xs=>[...new Set(xs)]
const fmt=n=>Number(n.toPrecision(Math.abs(n)>=1e9?15:10)).toString()
const palabrasNumero=/^(?:el|la|los|las|al|un|una|uno|de|en|por)$/u
function numeros(t){
 // La conversión de cardinales usa la misma flexión de 56. Exige palabras
 // completas y nunca sustituye un artículo ante un sustantivo desconocido.
 const xs=t.split(' '),result=[]
 for(let i=0;i<xs.length;i++){
  const s=xs[i]
  if(/^\d+(?:\.\d+)?$/.test(s)||palabrasNumero.test(s)||!/^(?:[cdmsotvqn]|un[oa]?$)/u.test(s)){
   result.push(s);continue
  }
  let valor
  for(let j=Math.min(i+9,xs.length);j>i;j--){
   const candidato=cantidad56(xs.slice(i,j).join(' '))
   if(candidato===null)continue
   valor=candidato;i=j-1;break
  }
  result.push(valor===undefined?s:String(valor))
 }
 return result.join(' ')
}
const dudoso=/\b(?:nunca|no|tal vez|quizas|menos de|mas de|entre aproximadamente|a lo sumo|por lo menos|casi|aproximadamente entre|mitad|doble|triple|otra cantidad|sin contar|en vez de|en lugar de|corrijo|perdon|supuestamente|aumenta|disminuye)\b/u
const ambiguo=s=>dudoso.test(s)||/[+±=÷×%−*/]|-\s*\d|\d\s*-|\d+\.\d+\.\d+|\b\d+(?:\.\d+)?e[+-]?\d+\b/iu.test(s)
const calcula=/\b(?:cuant[oa]s?|que (?:distancia|longitud|periodo|tiempo|densidad|poblacion|estacion|nivel)|halla|calcula|calcular|determina|convierte|convertir|convierte?me|convi[eé]rte(?:los|las|lo|la)|expresa|pasa|equivale|equivalen|cual|dime|densidad|corrimiento|distancia)\b/u
const cLuz=299792.458
const segundosJulianos=365.25*86400
const kmUA=149597870.7
const duraciones=new Map([['segundo',1],['minuto',60],['hora',3600],['dia',86400],['año',segundosJulianos]])
const pluralTiempo=new Map([['segundo','segundos'],['minuto','minutos'],['hora','horas'],['dia','días'],['año','años']])
const unidadTiempo=(u,n)=>n===1?(u==='dia'?'día':u):pluralTiempo.get(u)
const escala=new Map([['km',1],['m',0.001],['ua',kmUA],['pc',kmUA*648000/Math.PI],...[...duraciones].map(([u,n])=>[u+' luz',cLuz*n])])
const unidadDistancia=(u,n)=>u==='ua'||u==='pc'||u==='km'||u==='m'?u:unidadTiempo(u.split(' ')[0],n)+' luz'
const terminosDistancia=/\b(?:ua|au|pc|parsecs?|unidades? astronomicas?|unidad astronomica|kilometros?|kilometro|km|metros?|m|(?:segundos?|minutos?|horas?|dias?|años?)(?: de)?[ -]luz)\b/gu
function unidadD(s){
 if(/^(?:pc|parsec)/.test(s))return 'pc'
 if(/^(?:ua|au|unid)/.test(s))return 'ua'
 if(s.startsWith('k'))return 'km'
 if(s.startsWith('metro')||s==='m')return 'm'
 return s.split(/[ -]/)[0].replace(/s$/,'')+' luz'
}
function distancia(t){
 if(/[²³^]/u.test(t)||/\b(?:cuadrad[oa]s?|cubic[oa]s?|area|superficie|volumen|hectareas?)\b/u.test(t))return null
 // Un 'pc' aislado suele ser una computadora. Hace falta contexto astronómico.
 t=t.replace(/(\d)(?=km\b|ua\b|au\b|pc\b|m\b)/gu,'$1 ')
 if(/\b(?:pc|au)\b/.test(t)&&!/\b(?:km|kilometros?|metros?|ua|estrella|luz|distancia|astronomia|astronomicas?|parsecs?)\b/.test(t))return null
 if(/\b(?:atomos?|moles?|gramos?|oro|quimica|componentes?|computadoras?|ordenadores?|monitor|tarjetas?|procesadores?|pantalla|memoria|sistema operativo)\b/u.test(t))return null
 if(!/\b(?:ua|au|pc|parsecs?|unidad(?:es)? astronomicas?|(?:segundos?|minutos?|horas?|dias?|años?)(?: de)?[ -]luz)\b/u.test(t))return null
 if(!calcula.test(t)&&!/\b(?:tarda|tardaria|lleva|viaja|\d+(?:\.\d+)? (?:ua|au|km|años?[ -]luz) (?:en|a))\b/u.test(t))return null
 const s=numeros(t).replace(/\b(un|\d+(?:\.\d+)?) millon(?:es)? de (?=(?:años?[ -]luz|kilometros?|km|ua|parsecs?)\b)/gu,(m,n)=>{
  const total=(n==='un'?1:Number(n))*1e6
  return Number.isSafeInteger(total)?total+' ':m
 })
 const notas=[...s.matchAll(terminosDistancia)].map(m=>{
  const pref=s.slice(0,m.index).trimEnd().match(/(?:^| )(\d+(?:\.\d+)?|un|una)$/u)
  return {u:unidadD(m[0]),n:pref?(/^un/.test(pref[1])?1:Number(pref[1])):null,inicio:m.index,fin:m.index+m[0].length}
 })
 const medida=notas.filter(x=>x.n!==null),meta=notas.filter(x=>x.n===null)
 const eq=fallo('Indica una sola distancia de partida y la unidad a la que quieres convertirla.')
 if(!medida.length){
  if(/\b(?:convierte|convertir|pasa|expresa)\b/.test(s)&&/\d/.test(s)&&ambiguo(s))return eq
  return null
 }
 if(medida.length!==1||meta.length>1||ambiguo(s)||/\b(?:coma|punto|mil|millones?|billon(?:es)?|ida y vuelta|regres[ao]|velocidad media|nave|viajari\w*)\b/u.test(s)||s.match(/\d+(?:\.\d+)?/g)?.length>1)return eq
 const x=medida[0],desde=unidadDistancia(x.u,x.n)
 if(!Number.isFinite(x.n)||x.n>Number.MAX_SAFE_INTEGER||!escala.has(x.u))return eq
 const km=x.n*escala.get(x.u),datos=[fmt(x.n)+' '+desde]
 if(!Number.isFinite(km)||km===0&&x.n!==0)return eq
 const tema=notas.some(z=>z.u==='pc')?'pársec':notas.some(z=>z.u==='ua')?'unidad astronómica':'año luz'
 const fuente=tema==='pársec'?uaParsec:constantes
 const tiempoViaje=/\b(?:tarda|tardaria|demora|demoraria|llega la luz|llegaria la luz|cuanto (?:tiempo )?lleva|hace cuantos|tiempo de viaje|tiempo le toma)\b/u.test(s)
 if(tiempoViaje){
  if(/\b(?:expansion|universo|cosmologica|cosmologico|se aleja|se acerca|big bang|redshift|corrimiento)\b/.test(s)||km>1e7*escala.get('año luz'))
   return fallo('¿Quieres una aproximación con distancia fija en el vacío? Si el espacio se expande, el tiempo de viaje depende de la definición de distancia y del modelo cosmológico.')
  if(meta.length||!/\b(?:la luz|un foton|el foton|una señal de radio|las ondas de radio|la señal luminosa)\b/u.test(s)||/\b(?:agua|cristal|vidrio|medio|regreso|fibra|retrocede)\b/u.test(s))return fallo('¿Preguntas por el tiempo de viaje de la luz en el vacío, solo de ida?')
  const otras=s.slice(0,x.inicio)+' '+s.slice(x.fin)
  const destinos=unicos([...otras.matchAll(/\b(segundos?|minutos?|horas?|dias?|años?)\b/gu)].map(m=>m[1].replace(/s$/,'')))
  if(destinos.length>1)return fallo('¿En qué unidad de tiempo quieres el resultado?')
  const destino=destinos[0]??(x.u.endsWith(' luz')?x.u.split(' ')[0]:'segundo')
  const resultado=x.u===destino+' luz'?x.n:km/cLuz/duraciones.get(destino)
  if(resultado===0&&x.n>0)return eq
  const unidad=unidadTiempo(destino,resultado)
  const dato=fmt(km)+' km ÷ ('+cLuz+' km/s)'
  return responder(tema,'tiempo de propagación en el vacío',[...datos,dato,'Un solo trayecto, sin expansión cosmológica.'],
   'Aproximadamente '+fmt(resultado)+' '+unidad+' de ida en el vacío, con distancia fija. Tiempo = '+dato+' = '+fmt(km/cLuz)+' s.',resultado,unidad,fuente)
 }
 if(/\b(?:minutos?|horas?|dias?|segundos?|años?|millas?|pies|centimetros?|milimetros?|viajar)\b/.test([...notas].reverse().reduce((s,z)=>s.slice(0,z.inicio)+s.slice(z.fin),s)))
  return fallo('La distancia y el tiempo tienen unidades diferentes. ¿Quieres convertir una longitud o calcular cuánto tarda la luz?')
 if(!meta.length){
  // Una pregunta de definición necesita el contenido conceptual completo.
  if(!/\b(?:equivale|equivalen|distancia|que tan lejos|cuanto (?:es|son|mide|miden))\b/.test(s)||!x.u.endsWith(' luz')&&x.u!=='ua'&&x.u!=='pc')return null
  meta.push({u:'km'})
 }
 const y=meta[0]
 if(!escala.has(y.u)||x.u===y.u)return null
 const resultado=km/escala.get(y.u),hasta=unidadDistancia(y.u,resultado)
 if(!Number.isFinite(resultado)||resultado===0&&x.n>0)return eq
 const pista=u=>'1 '+unidadDistancia(u,1)+(u==='pc'?' ≈ ':' = ')+fmt(escala.get(u))+' km'
 const equivalencias=unicos([x.u,y.u].filter(u=>u!=='km').map(pista))
 return responder(tema,'conversión mediante kilómetros',[...datos,...equivalencias],
   fmt(resultado)+' '+hasta+' aproximadamente. Partí de '+datos[0]+'. '+equivalencias.join('. ')+'.',
   resultado,hasta,fuente)
}

const hemisferios=/\b(?:hemisferio (?:norte|sur|boreal|austral|septentrional|meridional)|(?:el|al) (?:norte|sur))\b/gu
const meses='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')
const epocas='primavera verano otoño invierno'.split(' ')
function estacion(t){
 if(!/\b(?:estacion|verano|invierno|primavera|otoño|equinoccio|solsticio)\b/u.test(t)||!/\bhemisferio\b/.test(t))return null
 if(!/\b(?:que estacion|cual|que epoca|cuando (?:comienza|empieza)|dime la estacion)\b/u.test(t))return null
 if(/\b(?:tiempo|clima|meteorologica|temperatura|lluvias|solares|horaria|ferrocarril|tren)\b/u.test(t)||ambiguo(t))return null
 const hs=[...t.matchAll(hemisferios)].map(m=>/norte|boreal|septentrional/.test(m[0])?'norte':'sur')
 const h=unicos(hs),ciclo=epocas.filter(e=>t.split(' ').includes(e))
 const ms=meses.filter(m=>t.split(' ').includes(m))
 if(!h.length)return null
 if(h.length===2&&ciclo.length===1&&ms.length===0){
  const i=epocas.indexOf(ciclo[0]),otra=epocas[(i+2)%4]
  return responder('estaciones del año','estaciones astronómicas opuestas',[ciclo[0],'hemisferios opuestos'],
   'En el otro hemisferio es '+otra+'. Al cambiar la inclinación respecto al Sol, las estaciones astronómicas se invierten.')
 }
 if(h.length!==1||ms.length!==1||ciclo.length)return null
 const mes=meses.indexOf(ms[0]),inicio=mes%3===2,solsticio=t.includes('solsticio'),equi=t.includes('equinoccio')
 if(!/\b(?:que estacion|que epoca|cual es la estacion|dime la estacion)\b/u.test(t))return null
 if((solsticio&&mes!==5&&mes!==11)||(equi&&mes!==2&&mes!==8))return fallo('Los solsticios caen en junio y diciembre y los equinoccios en marzo y septiembre. ¿Qué evento quieres usar?')
 const fecha=t.match(/\b(\d{1,2}) (?:de )?([a-z]+)\b/)
 const dia=fecha&&fecha[2]===ms[0]?Number(fecha[1]):null
 if(/\d/.test(t)&&(dia===null||dia<1||dia>[31,28,31,30,31,30,31,31,30,31,30,31][mes]||t.match(/\d+/g).length!==1||solsticio||equi))return null
 const antes=/\bantes\b/u.test(t),despues=/\bdespues\b/u.test(t)
 if((antes||despues)&&(!solsticio&&!equi||antes&&despues))return null
 if(inicio&&!solsticio&&!equi&&(dia===null||dia>=18&&dia<=24))return fallo('Ese mes incluye un cambio de estación astronómica. ¿Es antes o después del equinoccio o solsticio?')
 if(/\b(?:anterior|ayer|posterior|acaba|termina|acabo|fin|final|siguiente|vendria|otra)\b/.test(t))return null
 const anterior=antes||inicio&&dia!==null&&dia<18
 const e=epocas[(Math.floor((mes+10)%12/3)+(h[0]==='sur'?2:0)+(anterior?3:0))%4]
 const cambio=inicio&&dia===null&&!antes
 const verbo=cambio&&!despues?'comienza':'es'
 if(!cambio&&/\b(?:empieza|comienza|inicia)\b/.test(t))return fallo('Esa fecha queda entre dos cambios de estación. ¿Quieres saber cuál está en curso?')
 return responder('estaciones del año','hemisferio y época del año',[h[0],(dia?dia+' de ':antes?'antes del cambio de ':despues?'después del cambio de ':'')+ms[0]],
  'En el hemisferio '+h[0]+' '+verbo+(e==='primavera'?' la ':' el ')+e+'. Tomo las estaciones astronómicas de la Tierra.')
}


// Censos escolares de animales. El léxico acota este lector a recuentos de
// fauna, para que un relato de monedas o el inventario personal sigan su curso.
const fauna=new Map()
for(const par of [
 ['ave','aves'],['pez','peces'],['ratón','ratones'],['león','leones'],['halcón','halcones'],
 ['gorrión','gorriones'],['jabalí','jabalíes'],['colibrí','colibríes'],['salmón','salmones'],
 ['jaguar','jaguares'],['tiburón','tiburones'],['águila','águilas'],['búho','búhos'],
 ['liebre','liebres'],['animal','animales'],['ejemplar','ejemplares'],['individuo','individuos'],
 ...'venado ciervo corzo lobo nutria zorro gato perro oso mariposa tortuga alce rana iguana caballo vaca jirafa cebra conejo elefante oveja pato pingüino foca puma ardilla mono garza paloma ganso ballena insecto hormiga tigre sapo escarabajo cabra bisonte koala coyote loro guacamaya gaviota burro cangrejo lagarto canguro panda lechuza llama víbora serpiente abeja'.split(' ').map(x=>[x,x+'s']),
 ['caracol','caracoles'],['cigüeña','cigüeñas'],['buitre','buitres'],['avestruz','avestruces'],['lombriz','lombrices'],['delfín','delfines'],['camarón','camarones'],['saltamontes','saltamontes']
]){
 for(const forma of par)fauna.set(limpiar(forma),par)
}
const difusa=/\b(?:aproximadamente|unos|unas|varios|algunos|muchos|pocos|otro|otra|otros|otras|alrededor|un par|dos grupos|cada|tasa|promedio anual|mas tarde|por ciento|exactamente la mitad|siempre|depende)\b/u
const superficie=new Map([['km²',1e6],['ha',1e4],['m²',1]])
function densidad(t,animal){
 if(/\b(?:por que|como cambia|como varia|que significa|que indica)\b/.test(t))return null
 if(!/\b(?:densidad|por hectarea|por ha|por km|por metro cuadrado|por kilometro cuadrado|por m)\b/.test(t))return null
 if(!animal&&!/\b(?:poblacional|poblacion|ecologica)\b/.test(t))return null
 if(/\b(?:masa|volumen|habitantes|personas|edificios|gente|kg|gramos|por litro|censo humano)\b/u.test(t))return null
 const s=t.replace(/\b(?:(?:kilometros?|km) cuadrados?|km\s*(?:²|2|\^2))/gu,'km²')
  .replace(/\b(?:(?:metros?|m) cuadrados?|m\s*(?:²|2|\^2))/gu,'m²')
  .replace(/\b(?:hectareas?|has?)\b/gu,'ha')
  .replace(/(\d)(?=(?:km²|m²|ha))/gu,'$1 ')
  .replace(/\b(?:una|un) (?=km²|m²|ha)/gu,'1 ')
  .replace(/\b(?:una|un) (\p{L}+)\b/gu,(m,x)=>fauna.get(x)===animal?'1 '+x:m)
 const areas=[...s.matchAll(/(?:^| )(\d+(?:\.\d+)?) (km²|m²|ha)(?= |$)/gu)]
 const marcadas=unicos([...s.matchAll(/\b(?:por|en|expresada en|a) (km²|m²|ha)(?= |$)/gu)].map(x=>x[1]))
 const falta=fallo('Para la densidad necesito el número de animales de una población y el área que ocupan.')
 if(!areas.length&&!/\d/.test(t)&&!animal)return null
 if(!animal||areas.length!==1||marcadas.length>1||ambiguo(t)||difusa.test(t))return falta
 const nArea=Number(areas[0][1]),ua=areas[0][2],uo=marcadas[0]??ua
 if(nArea<=0||!Number.isFinite(nArea)||nArea>Number.MAX_SAFE_INTEGER)return fallo('¿Qué superficie positiva ocupa la población?')
 const lista=s.replace(areas[0][0],' ').split(' ')
 const datos=lista.flatMap((x,i)=>/^\d+$/.test(x)&&fauna.get(lista[i+1])===animal?[Number(x)]:[])
 const valores=lista.filter(x=>/\d/.test(x))
 if(datos.length!==1||valores.length!==1||!Number.isSafeInteger(datos[0]))return falta
 const n=datos[0],a=nArea*superficie.get(ua)/superficie.get(uo),d=n/a
 if(!Number.isFinite(d)||!Number.isFinite(a))return falta
 const etiqueta=d===1?animal[0]:animal[1],unidad=etiqueta+'/'+uo
 const frase=ua===uo?'':fmt(nArea)+' '+ua+' equivalen a '+fmt(a)+' '+uo+'. '
 return responder('densidad de población','individuos por área',[n+' '+animal[+(n!==1)],fmt(nArea)+' '+ua],
  'La densidad media es de '+fmt(d)+' '+etiqueta+' por '+uo+'. '+frase+n+' ÷ '+fmt(a)+' = '+fmt(d)+' '+etiqueta+' por '+uo+'.',d,unidad)
}

const operaciones=[
 [1,'nacimientos',/^(?:nacen|nacieron|nacio|nace|nacimiento|nacimientos)$/u],
 [1,'llegadas',/^(?:llegan|llegaron|llego|llega|inmigran|inmigraron|inmigrante|inmigrantes|ingresan|ingresaron|regreso|regresaron|volvio|volvieron|entran|entraron|entra|entro)$/u],
 [-1,'muertes',/^(?:mueren|murieron|murio|muere|muerte|muertes|fallecieron|fallecen)$/u],
 [-1,'salidas',/^(?:emigran|emigraron|emigra|emigro|emigrante|emigrantes|salen|salieron|sale|salio|parten|partieron|se van|se fueron|se fue|se va)$/u]
]
const opDe=s=>operaciones.find(x=>x[2].test(s))
const origen=/^(?:hay|habia|son|eran|tiene|tenia|viven|vivian|residen|inicial|de|con|cuenta|contaron|registraron|quedaban|inicialmente)$/u
function censo(t,animal){
 if(!animal||!/\b(?:poblacion|reserva|parque|isla|censo|laguna|bosque|refugio|manada|estanque|lago|ecosistema|nacen|nacieron|mueren|murieron)\b/.test(t))return null
 if(!/\b(?:cuantos|cuantas|tamano (?:final|actual)|poblacion (?:final|actual)|cambio neto|variacion neta|cantidad (?:final|actual))\b/.test(t))return null
 if(/\b(?:cuantos|cuantas) (?:\p{L}+ )?(?:murieron|nacieron|se fueron|se van|emigraron|llegaron|entran|entraron|habia|eran|comieron|quedarian|habra)\b/u.test(t))return null
 const s=t.replace(/\bse (?:fueron|van|fue|va)\b/g,'emigraron')
  .replace(/\buno\b/g,'1')
  .replace(/\b(?:un|una)(?= (?:y\b|cuantas?\b|cuantos?\b)|$)/g,'1')
  .replace(/\b(?:un|una) (\p{L}+)\b/gu,(m,x)=>fauna.get(x)===animal||opDe(x)?'1 '+x:m)
 const xs=s.split(' '),verbos=xs.map(opDe).filter(Boolean)
 if(!verbos.length)return null
 const datosFaltantes=fallo('¿Cuántos animales había al principio y cuántos entraron o salieron del mismo grupo?')
 // Distinguir el total final de preguntas sobre un subgrupo o el origen.
 const pregunta=t.match(/\bcuant[oa]s (.+?)$/u)?.[1]?.split(' ')
 if(pregunta){
  if(fauna.has(pregunta[0]))pregunta.shift()
  if(!/^(?:hay|queda|quedan|quedaron|tiene|tengo|habitan|viven|son|suman|tenemos|permanecen|en total|al final|siguen vivos|siguen vivas|se cuentan|se registran)\b/u.test(pregunta.join(' ')))return null
 }
 if(ambiguo(s)||difusa.test(s)||/\b(?:proximo|futuro|siguiente|perdieron|regalaron|pasaron|desaparecieron|cazaron|aumentaron|cuantos grupos|de los cuales|vario|corregir|restan|sobrevivieron|sobreviven|del grupo inicial|de los originales|si hubiera)\b/u.test(t))return datosFaltantes
 const usadas=new Set(),movimientos=[]
 let inicial=null
 for(let i=0;i<xs.length;i++){
  const token=xs[i]
  if(!/\d/.test(token))continue
  const n=Number(token)
  if(!/^\d+$/.test(token)||!Number.isSafeInteger(n))return datosFaltantes
  const previa=!usadas.has(i-1)?opDe(xs[i-1]):null,siguiente=opDe(xs[i+1])
  if(previa&&siguiente&&!/^\d+$/.test(xs[i+2]))return datosFaltantes
  const operacion=previa??siguiente
  if(operacion)usadas.add(previa?i-1:i+1)
  if(!operacion){
   if(inicial!==null||fauna.get(xs[i+1])!==animal||!origen.test(xs[i-1]))return datosFaltantes
   if(movimientos.length&&!/\b(?:poblacion de|habia|inicialmente|al principio|al inicio|inicial de|eran)\b/.test(s))return datosFaltantes
   inicial=n;continue
  }
  if(previa&&xs[i+1]&&!fauna.has(xs[i+1])&&!/^(?:y|e|pero|en|cuantos|cuantas|cual|que|calcula|luego|despues|del|al|de|ahora)$/.test(xs[i+1])&&!opDe(xs[i+1]))return datosFaltantes
  movimientos.push({n,signo:operacion[0],clase:operacion[1]})
 }
 if(inicial===null||movimientos.length!==verbos.length)return datosFaltantes
 const terminos=[String(inicial)],fuentes=[inicial+' iniciales']
 let saldo=inicial
 for(const {signo,n,clase} of movimientos){
  saldo+=signo*n
  if(!Number.isSafeInteger(saldo)||saldo<0)return fallo('Esos movimientos dejan un recuento imposible. ¿Qué cantidad debo revisar?')
  terminos.push((signo===1?'+ ':'− ')+n);fuentes.push(n+' '+clase)
 }
 const cambio=/\b(?:cambio neto|variacion neta)\b/.test(t)
 const resultado=cambio?saldo-inicial:saldo,unidad=animal[+(Math.abs(resultado)!==1)]
 const cuenta=terminos.join(' ')+' = '+saldo+'.'
 const texto=cambio?'El cambio neto es de '+resultado+' '+unidad+'. '+cuenta+' Luego resto el recuento inicial.':(saldo===1?'Queda ':'Quedan ')+saldo+' '+unidad+'. '+cuenta
 return responder('población biológica','censo de un único grupo de animales',fuentes,texto,resultado,unidad)
}
function poblacion(t){
 if(!/\d|poblaci|densidad|cuant/.test(t))return null
 const animales=unicos(t.split(' ').map(x=>fauna.get(x)).filter(Boolean))
 const concretos=animales.filter(x=>!['individuo','ejemplar','animal'].includes(x[0]))
 if(concretos.length>1||!animales.length)return null
 const especie=concretos[0]??animales[0]
 const s=numeros(t)
 return densidad(s,especie)??censo(s,especie)
}

const productores=new Set('pasto hierba hierbas pastos zacate cesped planta plantas arbol arboles alga algas fitoplancton maiz hojas hoja trigo arbusto arbustos lechuga grama gramineas productor productores'.split(' '))
const maxEslabones=8
const consumidores=['productor','consumidor primario','consumidor secundario','consumidor terciario','consumidor cuaternario']
const sinArticulo=x=>x.trim().replace(/^(?:el|la|los|las|un|una|unos|unas)\s+/u,'')
// Un relato puede empezar por el depredador. Ordenamos relaciones explícitas
// en vez de fiarnos del orden de las frases. La flexión se consulta en 56.
const eslabon=x=>fauna.get(limpiar(x))?.[0]??sustantivo56(x)?.baseSingular??x
function relatoTrofico(q,t){
 if(t.includes('→')||!/\b(?:come|comen|comio|comieron|alimenta|alimentan|devora|devoran)\b/u.test(t))return null
 if(!/\b(?:consumidor|productor|troficos?|quien|que (?:come|comen|comio|comieron)|que se alimentan?|alimenticia|alimentaria)\b/u.test(t)||ambiguo(t))return null
 if(!/\b(?:consumidor|productor|troficos?|alimenticia|alimentaria)\b/u.test(t)&&!t.split(' ').some(x=>productores.has(x)))return null
 const texto=q.normalize('NFC').toLowerCase().trim().replace(/[?¿¡!.\s]+$/u,'')
 const partes=texto.split(/\s*[¿?;:,.\n]+\s*/u).filter(Boolean)
 if(partes.length<2)return null
 const pregunta=partes.pop()
 if(!/^(?:de |con |a )?(?:qu[ií][eé]n|cu[aá]l|qu[eé]|cu[aá]ntos|identifica|dime) /u.test(pregunta))return null
 const frases=partes.flatMap(p=>p.split(/ +(?:y|e) +/u))
 if(/^en (?:un|una|el|la|este|esta) (?:bosque|lago|selva|isla|reserva|ecosistema|pradera|laguna|parque|valle|cadena(?: trófica| alimentaria| alimenticia)?)$/u.test(frases[0]))frases.shift()
 if(frases.length<2||frases.length>7)return null
 const regla=/^(?:(?:el|la|los|las|un|una|unos|unas) )?(\p{L}{2,26}) (?:(?:se )?(?:come|comen|comió|comio|comieron|devora|devoran)|se (?:alimenta|alimentan) de) (?:(?:a|al) )?(?:(?:el|la|los|las|un|una|unos|unas) )?(\p{L}{2,26})$/u
 const sigue=new Map(),anterior=new Map()
 const ambigua=fallo('Hay varios caminos posibles o un ciclo. ¿Qué cadena concreta debo seguir desde el productor?')
 for(const frase of frases){
  const m=frase.replace(/^y /u,'').match(regla)
  if(!m)return null
  const [depredador,presa]=m.slice(1).map(eslabon)
  if([depredador,presa].some(x=>/^(?:quien|que|otro|eso|ese|esto|aquel|alguien|algo|todo|todos|ellos|ellas|él|ella|yo|tú|nadie|nada|este|esta)$/.test(x)))return null
  if(sigue.has(presa)||anterior.has(depredador)||depredador===presa)return ambigua
  sigue.set(presa,depredador)
  anterior.set(depredador,presa)
 }
 const raices=[...sigue.keys()].filter(x=>!anterior.has(x))
 if(raices.length!==1)return ambigua
 const ruta=[raices[0]]
 while(sigue.has(ruta.at(-1))&&ruta.length<=sigue.size)ruta.push(sigue.get(ruta.at(-1)))
 if(ruta.length!==sigue.size+1)return ambigua
 if(!productores.has(limpiar(ruta[0]))&&!/\b(?:consumidor|productor|troficos?|alimenticia|alimentaria)\b/u.test(t))return null
 const consulta=pregunta.replace(/\p{L}+/gu,palabra=>{
  const lema=eslabon(palabra)
  return ruta.includes(lema)?lema:palabra
 })
 const ordenada=ruta.join(' → ')+'. ¿'+consulta+'?'
 const r=cadena(ordenada,limpiar(ordenada))
 if(!r?.respuesta)return r
 return {...r,metodo:'reconstrucción de la cadena en el relato',respuesta:r.respuesta+' Según el relato, la cadena es '+ruta.join(' → ')+'.'}
}
function sujeto(x){
 const formas=sustantivo56(x)
 if(!formas)return x
 const det=formas.numero==='plural'?'los':'el'
 const forma=sustantivo56(det+' '+x)
 if(!forma)return x
 return formas.numero==='plural'?forma.plural:forma.singular
}
function alimento(x){
 if(/^(?:pasto|hierba|fitoplancton|zacate|césped|maíz|trigo|grama|zooplancton)$/u.test(x))return x
 return sustantivo56(x)?.basePlural??x
}
function cadena(q,t){
 if(!t.includes('→')||!/\b(?:trofic[oa]s?|alimentici[ao]s?|alimentari[ao]s?|consumidor(?:es|a)?|productor(?:es|a)?|come|comen|comio|comieron|se alimentan?|depredador)\b/u.test(t))return null
 if(!/\b(?:quien|cual|que|cuantos|cuantas|identifica|dime|ocupa)\b/.test(t))return null
 const mal=fallo('Escribe una cadena sin bifurcaciones desde el productor, con flechas del alimento a quien lo consume. ¿Qué nivel o miembro buscas?')
 if(ambiguo(t)||/\b(?:desaparece|falta|cambio|sin|sucede|pasaria|efecto|biomasa|energia|afecta|deja|si quito)\b/.test(t))return null
 const tramos=q.split(/[¿?:;.!¡\n]+/u).map(x=>x.trim()).filter(Boolean)
 const rutas=tramos.filter(x=>/→|⇒|[-–=]>/u.test(x))
 if(rutas.length!==1)return mal
 let ruta=rutas[0].replace(/^.*?\ben (?:la|esta|una) cadena /iu,'cadena ').replace(/^(?:en (?:la|esta|una) )?(?:(?:esta|la|una) )?cadena(?: de alimentaci[oó]n| tr[oó]fica| alimentici[ao]| alimentaria)? /iu,'')
 if(ruta.includes(',')){
  const partes=ruta.split(',').filter(x=>/→|⇒|[-–=]>/u.test(x))
  if(partes.length!==1)return mal
  ruta=partes[0].trim()
 }
 ruta=ruta.replace(/^en /iu,'')
 const nombres=ruta?.toLowerCase().split(/\s*(?:→|⇒|[-–=]>)\s*/u).map(sinArticulo)??[]
 const claves=nombres.map(limpiar)
 if(nombres.length<2||nombres.length>maxEslabones||new Set(claves).size!==nombres.length||nombres.some(x=>!/^\p{L}{2,26}(?: \p{L}{2,26})?$/u.test(x)))return mal
 const pregunta=limpiar(q.replace(ruta,' ')).replace(/\b(?:la|esta|una) cadena (?:trofica|alimentaria|alimenticia)\b/u,' ')
  .replace(/\b(?:comen|comio|comieron)\b/g,'come').replace(/\bse alimentan\b/g,'se alimenta').replace(/\bdel\b/g,'de el')
 const productor=productores.has(claves[0].split(' ')[0])
 const referencia=claves.map((x,i)=>(' '+pregunta+' ').includes(' '+x+' ')?i:-1).filter(i=>i>=0)
 const camino=nombres.join(' → '),datos=[camino,'Flechas del alimento al consumidor.']
 const salida=texto=>responder('cadena trófica','posición y dirección de las flechas',datos,texto)
 if(!referencia.length&&/\bquien (?:se )?come a quien\b/u.test(pregunta)){
  const vinculos=nombres.slice(1).map((x,i)=>sujeto(x)+(sustantivo56(x)?.numero==='plural'?' se alimentan de ':' se alimenta de ')+alimento(nombres[i]))
  return salida('Leyendo las flechas desde el alimento, '+vinculos.join(' y ')+'.')
 }
 const buscaNivel=/\b(?:nivel|lugar|tipo de consumidor|posicion|que consumidor)\b/.test(pregunta)
 if(referencia.length===1&&buscaNivel){
  if(!productor)return fallo('¿La cadena comienza con un productor primario? Sin ese dato solo conozco la posición dentro del tramo.')
  const i=referencia[0],rol=consumidores[i]?' ('+consumidores[i]+')':''
  return responder('nivel trófico','nivel contado desde el productor',datos,
   'En esta cadena, '+sujeto(nombres[i])+(sustantivo56(nombres[i])?.numero==='plural'?' ocupan':' ocupa')+' el nivel trófico '+(i+1)+rol+'. El productor es el primer nivel.',i+1,'nivel')
 }
 if(referencia.length===1&&/\b(?:quien|que animal|que organismo|que come|de que|con que|a quien)\b/.test(pregunta)){
  const i=referencia[0],inversa=/\b(?:(?:de|con) que se alimenta|que come|a quien se come|a quien come)\b/.test(pregunta)
  if(!inversa&&!/\b(?:come|se alimenta de|depredador)\b/.test(pregunta))return null
  const j=inversa?i-1:i+1
  if(j<0||j>=nombres.length)return fallo('La cadena dada no incluye ese vínculo. ¿Qué organismo continúa el tramo?')
  return salida(nombres[j][0].toUpperCase()+nombres[j].slice(1)+'. La flecha va de '+nombres[Math.min(i,j)]+' a '+nombres[Math.max(i,j)]+'.')
 }
 if(!referencia.length&&/\bcuantos niveles\b/u.test(pregunta)&&productor)
  return responder('nivel trófico','un nivel por eslabón en esta cadena',datos,'Hay '+nombres.length+' niveles en esta cadena. Cuento desde el productor.',nombres.length,'niveles')
 const etiquetas=['productor','primari','secundari','terciari','cuaternari']
 const roles=etiquetas.flatMap((s,i)=>pregunta.replace(/productor(?:a)? primari[oa]/u,'productor').split(' ').some(x=>x.startsWith(s))?[i]:[])
 if(roles.length!==1||referencia.length)return null
 if(!productor||!nombres[roles[0]])return mal
 const i=roles[0]
 return salida(nombres[i][0].toUpperCase()+nombres[i].slice(1)+'. Es '+consumidores[i]+' y ocupa el nivel '+(i+1)+' en esta cadena.')
}


// Casos donde la relación depende de la dirección. La línea en reposo
// y la recibida deben estar identificadas, incluso si cambia su orden.
function corrimiento(t){
 if(/[²³^]/u.test(t)||/\b(?:cuadrad[oa]s?|cubic[oa]s?)\b/u.test(t))return null
 if(!/\b(?:corrimiento (?:al|hacia el) (?:rojo|azul)|desplazamiento (?:al|hacia el) (?:rojo|azul)|redshift|calcula z)\b/u.test(t))return null
 if(!/\d/u.test(t)||!/\b(?:calcula|halla|determina|cuanto|cual|que corrimiento|dame|obten)\b/u.test(t))return null
 const malo=fallo('Indica la longitud de onda en reposo y la observada. Usa nm, μm o Å para cada una.')
 if(/\b(?:velocidad|distancia|temperatura|masa|constante de hubble)\b/.test(t))return null
 if(ambiguo(t))return malo
 const datos=[...t.matchAll(/(?:^| )(\d+(?:\.\d+)?)\s*(nm|nanometros?|μm|µm|micrometros?|um|angstroms?|å)(?= |$)/gu)]
 if(datos.length!==2||t.match(/\d+(?:\.\d+)?/g).length!==2)return malo
 const valores={}
 for(const [i,m] of datos.entries()){
  const previo=t.slice(i===0?0:datos[0].index+datos[0][0].length,m.index)
  const emitida=/\b(?:reposo|original|emitida|emitido|emitio|emite|emision|laboratorio|origen)\b/.test(previo)
  const observada=/\b(?:observo|observada|observado|observamos|observa|recibida|recibe|llega|medimos|recibo|detectada|detecto)\b/.test(previo)
  if(emitida===observada)return malo
  const n=Number(m[1]),factor=/^(?:nm|nano)/.test(m[2])?1:/^(?:a|å)/.test(m[2])?0.1:1000
  if(n<=0||!Number.isFinite(n*factor))return malo
  valores[emitida?'reposo':'observada']=n*factor
 }
 const {reposo:r,observada:o}=valores
 if(!r||!o)return malo
 const z=(o-r)/r
 if(!Number.isFinite(z)||z<=-1)return malo
 const sentido=z>0?'al rojo':z<0?'al azul':'nulo'
 return responder('corrimiento al rojo','cambio relativo de la longitud de onda',[fmt(r)+' nm en reposo',fmt(o)+' nm al observar'],
  'El corrimiento es '+sentido+'. z = ('+fmt(o)+' − '+fmt(r)+') / '+fmt(r)+' = '+fmt(z)+'. Es adimensional.',z,'adimensional')
}
function periodo(t){
 if(/[²³^]/u.test(t)||/\b(?:cuadrad[oa]s?|cubic[oa]s?)\b/u.test(t))return null
 if(!/\b(?:orbita|orbital|kepler|semieje|planeta)\b/u.test(t)||!/\b(?:periodo|cuanto tarda|cuantos años|tiempo tarda)\b/.test(t))return null
 const s=numeros(t)
 if(!/\d/.test(s)||!/\b(?:ua|au|unidad(?:es)? astronomicas?)\b/.test(s))return null
 const dato=s.match(/\b(\d+(?:\.\d+)?) *(?:ua|au|unidad(?:es)? astronomicas?)\b/u)
 const falta=fallo('Para dar el periodo en años necesito el semieje mayor en ua de un cuerpo pequeño que orbite el Sol. En una órbita circular sirve el radio.')
 if(!dato||!/\b(?:sol|solar)\b/.test(t)||ambiguo(s)||!/\b(?:radio|semieje(?: mayor)?|circular|distancia media)\b/u.test(t))return falta
 if(s.match(/\d+(?:\.\d+)?/g).length!==1||/\b(?:menor|diametro|perihelio|afelio|binaria|otro sol|otra estrella|estrella|eliptica.*radio|radio.*eliptica)\b/.test(s))return falta
 const a=Number(dato[1])
 if(a<=0||!Number.isFinite(a)||a>1e6)return falta
 const años=a**1.5
 const destinos=unicos([...t.matchAll(/\b(segundos?|minutos?|horas?|dias?|años?)\b/gu)].map(m=>m[1].replace(/s$/,'')))
 if(destinos.length>1||/\b(?:mes|meses|semanas)\b/u.test(t))return fallo('¿Quieres el periodo en años, días, horas, minutos o segundos?')
 const destino=destinos[0]??'año'
 const valor=destino==='año'?años:años*segundosJulianos/duraciones.get(destino)
 if(!valor)return falta
 const unidad=unidadTiempo(destino,valor),detalle=destino==='año'?'':' Convierto '+fmt(años)+' '+unidadTiempo('año',años)+' usando 365,25 días por año.'
 return responder('leyes de Kepler','tercera ley de Kepler',[fmt(a)+' ua','Masa del cuerpo despreciable frente a la del Sol.'],
  'El periodo es aproximadamente '+fmt(valor)+' '+unidad+'. Para una órbita alrededor del Sol uso P ≈ √(a³) con a en ua y P en años. Tomé a = '+fmt(a)+' ua.'+detalle,valor,unidad)
}

export function resolverVida59(q){
 if(typeof q!=='string'||!q.trim()||q.length>700||q.trimStart().startsWith('/')||/[\p{C}]/u.test(q))return null
 const t=limpiar(q)
 if(!t||/\b(?:guarda|recuerda que|olvida|borra|es privado|no aprendas|no registres|solo escucha|ejecuta|programa|escribe codigo|traduce|historia ficticia|adivinanza|chiste|cuento|poema)\b/u.test(t))return null
 return cadena(q,t)??relatoTrofico(q,t)??estacion(t)??corrimiento(t)??periodo(t)??distancia(t)??poblacion(t)
}
