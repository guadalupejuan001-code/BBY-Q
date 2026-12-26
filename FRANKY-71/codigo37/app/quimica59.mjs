// Química básica. Las definiciones y ejemplos son de redacción propia.
// Las entradas DOI remiten a la terminología de IUPAC. La vista no toca el perfil.
import {cantidad56} from './numero56.mjs'

const TABLA='https://iupac.org/what-we-do/periodic-table-of-elements/'
const PESOS='https://ciaaw.org/abridged-atomic-weights.htm'
const MOL='https://www.nist.gov/pml/owm/si-units-amount-substance'
const fuente=id=>id.startsWith('https://')?id:'https://doi.org/10.1351/goldbook.'+id
const ficha=(id,nombre,alias,explicacion,ejemplo,limite,conexiones,ref)=>({
 id:'qui-'+id,area:'quimica',nombre,alias:alias.split('|'),explicacion,ejemplo,limite,
 conexiones:conexiones.split('|'),fuente:fuente(ref)
})

export const conceptosQuimica59=[
 ficha('materia','Materia','clasificación de la materia|estados de la materia','La materia tiene masa y ocupa espacio. Para describir una muestra se distingue su composición, su estado y las fases presentes.','El hielo y el agua líquida tienen la misma composición química y distinta estructura.','Una muestra transparente puede contener varias sustancias.','Fase|Mezcla|Sustancia química','https://openstax.org/books/chemistry-2e/pages/1-2-phases-and-classification-of-matter'),
 ficha('sustancia','Sustancia química','sustancia pura|sustancias químicas','Se caracteriza por una composición definida y por las entidades que la constituyen. Puede ser un elemento o un compuesto.','El agua pura está formada por moléculas de H₂O. El agua de mar contiene además sales disueltas.','Que un material parezca uniforme no prueba su pureza.','Mezcla|Elemento químico|Molécula','C01039'),
 ficha('mezcla','Mezcla','mezclas|mezcla homogénea|mezcla heterogénea','En una mezcla hay dos o más sustancias. Si la composición macroscópica es uniforme se llama homogénea. Si hay zonas distinguibles con distinta composición es heterogénea.','Una disolución de azúcar es homogénea. El agua con arena sedimentada es heterogénea.','Las proporciones de los componentes pueden variar.','Disolución|Sustancia química|Fase','16270'),
 ficha('fase','Fase','fases de la materia|cambio de fase|cambio de estado','Una fase es una región del sistema con propiedades físicas y composición uniformes. Al fundirse un sólido cambia su organización molecular.','Un vaso con agua líquida y hielo contiene dos fases de la misma sustancia.','Dos líquidos que no se mezclan pueden formar dos fases aun en el mismo estado físico.','Materia|Mezcla|Entalpía','P04528'),
 ficha('densidad','Densidad','masa por volumen|densidad de masa','La densidad media se obtiene dividiendo la masa por el volumen ocupado, ρ = m/V.','Una muestra de 24 g que ocupa 8 cm³ tiene una densidad de 3 g/cm³.','Temperatura y presión pueden cambiar el volumen de la muestra.','Materia|Concentración molar','D01590'),
 ficha('atomo','Átomo','átomos|estructura del átomo|estructura atómica','Un átomo neutro está formado por un núcleo con protones y, salvo excepciones, neutrones, rodeado por electrones. Los protones fijan su identidad química.','Un átomo neutro de carbono tiene seis protones y seis electrones.','El hidrógeno más común tiene un protón y ningún neutrón.','Número atómico|Isótopos|Ion','A00493'),
 ficha('elemento','Elemento químico','elementos químicos|elemento de la tabla periódica','Un elemento reúne los átomos con un mismo número de protones. Su símbolo distingue mayúsculas de minúsculas.','Ca representa calcio. C representa carbono.','Una abreviatura química identifica al elemento y por sí sola no fija el isótopo.','Número atómico|Tabla periódica|Isótopos','C01022'),
 ficha('tabla','Tabla periódica','sistema periódico|períodos y grupos|grupos de la tabla periódica','Los elementos se ordenan por número atómico creciente. Las filas son períodos y las columnas se llaman grupos. Las configuraciones electrónicas explican muchas regularidades.','Sodio y potasio pertenecen al grupo 1. Cada átomo neutro en su estado fundamental tiene un electrón de capa externa.','La semejanza dentro de un grupo no implica que todas sus propiedades coincidan.','Número atómico|Elemento químico|Configuración electrónica',TABLA),
 ficha('z','Número atómico','protones por átomo|número de protones|carga nuclear','El número atómico Z cuenta los protones del núcleo. En un átomo neutro coincide con el número de electrones.','El oxígeno tiene Z = 8. Un ion O²⁻ conserva ocho protones y tiene diez electrones.','Ganar electrones altera la carga, pero deja Z igual.','Elemento químico|Número másico|Ion','A00499'),
 ficha('a','Número másico','número de masa|nucleones|número de nucleones','El número másico A de un núcleo es la suma de protones y neutrones. El número de neutrones es A − Z.','El carbono-13 posee 13 − 6 = 7 neutrones.','La masa atómica relativa tabulada no identifica el número másico de un átomo particular.','Número atómico|Isótopos|Masa atómica relativa','M03726'),
 ficha('isotopos','Isótopos','isótopo|isótopos de un elemento','Los isótopos de un elemento tienen igual cantidad de protones y distinta cantidad de neutrones. Eso cambia su número másico.','El carbono-12 y el carbono-13 tienen seis protones, con seis y siete neutrones respectivamente.','Una muestra natural puede contener más de un isótopo.','Átomo|Número másico|Masa atómica relativa','I03331'),
 ficha('peso','Masa atómica relativa','peso atómico|masa atómica|peso atómico estándar','Es el cociente entre la masa media de los átomos de una muestra y la unidad de masa atómica. Depende de las masas y abundancias de sus isótopos.','Para el carbono, el valor estándar abreviado es aproximadamente 12.011.','Es adimensional. Un promedio de una muestra no da la masa exacta de cada átomo.','Isótopos|Número másico|Masa molar','R05258'),
 ficha('orbital','Orbital atómico','orbital|orbitales atómicos','En el modelo cuántico, un orbital es una función que describe un estado espacial de un electrón. Su módulo al cuadrado da la densidad de probabilidad.','El orbital 1s del hidrógeno tiene simetría esférica.','Un dibujo del orbital delimita una región de probabilidad elegida. El electrón puede detectarse fuera de ella.','Átomo|Configuración electrónica','A00500'),
 ficha('configuracion','Configuración electrónica','distribución electrónica|configuraciones electrónicas','Indica qué orbitales o subcapas están ocupados y cuántos electrones hay en ellos. Las capas externas influyen en la formación de enlaces.','Para el carbono neutro en estado fundamental resulta 1s² 2s² 2p². Los exponentes suman seis.','El estado de excitación y la carga del átomo deben especificarse.','Orbital atómico|Enlace químico|Tabla periódica','C01248'),
 ficha('ion','Ion','ión|iones|catión|anión|carga iónica','Un ion tiene carga eléctrica neta. Si faltan electrones respecto a los protones es un catión positivo. Si sobran, es un anión negativo.','Na⁺ tiene once protones y diez electrones.','La carga de un ion poliatómico corresponde al conjunto.','Número atómico|Enlace iónico|Número de oxidación','I03158'),
 ficha('molecula','Molécula','moléculas|entidad molecular','Una molécula es un conjunto eléctricamente neutro de más de un átomo ligado. Puede contener uno o varios elementos.','O₂ tiene dos átomos del mismo elemento y H₂O tiene tres átomos de dos elementos.','En muchos sólidos iónicos se cuentan unidades fórmula de una red.','Átomo|Fórmula molecular|Enlace covalente','M04002'),
 ficha('enlace','Enlace químico','enlaces químicos|tipos de enlace|unión química','Un enlace describe la unión de átomos o grupos en una estructura estable respecto de su separación. Las atracciones y repulsiones dependen de la distancia.','En una molécula de agua, los dos enlaces O–H mantienen conectados sus tres átomos.','Los modelos iónico y covalente son extremos útiles de una gama de comportamientos.','Enlace covalente|Enlace iónico|Electronegatividad','CT07009'),
 ficha('covalente','Enlace covalente','enlaces covalentes|covalencia|enlace covalente polar','Los átomos comparten densidad electrónica. En el modelo de Lewis un enlace sencillo se representa mediante un par compartido.','En una molécula de agua el oxígeno atrae con más fuerza los electrones compartidos que cada hidrógeno.','Compartir electrones puede producir una distribución asimétrica de la carga.','Electronegatividad|Polaridad molecular|Enlace químico','C01384'),
 ficha('ionico','Enlace iónico','enlaces iónicos|red iónica|compuesto iónico','La atracción electrostática entre cargas de signo opuesto estabiliza una red de iones. El conjunto macroscópico es eléctricamente neutro.','En NaCl la proporción entre Na⁺ y Cl⁻ es 1 a 1. En CaCl₂ se necesitan dos Cl⁻ por cada Ca²⁺ para sumar carga cero.','La fórmula de un cristal iónico expresa una proporción sin exigir moléculas aisladas.','Ion|Enlace químico|Fórmula empírica','IT07058'),
 ficha('electronegatividad','Electronegatividad','escala de Pauling|diferencia de electronegatividad','Mide la tendencia de un átomo enlazado a atraer densidad electrónica hacia sí. Una diferencia entre los dos átomos puede polarizar un enlace.','En O–H el lado del oxígeno adquiere carga parcial negativa.','Hay varias escalas. La diferencia por sí sola no determina la polaridad de toda una molécula.','Enlace covalente|Polaridad molecular','E01990'),
 ficha('polaridad','Polaridad molecular','molécula polar|moléculas polares|momento dipolar|polaridad del agua','La separación espacial de carga da lugar a un momento dipolar. Para conocer el de una molécula importan tanto los enlaces como su orientación.','En el agua la geometría angular favorece un dipolo permanente. En el CO₂ lineal los dipolos de los enlaces se cancelan por simetría.','Una molécula con enlaces polares puede tener momento dipolar total cero.','Electronegatividad|Puente de hidrógeno|Enlace covalente','E01929'),
 ficha('puente','Puente de hidrógeno','puentes de hidrógeno|enlace de hidrógeno','Es una atracción direccional entre un hidrógeno enlazado a un átomo más electronegativo y otro sitio rico en electrones.','Entre moléculas de agua, un hidrógeno de una molécula puede interactuar con el oxígeno de otra.','La interacción entre moléculas y el enlace O–H dentro de una molécula tienen papeles distintos.','Polaridad molecular|Enlace covalente','H02899'),

 ficha('formula','Fórmula molecular','fórmulas moleculares|fórmula química|subíndice químico|conteo de átomos','Los símbolos indican elementos y los subíndices, cuántos átomos hay de cada uno en una molécula. Una cifra exterior multiplica todo el grupo entre paréntesis.','En C₆H₁₂O₆ hay 6 + 12 + 6 = 24 átomos. Una unidad fórmula de Ca₃(PO₄)₂ contiene ocho átomos de oxígeno.','Una fórmula molecular sola no distingue las diferentes estructuras con la misma composición.','Fórmula empírica|Molécula|Masa molar','M03987'),
 ficha('empirica','Fórmula empírica','fórmula mínima|fórmula simplificada','Expresa la proporción de átomos de cada elemento mediante los enteros positivos más pequeños. Se dividen los subíndices por su máximo común divisor.','C₆H₁₂O₆ se simplifica a CH₂O al dividir por seis.','Los múltiplos enteros de la misma proporción tienen idéntica fórmula empírica.','Fórmula molecular|Estequiometría','E02063'),
 ficha('sustancia-n','Cantidad de sustancia','cantidad de materia en moles|cantidad química','La cantidad de sustancia n permite contar entidades dividiendo su número N por la constante de Avogadro. Su unidad en el SI es el mol.','Un mol de moléculas de O₂ contiene dos moles de átomos de oxígeno.','Es necesario indicar si se cuentan átomos, moléculas, iones u otras entidades.','Mol|Constante de Avogadro|Masa molar','A00297'),
 ficha('mol','Mol','moles|unidad mol|un mol','Un mol contiene exactamente 6.02214076 × 10²³ entidades especificadas. Como una docena, fija un número de objetos.','Medio mol representa 3.01107038 × 10²³ entidades.','Dos muestras de un mol contienen el mismo número de entidades, pero sus masas dependen de cuáles sean.','Cantidad de sustancia|Masa molar|Constante de Avogadro',MOL),
 ficha('avogadro','Constante de Avogadro','número de Avogadro|Avogadro','La constante Nₐ convierte una cantidad n en moles al número N de entidades con N = n × Nₐ. Su valor exacto es 6.02214076 × 10²³ mol⁻¹.','Para 2 mol de moléculas, N = 1.204428152 × 10²⁴ moléculas.','El número de átomos también depende de la composición de cada entidad.','Mol|Fórmula molecular|Cantidad de sustancia',MOL),
 ficha('molecular','Masa molecular relativa','peso molecular|masa molecular','La masa molecular relativa compara la masa de una molécula con la unidad de masa atómica u. Se suman las masas atómicas relativas multiplicadas por sus subíndices.','El valor medio para H₂O es aproximadamente 18.015. Su masa molecular media se expresa como 18.015 u.','La magnitud relativa es adimensional. La masa molar corresponde a otra magnitud y suele expresarse en g/mol.','Molécula|Masa atómica relativa|Masa molar','R05271'),
 ficha('masa-molar','Masa molar','masas molares|gramos por mol|cálculo de moles','La masa molar M es la masa dividida por la cantidad de sustancia, M = m/n. A partir de una fórmula se suman los aportes de sus elementos con sus multiplicidades.','Con masas atómicas abreviadas, M(H₂O) ≈ 2 × 1.008 + 15.999 = 18.015 g/mol.','Es una aproximación para una composición isotópica típica. La masa de una molécula individual se expresa en otras unidades, por ejemplo u.','Mol|Masa atómica relativa|Fórmula molecular','12214'),
 ficha('estequiometria','Estequiometría','proporciones estequiométricas|cálculo estequiométrico','Relaciona cantidades de reactivos y productos a partir de una ecuación ajustada. Sus coeficientes dan las proporciones entre las cantidades en moles.','En el modelo 2 A + B → A₂B, dos moles de A se combinan con uno de B para dar uno de A₂B.','La ecuación por sí sola no garantiza conversión completa ni indica la rapidez de la reacción.','Coeficiente estequiométrico|Reactivo limitante|Reacción química','S06026'),
 ficha('coeficiente','Coeficiente estequiométrico','coeficiente químico|balanceo de ecuaciones|ajuste de ecuaciones|conservación de la materia','Una cifra delante de una fórmula multiplica la cantidad de todas sus entidades. Al ajustar una ecuación química se conservan los átomos de cada elemento y la carga total.','En 3 H₂O se cuentan seis átomos de hidrógeno y tres de oxígeno.','Cambiar un subíndice puede cambiar la identidad de la sustancia. Para ajustar una ecuación se cambian los coeficientes.','Fórmula molecular|Estequiometría|Reacción química','S06025'),
 ficha('limitante','Reactivo limitante','reactante limitante|reactivo en exceso','Para una reacción dada, cada reactivo permite un avance máximo igual a sus moles disponibles divididos por su coeficiente positivo. El valor más pequeño limita el avance.','Para 2 A + B → A₂B con 6 mol de A y 4 mol de B, los cocientes son 3 y 4. A limita la producción a 3 mol de A₂B.','La cantidad real puede ser menor si queda reacción incompleta o se forman otros productos.','Estequiometría|Coeficiente estequiométrico','https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields'),
 ficha('disolucion','Disolución','solución química|soluciones químicas|disoluciones','Es una fase homogénea en la que se distingue un disolvente y uno o varios solutos. Su composición puede especificarse con concentraciones o fracciones.','En agua con azúcar completamente disuelta, el azúcar se distribuye por la fase líquida.','Si hay un sólido sin disolver, ese sólido forma otra fase.','Soluto|Disolvente|Concentración molar|Concentración en masa','S05746'),
 ficha('soluto','Soluto','solutos|sustancia disuelta','El soluto es el componente considerado disuelto en otro al describir una disolución. Puede haber varios.','En una disolución acuosa diluida de sacarosa, el soluto es la sacarosa.','La cantidad de soluto y la concentración son distintas. Para la concentración también importa el tamaño de la muestra.','Disolución|Disolvente|Concentración molar','S05744'),
 ficha('disolvente','Disolvente','solvente|solventes|disolventes','Es el componente que se toma como medio de disolución. A menudo es el componente más abundante.','En una disolución acuosa, el agua actúa como disolvente.','El volumen final de la disolución no se deduce siempre sumando volúmenes iniciales.','Soluto|Disolución|Molalidad','S05751'),
 ficha('solubilidad','Solubilidad','disolución saturada|saturación de una disolución','Describe la composición de una disolución saturada en equilibrio con el soluto a temperatura y presión dadas.','Si la misma fase líquida está saturada de azúcar y hay cristales en exceso, la cantidad total de cristales no fija la concentración de equilibrio.','La velocidad a la que se disuelve una sustancia y su solubilidad son propiedades distintas.','Soluto|Disolución|Equilibrio químico','S05740'),
 ficha('molaridad','Concentración molar','molaridad|concentración de cantidad de sustancia|moles por litro|concentración de una solución','La concentración molar de un componente es c = n/V. Se dividen sus moles por el volumen total de la disolución. Es habitual expresarla en mol/L.','Si una disolución contiene 0.30 mol de soluto en 0.60 L de volumen final, c = 0.50 mol/L.','Conocer solo el volumen del disolvente puede ser insuficiente. El volumen de la disolución depende de la temperatura.','Cantidad de sustancia|Soluto|Molalidad','A00295'),
 ficha('concentracion-masa','Concentración en masa','concentración másica|concentración de masa|gramos por litro|masa de soluto por litro','La concentración en masa de un soluto se calcula con su masa dividida entre el volumen final de la disolución. Se puede expresar en g/L.','Una ficha con 8 g de soluto en 400 mL de disolución indica 8 g / 0.4 L = 20 g/L.','La densidad usa la masa de la muestra completa y la molaridad usa moles de soluto. El volumen inicial del disolvente puede cambiar.','Soluto|Disolución|Concentración molar|Densidad|Fracción en masa','M03713'),
 ficha('molalidad','Molalidad','concentración molal|moles por kilogramo de disolvente','La molalidad expresa los moles de soluto por kilogramo de disolvente. Su denominador es una masa.','Para 0.10 mol de soluto y 0.50 kg de disolvente, b = 0.20 mol/kg.','Si se da la masa total de la disolución, hay que distinguir qué parte corresponde al disolvente.','Disolvente|Concentración molar|Fracción en masa','M03970'),
 ficha('fraccion-masa','Fracción en masa','fracción másica|porcentaje en masa|porcentaje masa masa','Es el cociente entre la masa de un componente y la masa total de la mezcla. Multiplicada por cien da su porcentaje en masa.','Si hay 5 g de azúcar en 80 g de disolución, la fracción es 5/80 = 0.0625, equivalente a 6.25 %.','El denominador incluye todos los componentes, también la masa del soluto.','Mezcla|Soluto|Fracción molar','M03722'),
 ficha('fraccion-mol','Fracción molar','fracción de cantidad de sustancia|fracciones molares','Divide los moles de un componente por los moles totales de todos los componentes. Las fracciones molares suman uno.','Una mezcla de 1 mol de A y 3 mol de B tiene x(A) = 1/4 = 0.25.','Para usar masas en lugar de moles hace falta la masa molar de cada especie.','Mol|Mezcla|Fracción en masa','A00296'),
 ficha('gas','Volumen molar','volumen molar de un gas ideal|volumen por mol','El volumen molar Vₘ se calcula dividiendo el volumen total entre los moles. Para un gas ideal resulta Vₘ = RT/p, con T en kelvin y p absoluta.','A 273.15 K, un gas ideal ocupa unos 22.71 L/mol a 100 kPa y 22.41 L/mol a 101.325 kPa.','La presión y la temperatura deben indicarse. El modelo de gas ideal pierde precisión cerca de la condensación.','Mol|Materia|ley de los gases ideales','https://openstax.org/books/chemistry-2e/pages/9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law'),
 ficha('reaccion','Reacción química','reacciones químicas|cambio químico|reactivos y productos','En un cambio químico unas especies se transforman en otras. Los reactivos son las especies de partida y los productos son las que se forman.','En el modelo A + B → AB aparecen uniones nuevas entre A y B.','Un cambio de aspecto puede tener otras causas, como una transición de fase.','Estequiometría|Enlace químico|Equilibrio químico','C01033'),
 ficha('entalpia','Entalpía','entalpía de reacción|cambio de entalpía','La entalpía es una función de estado definida por H = U + pV. A presión constante y con solo trabajo de expansión, el calor recibido coincide con ΔH.','Una transición con ΔH = +2 kJ por mol absorbe 4 kJ para dos moles en esas condiciones.','El signo de ΔH por sí solo no determina si el cambio es espontáneo.','Energía de Gibbs|Reacción exotérmica|Reacción endotérmica','E02141'),
 ficha('exotermica','Reacción exotérmica','proceso exotérmico|exotérmica|reacciones exotérmicas','La entalpía de reacción disminuye, ΔH < 0. A presión constante y con solo trabajo de expansión, el sistema transfiere calor al entorno.','El modelo A → B con H(B) menor que H(A) en 5 kJ/mol es exotérmico en ese sentido.','Invertir el sentido del proceso cambia el signo de ΔH.','Entalpía|Reacción endotérmica','E02269'),
 ficha('endotermica','Reacción endotérmica','proceso endotérmico|endotérmica|reacciones endotérmicas','La entalpía de reacción aumenta, ΔH > 0. Bajo presión constante y con solo trabajo de expansión, el sistema recibe calor del entorno.','La transformación modelo A → B con ΔH = +7 kJ/mol requiere una entrada neta de calor en esas condiciones.','Una transformación endotérmica puede ser espontánea si el cambio de entropía la favorece lo suficiente.','Entalpía|Reacción exotérmica|Energía de Gibbs','E02095'),
 ficha('gibbs','Energía de Gibbs','energía libre de Gibbs|energía libre|función de Gibbs','Se define como G = H − TS. A temperatura y presión constantes, un sistema cerrado sin otro trabajo que el de expansión evoluciona espontáneamente hacia menor G.','A 300 K, si ΔH = 6 kJ y ΔS = 0.030 kJ/K, entonces ΔG = 6 − 300 × 0.030 = −3 kJ.','La dirección favorecida no dice cuánto tardará el cambio.','Entalpía|Equilibrio químico|Velocidad de reacción','G02629'),
 ficha('activacion','Energía de activación','barrera de activación|ecuación de Arrhenius','En el modelo de Arrhenius, la energía de activación determina la sensibilidad de la constante de velocidad a la temperatura. Se escribe k = A exp(−Eₐ/RT).','Con Eₐ positiva y A constante, aumentar T eleva k.','La energía de activación observada puede combinar varios pasos y diferir de la entalpía de reacción.','Catalizador|Velocidad de reacción|Entalpía','A00102'),
 ficha('catalizador','Catalizador','catálisis|catalizadores','Un catalizador participa en una ruta alternativa de reacción y se regenera al completarse el ciclo. Puede acelerar el acercamiento al equilibrio.','En el modelo A + C → AC, seguido de AC → B + C, C vuelve a quedar disponible.','A temperatura fija, un catalizador no modifica la constante de equilibrio de la misma reacción global.','Energía de activación|Equilibrio químico|Velocidad de reacción','C00877'),
 ficha('velocidad','Velocidad de reacción','rapidez de reacción|cinética química','Mide el avance de una reacción por tiempo. A volumen constante puede calcularse a partir de la variación de concentración, teniendo en cuenta el coeficiente estequiométrico.','Para A → 2 B a volumen constante, si B aumenta 0.06 mol/L en 3 s, la velocidad media de reacción es 0.01 mol/(L·s).','La velocidad media puede ocultar cambios durante el intervalo.','Coeficiente estequiométrico|Energía de activación|Equilibrio químico','R05156'),
 ficha('equilibrio','Equilibrio químico','equilibrio dinámico|equilibrio de una reacción|reacción reversible','En el equilibrio químico las velocidades de los procesos directo e inverso son iguales. Las cantidades macroscópicas dejan de cambiar aunque sigan ocurriendo transformaciones.','Para A ⇌ B pueden mantenerse tres veces más moléculas de B que de A si ambas velocidades se igualan.','El equilibrio requiere igualdad de velocidades. Las concentraciones pueden ser distintas.','Constante de equilibrio|Velocidad de reacción|Energía de Gibbs','C01023'),
 ficha('constante-k','Constante de equilibrio','constante de equilibrio químico|cociente de reacción','La constante termodinámica K es el valor del cociente de reacción en equilibrio. Las actividades se elevan a sus coeficientes estequiométricos.','Para A ⇌ 2 B, K = a(B)²/a(A) en equilibrio. Si a(B) = 0.4 y a(A) = 0.2, resulta 0.8.','K depende de la temperatura y de la ecuación elegida. Usar concentraciones en vez de actividades es una aproximación.','Equilibrio químico|Coeficiente estequiométrico','E02177'),
 ficha('ph','pH','potencial de hidrógeno|escala de pH|acidez de una disolución','El pH es el logaritmo decimal negativo de la actividad del ion hidrógeno, pH = −log₁₀ a(H⁺). Una diferencia de una unidad representa un factor diez en actividad.','Si a(H⁺) es 10⁻⁵, el pH es 5. A pH 4 la actividad sería diez veces mayor.','Usar directamente una concentración en mol/L exige una aproximación de disolución diluida. El pH neutro varía con la temperatura.','Ácido de Brønsted|Base de Brønsted|Equilibrio químico','P04524'),
 ficha('acido','Ácido de Brønsted','ácido|ácidos y bases|ácido de Bronsted Lowry|donador de protones','Un ácido de Brønsted puede ceder un protón a otra especie. Después de cederlo se convierte en su base conjugada.','En HA + B ⇌ A⁻ + BH⁺, HA es el ácido y A⁻ su base conjugada.','La fuerza de un ácido depende del medio y es distinta de su concentración.','Base de Brønsted|pH|Equilibrio químico','B00744'),
 ficha('base','Base de Brønsted','base química|bases químicas|base de Bronsted Lowry|aceptor de protones','Una base de Brønsted puede aceptar un protón. La especie formada al aceptarlo es su ácido conjugado.','En HA + B ⇌ A⁻ + BH⁺, B acepta el protón y se transforma en BH⁺.','El agua puede actuar como ácido o base según la especie con la que interaccione.','Ácido de Brønsted|pH|Ion','B00745'),
 ficha('oxidacion','Oxidación','oxidarse|reacciones redox|oxidación y reducción','La oxidación corresponde a un aumento del número de oxidación. En un esquema de transferencia electrónica, la especie oxidada cede electrones.','En A → A⁺ + e⁻, el número de oxidación de A pasa de cero a +1.','El aumento puede describirse formalmente aunque los electrones estén compartidos en enlaces.','Reducción química|Número de oxidación|Ion','O04362'),
 ficha('reduccion','Reducción química','reducción redox|reducción de un ion|ganancia de electrones','La reducción consiste en disminuir el número de oxidación. En un modelo de transferencia electrónica, la especie reducida acepta electrones.','En B⁺ + e⁻ → B, el número de oxidación pasa de +1 a cero.','En una reacción redox completa los electrones cedidos y aceptados deben compensarse.','Oxidación|Número de oxidación|Ion','R05222'),
 ficha('estado-oxidacion','Número de oxidación','estado de oxidación|números de oxidación','Es la carga formalmente asignada a un átomo al atribuir los electrones de cada enlace heteronuclear al átomo más electronegativo. Su suma da la carga total.','En H₂O cada H se contabiliza con +1 y O con −2. La suma es cero.','Este reparto formal no mide la carga eléctrica real que rodea a cada átomo.','Electronegatividad|Oxidación|Reducción química','O04363')
]

