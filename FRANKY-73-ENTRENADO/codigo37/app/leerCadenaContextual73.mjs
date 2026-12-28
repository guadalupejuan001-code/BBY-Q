// Compilación local del relato. Los nombres conservan sus modificadores y
// su grafía, las clases admiten flexión. El vocabulario de dominio es abierto.
import {analizarVerbo56} from './verbos56.mjs'
import {normal59 as n} from './indice59.mjs'
import {lema62} from './regla62.mjs'
import {esColor} from './semlexico72.mjs'

const grupo=s=>new Set(s.split(' '))
const art=grupo('el la los las un una unos unas este esta estos estas ese esa esos esas')
const plural=grupo('los las unos unas')
const cuant=grupo('cada todo toda todos todas cualquier ningun ninguna')
const prep=grupo('de del en a al hasta hacia con para por bajo')
const familia=grupo('familia grupo clase categoria especie tipo conjunto orden')
const funciones=grupo('que cual donde como quien y pero cuando si entonces ya siempre se no nunca sino')
const lex=grupo('ubica pertenece emite irradia produce significa equivale representa simboliza designa posee porta utiliza habita alberga identifica incluye situa denota destina conforma integra denomina')
const ambiguo=/\b(?:salvo|excepto|a menos que|tal vez|no tod[oa]s?|casi tod[oa]s?|en general|normalmente|a veces|puede ser|quizas?|posiblemente|parece que|parecia|sin confirmar|supongamos|imagina|imagino|creo|cree|piensa|quiza|dicen|desconozco|dudo|probablemente|podria|rumor|ignoro|segun|corrijo|rectifico|solo si|no se si|ni|tampoco|algunos|algunas|mayoria|antes|despues|ahora|ayer|mañana|luego|cambio|siempre y cuando)\b/
const base=x=>x==='del'?'de':x==='al'?'a':x
const vble='*'
const texto=a=>a.map(x=>x.t).join(' ')
const clave=a=>a.map(x=>x.k).join(' ')
const corto=a=>art.has(a[0]?.k)?a.slice(1):a
const sinDe=a=>corto(base(a[0]?.k)==='de'?a.slice(1):a)
const id=a=>corto(a).filter(x=>!art.has(x.k)).map(x=>base(x.k)).join(' ')
const lema=a=>a.map(x=>lema62(x.k)).join(' ')
const separar=(a,k)=>a.reduce((r,x)=>{if(k.includes(x.k))r.push([]);else r.at(-1).push(x);return r},[[]])
const tercera=x=>{
 const v=analizarVerbo56(x).find(t=>t.persona===3&&t.tiempo==='presente')
 if(v)return v.lema
 const z=n(x).replace(/([ae])n$/,'$1')
 return lex.has(z)?z:''
}
function tokens(s){
 const xs=s.normalize('NFC').match(/[\p{L}\d_-]+|[,;:]/gu)??[]
 return xs.map(t=>({t,k:n(t)||t,v:tercera(t)}))
}
function esVerbo(a,i){
 const x=a[i]
 return !!x?.v&&!art.has(a[i-1]?.k)&&!cuant.has(a[i-1]?.k)&&!prep.has(a[i-1]?.k)&&
  !(i&&/^\p{Lu}/u.test(x.t)&&a[i+1]?.v)
}
function verbo(a){
 const i=a.findIndex((x,j)=>esVerbo(a,j)&&!(j===0&&a[1]?.v))
 if(i>=0)return i
 // Admitir un verbo local en el hueco entre dos sintagmas inequívocos.
 return a.findIndex((x,j)=>!art.has(a[j-1]?.k)&&!prep.has(a[j-1]?.k)&&
    !funciones.has(x.k)&&!prep.has(x.k)&&!art.has(x.k)&&/^[a-zñ]{2,}[ae]n?$/.test(x.k)&&
    (a[j-1]?.k==='se'||art.has(a[j+1]?.k)||j>=1&&j===a.length-1&&a.length<=6))
}
const nombreVerbo=x=>x.v||x.k.replace(/n$/,'')
const adjetivoColor=x=>x&&esColor({k:x.k,raiz:lema62(x.k)})
const indicar=(s,p,a,neg=false,l='')=>({s,p,o:id(a),a,neg,l})
const tipo=(s,a,neg=false)=>({...indicar(s,'tipo',a,neg),o:lema(a)})
const hastaEn=a=>{
 const i=a.findIndex(x=>x.k==='en')
 return i<0?[a,'']:[a.slice(0,i),id(a.slice(i+1))]
}
const campo=(s,p,a,neg)=>indicar(s,'campo '+p,corto(a),neg)
function predicados(s,ver,a,neg,se){
 const v=nombreVerbo(ver), u=corto(a), t=clave(u), rel=base(a[0]?.k)
 const hecho=(p,x=u)=>indicar(s,p,x,neg)
 if(!u.length)return [hecho((se?'se ':'')+v)]
 if(ver.k==='hay')return [hecho('haber')]
 if(se&&['llamar','denomina'].includes(v))return [hecho('nombre')]
 if(v==='significa'||v==='equivale'||v==='denota')return [hecho('significado',rel==='a'?corto(a.slice(1)):u)]
 if(['ser','estar','hallar','encontrar','quedar','situar','ubicar'].includes(v)){
  if(rel==='en'||/^dentro de[l]? /.test(t))return [hecho('en',rel==='en'?corto(a.slice(1)):sinDe(u.slice(1)))]
  if(/^(?:hech|fabricad|compuest|construid|elaborad|confeccionad)[ao]s? de /.test(t))return [campo(s,'material',u.slice(2),neg)]
  if(/^(?:de |del )?color /.test(t))return [campo(s,'color',sinDe(u).slice(1),neg)]
  if(/^(?:de )?(?:forma|tamaño|textura|sabor|olor) de /.test(t))return [campo(s,sinDe(u)[0].k,sinDe(u).slice(2),neg)]
  if(rel==='de')return [hecho('de',sinDe(a))]
  const i=u.findIndex(x=>base(x.k)==='de')
  if(i>0){
   const rol=hecho('de '+id(u.slice(0,i)),sinDe(u.slice(i)))
   return [rol,...(neg?[]:[tipo(s,u.slice(0,i))])]
  }
  const r=[tipo(s,u,neg)]
  if(u.length===2&&!neg&&art.has(a[0]?.k))r.push(tipo(s,u.slice(0,1)),tipo(s,u.slice(1)))
  if(adjetivoColor(u[0])&&u.length===1)r.push(campo(s,'color',u,neg))
  return r
 }
 if(v==='pertenece'||v==='formar'&&t.startsWith('parte de')){
  const obj=corto(a.slice(v==='pertenece'?1:2))
  const r=[hecho('miembro',obj)]
  const g=obj.findIndex(x=>base(x.k)==='de')
  if(familia.has(obj[0]?.k)&&g>0&&plural.has(obj[g+1]?.k))r.push(tipo(s,sinDe(obj.slice(g)),neg))
  if(plural.has(a[1]?.k))r.push(tipo(s,obj,neg))
  return r
 }
 if(v==='tener'&&base(u[1]?.k)==='de'&&atributo.has(u[0].k))return [campo(s,u[0].k,sinDe(u.slice(1)),neg),hecho('tener')]
 if(v==='tener'&&u[0]?.k==='color')return [campo(s,'color',u.slice(1),neg)]
 if(['contener','albergar'].includes(v))return [hecho('contener')]
 if(['posee','porta'].includes(v))return [hecho(v==='posee'?'tener':'llevar')]
 if(prep.has(a[0]?.k))return [hecho(v+' '+rel,corto(a.slice(1)))]
 return [hecho((se?'se ':'')+v)]
}
// «Cada N [con X | que P | adjetivo] ...» restringe una sola variable.
function alcance(a){
 a=corto(a)
 if(!a.length)return null
 const r=[tipo(vble,a.slice(0,1))]
 if(a.length===1)return r
 if(a[1].k==='con'||a[1].k==='sin'){
  if(a.length<3)return null
  r.push(indicar(vble,'con',corto(a.slice(2)),a[1].k==='sin'))
 }else if(a[1].k==='que'){
  const p=oracion(a.slice(2),vble)
  if(!p||p.s!==vble)return null
  r.push(p.datos[0])
 }else if(a.length<=3&&!prep.has(a[1].k))r.push(tipo(vble,a.slice(1)))
 else return null
 return r
}
function oracion(a,sujeto='',condicional=false){
 const rel=a.findIndex(x=>x.k==='que')
 const inicio=rel>0&&cuant.has(a[0].k)?rel+2:0
 let j=verbo(a.slice(inicio))
 if(j<0)return null
 j+=inicio
 const op=a[j],ant=a.slice(0,j), se=ant.at(-1)?.k==='se'
 const neg=ant.some(x=>['no','nunca'].includes(x.k))||/^ningun/.test(a[0]?.k)
 const sn=ant.filter(x=>!['se','no','nunca','siempre','tambien'].includes(x.k))
 let obj=a.slice(j+1),s=id(sn),l='',premisas=[]
 if(cuant.has(sn[0]?.k)||plural.has(sn[0]?.k)&&op.k.endsWith('n')&&!sn.some(x=>base(x.k)==='de')||
   condicional&&['un','una'].includes(sn[0]?.k)){
  premisas=alcance(cuant.has(sn[0].k)?sn.slice(1):sn)
  if(!premisas?.length)return null
  s=vble
 }else if(['alguien','quien','algo'].includes(s)&&condicional)s=vble
 else if(!s&&op.k!=='hay'&&!se){
  if(art.has(obj[0]?.k)&&(!sujeto||['sonar','girar','subir','bajar','aparecer','caer','brillar','llegar','salir','entrar'].includes(op.v))){
   s=id(obj);obj=[]
  }else s=sujeto
 }
 if(!s&&(op.k==='hay'||se))[obj,l]=hastaEn(obj)
 if(!s&&!obj.length&&!condicional&&a.length!==1)return null
 const datos=predicados(s,op,obj,neg,se).map(x=>({...x,l,frase:texto(a),verbo:op.t}))
 // Un locativo puede acotar un evento además de responder a «dónde».
 if(s&&obj[0]?.k==='en'&&datos[0].p.endsWith(' en'))datos.push({...datos[0],p:nombreVerbo(op),a:[],o:'',l:id(obj.slice(1))})
 if(!condicional&&!premisas.length&&s&&s!==vble&&sn.length&&!neg){
  // En una afirmación concreta «A contiene B» permite situar B en A.
  // Esta inversión no se aplica a clases ni a objetos cuantificados.
  const h=datos[0]
  if(h.o&&h.a.length<=6&&!plural.has(obj[0]?.k)&&!/^\d/.test(h.o)){
   if(h.p==='contener')datos.push(indicar(h.o,'en',corto(sn)))
   if(h.p==='en'&&obj[0]?.k==='dentro')datos.push(indicar(h.o,'contener',corto(sn)))
  }
 }
 if(!datos.length||datos.some(x=>x.a.length&&!x.o))return null
 return {s,sn,premisas,datos}
}

