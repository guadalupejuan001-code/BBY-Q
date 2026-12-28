// Ecología. Las fichas se pueden recorrer en ambos sentidos con indice59.
// Las URL permiten revisar fuentes sin depender de Internet para responder.
import { cantidad56, sustantivo56 } from './numero56.mjs'

const openstax='https://openstax.org/books/biology-2e/pages/'
const comunidad=openstax+'45-6-community-ecology'
const evolucion=openstax+'19-key-terms'
const conservacion=openstax+'47-chapter-summary'
const biogeografia=openstax+'44-chapter-summary'
const vegetales=openstax+'30-chapter-summary'
const hojas=openstax+'30-4-leaves'
const pigmentos=openstax+'8-2-the-light-dependent-reactions-of-photosynthesis'
const energia=openstax+'46-1-ecology-of-ecosystems'
const indices='https://vegandevs.github.io/vegan/reference/diversity.html'
const diversidad='https://lgross.utk.edu/bioed/bealsmodules/shannonDI.html'
const conectividad='https://www.nps.gov/sagu/learn/nature/connections-wildlife-connectivity-importance.htm'
const oxigeno='https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water'
const oceano='https://oceanacidification.noaa.gov/what-is-ocean-acidification/'
const contaminacion='https://oceanservice.noaa.gov/facts/eutrophication.html'
const estuarios='https://oceanservice.noaa.gov/education/tutorial_estuaries/est05_circulation.html'

