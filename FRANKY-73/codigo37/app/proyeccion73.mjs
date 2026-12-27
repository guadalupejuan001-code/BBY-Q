// Unificación local. La forma compartida propone un predicado, no una respuesta.
// El resto de la pregunta debe ligarse en la misma proposición y en su papel.
import {articulo,grupo,negacion,mental,correccion} from './semlexico72.mjs'
import {texto,hay} from './creenciasBase73.mjs'

const prep=grupo('a al ante bajo con contra de del desde durante en entre hacia hasta mediante para por sobre tras')
const marca=x=>x.k==='al'?'a':x.k==='del'?'de':x.k
const determinante=grupo('el la los las un una unas unos')
const directo=grupo('lo la los las')
const clitico=grupo('me te se le les nos os lo la las los')
const personas=grupo('yo tu nosotros nosotras vosotros vosotras')
const indeterminado=grupo('algo alguno alguien cualquiera alguna algunos algunas unos unas otro otra otros otras nadie nada ello ella ellos ellas eso esto aquello alli aqui ahi')
const variable=grupo('que cual cuales quien quienes donde adonde cuando como')
const modalidad=grupo('si entonces salvo excepto cuando siempre segun conforme aunque mientras o u quiza quizas probablemente posiblemente tal acaso aparentemente supuestamente ojala puede podria parece serian seria hubiera hubiese habria ejemplo hipotesis rumor plan caso condicion condicionada condicionado hipoteticamente hipotetico falso falsa dudoso dudosa creo dudo imagino supongo sospecho deseo quiero ignoro desconozco imagina supongamos imaginemos luego despues antes ahora')
const intencion=grupo('planear planificar intentar prometer querer desear esperar pretender pensar suponer imaginar sospechar creer opinar dudar decir negar poder deber proponer')
const noDato=new Set([...modalidad,...mental,...correccion,...indeterminado,...grupo('y e pero sino ni que como porque pues quien quienes cual cuales donde adonde cada todo todos todas algun ninguna')])
const funcional=new Set([...noDato,...articulo,...clitico,...prep,...personas,...negacion,...variable])
const locativo=grupo('en sobre bajo entre ante')
const direccion=grupo('a hacia hasta')
const propio=x=>x&&/^\p{Lu}/u.test(x.t)
const literal=x=>x.t.toLowerCase()
const clave=xs=>xs.map(literal).join(' ')
const igual=(a,b)=>a.length===b.length&&clave(a)===clave(b)
const futura=x=>x.forma?.tiempo==='futuro'||/[aei]r(?:é|ás|á|emos|éis|án|ía|ías|ían|íamos|íais)$/u.test(literal(x))
const descartable=xs=>hay(xs,noDato)||xs.some((x,i)=>
 intencion.has(x.v)||!propio(x)&&futura(x)||x.k==='mañana'&&xs[i-1]?.k!=='la'||
 x.v==='ir'&&xs[i+1]?.k==='a'&&/[aei]r$/u.test(xs[i+2]?.k??'')||
 x.k==='haber'&&xs[i-1]?.k==='de')
const esRelacion=x=>!funcional.has(x.k)&&x.n===null&&!propio(x)&&
 (x.forma||!x.v&&/\p{L}[aeiouáéíóúns]$/u.test(x.t))

// Una preposición conserva su función al cambiar de lado del verbo.
// «de» interior permanece en el nombre, incluidos modificadores y propietarios.
function grupos(xs,corte=-1){
 const r=[]
 let g
 for(const [i,x] of xs.entries()){
  const de=marca(x)==='de'&&g?.xs.length
  const nuevo=prep.has(x.k)&&!de&&!(g?.art&&!g.xs.length)
  const separa=g?.xs.length&&!de&&marca(g.xs.at(-1))!=='de'&&
   (articulo.has(x.k)||personas.has(x.k)||propio(x)&&!propio(g.xs.at(-1))&&!articulo.has(g.xs.at(-1).k))
  if(!g||nuevo||separa||i===corte){
   if(g&&!g.xs.length)return null
   g={p:nuevo?marca(x):'',xs:[],art:''}
   r.push(g)
   if(nuevo)continue
  }
  if(!g.xs.length&&determinante.has(x.k)){g.art=x.k;continue}
  g.xs.push(x)
 }
 if(r.some(g=>!g.xs.length||marca(g.xs.at(-1))==='de'||g.xs.length>10))return null
 return r
}

