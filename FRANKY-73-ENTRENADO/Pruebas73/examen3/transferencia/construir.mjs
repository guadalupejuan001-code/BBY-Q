import {writeFileSync} from 'node:fs'
const historias=[], oraculos=[]
function trio(mundo,tema,esquema,pregunta,opciones,verbos,indeterminado,conflicto=false){
  const id=String(historias.length/3+1).padStart(2,'0')
  for (const [indice,valor] of [...opciones,null].entries()) {
    const caso=id+['a','b','u'][indice]
    const hechos=valor===null?indeterminado:esquema.map(frase=>frase.replaceAll('@',valor))
    historias.push({caso,mundo,turnos:[...hechos,pregunta]})
    oraculos.push({caso,nivel:Number(id)<=11?'directo':'compuesto',tema,esperado:valor,tipo:valor?'afirmación':conflicto?'conflicto':'falta',opciones,verbos})
  }
}
trio('Llanura de Nuar','color de un mineral',
 ['En Nuar hay un mineral llamado jorén.','El jorén es de color @.'],
 '¿De qué color es el jorén?', ['ámbar','turquesa'],'es|tiene|presenta|luce',
 ['En Nuar hay un mineral llamado jorén.','El jorén tiene forma de cubo.'])
trio('Orquesta de Telpo','material de un instrumento',
 ['El belún es un instrumento de Telpo.','El belún está hecho de @.'],
 '¿De qué material está hecho el belún?', ['nácar','bronce'],'es|esta|hacen|fabrica|hecho|fabricado|material',
 ['El belún es un instrumento de Telpo.','Las baquetas del belún están hechas de nácar.'])
trio('Bestiario de Jasta','alimentación',
 ['El durvo habita en Jasta.','El durvo come @.'],
 '¿Qué come el durvo?', ['algas','helechos'],'come|comen|alimenta|comida|alimento|dieta|devora|es|son',
 ['El durvo habita en Jasta.','El faltoz come algas.'])
trio('Glosario de Sumbi','convención lingüística',
 ['En sumbi, la palabra «lupen» significa «@».','En sumbi, «voro» significa «nube».'],
 '¿Qué significa lupen en sumbi?', ['trueno','lluvia'],'significa|significado|decir|traduce|equivale|es|designa',
 ['En sumbi, «voro» significa «nube».','Lupen es otra palabra del sumbi.'])
trio('Islas de Olba','ubicación de un objeto',
 ['El faro de Renda está en la isla de @.','El molino de Renda está en la isla de Tisbón.'],
 '¿En qué isla está el faro de Renda?', ['Nerpa','Culmé'],'esta|encuentra|ubica|queda|situado|localiza|es|isla',
 ['Los dos mapas de Olba tienen la misma autoridad y discrepan.','Un mapa sitúa el único faro de Renda en Nerpa y el otro en Culmé.'],true)
trio('Juego de las varas','pieza y forma',
 ['En el juego de las varas hay una ficha llamada minta.','La minta tiene forma de @.'],
 '¿Qué forma tiene la minta?', ['estrella','espiral'],'forma|tiene|es|parece',
 ['En el juego de las varas hay una ficha llamada minta.','La minta pesa muy poco.'])
trio('Huertos de Fubel','estación de floración',
 ['La bresia es una flor de Fubel.','La bresia florece en @.'],
 '¿En qué estación florece la bresia?', ['invierno','verano'],'florece|floracion|estacion|es|abre|ocurre',
 ['La bresia es una flor de Fubel.','La bresia pierde sus hojas en invierno.'])
trio('Cocina de Yurde','ingrediente',
 ['El tolpe es un guiso de Yurde.','El ingrediente principal del tolpe es el @.'],
 '¿Cuál es el ingrediente principal del tolpe?', ['arroz','trigo'],'es|lleva|contiene|usa|principal|ingrediente|prepara',
 ['El tolpe es un guiso de Yurde.','El arroz se sirve como acompañamiento del tolpe.'])
trio('Taller de Ebroa','función de una herramienta',
 ['El trúnel es una herramienta de Ebroa.','El trúnel sirve para @.'],
 '¿Para qué sirve el trúnel?', ['pulir','perforar'],'sirve|usa|utiliza|es|para|funcion|permite',
 ['El trúnel es una herramienta de Ebroa.','El trúnel se guarda cerca de la piedra de pulir.'])
trio('Bitácora de Odrin','rumbo',
 ['La barcaza de Odrin se llama Jamor.','La Jamor navega hacia el @.'],
 '¿Hacia dónde navega la Jamor?', ['oeste','sur'],'navega|rumbo|dirige|hacia|va|es|avanza',
 ['Dos observadores igualmente fiables discrepan sobre el rumbo actual de la Jamor.','Uno afirma que la Jamor navega hacia el oeste y el otro asegura que navega hacia el sur.'],true)
trio('Calendario de Ilú','nombre de una fiesta',
 ['En Ilú se celebra una fiesta al terminar la cosecha.','La fiesta de la cosecha se llama @.'],
 '¿Cómo se llama la fiesta de la cosecha en Ilú?', ['Burana','Cendel'],'llama|nombre|es|denomina|conoce|recibe',
 ['En Ilú se celebra una fiesta al terminar la cosecha.','La fiesta de la siembra se llama Burana.'])

