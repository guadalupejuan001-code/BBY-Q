// Cláusulas de Horn firmadas. En lugar de emparejar palabras aisladas se
// conserva (sujeto, predicado, complemento). '*' liga un único individuo
// en TODOS los antecedentes y en la conclusión de la misma regla.
import {lemas56} from './verbos56.mjs'
import {normal59} from './indice59.mjs'
import {color62,propiedad62} from './regla62.mjs'
const lista=s=>new Set(s.split(' '))
const tiene=(xs,g)=>xs.some(t=>g.has(t.k))
const unir=xs=>xs.map(t=>t.t).join(' ')
const distintos=a=>[...new Set(a)]
const sinPeso=lista('el la los las un una unos unas entonces ahora mismo ya tambien hoy se nos siempre realmente inicialmente')
const marcadores=lista('si cuando')
const universal=lista('cada todo toda todos todas cualquier los las')
const libre=lista('alguien quien cualquiera algo')
const grupos=lista('grupo clan familia equipo tribu comunidad')
const preposiciones=lista('en al a de del por hacia')
const peligro=lista('o ni salvo sino mientras aunque nunca tal vez quiza podria puede debe deberia antes despues excepto posiblemente tampoco parece ignoro quiero')
const eventos=lista('causa provoca desencadena produce implica genera ocasiona')
const infinitivos=new Set([...lemas56()].map(normal59))
const duda=lista('que cual donde adonde como quien')
const verboNuevo=new Map([['pertenece','pertenecer'],['pertenecen','pertenecer']])
// Solo aceptar flexiones reconstruidas si existe el infinitivo.
function verbo(t){
 if(!t||sinPeso.has(t.k))return null
 if(t.v)return t.v
 const k=t.k
 if(verboNuevo.has(k))return verboNuevo.get(k)
 const r=k.match(/^(.+?)(aria|eria|iria|ase|iese|ara|iera|ado|ido|ando|iendo)n?$/)
 if(!r)return null
 const [,raiz,s]=r
 for(const fin of s.startsWith('a')?['ar']:s==='iria'?['ir']:['er','ir']){
  if(infinitivos.has(raiz+fin))return raiz+fin
 }
 return null
}
function dividir(xs){
 const grupos=[[]]
 for(const t of xs){
  if(t.k==='y'||t.k==='pero')grupos.push([])
  else grupos.at(-1).push(t)
 }
 return grupos
}
function atomo(xs,omitido='',nominal=false){
 const limpio=xs.filter(t=>!sinPeso.has(t.k))
 if(!limpio.length||tiene(limpio,peligro)||limpio.length>10)return null
 const neg=limpio.some(t=>t.k==='no')
 const a=limpio.filter(t=>t.k!=='no')
 let j=nominal&&a.length===1?-1:a.findIndex((t,i)=>verbo(t)&&
  !(i===0&&/^\p{Lu}/u.test(t.t)&&verbo(a[1])))
 if(j<0){
  if(!a.length||a.length>3)return null
  return {s:'',p:'haber',o:a.map(t=>t.raiz).join(' '),obj:a,neg,texto:unir(xs)}
 }
 const sujeto=a.slice(0,j)
 if(sujeto.length>1)return null
 let s=sujeto[0]?.k??(xs.some(t=>t.k==='se')?'':omitido)
 if(libre.has(s))s='*'
 if(['estar','haber'].includes(verbo(a[j]))&&verbo(a[j+1])&&/(?:ndo|ado|ido)$/u.test(a[j+1].k))j++
 let p=verbo(a[j]),obj=a.slice(j+1)
 if(p==='trabajar'&&obj[0]?.k==='como'){p='ser';obj=obj.slice(1)}
 if(p==='pertenecer')p='miembro'
 const sitio=obj.length>0&&['en','al','a','hacia'].includes(obj[0].k)
 if(obj.length&&preposiciones.has(obj[0].k))obj=obj.slice(1)
 if(obj.length>4||(!s&&!obj.length&&['estar','ser','haber'].includes(p)))return null
 const o=obj.map(t=>t.raiz).join(' ')
 return {s,p,o,obj,neg,sitio,texto:unir(xs),forma:a[j].t}
}
function condicion(antes,efecto,f,nominal=false){
 if(!antes.length||!efecto.length||tiene(antes,peligro)||tiene(efecto,peligro))return null
 const partes=dividir(antes)
 const inicio=partes[0]
 let v=''
 const premisas=[]
 if(inicio[0]&&['un','una'].includes(inicio[0].k)&&inicio.length>=3&&verbo(inicio[2])){
  v='*'
  premisas.push({s:v,p:'ser',o:inicio[1].raiz,neg:false,texto:unir(inicio.slice(0,2))})
  partes[0]=inicio.slice(2)
 }
 for(const a of partes){
  const p=atomo(a,v,nominal)
  if(!p)return null
  if(p.s)v=p.s
  premisas.push(p)
 }
 if(premisas.length>5)return null
 const salidas=dividir(efecto).map(xs=>atomo(xs,v,nominal))
 if(salidas.some(t=>!t||t.s==='*'&&v!=='*'))return null
 return salidas.map(meta=>({premisas,meta,f}))
}
function general(xs,f){
 if(!universal.has(xs[0]?.k)||tiene(xs,peligro))return null
 const a=xs.filter(t=>!universal.has(t.k)&&!sinPeso.has(t.k))
 if(a.length<2||a[0].n!==null||!verbo(a[1])&&a[1].k!=='no')return null
 const meta=atomo(a.slice(1),'*')
 if(!meta||meta.s!=='*')return null
 const p={s:'*',p:'ser',o:a[0].raiz,neg:false,texto:a[0].t}
 return {premisas:[p],meta,f}
}
function compilar({fs,leer,supuesto,q}){
 const reglas=[],datos=[],convivencia=[]
 let previa
 for(const f of fs){
  const partes=f.s.split(/[;:,]/u).map(leer).filter(a=>a.length)
  for(let i=0;i<partes.length;i++){
   const a=partes[i]
   if(tiene(a,peligro)||a.length>32)continue
   if(a[0].k==='en'&&partes.length>1&&i===0)continue
   // Un «si» al final introduce la condición de un predicado anterior.
   const k=a.findIndex(t=>marcadores.has(t.k)&&t.t.toLowerCase()!=='sí')
   if(k>=0){
    const j=a.findIndex(t=>t.k==='entonces')
    let antes=k>0?a.slice(k+1):a.slice(1,j>0?j:undefined)
    let efecto=k>0?a.slice(0,k):j>0?a.slice(j+1):partes[++i]
    if(!efecto||tiene(efecto,marcadores))continue
    // En ramas consecutivas reponer solo el predicado elidido.
    if(previa&&previa.antes.filter(t=>t.k!=='no').map(t=>t.k).join(' ')===antes.filter(t=>t.k!=='no').map(t=>t.k).join(' ')){
     const p=previa.efecto
     const b=p.findIndex(t=>t.k===efecto[0]?.k)
     if(b>0&&(preposiciones.has(efecto[0].k)||verbo(efecto[0])))efecto=p.slice(0,b).concat(efecto)
    }
    const r=condicion(antes,efecto,f)
    if(r){reglas.push(...r);previa={antes,efecto}}
    continue
   }
   const causa=a.findIndex(t=>eventos.has(t.k))
   if(causa>0&&!tiene(a,lista('no y sin'))){
    const antes=a.slice(0,causa),efecto=a.slice(causa+1)
    const r=condicion(antes,efecto,f,true)
    if(r)reglas.push(...r)
    continue
   }
   let sujeto='',pAnterior=null
   for(const xs of dividir(a)){
    if(!xs.length)continue
    let r=general(xs,f)
    if(!r&&pAnterior&&universal.has(xs[0].k)&&xs[2]?.k===pAnterior[3]?.k&&preposiciones.has(xs[2]?.k))
     r=general([...xs.slice(0,2),pAnterior[2],...xs.slice(2)],f)
    if(r){reglas.push(r);pAnterior=xs;continue}
    if(universal.has(xs[0].k))continue
    // Compartir el lugar de residencia exige una declaración separada.
    const con=xs.findIndex((t,i)=>t.k==='con'&&xs[i-1]?.v==='vivir')
    if(con>1&&xs[con+1]?.k==='su'&&grupos.has(xs[con+2]?.k)&&!xs.some(t=>t.k==='no')){
     convivencia.push({s:xs[0].k,grupo:xs[con+2].k,f})
     continue
    }
    const como=xs.findIndex((t,j)=>t.k==='como'&&xs[j-1]?.v==='trabajar')
    const dato=atomo(como>=2&&xs[1]?.v==='acabar'?[xs[0],...xs.slice(como-1)]:xs,sujeto)
    if(!dato||dato.s==='*')continue
    if(dato.s)sujeto=dato.s
    datos.push({...dato,fs:[f]})
   }
  }
 }
 // El punto de unión es la clase de grupo y el nombre del colectivo.
 for(const {s,grupo,f} of convivencia){
  for(const {meta} of reglas.filter(r=>r.meta.p==='miembro'&&r.meta.obj[0]?.k===grupo&&r.meta.obj.length===2)){
   for(const r of reglas.filter(r=>r.meta.p==='vivir'&&r.meta.s==='*'&&r.meta.sitio&&
    r.premisas.length===1&&r.premisas[0].p==='ser'&&r.premisas[0].o===meta.obj[1].raiz)){
    reglas.push({premisas:[{...meta,s}],meta:{...r.meta,s},f,apoyo:[r.f]})
    if(reglas.length>32)return null
   }
  }
 }
 if(!reglas.length||reglas.length>32||datos.length>64)return null
 const escenarios=[]
 for(const xs of supuesto.length?dividir(supuesto):[]){
  const nombres=q.filter((t,i)=>i>0&&/^\p{Lu}/u.test(t.t)&&!sinPeso.has(t.k))
  const a=atomo(xs,escenarios.at(-1)?.s)
  if(a&&!a.s&&nombres.length===1&&reglas.some(r=>r.premisas.some(p=>p.s&&p.p===a.p&&p.o===a.o)))a.s=nombres[0].k
  if(!a||a.s==='*'||escenarios.length>=4)return null
  escenarios.push({...a,fs:[]})
 }
 return {reglas,datos,escenarios}
}
const clave=a=>[a.s,a.p,a.o].join('|')
const ligar=(a,s)=>a.s==='*'?{...a,s}:a
const coincide=(a,b)=>a.p===b.p&&a.o===b.o&&(a.s==='*'&&!!b.s||a.s===b.s)
function cierre({datos,escenarios,reglas}){
 const mundo=new Map(),fijas=new Set(escenarios.map(clave))
 const incluir=a=>{
  const k=clave(a),anterior=mundo.get(k)
  if(!anterior)mundo.set(k,a)
  else if(anterior.neg!==a.neg&&!anterior.conflicto){
   mundo.set(k,{...anterior,conflicto:true,fs:distintos([...anterior.fs,...a.fs])})
  }
 }
 for(const dato of datos)if(!fijas.has(clave(dato)))incluir(dato)
 for(const dato of escenarios)incluir(dato)
 // Instanciación finita. Las reglas jamás fabrican nuevos sujetos.
 const sujetos=distintos([...mundo.values()].map(a=>a.s).filter(Boolean))
 const instancias=[]
 for(const reg of reglas){
  for(const s of reg.premisas.some(a=>a.s==='*')?sujetos:['']){
   const meta=ligar(reg.meta,s)
   if(fijas.has(clave(meta)))continue
   instancias.push({...reg,meta,premisas:reg.premisas.map(a=>ligar(a,s))})
  }
 }
 if(instancias.length>384)return null
 // Mantener el conjunto de dependencias permite retirar una conclusión si
 // más tarde se descubre una contradicción en uno de sus antecedentes.
 for(let vuelta=0;vuelta<32;vuelta++){
  const n=mundo.size
  for(const {premisas,meta,f,apoyo=[]} of instancias){
   const hechos=premisas.map(a=>mundo.get(clave(a)))
   if(hechos.some((h,i)=>!h||h.conflicto||h.neg!==premisas[i].neg))continue
   const depende=distintos(hechos.flatMap(h=>[clave(h),...h.depende??[]]))
   if(depende.includes(clave(meta)))continue
   incluir({...meta,depende,fs:distintos([...hechos.flatMap(a=>a.fs),f,...apoyo])})
  }
  if(mundo.size>256)return null
  if(n===mundo.size)return {mundo,instancias}
 }
 return null
}
function seleccion(a,q){
 if(!a.obj.length)return false
 if(a.s&&!q.some(t=>a.s===t.k))return false
 if(q.some(t=>t.k==='que')&&a.obj.every(x=>q.some(t=>x.k===t.k)))return false
 if(q.some(t=>t.k==='color'))return color62(propiedad62(a.obj.at(-1).k))&&
  (a.obj.length===1||q.some(t=>a.obj[0].raiz===t.raiz))
 if(q.some(t=>t.k==='donde'||t.k==='lugar'))
  return a.sitio&&(q.some(t=>verbo(t)===a.p||t.k.startsWith(a.p))||!a.s&&a.p==='haber')
 return q.some(t=>verbo(t)===a.p&&a.p!=='ser')||
  a.p==='ser'&&tiene(q,lista('clase especie grupo tipo clan'))
}
export function deducir(c){
 const {q,fs,supuesto,concluir,verificar,pedir,elegir,oponer}=c
 if(!fs.some(f=>/\b(?:si|cuando|cada|los|las|todos?|todas?|quien|causa|provoca|desencadena|produce|implica|genera|ocasiona)\b/.test(f.texto)))return null
 if(tiene(q,lista('por cuantos cuantas quien quienes antes segun piensa cree')))return null
 const base=compilar(c)
 if(!base)return null
 if(base.escenarios.some(a=>base.escenarios.some(b=>clave(a)===clave(b)&&a.neg!==b.neg))){
  return pedir(base.reglas.map(r=>r.f),'¿Cuál de las dos condiciones opuestas quieres suponer?')
 }
 const r=cierre(base)
 if(!r)return null
 const {mundo,instancias}=r
 const metodo=(supuesto.length?'supuesto «'+unir(supuesto)+'» · ':'')+'deducción por reglas del relato'
 const conflicto=a=>[clave(a),...a.depende??[]].map(x=>mundo.get(x)).find(t=>t?.conflicto)
 const prueba=a=>a.depende&&(!supuesto.length||base.escenarios.some(t=>a.depende.includes(clave(t))))
 if(!tiene(q,duda)){
  // En una consulta polar el verbo puede preceder al sujeto.
  const candidatos=q.filter((t,i)=>i>0&&/^\p{Lu}/u.test(t.t)&&!sinPeso.has(t.k))
  const meta=candidatos.length===1&&verbo(q[0])?atomo([candidatos[0],...q.filter(t=>t!==candidatos[0])]):atomo(q)
  if(!meta)return null
  const hecho=mundo.get(clave(meta))
  if(hecho&&prueba(hecho)){
   const op=conflicto(hecho)
   if(op)return oponer(op.fs)
   return verificar(hecho.fs,metodo,hecho.neg===meta.neg)
  }
  if(!supuesto.length)return null
  const posibles=instancias.filter(r=>coincide(r.meta,meta))
  if(!posibles.length)return null
  return pedir(posibles.map(t=>t.f),'¿Qué otra condición permitiría determinar si '+unir(q)+'?')
 }
 if(tiene(q,lista('no nunca sin')))return null
 const candidatos=[...mundo.values()].filter(a=>prueba(a)&&!a.neg)
 const general=tiene(q,lista('ocurre ocurriria sucede sucederia pasaria pasa consecuencia efecto resultado'))&&
  !q.some(t=>t.k==='donde'||t.k==='como')
 const nombres=q.filter((t,i)=>i>0&&/^\p{Lu}/u.test(t.t)&&!sinPeso.has(t.k))
 let utiles=candidatos.filter(a=>seleccion(a,q)&&nombres.every(t=>a.s===t.k||a.obj.some(x=>x.k===t.k)))
 const terminal=general&&supuesto.length&&!nombres.length&&!utiles.length
 if(terminal){
  utiles=candidatos.filter(a=>!candidatos.some(b=>b.depende.includes(clave(a))))
 }
 if(!utiles.length){
  const reglas=instancias.filter(r=>seleccion(r.meta,q)&&nombres.every(t=>t.k===r.meta.s))
  if(!reglas.length)return null
  const camino=reglas.filter(r=>r.premisas.some(a=>mundo.has(clave(a))))
  const pendientes=camino.flatMap(r=>r.premisas.filter(a=>!mundo.has(clave(a))))
  const op=camino.flatMap(r=>r.premisas.map(a=>mundo.get(clave(a)))).find(a=>a?.conflicto)
  if(op)return oponer(op.fs)
  if(!pendientes.length&&!supuesto.length)return null
  const fuentes=reglas.map(r=>r.f),p=pendientes[0]
  const nombre=q.find(t=>t.k===p?.s)?.t
  return pedir(fuentes,p?'¿Se cumple la condición «'+p.texto+'»'+(nombre?' para '+nombre:'')+'?':'¿Qué otra regla determina el resultado en este supuesto?')
 }
 const op=utiles.map(conflicto).find(Boolean)
 if(op)return oponer(op.fs)
 const valores=distintos(utiles.map(a=>{
  if(!a.obj.length||terminal&&a.p!=='haber')return a.texto
  const x=a.obj.at(-1)
  if(q.some(t=>t.k==='color'))return propiedad62(x.k)
  return a.obj.length>1&&!q.some(t=>t.raiz===a.obj[0].raiz)?unir(a.obj):x.t
 }))
 if(valores.length!==1)return elegir(distintos(utiles.flatMap(a=>a.fs)),'¿Qué regla tiene prioridad para esta consulta?')
 return concluir(utiles[0].fs,metodo,valores[0],utiles[0].p==='vivir'&&utiles[0].fs.length>=4)
}
