// Cada consulta compila un mundo efímero. La grafía, los hechos y los
// discriminantes se toman de las filas, jamás de un diccionario de respuestas.
import {normal59,raiz59} from './indice59.mjs'
import {cantidad56} from './numero56.mjs'

const distintos=a=>[...new Set(a)]
const limpiar=s=>s.replace(/^(?:el|la|los|las|un|una|unas|unos|mi|su) /,'')
const palabras=s=>s.split(' ')
const primero=s=>palabras(s)[0]
const ultimo=s=>palabras(s).at(-1)
const nombre=s=>limpiar(s.replace(/^(?:a|al|en|con|de|del|hacia|para) /,''))
const atomo=s=>s.split(' ').map(raiz59).join(' ')
const singular=s=>s==='van'?'va':s==='son'?'es':s.replace(/([ae])n$/,'$1')
const contenido=s=>s.replace(/^(?:(?:en|a) (?:que|cual)|que|quien|cual|como|donde) /,'')
 .replace(/^(?:se |es )/,'').replace(/ (?:aqui|ahora|alli|en ese momento|en esa [^ ]+)$/,'')
const particulas=/^(?:de|del|al|con|sin|en|a|se|su|cada|el|la|los|las|un|una|que|y|o|no)$/
const separar=s=>s.split(/, | y /).filter(Boolean)

function contexto(pregunta,filas){
 const grafia=new Map()
 const leer=s=>{
  for(const t of s.match(/[\p{L}\d]+/gu)??[]){
   const k=normal59(t)
   if(!grafia.has(k))grafia.set(k,t)
  }
  return s.split(/[,;:]/).map(normal59).filter(Boolean).join(', ')
 }
 const fs=filas.map(f=>({...f,t:leer(f.s)}))
 const q=normal59(pregunta),tema=contenido(q)
 const mostrar=s=>palabras(s).map(x=>grafia.get(x)??x).join(' ')
 const salida=(valor,prueba,metodo,motivo,conflicto=false,decisivo=true)=>{
  const evidencia=distintos(prueba.filter(Boolean)).map(({s,i,j})=>({turno:i,clausula:j,contenido:s,metodo}))
  const v=valor?mostrar(valor):null
  return {estado:v?'hipotesis':conflicto?'contradiccion':'desconocido',valor:v,
   evidencia,confianza:v ? .81:0,decisivo,
   texto:v?v+'.':conflicto?'Hay una contradicción. '+motivo:'Falta información. '+motivo}
 }
 return {fs,q,tema,mostrar,salida}
}

// Un camino nominal se evalúa de dentro afuera. Solo se puede atravesar
// una relación si se ha identificado sin ambigüedad el argumento anterior.
function nominal({fs,q,tema,salida,mostrar}){
 const meta=limpiar(tema).match(/^([^ ]+) (?:de|del) (.+)$/)
 if(!meta)return null
 const [,campo,objetivo]=meta,definiciones=[],datos=[],unicas=new Map()
 for(const f of fs){
  const t=f.t.replace(/^en [^,]+, /,'')
  const d=t.match(/^(?:el|la) (\S+) (?:de|del) (?:un|una|cada|todo|toda) \S+ es (?:el|la) (\S+) de su (\S+)$/)
  if(d){definiciones.push({campo:d[1],camino:[d[3],d[2]],f});continue}
  const unico=t.match(/^(?:cada|todo|toda) (\S+).*? tiene (?:una?|un) (?:unico|unica|solo|sola) (\S+)$/)
  if(unico)unicas.set(unico[1],{campo:unico[2],f})
  let previo
  for(const p of separar(t)){
   const m=p.match(/^(?:el|la) (?:(\S+) )?(?:de|del) (.+?) (?:es|se llama) (.+)$/)
   if(m&&(m[1]||previo)){
    previo=m[1]??previo
    if(!/\b(?:o|no|quizas|de|sin|otra|otro)\b/.test(m[3]))
     datos.push({s:limpiar(m[2]),campo:previo,v:limpiar(m[3]),f})
   }
   const a=p.match(/^(?:el|la) (.+?) (?:asigna|adjudica|atribuye|otorga) (.+?) a (\S+)$/)
   if(a){
    const s=limpiar(a[2]),u=unicas.get(primero(s))
    if(u&&u.campo===campo&&q.startsWith('quien '))datos.push({s,campo,v:a[3],f,apoyo:u.f})
   }
  }
 }
 const definicion=definiciones.filter(x=>x.campo===campo)
 if(definicion.length>1)return null
 let s=limpiar(objetivo)
 const camino=definicion[0]?.camino??[campo],prueba=definicion.map(x=>x.f)
 for(const rel of camino){
  const opciones=datos.filter(x=>x.s===s&&x.campo===rel)
  if(!definicion.length&&!opciones.some(x=>x.apoyo))return null
  prueba.push(...opciones.flatMap(x=>[x.f,x.apoyo]))
  const valores=distintos(opciones.map(x=>x.v))
  if(valores.length!==1){
   const conflicto=valores.length>1&&[...unicas.values()].some(x=>x.campo===rel)
   return salida(null,prueba,'composición de relaciones',conflicto?
    'Se atribuyen valores distintos a una misma relación única.':
    'No se ha determinado «'+mostrar(rel+' de '+s)+'».',conflicto)
  }
  s=valores[0]
 }
 return salida(s,prueba,'composición de '+camino.join(' y '))
}