function marco(iz,verbo,der,hueco='',corte=-1){
 let objetoAntes=false
 const pronombres=[]
 while(iz.length&&clitico.has(iz.at(-1).k)){
  const x=iz.at(-1)
  if(directo.has(x.k))objetoAntes=true
  else pronombres.unshift(x.k)
  iz=iz.slice(0,-1)
 }
 const a=grupos(iz,corte),b=grupos(der)
 if(!a||!b)return null
 const m=new Map()
 const invertido=b.filter(g=>!g.p)
 if(!a.some(g=>!g.p)&&invertido.length===2&&invertido[0].art&&propio(invertido[1].xs[0])){
  // Dos grupos nominales tras el verbo, uno con determinante y otro propio.
  if(!ligar('sujeto',invertido[1].xs))return null
  b.splice(b.indexOf(invertido[1]),1)
 }
 function ligar(p,xs){
  if(p===hueco||m.has(p))return false
  m.set(p,xs)
  return true
 }
 const persona=verbo.forma?.persona
 const implicito=persona===1||persona===2
 for(const {p,xs} of a){
  if(!ligar(p||(objetoAntes?'objeto':'sujeto'),xs))return null
 }
 if(objetoAntes&&!m.has('objeto'))return null
 if(implicito){
  const pospuesto=b.find(g=>!g.p&&g.xs.length===1&&personas.has(g.xs[0].k))
  if(pospuesto){
   if(!ligar('sujeto',pospuesto.xs))return null
   b.splice(b.indexOf(pospuesto),1)
  }
  const sujeto=m.get('sujeto')
  if(sujeto){
   const pronominal=verbo.forma.numero==='plural'?
    (persona===1?['nosotros','nosotras']:['vosotros','vosotras']):[persona===1?'yo':'tu']
   if(sujeto.length!==1||!pronominal.includes(sujeto[0].k))return null
   m.delete('sujeto')
  }
 }else if(personas.has(m.get('sujeto')?.[0].k)&&persona===3)return null
 for(const {p,xs} of b){
  const sujeto=!implicito&&!m.has('sujeto')&&hueco!=='sujeto'
  if(!ligar(p||(sujeto?'sujeto':'objeto'),xs))return null
 }
 if(!implicito&&hueco!=='sujeto'&&!m.has('sujeto'))return null
 if(implicito&&hueco==='sujeto')return null
 // «le» es opcional con un destinatario expreso. Los demás clíticos
 // distinguen relaciones o interlocutores que no se pueden intercambiar.
 const pr=pronombres.filter(k=>!((m.has('a')||hueco==='a')&&(k==='le'||k==='les')))
 return {m,pr:pr.join(' '),implicito,grupos:[...a,...b]}
}

function* preguntas(q){
 const i=q.findIndex(x=>variable.has(x.k))
 if(i<0)return
 const p=i&&prep.has(q[i-1].k)?marca(q[i-1]):''
 const inicio=q.slice(0,i-Number(!!p))
 const interrogativo=q[i].k
 const quien=interrogativo==='quien'||interrogativo==='quienes'
 const donde=interrogativo==='donde'||interrogativo==='adonde'
 // Sin una relación temporal o modal inequívoca no se puede elegir un
 // complemento arbitrario para cuándo o cómo.
 if(['cuando','como'].includes(interrogativo))return
 for(let j=i+1;j<q.length;j++){
  const v=q[j]
  if(!esRelacion(v))continue
  const iz=q.slice(i+1,j)
  let tipo=[]
  if(!quien&&!donde&&iz.length&&!funcional.has(iz[0].k)&&!propio(iz[0]))tipo=iz.splice(0,1)
  const antes=inicio.concat(iz),despues=q.slice(j+1)
  if(descartable([...antes,...despues,v]))continue
  const roles=p?[p]:donde?(interrogativo==='donde'?locativo:direccion):quien?['sujeto']:['objeto']
  for(const rol of roles){
   // El atributo de una cópula no es un objeto directo ni acredita una clase.
   if(rol==='objeto'&&['ser','estar'].includes(v.v))continue
   const r=marco(antes,v,despues,rol)
   if(!r||!r.m.size&&!r.implicito)continue
   yield {...r,rol,v,tipo,quien}
  }
 }
}