export function compilarCadena73(filas){
 const hechos=[],reglas=[],etiquetas=new Map()
 const etiquetar=a=>{if(a.length)etiquetas.set(id(a),texto(a))}
 let ambito='',referente=null
 for(const f of filas){
  if(f.s.length>520||/[¿?]/.test(f.s))return null
  for(let a of separar(tokens(f.s),[';',':'])){
   if(a.length>60)return null
   if(!a.length)continue
   if(ambiguo.test(clave(a))||/\b(?:o|dice que|afirma que|asegura que|insiste en|puede que)\b/.test(clave(a)))return null
   const agregar=(h,premisas=[])=>{
    const x={...h,l:h.l||ambito,f}
    if(premisas.length)reglas.push({...x,premisas})
    else hechos.push(x)
   }
   ambito=''
   if(a[0]?.k==='en'){
    const j=a.findIndex(t=>t.k===','||t.k==='hay')
    if(j>1){ambito=id(a.slice(1,j));a=a.slice(j+(a[j].k===','?1:0))}
   }
   if(a[0]?.k==='hay'){
    const u=corto(a.slice(1))
    const j=u.findIndex(t=>/^llamad[oa]$/.test(t.k))
    if(j>0&&u[j+1]){
     const nombre=u.slice(j+1)
     etiquetar(nombre)
     agregar(tipo(id(nombre),u.slice(0,j)))
     agregar(indicar(id(u.slice(0,j)),'nombre',nombre))
     continue
    }
    if(/^(?:sol[oa]|unic[oa])$/.test(u[0]?.k)&&ambito){
     agregar(indicar(id(u.slice(1))+' de '+ambito,'unico',u.slice(1)))
     continue
    }
   }
   // También se puede posponer una condición. No se invierte su sentido.
   const k=a.findIndex(t=>t.k==='si'||t.k==='cuando')
   if(k>0)a=[...a.slice(k),{k:','},...a.slice(0,k).filter(t=>t.k!==',')]
   if(['si','cuando'].includes(a[0]?.k)){
    const j=a.findIndex(t=>t.k===','||t.k==='entonces')
    if(j<2||j===a.length-1)return null
    const condiciones=[]
    let sujeto=''
    for(const frase of separar(a.slice(1,j),['y'])){
     const p=oracion(frase,sujeto,true)
     if(!p||!p.datos.length)return null
     condiciones.push(...p.premisas,p.datos[0]);sujeto=p.s||sujeto
     if(p.s&&p.s!==vble)etiquetar(p.sn)
    }
    for(const frase of separar(a.slice(j+1).filter(x=>x.k!=='entonces'),['y'])){
     const p=oracion(frase,sujeto,true)
     if(!p||p.premisas.length)return null
     for(const h of p.datos)agregar(h,condiciones)
    }
    continue
   }
   let previo='',condiciones=[]
   const candidatos=[]
   for(const frase of separar(a,['y','pero',','])){
    if(!frase.length)continue
    const pronombre=/^(?:él|ella|éste|ésta)$/i.test(frase[0].t)
    const p=pronombre&&referente?oracion(frase.slice(1),referente.s):oracion(frase,previo)
    if(!p)continue
    const {s,sn,premisas,datos}=p
    if(pronombre&&!referente)continue
    if(s&&s!==vble&&sn.length){
     candidatos.push({s,f})
     etiquetar(sn)
     const u=corto(sn)
     if(u.length>1&&art.has(sn[0]?.k)){
      agregar(tipo(s,u.slice(0,1)))
      if(u.length===2&&!prep.has(u[1].k))agregar(tipo(s,u.slice(1)))
     }
    }
    if(premisas.length)condiciones=premisas
    else if(s!==vble)condiciones=[]
    if(s===vble&&!condiciones.length)continue
    previo=s
    for(const h of datos){
     if(h.p==='nombre')etiquetar(h.a)
     if(h.p==='significado')h.s=h.s.replace(/^(?:palabra|termino|vocablo) /,'')
     if(pronombre)h.ancla=referente.f
     agregar(h,condiciones)
    }
   }
   if(candidatos.length===1)referente=candidatos[0]
   else if(candidatos.length>1||reglas.at(-1)?.f===f)referente=null
  }
 }
 return {hechos,reglas,etiquetas}
}