// Las parejas de entidades se expanden dentro de la misma coordinación.
// «la A roja conecta con la B lisa y la verde con la rugosa» comparte el
// núcleo de cada sintagma, nunca el adjetivo de la otra alternativa.
function pares(t){
 const [p,...resto]=separar(t)
 const m=p.match(/^(?:el|la|un|una) (\S+)(?: (?:de )?(\S+))? (\S+) (?:(con|a|al|hacia|en) )?(?:(?:el|la|un|una) )?(\S+)(?: (\S+))?$/)
 if(!m||particulas.test(m[3]))return []
 const [,s,x,r,prep,o,y]=m
 const parejas=[{s:x?s+' '+x:s,r:singular(r),v:y?o+' '+y:o}]
 for(const z of resto){
  const a=limpiar(z).split(' ')
  const j=a.findIndex((w,i)=>i>0&&(w===r||w===prep||['el','la','un','una'].includes(w)))
  if(j<1)continue
  const izq=a.slice(0,j).join(' ').replace(/^de /,'')
  const der=nombre(a.slice(j+Number(a[j]===r)).join(' '))
  if(!der||!izq)continue
  parejas.push({s:x&&!izq.includes(' ')?s+' '+izq:izq,r:singular(r),
   v:y&&!der.includes(' ')?o+' '+der:der})
 }
 return parejas
}
function trayecto({fs,tema,salida}){
 const m=limpiar(tema).match(/^(?:destino|final|termino|parada final) (?:de|del) (.+)$/)
 if(!m)return null
 const objeto=limpiar(m[1]),aristas=[],inicios=[],prueba=[]
 for(const f of fs){
  const t=f.t
  if(/\b(?:pasan?|viajan?|van|circulan?|recorren?)\b/.test(t)&&t.includes('destino')&&
    palabras(t).some(x=>raiz59(x)===primero(objeto)))prueba.push(f)
  const a=limpiar(t).match(/^(.+?) (?:sale|parte|arranca|empieza|comienza) (?:desde|de|del|en) (.+)$/)
  if(a&&a[1]===objeto){inicios.push(limpiar(a[2]));prueba.push(f);continue}
  for(const par of pares(t))if(/^(?:conecta|comunica|lleva|despacha|conduce|envia|desemboca|remite|manda|va|sigue|pasa|dirige)$/.test(par.r))aristas.push({...par,f})
 }
 if(!inicios.length||aristas.length<2)return null
 let opciones=distintos(inicios)
 const vistos=new Set()
 while(opciones.length===1&&!vistos.has(opciones[0])){
  const [s]=opciones
  vistos.add(s)
  const sig=aristas.filter(x=>x.s===s)
  if(!sig.length){
   if(vistos.size>1&&!aristas.some(x=>primero(x.s)===primero(s)))return salida(s,prueba,'recorrido de relaciones dirigidas')
   break
  }
  prueba.push(...sig.map(x=>x.f))
  opciones=distintos(sig.map(x=>x.v))
 }
 return salida(null,prueba,'recorrido incompleto','No se identifica un trayecto único de principio a fin.')
}