// Z es la posición en la tabla, empezando en 1. Valores centrales redondeados
// de CIAAW 2024. Una fila sin valor no se completa con el número másico de un isótopo.
const filas=`H hidrógeno 1.0080
He helio 4.0026
Li litio 6.94
Be berilio 9.0122
B boro 10.81
C carbono 12.011
N nitrógeno 14.007
O oxígeno 15.999
F flúor 18.998
Ne neón 20.180
Na sodio 22.990
Mg magnesio 24.305
Al aluminio 26.982
Si silicio 28.085
P fósforo 30.974
S azufre 32.06
Cl cloro 35.45
Ar argón 39.95
K potasio 39.098
Ca calcio 40.078
Sc escandio 44.956
Ti titanio 47.867
V vanadio 50.942
Cr cromo 51.996
Mn manganeso 54.938
Fe hierro 55.845
Co cobalto 58.933
Ni níquel 58.693
Cu cobre 63.546
Zn zinc 65.38
Ga galio 69.723
Ge germanio 72.630
As arsénico 74.922
Se selenio 78.971
Br bromo 79.904
Kr kriptón 83.798
Rb rubidio 85.468
Sr estroncio 87.62
Y itrio 88.906
Zr circonio 91.222
Nb niobio 92.906
Mo molibdeno 95.95
Tc tecnecio
Ru rutenio 101.07
Rh rodio 102.91
Pd paladio 106.42
Ag plata 107.87
Cd cadmio 112.41
In indio 114.82
Sn estaño 118.71
Sb antimonio 121.76
Te telurio 127.60
I yodo 126.90
Xe xenón 131.29
Cs cesio 132.91
Ba bario 137.33
La lantano 138.91
Ce cerio 140.12
Pr praseodimio 140.91
Nd neodimio 144.24
Pm prometio
Sm samario 150.36
Eu europio 151.96
Gd gadolinio 157.25
Tb terbio 158.93
Dy disprosio 162.50
Ho holmio 164.93
Er erbio 167.26
Tm tulio 168.93
Yb iterbio 173.05
Lu lutecio 174.97
Hf hafnio 178.49
Ta tantalio 180.95
W wolframio 183.84
Re renio 186.21
Os osmio 190.23
Ir iridio 192.22
Pt platino 195.08
Au oro 196.97
Hg mercurio 200.59
Tl talio 204.38
Pb plomo 207.2
Bi bismuto 208.98
Po polonio
At astato
Rn radón
Fr francio
Ra radio
Ac actinio
Th torio 232.04
Pa protactinio 231.04
U uranio 238.03
Np neptunio
Pu plutonio
Am americio
Cm curio
Bk berkelio
Cf californio
Es einstenio
Fm fermio
Md mendelevio
No nobelio
Lr laurencio
Rf rutherfordio
Db dubnio
Sg seaborgio
Bh bohrio
Hs hasio
Mt meitnerio
Ds darmstatio
Rg roentgenio
Cn copernicio
Nh nihonio
Fl flerovio
Mc moscovio
Lv livermorio
Ts teneso
Og oganesón`