const lugar=grupo('lugar sitio ubicacion destino')
const atributo=grupo('color forma nombre material tamaño sabor olor textura peso tipo especie clase')
export function preguntaCadena73(pregunta){
 let q=tokens(pregunta)
 while(['dime','pues','entonces','sabes','recuerdas','bien','oye',','].includes(q[0]?.k))q=q.slice(1)
 if(!q.length||q.length>32||ambiguo.test(clave(q))||q.some(x=>['si','o','y','no','nunca','mas','menos','cuanto','cuantos','segun'].includes(x.k)))return null
 const pre=prep.has(q[0].k)?base(q.shift().k):''
 const modo=q.shift()?.k
 if(!['que','cual','como','donde','adonde'].includes(modo)||!q.length)return null
 const j=verbo(q)
 if(j<0)return null
 const v=nombreVerbo(q[j]),se=q[j-1]?.k==='se'
 const campo=lema(q.slice(0,j-Number(se)))
 let sn=q.slice(j+1)
 if(v==='haber'&&sn[0]?.k==='dentro')sn=sinDe(sn.slice(1))
 else if(v==='haber'&&sn[0]?.k==='en')sn=sn.slice(1)
 const consulta=(p,a=sn,ext={})=>({p,s:id(a),sujeto:texto(a),campo:'',l:'',...ext})
 if(v==='haber')return sn.length?consulta('contener'):null
 if(se&&v==='llamar'&&modo==='como'){
  const [a,l]=hastaEn(sn)
  return consulta('nombre',a,{l})
 }
 if(modo==='como')return null
 if(v==='ser'||v==='estar'||v==='hallar'||v==='encontrar'||v==='quedar'){
  if(pre==='en'||modo==='donde')return consulta('en',sn,{campo:lugar.has(campo)?'':campo})
  if(campo==='material'){
   if(/^(?:hech|fabricad|construid|elaborad|confeccionad)[oa]s?$/.test(sn[0]?.k))sn=sn.slice(1)
   return consulta('campo material')
  }
  if(pre==='de'&&campo&&!atributo.has(campo)){
   let i=sn.findIndex(x=>art.has(x.k))
   if(i<0&&sn.length===2)i=1
   if(i>0)return consulta('de '+id(sn.slice(0,i)),sn.slice(i),{campo})
  }
  if(modo==='cual'&&!campo){
   const i=sn.findIndex(x=>base(x.k)==='de')
   if(i<1)return null
   const rol=id(sn.slice(0,i))
   return consulta(rol==='nombre'?'nombre':'campo '+rol,sinDe(sn.slice(i)),{inverso:id(sn)})
  }
  if(atributo.has(campo)){
   const i=sn.findIndex(x=>x.k==='que')
   if(i>0&&sn[i+1]&&sn[i+2])return consulta(nombreVerbo(sn[i+1]),sn.slice(i+2),{parte:lema(corto(sn.slice(0,i))),atributo:campo})
   return consulta(campo==='nombre'?'nombre':'campo '+campo)
  }
  return null
 }
 if(v==='tener'&&atributo.has(campo))return consulta('campo '+campo)
 if(v==='significa'||v==='equivale'){
  const [a,l]=hastaEn(sn)
  return consulta('significado',a,{l})
 }
 if(v==='pertenece')return consulta('miembro',sn,{campo})
 if(se&&(!sn.length||sn[0]?.k==='en'))return consulta('se '+v,[],{campo,l:id(sn.slice(1)),sitio:texto(sn.slice(1))})
 if(!sn.length)return null
 const objetivo=modo==='adonde'?'a':modo==='donde'&&!pre?'en':pre
 return consulta(v+(objetivo?' '+objetivo:''),sn,{campo:lugar.has(campo)?'':campo})
}