function comparar(s){
 const m=s.match(/^(?:(menos de|mas de|al menos|como maximo|hasta|exactamente) )?(\S+) (\S+)(?: o (mas|menos))?$/)
 if(!m)return null
 const n=cantidad56(m[2])
 if(n===null)return null
 const menor=m[1]==='menos de',mayor=m[1]==='mas de'
 const minimo=menor||m[4]==='menos'||['hasta','como maximo'].includes(m[1])?-Infinity:n+Number(mayor)
 const maximo=mayor||m[4]==='mas'||m[1]==='al menos'?Infinity:n-Number(menor)
 return {unidad:raiz59(m[3]),minimo,maximo}
}
function cumple(exigencia,observado){
 if(exigencia===observado)return true
 if(!/[0-9]|\b(?:mas|menos|hasta|maximo|exactamente)\b/.test(exigencia))return false
 const c=comparar(exigencia)
 if(!c)return false
 const dato=comparar(observado)
 if(dato)return c.unidad===dato.unidad&&dato.minimo>=c.minimo&&dato.maximo<=c.maximo
 const rango=observado.match(/^entre (\S+) y (\S+) (\S+)$/)
 if(!rango||raiz59(rango[3])!==c.unidad)return false
 const a=cantidad56(rango[1]),b=cantidad56(rango[2])
 return a!==null&&b!==null&&a<=b&&a>=c.minimo&&b<=c.maximo
}

export function enlacesMundo73(pregunta,filas){
 if(!Array.isArray(filas)||!filas.length||filas.length>32||typeof pregunta!=='string'||
    pregunta.length>420||filas.some(f=>!f?.s||f.s.length>800))return null
 const c=contexto(pregunta,filas)
 if(!/^(?:(?:a|en) )?(?:que|cual|como|quien|donde) /.test(c.q)||
    /\b(?:si|supon|segun|podria|seria|cree|piensa|no|antes|cuanto)\b/.test(c.q))return null
 return nominal(c)??trayecto(c)??localizacion(c)??reglas(c)
}

// Las condiciones son rasgos de una misma entidad. Los términos de un
// verbo también conservan la relación, para no equiparar «ve» y «lleva».
const tipo=s=>'#'+raiz59(s)
const virtud=s=>atomo(limpiar(s.replace(/^(?:de|con) /,'')))
function rasgos(t){
 const negativo=/^(?:no |sin )/.test(t)
 const a=t.replace(/^(?:no |se )/,'')
 const prefijo=negativo?'!':''
 const m=a.match(/^(?:(tiene|posee|lleva|presenta|es|esta|son|con|sin|carece de|se vuelve|queda) )(.+)$/)
 if(m){
  const v=limpiar(m[2])
  if(m[1]==='carece de')return ['!'+virtud(v)]
  if(m[1]==='esta'&&v.startsWith('en '))return [prefijo+'@en '+virtud(nombre(v))]
  const r=[prefijo+virtud(v)]
  if(['es','son'].includes(m[1])){
   const b=v.match(/^(\S+)(?: (.+))?$/)
   if(b){
    r.push(prefijo+tipo(b[1]))
    if(b[2])r.push(...rasgos(b[2]).map(y=>prefijo+y))
   }
  }
  return r
 }
 return [prefijo+virtud(a)]
}
function efecto(s){
 s=s.replace(/^(?:entonces |que |se |tambien )/,'').replace(' en su lugar ',' ')
 const m=s.match(/^([^ ]+) (.+)$/)
 if(!m)return null
 const verbo=singular(m[1]),v=nombre(m[2])
 if(particulas.test(verbo)||!v||/\b(?:otra|otro|unico|unica|solo|sola|mismo|misma|o|si|no)\b/.test(v))return null
 return {verbo,v,rasgos:rasgos(verbo+' '+m[2])}
}
const clase=/^(?:cada |un |una |(?:todos? |todas? )?(?:los |las |el |la )?)/
const universal=/^(?:todos?|todas?|cada|un|una|los|las) /
function prefijo(s){
 return s.replace(/^en [^,]+, /,'').replace(/^en \S+ (?=(?:cada|todos?|todas?|los|las|un|una|llaman) )/,'')
  .replace(/^en .*? (?=cada )/,'').replace(/^en \S+ (?=el |la )/,'')
}
function condicion(x){
 const m=x.match(/^(?:su|el|la) (\S+) (?:es|sera) (\S+)$/)
 if(m)return {verbo:'tiene',v:m[1]+' '+m[2],rasgos:[virtud(m[1]+' '+m[2])]}
 return efecto(x.replace(/^(?:el |la |un |una )\S+ se /,'se '))
}
function premisa(x){
 return x.replace(/^que /,'').replace(/^se /,'').split(' y ').map(a=>rasgos(a)[0])
}