const min=s=>s.toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
const simbolos=new Map(), nombres=new Map()
const elementos=filas.split('\n').map((fila,i)=>{
 const [sim,nombre,peso]=fila.split(' '), z=i+1
 const periodo=[2,10,18,36,54,86,118].findIndex(lim=>z<=lim)+1
 // En el bloque f se describe la serie sin fijar la convención del grupo 3.
 const grupo=z===1?1:z===2?18:
    z<=18?(z<5?z-2:z<11?z+8:z<13?z-10:z):
    z<=36?z-18:z<=54?z-36:z<=56?z-54:z<=71?null:z<=86?z-68:z<=88?z-86:z<=103?null:z-100
 const elem=Object.freeze({sim,nombre,z,peso,periodo,grupo})
 simbolos.set(sim,elem)
 nombres.set(min(nombre),elem)
 return elem
})
for(const [alias,sim] of Object.entries({
 cinc:'Zn',criptón:'Kr',zirconio:'Zr',tungsteno:'W',iodo:'I',tántalo:'Ta',tantalum:'Ta',
 Laurencio:'Lr',lawrencio:'Lr',darmstadtio:'Ds',roentguenio:'Rg',tennesso:'Ts',
 oganessón:'Og',einsteinio:'Es',hassio:'Hs'
}))nombres.set(min(alias),simbolos.get(sim))

const fmt=x=>Number(x.toPrecision(10)).toString().replace(/e\+?(-?\d+)/,' × 10^$1')
const si=(tema,respuesta,metodo,datos,ref,valor,unidad)=>({
 respuesta,metodo,datos,tema,fuente:fuente(ref),...(valor===undefined?{}:{valor,unidad})
})
const dudar=duda=>({duda})
const elemento=s=>simbolos.get(s)??nombres.get(min(s))??null
export const elemento60=s=>typeof s==='number'?elementos[s-1]??null:typeof s==='string'?elemento(s):null
const plural=(n,s)=>n===1?s:s+'s'
const etiqueta=e=>e.nombre+' ('+e.sim+')'
const nombreZ=e=>etiqueta(e)+', Z = '+e.z
const indice=s=>cantidad56(s)
const NA=6.02214076e23
const neutrones=(e,a)=>{
 if(!Number.isSafeInteger(a)||a<e.z||a>999)return dudar('Necesito un número másico entero al menos igual a Z = '+e.z+'.')
 const n=a-e.z
 return si('Número másico',etiqueta(e)+' con A = '+a+' tiene '+n+' '+(n===1?'neutrón':'neutrones')+'. '+a+' − '+e.z+' = '+n+'. Es un conteo formal, sin verificar la existencia del isótopo.',
  'Número de neutrones N = A − Z',[nombreZ(e),'A = '+a],'M03726',n,'neutrones')
}
function buscarElemento(s,t){
 const esZ=/\b(?:numero atomico|protones|elemento quimico|tabla periodica)\b|\bz\s*=/u.test(t)
 const simbolo=/\bsimbolo\b/u.test(t)
 const grupo=/\bgrupo\b/u.test(t),periodo=/\bperiodo\b/u.test(t)
 const masa=/\b(?:masa|peso) atomic[ao](?: relativ[ao])?\b/u.test(t)
 const n=/\bneutrones\b/u.test(t), p=/\bprotones\b/u.test(t), e=/\belectrones\b/u.test(t)
 if((p||e||n)&&/\b(?:atomos|moleculas?|moles?|iones)\b/u.test(t))return dudar('Para este cálculo dime un solo átomo o ion, con su carga o número másico si corresponde.')
 const consulta=/\b(?:que|cual) (?:es (?:el |la )?)?elemento\b/u.test(t)||/\bque (?:significa|representa) (?:el )?simbolo\b/u.test(t)
 const ficha=/^(?:que es (?:el |la )?|(?:dame )?(?:datos|informacion|ficha) (?:del? |sobre (?:el |la )?)?)(?:elemento )?[\p{L}]+$/u.test(t)
 if(!(esZ||simbolo||masa||consulta||ficha||p||n||e||grupo||periodo))return null
 if(/\b(?:diferencia|compara|por que|configuracion|orbital|valencia|externos|capa|enlace|suma|gan[oa]|pierde|negativ[oa]s?|positiv[oa]s?|formula|covalente|isoelectronic[oa]|pares)\b/u.test(t))return null
 const palabras=s.split(' '), candidatos=[]
 for(let i=0;i<palabras.length;i++){
  const a=palabras[i]
  if(/^(?:Es|La|Si|No|Se|Al|De|Y|En|Te|He|Sr|Ir|Na|As)$/u.test(a)&&i===0&&palabras.length>1&&/^(?:es|la|si|no|se|al|y|te|he|ir)$/u.test(min(a)))continue
  const m=a.match(/^([\p{L}]+)(?:-(\d+)|(?:\^?(\d{0,2})([+-])))?$/u)
  if(!m)continue
  const dato=elemento(m[1])
  if(!dato)continue
  const carga=m[4]?(m[4]==='+'?1:-1)*(m[3]?Number(m[3]):1):0
  candidatos.push({dato,a:m[2]?+m[2]:null,carga})
 }
 if(!candidatos.length){
  const k=t.match(/\b(?:numero atomico|(?:con |de )?z\s*=|elemento(?: quimico)?(?: numero)?)\s*(?:es (?:el )?|de )?(\d+)(?:$| de la tabla periodica$)/u)??t.match(/\b(\d+) protones(?:$| en (?:el|su) nucleo$)/u)
  if(k&&(consulta||esZ||simbolo)){
   const dato=elementos[Number(k[1])-1]
   if(!dato)return dudar('Mi tabla periódica cubre números atómicos del 1 al 118. ¿Qué número quieres consultar?')
   candidatos.push({dato,carga:0,a:null})
  }else return null
 }
 if(candidatos.length!==1)return (esZ||masa)&&!ficha?dudar('Veo varios elementos. ¿Cuál quieres consultar primero?'):null
 const [{dato:x,carga,a}]=candidatos
 const materia=nombreZ(x)
 const serie=x.grupo?'grupo '+x.grupo:(x.z<=71?'serie de los lantánidos':'serie de los actínidos')
 const identidad=etiqueta(x)+' tiene número atómico '+x.z+'. Pertenece al período '+x.periodo+(x.grupo?' y al ':' y a la ')+serie+'.'
 const capital=txt=>txt[0].toUpperCase()+txt.slice(1)
 const pista=[materia]
 if(n){
  if(!/\bcuantos\b/u.test(t)&&!/^neutrones (?:de|del) /u.test(t))return null
  const A=a??Number(t.match(/\b(?:numero masico|a ?=|numero de masa)\s*(\d+)\b/u)?.[1])
  if(!Number.isFinite(A))return dudar('¿Qué isótopo de '+x.nombre+'? Con el número másico A puedo restarle los '+x.z+' protones.')
  if(p||e)return dudar('Puedo contar una clase de partícula a la vez. ¿Quieres protones, neutrones o electrones?')
  return neutrones(x,A)
 }
 if(e&&p)return dudar('¿Quieres saber el número de protones o el de electrones?')
 if(e&&(!/\bcuantos\b/u.test(t)&&!/^(?:numero de )?electrones (?:de|del) /u.test(t)))return null
 if(e&&/\b(?:ion|cation|anion|carga|ionizado)\b/u.test(t)&&!carga&&!/\bneutr[oa]\b/u.test(t))return dudar('¿Cuál es la carga del ion? Inclúyela en el símbolo, por ejemplo Ca²⁺.')
 if(e&&(/\bneutr[oa]\b/u.test(t)&&carga||carga>x.z))return dudar('La carga indicada no concuerda con ese átomo. ¿Puedes revisarla?')
 if(e||p&&/\bcuantos\b/u.test(t)){
  const num=e?x.z-carga:x.z, part=e?'electrones':'protones'
  const texto=(carga?x.sim+(Math.abs(carga)>1?Math.abs(carga):'')+(carga>0?'+':'−'):'Un átomo neutro de '+x.nombre)+' tiene '+num+' '+(num===1?(e?'electrón':'protón'):part)+'.'
  const calculo=e?' Z − carga = '+x.z+' − ('+carga+') = '+num+'.':' Z = '+x.z+'.'
  return si(e?'Ion':'Número atómico',texto+calculo,e?'Electrones según Z y la carga en unidades elementales':'Protones según Z',pista.concat('Carga = '+carga),TABLA,num,part)
 }
 if(masa){
  if(a)return dudar('Solo dispongo de pesos atómicos estándar, no de masas isotópicas individuales.')
  const respuesta=x.peso?'El peso atómico estándar abreviado de '+etiqueta(x)+' es aproximadamente '+x.peso+'. Es una magnitud relativa.':'La tabla de CIAAW no asigna un peso atómico estándar a '+etiqueta(x)+'.'
  return si('Masa atómica relativa',respuesta,'Consulta de pesos atómicos abreviados de CIAAW, edición 2024',pista,PESOS,x.peso?Number(x.peso):undefined,'adimensional')
 }
 if(!esZ&&!consulta&&!ficha&&!simbolo&&!(grupo||periodo))return null
 if((grupo||periodo)&&/\b(?:planeta|orbita|orbital|rotacion|traslacion|emisora|frecuencia|historia|medalla|equipo|competicion|escuela|clase)\b/u.test(t))return null
 if((grupo||periodo)&&!/(?:\b(?:de|del|esta|pertenece|tabla|elemento|se encuentra|tiene)\b)/u.test(t))return null
 if(ficha&&!esZ&&!consulta&&!simbolo&&['radio','plata','mercurio','oro','boro','curio','indio'].includes(t.split(' ').at(-1)))return null
 const valor=simbolo||consulta||ficha?undefined:grupo?x.grupo??undefined:periodo?x.periodo:x.z
 return si('Tabla periódica',capital(identidad),'Identificación por nombre, símbolo o número atómico',pista,TABLA,valor,grupo?'grupo':periodo?'período':'protones')
}


