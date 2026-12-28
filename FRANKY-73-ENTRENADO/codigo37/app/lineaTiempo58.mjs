// Reconstrucción efímera de transiciones. Una consulta se evalúa en el
// corte que pide, sin editar ni adelantar el estado del relato.
import {norm,limpio} from './lengua56.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'
import {admisible53} from './planes53.mjs'

const dias='lunes martes miércoles jueves viernes sábado domingo'.split(' ')
const dia=t=>dias.findIndex(d=>(' '+t+' ').includes(' '+norm(d)+' '))
const ord=t=>['primer','segund','tercer','cuart','quint','sext','septim','octav'].findIndex(o=>t.split(' ').some(x=>x.startsWith(o)))
const contiene=(t,x)=>!!x&&(' '+t+' ').includes(' '+x+' ')
const unica=xs=>xs.length===1?xs[0]:undefined
const hipotetico=/\b(?:si|quizas?|tal vez|supongo|supongamos|imagina|podria|habria|hubiera|creo que|parece que|es posible|probablemente|no|nunca)\b/
const articulo=/^(?:los?|las?|el|un|una|sus?|unos|unas) /
const sinArt=s=>s.replace(articulo,'')
const nombre=s=>/^\p{Lu}\p{Ll}+$/u.test(s)&&! /^(?:el|ella|ellos|ellas|al|luego|por|cuando|entonces|despues|en|finalmente|de|la|ese|esa|su|ayer|antes|hoy|tras|para|alli|ahora|esa|fue|ya|un|una|mas|tambien|cada|primero|y|a|durante|ambos)$/.test(norm(s))&&dia(norm(s))<0

// Un aplazamiento solicitado no se aplica hasta su confirmación.
function calendario(q,frases){
 if(!/\b(?:que dia|que fecha|cuando)\b/.test(q))return
 let fecha,pendiente,asunto
 for(const t of frases){
  const base=t.match(/\b(?:reservo|agendo|programo|concerto|fijo|planeo) (?:el |la |un |una )?(\w+).*? para (?:el )?(\w+)/)
  if(base&&dia(base[2])>=0){
   if(fecha!=null)return
   fecha=dia(base[2]);asunto=base[1]
  }
  if(fecha==null)continue
  const cambio=t.match(/\b(retras|aplaz|pospus|pospon|adelant|anticip)(?:o|ar|er|ieron|aron) .*?\b(\w+) dias?\b/)
  if(cambio){
   const n=cantidad56(cambio[2])
   if(!n||pendiente!=null)return
   pendiente=n*(/^(adelant|anticip)$/.test(cambio[1])?-1:1)
   if(/(?:o|aron|ieron)$/.test(cambio[0].split(' ')[0])){fecha+=pendiente;pendiente=null}
  }
  if(pendiente!=null&&/\b(?:confirmo|acepto|aprobo|confirmaron|aceptaron|aprobaron) (?:el cambio|la nueva fecha|el retraso|el aplazamiento)\b/.test(t)){
   fecha+=pendiente;pendiente=null
  }
  if(/\b(?:cancelo|anulo|rechazo|suspendio|reprogramo)\b/.test(t))return
 }
 if(fecha!=null&&pendiente==null&&contiene(q,asunto))return [dias[((fecha%7)+7)%7],'fecha inicial y cambios confirmados']
}