const ficha=(fuente,id,nombre,alias,explicacion,ejemplo,limite,conexiones)=>({
 id:'eco-'+id,area:'biologia',nombre,alias,explicacion,ejemplo,limite,conexiones,fuente
})
export const conceptosEcologia59=[
 ficha(diversidad,'riqueza','riqueza de especies',['riqueza específica','riqueza observada','riqueza de una comunidad','cuántas especies distintas hay'],
 'La riqueza observada S cuenta las especies distintas que aparecen al menos una vez. Cada una aporta una unidad, tenga muchos individuos o pocos.',
 'En un jardín hay ocho robles, dos pinos y ningún abeto. Si cada nombre designa una especie distinta, S vale 2.',
 'Un registro vacío de una especie significa que quedó sin observar. Puede estar presente en otro rincón o durante otra estación.',
 ['biodiversidad','abundancia relativa','muestra estadística','índice de Shannon']),
 ficha(diversidad,'abundancia','abundancia relativa',['abundancias relativas','proporción de individuos de una especie','frecuencia relativa de especies'],
 'La abundancia relativa de una especie es su parte del recuento total. Con n individuos de esa especie y N en la comunidad, p = n/N.',
 'De veinte aves, cinco son de la especie A. Su abundancia relativa es 5/20 = 0,25, es decir, el 25 %.',
 'Una especie puede mantener su número de individuos y perder peso relativo si aumentan las otras.',
 ['proporción','porcentaje','equidad de especies','índice de Simpson']),
 ficha(diversidad,'equidad','equidad de especies',['equitatividad de especies','uniformidad de especies','equidad ecológica','uniformidad de abundancias','reparto entre especies'],
 'La equidad describe hasta qué punto las especies presentes se reparten los individuos de manera uniforme.',
 'Con diez árboles de dos especies, un reparto de cinco y cinco es más uniforme que uno de nueve y uno. Ambos tienen igual riqueza.',
 'Un reparto uniforme puede corresponder a solo dos especies. Para interpretar la equidad también conviene conocer la riqueza.',
 ['riqueza de especies','índice de Pielou','abundancia relativa']),
 ficha(diversidad,'shannon','índice de Shannon',['diversidad de Shannon','Shannon','índice de Shannon Wiener','entropía de Shannon en ecología','índice de Shannon Weaver'],
 'El índice de Shannon H resume la incertidumbre sobre la especie de un individuo elegido al azar. Uso H = −Σ pᵢ ln(pᵢ) para las proporciones positivas.',
 'Con una sola especie, H vale cero. Con dos igualmente abundantes, H = ln(2), aproximadamente 0,693 nats.',
 'La base del logaritmo cambia la escala. Además, dos comunidades pueden tener el mismo índice y estar formadas por especies diferentes.',
 ['logaritmo','abundancia relativa','índice de Pielou','índice de Simpson']),
 ficha(indices,'simpson','índice de Simpson',['Simpson','índice de diversidad de Simpson','diversidad de Simpson','Gini Simpson','índice de Gini Simpson'],
 'En la variante de diversidad de Gini-Simpson, 1 − Σ pᵢ² es la probabilidad de obtener especies diferentes al elegir dos individuos de forma independiente con reposición.',
 'Con dos especies en proporción 3/4 y 1/4, la diversidad vale 1 − (9/16 + 1/16) = 0,375.',
 'Algunos textos llaman Simpson a la concentración D o a su inverso. Hay que declarar la fórmula y distinguir la extracción sin reposición.',
 ['dominancia de Simpson','probabilidad','independencia estadística','índice de Shannon']),
 ficha(indices,'dominancia','dominancia de Simpson',['concentración de Simpson','índice de dominancia de Simpson','D de Simpson','Simpson inverso','inverso de Simpson'],
 'La concentración D = Σ pᵢ² expresa la probabilidad de que dos elecciones independientes con reposición pertenezcan a la misma especie. Su inverso 1/D da un número efectivo de especies.',
 'Un reparto de cuatro especies con un cuarto de los individuos cada una da D = 0,25 y 1/D = 4.',
 'Una concentración mayor refleja más dominancia. El inverso puede ser fraccionario incluso cuando el número de especies observadas es entero.',
 ['índice de Simpson','abundancia relativa','probabilidad']),
 ficha(indices,'pielou','índice de Pielou',['Pielou','equitatividad de Pielou','equidad de Pielou','uniformidad de Pielou'],
 'El índice J de Pielou compara la diversidad de Shannon con el máximo posible para esa riqueza. J = H/ln(S) al usar logaritmos naturales en ambas partes.',
 'Con recuentos de 3, 3 y 3, H = ln(3). Como hay tres especies, J vale 1 y el reparto es uniforme.',
 'Con una sola especie, el denominador es cero. En esa situación J queda indefinido.',
 ['índice de Shannon','equidad de especies','logaritmo']),
 ficha(comunidad,'clave','especie clave',['especies clave','especie de efecto desproporcionado','especie piedra angular'],
 'Una especie clave ejerce una influencia sobre la estructura de la comunidad mucho mayor de lo que sugeriría su abundancia.',
 'Un depredador que limita al competidor dominante puede dejar espacio para que coexistan varias especies en una costa rocosa.',
 'Que una especie sea escasa o llamativa aporta poca evidencia de ese papel. Importa cómo cambian las relaciones de la comunidad cuando falta.',
 ['red trófica','competencia ecológica','depredación','causalidad científica']),
 ficha(comunidad,'depredacion','depredación',['depredador y presa','relación depredador presa','presas y depredadores'],
 'En la depredación, un organismo captura y consume a otro. Sus efectos pueden extenderse a otras especies de la red alimentaria.',
 'En una pradera, la actividad de las lechuzas puede influir en los ratones y, de forma indirecta, en las semillas que comen.',
 'El sentido de un vínculo puede estar claro mientras que su intensidad y el cambio total del ecosistema siguen siendo inciertos.',
 ['cadena trófica','especie clave','red trófica']),
 ficha(comunidad,'herbivoria','herbivoría',['animales herbívoros','herbívoros','consumo de plantas'],
 'La herbivoría consiste en consumir tejidos de plantas o algas. Parte de la energía química almacenada por los productores pasa así a sus consumidores.',
 'Cuando una oruga come una porción de hoja, el árbol puede seguir vivo y la oruga obtiene materia y energía.',
 'La energía ingerida se reparte entre distintos destinos, como respiración, crecimiento y material que queda sin asimilar.',
 ['productor primario','flujo de energía en ecosistemas','hoja vegetal']),
 ficha(comunidad,'comensalismo','comensalismo',['relación comensal','relación comensalista'],
 'En el comensalismo, una especie obtiene un beneficio mientras el efecto apreciable sobre la otra es cercano a cero.',
 'Una planta que se apoya en una rama para alcanzar luz puede beneficiarse sin causar un cambio detectable en el árbol.',
 'El balance puede cambiar con las condiciones. Una carga de plantas suficientemente grande puede afectar al árbol.',
 ['mutualismo','comunidad biológica','hábitat']),
 ficha(comunidad,'sucesion','sucesión ecológica',['sucesión primaria','sucesión secundaria','comunidad pionera','especies pioneras'],
 'La sucesión ecológica es el cambio en la composición de una comunidad a lo largo del tiempo. La primaria comienza sobre una superficie sin suelo desarrollado. La secundaria parte de suelo y otros legados previos.',
 'Una colada de lava recién solidificada y un campo abandonado ofrecen puntos de partida distintos para la vegetación.',
 'El clima, las llegadas de especies y las perturbaciones abren trayectorias diferentes. El desenlace no es único.',
 ['comunidad biológica','volcán','biogeografía']),
 ficha(biogeografia,'biogeografia','biogeografía',['distribución geográfica de las especies','biogeografía de islas','biogeografía insular'],
 'La biogeografía investiga dónde viven las especies y cómo influyen el clima, las barreras, la dispersión y la historia de la Tierra en ese reparto.',
 'En dos islas parecidas, la más distante del continente puede recibir menos especies nuevas porque cruzar el mar supone una barrera.',
 'La distancia por sí sola explica poco sin conocer el área de las islas, su historia y las capacidades de desplazamiento de cada especie.',
 ['endemismo','tectónica de placas','clima','riqueza de especies']),
 ficha(openstax+'44-key-terms','endemismo','endemismo',['especie endémica','especies endémicas','flora endémica','fauna endémica'],
 'El endemismo describe una distribución natural limitada a una región concreta. Siempre hay que indicar de qué región se habla.',
 'Una planta que solo crece de forma natural en un archipiélago es endémica de ese archipiélago aunque abunde en sus laderas.',
 'Una distribución pequeña puede aumentar la vulnerabilidad a cambios locales. La abundancia y las amenazas requieren datos adicionales.',
 ['biogeografía','especiación','extinción']),
 ficha(conectividad,'fragmentacion','fragmentación del hábitat',['fragmentación de hábitats','fragmentación ecológica','aislamiento de hábitats'],
 'La fragmentación divide un hábitat continuo en parches separados. Cambian las distancias que deben recorrer los organismos y la proporción de terreno cercana a los bordes.',
 'Cuatro fragmentos cuadrados de lado 1 km suman el área de un cuadrado de lado 2 km. Si están separados, juntos tienen el doble de perímetro.',
 'Dos parches pueden quedar aislados para un animal terrestre y seguir conectados para un ave. Depende del paisaje entre ellos y de la especie.',
 ['área','perímetro','conectividad ecológica','flujo génico']),
 ficha(conectividad,'conectividad','conectividad ecológica',['conectividad del paisaje','corredor biológico','corredores ecológicos','corredor de fauna'],
 'La conectividad expresa hasta qué punto el paisaje permite desplazarse entre hábitats. Un corredor enlaza zonas que de otro modo quedarían aisladas.',
 'Una franja de vegetación junto a un río puede conectar dos bosques para animales que necesitan cobertura.',
 'Una conexión dibujada en el mapa requiere evidencia de uso. El ancho, las barreras y el comportamiento de cada especie importan.',
 ['fragmentación del hábitat','flujo génico','conservación de la biodiversidad']),
 ficha(conservacion,'conservacion','conservación de la biodiversidad',['biología de la conservación','protección de la biodiversidad','conservación de especies','áreas naturales protegidas'],
 'La conservación de la biodiversidad estudia las amenazas y las formas de mantener genes, especies, ecosistemas y procesos ecológicos a lo largo del tiempo.',
 'Dos reservas pueden albergar cien especies cada una. Si una contiene especies exclusivas de esa región, perderla tendría un efecto distinto sobre la diversidad global.',
 'Un índice local resume solo parte de la información. También importan las identidades, las tendencias de las poblaciones y las comunidades humanas que comparten el territorio.',
 ['biodiversidad','endemismo','conectividad ecológica','extinción']),
 ficha(openstax+'47-1-the-biodiversity-crisis','extincion','extinción',['extinción global','extinción local','extinción de especies','extirpación local'],
 'Una especie se extingue globalmente cuando desaparece su último individuo. La extinción local describe su desaparición de una región determinada.',
 'Un ave puede desaparecer de una isla y seguir formando poblaciones en otras islas vecinas.',
 'No detectar una especie en una visita proporciona evidencia limitada. La detectabilidad y la cobertura de los registros importan.',
 ['endemismo','conservación de la biodiversidad','sesgo de selección']),

 ficha(evolucion,'flujo','flujo génico',['flujo genético','intercambio de alelos entre poblaciones','migración genética'],
 'El flujo génico es la transferencia de variantes hereditarias entre poblaciones. Puede reducir diferencias entre ellas y aportar variantes a la población receptora.',
 'Si el viento transporta polen de un bosque a otro y de ese polen procede descendencia, puede haber flujo génico entre ambos.',
 'Un movimiento físico aislado puede no dejar descendencia. La herencia permite distinguir dispersión de flujo génico.',
 ['alelo','polinización','conectividad ecológica','deriva genética']),
 ficha(evolucion,'fundador','efecto fundador',['efecto del fundador','población fundadora'],
 'El efecto fundador surge cuando pocos individuos dan origen a una población y, por azar, representan solo parte de la variación del grupo de procedencia.',
 'Tras una tormenta, pocas aves llegan a una isla. Una variante de color rara en el continente puede quedar muy representada entre las recién llegadas.',
 'Una frecuencia alta en la isla admite varias explicaciones. Harían falta más indicios para atribuirla a una ventaja adaptativa.',
 ['deriva genética','biogeografía','selección natural','cuello de botella poblacional']),
 ficha(evolucion,'cuello','cuello de botella poblacional',['cuello de botella genético','efecto cuello de botella','cuello de botella evolutivo'],
 'Una gran reducción del tamaño de una población puede intensificar la deriva genética. Entre los sobrevivientes pueden faltar variantes que antes estaban presentes.',
 'Después de una inundación, una manada pequeña puede volver a crecer en número sin recuperar toda su diversidad genética anterior.',
 'El recuento actual de individuos y la diversidad hereditaria responden a preguntas distintas. Uno por sí solo no determina la otra.',
 ['deriva genética','efecto fundador','biodiversidad','población biológica']),
 ficha(vegetales,'raiz','raíz vegetal',['raíces de las plantas','raíz de una planta','raíces vegetales','función de las raíces'],
 'Las raíces suelen sujetar a la planta y absorber agua y minerales. Algunas también almacenan recursos. Los pelos radicales amplían la superficie de contacto con el suelo.',
 'Las raíces finas de un árbol se extienden entre partículas del suelo. El agua que entra puede seguir por el xilema hasta las hojas.',
 'Las funciones varían. Hay plantas con raíces aéreas y estructuras subterráneas que son tallos, como el tubérculo de la papa.',
 ['xilema','ósmosis','área','hoja vegetal']),
 ficha(hojas,'hoja','hoja vegetal',['hoja de una planta','hojas de los árboles','función de las hojas','hojas vegetales'],
 'La hoja suele concentrar tejidos fotosintéticos. Su superficie recibe luz y sus espacios internos facilitan que los gases lleguen a las células.',
 'Una hoja ancha intercepta mucha luz. Las hojas en forma de aguja de ciertos árboles exponen menos superficie por unidad de volumen.',
 'La forma aislada de una hoja da pistas incompletas sobre el ambiente. También cuentan la cutícula, los estomas y la historia evolutiva.',
 ['fotosíntesis','clorofila','estoma','raíz vegetal']),
 ficha(hojas,'estoma','estoma',['estomas vegetales','estomas de las hojas','poros de las hojas','células oclusivas'],
 'Los estomas son poros de la superficie vegetal rodeados por células que regulan su apertura. Por ellos se intercambian dióxido de carbono, oxígeno y vapor de agua.',
 'En una hoja iluminada que realiza fotosíntesis puede entrar dióxido de carbono al mismo tiempo que sale vapor de agua.',
 'La dirección neta de cada gas depende de su gradiente. Los estomas no expulsan todos los gases en el mismo sentido.',
 ['difusión','transpiración vegetal','fotosíntesis','hoja vegetal']),
 ficha(pigmentos,'clorofila','clorofila',['clorofilas','pigmento verde de las plantas','por qué las hojas son verdes','pigmentos fotosintéticos'],
 'Las clorofilas son pigmentos que absorben parte de la luz, sobre todo en regiones azules y rojas del espectro visible. Esa energía participa en la fotosíntesis.',
 'De una hoja iluminada con luz blanca nos llega una fracción proporcionalmente mayor de luz verde que roja. Por eso suele verse verde.',
 'El color depende también de otros pigmentos, de la estructura del tejido y de la iluminación. Una hoja rojiza puede contener clorofila.',
 ['longitud de onda','fotón','cloroplasto','fotosíntesis']),
 ficha(openstax+'30-key-terms','fototropismo','fototropismo',['tropismo hacia la luz','crecimiento hacia la luz','por qué las plantas se inclinan hacia la luz'],
 'El fototropismo es el crecimiento orientado por la dirección de la luz. Una curva aparece cuando dos lados de un órgano se alargan a ritmos diferentes.',
 'Un tallo junto a una ventana puede inclinarse hacia ella a medida que crece.',
 'No todo movimiento de una planta requiere crecimiento. También hay movimientos relacionados con cambios reversibles de presión en las células.',
 ['hoja vegetal','fotosíntesis','presión']),
 ficha(energia,'biomasa','biomasa',['biomasa ecológica','biomasa en un ecosistema','pirámide de biomasa'],
 'La biomasa representa la masa de organismos de un conjunto en un momento dado. Puede expresarse como masa seca por unidad de superficie.',
 'Si dos praderas guardan la misma masa de vegetación y una ocupa el doble de área, su biomasa por metro cuadrado es la mitad.',
 'La biomasa es una cantidad presente. La productividad describe un ritmo, así que dos sitios con igual biomasa pueden renovarla a velocidades distintas.',
 ['productividad primaria','masa física','área','nivel trófico']),
 ficha(openstax+'46-chapter-summary','productividad','productividad primaria',['productividad primaria neta','productividad primaria bruta','producción primaria neta','producción primaria bruta'],
 'La productividad primaria expresa a qué ritmo los productores incorporan energía a materia orgánica. La producción neta resulta de descontar de la bruta la respiración de los propios productores.',
 'Si en un año un metro cuadrado de pradera fija 800 unidades de energía y sus plantas gastan 300 en respiración, quedan 500 de producción primaria neta.',
 'Comparar dos tasas requiere las mismas unidades de área y tiempo. También hay que distinguir la respiración vegetal de la de toda la comunidad.',
 ['fotosíntesis','respiración celular','biomasa','flujo de energía en ecosistemas']),
 ficha(energia,'energia','flujo de energía en ecosistemas',['energía trófica','flujo de energía en una cadena alimentaria','pirámide de energía','eficiencia trófica'],
 'La energía entra en muchos ecosistemas como luz y pasa a energía química en productores. Al avanzar entre niveles, parte se usa en los procesos vitales y se transfiere al entorno como calor.',
 'Una oruga usa parte de la energía de una hoja para mantenerse activa. Solo una fracción queda en su cuerpo y puede pasar a un ave.',
 'La energía total se conserva. La fracción disponible para el nivel siguiente varía entre ecosistemas y organismos.',
 ['conservación de la energía','segunda ley de la termodinámica','calor','cadena trófica']),
 ficha(oxigeno,'oxigeno','oxígeno disuelto',['oxígeno del agua','oxígeno disuelto en agua','oxigenación de los ríos'],
 'El oxígeno disuelto es O₂ presente entre las moléculas de agua. A igual presión y salinidad, el agua fría puede mantener más oxígeno en equilibrio con el aire que el agua caliente.',
 'Un pez obtiene oxígeno disuelto por sus branquias. El intercambio con el aire y la fotosíntesis influyen en la cantidad disponible.',
 'La temperatura sola no determina la cantidad real. También importan la mezcla, la respiración y la hora del día.',
 ['Solubilidad','temperatura','intercambio gaseoso','eutrofización']),
 ficha(contaminacion,'eutrofizacion','eutrofización',['eutrofización del agua','eutrofización de los lagos','exceso de nutrientes en el agua'],
 'Un exceso de nutrientes puede cambiar la productividad de un cuerpo de agua. Cuando mucha materia orgánica se descompone, aumenta el consumo de oxígeno y pueden aparecer zonas con poco oxígeno disponible.',
 'En una bahía, la superficie puede recibir luz y generar oxígeno mientras el agua profunda, menos mezclada, se queda con poco oxígeno.',
 'Observar agua verdosa por sí solo no identifica la causa. Para interpretar el estado de la bahía importan la profundidad, la circulación y los registros a lo largo del tiempo.',
 ['oxígeno disuelto','productividad primaria','estuario','respiración celular']),
 ficha(oceano,'acidificacion','acidificación oceánica',['acidificación del océano','acidificación de los océanos','acidificación marina','efecto del CO2 en el mar'],
 'Al disolverse más dióxido de carbono en el océano cambian los equilibrios químicos, aumenta la concentración de iones hidrógeno y baja el pH. También puede disminuir la disponibilidad de iones carbonato.',
 'El descenso de pH de 8,2 a 8,1 constituye acidificación aunque el agua siga siendo ligeramente básica. Algunos organismos usan carbonato para formar conchas.',
 'La respuesta varía con la especie y las condiciones locales. El pH aislado no basta para predecir la salud de un arrecife.',
 ['pH','Equilibrio químico','ciclo del carbono','Ion']),
 ficha(estuarios,'estuario','estuario',['estuarios','agua salobre','mezcla de agua dulce y salada'],
 'En un estuario costero se encuentran el agua del río y la del mar. La salinidad cambia con la ubicación y las mareas y afecta a la densidad del agua.',
 'Si la mezcla es débil, el agua más dulce del río puede circular por encima de agua marina más densa que avanza desde la costa.',
 'Con mareas intensas la columna de agua puede mezclarse mucho más. La estructura en capas depende además del caudal y de la forma del fondo.',
 ['densidad de masa','Disolución','ósmosis','oxígeno disuelto']),
 ficha(openstax+'46-chapter-summary','ciclos','ciclo biogeoquímico',['ciclos biogeoquímicos','ciclo de los nutrientes','reciclaje de la materia','ciclo del fósforo'],
 'En los ciclos biogeoquímicos, elementos como carbono y fósforo pasan entre los seres vivos y reservas del suelo, del agua, de las rocas o de la atmósfera según el elemento.',
 'El fósforo de una roca puede acabar en el suelo, incorporarse a una planta y pasar a un animal al comerla. Parte puede quedar en sedimentos.',
 'Cada elemento sigue rutas y escalas de tiempo propias. La circulación de materia no devuelve toda la energía utilizable que había al inicio.',
 ['ciclo de las rocas','ciclo del carbono','Elemento químico','flujo de energía en ecosistemas']),
 ficha(openstax+'47-chapter-summary','servicios','servicios ecosistémicos',['servicios ambientales de los ecosistemas','servicios de los ecosistemas','beneficios de la biodiversidad'],
 'Los servicios ecosistémicos son beneficios que las personas obtienen de procesos y estructuras de los ecosistemas. Incluyen provisión de bienes, regulación ambiental y beneficios culturales.',
 'El transporte de polen por animales puede favorecer la formación de frutos. En una ribera, las raíces de la vegetación pueden ayudar a retener suelo.',
 'Medir un beneficio económico concreto deja fuera otros valores del ecosistema, como su importancia cultural o la persistencia de sus especies.',
 ['polinización','raíz vegetal','conservación de la biodiversidad'])
]

