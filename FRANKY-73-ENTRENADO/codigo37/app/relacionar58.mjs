// Relaciones de alcance local. Solo se devuelve el dato de una cadena de
// evidencias que conserva su referente y que no presenta alternativas.
import {admisible53} from './planes53.mjs'
import {norm,limpio} from './lengua56.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'

const dias='lunes martes miércoles jueves viernes sábado domingo'.split(' ')
const relativos=new Map([['anteayer',-2],['ayer',-1],['hoy',0],['mañana',1],['pasado mañana',2]])
const semana=d=>((d%7)+7)%7
const indice=s=>dias.findIndex(x=>norm(x)===s)
const objeto=s=>s.replace(/^(?:el|la|los|las|un|una|unos|unas|mi|mis) /,'')
const inseguro=/\b(?:si|imagina|quizas?|a lo mejor|tal vez|supongamos|podria|hubiera|creo que|parece que|puede que|habria|seguramente)\b/
const negacion=/\b(?:no|nunca|tampoco|ni)\b/
const desacuerdo={duda:'Tengo pistas incompatibles. ¿Qué dato debería usar?',bloquear:true}
function resultado(valor,filas,criterio,clave='vinculo '+norm(valor)){
 return {tipo:'relato',respuesta:valor[0].toUpperCase()+valor.slice(1)+'.',clave,
  fuentes:[...new Set(filas.map(f=>f.original))],criterios:[criterio],verificado:true}
}
function autor(q,filas){
 const p=q.match(/^quien (\w+) (.+)$/)
 if(!p)return
 const grupos=[['preparo','elaboro','hizo'],['escribio','redacto'],['reparo','arreglo'],['adquirio','compro'],['inicio','comenzo','empezo'],['finalizo','termino','acabo'],['observo','miro']]
 const grupo=grupos.find(g=>g.includes(p[1]))
 if(!grupo)return
 const datos=[]
 for(const f of filas){
  const m=f.t.match(/^(\w+) (\w+) (.+)$/)
  if(!m||!grupo.includes(m[2])||objeto(m[3])!==objeto(p[2]))continue
  const actor=limpio(f.original).split(' ')[0]
  if(!/^\p{Lu}\p{Ll}+$/u.test(actor)||/^(ella|el|ayer|hoy|yo|usted|tu|alguien|nadie|quien|se|luego)$/.test(m[1]))continue
  datos.push({actor,f,verbo:m[2]})
 }
 if(!datos.some(x=>x.verbo!==p[1]))return
 if(new Set(datos.map(x=>norm(x.actor))).size!==1)return desacuerdo
 return resultado(datos[0].actor,datos.map(x=>x.f),'acciones equivalentes sobre el mismo objeto','actor:'+norm(datos[0].actor))
}

function fecha(q,filas){
 const p=q.match(/^(?:para )?(?:que dia(?: de la semana)?|cuando) (.+)$/)
 if(!p)return
 const accion=p[1],evento=accion.match(/^(?:se (?:jugo|celebro|realizo|disputo|hizo|llevo a cabo)|fue|sera|quedo|es) (?:el|la) (.+)$/)?.[1]
 const anclas=[],pruebas=[]
 let dia,tema,genero,cambio=false
 for(const f of filas){
  const s=f.t
  const a=s.match(/^(hoy|ayer|anteayer|mañana|pasado mañana) (?:es|fue|era|sera) (?:el )?(\w+)$/)
  if(a&&indice(a[2])!==-1)anclas.push({hoy:semana(indice(a[2])-relativos.get(a[1])),f})
  const r=s.match(/^(pasado mañana|mañana|hoy|ayer|anteayer) (.+)$/)
  if(r&&r[2]===accion){
   if(new Set(anclas.map(x=>x.hoy)).size!==1)return
   const d=semana(anclas[0].hoy+relativos.get(r[1]))
   if(dia!=null&&dia!==d)return desacuerdo
   dia=d;pruebas.push(anclas[0].f,f)
  }
  if(!evento)continue
  const fijo=s.match(/^(?:el|la) (.+?) (?:fue|es|sera|iba a ser|se (?:celebro|realizo|jugo|disputo)|quedo para) (?:el )?(\w+)$/)
  if(fijo){
   tema=fijo[1];genero=s.startsWith("la ")?"la":"lo"
   if(tema!==evento||indice(fijo[2])<0)continue
   if(dia!=null&&dia!==indice(fijo[2]))return desacuerdo
   dia=indice(fijo[2]);pruebas.push(f)
   cambio=s.includes('iba a ser')
   continue
  }
  if(tema!==evento||dia==null)continue
  if(/\b(?:cancelaron|anularon|suspendieron|cancelo|anulo|suspendio)\b/.test(s))return
  const ajuste=s.match(/^(?:luego |despues |entonces )?(?:lo|la) (?:cambiaron|pasaron|trasladaron|movieron|aplazaron|adelantaron|pospusieron|retrasaron) (.+)$/)
  if(!ajuste)continue
  if(!(' '+s+' ').includes(' '+genero+' '))return
  const nueva=ajuste[1].match(/^(?:para |a |al )?(?:el )?(\w+)$/)
  const delta=ajuste[1].match(/^(\w+) dias?(?: (mas tarde|despues|antes|mas temprano))?$/)
  if(nueva&&indice(nueva[1])>=0)dia=indice(nueva[1])
  else if(delta){
   const n=cantidad56(delta[1])
   const signo=delta[2]?(/^(?:antes|mas temprano)$/.test(delta[2])?-1:1):s.includes('adelantaron')?-1:/\b(?:retrasaron|pospusieron|aplazaron)\b/.test(s)?1:0
   if(!n||!signo)return
   dia=semana(dia+signo*(n%7))
  }else return
  cambio=false;pruebas.push(f)
 }
 if(dia!=null&&!cambio)return resultado(dias[dia],pruebas,'referencia de fecha y desplazamiento semanal')
}