// Para ordenar personas se prueba que el rango sea único. No se admiten
// participantes implícitos ni empates sin resolver.
function orden(q,frases){
 if(!/^quien (?:llego|entro|salio|termino)\b/.test(q)||ord(q)<0)return
 const v=q.split(' ')[1],inf={llego:'llegar',entro:'entrar',salio:'salir',termino:'terminar'}[v]
 const plural=inf.slice(0,-1)+'ron'
 const grupo=unica(frases.filter(t=>contiene(t,plural)))
 if(!grupo)return
 const n=grupo.split(' ').map(cantidad56).find(x=>x>1)
 if(!n||n>8||ord(q)>=n)return
 const personas=new Set(),antes=[],extremos=[]
 for(const t of frases){
  const m=t.match(new RegExp('cuando '+v+' (\\w+) (\\w+) ya (?:estaba|habia '+inf.slice(0,-1)+'do)\\b'))
  if(m){personas.add(m[1]);personas.add(m[2]);antes.push([m[2],m[1]])}
  const a=t.match(new RegExp('(\\w+) '+v+' (antes|despues) (?:de|que) (\\w+)$'))
  if(a){personas.add(a[1]);personas.add(a[3]);antes.push(a[2]==='antes'?[a[1],a[3]]:[a[3],a[1]])}
  const e=t.match(new RegExp('(ultim[oa]|primer[oa]) en '+inf+' fue (\\w+)'))
  if(e){personas.add(e[2]);extremos.push([e[2],e[1].startsWith('prim')])}
 }
 if(personas.size!==n)return
 for(const [a,primero] of extremos)for(const b of personas)if(a!==b)antes.push(primero?[a,b]:[b,a])
 const opciones=new Set()
 function visitar(fila){
  if(fila.length===n)opciones.add(fila[ord(q)])
  for(const p of personas)if(!fila.includes(p)&&!antes.some(([a,b])=>b===p&&!fila.includes(a))&&opciones.size<2)visitar([...fila,p])
 }
 visitar([])
 const valor=unica([...opciones])
 if(valor)return [valor,'orden único de todos los participantes']
}

function intercambio(q,frases){
 const corte=ord(q)
 if(corte<0||!/^que \w+ (?:toco|uso|llevo|eligio|manejo|condujo|vistio) /.test(q))return
 let reparto,turno,clase
 for(const t of frases){
  const m=t.match(/\b(\w+) (toco|uso|llevo|eligio|manejo|condujo|vistio) (?:el|la|un|una) (\w+) y (\w+) (?:\2 )?(?:el|la|un|una) (\w+)$/)
  if(m&&contiene(q,m[2])&&ord(t)>=0){
   if(reparto||m[1]===m[4])return
   if(dia(q)>=0&&dia(q)!==dia(t))return
   reparto=new Map([[m[1],m[3]],[m[4],m[5]]]);turno=ord(t)
   clase=t.match(/\b(?:primer[ao]?|segund[ao]|tercer[ao]?) (\w+)/)?.[1]
  }else if(reparto&&/\b(?:intercambiaron|permutaron|cambiaron entre si)\b/.test(t)){
   if(ord(t)!==turno+1||!contiene(t,clase)||!contiene(t,q.split(' ')[1]+'s'))return
   const [[a,x],[b,y]]=reparto
   reparto.set(a,y);reparto.set(b,x);turno++
  }
  if(reparto&&turno===corte&&contiene(q,clase)){
   const quien=unica([...reparto.keys()].filter(x=>contiene(q,x)))
   if(quien)return [reparto.get(quien),'asignación por participante y turno']
  }
 }
}

function contenedor(q,frases){
 const pregunta=q.match(/^de que color era (?:el|la) (\w+) que (?:llevaba|contenia|guardaba|tenia) (?:el|la) (\w+)/)
 if(!pregunta)return
 const [,envase,obj]=pregunta,pares=[],atributos=new Map()
 let propietario
 for(const t of frases){
  const par=t.match(/\b(\w+) y (\w+) \w+ sus (\w+)\b/)
  if(par&&norm(sustantivo56(par[3])?.baseSingular)===envase)pares.push(par.slice(1,3))
  for(const [,p,color] of t.matchAll(/\b(?:la|el) de (\w+) era (?:de color )?(\w+)/g))atributos.set(p,color)
  const m=t.match(new RegExp('(?:metio|guardo|coloco|puso|dejo) (?:su|el|la) '+obj+' (?:dentro de|en) (?:la|el) '+envase+' de (\\w+)'))
  if(m)propietario=m[1]
  if(propietario&&/\b(?:saco|retiro|quito|traslado|movio|cambio|vacio|intercambiaron)\b/.test(t))return
 }
 if(!propietario)return
 let color=atributos.get(propietario),lectura
 if(!color&&pares.length===1&&pares[0].includes(propietario)){
  const femenino=pares[0].filter(p=>p.endsWith('a')),masculino=pares[0].filter(p=>p.endsWith('o')||p.endsWith('r'))
  if(femenino.length===1&&masculino.length===1){
   const p=femenino[0]===propietario?'ella':'el'
   color=atributos.get(p)
   lectura={pronombre:p==='el'?'él':p,referente:propietario}
  }
 }
 if(color)return [color,'propietario del recipiente y objeto contenido',lectura]
}

