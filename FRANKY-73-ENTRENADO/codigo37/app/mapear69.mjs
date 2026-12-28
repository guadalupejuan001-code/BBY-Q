// Emparejar funciones por sus participantes. Las observaciones de un relato
// tienen prioridad sobre el uso típico. El vocabulario solo completa un lado
// si se ha identificado un referente. No hay una lista de parejas de ejemplos.
import {readFileSync} from 'node:fs'
import {normal59 as n, raiz59} from './indice59.mjs'
import {funcionesAdicionales68} from './transferir68.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const sinDet=s=>s.trim().replace(/^(?:el|los|la|las|un|una|unos|unas|mi|mis|cada|su|sus|ese|esa|esos|esas|este|esta|estos|estas) /i,'')
const k=s=>n(sinDet(s)).split(' ').map(raiz59).join(' ')
const liso=s=>s.toLowerCase().replace(/[áéíóúü]/g,x=>x.normalize('NFD')[0])
const menciona=(t,s)=>(' '+t+' ').includes(' '+k(s)+' ')
const limpio=s=>s.normalize('NFC').trim().replace(/[«»“”"]/g,'').replace(/\s+/g,' ')
const formato=(etiquetas,principio,limite,contraste)=>({etiquetas,principio,limite,contraste})
const esquemas={
 regalo:formato(['Donante','Receptor del regalo'],
  'Una persona da un obsequio y otra lo recibe sin obligación de devolverlo.',
  'Recibir un objeto no demuestra que sea un regalo. Si hay que devolverlo, puede tratarse de un préstamo.',
  /\b(?:presta|prestamo|devolver|vende|venta)\b/),
 prestamo:formato(['Prestamista','Prestatario'],
  'Quien presta cede temporalmente el uso del objeto. Quien lo toma prestado debe devolverlo.',
  'Una entrega o un regalo no demuestran un préstamo. Comprueba quién cede el objeto y si se espera su devolución.',
  /\b(?:regala|regalo|vende|venta|no debe devolver|sin devolucion)\b/),
 red:formato(['Puntos o nodos','Conexiones o enlaces'],
  'En ambos casos hay una red. Los puntos son las entidades y las conexiones permiten pasar de unas a otras.',
  'Si un enlace no permite el paso, cambia la ruta posible. Una conexión de ida tampoco garantiza la vuelta. Comprueba la dirección y qué puntos une cada enlace.',
  /\b(?:aislad[oa]s?|sin (?:rutas?|enlaces?|conexiones?|caminos?)|cortad[oa]s?|desconectad[oa]s?|no (?:une|conecta|enlaza)|solo (?:en )?una direccion|un solo sentido)\b/),
 reserva:formato(['Reserva','Recurso guardado'],
  'Ambos almacenan un recurso para poder usarlo después. La llegada y el uso pueden ocurrir en momentos distintos.',
  'Si todo pasa de inmediato y nada se conserva, deja de funcionar como reserva. Comprueba si aún queda algo utilizable cuando deja de entrar el recurso. Las capacidades y las unidades pueden ser distintas.',
  /\b(?:no (?:guarda|almacena|conserva|retiene)|no queda nada|de inmediato|sin guardar|no se (?:guarda|almacena|conserva)|se pierde todo|directamente sin)\b/),
 orientacion:formato(['Guía','Lo que se busca'],
  'Ambos sirven para localizar algo y orientarse sin recorrer todo el conjunto. Usas una referencia para dirigir la búsqueda.',
  'Si las referencias están desactualizadas o no llevan a un destino identificable, dejan de guiarte. Sigue una indicación y comprueba si encuentras lo que buscabas.',
  /\b(?:desactualizad[oa]s?|equivocad[oa]s?|no (?:orienta|guia|localiza|coincide)|sin referencias?|no lleva a)\b/),
 coordinacion:formato(['Quién da la señal','Quién la recibe','Acción coordinada'],
  'Ambos coordinan mediante señales. Indican quién puede actuar o cuándo le toca empezar, avanzar o esperar.',
  'La coordinación puede fallar si nadie percibe o comprende la señal. El tipo de señal y la acción cambian. Comprueba si los destinatarios pueden reconocerla y actuar a tiempo.',
  /\b(?:no (?:la |lo |se )?(?:ve|ven|oye|oyen|escucha|escuchan|percibe|perciben|entiende|entienden|recibe|reciben|avisa)|sin (?:señal|aviso)|nadie (?:la |lo )?(?:ve|oye|entiende|escucha|percibe|recibe))\b/),
 filtro:formato(['Selector','Lo que pasa','Lo que se aparta'],
  'Ambos separan según un criterio. Dejan pasar unas cosas y apartan otras.',
  'El criterio de selección puede cambiar. Si todo pasa por igual, la distinción desaparece. Comprueba qué ocurre con dos entradas de clases distintas.',
  /\b(?:pasa todo|todo pasa|deja pasar todo|acepta todo|no (?:separa|rechaza|filtra|distingue)|sin criterio|no pasa nada|todos pasan)\b/),
 medicion:formato(['Instrumento','Magnitud'],
  'Ambos permiten medir una magnitud y expresarla en una escala.',
  'Si solo avisa de la presencia de algo sin dar una medida, no basta para cuantificarlo. Comprueba la escala con una referencia conocida. No se pueden intercambiar las unidades sin una equivalencia.',
  /\b(?:no mide|solo avisa|sin escala|sin medir|solo detecta|no cuantifica)\b/),
 transporte:formato(['Medio de transporte','Lo que se mueve'],
  'La relación común es el transporte. Algo cambia de lugar mediante un vehículo o un conducto.',
  'Si el recurso se queda en el origen sin desplazarse, la comparación no explica su transporte. Comprueba qué salió y qué llegó. La rapidez y la capacidad dependen del medio.',
  /\b(?:nunca llega|inmovil|no transporta|no se mueve|no llega|no se desplaza)\b/),
 proteccion:formato(['Protección','Lo que protege o el riesgo que reduce'],
  'Los dos reducen la exposición a un daño.',
  'Una barrera eficaz frente a un riesgo puede no serlo frente a otro. Comprueba qué daño evita y bajo qué condiciones.',
  /\b(?:no protege|no cubre|sin proteccion|sin barrera|deja pasar todo)\b/)
}
const catalogo=new Map()
const tipos={almacenar:'reserva',guardar:'reserva',reservar:'reserva',localizar:'orientacion',medir:'medicion',transportar:'transporte',proteger:'proteccion'}
function agregar(nombre,tipo,...roles){
 nombre=sinDet(nombre)
 if(!tipo||!nombre||roles.length+1!==esquemas[tipo].etiquetas.length)return
 catalogo.set(k(nombre),{tipo,roles:[nombre,...roles],lexico:true})
}
for(const linea of readFileSync(new URL('./datos/funciones67.txt',import.meta.url),'utf8').trim().split('\n')){
 const [nombre,,verbo,objeto]=linea.split('|')
 agregar(nombre,tipos[verbo],objeto)
}
for(const f of funcionesAdicionales68())agregar(f.nombre,tipos[f.verbo],f.objeto)
for(const [nombre,objeto] of [
 ['plano','calles o lugares'],['mapa','lugares o rutas'],['guía telefónica','un contacto'],['diccionario','una palabra y su significado'],
 ['tabla de contenidos','un apartado'],['GPS','una ubicación o una ruta'],['callejero','una calle'],['índice alfabético','una entrada'],['mapa urbano','una calle o lugar']
])agregar(nombre,'orientacion',objeto)
for(const [nombre,objeto] of [
 ['tarjeta de memoria','fotos o datos'],['memoria externa','datos'],['disco duro','archivos'],['tinaco','agua'],['hucha','dinero'],['alcancía','dinero'],['granero','grano'],['bodega','productos'],['aljibe','agua'],
 ['pila recargable','energía'],['memoria USB','datos'],['búfer','datos en espera'],['despensa','alimentos'],['silo','grano'],['embalse','agua']
])agregar(nombre,'reserva',objeto)
for(const [nombre,receptor,accion] of [
 ['semáforo','usuarios de la vía','avanzar o esperar'],
 ['batuta','músicos','seguir las indicaciones del director'],
 ['silbato del árbitro','jugadores','iniciar o detener el juego'],
 ['timbre escolar','estudiantes','iniciar o terminar una actividad']
])agregar(nombre,'coordinacion',receptor,accion)

// Los índices de las capturas se calculan sobre el texto sin tildes. Se vuelve
// a la frase original para conservar los acentos y nombres inventados.
function partes(s,re){
 const m=liso(s).match(re)
 if(!m)return
 return m.indices.slice(1).map(par=>par?s.slice(...par).trim():'')
}
const recortar=s=>s.replace(/[, ]+$/,'').trim()
const deshacerInicio=s=>s.replace(/^(?:(?:y |pero |también |luego |además |ahora |después |allí |aquí |corrijo[,:]? |cambiamos[,:]? |por ejemplo[,:]? )+)/i,'')
function nombre(s){
 s=deshacerInicio(s).replace(/^(?:(?:en|durante|dentro de) [^,]{1,80},\s*|.*?\b(?:hay|tenemos|existen|tengo|aparecen|vemos|tiene|incluye)\s+)/iu,'')
 s=s.replace(/^(?:en|durante) (?:[^\s]+ ){1,5}?(?=(?:una?|la|los|las|el) )/iu,'')
 s=s.replace(/^(?:en |por )?(?:el|la|los|las|una?|unos|unas) /i,'')
 s=s.replace(/ (?:se|me|te|nos|lo|le|les|al|que|est[aá]n?|son|fueron|quedan?|se encuentran|estaban?|van|se hallan|ahora|despu[eé]s|actualmente)$/iu,'').trim()
 if(s.length>55||!s||/\b(?:no|nada|salvo|nunca|ni|quizas?|si|sin|debe|dicen|creo|que|puede|supon|quiero|como|son|cada|porque|se|y|es|le|solo)\b/.test(n(s)))return ''
 return sinDet(s)
}
function recurso(s){
 return recortar(s.split(/(?:[,;]| (?:para |sin |que |porque |cuando |aunque |si |y (?:luego|despu[eé]s|m[aá]s tarde|entonces) ))/i)[0])
}
function ficha(tipo,...roles){
 const r=roles.map(recortar)
 if(r.length!==esquemas[tipo].etiquetas.length||r.some(s=>!s||s.length>84||/^(?:una?|el|la|los|las|de|a|que|con|por|al|ni|lo|este|aquello|eso|ellos|otra|uno|cada|en)$/.test(n(s))))return null
 if(new Set(r.map(k)).size!==r.length)return null
 return {tipo,roles:r,lexico:false}
}
function red(s){
 // Declaraciones con correferencia. "puntos" y "conexiones" pueden
 // presentarse como papeles de dos participantes o como agente y paciente.
 const puntos=partes(s,/^(.{1,100}?) (?:son|representan|funcionan como|hacen de|actuan como|forman) (?:los |las |unos |unas )?(?:nodos?|puntos?|vertices?|paradas?)(?: (?:de|del) [a-zñ ]{1,33}?)?,? (?:y|e|mientras que) (.{1,60}?) (?:(?:los |las |les )?(?:conectan?|unen?|enlazan?|vinculan?|comunican?|relacionan?|ligan?)(?: entre si)?|(?:son|representan|funcionan como|hacen de|actuan como|forman) (?:los |las |unos |unas )?(?:enlaces?|conexiones?|aristas?|vinculos?|rutas?|caminos?))$/d)
 if(puntos)return ficha('red',nombre(puntos[0]),nombre(puntos[1]))
 const medios=partes(s,/^(.{1,100}?) (?:son|representan|funcionan como|hacen de|actuan como|forman) (?:los |las |unos |unas )?(?:enlaces?|conexiones?|aristas?|vinculos?|rutas?|caminos?)(?: que| y) (?:conectan?|unen?|enlazan?|vinculan?|comunican?|relacionan?|ligan?) (?:a )?(.{1,60})$/d)
 if(medios)return ficha('red',nombre(medios[1]),nombre(medios[0]))

 const pasiva=partes(s,/^(.{1,138}?) (?:unid[oa]s?|conectad[oa]s?|enlazad[oa]s?|comunicad[oa]s?|vinculad[oa]s?|relacionad[oa]s?|ligad[oa]s?|se (?:unen|enlazan|conectan|vinculan|comunican|relacionan|ligan)) (?:entre si )?(?:por medio de|por|a traves de|mediante|con|usando|gracias a) (.{2,64})$/d)
 if(pasiva)return ficha('red',nombre(pasiva[0]),sinDet(recurso(pasiva[1])))
 const activa=partes(s,/^(.{1,108}?) (?:unen?|conectan?|enlazan?|comunican?|vinculan?|relacionan?|ligan?|sirven? para (?:unir|enlazar|conectar|comunicar)) (?:entre si )?(?:a )?(.{2,64})$/d)
 if(activa&&!/\b(?:con|mediante|por|desde|entre)\b/.test(n(activa[1]))&&!/\b(?:se|no)$/.test(n(activa[0])))
  return ficha('red',sinDet(recurso(activa[1])),nombre(activa[0]))
}
const permitir='(?:dejan? pasar|dejan? atravesar|permiten? (?:el )?paso de|permiten? pasar|permiten?|admiten?|aceptan?|aprueban?|dejan? entrar|autorizan?)'
const impedir='(?:apartan?|retienen?|rechazan?|bloquean?|descartan?|excluyen?|detienen?|separan?|atrapan?|frenan?|interceptan?|desvian?|impiden? el paso de)'
const patronFiltro=(a,b)=>new RegExp('^(.{1,106}?) (?:que )?'+a+' (.{1,66}?)(?:,? (?:y|pero|e)|,) '+b+' (.{1,66})$','d')
const directo=patronFiltro(permitir,impedir),inverso=patronFiltro(impedir,permitir)
const acciones={entre:'entrar',entren:'entrar',entra:'entrar',entran:'entrar',salga:'salir',salgan:'salir',pase:'pasar',pasen:'pasar',paren:'parar',inicien:'iniciar',avancen:'avanzar',empiecen:'empezar',toque:'tocar',toquen:'tocar',crucen:'cruzar',corran:'correr',arranquen:'arrancar',canten:'cantar',detengan:'detener'}
function senal(s){
 const pareja=partes(s,/^(.{1,100}?) (?:les? )?(?:indican?|avisan?|dan? (?:la |una )?(?:orden|señal(?:es)?)|hacen? señas|señalan?|marcan?|muestran?|ordenan?|coordinan?|le dicen?|dicen?) (.{3,120})$/d)
 if(!pareja)return
 const [emisor,orden]=pareja
 const pospuesta=partes(orden,/^cuando (.{2,47}?) (?:cada|los|las|el|la|unos|unas) ([a-zñ]+(?: [a-zñ]+)?)$/d)
 if(pospuesta){
  const [accion,personas]=pospuesta
  const verbo=accion.split(' ')[0]
  const forma=({empieza:'empezar',empiezan:'empezar',comienza:'comenzar',comienzan:'comenzar',avanza:'avanzar',avanzan:'avanzar',cruza:'cruzar',cruzan:'cruzar',canta:'cantar',cantan:'cantar',pasan:'pasar',pasa:'pasar',salen:'salir',sale:'salir',inician:'iniciar',inicia:'iniciar',entran:'entrar',entra:'entrar',tocan:'tocar',toca:'tocar'})[n(verbo)]
  if(forma)return ficha('coordinacion',nombre(emisor),personas,forma+accion.slice(verbo.length))
 }
 const m=partes(orden,/^(?:para que |que |a )?(?:cada |los |las |el |la )([a-zñ]+) ((?:entre|entren|salga|salgan|pase|pasen|paren|inicien|avancen|empiecen|toque|toquen|crucen|corran|arranquen|canten|detengan)(?: .+)?)$/d)
 ||partes(orden,/^(?:(?:para que|a|que|quienes|cuando|como|a que|a cuales de|al|los|las|el|la|cada|todos los|todas las) ){0,4}([a-zñ]+(?: [a-zñ]+){0,2}?) (?:cuando |que |para que |si |ya |les toca |le toca |pueden? |deben? |tienen? que |han de |van? a |puedan? |deban? |es el momento de |se ){1,4}([a-zñ]+(?: [a-zñ]+){0,4})$/d)
 ||partes(orden,/^(?:para que |a |que |cuando )*(?:el |la |los |las |cada )?([a-zñ]+) ([a-zñ]+(?: [a-zñ]+){0,3})$/d)
 if(!m)return
 const [quienes,accion]=m,acto=accion.split(/ cuando | al | una vez /i)[0]
 const primero=n(acto).split(' ')[0]
 if(!acciones[primero]&&!/^(?:[a-zñ]+(?:ar|er|ir)(?:se)?)$/.test(primero))return
 return ficha('coordinacion',nombre(emisor),quienes,(acciones[primero]||acto.split(' ')[0])+acto.slice(primero.length))
}
function observar(frase){
 const s=deshacerInicio(frase.trim()).replace(/^(?:en|durante|dentro de) [^,]{1,85},\s*/iu,'')
 if(!s||s.length>215||/\b(?:no|nunca|nada|tampoco|sin saber|ningun|nadie|tal vez|quizas?|podria|si|supongamos|supongo|imagina|dudo|creo|excepto|salvo|ignora)\b/.test(n(s).replace(/\bentre si\b/g,"")))return null
 const f=partes(s,directo),g=f?null:partes(s,inverso)
 if(f||g){
  const [suj,a,b]=f||g
  return ficha('filtro',nombre(suj),recurso(f?a:b),recurso(f?b:a))
 }
 const m=red(s)||senal(s)
 if(m)return m
 const accion=partes(s,/^(.{1,112}?) (?:(?:que |me |nos |tambien |por lo general |se usa para |se utiliza para |sirven? para |pueden? |permiten? |ayudan? a |facilitan? |tienen? la funcion de )){0,3}(almacena(?:n|r)?|guarda(?:n|r)?|reserva(?:n|r)?|acumula(?:n|r)?|conserva(?:n|r)?|contienen?|contener|localiza(?:n|r)?|busca(?:n|r)?|encontrar|encuentran?|ubica(?:n|r)?|hallar|miden?|medir|cuantifica(?:n|r)?|transporta(?:n|r)?|traslada(?:n|r)?|lleva(?:n|r)?|protege(?:n|r)?|cubre[n]?|cubrir) (.+)$/d)
 if(!accion)return null
 const [obj,v,resto]=accion
 const tipo=/^(?:guardar?|almac|reserva|acumula|conserva|conten|contien)/i.test(v)?'reserva':
  /^(?:localiza|busca|encontrar|encuentra|ubica|hallar)/i.test(v)?'orientacion':/^(?:mid|medir|cuantifica)/i.test(v)?'medicion':
  /^(?:transporta|traslada|lleva)/i.test(v)?'transporte':'proteccion'
 const dato=recurso(resto)
 if(tipo==='reserva'&&/\b(?:silencio|distancia|rencor|cama|relacion|respeto|luto)\b/.test(n(dato)))return null
 if(tipo==='transporte'&&/^(?:tiempo|razon|prisa|puesta|puesto|un rato|varios dias|cuidado|gafas|uniforme)\b/.test(n(dato)))return null
 return ficha(tipo,nombre(obj),dato)
}

const pide=/\b(?:en que se parecen?|que se parece|se parece a|se parecen|compar(?:a|ar|alas|alos|emos)|que (?:funcion|papel|rol|vinculo|relacion|estructura|patron|forma|operacion|semejanza|similitud|principio|tarea|mecanismo|idea|analogia|parecido|conexion|correspondencia|proposito|utilidad) (?:tienen|cumplen|ves|hay|comparten|se repite|existe|es comun|hace|cumple|juega|desempeña|conservan|compartirian)|en comun|comparten|cual es (?:el |la |su )?(?:analogia|equivalencia|parecido|semejanza|estructura|funcion comun|patron|punto en comun)|en ambos casos|que (?:se conserva|se mantiene|se repite|representan?|corresponde|equivale)|equivale a|corresponde a|equivalente de|que hace de|que es (?:el |la|un |una )?(?:nodo|punto|enlace|conexion)|que (?:son|funciona|hace|sirve|cuenta) como|nodos? y|puntos? y|aristas?|que (?:guarda|almacena|filtra|mide|transporta) cada|misma (?:idea|logica|estructura|funcion|relacion|tarea)|mismo (?:papel|principio|patron|rol)|como se relacionan|analogia entre|saca (?:la |el )?(?:analogia|parecido|patron)|empareja|identifica (?:las? |los? )?(?:partes|roles|puntos|nodos)|abstrae|generaliza)\b/
const frontera=/^(?:y |pero |entonces |dime |explicame )*(?:(?:donde|cuando|en que|en que caso|como|por que) (?:se rompe|falla|termina|deja de (?:funcionar|aplicar|servir|valer)|no se cumple|no funciona)(?: la (?:regla|comparacion|analogia|relacion|idea)| el (?:patron|parecido)| esto| eso)?|que (?:limite|limites|diferencias) (?:tiene|hay|ves)|(?:cual es |cuales son )?(?:el |los |sus? )?limites?(?: de (?:la comparacion|la analogia|eso))?|(?:dame |busca |pon )?(?:un )?contraejemplo|en que se diferencian|en que no se parecen)$/
const mostrar=/^(?:y |pero |entonces |dime |explicame )*(?:por que|como (?:lo )?(?:sabes|comprobaste|verificaste|dedujiste|inferiste|demostrarias)|en que te basas|como (?:lo )?(?:compruebas|compruebo|verifico)|que (?:se conserva|hay en comun|datos usaste|regla usaste|se mantiene)|como llegaste a eso|que conservaste|explicalo|cual es la prueba|compruebalo|demuestralo)$/
const inocuo=/^(?:y |si |ah |muy )*(?:ok|vale|va|bien|perfecto|gracias|aj[aá]|entendido|sigue|de acuerdo|interesante|genial)$/
const bloqueo=/\b(?:sin registrar|no aprendas|no (?:me )?recuerdes|no (?:lo )?memorices|no analices|solo escuchame|solo escucha|privad[ao]|reservado|olvida|cambiemos de tema|otro tema|otra cosa|cambio de tema|dejemos eso|pausa|reinicia|desde cero)\b/
const duda=/\b(?:no|nunca|ni|nada|nadie|tampoco|ningun|ninguna|sin saber|quizas?|supongo|falso|no se|excepto)\b/
const solicitar=/^(?:y |entonces |por favor |oye |ahora |pero )*(?:que |quien |cual |cuales |cuales son |en que |como |por que |donde |cuando |de que |a que |abstrae|generaliza|dime |compara|aplica |traslada |relaciona |extrae |empareja |encuentra |explica |indica |se parece |se parecen )/
const conocidos=/\b(?:ambos|ambas|cada (?:uno|una|parte)|los dos|las dos|estos dos|estas dos|los casos|las situaciones|los ejemplos|cada caso|cada sistema|el primero|la primera|mism[oa]s?|de cada|los dos ejemplos|cada historia|en cada|en ellos|en ellas|cada relato)\b/
const claveMarco=f=>k(f.roles[0])
const corto=f=>k(f.roles[0].split(/ (?:de|del|con|en|para) /i)[0])
const duplicado=(f,g)=>claveMarco(f)===claveMarco(g)
const mencionado=(t,f)=>f.roles.some(x=>menciona(t,x))||menciona(t,corto(f))
function recordar(arreglo,f){
 if(!f)return
 const i=arreglo.findIndex(x=>duplicado(x,f))
 if(i<0)arreglo.push(f)
 else arreglo[i]=f
}
function dividir(texto){
 const declaraciones=[],preguntas=[]
 const pedazos=texto.split(/([¿?])|[.!;]+/).filter(Boolean)
 let buscando=false
 for(const trozo of pedazos){
  if(trozo==='¿'||trozo==='?'){buscando=trozo==='¿';continue}
  const s=trozo.trim()
  if(!s)continue
  if(buscando||solicitar.test(n(s))||pide.test(n(s))&&!red(s)&&!/\b(?:tienen|hay|contiene|usan|se unen|unidas por)\b/.test(n(s))){
   preguntas.push(s)
   continue
  }
  const partes=s.split(/(?:,\s*(?:en cambio |mientras que |por su parte |por otro lado |pero |y |e )| (?:mientras que|mientras|en cambio|por su parte) )/i)
  for(const p of partes){
   const grupos=p.split(/ (?:y|e) (?=(?:un|una|los|las|el|la|en|mi|otro|otra)\s)/i)
   if(grupos.length===2&&grupos.every(observar))declaraciones.push(...grupos)
   else declaraciones.push(p)
  }
 }
 return {declaraciones,preguntas}
}
// Solo el sintagma que concreta el otro término de la comparación puede
// activar una ficha. Así «el agua de la batería» no prueba que guarde agua.
function otroNombre(q){
 const m=partes(q,/^.{0,90}?(?:se parece(?: .{1,52}?)? (?:a|al)|en comun (?:con|entre)|compara(?: .{1,50}?)? con|misma funcion (?:que|de)|mismo papel (?:que|de)|analogo a|aplica (?:eso|la misma idea|ese patron|el patron) (?:a|al)|pasa con) (.{2,122})$/d)
 return m?.[0]?.trim()
}
function conocida(nombre){
 const s=sinDet(nombre),t=k(s)
 if(!s||/\b(?:de musica|de percusion|de cocina|restaurante|dineros|plano cartesiano|plano inclinado|plano de la pelicula|indice (?:de precios|bursatil|de masa|de inflacion|de popularidad|de refraccion)|dedo indice|indice de la mano|pila de|bateria (?:musical|acustica|del grupo|de preguntas|de examenes|de pruebas|de instrumentos|de ollas)|tanque (?:militar|de guerra)|mapa (?:conceptual|mental))\b/.test(n(s)))return null
 const tokens=t.split(' ')
 for(let i=Math.min(tokens.length,5);i>0;i--){
  const f=catalogo.get(tokens.slice(0,i).join(' '))
  if(!f)continue
  if(tokens[i]&&!/^(?:de|del|en|para|con|que|dentro|por|cuando|si|aunque)$/.test(tokens[i]))continue
  if(/\b(?:que|donde|cuando|si|aunque|pero|no|ni|y|o)\b/.test(t))return null
  return {...f,roles:[s,...f.roles.slice(1)]}
 }
}
function paralelo(q,previas){
 const m=partes(q,/^.{0,25}?(?:comparten|en comun|se parecen|compara|entre|relaciona) (.{1,55}?) (?:y|e|con) (.{1,70})$/d)
 if(!m)return
 const explicitas=m.map(s=>previas.find(f=>menciona(k(s),corto(f))))
 if(explicitas.filter(Boolean).length===1)return conocida(m[explicitas[0]?1:0])
}
function complemento(q){
 const nombre=otroNombre(q)
 if(!nombre)return
 if(/\bque\b/.test(n(nombre)))return observar(nombre.replace(/ que /i,' '))
 return conocida(nombre)
}
function resumen(f){
 const [a,b,c]=f.roles
 return ({
  red:'«'+a+'» son los puntos y «'+b+'» son las conexiones',
  reserva:'«'+a+'» guarda '+b,
  orientacion:'«'+a+'» ayuda a localizar '+b,
  coordinacion:'«'+a+'» da una señal a «'+b+'» para '+c,
  filtro:'«'+a+'» permite pasar '+b+' y aparta '+c,
  medicion:'«'+a+'» mide '+b,
  transporte:'«'+a+'» transporta '+b,
  proteccion:'«'+a+'» protege '+b
 })[f.tipo]
}
function fuente(f){
 return (f.lexico?'Uso habitual de ':'Según el relato de ')+'«'+f.roles[0]+'»'
}
function correspondencia(a,b){
 const E=esquemas[a.tipo]
 const fuentes=[fuente(a),fuente(b)].join('. ')+'.'
 if(a.tipo!==b.tipo){
  const t='No puedo trasladar esa relación tal como está. En un caso '+resumen(a)+' y en el otro '+resumen(b)+'. ¿Qué función quieres comparar?'
  return {texto:t,prueba:fuentes+' Los papeles descritos no coinciden.',limite:'Hace falta una función compartida entre los dos casos.',patron:'sin correspondencia',fuente:fuentes}
 }
 const pares=E.etiquetas.map((r,i)=>r+' · '+a.roles[i]+' → '+b.roles[i]+'.')
 const prueba='Comparé qué función cumple cada parte. En un caso '+resumen(a)+' y en el otro '+resumen(b)+'. '+fuentes
 const detalle=(a.lexico||b.lexico?' Tomo como referencia el uso habitual de «'+(a.lexico?a:b).roles[0]+'».':'')
 const texto=E.principio+detalle+'\n'+pares.join('\n')
 return {texto,prueba,limite:E.limite,patron:a.tipo,regla:E.principio,fuente:fuentes}
}
function recordarPapel(t,par,previo){
 if(!previo||par.length!==2||par[0].tipo!==par[1].tipo)return
 if(!/\b(?:equivale|equivalente|corresponde|corresponderia|representa|hace de|papel de|lugar de|como|que seria|quien seria|que son|a que se parece)\b/.test(t))return
 const coincide=[]
 for(const [i,f] of par.entries())for(const [j,r] of f.roles.entries())if(menciona(k(t),r))coincide.push([i,j])
 if(coincide.length!==1)return
 const [i,j]=coincide[0]
 const [a,b]=[par[i].roles[j],par[1-i].roles[j]]
 return {...previo,texto:'«'+a+'» corresponde a «'+b+'». '+esquemas[par[0].tipo].etiquetas[j]+'. '+esquemas[par[0].tipo].principio}
}


// Las etiquetas se conservan como claves de un papel, no como sinónimos del
// primer objeto. Invertir la declaración invierte la respuesta, incluso si
// cambia el orden de las cláusulas, la pregunta o los participantes.
const papeles={
 regalo:['quien da el obsequio','quien recibe el obsequio'],
 prestamo:['quien presta el objeto','quien lo toma prestado'],
 red:['punto de la red','conexión entre puntos'],
 coordinacion:['quien emite la señal','quien recibe la señal'],
 reserva:['recipiente','recurso que contiene'],
 transporte:['medio de transporte','carga transportada']
}
function parRol(s){
 const des=partes(s,/^(.{2,88}?) (?:se les? (?:dice|llama|denomina)|se llaman?|se denominan?|reciben? el nombre de|es|son) (?:un |una |el |la |los |las |unos |unas )?([a-zñ]{2,27})$/d)
 if(des&&!/^(?:el|la|una?|los|las|quien|cada|otro|que)$/.test(n(des[1]))){
  // «X es el emisor» y «el emisor es X» permiten el mismo enlace.
  if(/ (?:es|son) /.test(n(s))&&papel(des[1])&&!papel(des[0]))return [sinDet(des[0]),des[1]]
  return [des[1],des[0]]
 }
 const inv=partes(s,/^(?:.{0,58}? )?(?:llamamos|llamo|decimos|denominamos|denomino|llamare|llamaremos|le llamamos|le decimos|se les? dice|se les? llama) (?:el |la |los |las |una? |unos |unas )?([a-zñ]{2,27}) (?:a |al |a la |a los |a las |a quien )(.{2,91})$/d)
 ||partes(s,/^(?:el |la |los |las |una? |unos |unas )?([a-zñ]{2,27}) (?:a|al|es|significan?|son|seran?|representan?|llamamos a) (.{2,91})$/d)
 ||partes(s,/^([a-zñ]{2,27}) ((?:el|la|los|las) que .{2,75})$/d)
 if(inv&&!/^(?:el|la|una?|los|las|quien|cada|otro|que)$/.test(n(inv[0])))return inv
}

// Cada cláusula aporta un participante y, si está expreso, el objeto.
// El orden superficial cambia al invertir la voz o al anticipar el receptor.
const da='(?:dan?|dieron|dio|daran?|emit(?:en?|io|ieron|iran?)|(?:envi|mand|lanz)(?:an?|o|aron|aran?)|transmit(?:en?|io|ieron|iran?)|producen?)'
const recibe='(?:recib(?:en?|io|ieron|iran?)|oyen?|escuch(?:an?|o|aron|aran?)|obedecen?|perciben?)'
const objeto='(?:una? |el |la |las |los |unas |unos )?(mensajes?|señal(?:es)?|avisos?|orden(?:es)?|alertas?|sonidos?|cartas?|notas?|telegramas?|instruccion(?:es)?)'
const sujeto='(.{1,58}?)'
const pasiva='(?:es|son|fue|fueron|sera|seran|ha sido|han sido) '
const participio='(?:enviad|emitid|mandad|transmitid|lanzad)[ao]s?'
const patronRol=(...p)=>new RegExp('^'+p.join(' ')+'$','d')
const envios=patronRol(sujeto,da,objeto,'(?:a|al|para|hacia)',sujeto)
const inversoRol=patronRol(sujeto,recibe,objeto,'(?:de|del|(?:que '+pasiva+')?'+participio+' por)',sujeto)
// En una relativa de objeto, el sujeto explícito puede ir a ambos lados
// del verbo. El dativo «le/les» no es el nombre de un participante.
const relativas=[da,recibe].map((v,i)=>{
 const otro=i?'(?:les? )?'+da:recibe
 return [
  patronRol(sujeto,v,objeto,'que',otro,sujeto),
  patronRol(sujeto,v,objeto,'que',sujeto,otro)
 ]
})
const anticipado=patronRol('(?:a|al)',sujeto,'les?',da,objeto,sujeto)
const pasivoRol=patronRol(objeto,pasiva+participio,'por',sujeto,'(?:a|al|para|hacia)',sujeto)
const destinoPrimero=patronRol(objeto,pasiva+participio,'(?:a|al|para|hacia)',sujeto,'por',sujeto)
const doblePasiva=patronRol(objeto,pasiva+participio,'por',sujeto,'y (?:'+pasiva+')?recibid[ao]s? por',sujeto)
const pares=[da,recibe].map((v,i)=>{
 const part=i?'recibid[ao]s?':participio
 return [
  patronRol(sujeto,v,objeto),
  patronRol(sujeto,'(lo|la|los|las)',v),
  patronRol(objeto,pasiva+part,'por',sujeto),
  patronRol(objeto,'(lo|la|los|las)',v,sujeto),
  patronRol('(lo|la|los|las)',v,sujeto)
 ]
})
function mitad(s){
 for(const [rol,lista] of pares.entries())for(const [j,p] of lista.entries()){
  const m=partes(s,p)
  if(m){
   const persona=j<2?m[0]:m.at(-1),cosa=j<2?m[1]:m[0]
   const x=n(cosa),ref=j===1||j===4
   const genero=/^(?:señal|orden|alerta|carta|nota|instruccion)/.test(x)?'la':'lo'
   const pronombre=ref?x:genero+(x.endsWith('s')?'s':'')
   if(j===3&&pronombre!==n(m[1]))return
   return {persona,rol,ref,cosa:x,pronombre}
  }
 }
}
// Los deícticos y los pronombres personales sin antecedente no son
// participantes identificados. Una alternativa exige otra aclaración.
const referentePendiente=/^(?:el|ella|ellos|ellas|otro|otra|este|esta|eso|esa|ese|aquel|aquella|quien|yo|tu|nosotros|nosotras|usted|ustedes|vosotros|vosotras|uno|una|unos|unas|lo|la|los|las|quienes|cualquiera|ellos mismos)$/
const enlaceAjeno=/\b(?:o|e|pero|a|al|para|por|hacia|en|tras|tambien|con|y|si|ni|desde|sin|entre|alguien|donde|cuando|nadie|antes|despues|luego)\b/
const incierto=/\b(?:tal vez|quiza|supuestamente|probablemente|posiblemente|podria|habria|al parecer|talvez|seguramente|parece|desconocid[ao]|fals[oa]|inventad[oa]|segun|sin)\b/
function comunicacion(frase){
 frase=frase.replace(/^(?:ayer|hoy|mañana),? +| +(?:ayer|hoy|mañana)$/giu,'')
 const doble=frase.split(/,? (?:y|e|pero|mientras que|mientras) (?:luego |despu[eé]s )?/i)
 let emisor,receptor
 if(doble.length===2){
  const [a,b]=doble.map(mitad)
  if(a&&b&&a.rol!==b.rol&&!a.ref&&a.pronombre===b.pronombre&&(b.ref||a.cosa===b.cosa)){
   emisor=a.rol?b.persona:a.persona
   receptor=a.rol?a.persona:b.persona
  }else{
   const m=partes(frase,doblePasiva)
   if(!m)return
   emisor=m[1]
   receptor=m[2]
  }
 }else if(doble.length===1){
  const [directa,inversa]=relativas.map(([despues,antes])=>partes(frase,despues)||partes(frase,antes))
  const ida=directa||partes(frase,envios),vuelta=inversa||partes(frase,inversoRol)||partes(frase,anticipado)
  const pas=partes(frase,pasivoRol),rev=partes(frase,destinoPrimero)
  if(ida)[emisor,,receptor]=ida
  else if(vuelta)[receptor,,emisor]=vuelta
  else if(pas)[,emisor,receptor]=pas
  else if(rev)[,receptor,emisor]=rev
  else return
 }else return
 return participantes('coordinacion',frase,emisor,receptor)
}
function participantes(tipo,frase,origen,destino){
 const roles=[origen,destino].map(nombre)
 if(incierto.test(n(frase))||n(roles[0])===n(roles[1]))return
 if(roles.some(x=>!x||referentePendiente.test(n(x))||enlaceAjeno.test(n(x))||/[,;:]/.test(x)))return
 return {tipo,roles}
}
// La dirección es compartida con otros eventos, pero aquí se requiere
// evidencia de préstamo. Recibir algo sin más no prueba esa relación.
const presta='(?:prest(?:an?|o|aron|aran?|aba|aban)|(?:han?|habian?) prestado)'
const prestado='prestad[oa]s?'
const toma='(?:tom(?:an?|o|aron|aran?)|recib(?:en?|io|ieron|iran?))'
const bien='(?:una? |el |la |las |los |unas |unos |su |sus )?[a-zñ]+(?: [a-zñ]+){0,3}?'
const obsequio='(?:(?:un|el|unos|los|su|sus) )?(?:obsequios?|regalos?|presentes?)'
const regala='(?:(?:regal|obsequi|don)(?:an?|o|aron|aran?|aba|aban)|(?:han?|habian?) (?:regalado|obsequiado|donado))'
const regalado='(?:regalad|obsequiad|donad)[oa]s?'
const entrega='(?:dan?|dieron|dio|daran?|entreg(?:an?|o|aron|aran?))'
const acepta='recib(?:en?|io|ieron|iran?)'
const formasEntrega=(verbo,participio,bien,recepcion=acepta)=>[
 [false,patronRol(sujeto,'(?:les? )?'+verbo,bien,'(?:a|al)',sujeto)],
 [false,patronRol(bien,pasiva+participio,'por',sujeto,'(?:a|al)',sujeto)],
 [true,patronRol(bien,pasiva+participio,'(?:a|al)',sujeto,'por',sujeto)],
 [true,patronRol(sujeto,recepcion,bien,'que les?',verbo,sujeto)],
 [true,patronRol('(?:a|al)',sujeto,'les?',verbo,bien,sujeto)]
]
const formasRegalo=[
 ...formasEntrega(regala,regalado,bien),
 ...formasEntrega(entrega,'(?:dad|entregad)[oa]s?',obsequio),
 [true,patronRol(sujeto,acepta,obsequio,'(?:de|del)',sujeto)],
 [true,patronRol(sujeto,acepta,bien,regalado+' por',sujeto)]
]
const formasPrestamo=[
 ...formasEntrega(presta,prestado,bien,toma),
 [true,patronRol(sujeto,toma,prestado,bien,'(?:de|del)',sujeto)],
 [true,patronRol(sujeto,toma,bien,'(?:en prestamo de|'+prestado+' por)',sujeto)]
]
const marcaRegalo=new RegExp('\\b(?:'+regala+'|'+regalado+'|'+obsequio+')\\b')
const figurado=/\b(?:atencion|ayuda|auxilio|apoyo|asistencia|servicios?|juramento|oidos?|declaracion|colaboracion|consejo|interes|consentimiento)\b/
function transferencia(frase){
 frase=frase.replace(/^(?:ayer|hoy|mañana),? +| +(?:ayer|hoy|mañana)$/giu,'')
 const t=n(frase)
 const prestamo=/\bprest/.test(t),regalo=marcaRegalo.test(t)
 if(prestamo===regalo||figurado.test(t)||/\b(?:o|y|pero|deberia|podrian?|pueden?|quieren?|tal vez|dicen?|volvio|suele|alguien|posible)\b/.test(t))return
 for(const [reves,patron] of prestamo?formasPrestamo:formasRegalo){
  const m=partes(frase,patron)
  if(!m)continue
  const [a,b]=m
  // Tras el objeto, un adjetivo no demuestra que aparezca un prestamista.
  if(/^(?:a|al) /.test(t)&&!/^(?:[A-ZÁÉÍÓÚÑÜ]|(?:el|la|los|las|un|una|unas|unos) )/.test(b))return
  if([a,b].some(x=>/\b(?:quien|quienes|prest\w+|es|era|seran?|fue|fueron|de|del|otra|otro|que|con|ayer|hoy)\b/.test(n(x))))return
  return participantes(prestamo?'prestamo':'regalo',frase,reves?b:a,reves?a:b)
 }
}
const funcionesComunicacion=[da,recibe].map(v=>new RegExp(
 '^(?:(?:a )?quien(?:es)? |(?:(?:el|la|los|las) )?que )?(?:lo |la |los |las )?'+v+'(?: '+objeto+')?$'))
const sujetoRol='^(?:(?:a )?quien(?:es)? |(?:(?:el|la|los|las) )?que )?'
const funcionesRegalo=[
 new RegExp(sujetoRol+'(?:'+regala+'(?: '+bien+')?|'+entrega+' '+obsequio+')$'),
 new RegExp(sujetoRol+acepta+' '+obsequio+'$')
]
const implicitosRegalo=[entrega,acepta].map(v=>new RegExp(sujetoRol+'(?:lo |los )?'+v+'$'))
// Flexionamos las denominaciones de papeles, sin recortar a ciegas los
// nombres dados por el hablante. «Enlace» pasa a «enlaces» y «luz» a «luces».
const pluralDe=x=>x.endsWith('z')?x.slice(0,-1)+'ces':x+(/[aeiou]$/.test(x)?'s':'es')
const sustantivosRol=new Map()
for(const [tipo,pares] of Object.entries({
 red:['nodo vertice punto extremo entidad','enlace arista conexion vinculo conector'],
 transporte:['vehiculo transporte','carga mercancia'],
 reserva:['recipiente contenedor deposito','contenido recurso'],
 coordinacion:['emisor emisora remitente señalizador','receptor receptora destinatario destinataria oyente'],
 regalo:['donante donador donadora','donatario donataria'],
 prestamo:['prestamista prestador prestadora','prestatario prestataria']
})){
 for(const [i,lista] of pares.entries())for(const termino of lista.split(' ')){
  for(const forma of [termino,pluralDe(termino)])sustantivosRol.set(forma,[tipo,i])
 }
}
function papel(s){
 const x=n(s)
 const nucleo=x.replace(/^(?:a |al )?(?:cada un[oa] de )?(?:(?:cada|el|la|los|las|un|una|unos|unas) )?/,'')
 if(sustantivosRol.has(nucleo))return sustantivosRol.get(nucleo)
 if(/^medios? de transporte$/.test(nucleo))return ['transporte',0]
 if(!figurado.test(x)){
  if(/\b(?:prestamistas?|prestador(?:es)?|prestadoras?)\b/.test(x)||/^(?:(?:a )?quien(?:es)? |(?:(?:el|la|los|las) )?que )?(?:lo |la |los |las )?prest(?:an?|o|aron|aran?)(?: .*)?$/.test(x))return ['prestamo',0]
  if(/\b(?:prestatari[oa]s?|(?:toma\w*|tom[o]|recib\w*) (?:lo |la |los |las )?(?:prestad[oa]s?|en prestamo|el prestamo))\b/.test(x))return ['prestamo',1]
 }
 const donacion=funcionesRegalo.findIndex(p=>p.test(x))
 if(donacion!==-1)return ['regalo',donacion]
 const funcion=funcionesComunicacion.findIndex(p=>p.test(x))
 if(funcion!==-1)return ['coordinacion',funcion]
 if(/\b(?:emisora?|remitente|quien avisa|(?:la|lo) (?:da|emite|manda|transmite|envia)|da la orden|quien ordena|manda la orden|señalizador)\b/.test(x)||/\b(?:da|dan|emite|emiten|envia|envian|manda|mandan|produce|transmite|lanza) (?:el |la |una? )?(?:señal|aviso|orden|mensaje|indica(?:cion)?|sonido|alerta)\b/.test(x))return ['coordinacion',0]
 if(/\b(?:receptora?|destinatari[oa]|oyente|recibe|reciben|escucha|escuchan|oye|oyen|obedece|obedecen)\b/.test(x))return ['coordinacion',1]
 if(/\b(?:une|unen|conectan?|comunican?|vinculan?|enlazan?|relacionan?|enlace|arista|conexion|vinculo|conector)\b/.test(x))return ['red',1]
 if(/\b(?:vertice|nodo|punto|extremo|entidad)\b/.test(x))return ['red',0]
 if(/\b(?:recipiente|contenedor|deposito|almacena|guarda|conserva|contiene|acumula)\b/.test(x)&&!/\bse (?:guarda|almacena|conserva|acumula)\b/.test(x))return ['reserva',0]
 if(/\b(?:contenido|recurso|guardado|almacenado|se (?:guarda|almacena|conserva|acumula))\b/.test(x))return ['reserva',1]
 if(/\b(?:carga|mercancia|transportado|se (?:transporta|traslada|lleva))\b/.test(x))return ['transporte',1]
 if(/\b(?:transporta|traslada|vehiculo|medio de transporte)\b/.test(x))return ['transporte',0]
}
const definicionRol=/\b(?:se llama\w*|se denomina\w*|reciben? el nombre de|se les? (?:dice|llama)|llamo|llamamos|llamare\w*|decimos|denomino|denominamos|significan?|es|son|seran?|representan?)\b/
const contextoRol=/^(?:en|para|dentro de|entre|seg[uú]n|durante|dentro del|aqu[ií] en) [^,:]{1,65}[,:]\s*/iu
function etiquetas(s){
 if(!definicionRol.test(n(s)))return
 const fila=deshacerInicio(s).replace(contextoRol,'').split(/(?:,\s*(?:(?:y|e|pero|mientras que)\s+)?|;?\s+(?:y|e|pero|mientras que)\s+)/i).filter(Boolean)
 if(fila.length!==2)return
 const dos=fila.map(parRol)
 if(dos.some(x=>!x)||n(dos[0][0])===n(dos[1][0]))return
 const roles=dos.map(x=>papel(x[1]))
 // «Lo da» y «lo recibe» solo heredan un regalo cuando la otra
 // definición lo identifica y el verbo expresa el papel complementario.
 for(let i=0;i<2;i++)if(roles[1-i]?.[0]==='regalo'){
  const destino=1-roles[1-i][1],x=n(dos[i][1])
  if(implicitosRegalo[destino].test(x)||destino===1&&/^(?:(?:el|la|los|las) )?(?:receptor(?:a|es|as)?|destinatari[oa]s?)$/.test(x))roles[i]=['regalo',destino]
 }
 // «Quien recibe» hereda el objeto solo cuando el otro papel ya
 // especificó un préstamo y no se ha designado otro objeto.
 for(let i=0;i<2;i++)if(roles[1-i]?.[0]==='prestamo'&&roles[1-i][1]===0&&
  /^(?:quien(?:es)? |(?:(?:el|la|los|las) )?que )?(?:lo |la |los |las )?recib(?:en?|io|ieron|iran?)$/.test(n(dos[i][1])))roles[i]=['prestamo',1]
 // En «cada A y cada B que une dos A» la relación prueba que A es el
 // extremo, aunque ni A ni B aparezcan en el vocabulario.
 for(let i=0;i<2;i++){
  if(roles[i]||roles[1-i]?.[0]!=='red'||roles[1-i][1]!==1)continue
  const extremo=k(dos[i][1]),puente=k(dos[1-i][1])
  if((menciona(puente,extremo)||menciona(puente,extremo+'es'))&&/\b(?:une|unen|conectan?|enlazan?|vinculan?|comunican?|relacionan?)\b/.test(puente))roles[i]=['red',0]
 }
 if(!roles[0]||roles[0][0]!==roles[1]?.[0]||roles[0][1]===roles[1][1])return
 const tipo=roles[0][0],nombres=dos.map(x=>x[0])
 if(roles[0][1])nombres.reverse()
 const regla=nombres.map((x,i)=>'«'+x+'» designa '+(tipo==='coordinacion'||tipo==='prestamo'||tipo==='regalo'?'a ':'')+papeles[tipo][i]).join('. ')+'.'
 return {tipo,nombres,regla,fuente:s}
}
const cambioAmbito=/^(?:ahora |despues |luego )?(?:pasamos|pasemos|vamos|cambiamos|volvemos) (?:al |a la |a los |a las |a otro |a otra )[a-zñ]+(?: [a-zñ]+){0,3}$/
const enlaceRol=/^(?:en|con|usando|segun) (?:el |ese |este |tu |mi )(?:vocabulario|lenguaje|idioma|glosario)(?: anterior| aprendido| que te (?:enseñe|di|mostre))?$|^(?:segun|con|siguiendo|aplicando|usando|de acuerdo con|bajo|partiendo de|a partir de|conforme a|de acuerdo a|manteniendo) (?:la|el|las|los|esas?|esos?|estas?|estos?|tu|tus|mis) (?:mism[ao]s? )?(?:reglas?|nombres?|palabras?|terminos?|apodos?|denominaciones|designaciones|claves?|criterios?|convenciones|convencion|etiquetas?|definiciones|definicion|logica|patron|papeles|roles|ideas?|modelo|ejemplo|anterior)(?: anteriores?)?$/
function preguntarNombres(s){
 const coma=s.search(/[,:]/)
 if(coma>0&&enlaceRol.test(n(s.slice(0,coma))))s=s.slice(coma+1).trim()
 const a=partes(s,/^(?:y |entonces |aqui |en este caso )*(?:quien|que|cual|quienes|cuales) (?:es|son|seria|serian|hacen? de|representan?|equivale a|corresponde a) (?:ahora |aqui )?(?:el |la |los |las |una? |unos |unas )?([a-zñ]{2,27})[,]? (?:y|e) (?:(?:quien|que|cual|quienes|cuales) )?(?:es |son |seria |serian |(?:hacen? )?de |representan? |corresponde a )?(?:el |la |los |las |una? |unos |unas )?([a-zñ]{2,27})(?: aqui| en ese caso| ahora)?$/d)
 return a&&n(a[0])!==n(a[1])?a:null
}
function evento(s){
 if(/\b(?:tal vez|quizas?|supuestamente|dudo|fals[oa]s?|podrian?|habrian?|ignora|excepto|salvo)\b/.test(n(s)))return
 const frase=s.replace(contextoRol,'')
  .replace(/^(?:(?:aplica|pasa|lleva|traslada|transfiere|adapta) (?:esa |ese |la |el |esta |este |la misma |el mismo )?(?:idea|regla|modelo|estructura|patr[oó]n|criterio|ejemplo|relaci[oó]n|esquema) (?:al |a |en ))/iu,'').replace(/^(?:(?:una? |la |otra |esta )?red de )/i,'')
  .replace(/^(?:[\p{L}]+ ){1,7}(?:est[aá]n?|son|es) (?:formad[ao]s?|compuest[ao]s?|constituid[ao]s?) (?:por|de) /iu,'')
 const par=transferencia(frase)||comunicacion(frase)
 if(par)return par
 const f=observar(frase)
 if(f&&papeles[f.tipo])return f
}
// La coincidencia literal tiene precedencia. Para cambiar de número las
// dos etiquetas deben resolver papeles distintos sin ambigüedad.
function indicePapel(nombres,q){
 const termino=n(q),exacto=nombres.findIndex(x=>n(x)===termino)
 if(exacto>=0)return exacto
 const opciones=nombres.map(n).map((x,i)=>pluralDe(x)===termino||pluralDe(termino)===x?i:-1).filter(i=>i>=0)
 return opciones.length===1?opciones[0]:-1
}
function asignar(s,etiqueta,caso,consulta){
 const {tipo,roles}=caso
 const limite=esquemas[tipo].limite
 const indices=etiqueta?.tipo===tipo?consulta.map(q=>indicePapel(etiqueta.nombres,q)):[]
 if(indices.length!==2||indices.includes(-1)||indices[0]===indices[1]){
  const texto='Distingo dos papeles, «'+papeles[tipo].join('» y «')+'», pero no sé qué etiqueta corresponde a cada uno. ¿Qué significan «'+consulta[0]+'» y «'+consulta[1]+'» en esta comparación?'
  return {texto,patron:'sin etiquetas',prueba:texto,limite,fuente:s,duda:true}
 }
 const {nombres,regla,fuente}=etiqueta
 const texto=indices.map((i,j)=>{
  const termino=n(consulta[j])===n(nombres[i])?nombres[i]:consulta[j]
  return '«'+termino+'» corresponde a «'+roles[i]+'» ('+papeles[tipo][i]+').'
 }).join(' ')
 return {texto,patron:tipo,fuente,regla,prueba:'Usé las etiquetas que definiste en este hilo. '+regla+' '+texto,limite}
}

export function crearMapa69(){
 let memoria=[],ultimo=null,intervalos=0,designacion=null,ultimoEvento=null
 function borrar(){memoria=[];ultimo=null;intervalos=0;designacion=null;ultimoEvento=null}
 function salir(){borrar();return null}
 function turno(q){
  if(typeof q!=='string'||q.length>900||/[\p{C}]/u.test(q)||q.trim().startsWith('/')||reservado24(q)||sinRegistro45(q))return salir()
  const s=limpio(q),t=n(s)
  if(!s||bloqueo.test(t))return salir()
  // Selección por función entre alternativas que propone la conversación.
  if(memoria.length===1&&/\b(?:parece|equivale|corresponde|mismo papel|misma funcion)\b/.test(t)&&/ o /.test(t)&&!/\b(?:no|sin|nunca|falso|excepto)\b/.test(t)){
   const opciones=s.split(/[¿?.,;!]/u).find(v=>/ o /i.test(v))
   if(opciones){
    const opcionesActivas=opciones.split(/ o /i).map(v=>catalogo.get(k(v.trim()))).filter(f=>f&&f.tipo===memoria[0].tipo)
    if(opcionesActivas.length===1){
     const elegida=opcionesActivas[0],r=correspondencia(memoria[0],elegida)
     memoria=[memoria[0],elegida]
     ultimo=r
     return {...r,texto:'Por su función, elegiría «'+elegida.roles[0]+'». '+r.texto}
    }
   }
  }
  if(inocuo.test(t)&&intervalos++<2)return null
  if(ultimo&&frontera.test(t))return {...ultimo,texto:ultimo.limite}
  if(ultimo&&mostrar.test(t))return {...ultimo,texto:ultimo.prueba}
  if(ultimo&&/^(?:(?:y|pero|que pasa|funciona|sirve|se mantiene|seguiria funcionando|se rompe) )*(?:si|cuando) /.test(t)&&esquemas[ultimo.patron]?.contraste.test(t)){
   const resultado={...ultimo,texto:'Con ese cambio hay que revisar la comparación. '+ultimo.limite}
   borrar()
   return resultado
  }
  if(duda.test(t)||/\b(?:cuant[oa]s?|calcula|suma|resta|traduce|conjuga|rima|frase|deletrea|ortografia|recita|dibuja|inventa una historia|escribe un|instrucciones)\b|\d/.test(t))return salir()
  const trozos=s.split(/[.¿?;!]+/).map(z=>z.trim()).filter(Boolean)
  const consulta=preguntarNombres(trozos.at(-1)||'')
  // Las fórmulas que enlazan el relato con la pregunta no son hechos.
  // Solo retiramos las que remiten a una regla, nunca una oración arbitraria.
  if(consulta&&enlaceRol.test(n(trozos.at(-2)||'')))trozos.splice(-2,1)
  let nueva=etiquetas(trozos[0]||'')
  let inicio=nueva?1:0
  if(!nueva&&trozos.length>=(consulta?3:2)&&trozos.slice(0,2).every(x=>definicionRol.test(n(x)))){
   nueva=etiquetas(trozos.slice(0,2).join(' y '))
   if(nueva)inicio=2
  }
  if(nueva){
   borrar()
   designacion=nueva
   const E=esquemas[nueva.tipo]
   if(trozos.length===inicio)return {texto:'En este hilo, '+nueva.regla,regla:nueva.regla,patron:nueva.tipo,fuente:nueva.fuente,prueba:nueva.regla,limite:E.limite}
  }
  if(consulta){
   const hechos=trozos.slice(inicio,-1)
   if(hechos.length===2&&cambioAmbito.test(n(hechos[0])))hechos.shift()
   const caso=hechos.length===1?evento(hechos[0]):hechos.length===2?evento(hechos.join(' y ')):!hechos.length?ultimoEvento:null
   if(caso){
    const r=asignar(s,designacion,caso,consulta)
    const conservar=r.duda?null:designacion
    borrar()
    designacion=conservar
    ultimo=r
    return r
   }
   if(designacion){
    const texto='Me falta identificar sin ambigüedad quién cumple cada papel. ¿Puedes precisar los participantes y qué hace cada uno?'
    const r={texto,patron:designacion.tipo,fuente:s,prueba:texto,limite:esquemas[designacion.tipo].limite,duda:true}
    borrar()
    return r
   }
  }else if(designacion&&!nueva){
   const activo=trozos.length===1&&evento(trozos[0])
   if(activo&&!ultimoEvento){
    ultimoEvento=activo
    const texto=activo.roles.slice(0,2).map((x,i)=>'«'+x+'» cumple el papel de '+papeles[activo.tipo][i]).join('. ')+'.'
    return {texto,patron:activo.tipo,fuente:s,prueba:texto,limite:esquemas[activo.tipo].limite}
   }
   designacion=null;ultimoEvento=null
  }
  const {declaraciones,preguntas}=dividir(s)
  const nuevos=[]
  for(const p of declaraciones)recordar(nuevos,observar(p))
  if(!preguntas.length){
   if(!nuevos.length||nuevos.length>2)return salir()
   if(nuevos.length===2||ultimo)memoria=[]
   for(const f of nuevos)recordar(memoria,f)
   memoria=memoria.slice(-2)
   ultimo=null;intervalos=0
   return null
  }
  const peticion=preguntas.join(' '),preg=n(peticion)
  if(!nuevos.length){
   const seguimiento=recordarPapel(t,memoria,ultimo)
   if(seguimiento)return seguimiento
  }
  if(!pide.test(preg)&&!/\b(?:aplica|traslada|transfiere) (?:eso|la misma idea|ese patron|el patron)\b/.test(preg))return salir()
  const candidatos=nuevos.length>=2?[]:memoria.slice()
  for(const f of nuevos)recordar(candidatos,f)
  const otra=complemento(preguntas[0])||paralelo(preguntas[0],candidatos)
  if(otra&&!candidatos.some(f=>corto(f)===corto(otra)))recordar(candidatos,otra)
  if(candidatos.length<2)return salir()
  const mencionados=candidatos.filter(f=>mencionado(k(peticion),f))
  const elegidos=mencionados.length===2?mencionados:candidatos
  if(elegidos.length!==2||elegidos.every(f=>f.lexico))return salir()
  if(!otra&&!conocidos.test(preg)&&!mencionados.length){
   // Una pregunta que introduce otras entidades necesita otro puente.
   // Se admiten términos estructurales sin nombre propio como "los nodos".
   const ajena=/\b(?:relacionan|parecen|comparten|en comun|se repite|se conserva|es igual|tiene relacion|corresponde|es similar)(?: (?:con|a|en|entre|de))? (?:la|el|los|las|unas?|unos?|dos|tres|otro|otra|esa|ese|mi|mis|su|sus) (?!nodos?\b|enlaces?\b|conexiones?\b|puntos?\b|estructura\b|funcion\b|patron\b|papeles?\b|casos?\b|sistemas?\b|red\b|roles?\b)/.test(preg)
   if(ajena||/\b(?:y|e)\b.+\b(?:se parecen|tienen en comun|comparten|se relacionan)$/.test(preg))return salir()
  }
  if(!nuevos.length&&!otra&&!conocidos.test(preg)){
   // Una pareja nombrada de forma explícita invalida elipsis sobre otra pareja.
   if(/\b(?:entre|comun|parecen|comparten|compara)\b.*\b(?:y|e|con)\b/.test(preg)&&mencionados.length<2)return salir()
   if(!mencionados.length&&/\b(?:parecen|comparten|comun|compara) (?:un|una|los|las|el|la|dos|esa|ese|unos|unas|tres|mis|mi|su|sus)\b/.test(preg))return salir()
   if(!mencionados.length&&!/\b(?:nodos?|puntos?|enlaces?|conexiones|roles|aristas|partes|funcion|similitud|analogia|papeles|patron|estructura|comun|parecen|parecido|semejanza|relacion|relacionan|principio|comparten)\b/.test(preg))return salir()
  }
  if(otra&&mencionados.length===1&&!/\b(?:se parece a|se parece al|tiene en comun con|compara con|mismo papel que|misma funcion que|aplica eso|ese patron|la misma idea|el patron)\b/.test(preg))return salir()
  const resultado=correspondencia(...elegidos)
  if(/\b(?:diferencia|diferencias|diferencian|distinguen|difieren|distintas|distintos)\b/.test(preg)&&elegidos[0].tipo===elegidos[1].tipo)resultado.texto+='\nLa diferencia está en los participantes y lo que hacen. En un caso '+resumen(elegidos[0])+' y en el otro '+resumen(elegidos[1])+'.' 
  if(elegidos[0].tipo!==elegidos[1].tipo){borrar();return resultado}
  memoria=elegidos
  ultimo=resultado
  intervalos=0
  return resultado
 }
 return {turno,borrar}
}

