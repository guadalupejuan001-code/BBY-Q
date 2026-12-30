// Gramática local para relaciones con dos argumentos. Los predicados y
// valores del relato son símbolos, no forman parte de un catálogo de mundos.
import {analizarVerbo56,participio56,conjugar56} from './verbos56.mjs'
import {raiz59} from './indice59.mjs'

const grupo=s=>new Set(s.split(' '))
const art=grupo('el la los las un una unos unas')
const ind=grupo('un una')
const cuant=grupo('cada todo toda todos todas cualquier ningun ninguna')
const relativo=grupo('quien quienes')
const prep=grupo('a al ante hacia en con contra por para de del sobre desde hasta bajo')
const personal=grupo('a al')
const clitico=grupo('la lo las los le les')
const pronombre=grupo('este esta ese esa aquel aquella el ella mismo misma')
const operador=grupo('no nunca se ya siempre tambien solo solamente')
const restriccion=grupo('si cuando entonces que pero o , ;')
const generico=grupo('alguien algo cualquiera quien quienes')
const intransitivo=grupo('salir venir llegar caer aparecer ~germina nacer sonar surgir entrar brillar bajar subir vencer')
const formaDe=v=>conjugar56(v,'presente',3,'singular')
const acciones=new Map([['sonido','sonar'],['salto','saltar'],['giro','girar'],['brillo','brillar'],['viaje','viajar']])
const n=s=>s.toLowerCase().normalize('NFC').replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
const normaV=t=>t.v||'~'+t.k.replace(/([ae])n$/,'$1')
const mayus=x=>x&&/^\p{Lu}/u.test(x.t)
const letra=x=>x&&/^[A-Z]$/.test(x.t)
const llano=x=>x&&!(art.has(x.k)||cuant.has(x.k)||prep.has(x.k)||operador.has(x.k)||restriccion.has(x.k)||conj(x))
const conj=x=>x.k==='y'&&x.t!=='Y'
const visible=a=>a.map(x=>x.t).join(' ')
const clave=a=>a.map(x=>x.k).join(' ')
const corto=a=>art.has(a[0]?.k)&&a[0].t!=='él'?a.slice(1):a
const rasgo=a=>a.map(x=>raiz59(x.k)).join(' ')
const dividir=(a,fn)=>a.reduce((r,x,i)=>{if(fn(x,i))r.push([]);else r.at(-1).push(x);return r},[[]])
const atomo=(s,p,o='',neg=false,v=p)=>({s,p,o,neg,v})
const tipo=(s,o,neg=false)=>atomo(s,'ser',o,neg,'es')
const abstracto=x=>x?.startsWith('?')
const lexema=x=>llano(x)&&!mayus(x)&&/^[a-zñ]{2,}[ea]n?$/.test(x.k)
const forma=t=>analizarVerbo56(t).find(x=>x.persona===3&&['presente','futuro'].includes(x.tiempo))?.lema
function tokens(s){
 return (s.normalize('NFC').match(/[\p{L}\p{N}]+(?:[-_][\p{L}\p{N}]+)*|[,;:]/gu)??[]).map(t=>({t,k:n(t),v:forma(t)}))
}
function posicion(a,implicito=false,desde=0){
 const libre=(x,i)=>{
  if(i<desde||!x||(!i&&!implicito)||!llano(x)&&x.k!=='esta')return false
  if(i>0&&(art.has(a[i-1].k)||cuant.has(a[i-1].k)||prep.has(a[i-1].k)&&a[i-1].t!=='A'))return false
  if(mayus(x)&&i>0||!i&&mayus(x)&&a[i+1]?.v)return false
  return true
 }
 const j=a.findIndex((x,i)=>x.v&&libre(x,i)&&!(lexema(a[i+1])&&art.has(a[i+2]?.k)&&i>1&&art.has(a[i-2]?.k)))
 if(j>=0){
  if(j>0&&!desde&&implicito&&lexema(a[0])&&(art.has(a[1]?.k)||prep.has(a[1]?.k)))return 0
  return j
 }
 // Sin entrada en la morfología, sólo admitir el hueco verbal entre grupos
 // nominales o después de una marca explícita de sujeto tácito.
 return a.findIndex((x,i)=>libre(x,i)&&lexema(x)&&
  (!i||i===a.length-1||mayus(a[i+1])||prep.has(a[i+1]?.k)||art.has(a[i+1]?.k)||
   i===a.length-2||!desde&&prep.has(a[i+2]?.k)||operador.has(a[i-1]?.k)))
}
function predicado(v,se,arr){
 let p=normaV(v),a=arr
 if(p==='estar'||se&&p==='volver')p='ser'
 if(p==='~posee')p='tener'
 if(prep.has(a[0]?.k)&&a[0].t!=='A'){
  const k=a[0].k
  if(!personal.has(k))p+=' '+(k==='del'?'de':k)
  a=a.slice(1)
 }
 return {p,a}
}