// Un traslado o entrega cierra el intervalo anterior. Mantener el historial
// evita confundir la última ubicación conocida con la pedida por la pregunta.
function transiciones(q,frases,nombres){
 const tiene=q.match(/^quien (?:tenia|llevaba|guardaba|tenia en su poder) (?:el|la|los|las) (\w+)/)
 const sitio=q.match(/^(?:en que \w+|donde) (?:estaba|quedo|se encontraba) (?:el|la|los|las) (\w+)/)
 const viaje=q.match(/^(?:en que \w+|donde) (?:estuvo|estaba|se encontraba) (\w+) (?:justo )?(antes|despues) de (?:ir|llegar|entrar) (?:a la |al |en la |en el )(\w+)/)
 if(!tiene&&!sitio&&!viaje)return
 const corte=dia(q),obj=(tiene||sitio)?.[1]
 const fin=/\b(?:al (?:terminar|acabar|finalizar|cerrar)|al final de|al cierre de|al final del|al cierre del)\b/.test(q)
 const ancla=q.match(/\b(antes|despues) de que (\w+) (?:la|lo|los|las) (?:recibiera|recibiese|recibio|tomara|aceptara)\b/)
 if(!viaje&&!ancla&&(!fin||corte<0))return
 const sucesos=[],lugares=[],tenedores=new Map(),alias=new Map()
 let fecha=-1,referente,activo
 for(const t of frases){
  const d=dia(t)
  if(d>=0){
   if(fin&&d>corte)break
   if(fecha>=0&&d<fecha)return
   fecha=d
  }
  const par=t.match(/\b(\w+) se (?:encontro|reunio|junto) con su (\w+) (\w+)/)
  if(par&&nombres.has(par[1])&&nombres.has(par[3])){
   const genero=par[2].endsWith('a')?'ella':par[2].endsWith('o')?'el':null
   if(genero){
    alias.set(genero,par[3])
    const otro=genero==='ella'?'el':'ella'
    if(par[1].endsWith(otro==='ella'?'a':'o'))alias.set(otro,par[1])
   }
  }
  for(const parte of t.split(' y ')){
   if(viaje){
    const m=parte.match(/\b(\w+) (?:fue|entro|llego|camino|estuvo|paso|corrio|se dirigio) (?:directamente )?(?:al |a la |en el |en la |por el |por la )(\w+)/)
    if(m&&(alias.get(m[1])||m[1])===viaje[1]&&nombres.has(viaje[1]))lugares.push(m[2])
    continue
   }
   const a=parte.match(/\b(dio|presto|entrego|paso|cedio|regalo|devolvio|dejo|guardo|colgo|metio|encontro|puso|coloco|deposito|saco|retiro|perdio|vendio|traslado)(?: (.+))?$/)
   const b=!a&&parte.match(/^(?:el|la|los|las|su|sus) (\w+) (?:en|sobre) (?:el|la) (\w+)/)
   if(b&&activo){
    sucesos.push({obj:b[1],lugar:b[2],fecha});referente=b[1]
    continue
   }
   if(!a)continue
   // Recuperar el sujeto antes del grupo de clíticos.
   const antes=parte.slice(0,a.index).trim().split(' ')
   const clitico=/^(lo|la|los|las)$/.test(antes.at(-1))?antes.pop():null
   if(/^(se|le)$/.test(antes.at(-1)))antes.pop()
   const sujeto=antes.at(-1)
   const verbo=a[1],resto=a[2]||''
   const expreso=resto.match(/^(?:el|la|los|las|su|sus|un|una) (\w+)/)
   if(expreso)referente=expreso[1]
   else if(!clitico||!referente)continue
   if(clitico){
    const sust=sustantivo56(referente)
    if(clitico.endsWith('s')!==referente.endsWith('s')||sust?.genero&&sust.genero!==(clitico.includes('a')?'f':'m'))return
   }
   const previo=tenedores.get(referente)
   if(nombres.has(sujeto))activo=sujeto
   else if(/^(?:ella|el)$/.test(sujeto))activo=previo?.destino
   else if(sujeto&& !/^(?:entonces|luego|despues|finalmente)$/.test(sujeto))activo=null
   const destino=resto.match(/(?:^| )a (?:su \w+ )?(\w+)/)?.[1]
   const entrega=destino&&nombres.has(destino)?destino:!destino&&verbo==='devolvio'&&previo&&previo.destino===activo?previo.origen:null
   const lugar=resto.match(/(?:^| )(?:en|sobre|dentro de) (?:el|la|un|una|su) (\w+)/)?.[1]
   if(entrega&&activo&&entrega!==activo&&/^(dio|presto|entrego|paso|cedio|regalo|devolvio|dejo|vendio)$/.test(verbo)){
    if(previo&&previo.destino!==activo)return
    const evento={obj:referente,origen:activo,destino:entrega,fecha}
    sucesos.push(evento);tenedores.set(referente,evento)
   }else if(lugar&&/^(dejo|guardo|colgo|metio|puso|coloco|deposito|traslado)$/.test(verbo)){
    sucesos.push({obj:referente,lugar,fecha})
   }else if(referente===obj&&verbo!=='encontro'){
    sucesos.push({obj,fecha});tenedores.delete(obj)
   }
  }
 }
 if(viaje){
  const i=lugares.indexOf(viaje[3])
  if(i<0||i!==lugares.lastIndexOf(viaje[3]))return
  const anterior=lugares[i+(viaje[2]==='antes'?-1:1)]
  if(anterior)return [anterior,'trayecto de la misma persona']
  return
 }
 const cambios=sucesos.filter(x=>x.obj===obj)
 if(ancla&&tiene){
  const e=unica(cambios.filter(x=>x.destino===ancla[2]&&(corte<0||x.fecha===corte)))
  if(e)return [ancla[1]==='antes'?e.origen:e.destino,'entrega única y dirección temporal']
 }else if(fin&&fecha===corte){
  const ultimo=cambios.at(-1)
  if(ultimo?.fecha!==corte)return
  const valor=sitio?ultimo.lugar:ultimo.destino
  if(valor)return [valor,'último cambio del objeto al cierre del día']
 }
}