function compilar(c){
 const {fs,tema}=c,reglas=[],restan=[],clases=new Set(),unicos=new Set()
 let contexto='',ultimoTipo=''
 const nueva=(tipoS,cond,fin,f,s='')=>{
  if(!fin||!cond.length&&!tipoS)return
  if(tipoS)clases.add(tipoS)
  reglas.push({tipoS,cond,fin,f,s})
 }
 for(const f of fs){
  const t=prefijo(f.t)
  const unicidad=t.match(/\b(?:un|una) (?:unic[oa]|sol[oa]) (\S+)/)??t.match(/\bsolo (?:\S+ )?(?:un|una) (\S+)/)
  if(unicidad&&!/^(?:cuando|si|al) /.test(t)){unicos.add(unicidad[1]);continue}
  const cond=t.match(/^(?:cuando|si|siempre que) (.+?)(?:, | entonces )(.+)$/)
  if(cond){
   let x=cond[1],s=''
   const a=x.match(/^(.+?) ((?:no )?(?:es |esta |tiene |lleva |posee |se |[a-z]+$).*)$/)
   if(a&&!/^(?:se|es|esta|lleva|tiene|posee|no) /.test(x)){
    s=limpiar(a[1].replace(/^cada /,''));x=a[2];contexto=s
   }else if(x.startsWith('se '))s=contexto
   let fin=cond[2].replace(/^entonces /,'')
   if(s&&limpiar(fin).startsWith(s+' '))fin=limpiar(fin).slice(s.length+1)
   const generico=/^(?:un|una|cada|alguien|algo) /.test(cond[1])
   nueva(generico?s:'',premisa(x),condicion(fin),f,generico?'':s)
   continue
  }
  const gerundio=t.match(/^al (\S+)[aei]r (.+?), (?:(?:un|una|el|la) (\S+) )?(.+)$/)
  if(gerundio){
   const [,raiz,obj,nom,fin]=gerundio
   if(nom)ultimoTipo=nom
   nueva(ultimoTipo,['@'+raiz+' '+virtud(obj)],condicion(fin),f)
   continue
  }
  const salvo=t.split(/, (?:salvo|excepto|menos) /)
  if(!universal.test(t)&&!/^con (?:menos|mas|al |\S+ \S+ o )/.test(t)){restan.push(f);continue}
  let previo
  for(const parte of separar(salvo[0])){
   const sinTipo=/^(?:con|sin) /.test(parte)
   const xs=palabras(parte.replace(clase,''))
   let nom=sinTipo?ultimoTipo:raiz59(xs.shift()??'')
   if(previo&&nom!==previo.nom&&(parte.startsWith('todos ')||parte.startsWith('todas ')||nom==='de'||nom==='con')){
    xs.unshift(nom);nom=previo.nom
   }
   if(!nom||xs.length<2||['una','uno','dos'].includes(nom))continue
   let i=xs.findIndex((x,i)=>i<xs.length-1&&!particulas.test(x)&&palabras(tema).slice(0,2).includes(singular(x))&&(!previo||singular(x)===previo.verbo)&&!['la','el','una','un'].includes(xs[i-1]))
   if(i<0)i=xs.findIndex((x,i)=>i<xs.length-1&&/^(?:es|son|tienen?|llevan?|reciben?|producen?|sueltan?|viven?|van|usan?|dan|emiten?|pertenecen?|comen?|cambian?|generan?|abren?)$/.test(x))
   if(i<0&&previo){
    i=xs.findIndex((x,j)=>j>0&&['a','al','en','hacia','con'].includes(x))
    if(i>0)xs.splice(i,0,previo.verbo)
   }
   if(i<0&&xs.length>=3&&xs[0]==='que')i=xs.length-2
   if(i<0&&xs.length>=2&&!particulas.test(xs.at(-2)))i=xs.length-2
   if(i<0)continue
   const fin=efecto(xs.slice(i).join(' '))
   if(!fin||/(?:^| )(?:local|propio|propia|correspondiente)$/.test(fin.v))continue
   const ante=xs.slice(0,i).join(' ').replace(/^que /,'')
   const cond=ante?premisa(ante):[]
   if(salvo.length>1){
    const ex=salvo[1].split(', que ')
    if(ex.length!==2)continue
    const rasgo=ex[0].replace(clase,'').split(' ').slice(1).join(' ')
    if(!/^(?:sin |con |no )/.test(rasgo))continue
    const r=rasgos(rasgo)[0],opuesto=r.startsWith('!')?r.slice(1):'!'+r
    nueva(nom,[...cond,r],efecto(ex[1]),f)
    cond.push(opuesto)
   }
   nueva(nom,cond,fin,f)
   previo={nom,verbo:fin.verbo}
   ultimoTipo=nom
  }
 }
 return {reglas,restan,clases,unicos}
}