export function compilarInferencia73(filas){
 const hechos=[],reglas=[],etiquetas=new Map(),verbos=new Set()
 let anterior=null,ambigua=null
 function nombrar(a,clase=false){
  const b=corto(a)
  const k=clase?rasgo(b):clave(b)
  if(k&&(!etiquetas.has(k)||k===clave(b)))etiquetas.set(k,visible(b))
  return k
 }
 function vinculo(a,c){
  const b=corto(a),k=clave(b)
  if(!c.regla)return ''
  if(a.length===1&&c.letras.has(a[0].t))return '?'+a[0].t
  if(generico.has(k))return '?s'
  if(c.roles.has(k))return c.roles.get(k)
  if(['primero','primera'].includes(k))return c.primero
  if(['segundo','segunda'].includes(k))return c.otro
  if(b.length===1&&pronombre.has(k))return c.otro||c.s
  return ''
 }
 function rol(a,c,condicion,esSujeto){
  if(!a.length)return ''
  const ligado=vinculo(a,c)
  if(ligado)return ligado
  // Los indefinidos del antecedente crean una variable con restricción
  // de clase. «Un X» como complemento literal sólo se cuantifica si una
  // mención posterior lo recupera como argumento.
  const b=corto(a),k=clave(b)
  if(condicion&&ind.has(a[0].k)&&b.length&&
    (esSujeto||c.repetidos.has(k))){
   const s='?r'+c.roles.size
   c.roles.set(k,s)
   c.si.push(tipo(s,nombrar(b,true)))
   return s
  }
  return nombrar(a)
 }
 function clase(a,c){
  const b=corto(a)
  if(!b.length||b.length>6)return false
  c.s='?s'
  c.primero=c.s
  c.roles.set(clave(b.slice(0,1)),c.s)
  c.si.push(tipo(c.s,nombrar(b.slice(0,1),true)))
  if(b.length===1)return true
  const k=b[1].k
  if(['con','sin','de','del','en'].includes(k)){
   if(!b[2])return false
   c.si.push(atomo(c.s,k==='con'||k==='sin'?'@con':'ser '+(k==='del'?'de':k),nombrar(b.slice(2)),k==='sin',k==='con'||k==='sin'?'tiene':'es '+k))
  }else if(b.length===2)c.si.push(tipo(c.s,nombrar(b.slice(1),true)))
  else return false
  return true
 }
 function enunciado(a,c,condicion=false,nominal=false){
  if(!a.length)return null
  if(a[0].k==='solo')a=a.slice(1)
  const antes=condicion?anterior?.condicion:anterior?.efecto
  const posClitico=antes?.o?a.findIndex((x,i)=>clitico.has(x.k)&&
    (a[i+1]?.v||x.k==='lo'&&lexema(a[i+1]))&&!a[i+2]?.v):-1
  const cl=posClitico>=0
  if(cl)a=a.filter((_,i)=>i!==posClitico)
  if(a.length===3&&a[0].v==='ser'&&a[0].k==='es'&&!art.has(a[1].k))return tipo(nombrar(a.slice(1,2)),nombrar(a.slice(2),true))
  const puedeOmitir=!!(c.s||antes||a[0]?.v&&art.has(a[1]?.k)||operador.has(a[0]?.k))
  let j=posicion(a,puedeOmitir)
  if(nominal&&a.length===2&&!a[1].v&&!a[0].v)j=-1
  if(j<0){
   if(!nominal||corto(a).length<2)return null
   const b=corto(a)
   return tipo(nombrar(b.slice(0,1)),nombrar(b.slice(1),true))
  }
  const v=a[j],antesV=a.slice(0,j)
  const se=antesV.some(x=>x.k==='se')
  const neg=antesV.some(x=>x.k==='no'||x.k==='nunca')||!!c.neg
  let sn=antesV.filter(x=>!operador.has(x.k))
  if(sn.length&&sn.some(x=>restriccion.has(x.k)||conj(x)))return null
  const {p,a:obj}=predicado(v,se,a.slice(j+1))
  let b=obj
  if(cl){
   c.ancla=anterior.f
   if(b.length){
    if(b.length>1)return null
    if(condicion)c.si.push(tipo(antes.s,nombrar(b,true)))
    else if(anterior.nominal)b=[anterior.nominal,...b]
    else return null
   }
  }
  const omitido=!sn.length
  if(omitido&&art.has(b[0]?.k)&&p===normaV(v)&&
    (intransitivo.has(p)||se||!c.s&&!antes)){
   sn=b;b=[]
  }
  let s=rol(sn,c,condicion,true)
  if(!s&&antes&&omitido&&c.repetir&&(!c.s||!condicion&&c.ancla&&(!abstracto(antes.s)||p===antes.p))){
   s=antes.s
   c.ancla=anterior.f
   if(condicion&&abstracto(s)&&anterior.tipo)c.si.push(anterior.tipo)
  }
  if(!s&&!sn.length)s=c.s
  if(!s||abstracto(s)&&!c.regla)return null
  if(!c.primero)c.primero=s
  if(b.length&&['su','sus'].includes(b[0].k))b=b.slice(1)
  if(b.length&&['del','de'].includes(b[1]?.k)&&art.has(b[0].k)&&antes?.o){
   const prefijo=anterior.nominal
   if(prefijo){b=[prefijo,...b.slice(1)];c.ancla=anterior.f}
  }
  const o=cl&&(condicion||!b.length)?antes.o:b.length?(vinculo(b,c)||(
   p==='ser'?nombrar(b,true):rol(b,c,condicion,false))):''
  if(!o&&b.length||p==='ser'&&!o)return null
  if(!condicion&&b.length)c.nominal=corto(b)[0]
  if(o&&abstracto(o))c.otro=o
  c.s=s
  verbos.add(normaV(v))
  const h=atomo(s,p,o,neg,[se?'se':'',v.t,p.includes(' ')?p.split(' ')[1]:''].filter(Boolean).join(' '))
  if(se)h.reflexivo=true
  if(!sn.length&&antes?.s===s&&c.ancla&&antes.claseS)h.claseS=antes.claseS
  if(art.has(sn[0]?.k)&&sn[1]&&!abstracto(s))h.claseS=nombrar(sn.slice(1,2),true)
  if(art.has(b[0]?.k)&&b[1]&&!abstracto(o)&&p!=='ser')h.claseO=nombrar(b.slice(1,2),true)
  if(!c.regla&&p==='ser'&&!neg&&art.has(b[0]?.k)&&b.length===3){
   c.tipos.push(tipo(s,nombrar(b.slice(1,2),true)),tipo(s,nombrar(b.slice(2),true)))
  }
  return h
 }
 function contexto(a){
  const letras=new Set(),repetidos=new Set()
  const candidatas=a.filter(x=>letra(x)&&a.filter(t=>t.t===x.t).length>1)
  if(new Set(candidatas.map(x=>x.t)).size>=2)for(const x of candidatas)letras.add(x.t)
  for(const x of a)if(/^[XYZ]$/.test(x.t))letras.add(x.t)
  for(let i=0;i<a.length-2;i++)if(ind.has(a[i].k)&&a.slice(i+2).some(t=>t.k===a[i+1].k))repetidos.add(a[i+1].k)
  return {s:'',si:[],tipos:[],roles:new Map(),letras,repetidos,regla:false}
 }
 function guardar(h,c,f){
  if(!h||!h.s)return false
  const x={...h,f,ancla:c.ancla}
  if(c.regla){
   if(!c.si.length||c.si.length>8)return false
   if([h.s,h.o].some(s=>abstracto(s)&&!c.si.some(t=>t.s===s||t.o===s)))return false
   reglas.push({...x,si:c.si.slice()})
  }else hechos.push(x)
  return true
 }
 function general(a,c){
  const quien=relativo.has(a[0]?.k)
  const quant=cuant.has(a[0]?.k)||ind.has(a[0]?.k)
  if(!quien&&!quant&&!['los','las'].includes(a[0]?.k))return null
  let b=quant?corto(a.slice(1)):a
  const i=quien?0:b.findIndex(x=>x.k==='que')
  let j
  if(i>=0){
   const rel=b.slice(i+1)
   const primera=lexema(rel[0])?0:posicion(rel,true)
   if(primera<0)return null
   j=posicion(rel,true,primera+1)
   if(j<0)return null
   // Dos condiciones coordinadas antes de la consecuencia.
   while(j>0&&conj(rel[j-1]))j=posicion(rel,true,j+1)
   if(j<0)return null
   while(j>0&&operador.has(rel[j-1].k))j--
   if(!quien&&!clase(b.slice(0,i),c))return null
   c.s='?s';c.primero=c.s
   c.regla=true
   for(const a of dividir(rel.slice(0,j),conj)){
    const h=enunciado(a,c,true)
    if(!h)return null
    c.si.push(h)
   }
   b=rel.slice(j)
  }else{
   j=posicion(b)
   if(j<=0||!quant&&!b[j].k.endsWith('n'))return null
   while(j>0&&operador.has(b[j-1].k))j--
   if(!clase(b.slice(0,j),c))return null
   b=b.slice(j)
   c.regla=true
  }
  c.neg=['ningun','ninguna'].includes(a[0]?.k)
  return b
 }
 function condicional(a){
  const i=a.findIndex(x=>['si','cuando','implica','implican','entonces'].includes(x.k))
  if(i>0){
   const invertida=['si','cuando'].includes(a[i].k)
   const izq=a.slice(0,i).filter(x=>x.k!==',')
   return {antes:invertida?a.slice(i+1):izq,despues:invertida?izq:a.slice(i+1),invertida,nominal:!invertida}
  }
  const con=a[0]?.k==='con',en=a[0]?.k==='en'
  if(i!==0&&!con&&!en)return null
  let j=a.findIndex(x=>x.k===','||x.k==='entonces')
  if(j<0&&en)j=a.findIndex((x,k)=>k>=2&&x.k==='se')
  if(j<0&&i===0){
   // Sin coma sólo hay corte seguro si hay dos núcleos verbales.
   const b=a.slice(1),v=posicion(b,true)
   const k=posicion(b,true,v+1)
   if(v<0||k<0)return null
   j=k
   if(operador.has(b[k-1].k))j--
   if(j>1&&art.has(b[j-2].k)&&j-2>v+1)j-=2
   else if(mayus(b[k-1])&&k>v+1)j--
   j++
  }
  if(j<2)return null
  const despues=a.slice(j).filter(x=>x.k!==','&&x.k!=='entonces')
  return {antes:a.slice(1,j),despues,nominal:con,en}
 }
 function frase(a,f){
  if(a.length<2)return false
  const c=contexto(a),r=condicional(a)
  let b=a
  if(a[0].k==='uno'&&anterior?.nombreClase){
   b=[{k:'un',t:'un'},anterior.nombreClase,...a.slice(1)]
   c.ancla=anterior.f
  }
  const infinitivo=a[0].k.match(/^([a-zñ]{3,})(ar|er|ir)$/)
  // Un infinitivo en posición de sujeto restringe al agente de la acción.
  if(!r&&infinitivo&&a.length>=4&&art.has(a[1].k)){
   const v=posicion(a)
   if(v>2){
    const forma=formaDe(a[0].k)
    const p=forma?a[0].k:'~'+infinitivo[1]+(infinitivo[2]==='ar'?'a':'e')
    c.s='?s';c.regla=true
    c.si.push(atomo(c.s,p,nombrar(a.slice(1,v)),false,forma||p.slice(1)))
    b=a.slice(v)
   }
  }
  if(r){
   c.regla=true
   c.repetir=!r.invertida
   if(r.invertida){
    const j=posicion(r.despues)
    if(j<1)return false
    c.s=nombrar(r.despues.slice(0,j).filter(x=>!operador.has(x.k)))
   }
   if(r.en)c.si.push(atomo('@','@en',nombrar(r.antes),false,'en'))
   else for(const parte of dividir(r.antes,conj)){
    const h=enunciado(parte,c,true,r.nominal)
    if(!h)return false
    c.si.push(h)
    if(!c.condicion)c.condicion=h
   }
   b=r.despues
  }else if(!c.regla&&(cuant.has(b[0]?.k)||relativo.has(b[0]?.k)||['los','las'].includes(b[0]?.k)||
    ind.has(b[0]?.k)&&posicion(b)>2&&!mayus(b[2])&&!operador.has(b[2]?.k))){
   if(ind.has(b[0]?.k))c.nombreClase=b[1]
   b=general(b,c)
   if(!b)return false
  }else if(a.some(t=>t.k==='si'||t.k==='cuando'))return false
  const partes=dividir(b,t=>conj(t)||t.k==='pero'||t.k===',').filter(p=>p.length)
  let efecto
  for(const parte of partes){
   const i=parte.findIndex(t=>t.k==='que')
   if(i>=0&&(c.regla||i===parte.length-1))return false
   const h=enunciado(i>=0?parte.slice(0,i):parte,c,false,r?.nominal)
   if(!guardar(h,c,f))return false
   if(!efecto)efecto=h
   if(i>=0){
    if(h.p!=='ser'||h.neg)return false
    const propiedad=enunciado(parte.slice(i+1),c)
    if(!guardar(propiedad,c,f))return false
   }
  }
  if(!efecto)return false
  for(const h of c.tipos)hechos.push({...h,f,clase:true})
  anterior=c.regla?{f,nombreClase:c.nombreClase,condicion:c.condicion??c.si.at(-1),efecto,nominal:c.nominal,tipo:c.si.find(t=>t.p==='ser')}:null
  return true
 }
 for(const f of filas){
  const ts=tokens(f.s)
  if(ts.length>64||ts.some(x=>x.t.length>64))return null
  const k=clave(ts)
  if(ts.some((t,i)=>i&&t.k==='sino'))return null
  if(/\b(?:salvo|excepto|solo si|a menos|no todos|ni|casi|puede|tal vez|quizas?|podria|probablemente|sospecho|creo|supongamos|imagina|dudo|antes|luego|ayer|ahora|corrijo|rectifico|mayoria|normalmente|a veces)\b/.test(k))return null
  if(/\b(?:o|segun|dice|dicen|afirma|afirmo|versiones|discrepan|incompatible|indica que|igual de fiables)\b/.test(k)){
   ambigua=f
   continue
  }
  for(const a of dividir(ts,(t,i)=>t.k===';'||t.k===':'||
     conj(t)&&(cuant.has(ts[i+1]?.k)||['cuando','si'].includes(ts[i+1]?.k)||
       ind.has(ts[0]?.k)&&ind.has(ts[i+1]?.k)||/^(?:[a-zñ]{3,})(?:ar|er|ir)$/.test(ts[0]?.k)&&art.has(ts[1]?.k)&&art.has(ts[i+2]?.k)))){
   const nh=hechos.length,nr=reglas.length
   if(ind.has(a[0]?.k)&&anterior?.nombreClase&&posicion(a)===2&&anterior.f===f)a.splice(1,0,anterior.nombreClase)
   if(!frase(a,f)){
    hechos.length=nh;reglas.length=nr
    anterior=null
   }
  }
 }
 // Puentes gramaticales. Un verbo causativo transitivo puede satisfacer
 // el mismo verbo intransitivo del paciente, nunca la relación inversa.
 const causativos=grupo('despertar abrir cerrar apagar encender activar desactivar')
 for(const h of [...hechos,...reglas]){
  const agregar=x=>(h.si?reglas:hechos).push({...h,...x,auxiliar:true,origen:h})
  if(h.claseS)agregar({...tipo(h.s,h.claseS),clase:true})
  if(h.neg)continue
  if(h.claseO)agregar({...tipo(h.o,h.claseO),clase:true})
  // El participio expresa el estado resultante de una acción completada.
  // Crear el enlace sólo ante una condición explícita que pide ese estado.
  if(h.si&&(h.reflexivo&&!h.o||h.o&&h.p!=='ser'&&!h.p.includes(' '))){
   const paciente=h.o||h.s
   const pt=participio56(h.p)||(h.p.startsWith('~')&&h.p.endsWith('a')?h.p.slice(1,-1)+'ado':'')
   if(pt)for(const o of [n(pt),n(pt).replace(/o$/,'a')]){
    if(reglas.some(r=>r.si.some(t=>t.p==='ser'&&t.o===o)))agregar(tipo(paciente,o))
   }
  }
  if(!h.o)continue
  if(h.p==='~pertenece'){
   const m=h.o.match(/^(?:(?:grupo|familia|clase|gremio|conjunto|especie) de )?(?:los|las) (.+)$/u)
   if(m)agregar(tipo(h.s,m[1].split(' ').map(raiz59).join(' ')))
  }
  if(['tener','llevar','~porta'].includes(h.p))agregar({p:'@con'})
  if(['entrar en','ser en','quedar en'].includes(h.p))agregar({s:'@',p:'@en'})
  if(causativos.has(h.p))agregar({s:h.o,o:''})
  // Nombres de acciones bajo un verbo de apoyo.
  if(['dar','~emite','producir','hacer'].includes(h.p)&&!abstracto(h.o)){
   const [nombre,...adj]=h.o.split(' ')
   const p=acciones.get(nombre)
   if(p&&adj.length){
    agregar({p,o:adj.join(' '),v:formaDe(p)})
    verbos.add(p)
   }
  }
 }
 // Un complemento definido «el N de S» puede retomar el N asignado a S.
 // Se exige coincidencia de la cabeza nominal y el poseedor completo.
 for(const x of hechos){
  if(x.neg||x.clase||x.auxiliar||x.p==='ser')continue
  const m=x.o.match(/^([^ ]+) (?:del |de (?:la |el )?)(.+)$/u)
  if(!m)continue
  for(const y of hechos){
   if(y.s!==m[2]||y.neg||y.clase||y.auxiliar||!y.o.startsWith(m[1]+' '))continue
   reglas.push({...x,o:y.o,si:[x,y]})
  }
 }
 return {hechos,reglas,etiquetas,verbos,ambigua}
}