export function interpretarLineaTiempo58(q,{intercambios=[]}={}){
 if(!admisible53(q)||hipotetico.test(norm(q)))return []
 const fuentes=intercambios.slice(-12).filter(s=>admisible53(s)&&!s.startsWith('/')&&!/[¿?]/.test(s)&&norm(s)!==norm(q)&&!hipotetico.test(norm(s)))
 const frases=fuentes.flatMap(s=>s.split(/[.!;]+/).map(norm).filter(Boolean))
 const originales=new Map(),nombres=new Set()
 for(const f of fuentes)for(const palabra of limpio(f).split(' ')){
  originales.set(norm(palabra),palabra)
  if(nombre(palabra))nombres.add(norm(palabra))
 }
 const n=norm(q)
 const propuesta=calendario(n,frases)||orden(n,frases)||intercambio(n,frases)||contenedor(n,frases)||transiciones(n,frases,nombres)
 if(!propuesta)return []
 const [valor,criterio,lectura]=propuesta
 const texto=originales.get(norm(valor))||valor
 const matiz=lectura?', si «'+lectura.pronombre+'» se refiere a '+originales.get(lectura.referente):''
 return [{tipo:'relato',clave:'secuencia '+norm(texto),respuesta:texto[0].toUpperCase()+texto.slice(1)+matiz+'.',fuentes,criterios:[criterio],verificado:true}]
}