function hechos(base){
 const {restan,clases,reglas}=base,datos=new Map(),retiradas=[]
 let previo='',revisar
 const afirmar=(s,rasgo,fs)=>{
  if(!s||!rasgo)return
  if(!datos.has(s))datos.set(s,new Map())
  const mundo=datos.get(s)
  if(revisar){
   const distinto=rasgo.startsWith('!')?rasgo.slice(1):'!'+rasgo
   mundo.delete(distinto)
   // No retirar rasgos que constituyen una conjunción con el nuevo.
   const relacionados=reglas.filter(r=>r.cond.includes(rasgo))
   for(const k of mundo.keys()){
    if(k.startsWith('#')||relacionados.some(r=>r.cond.includes(k)))continue
    const rival=reglas.some(r=>r.cond.includes(k)&&relacionados.some(z=>z.fin.verbo===r.fin.verbo&&z.tipoS===r.tipoS))
    if(rival)mundo.delete(k)
   }
  }
  mundo.set(rasgo,[...fs,...revisar?[revisar]:[]])
 }
 for(const f of restan){
  let t=prefijo(f.t).replace(/^(?:esta (?:tarde|noche|mañana)|hoy|ahora) /,'')
  if(/^(?:retiro|descarto|olvida|me equivoque)/.test(t)){
   const parcial=t.match(/parte (?:de la|del) (\S+)/)
   const d=datos.get(previo)
   if(d)for(const [k] of d)if(!k.startsWith('#')&&(!parcial||k.endsWith(parcial[1])))d.delete(k)
   retiradas.push(f);continue
  }
  if(/^(?:corrijo|rectifico|perdon|quise decir)/.test(t)){
   revisar=f
   if(!/(?:que |, )/.test(t))continue
   t=t.split(/, |que /).at(-1)
  }
  if(/\b(?:quizas?|ignoro|probablemente|parece|cree|supongo|no se si|tal vez|dudo|si|antes|segun)\b/.test(t))continue
  if(t.includes(' dicen que '))t=t.split(' dicen que ').at(-1).replace(', respectivamente','')
  const doble=t.match(/\b(con|sin) (\S+) y (con|sin) \2$/)
  if(doble&&previo&&/\b(?:describen|simultaneos|mismo tiempo)\b/.test(t)){
   for(const parte of doble[0].split(' y '))afirmar(previo,rasgos(parte)[0],[f])
   continue
  }
  const atributo=t.match(/^(?:el|la) (\S+) (?:de|del) (.+?) es (\S+)$/)
  if(atributo){
   t=atributo[2]+' tiene '+atributo[1]+' '+atributo[3]
  }
  const a=limpiar(t).match(/^(.+?) ((?:no )?(?:se |es |esta |tiene |lleva |posee |presenta |carece de |\S+ (?:solo )?lo que ).+)$/)
  if(!a)continue
  let s=a[1],nom=primero(s)
  if(clases.has(nom)&&palabras(s).length===2)s=ultimo(s)
  if(clases.has(nom))afirmar(s,tipo(nom),[f])
  previo=s
  const partes=a[2].includes('entre ')?[a[2]]:a[2].split(/ y (?:que )?/)
  for(const p of partes){
   const ref=p.match(/^(\S+) (?:solo )?lo que (\S+) (?:un|una|el|la) (\S+) (.+)$/)
   if(ref){
    const [,v,r,cl,desc]=ref
    for(const regla of reglas)if(regla.fin.verbo===r&&regla.tipoS===cl&&regla.cond.length&&regla.cond.every(x=>x===virtud(desc)))
     afirmar(s,'@'+v.replace(/[ae]$/,'')+' '+virtud(regla.fin.v),[f,regla.f])
   }else for(const rasgo of rasgos(p.replace(/^se /,'')))afirmar(s,rasgo,[f])
  }
  revisar=null
 }
 return {datos,retiradas}
}

