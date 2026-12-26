// El análisis de la petición no recibe las respuestas ni los nombres de los
// objetos del perfil. Devuelve la operación, un lema y los indicios de papel.
import {readFileSync} from 'node:fs'
import {normal59,raiz59} from './indice59.mjs'
import {analizarVerbo56,flexionNueva59,participio56} from './verbos56.mjs'
const n=normal59
export const limpiar68=q=>n(q).replace(/\b(?:q|ke|k)\b/g,'que').replace(/\bpa\b/g,'para')
 .replace(/\b(?:x+d+|pz|wey|we|bro|oye|franky|porfa|por favor|jaja+|compa|amigo)\b/g,' ').replace(/\s+/g,' ').trim()
// Familias de verbos para recuperar un candidato. Una cercanía de significado
// autoriza mostrar la acción original, nunca atribuir otra nueva como hecho.
const grupos=[
 'conectar unir enlazar vincular acoplar juntar comunicar enchufar empalmar interconectar ligar',
 'guardar almacenar resguardar conservar contener alojar depositar archivar',
 'sujetar sostener fijar asegurar soportar amarrar atar agarrar',
 'medir cuantificar registrar determinar calcular',
 'transportar llevar trasladar mover conducir acarrear',
 'proteger cubrir resguardar aislar',
 'separar filtrar colar apartar seleccionar',
 'clasificar ordenar organizar agrupar distribuir',
 'detectar descubrir localizar encontrar identificar reconocer captar percibir',
 'iluminar alumbrar',
 'mostrar indicar señalar marcar visualizar enseñar',
 'cortar recortar dividir partir',
 'recoger juntar recolectar reunir',
 'abrir destapar desbloquear',
 'cerrar tapar sellar',
 'limpiar lavar',
 'secar absorber',
 'dibujar pintar trazar',
 'emitir producir generar crear fabricar elaborar',
 'convertir transformar cambiar',
 'ver observar mirar',
 'borrar eliminar quitar retirar',
 'revisar comprobar verificar examinar inspeccionar',
 'controlar regular ajustar',
 'activar encender arrancar iniciar',
 'detener parar apagar desactivar',
 'reparar arreglar componer',
 'contar enumerar contabilizar',
 'transmitir enviar pasar transferir',
 'desplazar empujar impulsar',
 'aprender estudiar practicar',
 'buscar consultar recuperar'
].map(x=>x.split(' '))
const familia=new Map()
for(const g of grupos)for(const v of g)familia.set(v,new Set([...(familia.get(v)||[]),...g]))
export const similar68=(x,y)=>x===y||!!familia.get(n(x))?.has(n(y))
const motor=new Map()
function incluir(forma,accion){
 if(!forma)return
 const v=n(forma)
 if(!motor.has(v))motor.set(v,new Set())
 motor.get(v).add(accion)
}
const verbos=new Set([...familia.keys(),...readFileSync(new URL('./datos/funciones67.txt',import.meta.url),'utf8').trim().split('\n').map(x=>x.split('|')[2]),'absorber','comparar','mezclar','bloquear','enfriar','calentar','contener','pesar','limar','agitar','taladrar','coser','escribir','leer','señalar','guiar','extraer','dibujar','calcular','prensar','capturar','recibir','sacar','suministrar','procesar','cargar','construir','convertir','envolver'])
function agregarVerbo(v){
 incluir(v,v)
 for(const tiempo of ['pasado','presente','futuro'])for(const persona of [1,2,3])for(const num of ['plural','singular'])incluir(flexionNueva59(v,tiempo,persona,num),v)
 for(const e of ['ia','ias','ian','iamos'])incluir(v+e,v)
 const participio=participio56(v)||v.slice(0,-2)+(v.endsWith('ar')?'ado':'ido')
 for(const e of ['o','a','os','as'])incluir(participio.slice(0,-1)+e,v)
}
for(const v of verbos)agregarVerbo(v)
export function lemas68(p){
 if(!p)return []
 const conocidos=motor.get(n(p))
 if(conocidos)return [...conocidos]
 const v=analizarVerbo56(p).filter(x=>!x.sinTilde)
 return [...new Set(v.map(x=>x.lema))]
}
export const marcas68=s=>new Set(limpiar68(s).split(' ').filter(w=>w.length>2&&!/^(?:para|que|como|con|una|uno|unas|unos|los|las|del|por|esa|ese|eso|aqui|cada|sus|mis|sin|entre|hasta|desde|hay|esta|este|estos|estas|donde|cual|mas|son|otro|otra|tambien|ambos|mismo|misma|cuando|sirve|sirven|tiene|debe|puede|pueden|nuevo|nueva|hace|hacen|uso|cuales)$/.test(w)).map(raiz59))
export const palabras68=s=>limpiar68(s).split(' ')
export const hay68=(t,valor)=>!!valor&&(' '+t+' ').includes(' '+valor+' ')
const genericos=/^(?:usar|utilizar|ocupar|hacer|servir|necesitar|tener|estar|dejar|traer|tomar|poner|llevarse|decir|recordar|querer|preguntar|aprender|olvidar|dar|explicar|saber|entender|significar|ser|quedar|deber|ir|poder|funcionar|enseñar|cumplir|encargar|mencionar|instalar|encontrar|seria|pedir|elegir|repetir|suponer|contar|llamar|referir|entregar|comprar|salir|acordar|hablar|pensar|sacar|ocurrir|mismo|conocer|describir|necesitar|resumir|nombrar|revisar|proceder|olvidar|pasar|llegar|ver|intentar|moverse|mostrar|acabar|perder|importar|aplicar|probar|mirar)$/
const solicitud=/\b(?:que|cual|cuales|como|quien|quienes|donde|cuando|cuant[oa]s?|aclarame|explica|explicame|dime|recuerdame|nombra|describe|resume|cuentame|señala|quiero saber|necesito recordar|olvid[eao]|te acuerdas|sabes|necesito saber|podrias|me dices|es cierto|es verdad|de veras)\b/
const vacias=/^(?:que|quien|cual|como|cuales|es|en|por|la|lo|el|le|las|los|eso|esa|ese|hay|con|un|una|al|del|de|a|se|si|ya|yo|tu|me|te|mi|era|este|esta|su|donde|vez|para|entre|datos|uso|usos|pieza|piezas|elementos|cosas|va|van|idea|funcion|fin|caso|numero|partes|objeto|objetos|uso|dato)$/
export function interpretar68(q){
 const t=limpiar68(q)
 const partes=q.split(/[.?!¿¡;]+/u).map(limpiar68).filter(Boolean)
 const confirmacion=partes.length>1&&/^(?:cierto|es cierto|verdad|correcto|no es asi)$/.test(partes.at(-1))
 const pregunta=confirmacion?partes.at(-2):[...partes].reverse().find(p=>solicitud.test(p))||partes.at(-1)||t
 const p=pregunta.replace(/^(?:entonces |y |ahora |a ver |pues |dime |cuentame |explicame |me dices |recuerdame )+/,'')
 const duda=/[?¿]/.test(q)||solicitud.test(t)&&!/\b(?:significa que|es una? \w+ que|llamamos|me refiero a|cuando digo|corrijo|quiere decir que)\b/.test(t)
 const que=/\b(?:para que|de que (?:me |nos )?sirv\w*|que (?:hacen?|haria\w*|puedo hacer|podria hacer|funcion|utilidad|tarea|trabajo|proposito)|como (?:lo |la |los |las |se |me |nos )?(?:ocup\w+|us\w+|utiliz\w+|funciona\w*|ayuda\w*)|trabajo de|usos?|funcion|finalidad|utilidad|proposito|sirv\w+|de que (?:se )?encarga\w*|en que (?:me |nos )?(?:sirv\w*|ayud\w*)|tarea que cumple)\b/.test(p)
 const sujeto=/\b(?:que es (?!lo que)|que era|que son|que significa\w*|que quiere decir|que aprendi\w*|que entiendes por|que le llame|que tipo de|a que (?:me |se )?refier\w*)\b/.test(p)
 const inverso=/\b(?:con que (?:puedo|podria|se puede|se consigue|debo|hago|lo hago)|que (?:cosa|objeto|aparato|herramienta|invent[o]|dispositivo|instrumento|pieza|nombre|palabra|elemento|cual de|me sirve|usarias|usaria|puedo usar|debo usar|elegirias|necesito)|cual de|cual (?:us\w+|sirv\w+|utiliz\w+|emple\w+|eleg\w+|necesito|deberia)|como se llama (?:el|la|lo) que)\b/.test(p)
 const v=[]
 for(const w of palabras68(p)){
  if(vacias.test(w))continue
  const principal=/^(?:que|cual|cuales|quien|quienes) /.test(p)&&p.split(' ')[1]===w
  for(const a of lemas68(w)){
   const contenido=principal&&/^(?:mostrar|leer|mirar|contar|ver|revisar|encontrar|enseñar|probar|mover|entregar|recibir)$/.test(a)
   if((contenido||!genericos.test(a))&&!v.includes(a))v.push(a)
  }
 }
 if(/\b(?:extremos?|conexion|componentes conectados|con que otra pieza|que dos (?:partes|piezas|cosas)|entre que|de donde a donde|conector|hace de puente|que pareja|dos piezas)\b/.test(p))v.push('conectar')
 const campos=[['material',/\b(?:material|fabricado|fabricada|hech[oa]s? de|de que est\w* hech\w+)\b/],['color',/\bcolor\b/],['precio',/\b(?:precio|cuesta|cuestan|costo|valor monetario)\b/],['peso',/\b(?:peso|cuanto pesa|cuantos (?:gramos|kilos))\b/],['origen',/\b(?:quien (?:lo |la )?(?:creo|invento|fabrico|construyo)|donde (?:se fabrica|se invento))\b/],['capacidad',/\b(?:capacidad|cuant\w+ (?:\w+ )?(?:caben|le caben|puede guardar|puede contener))\b/]]
 const campo=campos.find(x=>x[1].test(p))?.[0]
 const por=/\b(?:por que|como (?:lo |te )?(?:sabes|comprobaste|supiste|dedujiste|inferiste|averiguaste)|de donde (?:lo |te )?(?:sacaste|sabes)|en que te basas|que pista|como llegaste|que dato usaste)\b/.test(p)
 const tipo=campo?'atributo':inverso&&!/\bpara que\b/.test(p)?'inversa':que?'uso':sujeto?'significado':v.length?'accion':por?'evidencia':null
 return {t,p,duda,por,tipo,campo,verbos:[...new Set(v)],partes}
}

