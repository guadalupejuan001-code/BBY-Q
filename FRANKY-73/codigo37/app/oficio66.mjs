// El clasificador propone planes. No recibe acceso a los archivos ni ejecuta
// acciones. Los pesos se ajustan con ejemplos sintéticos y controles separados.
import {normal59} from './indice59.mjs'
import {azar30} from './ejercicios30.mjs'

const clases=['mapa','diagnostico','crear','reparar','verificar','explicar',null]
const objetos=[
 /\b(?:mapa|estructura|arquitectura|interfaz|ejecutable|boton|cliente|servidor|editor|almacenamiento|configura\w*|librerias?|bibliotecas?|configuracion|actividades|actividad|organiza\w*|organizaci[oó]n|carpetas?|directorios?|modulos?|codig\w*|repositorio|repo|proyecto|archivos?|ficheros?|programa|entradas?|inicio|arranque|arranca|inicia|comienza|flujo|paquetes?|componentes?|clases?|pantallas?|dependencias?|rutas?|puentes?|main|manifest|manifiesto|backend|frontend|app|apk|gradle|java\w*|fuentes|importa\w*|py|js|kt|python|java|kotlin|android)\b/,
 /\b(?:log\w*|crash\w*|npm|javac|bitacora|emulador|advertencias?|fatal|alertas?|construccion|empaquet\w*|se cae|se apaga|registro\w*|alerta|motivo del cierre|excepcio\w*|traceback|stacktrace|traza\w*|erro\w*|[a-z]+(?:error|exception)|fall\w*|compila\w*|compilo|build|gradle|romp\w*|revient\w*|revent\w*|tron\w*|bloque\w*|cier\w*|cerro|rot[oa]|diagnost\w*|averia|problema|bug|pet[ao]|ator\w*|detuv\w*|depur\w*|salio mal|no (?:anda|corre|abre|funciona|arranca|inicia|levanta|se ejecuta|se abre|se inicia))\b/,
 /\b(?:calculadora|calcu|calculator|calc|maquina de (?:calcular|sumar)|(?:app|aplicacion|programa|interfaz|web|pagina|herramienta|proyecto) (?:que |de |para )?(?:me |haga |hacer |las |un[ao]? )?(?:cuentas|calculos|operaciones|sumar|sume|calcular|aritmeti\w*))\b/,
 /\b(?:funcion\w*|formula\w*|metodo\w*|codigo|calculo|algoritmo|rutina|programa|script|expresion\w*|operador\w*|aritmeti\w*|resultado\w*|python|py|def|return|valores|conversion|costos?|ejemplos?|casos?|sum\w*|resta\w*|multiplica\w*|divi\w*|producto|promedio|media|area|precio|doble|tarifa)\b/,
 /\b(?:prueb\w*|test\w*|suite|bateria|control\w*|casos?|evidencia|calculadora|calcu|app|apk|aplicacion|programa|proyecto|codigo|repositorio|repo|version|parche|cambio\w*|funcion\w*|resultado\w*|entrega|salida|modulo\w*|reparacion|sirve|pas\w*|quedo|regresion\w*|errores|falla\w*|fuzz\w*|bateria)\b/,
 /\b(?:ultim[oa]s?|antes|chamba|lograste|terminaste|actividad|anterior\w*|reciente\w*|hiciste|hizo|hice|terminaste|realizaste|cambiaste|tocaste|trabajaste|resolviste|lograste|trabajo|tarea|resultado\w*|informe|decision\w*|entrega|cambios?|parche|reparacion|accion\w*|pasos?|avance\w*|progreso|acabas de|intervenciones?|modifica\w*|conclusio\w*|conseguiste|quedo|probaste|aprendiste|acabaste|hallazgos?|encontraste|arreglaste|corregiste|h[ao]s (?:hecho|cambiado|terminado|tocado))\b/
]
const acciones=[
 /\b(?:mapea\w*|mapa|estructura|arquitectura|dependencias|punto de entrada|en que (?:parte|archivo|carpeta|modulo|ruta)|(?:donde|como) (?:se )?(?:carga|entra|arranca|empieza|declara|abre|guarda|encuentra)\w*|(?:cual|donde) (?:es|esta) (?:el|la) (?:actividad|archivo|carpeta|modulo|entrada|ruta|inicio)\b|depend[ea]n?|lista (?:de|los|las)|localiza\w* (?:el|la|los|las) (?:puente|archivo|carpeta|modulo|ruta|punto de entrada)\w*|como (?:se |esta |estan )?(?:organiz\w*|distribu\w*|conecta\w*|estructura\w*)|donde (?:se )?(?:inicia|arranca|empieza|esta|entra|encuentro)|que (?:archivos|carpetas|modulos|ficheros|clases|componentes))\b/,
 /\b(?:diagnost\w*|depur\w*|por que|que significa|que (?:fallo|falla|paso|error|se rompio)|donde (?:esta el error|falla|fallo|truena)|analiza\w*|causa|origen|localiza\w*|identifica\w*|ubica\w*)\b/,
 /\b(?:crea\w*|haz\w*|hacer\w*|me haces|program[eé]s?|programar|programame|programa (?:la|una|mi)|constru\w*|diseña\w*|genera\w*|quiero (?:una|la|mi)|necesito (?:una|la|mi))\b/,
 /\b(?:repara\w*|arregl\w*|corrige\w*|corregir\w*|parcha\w*|soluciona\w*|deja(?:la|lo|me)? bien)\b/,
 /\b(?:verifica\w*|prueba(?:me|lo|la|le)?|probar\w*|testea\w*|comprueba\w*|comprobar\w*|valida\w*|corre (?:las |los )?(?:pruebas|tests)|pasa (?:las |los )?(?:pruebas|tests)|(?:haz|echa|lanza|realiza)(?:me|le)? (?:unas |las |una )?pruebas|funciona (?:ya|bien))\b/,
 /\b(?:explic\w*|resume\w*|resumen|que (?:acabas de|hiciste|tocaste|cambiaste|arreglaste|modificaste|probaste|has hecho|pasos seguiste)|informe|cuentame\w*|(?:tocaste|modificaste|cambiaste) en (?:tu |el |la )?(?:ultima|ultimo))\b/
]
function limpiar(frase){
 return normal59(frase)
  .replace(/\b(?:por favor|porfis|porfas?|oye|ey|a ver|frank[yie]+|bro|x+d+|we[y]?|guey|tio|pz|pues|ok|vale|hola|carnal|ahora|entonces|va|necesito que|quiero que|me puedes|me podrias|puedes|podrias)\b/g,' ')
  .replace(/\b(?:repo[s]?|repositorios)\b/g,'repositorio')
  .replace(/\b(?:calculadoritas?|calculadoras|calcu|calc|calculator)\b/g,'calculadora')
  .replace(/\b(?:me echas la mano|echame la mano|me ayudas|ocupo que|me haces el favor de)\b/g,' ')
  .replace(/\b(?:al|para) abrirla\b/g,' ')
  .replace(/\b(?:q|ke)\b/g,'que').replace(/\b(?:xq|pq|porque)\b/g,'por que').replace(/ +/g,' ').trim()
}
const rechazo=motivo=>({intencion:null,confianza:0,motivo})
const negativa=/\b(?:no|nunca|ni|jamas|evita|evitar|deja de|prohibido|cancela|cancelar|detente|olvida\w*|ignora\w*|suspende\w*|ni se te ocurra|tampoco|aborta|absten\w*|descarta\w*|dejar de|paso de|deje\w* de|prohib\w*|dudando|para de|sin (?:crear|reparar|probar|verificar|tocar|modificar|cambiar|ejecutar|arreglar|hacer))\b/
const fuera=/\b(?:publica\w*|borra\w*|elimina\w*|desinstala\w*|instala\w*|comparte\w*|manda\w*|envia\w*|descarga\w*|sube\w*|tradu\w*|vende\w*|compra\w*|chiste|poema|cancion|cuento|clima|receta|define|telefono|impresora|auto|coche|lavadora|cocina|gasolina|gato|mascota|correo|reinicia\w*|despliega\w*|distribuye\w*|passwd|contrase\w*|sudo|shell|powershell|contrasena)\b/
function prepara(frase){
 if(typeof frase!=='string'||frase.length>420||/[\p{C}<>`|;$\\]/u.test(frase)||/https?:\/\//i.test(frase))return {rechazo:rechazo('Necesito una petición de trabajo breve y directa.')}
 // No convertir una instrucción reproducida como cita en petición propia.
 const t=limpiar(frase.replace(/[«“"'‘][^»”"'’]*[»”"'’]/gu,' literal '))
 const describeError=/\b(?:al instalar|al descargar)\b/.test(t)&&acciones[1].test(t)&&objetos[1].test(t)
 const tema=(describeError?t.replace(/\bal (?:instalar|descargar)\b/g,' '):t)
  .replace(/\b(?:tecla|boton|botones|icono) (?:de |para )?(?:borrar|enviar|eliminar|compartir)\b/g,'control')
 if(/\b(?:calculadora|funcion|proyecto)\b.*\by (?:un|una|otro|otra) (?:juego|app|aplicacion|proyecto|programa|web|pagina|servicio|sistema)\b/.test(t))return {rechazo:rechazo('Hay más de un producto en el encargo. Necesito separarlos.')}
 if(!t||fuera.test(tema)||(/\bque significa\b/.test(t)&&!objetos[1].test(t))||/\b(?:que (?:es|hace|son)|como (?:se usa|uso|creo|se escribe|se hace)|gracias por|me gusta|me gusto|(?:abre|abrir|inicia|ejecuta|usa) (?:el|la|una|un|esta|mi) (?:proyecto|app|aplicacion|calculadora|codigo|script|programa)(?! nuevo para)|(?:calculadora|proyecto|programa|funcion|app|codigo) (?:es|tiene|lleva|incluye)|(?:esto|este) es el resultado)\b/.test(t)||/\d\s*[+*\-/×÷]\s*\d/.test(frase)||/\b(?:repite|copia|lee en voz alta|cita|frase|texto dice|como se dice)\b/.test(t))return {rechazo:rechazo('No identifico un encargo dentro de los oficios disponibles.')}
 const n=t.replace(/\bni (?:siquiera )?(?:inicia|abre|funciona|termina de|arranca|carga|corre)\b/g,' falla ').replace(/\b(?:aun |todavia )?no (?:haya|has|han|hemos|habia) (?:visto|probado|usado)\b/g,' ').replace(/\bno (?:me )?(?:compila|compilo|arranca|abre|funciona|anda|corre|inicia|levanta|pasa las pruebas|se ejecuta|se abre|se inicia|da bien)\b/g,' fallo ')
 if(negativa.test(n))return {rechazo:rechazo('Hay una negación o una restricción. Necesito confirmar qué tarea deseas.')}
 return {t}
}
function directo(t){
 const posible=objetos.map(re=>re.test(t)), candidatos=acciones.map((re,i)=>posible[i]&&re.test(t))
 if(posible[1]&&/\b(?:se quej\w*|la linea|en que archivo|que linea|en que fichero|en que parte)\b/.test(t)&&/\b(?:se quej\w*|crash|fall\w*|trono|excepcion|error|[a-z]+error|rompio)\b/.test(t)){
  candidatos[0]=false
  candidatos[1]=true
 }
 // Una pregunta que menciona una falla al arrancar o compilar es de
 // diagnóstico, excepto si su verbo solicita explícitamente corregirla.
 if(candidatos[1]&&posible[1]&&/\b(?:por que|donde|error|falla|fallo|diagnost\w*|no compila|causa)\b/.test(t)){
  if(!/\b(?:mapa|arquitectura|estructura|mapea)\b/.test(t))candidatos[0]=false
  if(!/\b(?:cambios|hiciste|anterior|ultimo|ultima)\b/.test(t))candidatos[5]=false
 }
 if(candidatos[5]&&/\b(?:como|por que)\b/.test(t)&&/\b(?:hiciste|lograste|corregiste|arreglaste|modificaste|probaste|cambiaste)\b/.test(t))candidatos[1]=false
 if(candidatos[2]&&/\b(?:haz|hazme|hacer|crea|crear) (?:el |un |la |una |las )?(?:mapa|prueba\w*|test\w*|informe|resumen|diagnostico|analisis)\b/.test(t))candidatos[2]=false
 if(candidatos[3]&&/\b(?:usando|con|segun|por medio de) (?:las |la |los |mis |estos |estas )?(?:pruebas|prueba|tests|casos|ejemplos)\b/.test(t))candidatos[4]=false
 if(candidatos[4]&&/\b(?:de|la|esta|una) prueba\b/.test(t)&&!acciones[4].test(t.replace(/\bprueba\b/g,' '))&&!/\b(?:hacer|haz|realiza|corre|ejecuta|pasa|pon)\b/.test(t))candidatos[4]=false
 if(candidatos[0]&&candidatos[1]&&/\b(?:error|[a-z]+error|falla|causa|averia)\b/.test(t)&&!/\b(?:mapa|arquitectura|estructura|mapea)\b/.test(t))candidatos[0]=false
 if(candidatos[0]&&candidatos[5]&&/\b(?:hiciste|tocaste|modificaste|cambiaste|corregiste)\b/.test(t))candidatos[0]=false
 // Los indicios de un registro pertenecen al sistema bajo diagnóstico.
 // Se separan de los informes sobre el trabajo previo del propio agente.
 if(posible[1]&&/\brastrea\w* (?:una? |el |la |este |esta )?(?:excepcion|fall\w*|error\w*|crash|causa)\b/.test(t))candidatos[1]=true
 if(posible[3]&&/\b(?:deja\w* (?:funcionando|list[oa]|operativo)|quita\w* (?:el |la |esa |ese )?(?:error|suma|resta|division|multiplicacion|operador)\b)\b/.test(t))candidatos[3]=true
 if(posible[1]&&/\b(?:advertencias?|traza|registro|bitacora|gradle|compilador|lineas?|terminal|emulador|javac|android|empaquetado)\b/.test(t)&&/\b(?:salio mal|que (?:pista|tarea|impide|detuvo)|atasc\w*|ator\w*|cae|cierre|falta|fatal|se apaga|de donde viene|no se abre|no termina|rojas|advertencias?)\b/.test(t)){
  candidatos[0]=false;candidatos[1]=true;candidatos[5]=false
 }
 if(posible[0]&&/\b(?:donde (?:se )?(?:defin\w*|declar\w*)|(?:que|cuales) (?:parte|archivo|paquete|fichero|componentes?|modulo|directorio|puente|carpeta|libreria|dependencia|clase)s?\b|sigue (?:esa|esta|la) ruta|croquis|diagrama)\b/.test(t)&&!candidatos[1]&&!posible[5])candidatos[0]=true
 if(posible[5]&&/\b(?:en que consist\w*|ponme al (?:dia|tanto)|que (?:parte|fue|avance|terminaste|lograste|alcanzaste)|como te fue)\b/.test(t)&&!candidatos[1]){candidatos[5]=true;candidatos[0]=false}
 const ok=candidatos.reduce((a,b)=>a+Number(b),0)
 return {posible,ok,id:candidatos.indexOf(true)}
}
// Conjuntos disjuntos de peticiones. Los prefijos cambian en cada corrida.
// Solo el primero actualiza pesos. El segundo decide si se promueven.
const banco=[
 ['ubica las partes del repositorio','dibuja el árbol del proyecto','enséñame los módulos del código','revisa las carpetas de la aplicación','rastrea el arranque de android','muéstrame las rutas de entrada','échale un ojo al repo','rastrea la entrada principal','qué importa cada módulo','dame un recorrido por este proyecto','recorre las carpetas de python','dime de qué depende el módulo','desglosa el repositorio','localiza el main de la app','qué hay dentro de las carpetas','analiza la estructura de la app','mapea los archivos del repo'],
 ['checa por qué tronó la compilación','revisa el traceback de python','dime qué rompió el build','rastrea este error del log','busca qué está mal en este stacktrace','lee el registro de errores','qué línea tronó en gradle','investiga esta falla de android','encuentra dónde revienta el código','checa por qué se cierra la app','la compilación tronó','el programa no arranca','interpreta el log','ayúdame con este error','encuentra la falla de compilación','diagnostica la excepción','analiza el error de gradle'],
 ['ármame una calculadora para la web','monta una calculadora sencilla','dame una app que sume','quiero tener una calculadora con botones','desarrolla una calculadora con teclado','necesito una calculadora oscura','sácame una calcu','arma una calculadora en claro','programa mi calculadora','ponme una calculadora con historial','prepárame una máquina de calcular','monta una aplicación para hacer cuentas','escribe una calcu offline','fabrica una calculadora básica','me armas una calculadora en javascript','crea una calculadora con porcentaje','haz una app de operaciones'],
 ['compón la función con estos ejemplos','ajusta el operador en python','endereza esta fórmula de python','cambia el operador incorrecto','remienda la función de suma','ajusta mi método de cálculo','haz que la función pase los casos','parchea el script con los ejemplos','deja bien esta rutina de python','dale solución al código que falla','compón este cálculo equivocado','modifica el return de la función','que la función dé el resultado correcto','dale un arreglo a esta fórmula','pon bien la expresión aritmética','repara el método de python','corrige la función de precio'],
 ['pasa los tests del proyecto','pon a prueba la calculadora','coteja los resultados del programa','confirma que el parche funciona','revisa si pasan los controles','ejecuta la batería del proyecto','dale una vuelta a los tests','checa si sigue funcionando la app','asegúrate de que todo pasó las pruebas','corre los casos de prueba','corrobora la entrega','averigua si quedó bien el proyecto','contrasta la salida de la aplicación','confirma que sirven los cambios','quiero ver si hay regresiones','verifica el resultado','prueba esta versión'],
 ['platícame lo que hiciste','detalla los cambios de la última tarea','cómo quedó el trabajo anterior','qué tal te fue con la entrega','cómo llegaste a ese resultado','dame el reporte de los cambios','repasa lo que tocaste antes','desglosa tu último trabajo','qué lograste con la reparación','descríbeme los pasos que seguiste','qué fue lo último que terminaste','dime cómo quedó la tarea','relata tus avances','qué has hecho hoy','justifica tus decisiones','resume los cambios','explica el trabajo anterior'],
 ['quiero un coche','mi calculadora es negra','me gusta programar en python','la app tiene historial','esa función me gusta','dime la hora','una carpeta azul','qué es un módulo','calculadora','tengo una aplicación','escribe una historia','dónde está la playa','qué es un diagnóstico','una clase de español','me gusta el código','qué es una calculadora','un ejemplo de prueba']
]
// Variaciones de verbos y objetos para diagnosticar una omisión. No se
// incorpora ningún mensaje de usuario ni texto literal del banco de reserva.
const variantes=[
 ['localiza dónde se conectan','rastrea quién utiliza','recorre','indica dónde empiezan','enséñame cómo se llaman','haz un esquema de'],
 ['localiza el motivo de','haz una revisión de','investiga','detecta la causa de','checa la razón de'],
 ['prográmate','ocupo','avientate','hazme por favor','te encargo','quiero que me hagas','diseñame','desarrolla'],
 ['reescribe','ajústame','quítale el error a','corrigiendo','encuentra un parche para','échame una mano con','déjala bien'],
 ['calale a','haz una corrida para','evalúa','corre la suite de','compara contra los ejemplos de','pon bajo prueba','dale pruebas a'],
 ['ponme al día de','describe','recapitula','compárteme el resumen de','ayúdame a entender','qué tal salió']
]
const tareas=[
 ['los paquetes del editor','los componentes de la pantalla','los módulos de almacenamiento','los archivos de origen'],
 ['las advertencias del compilador','la caída del servidor','la alerta de arranque','los avisos del empaquetado'],
 ['una calculadora para Android','una app que sume cantidades','el desarrollo de una calcu','una app tipo calculadora'],
 ['la rutina del archivo','el cálculo de la tarifa','la función nueva','el código de la media aritmética'],
 ['la aplicación','la versión de escritorio','la calculadora','los casos de control'],
 ['los últimos cambios','la tarea anterior','el trabajo de ayer','tu progreso']
]
const control=[
 ['enseñame qué partes forman el proyecto','ubica por dónde entra el programa','quiero un recorrido por esas carpetas','dibuja la jerarquía del repo','dónde arranca la app'],
 ['checa la salida del build que tronó','encuentra en qué línea se rompe','investiga mi error de compilación','el sistema no inicia','diagnostica mi log'],
 ['me armas una calcu con memoria','monta una calculadora con tema oscuro','prepárame una calcu de bolsillo','desarrolla una aplicación de operaciones','crea mi calculadora'],
 ['compón mi fórmula con esos casos','ajusta esa función del área','endereza el operador de este script','parchea el método de python','arregla mi código'],
 ['coteja la salida del proyecto','confirma que la calcu funciona','checa si el parche sirve','haz una prueba del código','comprueba los resultados'],
 ['cuéntame qué pasos seguiste antes','dame un reporte de tu trabajo','detalla la entrega de ayer','justifica tus últimos cambios','qué hiciste en el proyecto'],
 ['no hagas la calculadora','crea la calculadora y repara mi función','cancela la última tarea','traduce este método de python','un perro azul','qué es una ley','qué hora es','no corras las pruebas','sin verificar la app','no me expliques tu trabajo','cuántos días faltan','cuéntame un cuento']
]
function construir(){
 const tabla=banco.map(list=>list.slice())
 for(const [i,verbos] of variantes.entries())for(const [j,verbo] of verbos.entries())
  for(let n=0;n<2;n++)tabla[i].push(verbo+' '+tareas[i][(j+n)%tareas[i].length])
 return tabla
}
const comunes=new Set(('el la los las un una unos unas de del al a en para por con y esta este esa ese mi mis tu tus que sus se le me te es ya tu hace quiero necesito como lo donde sobre cual cuales mas todo todos').split(' '))
function rasgos(t){
 const ks=new Map(),pal=t.split(' ').filter(x=>!comunes.has(x)&&x.length>1)
 for(let i=0;i<pal.length;i++){
  const x=pal[i]
  ks.set('w:'+x,2)
  if(i===0)ks.set('v:'+x.slice(0,5),4)
  if(x.length>=5)ks.set('r:'+x.slice(0,4),2)
  if(i)ks.set('p:'+pal[i-1]+' '+x,2)
 }
 return ks
}
let indice
function vocabulario(){
 if(!indice){
  indice=new Map()
  for(const lista of construir())for(const s of lista)for(const k of rasgos(limpiar(s)).keys())if(!indice.has(k))indice.set(k,indice.size)
 }
 return indice
}
const vector=t=>[...rasgos(t)].flatMap(([k,v])=>vocabulario().has(k)?[[vocabulario().get(k),v]]:[])
const uint=x=>Number.isSafeInteger(x)&&x>=0&&x<=4294967295
export function validarOficio66(m){
 if(m===null||m===undefined)return true
 if(typeof m!=='object'||Object.getPrototypeOf(m)!==Object.prototype||Object.keys(m).sort().join(',')!=='pesos,semilla,version'||m.version!==1||!uint(m.semilla)||!Array.isArray(m.pesos)||m.pesos.length!==vocabulario().size)return false
 for(const fila of m.pesos){
  if(!Array.isArray(fila)||fila.length!==clases.length)return false
  let suma=0
  for(const w of fila){if(!Number.isInteger(w)||Math.abs(w)>512)return false;suma+=w}
  if(suma!==0)return false
 }
 return true
}
function ordenar(x,pesos){
 const valores=clases.map((_,i)=>({i,s:0}))
 for(const [k,v] of x)for(const z of valores)z.s+=v*pesos[k][z.i]
 return valores.sort((a,b)=>b.s-a.s)
}
// El tema no basta para reconocer una petición. Por ejemplo, mencionar
// una calculadora en una pregunta sobre una suma no pide construirla.
const indicios=[
 /\b(?:dibuja\w*|recorr\w*|localiz\w*|dame|ubica\w*|busca\w*|muestr\w*|enseñ\w*|dime|indic\w*|lista\w*|explor\w*|lee|explic\w*|desglos\w*|quiero|donde|que|como|revis\w*|rastrea\w*|inspeccion\w*|indica\w*|analiz\w*|echale|haz\w*|inventari\w*|recorrido)\b/,
 /\b(?:mira\w*|busca\w*|expli\w*|interpreta\w*|registro|dime|decir\w*|ayud\w*|no|dio|sale|salio|fall\w*|tron\w*|romp\w*|que|como|donde|crash\w*|linea|investig\w*|revis\w*|lee|encuentr\w*|detect\w*|checa\w*|rastrea\w*|error)\b/,
 /\b(?:arma\w*|hagas|desarrollo|encarg\w*|program\w*|ocupo|avienta\w*|monta\w*|quiero|necesito|escribe\w*|saca\w*|dame|desarroll\w*|prepara\w*|fabrica\w*|implemen\w*|ponme|cre\w*|haz\w*|programa\w*|constru\w*|diseña\w*)\b/,
 /\b(?:corrig\w*|reescrib\w*|quita\w*|ajust\w*|compon\w*|haz\w*|arregl\w*|remiend\w*|enderez\w*|sustitu\w*|pon|parch\w*|modifica\w*|cambia\w*|solucion\w*|dej\w*|dale|quiero|correct\w*|mal|bien)\b/,
 /\b(?:evalua\w*|cala\w*|compar\w*|corrida|suite|coteja\w*|revis\w*|checa\w*|contrast\w*|averigu\w*|confirm\w*|ejecuta\w*|corrobora\w*|pasa\w*|asegura\w*|corre\w*|pon|quiero|haz\w*|funcion\w*|dale|proba\w*|prueba\w*|regresion\w*)\b/,
 /\b(?:por que|como|dime|que|cu[aá]l|report\w*|platic\w*|repas\w*|desglos\w*|deta\w*|justific\w*|relata\w*|describe\w*|haz\w*|dame|avanc\w*)\b/
]
function identificar(t,estado){
 const {ok,id,posible}=directo(t)
 if(ok>1)return rechazo('Aparecen varias tareas. Pide una por turno.')
 if(ok===1)return {intencion:clases[id],confianza:.95,motivo:'Reconocí una acción y su objeto.'}
 if(estado){
  const x=vector(t),[a,b]=ordenar(x,estado.pesos),m=a.s-b.s
  if(x.length>=2&&posible[a.i]&&indicios[a.i].test(t)&&a.s>=12&&m>=9)
   return {intencion:clases[a.i],confianza:Number(Math.min(.94,.50+m/(m+45)*.45).toFixed(3)),motivo:'Asocié palabras y raíces con los ejercicios de práctica.'}
 }
 return {...rechazo('No tengo evidencia suficiente para proponer un oficio.'),ampliable:true}
}
function reconocer(frase,estado){
 const {rechazo:r,t}=prepara(frase)
 if(r)return r
 const partes=t.split(/\b(?:y luego|despues|y tambien|y|luego|pero|ademas|tambien|o)\b/).map(x=>x.trim()).filter(Boolean)
 if(partes.length>1){
  const propuestas=partes.map(p=>identificar(p,estado).intencion).filter(Boolean)
  const indices=partes.flatMap(p=>{
   const implicita=directo(p)
   if(implicita.ok===1)return [implicita.id]
   if(implicita.posible[2]&&indicios[2].test(p)||/^(?:arma\w*|monta\w*|fabrica\w*|crea\w*|desarroll\w*)$/.test(p))return [2]
   if(/^(?:compon\w*|ajusta\w*|remiend\w*|parch\w*|enderez\w*)$/.test(p))return [3]
   if(/\b(?:ubica|analiza|localiza|identifica)\b/.test(p))return []
   return acciones.map((re,i)=>re.test(p)?i:-1).filter(i=>i>=0)
  })
  if(new Set(propuestas).size>1||new Set(indices).size>1)return rechazo('Aparecen varias tareas. Pide una por turno.')
 }
 return identificar(t,estado)
}
// confianza es un indicador de margen, no una probabilidad calibrada.
// Un repaso completa huecos del ajuste de origen. No reemplaza planes
// adquiridos ni anula la decisión de separar órdenes o respetar un límite.
function consolidado(frase,estado,origen){
 if(!origen||origen===estado)return reconocer(frase,estado)
 const anterior=reconocer(frase,origen)
 return anterior.ampliable?reconocer(frase,estado):anterior
}
export function reconocer66(frase,estado=null,origen=null){
 return consolidado(frase,validarOficio66(estado)?estado:null,validarOficio66(origen)?origen:null)
}
function ajustar(filas,semilla){
 const azar=azar30(semilla),pesos=Array.from({length:vocabulario().size},()=>clases.map(()=>0))
 const ejemplos=filas.map(r=>({i:r.i,x:vector(limpiar(r.frase))}))
 for(let ep=0;ep<10;ep++){
  let cambios=0
  for(let i=ejemplos.length-1;i>0;i--){const j=azar(i+1);[ejemplos[i],ejemplos[j]]=[ejemplos[j],ejemplos[i]]}
  for(const {i,x} of ejemplos){
   const [a,b]=ordenar(x,pesos)
   if(a.i===i&&a.s-b.s>=32)continue
   const rival=a.i===i?b.i:a.i
   for(const [k,v] of x){pesos[k][i]+=v;pesos[k][rival]-=v}
   cambios++
  }
  if(!cambios)break
 }
 return {version:1,semilla,pesos}
}
const filas=(datos,azar)=>datos.flatMap((grupo,i)=>grupo.map(frase=>({frase:['','Pz, ','Franky, ','Oye bro, ','Porfa, '][azar(5)]+frase,i})))
function medir(lista,antes,modelo,origen){
 const aciertos=m=>lista.map(({frase,i})=>consolidado(frase,m,origen).intencion===clases[i])
 const a=aciertos(antes),b=aciertos(modelo)
 return {antes:a.filter(Boolean).length,despues:b.filter(Boolean).length,total:lista.length,perdidas:a.filter((v,i)=>v&&!b[i]).length}
}
export function entrenar66(semilla=6601,estado=null,origen=null){
 if(!uint(semilla)||!validarOficio66(estado)||!validarOficio66(origen))throw Error('Estado o semilla de oficios inválidos.')
 const ejercicios=filas(construir(),azar30(semilla)),reservas=filas(control,azar30(6602))
 const propuesta=ajustar(ejercicios,semilla),d=medir(ejercicios,estado,propuesta,origen),c=medir(reservas,estado,propuesta,origen)
 const perdidas=d.perdidas+c.perdidas
 const aceptar=validarOficio66(propuesta)&&!perdidas&&(d.despues>d.antes||c.despues>c.antes)
 const detalle='Oficios · práctica '+d.antes+' → '+d.despues+' de '+d.total+', control '+c.antes+' → '+c.despues+' de '+c.total+'. '+(aceptar?'Ajuste de intención aceptado sin pérdidas en estas series.':'Conservé el ajuste previo.')
 return {aceptar,propuesta,antes:d.antes+c.antes,despues:d.despues+c.despues,total:d.total+c.total,perdidas,detalle,practica:d,control:c}
}
