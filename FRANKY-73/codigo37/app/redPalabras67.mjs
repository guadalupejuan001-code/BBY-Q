// Vocabulario funcional. Los significados personales se leen desde la memoria
// existente. Las relaciones se derivan al consultar y no se duplican en disco.
import {readFileSync} from 'node:fs'
import {definiciones57} from './memoria28.mjs'
import {analizarVerbo56} from './verbos56.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'
import {normal59 as n} from './indice59.mjs'
import {catalogo60} from './ciencias59.mjs'
import {reservado24} from './aprender24.mjs'
const quitar=s=>s.replace(/^(?:el|la|los|las|un|una|unos|unas|mi|mis|del|al|tu|tus) +/,'')
const key=s=>quitar(n(s))
const cap=s=>s[0]?.toUpperCase()+s.slice(1)
const familias=[
 ['conservar o llevar algo','guardar','almacenar','transportar','contener','retener'],
 ['organizar','organizar','ordenar','clasificar','agrupar'],
 ['comunicar información','informar','avisar','indicar','mostrar','comunicar'],
 ['guiar un recorrido','orientar','guiar','dirigir'],
 ['separar componentes','filtrar','separar','colar','seleccionar'],
 ['controlar el paso','restringir','regular','permitir','controlar'],
 ['conectar elementos','unir','conectar','enlazar','relacionar','vincular'],
 ['obtener información del entorno','captar','detectar','percibir','medir','observar'],
 ['dar soporte','sostener','soportar','apoyar'],
 ['impulsar un movimiento','impulsar','mover','bombear'],
 ['representar una idea','ilustrar','explicar','describir','expresar','representar'],
 ['modificar un texto o una superficie','pintar','escribir','borrar','dibujar','anotar']
]
const grupo=v=>familias.find(g=>g.slice(1).includes(v))
const lectura=new Map(),lista=[]
function poner(m,f){
 const k=key(f.nombre)
 if(!k)return
 f.k=k
 const morfo=sustantivo56(f.nombre)
 f.singular=quitar(f.nombre)
 f.plural=morfo?.basePlural??null
 m.set(k,f)
 if(f.plural&&n(f.plural)!==k)m.set(n(f.plural),f)
}
for(const linea of readFileSync(new URL('./datos/funciones67.txt',import.meta.url),'utf8').trim().split('\n')){
 const [nombre,clase,verbo,objeto]=linea.split('|')
 const f={nombre,clase,verbo,objeto}
 poner(lectura,f);lista.push(f)
}
export const totalFunciones67=lista.length
const sinonimos={guarda:'guardar',almacena:'almacenar',detecta:'detectar',contiene:'contener',protege:'proteger',transporta:'transportar',retiene:'retener',impulsa:'impulsar',filtra:'filtrar',mide:'medir',regula:'regular',ordena:'ordenar',ilumina:'iluminar',une:'unir',avisa:'avisar',clasifica:'clasificar',conecta:'conectar',recoge:'recoger'}
function extraer(def){
 const s=def.toLowerCase().trim().replace(/[.!]+$/,'').replace(/^(?:es |es como )?(?:un tipo de |una especie de )?/,'')
 let [tipo,accion]=s.split(/ (?:que (?:sirve para |se usa para |permite |puede )?|para |destinad[oa] a )/,2)
 if(!accion&&(/^(?:sirve para |se usa para )/.test(s)||/^\w+(?:ar|er|ir) /.test(s))){tipo='';accion=s.replace(/^(?:sirve para |se usa para )/,'')}
 const [v,...r]=(accion||'').split(' ')
 const a=analizarVerbo56(v).find(x=>x.persona===3&&x.numero==='singular'&&x.tiempo==='presente'&&!x.sinTilde)
 const verbo=/(?:ar|er|ir)$/.test(v)?v:sinonimos[n(v)]||a?.lema||''
 return {clase:quitar(tipo),verbo,objeto:verbo?r.join(' '):'',negado:/\b(?:sin|no|nunca|excepto|menos)\b/.test(n(s))}
}
function construir(p,estado,temporales,hechos){
 const m=new Map(lectura)
 for(const a of hechos?.()||[]){
  if(a.t==='clase'&&/^[\p{L} ]{2,48}$/u.test(a.s)&&!reservado24(a.s+' '+a.v)){
   poner(m,{nombre:a.s.toLowerCase(),personal:true,clase:a.v,def:'un tipo de '+a.v,verbo:'',objeto:''})
  }
 }
 for(const x of [...definiciones57(estado,p)].reverse().concat(temporales)){
  if(!x.tema||!x.v||reservado24(x.tema+' '+x.v)||x.tema.length>55||x.v.length>160)continue
  const nombre=x.tema.toLowerCase().trim().replace(/^(?:la palabra |el termino |el término )/,'')
  if(!/^[\p{L}]+(?: [\p{L}]+){0,4}$/u.test(nombre))continue
  poner(m,{nombre,...extraer(x.v),personal:true,def:x.v})
 }
 return m
}
function resolver(m,original){
 let f=original
 const cadena=[],vistos=new Set()
 while(f){
  if(vistos.has(f.k))return {...original,cadena,ciclo:true,verbo:''}
  vistos.add(f.k);cadena.push(f)
  if(f.negado)return {...original,cadena,verbo:''}
  if(f.verbo)return {...original,cadena,verbo:f.verbo,objeto:f.objeto}
  f=m.get(key(f.clase))
 }
 return {...original,cadena}
}
const uso=f=>[f.verbo,f.objeto].filter(Boolean).join(' ')
const prueba=f=>f.cadena.map(g=>g.singular).join(' → ')
const cual=f=>/^(?:la |una )/.test(f.nombre)||!f.nombre.includes(' ')&&sustantivo56(f.nombre)?.genero==='f'?'una ':'un '
function explicar(f){
 if(f.ciclo)return 'Hay una definición circular. '+prueba(f)+' vuelve al punto de partida. Necesito un uso independiente.'
 if(f.negado)return 'Me diste una restricción, «'+f.def+'». No puedo deducir qué hace a partir de esa negación.'
 if(!f.verbo)return 'Según tu definición, «'+f.singular+'» significa «'+f.def+'». Todavía me falta saber para qué se usa.'
 const inicio=f.cadena.length>1?'Por la relación '+prueba(f)+', deduzco que sirve para ':f.personal?'Por lo que me enseñaste, sirve para ':'Un uso de '+f.nombre.replace(/^el /,'un ').replace(/^la /,'una ')+' es '
 return inicio+uso(f)+'.'+(f.cadena.length>1?' Es una posibilidad heredada de la categoría.':'')
}
function comparar(a,b){
 if(a.k===b.k)return 'Es el mismo término en mi vocabulario. Dime los dos contextos que quieres comparar.'
 const p='«'+a.singular+'» y «'+b.singular+'»'
 if(a.ciclo||b.ciclo)return explicar(a.ciclo?a:b)
 const g=grupo(a.verbo)
 let puente=a.verbo&&a.verbo===b.verbo?a.verbo:g&&g===grupo(b.verbo)?g[0]:''
 if(a.verbo!==b.verbo&&[a.verbo,b.verbo].every(v=>['contener','guardar','almacenar','retener'].includes(v)))puente='mantener algo en un lugar'
 const comun=a.clase&&key(a.clase)===key(b.clase)?a.clase:''
 const limite='Compartir una función no implica que funcionen del mismo modo.'
 if(a.verbo&&b.verbo){
  const contraste='Relaciono «'+a.singular+'» con '+uso(a)+' y «'+b.singular+'» con '+uso(b)+'.'
  if(puente)return 'En común tienen la función de '+puente+'. '+contraste+' '+limite
  return contraste+' '+(comun?'Comparten la categoría «'+comun+'».':'Con esos usos no puedo afirmar que cumplan la misma función.')
 }
 if(comun)return 'Ambos pertenecen a la categoría «'+comun+'». Me falta información para comparar sus funciones.'
 return 'Para comparar '+p+' necesito saber para qué se usa «'+(!a.verbo?a.singular:b.singular)+'».'
}
function frase(f){
 if(!f.verbo)return explicar(f)
 const nombre=cual(f)+f.singular
 return '«Para '+uso(f)+', usé '+nombre+'».'
}
function listar(f,m){
 const vecinos=[...new Set(m.values())].filter(x=>x.k!==f.k&&x.verbo&&f.verbo&&
  (x.verbo===f.verbo||grupo(f.verbo)&&grupo(f.verbo)===grupo(x.verbo)))
 vecinos.sort((a,b)=>Number(b.verbo===f.verbo)-Number(a.verbo===f.verbo))
 return explicar(f)+(vecinos.length?' Por función lo asocio con '+vecinos.slice(0,3).map(x=>'«'+x.singular+'» ('+uso(x)+')').join(', ')+'.':'')
}
const solo=s=>s.replace(/^(?:a |la palabra |el termino |las palabras |los terminos )/,'')
function fichaCiencia(t){
 const c=catalogo60(),x=c.exactos(key(t))
 return x.length&&x.every(y=>n(y.nombre)===n(x[0].nombre))?x[0]:null
}
export function crearRed67({perfil={},estado={},hechos,extras=()=>[]}={}){
 let foco=null,detalle='',ejemplos=[]
 function borrar(){foco=null;detalle='';ejemplos=[]}
 function soltar(){foco=null;detalle=''}
 function turno(q){
  const t=n(q).replace(/^(?:(?:franky|oye|pz|pues|y|dime|porfa|ahora|entonces) )+/,'')
  const anterior=foco,previo=detalle
  soltar()
  if(!t||q.length>700||q.startsWith('/')&&!/^\/(?:asocia67|uso67|analogiafuncional67)\b/.test(q))return null
  const seguir=(r,f=anterior,d=previo)=>{foco=f;detalle=d;return r}
  if(anterior&&/^(?:por que|como lo sabes|que pista usaste|como lo dedujiste|de donde sacaste eso|explica tu respuesta)$/.test(t))return seguir(previo)
  if(anterior?.par&&/^(?:en que se diferencian|cual es la diferencia|como se diferencian|que los distingue|que tienen en comun|donde falla la analogia|por que se parecen)$/.test(t))return seguir(previo+' Solo comparé las funciones descritas.')
  const supuesto=q.trim().match(/^[¿]?(?:si|imagina que|sup[oó]n que) (?:una?|la|el) ([\p{L}]{2,24}) es (una? [\p{L} ]{2,100})[,.; ]+[¿]?(?:para qu[eé] sirve|qu[eé] hace|c[oó]mo se usa)[?.!]*$/iu)
  if(supuesto&&!reservado24(q)){
   const x={nombre:supuesto[1].toLowerCase(),personal:true,def:supuesto[2],...extraer(supuesto[2])}
   const vv=construir(perfil,typeof estado==='function'?estado():estado,[...ejemplos,...extras()],hechos)
   poner(vv,x)
   const r=resolver(vv,x)
   return seguir('En ese supuesto, '+(r.verbo?'sirve para '+uso(r)+'.':explicar(r)),{...r,hipotesis:true},'La definición formaba parte de la pregunta. No guardé el supuesto.')
  }
  // Inducir el vínculo objeto → función a partir de dos descripciones. Una
  // aplicación sin segundo término puede usar una ficha, nunca inventar el uso.
  const desp=entrada=>entrada.trim().replace(/[¿?¡!«»".,]+$/g,'').replace(/^(?:si |y |si te digo que |entonces |ahora |en cambio )/,'').trim()
  const ejemplo=d=>desp(d).match(/^((?:(?:el|la|los|las|una?|unos|unas|mi) )?[\p{L}]{2,26}(?: [\p{L}]{2,26}){0,2}?) (?:sirve[n]? para|se usa[n]? para|se utiliza[n]? para|permite[n]?|para) ([\p{L}]+(?:ar|er|ir)(?: [\p{L}]+){0,6})$/u)
  const texto=q.toLowerCase().replace(/^[¿¡]/,'').replace(/\s+/g,' ').trim()
  const partes=texto.split(/(?:[.,!?]\s*¿?|\s+¿|;\s*)/).filter(Boolean)
  // En una presentación con varias definiciones breves, cada elemento
  // conserva una función separada, sin escribir en la memoria del usuario.
  if(!/[?¿]/.test(q)&&!reservado24(q)&&!/(?:^| )(?:no|nunca|si|ni|o|quiza|supongamos|imagina|posiblemente)(?: |$)/.test(t)&&partes.length>=2&&partes.length<=5){
   const definidas=partes.map(x=>x.trim().match(/^(?:en (?:este|esta|mi|nuestro|nuestra|el|la) [\p{L}]+ )?(?:una?|el|la) ([\p{L}]{2,28}) es (una? [\p{L} ]{2,96})$/u))
   if(definidas.every(Boolean)){
    const nuevas=definidas.map(([,tema,v])=>({tema,v}))
    if(nuevas.every(x=>extraer(x.v).verbo)&&new Set(nuevas.map(x=>n(x.tema))).size===nuevas.length){
     ejemplos=[...ejemplos.filter(y=>!nuevas.some(x=>n(x.tema)===n(y.tema))),...nuevas].slice(-20)
     return seguir('En este hilo distingo estos usos. '+nuevas.map(x=>'«'+x.tema+'» sirve para '+uso(extraer(x.v))+'.').join(' '),{opciones:nuevas.map(x=>x.tema)},'Tomé cada función de una definición distinta.')
    }
   }
  }
  if(anterior?.opciones&&/\b(?:cual|que (?:pido|elijo|uso|necesito|necesitaria|me sirve|me conviene))\b/.test(t)&&!/\b(?:no|nunca|ninguna|ninguno)\b/.test(t)){
   const vv=construir(perfil,typeof estado==='function'?estado():estado,[...ejemplos,...extras()],hechos)
   const pistas=new Set(t.split(' ').filter(x=>x.length>2))
   const acciones=[['mojo','mojado','mojada','mojados','humedo','humeda','secar'],['sucio','sucia','ensucio','limpiar'],['oscuro','oscuridad','iluminar'],['suelto','suelta','sujetar'],['desordenado','desorden','ordenar']]
   const opciones=anterior.opciones.map(x=>vv.get(key(x))).filter(Boolean).map(o=>resolver(vv,o)).filter(o=>o.verbo)
   const puntuar=o=>{
    const v=n(o.verbo)
    const p=acciones.some(a=>a.at(-1)===v&&a.some(x=>pistas.has(x)))||pistas.has(v)
    const b=key(o.objeto).split(' ').filter(x=>x.length>2&&pistas.has(x)).length
    return {o,p,b,valor:2*b+Number(p)}
   }
   const [a,b]=opciones.map(puntuar).sort((x,y)=>y.valor-x.valor)
   if(!a?.valor||a.valor===b?.valor)return seguir('Hay varias posibilidades. ¿Qué acción necesitas y sobre qué objeto?')
   const r=a.o,razon='Según tu ejemplo, «'+r.singular+'» sirve para '+uso(r)+'.'
   return seguir((a.p?'Elegiría ':'Si buscas '+uso(r)+', elegiría ')+cual(r)+r.singular+'. '+razon,r,razon)
  }
  const buscaRol=/\b(?:patron|analogia|relacion|estructura|abstr[a-z]+|esquema|comun)\b/.test(t)
  if((buscaRol||anterior?.patron)&&/\b(?:no|nunca|ni|jamas)\b/.test(t)){
   if(/\b(?:sirve|sirven|se usa|utiliza)\b/.test(t))return 'Una negación descarta un uso. Para asignar cada función necesito saber qué acción sí realiza cada objeto.'
   return null
  }
  if(buscaRol){
   const enunciados=partes.filter(s=>!/^¿?(?:que |qué |cu[aá]l |c[oó]mo |aplica |identifica |dime |encuentra |abstrae )/.test(s))
   const pares=enunciados.flatMap(s=>s.split(/\s+(?:y|pero|mientras que)\s+/)).map(ejemplo).filter(Boolean)
   if(pares.length>=2&&key(pares[0][1])!==key(pares[1][1])){
    const roles=pares.map(x=>({nombre:x[1],uso:x[2]}))
    return seguir('Veo una relación de objeto y función. '+roles.map(x=>cap(x.nombre)+' → '+x.uso+'.').join(' ')+' Puedo trasladar el patrón «algo sirve para realizar una acción» sin trasladar la acción concreta.',{patron:roles},'Comparé lo que nombraste con lo que se puede hacer en cada caso. El vínculo se conserva aunque cambien los objetos.')
   }
  }
  if(anterior?.patron){
   const e=partes.map(ejemplo).find(Boolean)
   const destino=texto.match(/(?:aplica(?:lo)?|transfiere|traslada|lleva|aplica ese patrón|aplica esa relación|aplica eso)(?: (?:el|ese|esa|la|mismo|misma|patr[oó]n|relaci[oó]n|esquema|analog[ií]a)){0,3} (?:al|a|con) ([\p{L} ]+)/u)
   if(e||destino){
    const nombre=e?e[1]:destino[1].trim(),f=construir(perfil,typeof estado==='function'?estado():estado,[...ejemplos,...extras()],hechos)
    const x=f.get(key(nombre))
    const y=x?resolver(f,x):null
    const accion=e?e[2]:y?.verbo?uso(y):null
    if(!accion)return seguir('Conozco el patrón, pero no sé qué hace «'+nombre+'». ¿Para qué sirve?')
    return seguir('En el nuevo caso, el objeto es «'+nombre+'» y su función es «'+accion+'». '+(e?'Tomé esa función de tu frase.':'Recuperé esa función de una definición.')+' Se conserva la relación objeto → función.',anterior)
   }
   if(/^(?:y |ahora )?(?:cual es el limite|donde (?:falla|se rompe)|que (?:no|limite))/.test(t))return seguir('La forma de la relación no basta para conocer la función de un objeto nuevo. Necesito una definición o una observación.')
  }
  let par=t.match(/^(?:que (?:tienen en comun|comparten)|en que se parecen|que (?:relacion|conexion|parecido) (?:hay|ves) entre|relaciona|conecta|compara|analogiafuncional67|asocia67|que une a|que relacion existe entre) (.+?) (?:y|con|e) (.+)$/)
  if(!par&&anterior?.singular&&/^(?:con|comparalo con|comparala con) /.test(t))par=['',anterior.singular,t.replace(/^(?:comparal[oa] )?con /,'')]
  const pregunta=t.match(/^(?:para que (?:me |nos )?(?:sirve|sirven|se usa|se usan|se utiliza|se utilizan|usas|usamos|utilizo|uso|utilizamos|utilizas|usarias|necesito|necesitamos)|que (?:funcion|uso) (?:tiene|tienen|cumple|cumplen)|cual es (?:el uso|la funcion) de|uso67|que hace|como (?:se usa|usarias|puedo usar|usas)) (.+)$/)
  const asocia=t.match(/^(?:asocia67|con que (?:asocias|relacionas|conectas)|que (?:palabras|ideas|conceptos) (?:asocias|relacionas) con|asocia|dame asociaciones (?:de|para)|que te recuerda) (.+)$/)
  const otro=t.match(/^(?:que significa[n]?|que (?:es|son)|explicame que (?:es|son)|que (?:entendiste|entiendes) (?:si|cuando) (?:te digo|digo)(?: que hay)?|define|que quiere decir|que es para ti) (.+)$/)
  let contar=t.match(/^(?:(?:si te digo que |si digo que |si )?(?:hay |tengo |encontre |vi |compre |llevo |traje |traigo |lleve |guarde |recibi |use |tome |agarre |necesito |pedi |tienes |habia |tenia |llegaron ))?(\w+) ([a-zñ]+)(?: que (?:entendiste|entiendes|son|significa|quiere decir|tengo|hay|llevo|compre|encontre|vi|traje|traigo|lleve|guarde|recibi|use|tome|agarre|necesito|pedi|tienes|habia|tenia|llegaron))(?: aqui| eso)?$/)
  if(!contar)contar=t.match(/^(?:(?:si |cuando )?(?:tengo|hay|uso|utilizo|compro)|que significa tener|que significa llevar) (\w+) ([a-zñ]+)$/)
  const eco=anterior?.personal&&n(q).match(/^y (?:los|las|el|la|una?) ([a-zñ]+)$/)
  const directo=t.match(/^(?:usa|utiliza|pon|mete|puedes usar|puedes utilizar|incluye|escribe) (?:la palabra )?(.+?) en una (?:oracion|frase|historia)(?: nueva)?$/)
  const seguimiento=anterior?.singular&&/^(?:(?:en )?(?:plural|singular)|(?:me )?(?:das|dame|ponme|otro|un|muestra|quiero) (?:otro |un )?ejemplo|(?:usalo|usala|ponla|ponlo|utilizalo|utilizala) en una (?:frase|oracion)(?: nueva)?|para que (?:sirve|se usa)|con que (?:lo |la )?asocias|que significa|que (?:es|hace)|que mas|otra frase)$/.test(t)
  let inversa=t.match(/^(?:que (?:objeto |herramienta |instrumento )?(?:me )?(?:sirve|puedo (?:usar|utilizar)) para|con que puedo|que usarias para) (.+)$/)
  const buscarPorUso=t.match(/^(?:que|cual) (?:objeto|cosa|instrumento|herramienta|dispositivo|invent[o]|aparato|palabra) ([a-zñ]+) (.+)$/)
  if(buscarPorUso&&sinonimos[buscarPorUso[1]])inversa=['',sinonimos[buscarPorUso[1]]+' '+buscarPorUso[2]]
  const analogia=t.match(/^si (.+?) (?:se usa|sirve) para (.+?) (?:entonces )?para que (?:se usa|sirve) (.+)$/)
  if(!par&&!pregunta&&!asocia&&!otro&&!contar&&!directo&&!eco&&!seguimiento&&!inversa&&!analogia)return null
  const m=construir(perfil,typeof estado==='function'?estado():estado,[...ejemplos,...extras()],hechos)
  if(anterior?.hipotesis)poner(m,anterior)
  const buscar=x=>{const a=m.get(key(solo(x)));return a?resolver(m,a):null}
  if(analogia){
   const a=buscar(analogia[1]),b=buscar(analogia[3])
   if(a&&b&&b.verbo&&a.verbo&&n(uso(a)).startsWith(analogia[2]))return seguir('La relación es objeto y función. '+cap(a.singular)+' sirve para '+uso(a)+'. '+cap(b.singular)+' sirve para '+uso(b)+'.',b,comparar(a,b))
   return null
  }
  if(par){
   const a=buscar(par[1]),b=buscar(par[2])
   if(a&&b&&(!/^(?:compara|conecta|relaciona) /.test(t)||a.personal||b.personal||q.startsWith('/'))){
    return seguir(comparar(a,b),{...b,par:true},'Consulté las definiciones y comparé la acción y su objeto. '+explicar(a)+' '+explicar(b))
   }
   if(q.startsWith('/')||/^que (?:relacion|conexion) (?:hay|ves) entre /.test(t)){
    const u=fichaCiencia(par[1]),v=fichaCiencia(par[2])
    if(u&&v){
     const ruta=catalogo60().camino(u,v,4)
     if(ruta.length)return 'En mis fichas encuentro esta relación. '+[u.nombre,...ruta.map(x=>x.hasta.nombre)].join(' → ')+'. '+ruta.map(x=>x.texto).filter(Boolean).join(' ')+' El enlace entre conceptos por sí solo no demuestra causalidad.'
    }
   }
   if(q.startsWith('/'))return 'Me falta una función o una conexión clara entre esos términos. Dame un ejemplo de uso de cada uno.'
   return null
  }
  if(inversa){
   const s=inversa[1],v=s.split(' ')[0]
   const candidatos=[...new Set(m.values())].map(f=>resolver(m,f)).filter(f=>n(f.verbo)===v)
   const mitad=s.split(' ').slice(1).filter(x=>x.length>2)
   const encontrados=candidatos.sort((a,b)=>Number(!!b.personal)-Number(!!a.personal)).filter(f=>!mitad.length||mitad.some(x=>n(f.objeto).split(' ').includes(x)))
   if(encontrados.length)return seguir('Para '+s+' consideraría '+encontrados.slice(0,4).map(f=>cual(f)+f.singular).join(' o ')+'.',encontrados[0],'Busqué una función compatible con «'+s+'». '+explicar(encontrados[0]))
  }
  let termino=solo((pregunta||asocia||otro||directo||eco)?.[1]||'')
  if(contar&&cantidad56(contar[1])!==null)termino=contar[1]+' '+contar[2]
  let qty=null
  const num=termino.match(/^(\w+) (.+)$/)
  if(num&&cantidad56(num[1])!==null&&!/^una?$/.test(num[1])){qty=cantidad56(num[1]);termino=num[2]}
  const f=seguimiento?buscar(anterior.singular):buscar(termino)
  if(!f){
   if(asocia||/^\/(?:asocia|uso)67/.test(q)){
    const x=fichaCiencia(termino)
    if(x)return x.nombre+' se relaciona con '+catalogo60().vecinos(x).slice(0,4).map(y=>y.nombre).join(', ')+'. '+x.explicacion
    if(q.startsWith('/'))return 'Todavía no tengo una asociación clara para ese término. Dime cómo lo usas.'
   }
   return null
  }
  const explicarOrigen=f.personal?'Usé tu definición de «'+f.singular+'», «'+f.def+'». '+explicar(f):'Usé una función habitual del objeto. '+explicar(f)
  const responder=r=>seguir(r,f,explicarOrigen)
  if(seguimiento&&/\b(?:singular|plural)\b/.test(t))return responder('En singular, «'+f.singular+'». En plural, «'+f.plural+'».')
  if(directo||seguimiento&&/ejemplo|frase|oracion/.test(t))return responder(frase(f))
  if(asocia||seguimiento&&/asocia|mas/.test(t))return responder(listar(f,m))
  if(qty!==null&&f.personal){
   const base=sustantivo56(f.clase)
   const significado=(base?(qty===1?base.baseSingular:base.basePlural):f.clase)
   return responder((f.hipotesis?'Dentro de ese supuesto, hablas de ':'Entiendo que hablas de ')+qty+' '+(qty===1?f.singular:f.plural)+'. '+(significado?'Por tu definición, '+(qty===1?'es ':'son ')+qty+' '+significado+'. ':'')+(f.verbo?'Cada '+f.singular+' sirve para '+uso(f)+'.':explicar(f)))
  }
  if(pregunta||eco||seguimiento)return responder(f.personal&&f.verbo&&key(termino)!==f.k&&termino?'Según tu definición, sirven para '+uso(f)+'.':explicar(f))
  if(otro&&f.personal&&key(termino)!==f.k)return responder('«'+f.plural+'» es el plural de «'+f.singular+'». '+explicarOrigen)
  if(otro&&f.personal&&f.verbo)return responder('Para ti, «'+f.singular+'» se refiere a '+f.def+'. '+explicar(f))
  if(otro&&!f.personal&&(/^(?:que significa|define|que quiere decir)\b/.test(t)||['analogia','patron','metafora','asociacion','abstraccion','sustantivo','adjetivo','verbo','contexto','imaginacion'].includes(f.k)))return responder(cap(f.nombre)+' pertenece a la categoría «'+f.clase+'» y se usa para '+uso(f)+'.')
  return null
 }
 function conceptos(){
  const mapa=construir(perfil,typeof estado==='function'?estado():estado,[...ejemplos,...extras()],hechos)
  return [...new Set(mapa.values())].map(x=>resolver(mapa,x))
 }
 return {turno,borrar,soltar,conceptos}
}