// Recuentos de fauna y flora. Cada cifra corresponde a una especie.
// Una categoría amplia como "aves" puede incluir muchas especies.
const porId=new Map(conceptosEcologia59.map(f=>[f.id.slice(4),f]))
const normal=s=>s.toLowerCase().normalize('NFC').replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
 .replace(/\s+/gu,' ').trim()
const faunaFlora=new Map()
for(const nombre of (
 'zorro lobo venado ciervo conejo liebre tejón ardilla ratón puma gato perro león tigre jaguar ocelote '+
 'yegua caballo bisonte gacela jirafa elefante oso panda nutria castor colibrí lechuza búho cuervo golondrina '+
 'halcón águila águila-real canario mirlo gorrión paloma garza pingüino pato ganso gaviota tucán guacamaya '+
 'loro cigüeña flamenco cormorán ruiseñor carpintero pelícano cóndor urraca zopilote tórtola quetzal '+
 'vaca cabra llama oveja rana sapo lagarto iguana tortuga salamandra víbora salmón trucha carpa sardina atún '+
 'mariposa abeja avispa libélula hormiga mariquita escarabajo saltamontes grillo caracol cangrejo langosta '+
 'pino roble encino abeto abedul cedro sauce olmo arce encina fresno haya álamo olivo tejo aliso ciprés '+
 'eucalipto rosal orquídea rosa margarita girasol tulipán amapola lirio trébol helecho cactus nopal palma '+
 'palmera manzano peral naranjo ciruelo limonero aguacate manglar jacaranda almendro magnolia baobab '+
 'musgo agave ceiba guayabo ahuehuete dalia bugambilia oyamel violeta'
).split(' ')){
 const forma=sustantivo56(nombre)
 for(const s of [nombre,forma?.basePlural])if(s)faunaFlora.set(normal(s),nombre)
}
const denominacion=x=>faunaFlora.get(x)??(/^[a-z]$/.test(x)?x.toUpperCase():null)
const duda=mensaje=>({duda:mensaje})
const motivo='Necesito un recuento entero no negativo por especie, sin duplicados. Puedes escribir [5, 3, 0] o 5 robles y 3 pinos.'
const pideDatos=/\b(?:que (?:comunidad|sitio|bosque|reserva|parque|parcela|muestra|zona|diversidad|biodiversidad)|mas (?:diversidad|especies)|calcula|hallar?|determina|dime|obten|dame|averigua|compara|comparar|cuant[ao]s?|cual|quien|donde|mayor|menor|mas divers[oa]s?|mas uniforme|es mas|resuelve|estima)\b/u
const contexto=/\b(?:especies?|biodiversidad|animales|plantas|comunidad(?:es)?|aves|arboles|reptiles|insectos|mamiferos|individuos?|bosques?|parcelas?|ecologia|ecologico|riqueza especifica|recuentos?|abundancias?|sitios?)\b/u
const valora=/\b(?:shannon|simpson|pielou|biodiversidad|diversidad|riqueza|equitatividad|equidad|abundancias? relativas?|mas abundante|cuantas especies|mas uniformes?|mas divers[ao]s?|mas equitativ[ao]s?|mas especies|mas variad[ao]s?)\b/u
const noCorresponde=/\b(?:mi riqueza|tu riqueza|su riqueza monetaria|riqueza personal|patrimonio|programa|guarda|registra que|traduce|olvida|olvidar|borra|memoriza|recuerda|no aprendas|solo escucha|aprende|escribe|crea|cuento|poema|chiste|es privado|codigo|integracion|integral|paradoja|serie de television|redes sociales|riqueza economica|dinero|salario|monedas|dolares|pesos|euros|datos personales|comunicacion|mensajes?|criptografia|informacion binaria|bits por segundo|genetica|funcional|alfa y beta|diversidad beta|diversidad gamma|cultural|idiomas?|empresas|grupos sociales)\b/u
const ambiguo=/[±+×%÷*/−]|-\s*\d|\d\s*-|\d\s*\.\s*\d|\b\d+e[-+]?\d+\b|\b(?:ignora|excluye|no uses|usa solo|excluyendo|omite|salvo|excepto|sin contar|no son|sin saber|cuantos faltan|a lo sumo|menos de|menos|mas de|porcentaje|negativ[oa]|casi|unos|unas|varios|algunos|otros|otras|aproximad\w*|alrededor de|todos menos|cada|nacieron|murieron|despues|perdieron|llegaron|fueron|se van|doble|triple|mitad|promedio|media aritmetica|proyeccion|pronostico|total de|mas o menos|tasa|intervalo|sin reposicion|sin reemplazo|muestral insesgado)\b/u
const separador=s=>/^\s*(?:[,;]\s*(?:y |e )?|y |e )\s*$/u.test(s)