const aperturas=grupo('dime sabes recuerdas entonces pues bien oye y ,')
const modos=grupo('que quien cual donde adonde como')
const relleno=grupo('finalmente entonces ahora tambien')
const neutros=grupo('persona objeto lugar sitio cosa individuo animal')
const alias=(p,pre)=>p==='estar'?'ser'+pre:p+pre

// Un relativo introduce una variable fresca. Se conserva la dirección:
// «quien sigue a Ana» y «a quien sigue Ana» son dos objetivos distintos.
export function consultaInferencia73(pregunta,base,previa){
 let q=tokens(pregunta)
 if(q[0]?.k==='y'&&previa&&q.length<=5&&!q.some(x=>modos.has(x.k))){
  const p=tokens(previa),j=posicionPregunta(p)
  if(j<0||j===p.length-1||p.slice(j+1).some(x=>modos.has(x.k)))return null
  q=[...p.slice(0,j+1),...q.slice(1)]
 }
 while(aperturas.has(q[0]?.k))q=q.slice(1)
 q=q.filter(x=>!relleno.has(x.k))
 if(!q.length||q.length>36||q.some(x=>restriccion.has(x.k)&&x.k!=='que'||
   conj(x)||['segun','no','si','antes','despues','mas','menos','nunca'].includes(x.k)))return null
 const pre=prep.has(q[0]?.k)?q.shift().k:''
 const modo=q.shift()?.k
 if(!modos.has(modo))return null
 base.rotulosConsulta=new Map(q.filter(mayus).map(x=>[x.k,x.t]))
 function posicionPregunta(a){
  return a.findIndex(x=>base.verbos.has(normaV(x))||x.v==='estar'&&base.verbos.has('ser'))
 }
 const conocidos=new Set([...base.reglas,...base.hechos].map(x=>x.p))
 const metas=[]
 function argumento(a,nivel=0){
  if(!a.length||nivel>=5)return ''
  const i=a.findIndex(x=>x.k==='quien'||x.k==='que')
  if(i<0)return clave(corto(a))
  const antes=a.slice(0,i),b=a.slice(i+1),j=posicionPregunta(b)
  if(j<0||j>1||j&&b[0].k!=='se')return ''
  const x='?rel'+nivel
  const nominal=corto(antes.filter(t=>!personal.has(t.k)))
  if(nominal.length&&!neutros.has(nominal[0].k))metas.push(tipo(x,rasgo(nominal)))
  const {p,a:obj}=predicado(b[j],j===1,b.slice(j+1))
  const y=obj.length?argumento(obj,nivel+1):''
  if(obj.length&&!y)return ''
  const inversa=antes.some(t=>personal.has(t.k))||i&&b[j+1]&&mayus(b[j+1])&&a[i].k==='que'
  metas.push(atomo(inversa?y:x,p,inversa?x:y,false,b[j].t))
  return x
 }
 const i=posicionPregunta(q)
 if(i<0||i>4){
  const v=q.findIndex(x=>x.v==='tener'||x.v==='ser')
  if(v<0)return null
  return consultaNominal(base,modo,pre,q.slice(0,v),q[v],q.slice(v+1))
 }
 const se=q[i-1]?.k==='se',campo=q.slice(0,i-Number(se))
 const b=q.slice(i+1),p=normaV(q[i])
 const prepQ=modo==='donde'?(pre||'en'):personal.has(pre)||p==='ser'&&campo[0]?.k==='color'?'':pre
 const campoClave=rasgo(campo)
 const proyecciones=[]
 function agregar(s,rel,o){
  if(!s||!conocidos.has(rel))return
  const meta=atomo(s,rel,o,false,q[i].t)
  const lugar=['sitio','lugar','destino'].includes(campoClave)
  const lado=s==='?valor'?'s':'o'
  const exigir=!!campoClave&&!lugar&&[...base.hechos,...base.reglas].some(h=>h.p===rel&&
   h[lado].startsWith(campoClave+' '))
  proyecciones.push({metas:[...metas,meta],campo:campoClave,modo,relativa:!!metas.length,exigir})
 }
 if(['ser','tener'].includes(p)){
  const nominal=consultaNominal(base,modo,pre,campo,q[i],b)
  if(nominal)return nominal
 }
 if(pre==='de'&&modo==='quien'&&b.length>=2){
  // Complemento del objeto en «de quién V un N el sujeto».
  const objeto=corto(b),s=clave(corto(objeto.slice(1)))
  if(s)return [{metas:[atomo(s,p,'?valor',false,q[i].t)],campo:objeto[0].k,exigir:true}]
 }
 if(!b.length){
  if(!campoClave&&modo!=='quien')return null
  agregar('?valor',p,'')
  if(se)agregar('?agente',p,'?valor')
 }else if(modo==='quien'&&!pre||personal.has(b[0]?.k)&&b[0].t!=='A'){
  const {p:rel,a:obj}=predicado(q[i],se,b)
  const o=argumento(obj)
  if(o)agregar('?valor',rel,o)
 }else{
  const s=argumento(b)
  if(!s)return null
  agregar(s,alias(p,prepQ?' '+prepQ:''),'?valor')
  if(campo.length&&!pre&&modo==='que'&&!se&&!metas.length)agregar('?valor',p,s)
 }
 return proyecciones.length?proyecciones:null
}