function reglas(c,base=compilar(c)){
 const {q,tema,salida,mostrar}=c
 const {reglas,unicos}=base
 if(!reglas.length||reglas.length>48)return null
 const {datos,retiradas}=hechos(base)
 const blancos=[]
 for(const r of reglas){
  const {verbo,v}=r.fin
  let sujeto='',campo='',valor=v
  if(q.startsWith('como queda ')&&verbo==='vuelve')sujeto=tema.slice(6)
  else{
   const xs=palabras(tema),i=xs.indexOf(verbo)
   if(i<0||i>1)continue
   campo=i===1?xs[0]:''
   sujeto=xs.slice(i+1).join(' ')
   if(campo&&v.includes(' ')){
    if(!v.startsWith(campo+' '))continue
    valor=v.slice(campo.length+1)
   }
  }
  sujeto=limpiar(sujeto)
  if(!sujeto||r.s&&r.s!==sujeto)continue
  if(r.tipoS&&sujeto.startsWith(r.tipoS+' ')&&palabras(sujeto).length===2)sujeto=ultimo(sujeto)
  blancos.push({r,sujeto,campo,valor})
 }
 if(!blancos.length||distintos(blancos.map(x=>x.sujeto)).length!==1)return null
 const sujeto=blancos[0].sujeto,mundo=datos.get(sujeto)
 if(!mundo)return null
 // Un solo sujeto por cierre. Una regla solo se activa al probar todos sus
 // antecedentes. Un ciclo sin apoyo externo nunca se inicia.
 const origen=new Map()
 const requisitos=r=>[...r.tipoS?[tipo(r.tipoS)]:[],...r.cond]
 const probar=r=>{
  if(r.s&&r.s!==sujeto)return null
  const prueba=[]
  for(const x of requisitos(r)){
   const hecho=mundo.get(x)??[...mundo].find(([k])=>cumple(x,k))?.[1]
   if(!hecho)return null
   prueba.push(...hecho)
  }
  return distintos([...prueba,r.f,r.apoyo].filter(Boolean))
 }
 for(let i=0;i<=reglas.length;i++){
  const n=mundo.size
  for(const r of reglas){
   const fs=probar(r)
   if(fs)for(const x of r.fin.rasgos)if(!mundo.has(x)){
    mundo.set(x,fs)
    origen.set(x,requisitos(r))
   }
  }
  if(mundo.size===n)break
 }
 const aplicables=blancos.filter(({r})=>!r.tipoS||mundo.has(tipo(r.tipoS)))
 if(!aplicables.length)return null
 const resultados=aplicables.map(x=>({...x,prueba:probar(x.r)})).filter(x=>x.prueba)
 const valores=distintos(resultados.map(x=>x.valor))
 if(!valores.length){
  if(aplicables.length<2&&!retiradas.length)return null
  return salida(null,[...aplicables.flatMap(x=>[x.r.f,x.r.apoyo]),...[...mundo.values()].flat(),...retiradas],
   'antecedente pendiente','No consta qué condición se cumple para '+mostrar(sujeto)+'.')
 }
 const prueba=resultados.flatMap(x=>x.prueba)
 // Revisar la demostración completa una vez cerrado el mundo, incluso
 // si la negación de una premisa se descubrió en una vuelta posterior.
 const usados=new Set(resultados.flatMap(({r})=>requisitos(r)))
 for(const x of usados){
  for(const antecedente of origen.get(x)??[])usados.add(antecedente)
  const opuesto=x.startsWith('!')?x.slice(1):'!'+x
  if(mundo.has(opuesto))return salida(null,[...prueba,...mundo.get(opuesto)],
   'contraste de condiciones','Se afirma y se niega la misma condición.',true)
 }
 if(valores.length>1){
  const contradiccion=unicos.has(resultados[0].campo)
  return salida(null,prueba,'contraste de condiciones',contradiccion?'Las condiciones conducen a resultados incompatibles.':'Varias reglas son aplicables.',contradiccion)
 }
 return salida(valores[0],prueba,'aplicación de condiciones sobre '+mostrar(sujeto))
}