function peticiones(t){
 const m=[]
 if(/\b(?:riqueza|cuantas especies|mas especies)\b/u.test(t))m.push('riqueza')
 if(/\b(?:abundancias? relativas?|mas abundante)\b/.test(t))m.push('abundancia')
 if(/\bshannon\b/.test(t))m.push('shannon')
 if(/\bsimpson\b/.test(t)){
  if(/\b(?:invers[oa]|reciproco)\b/.test(t))m.push('inverso')
  else if(/\b(?:dominancia|concentracion|d de simpson|simpson d)\b/.test(t))m.push('dominancia')
  else m.push('simpson')
 }
 if(/\b(?:pielou|equidad|equitatividad|mas uniforme|mas equitativ[ao])\b/.test(t))m.push('pielou')
 return m.length?m:['riqueza','shannon','simpson']
}

// Se reutiliza la lectura de cardinales de 56 solo delante de un nombre
// conocido. Así "dos sitios" no entra en la serie de recuentos.
function cifras(t){
 const xs=t.replace(/([,:;!?¿.¡=\[\]()])/gu,' $1 ').split(/\s+/u).filter(Boolean)
 for(let i=1;i<xs.length;i++){
  if(!faunaFlora.has(xs[i])||/^\d+$/.test(xs[i-1]))continue
  for(let ini=Math.max(0,i-9);ini<i;ini++){
   const n=cantidad56(xs.slice(ini,i).join(' '))
   if(n===null)continue
   xs.splice(ini,i-ini,String(n));i=ini+1
   break
  }
 }
 return xs.join(' ')
}