// Proyección nominal con la cabeza del objeto y el poseedor ligados. En la
// variante indirecta se comparte el producto entre dos predicados distintos.
function consultaNominal(base,modo,pre,campo,verbo,b){
 const a=corto(b)
 if(!a.length)return null
 const metas=[]
 const asignacion=grupo('indicar señalar mostrar designar ~asigna')
 if(verbo.v==='ser'&&modo==='quien'&&pre==='de'){
  const nombre=clave(a)
  for(const p of asignacion){
   if(!base.reglas.some(r=>r.p===p&&r.o.startsWith(nombre+' de ')))continue
   metas.push({metas:[atomo('?s',p,'?valor')],campo:nombre,exigir:true})
  }
 }
 const i=a.findIndex(x=>x.k==='de'||x.k==='del')
 if(i===1&&campo.length===1&&['sabor','color','material','forma','textura','nombre','olor'].includes(campo[0].k)){
  const nombre=a[0].k
  let s=clave(corto(a.slice(i+1)))
  if(!s)return null
  if(!base.etiquetas.has(s)){
   const opciones=[...base.etiquetas.keys()].filter(k=>k.endsWith(' '+s))
   if(opciones.length===1)s=opciones[0]
  }
  const xs=[...base.hechos,...base.reglas]
  const asignar=grupo('tener llevar recibir dejar producir generar ~emite')
  const preds=new Set(xs.filter(h=>asignar.has(h.p)&&h.o.startsWith(nombre+' ')).map(h=>h.p))
  const generar=grupo('producir generar crear ~genera ~origina')
  for(const p of preds){
   metas.push({metas:[atomo(s,p,'?valor')],campo:nombre,atributo:campo[0].k,exigir:true})
   for(const v of generar)if(xs.some(h=>h.p===v))
    metas.push({metas:[atomo(s,v,'?producto'),atomo('?producto',p,'?valor')],campo:nombre,atributo:campo[0].k,exigir:true})
  }
 }
 return metas.length?metas:null
}