function donde(q,filas){
 const p=q.match(/^(donde|en que \w+(?: de la \w+)?) (?:esta|estan|quedo|quedaron|se encuentra|se encuentran) (.+)$/)
 if(!p)return
 // Si se corrige una ubicación omitiendo el sujeto, el relato ya ha
 // resuelto esa elipsis. No recuperar una instantánea anterior del texto.
 if(filas.some(f=>/^(?:(?:perdon|corrijo|me equivoque|rectifico|en realidad) )*(?:esta|estan|se encuentra|se encuentran) (?:en|dentro de) /u.test(f.t)))return
 const mapa=new Map()
 for(const f of filas){
  if(/\b(?:saco|saque|retiro|retire|vacio|vacie|perdi|perdio|movi|movio|traslade|traslado)\b/.test(f.t)){mapa.clear();continue}
  const estado=f.t.match(/^(.+?) (?:esta|estan|se encuentra|se encuentran) (?:en|dentro de) (.+)$/)
  const accion=f.t.match(/^(?:\w+ )?(?:guarde|guardo|puse|puso|coloque|coloco|deje|dejo|meti|metio) (.+?) (?:en|dentro de) (.+)$/)
  const m=estado||accion
  if(!m)continue
  const id=objeto(m[1]),previo=mapa.get(id)
  if(estado&&previo&&objeto(previo.destino)!==objeto(m[2]))mapa.set(id,{conflicto:true})
  else mapa.set(id,{destino:m[2],f})
 }
 const vistos=new Set(),ruta=[]
 let nodo=objeto(p[2]),destino
 while(mapa.has(nodo)){
  if(vistos.has(nodo))return
  vistos.add(nodo)
  const e=mapa.get(nodo)
  if(e.conflicto)return desacuerdo
  ruta.push(e.f)
  destino=e.destino;nodo=objeto(destino)
 }
 if(!ruta.length||p[1]!=='donde'&&ruta.length<2)return
 if(/\b(?:cuarto|habitacion|estancia)\b/.test(p[1])&&!/^(?:sala|salon|habitacion|recamara|baño|dormitorio|cuarto|cocina|comedor|estudio|oficina|despacho|biblioteca|sotano|atico|garaje|cochera|vestibulo|lavadero|despensa)\b/.test(nodo))return
 const ultimo=limpio(ruta.at(-1).original).replace(/\bdel /g,'de el ').split(' ').slice(-destino.split(' ').length).join(' ')
 return resultado('En '+ultimo,ruta,'ubicación del objeto y cadena de contención')
}

function posesion(q,filas){
 const p=q.match(/^quien (?:tiene|lleva|guarda) (?:ahora )?(.+?)(?: ahora)?$/)
 if(!p)return
 const tema=objeto(p[1]),sust=sustantivo56(tema)
 if(!sust)return
 let foco,destino
 const ruta=[]
 for(const f of filas){
  const toma=f.t.match(/^\w+ (?:recogio|tomo|compro|encontro|recibio|tenia|agarro|adquirio) (.+)$/)
  if(toma){
   foco=objeto(toma[1])
   if(foco===tema){ruta.length=0;ruta.push(f);destino=null}
   continue
  }
  const pasa=f.t.match(/^(?:\w+ )?se (lo|la|los|las) (?:dio|entrego|paso|presto|cedio|regalo|vendio) a (\w+)$/)
  if(!pasa||foco!==tema){foco=null;destino=null;continue}
  if((sust.numero==='plural')!==pasa[1].endsWith('s')||sust.genero&&sust.genero!==(pasa[1].includes('a')?'f':'m'))return
  destino=limpio(f.original).split(' ').at(-1)
  if(!/^\p{Lu}\p{Ll}+$/u.test(destino))return
  ruta.push(f)
 }
 if(destino)return resultado(destino,ruta,'objeto concordante y destinatario de la entrega')
}

export function interpretarRelaciones58(q,{intercambios=[]}={}){
 if(!admisible53(q))return []
 const n=norm(q)
 if(inseguro.test(n)||negacion.test(n))return []
 const filas=[]
 for(const s of intercambios.slice(-12)){
  if(!admisible53(s)||s.startsWith('/')||/[¿?]/.test(s)||norm(s)===n||inseguro.test(norm(s)))continue
  for(const original of s.split(/[.!;]+/).map(x=>x.trim()).filter(Boolean)){
   const t=norm(original).replace(/\bdentro del /g,"dentro de el ")
   if(negacion.test(t)){filas.length=0;continue}
   filas.push({original,t})
  }
 }
 const r=autor(n,filas)||fecha(n,filas)||donde(n,filas)||posesion(n,filas)
 return r?[r]:[]
}