function grupo(s,lista=false){
 const n=[...s.matchAll(/\b\d+\b/gu)]
 if(!n.length||n.length>60||n.length!==s.match(/\d+/g)?.length)return null
 if(n.some(x=>!Number.isSafeInteger(+x[0])))return null
 const valores=n.map(x=>+x[0]),N=valores.reduce((a,b)=>a+b,0)
 if(!Number.isSafeInteger(N))return null
 const fin=i=>n[i].index+n[i][0].length
 const previos=n.map((x,i)=>s.slice(i===0?0:fin(i-1),x.index))
 const posteriores=n.map((_,i)=>s.slice(fin(i),n[i+1]?.index))
 const antes=previos[0].trim(),despues=posteriores.at(-1).trim()
 const limpio=s=>!s.trim()
 const total={valores,N}
 if(lista&&(/^[;,]|[;,]$/u.test(s.trim())||s.includes(';')&&s.includes(',')))return null
 // Una lista plana de números representa especies distintas en el orden dado.
 if(previos.slice(1).every(separador)){
  if(lista&&limpio(antes)&&limpio(despues))return total
  const pref=antes.match(/(\p{L}+)\s*[:=]?\s*$/u)?.[1]
  const post=despues.match(/^(\p{L}+)\b/u)?.[1]
  if(n.length>1){
   if(faunaFlora.has(pref)||faunaFlora.has(post)||/^(?:[,;]|y\b|e\b)/u.test(despues)||/(?:[,;]|\by|\be)$/u.test(antes))return null
   if(post&&!/^(?:individuos|ejemplares|segun|con|en|para)$/u.test(post))return null

   if(lista&&!limpio(antes+despues))return null
   return total
  }
 }
 // Dos notaciones válidas. Una etiqueta por especie y una orientación para
 // toda la lista. Con un nombre común suponemos una especie por nombre.
 const derecha=posteriores.map(x=>x.match(/^\s*(?:(?:individuos?|ejemplares?) de (?:la )?)?(?:especie )?(\p{L}+)(?=\s|$)/u))
 const izquierda=previos.map(x=>x.match(/(?:^|\s)(?:especie )?(\p{L}+)\s*[:=]\s*$/u))
 for(const [ms,der] of [[derecha,true],[izquierda,false]]){
  if(ms.some(x=>!x))continue
  const nombres=ms.map(x=>denominacion(x[1]))
  if(nombres.some(x=>!x)||new Set(nombres).size!==nombres.length)continue
  if(der&&nombres.some((x,i)=>['Y','E','A'].includes(x)&&!ms[i][0].includes('especie')))continue
  const resto=ms.map((m,i)=>der?posteriores[i].slice(m[0].length):previos[i].slice(0,m.index)+' ')
  if(!(der?resto.slice(0,-1):resto.slice(1)).every(separador))continue
  const sobra=der?resto.at(-1).trim():despues
  if(lista&&!limpio((der?antes:resto[0])+sobra))continue
  if(/^(?:y|e|por|mas|o|cada|de|menos|asi como|del total)\b/u.test(sobra)&&!/^y (?:cual|que|cuantas|la diversidad|su diversidad)\b/u.test(sobra))continue
  if(/^[,;]\s*(?:y )?(?:[a-z]+ )?(?:otros|otras|algunos|algunas|varios|muchos|pocos|sin contar)\b/u.test(sobra))continue
  return {...total,nombres}
 }
 return null
}