export function proyectarCadena73(h,q){
 if(h.p!==q.p||!h.a.length)return null
 let a=corto(h.a)
 if(q.parte){
  const k=q.parte.split(' ').length
  if(lema(a.slice(0,k))!==q.parte)return null
  a=sinDe(a.slice(k))
  if(a[0]?.k===q.atributo)a=sinDe(a.slice(1))
  else if(q.atributo!=='color'||!adjetivoColor(a[0]))return null
 }else if(q.campo){
  const k=q.campo.split(' ').length
  if(lema(a.slice(0,k))===q.campo)a=sinDe(a.slice(k))
  else if(['en','miembro'].includes(q.p)||q.p.includes(' ')&&!['estacion','mes','dia','año'].includes(q.campo))return null
 }
 return a.length?texto(a):null
}

export function parteCadena73(q){
 const a=tokens(q.sujeto),i=a.findIndex(x=>base(x.k)==='de')
 return i>0?{...q,p:'tener',s:id(a.slice(i+1)),sujeto:texto(a.slice(i+1)),atributo:q.p.slice(6),parte:lema(corto(a.slice(0,i)))}:null
}

// Dos informes en desacuerdo explícito. Se recuperan el sujeto tácito
// y el predicado elidido solo al coordinar versiones de la misma relación.
// Ninguno de los informes se añade al conjunto de hechos.
export function informesCadena73(filas,q){
 const marca=filas.find(f=>/\b(?:discrepan|se contradicen|no coinciden|incompatibles|en desacuerdo)\b/.test(n(f.s)))
 if(!marca||filas.some(f=>ambiguo.test(n(f.s))))return null
 const candidatos=[]
 for(const f of filas){
  let anterior=null
  for(const a of separar(tokens(f.s),['y','pero',';'])){
   const i=a.findIndex((x,k)=>x.k==='que'&&/^(?:afirma|declara|sostiene|asegura|indica|dice|informa|señala)$/.test(a[k-1]?.k))
   const j=a.findIndex(x=>/^(?:situa|ubica|localiza|coloca)$/.test(x.k))
   let h
   if(i>0)h=oracion(a.slice(i+1),anterior?.s)?.datos[0]
   else if(j>0){
    const e=a.findIndex((x,k)=>k>j&&x.k==='en')
    if(e>j+1)h=indicar(id(a.slice(j+1,e).filter(t=>!/^unic[oa]$/.test(t.k))),'en',corto(a.slice(e+1)))
   }else if(anterior&&a.some(x=>/^otr[oa]$/.test(x.k))){
    const e=a.findIndex(x=>prep.has(x.k))
    if(e>=1&&anterior.p.split(' ').at(-1)===base(a[e].k))h=indicar(anterior.s,anterior.p,corto(a.slice(e+1)))
   }
   if(!h||h.neg||!h.o||h.s!==q.s||h.p!==q.p)continue
   anterior=h
   candidatos.push({...h,f})
  }
 }
 if(new Set(candidatos.map(h=>h.o)).size<2)return null
 return {marca,candidatos}
}