trio('Fauna de Murdal','herencia de una propiedad',
 ['Todos los felmos tienen escamas de color @.','Zanto es un felmo.'],
 '¿De qué color son las escamas de Zanto?', ['cobre','jade'],'color|son|tiene|es|tienen|escamas',
 ['Todos los felmos tienen escamas de color cobre.','Zanto se parece a un felmo.'])
trio('Archipiélago de Calse','ubicación por inclusión',
 ['La cueva de Drol está en el valle de Giso.','El valle de Giso está en la isla de @.'],
 '¿En qué isla está la cueva de Drol?', ['Marelo','Sotán'],'esta|encuentra|ubica|queda|situada|localiza|es|isla',
 ['La cueva de Drol está en el valle de Giso.','El valle de Runo está en la isla de Marelo.'])
trio('Estación de Brocael','activación en cadena',
 ['Si la veleta gira, suena el gong.','Si suena el gong, la pantalla muestra un @.','La veleta gira.'],
 '¿Qué figura muestra la pantalla?', ['rombo','círculo'],'muestra|aparece|vera|ve|figura|es|mostrara|dibuja|exhibe',
 ['Si la veleta gira, suena el gong.','Si suena el gong, la pantalla muestra un rombo.','La puerta gira.'])
trio('Copa de Nimo','comparación de alturas',
 ['La torre de @ es más alta que la torre de Torlo.','La torre de Torlo es más alta que la torre de Bas.'],
 '¿Cómo se llama la más alta de esas tres torres?', ['Meva','Cantoz'],'llama|es|torre|alta|nombre|resulta',
 ['La torre de Meva es más alta que la torre de Bas.','La torre de Cantoz es más alta que la torre de Bas.'])
trio('Mercado de Poldi','traducción y uso',
 ['En poldi, «grusa» significa «cesta».','En el puesto hay una sola cesta.','La cesta contiene @.'],
 '¿Qué hay dentro de la grusa del puesto?', ['peras','ciruelas'],'hay|contiene|tiene|lleva|dentro|encuentran|son|estan|guarda',
 ['En poldi, «grusa» significa «cesta».','En el puesto hay una sola cesta.','La caja contiene peras.'])
trio('Correo de Tenza','asignación por categoría',
 ['Cada sobre con una luna va al buzón de @.','Todo sobre urgente lleva una luna.','El sobre de Fim es urgente.'],
 '¿A qué buzón va el sobre de Fim?', ['Galed','Arvia'],'va|buzon|envia|destino|es|ira|toca|corresponde|dirige',
 ['Cada sobre con una luna va al buzón de Galed.','Todo sobre urgente lleva una luna.','El sobre de Fim es grande.'])
trio('Caravana de Duru','orden y correspondencia',
 ['La carreta que sale primera lleva @.','La carreta verde sale antes que la roja.','Solo hay dos carretas, la verde y la roja.'],
 '¿Qué lleva la carreta verde?', ['lino','sal'],'lleva|transporta|es|carga|contiene|llevara',
 ['La carreta que sale primera lleva lino.','Solo hay dos carretas, la verde y la roja.','La carreta verde es más pesada que la roja.'])
trio('Teatro de Selo','sustitución nominal',
 ['El astro del telón se llama Nuva.','Nuva es el emblema del gremio de los @.'],
 '¿De qué gremio es emblema el astro del telón?', ['tejedores','alfareros'],'es|gremio|representa|emblema|pertenece|identifica',
 ['El astro del telón se llama Nuva.','Dalia es el emblema del gremio de los tejedores.'])
trio('Balsa de Ulmio','efecto de dos condiciones',
 ['Cuando hay niebla y el río sube, se iza la bandera @.','Hay niebla en Ulmio.','El río sube.'],
 '¿Qué bandera se iza en Ulmio?', ['violeta','dorada'],'iza|izara|bandera|es|sube|eleva|ondea|levanta',
 ['Cuando hay niebla y el río sube, se iza la bandera violeta.','Hay niebla en Ulmio.','El viento sopla suavemente.'])
trio('Minas de Pirgo','clasificación en tres pasos',
 ['Todo núrel es un cristal sonoro.','Los cristales sonoros pertenecen a la familia de los gomos.','Todos los gomos emiten luz @.','El fragmento de Brel es un núrel.'],
 '¿De qué color es la luz que emite el fragmento de Brel?', ['azul','roja'],'color|es|emite|luz|produce|brilla',
 ['Todo núrel es un cristal sonoro.','Todos los gomos emiten luz azul.','El fragmento de Brel es un núrel.'])
trio('Canales de Sidraño','trayecto y destino',
 ['El único canal que sale de Visco llega a Punda.','Desde Punda solo se puede seguir hasta @.','Una lancha sale de Visco y recorre dos tramos consecutivos sin regresar.'],
 '¿Dónde acaba el viaje de la lancha?', ['Osnel','Burea'],'acaba|termina|destino|es|llega|finaliza|queda|concluye|sera|llegara',
 ['El único canal que sale de Visco llega a Punda.','Desde Punda se puede seguir hasta Osnel o hasta Burea.','Una lancha sale de Visco y recorre dos tramos consecutivos sin regresar.'])
for(const [archivo,datos] of Object.entries({historias,oraculos})) writeFileSync(archivo+'.json',JSON.stringify(datos,null,2)+'\n')