// Una pregunta locativa compuesta tiene dos predicados. El resultado del
// predicado interno solo proporciona la clave para consultar el externo.
function localizacion(c){
 const {fs,tema,salida}=c
 const m=tema.match(/^(?:(\S+) )?(\S+) donde (\S+) (.+)$/)
 if(!m)return null
 const [,campo,verbo,interno,sujeto]=m
 const pares=[]
 for(const f of fs)for(const trozo of separar(f.t)){
  const z=trozo.match(/^en (?:(?:los|las|el|la) )?(\S+) (?:se )?(\S+) (.+)$/)
  if(!z||singular(z[2])!==verbo)continue
  let v=limpiar(z[3])
  if(campo&&v.startsWith(campo+' '))v=v.slice(campo.length+1)
  pares.push({lugar:z[1],v,f})
 }
 if(!pares.length)return null
 const variante={...c,q:'donde '+interno+' '+sujeto,tema:interno+' '+sujeto}
 const base=compilar(variante)
 const alternativas=base.reglas.filter(r=>r.fin.verbo===interno)
 const lugares=distintos(alternativas.map(r=>r.fin.v))
 for(const f of fs){
  if(!/\b(?:excepcion|excepto|salvo)\b/.test(f.t))continue
  // El cambio al opuesto exige exactamente dos opciones. Desconocer el
  // rasgo no permite activar la alternativa ordinaria.
  const ex=f.t.match(/\bque (\S+) (\S+), que (\S+) en (?:el |la )?\S+ (?:opuesto|opuesta|contrario|contraria)$/)
  if(!ex||singular(ex[3])!==interno||lugares.length!==2)return null
  const rasgo=rasgos(singular(ex[1])+' '+ex[2])[0]
  for(const r of alternativas){
   const v=lugares.find(l=>l!==r.fin.v)
   base.reglas.push({...r,cond:[...r.cond,rasgo],fin:{...r.fin,v,rasgos:[]},apoyo:f})
   r.cond.push('!'+rasgo)
   r.apoyo=f
  }
 }
 const ubicado=reglas(variante,base)
 if(!ubicado)return null
 if(!ubicado.valor)return ubicado
 const opciones=pares.filter(x=>x.lugar===normal59(ubicado.valor))
 const valores=distintos(opciones.map(x=>x.v))
 const prueba=fs.filter(f=>ubicado.evidencia.some(e=>f.i===e.turno&&f.j===e.clausula))
 return salida(valores.length===1?valores[0]:null,[...prueba,...opciones.map(x=>x.f)],
  'composición de lugar y predicado','No consta un valor único para el lugar deducido.')
}