// Diccionario mínimo de nombres comunes para ejercicios de composición.
// Las fórmulas introducidas explícitamente se analizan por su estructura.
const vocabulario=new Map([
 ['agua','H2O'],['dioxido de carbono','CO2'],['sal de mesa','NaCl'],['glucosa','C6H12O6'],
 ['sacarosa','C12H22O11'],['cloruro de sodio','NaCl'],['cloruro sodico','NaCl'],['bicarbonato de sodio','NaHCO3'],
 ['bicarbonato sodico','NaHCO3'],['carbonato de calcio','CaCO3'],['carbonato calcico','CaCO3'],
 ['fosfato de calcio','Ca3(PO4)2'],['carbonato de sodio','Na2CO3'],['oxido de magnesio','MgO'],
 ['sulfato de calcio','CaSO4'],['sulfato de magnesio','MgSO4'],['cloruro de potasio','KCl'],
 ['oxigeno molecular','O2'],['nitrogeno molecular','N2'],['oxigeno gaseoso','O2'],
 ['nitrogeno gaseoso','N2'],['dioxido de silicio','SiO2'],['lactosa','C12H22O11'],
 ['fructosa','C6H12O6'],['acido citrico','C6H8O7'],['grafito','C'],['diamante','C']
])
const ejemplosNombre=new Map([
 ['H2O','agua'],['CO2','dióxido de carbono'],['NaCl','cloruro de sodio'],['NaHCO3','bicarbonato de sodio'],
 ['CaCO3','carbonato de calcio'],['O2','oxígeno molecular'],['N2','nitrógeno molecular'],['SiO2','dióxido de silicio'],
 ['KCl','cloruro de potasio'],['MgO','óxido de magnesio'],['CaSO4','sulfato de calcio'],['Na2CO3','carbonato de sodio'],
 ['C6H12O6','una fórmula compatible con glucosa o fructosa, entre otras estructuras'],['C12H22O11','una fórmula compatible con sacarosa o lactosa, entre otras estructuras']
])
const noFormulas=new Set('Y O Es El Al La Un Se Mi En De Te Si No He Su Me Ir Ca'.split(' '))
const equivalentes=new Map([...vocabulario.values()].filter(s=>/\d/.test(s)||s==='NaCl').map(s=>[s.toLowerCase(),s]))
const superindices='⁰¹²³⁴⁵⁶⁷⁸⁹'
const preparar=q=>q.normalize('NFC').replace(/[₀-₉]/gu,c=>String(c.codePointAt(0)-0x2080))
 .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?=[⁺⁻])/gu,(_,x)=>'^'+[...x].map(c=>superindices.indexOf(c)).join(''))
 .replace(/(?<=\d),(?=\d)/gu,'.')
 .replace(/10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/gu,(_,b)=>'10^'+[...b].map(c=>c==='⁻'?'-':c==='⁺'?'+':superindices.indexOf(c)).join(''))
 .replace(/[−⁻]/gu,'-').replace(/⁺/gu,'+')
 .replace(/([0-9.]+)\s*[×x*]\s*10\s*\^\s*([+-]?\d+)/gu,'$1e$2')
 .replace(/(?<![\p{L}\d])10\^([+-]?\d+)/gu,'1e$1')
 .replace(/\bM\s*=\s*(?=\d)/gu,'M = ')
 .replace(/\.(?=\s|$)/gu,' ')
 .replace(/[¿?¡!«»"“”',;:]/gu,' ').replace(/[.]+$/u,'').replace(/\s+/gu,' ').trim()
const valido=x=>Number.isSafeInteger(x)&&x>=1&&x<=1e12
function desglosar(formula){
 if(!formula||formula.length>110||!/^[A-Za-z0-9()[\]·]+$/u.test(formula))return null
 const cuentas=new Map()
 let coeficiente=1
 const incorporar=(base,parte,n)=>{
  for(const [s,k] of parte){
   const total=(base.get(s)??0)+k*n
   if(!valido(total))return false
   base.set(s,total)
  }
  return true
 }
 const fragmentos=formula.split('·')
 if(fragmentos.length>8)return null
 for(let j=0;j<fragmentos.length;j++){
  const tramo=fragmentos[j]
  let i=0
  const leerCantidad=()=>{
   const inicio=i
   while(i<tramo.length&&tramo[i]>='0'&&tramo[i]<='9')i++
   if(inicio===i)return 1
   if(i-inicio>8||tramo[inicio]==='0')return null
   return Number(tramo.slice(inicio,i))
  }
  const veces=leerCantidad()
  if(!veces)return null
  if(j===0)coeficiente=veces
  function grupo(cierre,nivel){
   if(nivel>10)return null
   const partes=new Map()
   while(i<tramo.length&&tramo[i]!==cierre){
    const c=tramo[i++]
    let contenido
    if(c==='('||c==='[')contenido=grupo(c==='('?')':']',nivel+1)
    else{
     if(c<'A'||c>'Z')return null
     const simbolo=i<tramo.length&&tramo[i]>='a'&&tramo[i]<='z'?c+tramo[i++]:c
     if(!simbolos.has(simbolo))return null
     contenido=new Map([[simbolo,1]])
    }
    const n=leerCantidad()
    if(!contenido||!n||!incorporar(partes,contenido,n))return null
   }
   if(!partes.size||cierre&&tramo[i++]!==cierre)return null
   return partes
  }
  const contenido=grupo(null,0)
  if(!contenido||!incorporar(cuentas,contenido,j?veces:1))return null
 }
 let total=0,masa=0
 const sumandos=[],detalle=[]
 for(const [s,n] of cuentas){
  total+=n
  const peso=simbolos.get(s).peso
  if(!peso)masa=null
  if(masa!==null)masa+=n*Number(peso)
  detalle.push(s+' = '+n)
  if(peso)sumandos.push(n+' × '+peso)
 }
 if(!valido(total)||!valido(total*coeficiente))return null
 return {formula:formula.replace(/^\d+/u,''),cuentas,coeficiente,total,masa,detalle,sumandos}
}
const cifras='(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?'
const tokenCifra=new RegExp('^'+cifras+'$','u')
function numeroDe(cadena){
 const partes=cadena.trim().split(' ')
 const literal=partes.at(-1)
 if(tokenCifra.test(literal)){
  const x=Number(literal)
  return x===0&&/[1-9]/.test(literal.split('e')[0])?null:x
 }
 if(literal==='medio'||literal==='media')return 0.5
 for(let largo=Math.min(8,partes.length);largo>=1;largo--){
  const v=indice(partes.slice(-largo).join(' '))
  if(v!==null)return v
 }
 return null
}
const unidades=new Map()
function registrar(tipo,factor,lista){
 for(const a of lista.split(' '))unidades.set(a,{tipo,factor})
}
registrar('m',1,'g gr gramo gramos')
registrar('m',1e3,'kg kilo kilos kilogramo kilogramos')
registrar('m',1e-3,'mg miligramo miligramos')
registrar('n',1,'mol moles')
registrar('n',1e-3,'mmol milimol milimoles')
registrar('n',1e-6,'umol µmol μmol micromol micromoles')
registrar('n',1e3,'kmol kilomol kilomoles')
registrar('V',1,'l litro litros dm3')
registrar('V',1e-3,'ml mililitro mililitros cm3')
registrar('V',1e-2,'cl centilitro centilitros')
registrar('V',1e3,'m3')
registrar('M',1,'g/mol')
registrar('M',1e3,'kg/mol')
registrar('c',1,'mol/l molar')
registrar('c',1e-3,'mmol/l milimolar')
registrar('part',1,'particula particulas entidad entidades molecula moleculas unidades-formula atomo atomos')
const patronMedida=new RegExp('(?<![\\p{L}/])('+[...unidades.keys()].sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}/\\d])','gu')
function medidas(s){
 if(/(?:^| )\d+(?:\.\d+)?\s*(?:Mg|MG|G|kG|KG|Mg\/mol|MM|Ml|ML|MMOL|Mmol|mm|m|cm|km|ms|s|h|Hz|J|K|Pa|atm|kPa|g\/(?:l|L|mL)|mol\/m3|°C)(?= |$)/u.test(s)||
    /\b(?:kilometros?|metros?|centimetros?|milimetros?|segundos?|horas?|minutos?|grados?|julios?|pascales?)\b/u.test(min(s)))
  return {duda:'La unidad indicada no corresponde a las magnitudes de este cálculo. ¿Puedes especificar masa, moles, entidades, volumen o concentración molar?'}
 const t=min(s.replace(/(\d)\s*M\b/gu,'$1 mol/L'))
  .replace(/\b(gramos?|g)\s*(?:por|\/)\s*mol\b/gu,'g/mol')
  .replace(/\b(mol(?:es)?|mmol)\s*(?:por|\/)\s*(?:litros?|l)\b/gu,(_,a)=>a==='mmol'?'mmol/l':'mol/l')
  .replace(/\bunidades? (?:de )?formula\b/gu,'unidades-formula')
 const xs=Object.create(null),datos=[]
 const cifrasUsadas=new Set()
 for(const m of t.matchAll(patronMedida)){
  const antes=t.slice(0,m.index).replace(/ de (?:esas|estas|aquellas|las|sus|dichas) $/u,' ')
  const n=numeroDe(antes)
  const numeral=antes.match(/(?:^| )((?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)\s*$/u)
  if(numeral)cifrasUsadas.add(numeral.index+numeral[0].indexOf(numeral[1]))
  if(n===null)continue
  // «En una molécula» y «en un mol» son objetos contados, aunque el
  // texto también pueda mencionar símbolos sin referirse a una unidad.
  const {tipo,factor}=unidades.get(m[1])
  if(xs[tipo]!==undefined)return {duda:'Identifico más de una cantidad del mismo tipo. ¿Qué valor debo usar?'}
  if(!Number.isFinite(n)||n<0||n>1e40||n>0&&n<1e-40)return {duda:'Necesito una cantidad finita y no negativa dentro del rango de cálculo.'}
  xs[tipo]=n*factor
  if(tipo==='part')xs.tipoPart=m[1]
  datos.push(fmt(n)+' '+m[1])
 }
 // Una cifra suelta con unidad desconocida no debe desaparecer del cálculo.
 for(const a of t.matchAll(/(?:^| )((?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(?= |$)/gu)){
  if(!cifrasUsadas.has(a.index+a[0].indexOf(a[1]))){
   const siguiente=t.slice(a.index+a[0].length).trim().split(' ')[0]
   if(desglosar(s.split(' ')[t.slice(0,a.index+a[0].length).split(' ').length])||equivalentes.has(siguiente))continue
   return {duda:'No identifico la unidad de '+a[1]+'. ¿Es una masa, una cantidad de sustancia, un volumen o una concentración molar?'}
  }
 }
 return {xs,datos}
}
function compuesto(s,objetivo){
 const t=min(s)
 const encontrados=[],palabras=s.split(' ')
 const comun=palabras.filter(x=>/^(?:[a-z]*\d+[a-z\d]+|nacl)$/u.test(x)&&equivalentes.has(x))
 for(let i=0;i<palabras.length;i++){
  const token=palabras[i],k=min(token)
  if(!token||!(/^(?:\d+)?[A-Z([]/u.test(token)||comun.includes(token))||/^\d*(?:M|L|mL|g|kg|mol|mmol|g\/mol|mol\/L)$/u.test(token))continue
  if((noFormulas.has(token)&&i===0)||/^[A-Z][a-záéíóúñü]{2,}$/u.test(token))continue
  if(noFormulas.has(token)&&i+1<palabras.length&&!/^(?:en|hay|tiene|contiene|son|es)$/u.test(min(palabras[i+1])))continue
  if(/^\d+[A-Za-z]+$/u.test(token)&&unidades.has(k.replace(/^\d+/,'')))continue
  if(objetivo&&objetivo===token&&/\batomos de(?:l)? $/u.test(min(palabras.slice(0,i).join(' '))+' '))continue
  if(/^[A-Z]?[A-Za-záéíóúñü]+$/u.test(token)&&!/[A-Z].*[A-Z]/u.test(token)&&!simbolos.has(token))continue
  const valor=equivalentes.get(token)??token
  const anterior=palabras[i-1]
  if(anterior&&/^\d+(?:\.\d+)?$/u.test(anterior)&&!/^\d/u.test(valor))
   encontrados.push(anterior+valor)
  else encontrados.push(valor)
 }
 const txt=' '+t+' '
 for(const [nombre,f] of vocabulario)if(txt.includes(' '+nombre+' '))encontrados.push(f)
 if(encontrados.length===0){
  const palabrasElemento=palabras.filter(a=>nombres.has(min(a))).map(a=>nombres.get(min(a)).sim)
  if(palabrasElemento.length>1&&objetivo)palabrasElemento.splice(palabrasElemento.indexOf(objetivo),palabrasElemento.includes(objetivo)?1:0)
  if(palabrasElemento.length===1){
   const x=palabrasElemento[0]
   if(['O','N','H','F','Cl','Br','I'].includes(x)&&!/\batomic[oa]|atomos de\b/u.test(t))
    return {duda:'¿Te refieres al átomo '+x+' o a la molécula '+x+'₂? Escribe la fórmula para distinguirlos.'}
   encontrados.push(x)
  }
 }
 const formulas=[...new Set(encontrados)]
 if(!formulas.length)return {}
 if(formulas.length>1)return {duda:'Encontré varias fórmulas o sustancias. ¿Cuál quieres analizar?'}
 const valor=desglosar(formulas[0])
 return valor?{valor}:{duda:'No puedo validar esa fórmula. Revisa mayúsculas, paréntesis, símbolos y subíndices enteros positivos.'}
}


const respuestaMasa=x=>{
 const M=Number(x.masa.toFixed(8))
 return si('Masa molar','La masa molar de '+x.formula+' es aproximadamente '+fmt(M)+' g/mol. '+x.sumandos.join(' + ')+' ≈ '+fmt(M)+' g/mol.',
  'Suma de masas molares atómicas según los subíndices',[x.formula,...x.detalle],PESOS,M,'g/mol')
}
const sinMasa=x=>dudar('No hay peso atómico estándar en mi tabla para '+[...x.cuentas.keys()].filter(s=>!simbolos.get(s).peso).join(', ')+'. ¿Qué masa molar de referencia quieres usar en g/mol?')
function contarAtomos(x,objetivo,distintos,xs,datos){
 if(!x)return dudar('¿De qué fórmula química debo contar los átomos?')
 if(!distintos&&(xs.V!==undefined||xs.c!==undefined||xs.M!==undefined))return dudar('Para este conteo necesito la fórmula y una sola cantidad expresada en entidades, moles o gramos.')
 if(distintos)return si('Fórmula molecular',x.formula+' contiene '+x.cuentas.size+' '+plural(x.cuentas.size,'elemento')+' distintos. '+x.detalle.join(', ')+'.',
  'Contar símbolos diferentes',[x.formula,...x.detalle],'M03987',x.cuentas.size,'elementos')
 const n=objetivo?(x.cuentas.get(objetivo)??0):x.total
 const sufijo=objetivo?' de '+simbolos.get(objetivo).nombre:''
 const cantidades=[xs.part,xs.n,xs.m].filter(y=>y!==undefined)
 if(cantidades.length>1||x.coeficiente!==1&&cantidades.length)return dudar('¿La cantidad se refiere a una entidad o al conjunto indicado por el coeficiente?')
 if(xs.part!==undefined&&!Number.isSafeInteger(xs.part))return dudar('Para contar átomos por moléculas necesito un número entero de moléculas.')
 if(xs.m!==undefined&&x.masa===null)return sinMasa(x)
 const moles=xs.n??(xs.m!==undefined?xs.m/x.masa:null)
 const veces=moles!==null?moles*NA:(xs.part??x.coeficiente)
 const numero=veces*n
 if(!Number.isFinite(numero)||moles===null&&!Number.isSafeInteger(numero))return dudar('La cantidad supera el rango de conteo exacto.')
 const detalle='Por unidad de '+x.formula+', '+[...x.cuentas].map(([k,v])=>v+' de '+k).join(', ')+'.'
 const cuenta=(xs.m!==undefined?'('+fmt(xs.m)+' / '+fmt(x.masa)+') × Nₐ':moles!==null?fmt(moles)+' × Nₐ':String(veces))+' × '+n
 const respuesta=detalle+' '+(veces===1?'':cuenta+' = ')+(moles!==null?fmt(numero):String(numero))+' '+plural(numero,'átomo')+sufijo+' en total.'
 return si('Fórmula molecular',respuesta,'Producto del número de entidades y los subíndices',[x.formula,...datos,...x.detalle],moles!==null?MOL:'M03987',numero,'átomos')
}
const mcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a}
function empirica(x){
 const divisor=[...x.cuentas.values()].reduce(mcd)
 const f=[...x.cuentas].map(([k,n])=>k+(n===divisor?'':n/divisor)).join('')
 return si('Fórmula empírica','La fórmula empírica de '+x.formula+' es '+f+'. El máximo común divisor de los subíndices es '+divisor+'.',
 'Simplificación a la menor proporción entera',[x.formula,...x.detalle],'E02063')
}
function especies(s,t){
 const de=s.match(/(?:^| )[aá]tomos de(?:l)? ([\p{L}]+)(?= |$)/iu)
 const objetivo=de&&elemento(de[1])?.sim
 if(de&&!objetivo&&!vocabulario.has(min(de[1]))&&!/^[A-Z][a-z]?(?:[A-Z]|\()/u.test(de[1])&&!/^(?:cada|todos|un|una|la|los|el|esa|ese|esta|este|sal|dioxido|carbonato|bicarbonato|cloruro|fosfato|sulfato)$/u.test(min(de[1])))
  return {duda:'No identifico el elemento cuyo subíndice buscas. ¿Qué símbolo químico tiene?'}
 return {objetivo,...compuesto(s,objetivo)}
}
function convertir(entidad,xs,datos,objetivo,consulta){
 const {n,m,M,c,V,part,tipoPart}=xs
 const id=entidad?.formula
 const evidencias=id?[...datos,id]:[...datos]
 if(entidad?.coeficiente>1)return dudar('Indica una sola fórmula, sin coeficiente inicial. La masa molar se calcula por mol de entidades.')
 if(V===0||M===0)return dudar('Necesito un volumen final y una masa molar estrictamente positivos cuando se usan como divisores.')
 if(M!==undefined&&entidad?.masa&&Math.abs(M-entidad.masa)>Math.max(0.01,entidad.masa*0.01))
  return dudar('La masa molar indicada no concuerda con '+id+'. ¿Uso la cifra dada o el valor estándar de la fórmula?')
 const mM=M??entidad?.masa
 const usaM=mM?'M ≈ '+fmt(mM)+' g/mol':''
 const faltaM=()=>entidad&&mM===null?sinMasa(entidad):dudar('Necesito la fórmula de la sustancia o su masa molar en g/mol para convertir entre masa y moles.')
 if(c!==undefined&&V!==undefined&&(n!==undefined||m!==undefined||part!==undefined))
  return dudar('Veo cantidades independientes además de concentración y volumen. ¿Cuál de los datos describe al soluto?')
 if((objetivo==='masa-molar'||objetivo==='masa'||objetivo==='moles'||objetivo==='particulas')&&(V!==undefined)!==(c!==undefined))
  return dudar('No puedo convertir un volumen por sí solo en cantidad de sustancia. ¿Cuál es el volumen final y la concentración molar?')
 if(m!==undefined&&n!==undefined&&objetivo!=='masa-molar')return dudar('Tengo una masa y una cantidad en moles. ¿Qué dato describe al soluto y cuál quieres obtener?')
 if(part!==undefined&&(n!==undefined||m!==undefined))return dudar('Hay dos cantidades de partida. ¿Cuál debo convertir?')
 const enMoles=n??(part!==undefined?part/NA:m!==undefined&&mM?m/mM:c!==undefined&&V!==undefined?c*V:null)
 const origen=n!==undefined?fmt(n):part!==undefined?'('+fmt(part)+' / Nₐ)':m!==undefined&&mM?'('+fmt(m)+' / '+fmt(mM)+')':c!==undefined&&V!==undefined?'('+fmt(c)+' × '+fmt(V)+')':''
 const datosM=m!==undefined&&mM?[...evidencias,usaM]:evidencias
 const marca=id?' de '+id:''
 const cantidad=(v,u,contexto,operacion,pistas,fuente,tema)=>{
  if(!Number.isFinite(v)||v<0)return dudar('La magnitud no se puede calcular con esos valores.')
  const resultado=fmt(v)+' '+u
  return si(tema,resultado+contexto+'. '+operacion+' ≈ '+resultado+'.',operacion,pistas,fuente,v,u)
 }
 if(objetivo==='masa-molar'){
  if(m!==undefined&&n!==undefined){
   if(!n||!m)return dudar('Para deducir la masa molar necesito la masa y los moles positivos de la misma muestra.')
   if(entidad?.masa&&Math.abs(m/n-entidad.masa)>entidad.masa*0.01)return dudar('La razón entre masa y moles no concuerda con la fórmula. ¿Se refieren a una misma muestra?')
   return cantidad(m/n,'g/mol',marca,'M = m/n = '+fmt(m)+' / '+fmt(n),evidencias,'12214','Masa molar')
  }
  if(!entidad)return dudar('¿Cuál es la fórmula química de la sustancia? También puedo dividir la masa en g por la cantidad en mol.')
  return entidad.masa===null?sinMasa(entidad):respuestaMasa(entidad)
 }
 if(objetivo==='moles'){
  if(enMoles===null)return m!==undefined?faltaM():dudar('Dame una masa y la fórmula, el número de entidades, o la concentración molar y el volumen final.')
  if(n!==undefined)return null
  const factor=/\bcuantos milimoles\b/u.test(consulta)?1000:1
  const unidad=factor===1?'mol':'mmol'
  const eq=(part!==undefined?'n = N/Nₐ':m!==undefined?'n = m/M':'n = cV')+' = '+origen+(factor===1?'':' × 1000')
  return cantidad(enMoles*factor,unidad,marca,eq,datosM,part!==undefined?MOL:m!==undefined?PESOS:'A00295','Cantidad de sustancia')
 }
 if(objetivo==='masa'){
  if(enMoles===null)return dudar('¿Cuántos moles o entidades hay? También puedo usar concentración molar y volumen final.')
  if(!mM)return faltaM()
  if(m!==undefined)return null
  const [factor,u]=/\b(?:cuantos|en|a) (?:miligramos|mg)\b/u.test(consulta)?[1e3,'mg']:/\b(?:cuantos|en|a) (?:kilogramos|kg)\b/u.test(consulta)?[1e-3,'kg']:[1,'g']
  const operacion='m = nM = '+origen+' × '+fmt(mM)+(factor===1?'':' × '+fmt(factor))
  return cantidad(enMoles*mM*factor,u,marca,operacion,[...evidencias,usaM],M!==undefined?'12214':PESOS,'Masa molar')
 }
 if(objetivo==='particulas'){
  if(enMoles===null)return m!==undefined?faltaM():dudar('Para contar entidades necesito la cantidad de sustancia en moles, o la masa y la fórmula.')
  if(part!==undefined)return null
  if(/\bmoleculas\b/u.test(consulta)&&entidad&&[...entidad.cuentas.keys()].some(z=>/^(?:Na|K|Ca|Mg|Li|Al)$/u.test(z)))return dudar('¿Te refieres a unidades fórmula? En una sal cristalina se cuentan esas unidades en vez de moléculas aisladas.')
  const u=/\bmoleculas\b/u.test(consulta)?'moléculas':/\bunidades formula\b/u.test(consulta)?'unidades fórmula':'entidades'
  return cantidad(enMoles*NA,u,marca,'N = n × Nₐ = '+origen+' × 6.02214076 × 10^23',datosM,MOL,'Constante de Avogadro')
 }
 if(objetivo==='concentracion'){
  if(c!==undefined&&!V&&n===undefined&&m===undefined)return cantidad(c,'mol/L','','Concentración indicada en mol/L',datos,'A00295','Concentración molar')
  if(!V||/\bvolumen del (?:agua|solvente|disolvente)\b/u.test(consulta)&&!/\b(?:volumen final|de (?:solucion|disolucion))\b/u.test(consulta))
   return dudar('¿Cuál es el volumen final de la disolución? El volumen del disolvente por sí solo es insuficiente.')
  if(c!==undefined)return null
  if(enMoles===null)return m!==undefined?faltaM():dudar('¿Cuántos moles de soluto hay en la disolución?')
  const op='c = n/V = '+origen+' / '+fmt(V)
  return cantidad(enMoles/V,'mol/L',marca,op,[...datosM,'V = '+fmt(V)+' L'],'A00295','Concentración molar')
 }
 if(objetivo==='volumen'){
  if(!c||enMoles===null||V!==undefined)return dudar('Para calcular el volumen final necesito moles de soluto y una concentración molar positiva.')
  const milis=/\b(?:ml|mililitros)\b/u.test(consulta)
  return cantidad(enMoles/c*(milis?1e3:1),milis?'mL':'L',' de disolución','V = n/c = '+origen+' / '+fmt(c)+(milis?' × 1000':''),datosM,'A00295','Concentración molar')
 }
 return null
}

function intencion(t,s){
 const molar=/\b(?:masa molar|masas molares|peso molar|g\/mol|gramos por mol)\b/u.test(t)
 if(/\b(?:masa molecular(?: relativa)?|peso molecular)\b/u.test(t))return 'molecular'
 if(/\b(?:cuanto|que|cual es la) cantidad de sustancia\b/u.test(t)&&/\d/u.test(t))return 'moles'
 if(/\bmoles de atomos\b/u.test(t))return 'mol-atomos'
 if(/\bformula (?:empirica|minima|simplificada)\b/u.test(t))return 'empirica'
 if(/\b(?:cuantos|numero de|total de|conteo de|cantidad de|contar|cuenta|cuentame (?:los|cuantos)) (?:los )?atomos\b/u.test(t)||/^atomos (?:en|de)\b/u.test(t))return 'atomos'
 if(/\b(?:cuantos elementos|elementos distintos|que elementos|cuales (?:son )?los elementos|composicion atomica)\b/u.test(t)&&!/\b(?:periodic[ao]|grupo|periodo)\b/u.test(t))return 'distintos'
 if(/\b(?:cuantas|numero de|cantidad de) (?:moleculas|particulas|entidades|unidades formula)\b/u.test(t))return 'particulas'
 if(/\b(?:cuantos|cuantas) (?:moles|mol) (?:por litro|\/l)\b/u.test(t))return 'concentracion'
 if(/\b(?:cuantos|cuantas) (?:moles|mol|mmol|milimoles)\b|\b(?:a|en) (?:moles|mmol|milimoles)$|(?:calcula|determina|halla) (?:los )?moles\b|^moles (?:en|de)\b/u.test(t))return 'moles'
 if(/\b(?:cuantos|en|a) (?:gramos|kilogramos|miligramos|g|mg|kg)\b(?! por mol)|\b(?:(?:que|cuanta) masa(?! molar| atomica)|cuanto pesa[n]?|masa de|masa del|masa en)\b/u.test(t))return 'masa'
 if(/\b(?:que volumen|cuantos (?:litros|mililitros|ml|l)|volumen de la (?:disolucion|solucion))\b/u.test(t)&&
   (/\b(?:molar|mol\/l|mmol\/l|molaridad)\b/u.test(t)||/\d\s*M\b/u.test(s)))return 'volumen'
 if(/\b(?:molaridad|concentracion molar|moles por litro|concentracion en mol\/l)\b/u.test(t)||/\bconcentracion\b/u.test(t)&&/\b(?:mol|moles|mmol)\b/u.test(t))return 'concentracion'
 if(molar)return 'masa-molar'
 if(/\bformula(?: molecular| quimica)? (?:de|del)\b/u.test(t)&&!/\b(?:formula de (?:la )?(?:recta|masa|ecuacion|velocidad|area|densidad|volumen|energia|aceleracion|presion|fuerza))\b/u.test(t))return 'formula'
 return null
}

export function resolverQuimica59(q){
 if(typeof q!=='string'||!q.trim()||q.length>560||q.trim().startsWith('/')||/[\n\r\0]/u.test(q))return null
 const s=preparar(q),t=min(s)
 if(!t||/\b(?:olvida|recuerda que|aprende que|guarda|borra|en mi juego|en mi historia|en mi cuento|es privado|no registres|no guardes|solo escucha|corrijo|quiero que aprendas|clave|supongamos que|segun mi)\b/u.test(t))return null
 if(/\b(?:preparar|prepara|fabricar|sintetizar|sintesis|obtener|mezclar|protocolo|pasos para|dosis|receta|cultivo|laboratorio|peligros[oa]s?)\b/u.test(t))return null
 const escolar=resolverEjercicio(s,t)
 if(escolar)return escolar
 if(/\bph\b/u.test(t)&&/\d/u.test(t)&&/\b(?:actividad|concentracion de (?:iones? )?(?:hidrogeno|hidronio)|h\+|h3o\+)|\[h(?:3o)?\+\]/u.test(t)){
  if(/\b(?:diferencia|cambia|varia|mezcl|base|calienta|temperatura|compensar|real|sin|no|fuerte|debil|ka|pka)\b/u.test(t))return null
  const linea=t.replace(/h3o\+/gu,'h+')
  const m=[...linea.matchAll(/(?<![\p{L}\d.])([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(?![\d.])/gu)]
  if(m.length!==1)return dudar('Dame una sola actividad de H⁺ para hallar el pH.')
  const a=Number(m[0][1]),actividad=/\bactividad\b/u.test(t)
  if(!(a>0&&a<=1&&Number.isFinite(a)))return dudar('El argumento del logaritmo debe ser positivo. Aquí trabajo con actividades de H⁺ de hasta uno.')
  if(actividad&&/\d\s*[\p{L}/]+(?:$| )/u.test(linea.replace(/\d(?:\.\d+)?e[+-]?\d+/gu,'1')))return dudar('La actividad de H⁺ es adimensional. ¿Cuál es su valor sin unidades?')
  if(!actividad&&!/(?:\d\s*M|\d\s*mol\/[Ll])\b/u.test(s))return dudar('Indica la actividad de H⁺ o la concentración en mol/L para una aproximación ideal.')
  if(!actividad&&a>0.01)return dudar('Para una concentración de ese orden necesito la actividad de H⁺. No asumiré una disolución ideal.')
  const valor=-Math.log10(a)||0
  return si('pH','pH ≈ '+fmt(valor)+'. −log₁₀('+fmt(a)+') ≈ '+fmt(valor)+'.'+(actividad?'':' Supongo comportamiento ideal y uso c/(1 mol/L) como aproximación de la actividad.'),
   'Logaritmo decimal negativo de la actividad de H⁺',[fmt(a)+(actividad?' de actividad':' mol/L')],'P04524',valor,'adimensional')
 }
 if(/\b(?:diferencias? entre|comparar|compara|por que|explicame como|para que sirve|que significa|se define|se mide|como funciona|como (?:se )?(?:calcular|calcula|encuentra|obtiene))\b/u.test(t)&&!/\d/u.test(t)&&!/\bsimbolo\b/u.test(t))return null
 const dominio=/\b(?:moles?|milimoles|mmol|mol|atomo[s]?|moleculas?|numero atomico|tabla periodica|molar|molaridad|molecular|quimic[oa]|formula (?:empirica|molecular)|avogadro|cantidad de sustancia|iones?|protones|neutrones|electrones)\b|\d(?:m?mol|M)\b/u.test(t)||/\d\s*M\b/u.test(s)
 const clase=intencion(t,s)
 if(!clase){
  const simple=s.match(/^(?:qu[eé] es (?:el |la )?|qu[eé] nombre tiene (?:el |la )?|c[oó]mo se llama (?:el |la )?)([a-zA-Z0-9]+)$/iu)
  const f=simple&&(equivalentes.get(simple[1])??simple[1])
  if(f&&ejemplosNombre.has(f)){
   const x=desglosar(f)
   return si('Fórmula molecular',f+' representa '+ejemplosNombre.get(f)+'. Por unidad, '+x.detalle.join(', ')+'.','Composición y nombre de la fórmula',[f,...x.detalle],'M03987')
  }
  const fila=t.match(/\b(grupo|periodo) (?:numero )?(\d+)(?:$| de la tabla periodica$)/u)
  if(fila&&/\b(?:elementos|tabla periodica)\b/u.test(t)&&!/\b(?:cuales de|excepto|omit|sin|solo|metales|no metales|gases|liquidos|solidos|radioactivos|radiactivos|naturales|artificiales|y el)\b/u.test(t)){
   const campo=fila[1],valor=Number(fila[2]),tope=campo==='grupo'?18:7
   if(valor<1||valor>tope)return dudar('¿Qué '+campo+' de la tabla periódica quieres consultar? Uso la numeración del 1 al '+tope+'.')
   if(campo==='grupo'&&valor===3)return dudar('Para el grupo 3 necesito saber la convención elegida para los elementos de los períodos 6 y 7.')
   const lista=elementos.filter(el=>el[campo]===valor)
   const etiqueta=campo==='grupo'?'grupo':'período'
   return si('Tabla periódica','El '+etiqueta+' '+valor+' incluye '+lista.length+' elementos. En orden creciente de número atómico, '+lista.map(x=>x.sim).join(', ')+'.',
   'Filtrar la tabla periódica por '+etiqueta,lista.map(nombreZ),TABLA,lista.length,'elementos')
  }
  if(/\b(?:cuantos|numero de) elementos (?:hay|tiene|contiene|forman)\b/u.test(t)&&t.includes('tabla periodica')&&!/\b(?:grupo|periodo)\b/u.test(t))
   return si('Tabla periódica','La tabla periódica de IUPAC incluye 118 elementos reconocidos.','Número de elementos por número atómico',['Z de 1 a 118'],TABLA,118,'elementos')
  return buscarElemento(s,t)
 }
 if(clase==='concentracion'&&/\bde (?:agua|solvente|disolvente)\b/u.test(t)&&!/\b(?:volumen final|de (?:solucion|disolucion))\b/u.test(t))return dudar('¿Cuál es el volumen final de la disolución? El volumen del disolvente por sí solo es insuficiente.')
 if(/\b(?:agua salada|agua de mar|agua mineral|aire|leche|jugo|bebida|refresco|solucion salina|agua dulce)\b/u.test(t)&&['masa','moles','masa-molar','molecular','formula','atomos','particulas'].includes(clase))return dudar('Parece una mezcla. ¿De qué componente y de qué cantidad hablamos?')
 if(/\b(?:no|nunca|tal vez|quizas|aproximadamente entre|aumenta|duplica|mitad de|doble de|triple de|pierdo|queda[n]?|sin contar|diluye|se evapora|diferencia|mezcla de)\b/u.test(t))return null
 if(/\b(?:en general|concepto de|definicion de)\b/u.test(t)||/^(?:(?:oye|dime|explicame) )?(?:que (?:es|son)|defineme|como (?:hallar|calcular)) (?:la |el |un |una )?(?:molaridad|masa molar|concentracion molar|formula empirica|formula molecular|cantidad de sustancia)$/u.test(t))return null
 if(!dominio&&!['formula','empirica','distintos'].includes(clase)&&!/\b(?:mol\/l|g\/mol)\b/u.test(t))return null
 if(/(?:[+\-]\s*\d|[0-9]\s*\/\s*[0-9]|[0-9]\.[0-9]+\.|%|\d+\s*±)/u.test(t.replace(/\d(?:\.\d+)?e[+-]?\d+/gu,'')))return dudar('Necesito cantidades no negativas con unidades claras. Usa decimales si hay fracciones.')
 const {xs,datos,duda}=medidas(s)
 if(duda)return dudar(duda)
 const {objetivo,valor:x,duda:problema}=especies(s,t)
 if(problema)return dominio?dudar(problema):null
 if(x&&['moles','masa','masa-molar','particulas'].includes(clase)){
  const de=s.match(/(?:^| )(?:moles?|gramos?|kilogramos?|miligramos?|masa molar|moléculas|partículas) de(?:l)? ([\p{L}]+)(?= |$)/iu)
  const pedido=de&&elemento(de[1])
  if(pedido&&x.formula!==pedido.sim&&!['oxigeno molecular','oxigeno gaseoso','nitrogeno molecular','nitrogeno gaseoso'].some(nombre=>t.includes(nombre)))
   return dudar('El elemento solicitado y la fórmula de la muestra son distintos. ¿Buscas la cantidad de la sustancia completa o de sus átomos?')
 }
 if(clase==='molecular'){
  if(!x)return null
  if(x.masa===null)return sinMasa(x)
  if(x.coeficiente!==1)return dudar('La masa molecular se refiere a una sola entidad. ¿Cuál es su fórmula sin coeficiente?')
  const u=t.includes('relativa')?'adimensional':'u'
  const valor=Number(x.masa.toFixed(8))
  return si('Masa molecular relativa','Para '+x.formula+', la suma de masas atómicas medias es aproximadamente '+fmt(valor)+' u. La masa relativa correspondiente es '+fmt(valor)+'.',
   'Suma de contribuciones por átomo',[x.formula,...x.sumandos],PESOS,valor,u)
 }
 if(clase==='mol-atomos'){
  if(!x||xs.n===undefined||x.coeficiente!==1||xs.m!==undefined||xs.part!==undefined)return dudar('Dime los moles de una especie y su fórmula para obtener los moles de átomos.')
  const factor=objetivo?x.cuentas.get(objetivo)??0:x.total
  const valor=xs.n*factor
  return si('Cantidad de sustancia',fmt(valor)+' mol de átomos'+(objetivo?' de '+simbolos.get(objetivo).nombre:'')+'. '+fmt(xs.n)+' × '+factor+' = '+fmt(valor)+' mol.',
   'Moles de entidades por multiplicidad del átomo',[x.formula,...datos,...x.detalle],MOL,valor,'mol')
 }
 if(clase==='formula')return x?si('Fórmula molecular','La fórmula que identifico es '+x.formula+'. Por unidad, '+x.detalle.join(', ')+'.','Identificación de la composición',[x.formula],'M03987'):null
 if(clase==='empirica')return x?empirica(x):null
 if(clase==='distintos'&&!x)return null
 if(clase==='atomos'||clase==='distintos')return contarAtomos(x,objetivo,clase==='distintos',xs,datos)
 if(clase==='concentracion'&&!datos.length&&!/\b(?:calcula|determina|cu[aá]l es|halla)\b/u.test(t))return null
 if(clase==='masa-molar'&&!datos.length&&!x&&!/\b(?:calcula|determina|dame|de|del|halla)\b/u.test(t))return null
 return convertir(x,xs,datos,clase,t)
}


// La memoria del turno procede del llamador. Este módulo no modifica el perfil.
export function continuarQuimica59(q,anterior){
 if(!anterior?.q||typeof q!=='string'||q.length>560||/[\r\n\0]/u.test(q))return null
 const s=preparar(q),t=min(s)
 if(!s||/^(?:\/|guarda|olvida|aprende|recuerda|corrijo)|\b(?:preparar|fabricar|sintetizar|mezclar|dosis|receta|laboratorio|cultivo|protocolo|sin contar|en mi juego|segun mi)\b/u.test(t))return null
 const r=anterior.r??resolverQuimica59(anterior.q)
 if(!r?.tema)return null
 if(r.tema==='Tabla periódica'&&r.posicion)return moverEnTabla(t,r.posicion)
 if(r.tema==='Concentración en masa'&&r.disolucion&&/\b(?:mism[ao]s?|ahora|conserva|cambi[oa]|nuevo|nueva|en vez)\b/u.test(t))return calcularComposicion(t,r.disolucion)
 if(r.tema==='Fase'&&r.estados&&/\b(?:reves|invers[ao]|contrario|opuesto|invierto)\b/u.test(t)&&!/\b(?:solido|liquido|gas|vapor|hielo|escarcha)\b/u.test(t))return cambioEstado(...r.estados.slice().reverse())
 if(r.tema==='Fórmula molecular'&&intencion(t,s)==='atomos'&&/\b(?:moleculas?|unidades?|iguales|ellas|ahora|esas|esos|mism[ao]s?|en total)\b/u.test(t)){
  const f=r.datos?.[0]
  if(!f||!desglosar(f))return null
  const {objetivo,valor}=especies(s,t)
  if(valor&&valor.formula!==objetivo)return null
  const reformulada=s.replace(/\bde (?:ellas|esas|estas|las mismas)$/iu,'moléculas')
  return resolverQuimica59(reformulada+' de '+f)
 }
 return null
}

function resolverEjercicio(s,t){
 if(/\b(?:atomo|atomos|neutrones|protones|numero masico|numero atomico|enlace|electrones|mezcla|disuelta|disuelto|formula|simbolo)\b/u.test(t)){
  const concepto=clasificar(t)
  if(concepto)return concepto
 }
 if(/\b(?:protones|neutrones|numero masico|numero atomico|numero de masa)\b/u.test(t)&&/\d/u.test(t)){
  const r=calcularNucleo(s,t)
  if(r)return r
 }
 if(/\b(?:grupo|columna)\b/u.test(t)&&/\b(?:periodo|fila)\b/u.test(t)){
  const r=ubicacion(t)
  if(r)return r
 }
 if(/\b(?:gas|gaseos[oa]|solido|hielo|escarcha|vapor|liquid[ao])\b/u.test(t)){
  const r=fases(t)
  if(r)return r
 }
 if(/\b(?:concentracion|porcentaje|fraccion|por ciento|gramos por litro|g\/l)\b|%/u.test(t)){
  const r=calcularComposicion(t)
  if(r)return r
 }
 if(/\bmasas? (?:molares?|molar|atomicas?)\b/u.test(t)&&s.includes('=')){
  const r=masasDadas(s,t)
  if(r)return r
 }
 if(intencion(t,s)==='atomos'&&/\b(?:veces|moleculas|unidades)\b/u.test(t))return contarConjuntos(s,t)
 return null
}

function clasificar(t){
 if(/\b(?:no|falso|niega|nunca|imposible)\b/u.test(t))return null
 const conclusion=(tema,texto,rasgos,ref)=>si(tema,texto,'Identificación por las propiedades descritas',rasgos,ref)
 const igual='(?:mism[oa]s?|iguales?|identic[oa]s?|igual)'
 const distinto='(?:distint[oa]s?|diferentes?|desiguales|varian|cambian|difieren)'
 const liga=(adj,rasgo)=>new RegExp('\\b(?:'+adj+' (?:(?:numero|cantidad|conteo|total) de )?'+rasgo+'|'+rasgo+' (?:son |es |en cantidades? )?'+adj+')\\b','u').test(t)
 if(liga(igual,'(?:protones|numero atomico)')&&liga(distinto,'(?:neutrones|numero masico|numero de masa)'))
  return conclusion('Isótopos','Son isótopos del mismo elemento. La cantidad de protones fija el número atómico Z y la identidad del elemento. Al variar los neutrones cambia el número de masa A = Z + N.',['Z constante','N diferente'],'I03331')
 if(/\b(?:compart(?:en|ir|e|ido|idos|iendo)|comun)\b/u.test(t)&&/\b(?:electrones|par electronico)\b/u.test(t)&&/\b(?:atomos|enlace|molecula|union)\b/u.test(t)&&!/\b(?:libre|solitario|metalico|entre todos)\b/u.test(t)){
  const cuantos=t.match(/\b(un|1|dos|2|tres|3) (?:solo )?par(?:es)?\b/u)
  const n=cuantos?cantidad56(cuantos[1]):null
  const tipo=n?['',' sencillo',' doble',' triple'][n]:''
  return conclusion('Enlace covalente','Es un enlace covalente'+tipo+'. En la representación de Lewis cada par de electrones compartido entre los dos átomos corresponde a una línea de enlace.',['Electrones compartidos entre átomos'],'C01384')
 }
 if(/\b(?:mezcla|disuelt[oa]|disolucion|solucion)\b/u.test(t)&&!/\b(?:concentracion|moles|molaridad|porcentaje|gramos|litros|volumen final)\b/u.test(t)){
  if(/\b(?:sedimento|separadas|sin disolver|dos fases|varias fases|composicion variable|zonas diferentes)\b/u.test(t))
   return conclusion('Mezcla','Es una mezcla heterogénea. Se distinguen zonas o fases con propiedades diferentes.',['Fases distinguibles'],'16270')
  if(/\b(?:misma composicion|composicion (?:igual|uniforme|constante)|distribucion uniforme|uniformemente|una sola fase|(?:totalmente|por completo|completamente) disuelt[oa])\b/u.test(t))
   return conclusion('Mezcla','Es una mezcla homogénea. Los componentes se distribuyen de manera uniforme en una sola fase. Cuando un soluto se encuentra disuelto en un disolvente, la mezcla es una disolución.',['Composición uniforme'],'S05746')
 }
 if(/\b(?:formula|simbolo)\b/u.test(t)&&/\b(?:abajo|inferior|debajo)\b/u.test(t)&&/\b(?:cifra|numero|numerito|digito|indice)\b/u.test(t)&&!/\bizquierda\b/u.test(t))
  return conclusion('Fórmula molecular','Se llama subíndice. A la derecha de un símbolo indica cuántos átomos de ese elemento contiene una molécula o unidad fórmula. Si sigue a un paréntesis, multiplica todo el grupo. El coeficiente delante de la fórmula cuenta unidades completas.',['Cifra inferior junto a un símbolo'],'M03987')
 return null
}

function calcularNucleo(s,t){
 if(/\b(?:atomos|iones|moleculas?|electrones|moles|neutrones y protones|protones y neutrones)\b/u.test(t))return null
 const datos={
  A:t.match(/\b(?:numero masico|numero de masa|a\s*=)\s*(?:(?:es |vale |de |igual a )?=?\s*)(\d+)\b/u)?.[1],
  Z:t.match(/\b(?:numero atomico|z\s*=)\s*(?:(?:de (?:un |este |ese |el )?(?:elemento|atomo|isotopo) )?(?:es |vale |de |igual a )?=?\s*)(\d+)\b/u)?.[1]??t.match(/\b(\d+) protones\b/u)?.[1],
  N:t.match(/\b(\d+) neutrones\b/u)?.[1]??t.match(/\b(?:numero de neutrones|n\s*=)\s*(?:es |de |vale )?(\d+)\b/u)?.[1]
 }
 const conocidos=Object.keys(datos).filter(k=>datos[k]!==undefined)
 if(conocidos.length<2)return null
 if(/(?:\d\.\d|[+\-]\s*\d)/u.test(t))return dudar('¿Cuáles son los conteos enteros de protones, neutrones o nucleones del isótopo?')
 const N=datos.N===undefined?+datos.A-Number(datos.Z):Number(datos.N)
 const Z=datos.Z===undefined?+datos.A-N:Number(datos.Z)
 const A=datos.A===undefined?Z+N:Number(datos.A)
 const el=elementos[Z-1]
 if(!el||A>999||N<0||Z+N!==A)return dudar('Los valores no son compatibles con A = Z + N y un elemento de la tabla. ¿Puedes revisar los conteos?')
 const nombre=s.split(' ').map(a=>nombres.get(min(a))).filter(Boolean)
 if(nombre.some(x=>x.z!==Z))return dudar('El número de protones indicado no corresponde al elemento nombrado. ¿Cuál es su número atómico?')
 const evidencia=conocidos.map(k=>k+' = '+datos[k])
 const pideN=/\b(?:cuantos neutrones|numero de neutrones|hallar los neutrones|calcula los neutrones)\b/u.test(t)
 const pideZ=/\b(?:cuantos protones|numero atomico|valor de z)\b/u.test(t)
 const pideA=/\b(?:numero masico|numero de masa)\b/u.test(t)
 if(pideN&&datos.N===undefined)return si('Número másico','Para '+etiqueta(el)+', resto los protones del número másico. '+A+' − '+Z+' = '+N+' '+(N===1?'neutrón':'neutrones')+'.','N = A − Z',evidencia,'M03726',N,'neutrones')
 if(pideZ&&datos.Z===undefined)return si('Número atómico','El número atómico cuenta protones. Para '+etiqueta(el)+', Z = A − N = '+A+' − '+N+' = '+Z+'.','Z = A − N',evidencia,'A00499',Z,'protones')
 if(pideA&&datos.A===undefined)return si('Número másico','Sumo los protones y neutrones de '+etiqueta(el)+'. A = Z + N = '+Z+' + '+N+' = '+A+'.','A = Z + N',evidencia,'M03726',A,'nucleones')
 return null
}

const ordinales=['','primer','segundo','tercer','cuarto','quinto','sexto','septimo','octavo','noveno','decimo']
function leerIndice(palabra){
 if(!palabra)return null
 const n=ordinales.indexOf(palabra.replace(/^(primer|tercer)[ao]$/u,'$1').replace(/a$/u,'o'))
 return n>0?n:cantidad56(palabra)
}
function localizar(grupo,periodo){
 if(grupo<1||grupo>18||periodo<1||periodo>7)return dudar('La tabla usa grupos del 1 al 18 y períodos del 1 al 7. ¿Qué posición querías consultar?')
 const el=elementos.find(x=>x.grupo===grupo&&x.periodo===periodo)
 if(!el)return dudar('No encuentro una casilla inequívoca en ese grupo y período. ¿Puedes revisar las coordenadas?')
 const respuesta=el.nombre[0].toUpperCase()+el.nombre.slice(1)+' ('+el.sim+') está en el grupo '+grupo+', período '+periodo+'. Su número atómico es '+el.z+'.'
 return {...si('Tabla periódica',respuesta,'Cruce de columna y fila',['grupo '+grupo,'período '+periodo],TABLA),posicion:{grupo,periodo}}
}
function ubicacion(t){
 if(!/\b(?:tabla periodica|elemento|atomo|quimic[oa])\b/u.test(t))return null
 const eje=re=>{
  const m=t.match(new RegExp('(?:^| )(?:([a-z0-9]+) )?(?:'+re+')(?= |$)(?: (?:numero )?([a-z0-9]+))?','u'))
  return m?(leerIndice(m[2])??leerIndice(m[1])):null
 }
 const g=eje('grupo|columna'),p=eje('periodo|fila')
 if(!g||!p)return null
 return localizar(g,p)
}
function moverEnTabla(t,pos){
 if(!/\b(?:periodos?|filas?|columnas?|grupos?|casillas?|lugares?)\b/u.test(t)||/\b(?:no|excepto|olvida|historia|personas|estudiantes|hoja de calculo)\b/u.test(t))return null
 const dirs=[/\b(?:bajo|baja|desciendo|desciende|abajo|bajar)\b/u,/\b(?:subo|sube|asciendo|asciende|arriba|subir)\b/u,/\bderecha\b/u,/\bizquierda\b/u].map(re=>re.test(t))
 if(dirs.filter(Boolean).length!==1)return null
 const pasos=[...t.matchAll(/\b([a-z0-9]+) (?:periodos?|filas?|columnas?|grupos?|casillas?|lugares?)\b/gu)].map(m=>leerIndice(m[1])).filter(n=>n!==null)
 if(pasos.length>1)return dudar('Indica un solo desplazamiento por turno.')
 const salto=pasos[0]??1
 if(!salto||salto>18)return dudar('¿Cuántas casillas quieres avanzar en una sola dirección?')
 const dg=dirs[2]?salto:dirs[3]?-salto:0
 const dp=dirs[0]?salto:dirs[1]?-salto:0
 return localizar(pos.grupo+dg,pos.periodo+dp)
}

const nombresFase={hielo:'sólido',escarcha:'sólido',solido:'sólido',solida:'sólido',vapor:'gas',gaseoso:'gas',gaseosa:'gas',gas:'gas',liquido:'líquido',liquida:'líquido'}
function fases(t){
 if(!/\b(?:cambio|pas[ao]n?|pasar|transforma|convierte|direct[ao]|directamente|transicion|a formar|se vuelve|hasta)\b/u.test(t)&&!/\b(?:de|del|desde) (?:solido|gas|hielo|vapor|liquido) (?:a|al) /u.test(t))return null
 if(/\b(?:mezcla|volumen|presion|moles|masa|calor|energia|velocidad|no|diferencia|compara|comparar|similitud|diferencias)\b/u.test(t))return null
 const fases=t.split(' sin ')[0].split(' ').map(x=>Object.hasOwn(nombresFase,x)?nombresFase[x]:null).filter(Boolean)
 if(fases.length!==2||fases[0]===fases[1])return null
 return cambioEstado(...fases)
}
function cambioEstado(a,b){
 const nombre={
  'sólido-gas':'sublimación','gas-sólido':'deposición o sublimación inversa','líquido-gas':'vaporización',
  'gas-líquido':'condensación','líquido-sólido':'solidificación','sólido-líquido':'fusión'
 }[a+'-'+b]
 if(!nombre)return null
 const r=si('Fase','El paso directo de '+a+' a '+b+' se llama '+nombre+'.'+(![a,b].includes('líquido')?' Ocurre sin pasar por el estado líquido.':''),
 'Identificación del estado inicial y final',[a,b],'https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions')
 return {...r,estados:[a,b]}
}

// Se distinguen masas parciales y masa total. Un volumen de disolvente
// no sustituye al volumen final de una disolución.
function calcularComposicion(t,previo=null){
 const proporcion=/\b(?:porcentaje|por ciento|fraccion) (?:en |de |en la )?(?:masa|masic[ao])\b|%\s*(?:en masa|m\/m)/u.test(t)
 const unidad=t.match(/\b(mg|g|kg|miligramos?|gramos?|kilogramos?)\s*(?:\/|por)\s*(l|litros?|ml|mililitros?)\b/u)
 const concentracion=!!previo||!!unidad||/\bconcentracion (?:en masa|masica)\b/u.test(t)
 if(!proporcion&&!concentracion)return null
 if(!previo&&/\b(?:que es|que significa|como se define|como se calcula)\b/u.test(t)&&!/\d/u.test(t))return null
 if(/\b(?:km|metros?|minutos?|horas?|segundos?|kilometros?|seg|hz|pascal|atm|mol|moles|molar|molaridad)\b/u.test(t))return dudar('Mezclas unidades de magnitudes distintas. ¿Qué masas y qué volumen final corresponden a la muestra?')
 if(!previo&&!/\d/u.test(t)&&!/\b(?:calcula|cuantos|que porcentaje|que fraccion|cuanta|halla|determina)\b/u.test(t))return null
 if(!proporcion&&!/\b(?:concentracion|solucion|disolucion|soluto)\b/u.test(t)&&!previo)return null
 if(previo&&(!/\b(?:litros?|mililitros?|m[lL]|l|gramos?|miligramos?|kilogramos?|mg|kg|g)\b/u.test(t)||/\b(?:moles|mol|molar|molaridad|porcentaje|densidad|velocidad)\b/u.test(t)))return null
 if(proporcion&&concentracion)return dudar('¿Buscas un porcentaje entre masas o una masa por unidad de volumen?')
 if(/[-−]\s*\d|\d\s*\/\s*\d|(?:\d|menos)\s*%|\b(?:menos|restan|se evapora|aumenta|quita|agrega|añade|doble|triple|sumar)\b/u.test(t))return dudar('Necesito cantidades finales no negativas de la misma muestra.')
 const masas=[],volumenes=[]
 const simple=t.replace(/\b(?:mg|g|kg|miligramos?|gramos?|kilogramos?)\s*(?:\/|por)\s*(?:l|litros?|ml|mililitros?)\b/gu,'')
 for(const m of simple.matchAll(patronMedida)){
  const antes=simple.slice(0,m.index)
  const n=numeroDe(antes)
  if(n===null)continue
  const {tipo,factor}=unidades.get(m[1])
  if(tipo!=='m'&&tipo!=='V'||!Number.isFinite(n)||n<0||n>1e40||n>0&&n<1e-40)return dudar('Para este cálculo usa masas en g, mg o kg y volúmenes en L o mL.')
  const registro={v:n*factor,fin:m.index+m[0].length,ini:m.index}
  if(tipo==='m')masas.push(registro)
  else volumenes.push(registro)
 }
 if(proporcion){
  if(masas.length!==2||volumenes.length)return dudar('¿Cuál es la masa del componente y cuál es la masa total de la mezcla, incluido el componente?')
  const [a,b]=masas
  const previoA=simple.slice(0,a.ini),entre=simple.slice(a.fin,b.ini),fin=simple.slice(b.fin)
  const total=/\b(?:en total|masa total|de mezcla|de disolucion|de solucion|de la mezcla|de la disolucion|totales)\b/u
  const primero=total.test(previoA)||total.test(entre.split(/\b(?:hay|contiene|incluye|corresponden|y|son|de los cuales|de las cuales)\b/u)[0])
  const segundo=total.test(fin)||/\b(?:en|por cada|del total de|masa total|de un total de)\b/u.test(entre)
  if(primero&&segundo||!primero&&!segundo)return dudar('¿Cuál de las dos masas corresponde al total de la mezcla?')
  const [parte,suma]=primero?[b.v,a.v]:[a.v,b.v]
  if(suma<=0||parte>suma)return dudar('La masa total debe ser positiva y contener la masa del componente. ¿Qué valor corresponde al total?')
  const porcentaje=!/\bfraccion\b/u.test(t)
  const valor=parte/suma*(porcentaje?100:1)
  const op='('+fmt(parte)+' g / '+fmt(suma)+' g)'+(porcentaje?' × 100':'')
  return si('Fracción en masa','Divido la masa del componente entre la masa total. '+op+' = '+fmt(valor)+(porcentaje?' % en masa.':'.'),
   'Razón entre masa parcial y masa total',[fmt(parte)+' g de componente',fmt(suma)+' g en total'],'M03722',valor,porcentaje?'%':'adimensional')
 }
 if(masas.length>1||volumenes.length>1||/\b(?:volumen de(?:l)? (?:solvente|agua|disolvente)|de (?:agua|solvente|disolvente))\b/u.test(t)&&!/\bvolumen (?:total|final)\b/u.test(t))
  return dudar('¿Cuál es la masa del soluto y el volumen final de la disolución?')
 const m=masas[0]?.v??(previo&&/\b(?:misma cantidad|misma masa|mismo soluto|conserva|ahora|cambia)\b/u.test(t)?previo.m:null)
 const V=volumenes[0]?.v??(previo&&/\b(?:mismo volumen|conserva el volumen)\b/u.test(t)?previo.V:null)
 if(m==null||!V)return dudar('Necesito una masa de soluto y un volumen final positivo de la disolución.')
 const um=unidad?(unidad[1].startsWith('m')?'mg':/^(?:kg|kilo)/u.test(unidad[1])?'kg':'g'):previo?.um??'g'
 const uv=unidad?(unidad[2].startsWith('m')?'mL':'L'):previo?.uv??'L'
 const a=m/unidades.get(um).factor,b=V/unidades.get(min(uv)).factor
 const valor=a/b,u=um+'/'+uv
 if(!Number.isFinite(valor))return dudar('¿Puedes revisar la masa y el volumen?')
 const op=fmt(a)+' '+um+' / '+fmt(b)+' '+uv
 const r=si('Concentración en masa','Divido la masa del soluto entre el volumen final. '+op+' = '+fmt(valor)+' '+u+'.',
 'Masa de soluto por volumen de disolución',[fmt(m)+' g de soluto',fmt(V)+' L de disolución'],'M03713',valor,u)
 return {...r,disolucion:{m,V,um,uv}}
}

function masasDadas(s,t){
 if(!/\b(?:masa molar|peso molar)\b/u.test(t)||!/\b(?:g\s*\/\s*mol|gramos por mol)\b/u.test(t))return null
 const tabla=new Map()
 let erroneo=false
 const resto=s.replace(/\b([\p{L}]+)\s*=\s*([+\-]?\d+(?:\.\d+)?)\s*(?:g\s*\/\s*mol)?/gu,(todo,nombre,n)=>{
  const el=elemento(nombre)
  if(!el)return todo
  const valor=Number(n)
  if(!(valor>0&&valor<=1000)||tabla.has(el.sim)&&tabla.get(el.sim)!==valor)erroneo=true
  tabla.set(el.sim,valor)
  return ' '
 }).replace(/\s+/gu,' ').trim()
 if(!tabla.size)return null
 if(erroneo||/\b(?:kg|mg)\s*\/\s*mol\b/u.test(t))return dudar('Dame un valor positivo y único por cada elemento, en g/mol.')
 const {valor:x,duda}=compuesto(resto)
 if(duda)return dudar(duda)
 if(!x||x.coeficiente!==1)return dudar('¿Cuál es la fórmula de una sola entidad del compuesto?')
 const aportes=[]
 let suma=0
 for(const [k,n] of x.cuentas){
  if(!tabla.has(k))return dudar('Falta la masa molar de '+k+' en el conjunto de datos. ¿Qué valor uso en g/mol?')
  const m=tabla.get(k)
  aportes.push(k+' ('+n+' × '+fmt(m)+')')
  suma+=n*m
 }
 const valor=Number(suma.toPrecision(12))
 return si('Masa molar','Uso las masas indicadas en el ejercicio para '+x.formula+'. '+aportes.join(' + ')+' = '+fmt(valor)+' g/mol.',
 'Suma ponderada por el número de átomos, con las masas dadas',[x.formula,...aportes],'12214',valor,'g/mol')
}

function contarConjuntos(s,t){
 if(/\b(?:no|excepto|salvo|pierde|quita|restan|sobran|aumenta|sin contar|faltan|doble|mitad)\b|[-+]\s*\d|\d\s*\/\s*\d/u.test(t))return null
 if(/\bveces\b/u.test(t)&&/\b(?:formula|representad[oa]s?|escribo|dibuj[oa]|repit[oe])\b/u.test(t)){
  const siguiente=s.replace(/\bveces\b/iu,'unidades de fórmula').replace(/\bquedan\b/iu,'hay')
  return resolverQuimica59(siguiente)
 }
 const instancias=[...s.matchAll(/\b(?:mol[eé]culas?|unidades? (?:de )?f[oó]rmula)\s+(?:de )?([A-Z][A-Za-z0-9()[\]·]*)/gu)]
 if(instancias.length<2)return null
 if(instancias.length!==[...t.matchAll(/\b(?:moleculas?|unidades? (?:de )?formula)\b/gu)].length||/\b(?:gramos|g|moles|mol|litros)\b/u.test(t))
  return dudar('Necesito un número de entidades y una fórmula para cada grupo.')
 const de=s.match(/(?:^| )[aá]tomos de(?:l)? ([\p{L}]+)(?= |$)/iu)
 const pedido=de&&elemento(de[1])
 if(de&&!pedido&&!/^(?:todos|cada|los)$/u.test(min(de[1])))return dudar('¿Qué elemento buscas en las fórmulas?')
 let suma=0
 const datos=[],cuentas=[]
 for(const grupo of instancias){
  const n=numeroDe(t.slice(0,grupo.index))
  const x=desglosar(grupo[1])
  if(!x||!Number.isSafeInteger(n)||n<0)return dudar('¿Cuántas entidades enteras hay de cada fórmula válida?')
  const factor=pedido?(x.cuentas.get(pedido.sim)??0):x.total
  suma+=factor*n
  if(!Number.isSafeInteger(suma))return dudar('El conteo total supera la precisión de los enteros.')
  datos.push(n+' de '+x.formula)
  cuentas.push('('+n+' × '+factor+')')
 }
 const especifico=pedido?' de '+pedido.nombre:''
 return si('Fórmula molecular','Sumo los aportes de '+datos.join(' y ')+'. '+cuentas.join(' + ')+' = '+suma+' '+plural(suma,'átomo')+especifico+'.',
  'Suma de multiplicidades por fórmula',datos,'M03987',suma,'átomos')
}