function extraer(t){
 t=t.replace(/\b(parcela|reserva|bosque|comunidad|sitio|muestra|isla|zona|pradera|jardin) ([12])(?=\s*(?:[:=]\s*)?[\[(])/gu,(_,nombre,i)=>nombre+(i==='1'?' a':' b'))
 const listas=[...t.matchAll(/\[([^\[\]]*)\]|\(([^()]*\d[^()]*)\)/gu)]
 if(listas.length){
  const fuera=t.replace(/\[[^\[\]]*\]|\([^()]*\d[^()]*\)/gu,' ')
  if(listas.length>2||/[\d\[\]()]/u.test(fuera))return null
  const pares=listas.map(x=>grupo(x[1]??x[2],true))
  const letras=listas.map(x=>t.slice(0,x.index).trim().match(/\b([ab])\s*[:=]?\s*$/u)?.[1])
  if(letras[0]==='b'&&letras[1]==='a')pares.reverse()
  return pares
 }
 if(/[\[\]()]/u.test(t))return null
 const trozos=t.split(/\s+(?:vs\s*\.?|versus|frente a|contra|comparad[oa] con|(?:y|que|o) (?:la |el )?otr[ao] con)\s+/u)
 if(trozos.length>1)return trozos.length===2?trozos.map(s=>grupo(s)):null
 const sitios=[...t.matchAll(/\b(?:bosque|comunidad|muestra|sitio|parque|zona|reserva|pradera|parcela|isla|jardin|grupo|lago|estanque|censo|ecosistema) ([ab12])\b/gu)]
 if(sitios.length){
  if(sitios.length!==2||sitios[0][1]===sitios[1][1])return null
  const pares=sitios.map((x,i)=>grupo(t.slice(x.index+x[0].length,sitios[i+1]?.index)
   .replace(/\s+(?:y|o) (?:en )?(?:(?:el|la) )?$/u,'')))
  if(['b','2'].includes(sitios[0][1]))pares.reverse()
  return pares
 }
 const a=t.match(/\ba\s*(?:[:=]|con |tiene |hay )\s*/u),b=t.match(/\bb\s*(?:[:=]|con |tiene |hay )\s*/u)
 if(a&&b&&!/\bc\s*[:=]/u.test(t)&&!/\bespecie [ab]\b/u.test(t)){
  const grupos=[a,b].map((x,i)=>{
   const otro=[b,a][i]
   return t.slice(x.index+x[0].length,otro.index>x.index?otro.index:undefined)
    .trim().replace(/\s+(?:o|y)(?: en)?$/u,'')
  })
  if(grupos.every(x=>(x.match(/\d+/g)??[]).length>=2))return grupos.map(s=>grupo(s))
 }
 return [grupo(t)]
}

// La posición de una especie ausente se conserva al informar proporciones.
// En H se omite p = 0 porque el límite de p ln(p) vale cero.
function indicesDe(g,base){
 const {valores:ns,N}=g
 const presentes=ns.filter(n=>n>0)
 const p=ns.map(n=>n/N),riqueza=presentes.length
 const H=presentes.reduce((s,n)=>{
  const ln=n>N/2?Math.log1p(-(N-n)/N):Math.log(n/N)
  return s-(n/N)*ln
 },0)
 const dominancia=p.reduce((a,x)=>a+x*x,0)
 // La forma equivalente Σ pᵢ (1 − pᵢ) evita restar dos números casi iguales.
 const simpson=ns.reduce((a,n,i)=>a+p[i]*((N-n)/N),0)
 return {...g,p,riqueza,shannon:H/Math.log(base),dominancia,simpson,inverso:1/dominancia,
  pielou:riqueza>1?Math.min(H/Math.log(riqueza),1):null}
}

const fmt=n=>Number(n.toPrecision(7)).toString()
const clave=k=>k==='inverso'?'dominancia':k
const unidad=(k,b,n)=>({
 riqueza:n===1?'especie':'especies',shannon:b===2?(n===1?'bit':'bits'):b===10?(n===1?'hartley':'hartleys'):(n===1?'nat':'nats'),
 inverso:'especies efectivas',abundancia:'%',dominancia:'adimensional',simpson:'adimensional',pielou:'adimensional'
})[k]
const abrevia={riqueza:'riqueza S',shannon:'Shannon H',dominancia:'dominancia D',simpson:'Gini-Simpson',inverso:'Simpson inverso',pielou:'Pielou J'}
const formula=(k,b)=>({
 riqueza:'S cuenta las especies con recuento positivo',
 shannon:'H = −Σ pᵢ '+(b===2?'log₂':b===10?'log₁₀':'ln')+'(pᵢ)',
 dominancia:'D = Σ pᵢ² con reposición',
 simpson:'Gini-Simpson = 1 − Σ pᵢ² con reposición',
 inverso:'Simpson inverso = 1/Σ pᵢ²',
 pielou:'J = H natural / ln(S) para S > 1',
 abundancia:'el porcentaje de una especie es 100 × pᵢ'
})[k]
function valores(g,metricas,b){
 const resultados=metricas.map(k=>{
  if(k==='abundancia')return g.p.map((p,i)=>(g.nombres?.[i]??'#'+(i+1))+' '+fmt(100*p)+' %').join(', ')
  if(k==='pielou'&&g.pielou===null)return 'Pielou J indefinido al haber solo una especie'
  const u=unidad(k,b,g[k])
  return abrevia[k]+' = '+fmt(g[k])+(u==='adimensional'?'':' '+u)
 })
 return resultados.join(', ')
}

function comparacion(a,b,metricas){
 const conclusiones=[]
 for(const k of metricas){
  if(k==='abundancia')continue
  if(a[k]===null||b[k]===null){conclusiones.push('Pielou queda sin comparar');continue}
  const diferencia=a[k]-b[k]
  if(Math.abs(diferencia)<1e-12)conclusiones.push('empate en '+abrevia[k])
  else conclusiones.push((diferencia>0?'A':'B')+' tiene mayor '+abrevia[k])
 }
 if(!conclusiones.length)return ''
 if(metricas.includes('riqueza')&&metricas.includes('shannon')){
  if(a.riqueza===b.riqueza&&Math.abs(a.shannon-b.shannon)>1e-12){
   const cual=a.shannon>b.shannon?'A':'B'
   conclusiones.push('con igual número de especies, el reparto de individuos en '+cual+' es más uniforme según Shannon')
  }else if((a.riqueza-b.riqueza)*(a.shannon-b.shannon)<-1e-12){
   conclusiones.push('aquí contar especies y considerar también sus proporciones lleva a conclusiones distintas')
  }
 }
 return ' '+conclusiones.map(x=>x[0].toUpperCase()+x.slice(1)+'.').join(' ')
}
function detalleAbundancia(g,t){
 const pedido=t.match(/\b(?:abundancia relativa|porcentaje) (?:de|del) (?:la |los |las |el )?(?:especie )?(\p{L}+)\b/u)
 if(!pedido||/^(?:cada|especies|individuos|animales|plantas|una|un)$/u.test(pedido[1]))return {}
 if(!g.nombres)return duda('¿A qué especie corresponde cada posición de la lista?')
 const buscada=denominacion(pedido[1]),posicion=g.nombres.indexOf(buscada)
 return posicion===-1?{duda:'¿Qué recuento corresponde a la especie que preguntas?'}:{valor:100*g.p[posicion],unidad:'%'}
}
function resolverIndices(grupos,metricas,base,t){
 const compara=grupos.length===2
 if(grupos.some(g=>g.N===0)){
  if(metricas.length===1&&metricas[0]==='riqueza'){
   const f=porId.get('riqueza')
   if(compara){
    const [a,b]=grupos.map(g=>g.valores.filter(x=>x>0).length)
    return {tema:f.nombre,metodo:'comparación de riqueza observada',fuente:f.fuente,datos:grupos.map(g=>'['+g.valores.join(', ')+']'),
     respuesta:'Riqueza observada en A = '+a+' y en B = '+b+'. '+(a===b?'Empate':(a>b?'A':'B')+' tiene mayor riqueza')+'. Solo cuento recuentos positivos. La ausencia de registros no prueba ausencia real.'}
   }
   return {tema:f.nombre,metodo:'conteo de especies observadas',fuente:f.fuente,datos:['Todos los recuentos son cero.'],valor:0,unidad:'especies',
    respuesta:'La riqueza observada es 0 especies. Sin individuos, los índices que usan proporciones quedan indefinidos.'}
  }
  return duda('Con cero individuos no se pueden formar las proporciones. ¿Tienes al menos una observación positiva por grupo?')
 }
 const gs=grupos.map(g=>indicesDe(g,base))
 const primero=gs[0],k=metricas[0]
 const tema=porId.get(clave(k))
 const letras=['A','B'],datos=gs.map((g,i)=>(compara?letras[i]+'. ':'')+
  'Recuentos '+(g.nombres?g.nombres.map((x,j)=>x+' '+g.valores[j]).join(', '):'['+g.valores.join(', ')+']')+
  '. N = '+g.N+'. Proporciones ['+g.p.map(fmt).join(', ')+'].')
 const pasos=(metricas.some(x=>x!=='riqueza')?'Calculo pᵢ = nᵢ/N. ':'')+metricas.map(x=>formula(x,base)+'.').join(' ')
 const supuestos=gs.some(g=>g.nombres)?' Supongo una especie distinta por etiqueta.':' Cada posición representa una especie distinta.'
 const limites=compara?' Comparo los registros. El esfuerzo de observación y la detección pueden diferir.':''
 const informe=gs.map((g,i)=>(compara?letras[i]+' · ':'')+'N = '+g.N+', '+valores(g,metricas,base)+'.').join(' ')
 let detalle='',salida={}
 if(!compara&&metricas.length===1){
  if(k==='abundancia'){
   salida=detalleAbundancia(primero,t)
   if(salida.duda)return salida
   const maximo=Math.max(...primero.valores)
   const maximos=primero.valores.flatMap((n,j)=>n===maximo?[primero.nombres?.[j]??'#'+(j+1)]:[])
   detalle=' Mayor abundancia en '+maximos.join(' y ')+'.'
  }else if(primero[k]!==null)salida={valor:primero[k],unidad:unidad(k,base,primero[k])}
 }
 if(compara)detalle=comparacion(gs[0],gs[1],metricas)
 if(!compara&&primero.valores.length<=6&&metricas.some(x=>x!=='riqueza'&&x!=='abundancia'))
  detalle+=' Las proporciones son ['+primero.p.map(fmt).join(', ')+'].'
 return {
  respuesta:informe+detalle+' '+pasos+supuestos+limites,
  metodo:compara?'comparación de dos comunidades según sus recuentos':'recuentos de especies observadas',
  tema:tema.nombre,fuente:metricas.length>1?indices:tema.fuente,datos:[...datos,pasos],...salida
 }
}

export function resolverEcologia59(q){
 if(typeof q!=='string'||!q.trim()||q.length>900||q.trimStart().startsWith('/')||/[\p{C}]/u.test(q))return null
 const t=normal(q).replace(/\b1\s*[-−]\s*d(?: de)? simpson\b/gu,'gini simpson')
  .replace(/\b1\s*\/\s*d(?: de)? simpson\b/gu,'inverso de simpson')
 if(!valora.test(t)||noCorresponde.test(t))return null
 const nombres=t.split(/[^\p{L}]+/u).some(x=>faunaFlora.has(x))
 const indice=/\b(?:shannon|simpson|pielou)\b/u.test(t)
 const secuencia=/[\[(]\s*\d/u.test(t)
 if(!indice&&!contexto.test(t)&&!nombres&&!secuencia)return null
 if(!pideDatos.test(t)&&!secuencia&&!/^(?:indice de )?(?:shannon|simpson|pielou|riqueza|abundancias? relativas?|biodiversidad|diversidad)\b/u.test(t))return null
 const baseDeclarada=t.match(/\b(?:en |de )?base\s*(\d+|e|natural|dos|diez)\b/u)
 const base=({'2':2,'10':10,dos:2,diez:10,e:Math.E,natural:Math.E})[baseDeclarada?.[1]??'e']
 const sinBase=t.replace(baseDeclarada?.[0]??'','')
  .replace(/\buna especie (?:de|con) (\d+) individuos?\b/u,'$1 especie a')
  .replace(/\b(\d+) (?:individuos? )?de una especie y (\d+) (?:individuos? )?de otra(?: especie)?\b/u,'$1 especie a y $2 especie b')
 const s=cifras(sinBase)
 if(!/\d/.test(s))return null
 if(!base)return duda('Para Shannon uso logaritmo natural o de base 2 o 10. ¿Cuál eliges?')
 if(!contexto.test(t)&&!nombres&&!secuencia&&(!indice||!/[;,]|\d y \d/.test(s)))return null
 if(/\b(?:sin reposicion|sin reemplazo|muestral insesgado)\b/u.test(t))return duda('Aquí uso elecciones independientes con reposición. ¿Quieres comparar con esa convención?')
 if(ambiguo.test(sinBase))return duda(motivo)
 // Evita que "4,5 y 3,2 individuos" termine siendo un vector de cuatro
 // especies. En listas entre corchetes la coma separa entradas.
 if(/\d,\d/u.test(sinBase)&&!secuencia&&(nombres||(sinBase.match(/,/g)?.length??0)===1||/\d,\d+ (?:y|e) \d+,\d/u.test(sinBase)))return duda(motivo)
 const grupos=extraer(s)
 if(!grupos||grupos.some(g=>g===null))return duda(motivo)
 if(grupos.length===1&&/\b(?:comparar?|versus|vs|mayor diversidad|mas divers[oa]|mas uniforme|mas equitativ[oa]|mas especies)\b/u.test(t))
  return duda('¿Cuáles son los recuentos por especie en cada comunidad? Puedes indicar A [8, 2] y B [5, 5].')
 return resolverIndices(grupos,peticiones(t),base,t)
}