// Una declaración de clase aporta una segunda premisa. No se infiere la
// clase por la forma del sustantivo ni por la frecuencia del verbo.
function registrarClase(xs,f,neg,clases){
 const i=xs.findIndex(t=>t.k==='es'||t.k==='son')
 if(i<1||i>=xs.length-1)return
 const iz=grupos(xs.slice(0,i)),der=grupos(xs.slice(i+1))
 if(iz?.length!==1||der?.length!==1||iz[0].p||der[0].p||der[0].xs.length!==1)return
 const k=clave(iz[0].xs)+'|'+clave(der[0].xs)
 if(neg)clases.set(k,null)
 else if(!clases.has(k))clases.set(k,f)
}

function proyectar(p,h,clases){
 if(p.pr!==h.pr)return null
 for(const [k,xs] of p.m){
  if(!h.m.has(k)||!igual(xs,h.m.get(k)))return null
 }
 const valor=h.m.get(p.rol)
 if(!valor||hay(valor,indeterminado))return null
 if(p.quien&&valor[0].n!==null)return null
 if(!p.tipo.length)return {valor}
 // Una clase explícita se liga al núcleo de ese mismo argumento. Una
 // propiedad que no consta en la proposición no licencia una respuesta.
 if(valor.length>1&&igual(p.tipo,valor.slice(0,1)))return {valor:valor.slice(1)}
 const clase=clases.get(clave(valor)+'|'+clave(p.tipo))
 if(clase)return {valor,clase}
 const g=h.grupos.find(g=>g.xs===valor)
 if(p.tipo[0].k==='hora'&&p.rol==='a'&&['la','las'].includes(g?.art)&&
    valor[0].n!==null&&valor[0].n>=0&&valor[0].n<24&&
    (valor.length===1||valor.length===4&&valor[1].k==='de'&&valor[2].k==='la'&&
     ['mañana','tarde','noche','madrugada'].includes(valor[3].k)))return {valor}
 return null
}

export function proyeccion73(filas,q,{leer,prueba}){
 if(!filas.length||filas.length>24||q.length>48||hay(q,negacion))return null
 const ps=[...preguntas(q)]
 if(!ps.length||ps.length>24)return null
 const datos=new Map(),fuentes=new Set(),negados=new Set(),clases=new Map(),hechos=[]
 let presupuesto=64
 for(const f of filas){
  if(f.s.length>1200)return null
  const todo=leer(f.s)
  if(todo.length>=96)return null
  if(descartable(todo)||/[«»"“”¿?:]/u.test(f.s))continue
  if(f.s.includes(',')&&(!prep.has(todo[0]?.k)||f.s.split(',').length!==2))continue
  for(const parte of f.s.split(';')){
   if(--presupuesto<0)return null
   const xs=leer(parte)
   const neg=hay(xs,negacion)
   const a=xs.filter(x=>!negacion.has(x.k))
   registrarClase(a,f,neg,clases)
   const corte=parte.includes(',')?leer(parte.split(',')[0]).filter(x=>!negacion.has(x.k)).length:-1
   hechos.push({a,f,neg,corte})
  }
 }
 for(const {a,f,neg,corte} of hechos){
  for(const p of ps){
   const i=a.findIndex(x=>literal(x)===literal(p.v))
   if(i<0||a.some((x,j)=>i!==j&&literal(x)===literal(p.v)))continue
   const h=marco(a.slice(0,i),a[i],a.slice(i+1),'',corte)
   if(!h)continue
   const r=proyectar(p,h,clases)
   if(!r)continue
   const {valor,clase}=r
   const id=clave(valor)
   if(neg){negados.add(id);continue}
   datos.set(id,texto(valor))
   fuentes.add(f)
   if(clase)fuentes.add(clase)
  }
 }
 if(datos.size!==1)return null
 const [[id,valor]]=datos
 // Una descripción en primera persona exige cambiar de perspectiva.
 // El lector autobiográfico conserva los papeles del narrador y del oyente.
 if(negados.has(id)||leer(valor).some(t=>['mi','mis','yo','nosotros','nosotras','nuestro','nuestra','tu','tus'].includes(t.k)))return null
 return prueba(filas.filter(f=>fuentes.has(f)),'unificación de argumentos',valor,.67)
}
