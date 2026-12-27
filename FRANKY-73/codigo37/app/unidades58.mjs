// Generar relaciones verificables a partir de unidades, no de los números sueltos.
// Un supuesto sustituye una arista en una vista efímera. No tiene acceso al escritor.
import {clave,forma,contar,cantidad,operar,descomponer,leccion,valido} from './conexiones57.mjs'
import {norm,limpio} from './lengua56.mjs'
import {cantidad56} from './numero56.mjs'
const limpiar=s=>limpio(s).toLowerCase()
const igual=(s,t)=>[norm(forma(s)),norm(forma(s,2))].includes(norm(t))||clave(s)===clave(t)
const entero=n=>Number.isSafeInteger(n)&&n>=0
const duda=texto=>[{tipo:'unidades',duda:texto}]
const preparacion=/\b(?:voy a|vamos a|quiero|queremos|tengo que|tenemos que|planeo|pienso|necesito|hay que|debo|deberemos|deberia|haremos|hare|armare|fabricare|prepararemos|preparare|comprare|compramos|van a|va a|mañana|proximo|encargaron|me pidieron|me han pedido|han salido|me encargaron)\b/u
const condicion=/\b(?:si|supongamos|imagina|suponiendo|en ese caso|en vez de|en lugar de|hipoteticamente)\b/u
const patronUnidad=/^(?:un|una|cada|por cada|en cada|para cada) /u
const determinantes=new Set('en un una cada el los las la mi mis sus tu tus de del al con solo por para y que hay son si mas menos otros otras'.split(' '))
const operadores=new Set('tiene tienen necesita necesitan usa usan lleva llevan trae traen contiene contienen vale valen cuesta cuestan requiere requieren caben van salen entran empacan pongo ponen pongo meto metemos'.split(' '))
const rechazo=/\b(?:no|nunca|negativo|menos|excepto|mitad|doble|triple|quitar|descontar|me sobran|me faltan|deje de|tal vez|unas cuantas|algunos|aproximadamente|casi|como minimo|por lo menos)\b/u
const marca=/^[¿¡]?(?:(?:ahora|también|tambien|por cierto|además|ademas|normalmente|generalmente|siempre|aquí|aqui|por lo general|en mi caso|de costumbre|pues|oye|mira|bueno|otra cosa)[, ]+)+/iu
export function terminos(s){
 const xs=limpiar(s).split(' ')
 const sal=[]
 for(let i=0;i<xs.length;i++){
  let fin=i,n=null
  for(let j=Math.min(xs.length,i+9);j>i;j--){
   const valor=cantidad56(xs.slice(i,j).join(' '))
   if(valor!==null){fin=j;n=valor;break}
  }
  if(n===null)continue
  const palabra=xs[fin]
  if(palabra&&valido(palabra)&&!determinantes.has(norm(palabra))&&!operadores.has(norm(palabra))){
   const complemento=xs[fin+1]==='de'&&valido(xs[fin+2]??'')&&!determinantes.has(xs[fin+2])?' de '+xs[fin+2]:''
   sal.push({n,s:palabra+complemento,indice:i,fin})
  }
  i=fin-1
 }
 return sal
}
function grupos(r,token){
 const exactos=r.candidatos(token)
 if(exactos.length)return exactos
 return [...r.piezas.keys()].filter(s=>igual(s,token)||s.includes(' de ')&&igual(s.split(' de ')[0],token))
}
function unidad(s){
 const w=s.replace(/^(?:un|una|cada|el|la) /u,'').split(' ')[0]
 return w&&valido(w)&&!determinantes.has(norm(w))&&!operadores.has(norm(w))?forma(w):null
}
// Se conservan las cantidades por unidad aunque la unidad aparezca al final.
export function regla58(t){
 const x=t.replace(marca,'')
  .replace(/^(?:han? (?:bajado|subido|cambiado) el precio )(?=cada )/u,'')
  .replace(/^(?:el|la) [\p{L}-]+ cobra /u,'cobro ')
  .replace(/^(por cada [\p{L}-]+) que (?:preparo|armo|hago|fabrico|monto|construyo|compro|vendo) /u,'$1 ')
  .replace(/ (cuesta|vale|tiene|lleva|trae|necesita|contiene|usa|recibe) ahora /u,' $1 ')
 const conjunto=x.match(/^(?:para (?:el|la) [\p{L}-]+ )?se forman ([\p{L}-]+) de (.+?) cada un[oa]$/u)
 if(conjunto&&unidad(conjunto[1])&&cantidad(conjunto[2]))return {s:forma(conjunto[1]),v:conjunto[2]}
 const inicio=x.match(/^(?:en|por|para|dentro de) cada ([\p{L}-]+(?: de [\p{L}-]+)?) (?:solo |se )?(?:gasto|gastamos|hay|van|vienen|caben|entran|metemos|pongo|ponemos|uso|usamos|lleva|se necesitan|necesito|necesitamos|hacen falta|guardo|coloco|toco|ponen|guardo|se usan|utilizo|utilizamos) (.+)$/u)
 const fin=x.match(/^(?:(?:yo|nosotros) )?(?:se )?(?:uso|usamos|utilizo|utilizamos|pongo|ponemos|caben|meto|metemos|guardo|guardamos|recibo|gasto|gastamos|cuestan|necesito|necesitamos|hacen falta|doy|damos|entran|van|hay|cobro|compro|compramos|llevo|llevamos|tengo|coloco|colocamos|reparto|ganamos|gano|son|reciben|ponen|salen|se usan|incluyo|empaqueto) (.+?) (por|para|en) (?:cada |un |una )?([\p{L}-]+(?: de [\p{L}-]+)?)$/u)
 const base=x.match(/^(?:cada|un|una) ([\p{L}-]+(?: de [\p{L}-]+)?) (?:son|equivale a|recibe|cuesta|vale|admite|da|pesa|rinde|guarda|incluye|contiene|consume|gasta|requiere|lleva|tiene|usa|trae|utiliza|necesita|representa|se arma con|se hace con|se prepara con) (.+)$/u)
 if(fin&&fin[2]!=='por'&&!/ (?:en|para) cada /u.test(x))return null
 const s=inicio?.[1]??fin?.[3]??base?.[1],v=inicio?.[2]??fin?.[1]??base?.[2]
 if(!s||!v||!valido(s)||!unidad(s)||!cantidad(v)||clave(s)===clave(cantidad(v).s))return null
 // Una medida de hilo es una dimensión distinta de una varilla. Se conserva
 // completa cuando entra en el nombre admitido por la memoria anterior.
 return {s:forma(s),v}
}
export function proponerRegla58(q,r){
 if(q.length>250||/[?¿]|[0-9][,.][0-9]|[-−+%=/]/u.test(q))return []
 const t=limpiar(q),n=norm(t)
 if(condicion.test(n)||rechazo.test(n)||/\b(?:creo|supongo|ojala|podria|quizas|dijo|dice que|parece|imagino|seria|puede que)\b/u.test(n))return []
 const fija=/^(?:recuerda|guarda|aprende|memoriza|anota) que /u.test(n)
 const corregir=/^(?:corrijo|rectifico|me equivoque|perdon|correccion|cambio de idea|en realidad|quise decir|mejor dicho|perdona)\b/u.test(n)||/\b(?:cuesta|vale|tiene|lleva|trae|necesita|contiene|usa|recibe) ahora\b/u.test(n)
 const x=t.replace(/^(?:recuerda|guarda|aprende|memoriza|anota) que /u,'')
 .replace(/^(?:(?:corrijo|rectifico|me equivoqu[eé]|perd[oó]n|correcci[oó]n|cambio de idea|en realidad|quise decir|mejor dicho|perdona) )+/u,'')
 const a=regla58(x)
 if(!a)return []
 // No reescribir la vía nativa cuando ya maneja el enunciado literal.
 if(!corregir&&patronUnidad.test(x)&&/^(?:cada|un|una) [\p{L}-]+ (?:tiene|contiene|usa|trae|equivale a|vale|incluye|necesita|lleva|requiere) /u.test(x))return []
 const anterior=r.fichas.get(clave(a.s))?.find(x=>x.origen!=='mapa')
 if(anterior&&!descomponer(anterior.v).piezas.length&&/^(?:tiene|lleva|equivale a) /u.test(anterior.v))return []
 const reescrita=(fija?'Recuerda que ':'')+(corregir?'Corrijo, ':'')+'cada '+a.s+' tiene '+a.v
 const propuesta=leccion(reescrita,r,(s,v,fija)=>({s,v,fija}))
 if(typeof propuesta==='string')return [{tipo:'regla',duda:propuesta}]
 return propuesta?[{tipo:'regla',ensenar:propuesta,tema:propuesta.s,fuentes:[limpio(q)],criterios:['unidad explícita','cantidad vinculada'],verificado:true}]:[]
}
export function metas58(q,r){
 const k=norm(q)
 if(!preparacion.test(k)||condicion.test(k)||rechazo.test(k)||/[?¿]|[\d][.,]\d|[-−]/u.test(q))return []
 return terminos(q).flatMap(z=>grupos(r,z.s).map(s=>({s,n:z.n,origen:'plan',cita:limpio(q).slice(0,170)})))
}
function supuesto(q){
 if(!condicion.test(norm(q)))return null
 const t=limpiar(q)
 const m=t.match(/\b(?:en |por |para )?cada ([\p{L}-]+) (?:en (?:vez|lugar) de [\p{L}\d]+ )?(?:solo |ahora )?(?:cupieran?|caben?|cabr[ií]an?|entrasen?|entraran?|llevara|llevaran|lleva|llevar?a|tuviera|tuvieran|tiene|trae|trajera|contuviera|usara|necesitara|hubiera|hay|costara|valiera|fuera de|admitiera) (.+?)(?: en (?:vez|lugar) de .+?| cu[aá]nt[oa]s? .+)?$/u)
 const b=t.match(/(?:uso|usara|pongo|pusiera|fueran|son|meto|metiera|tuviese|utilizara|necesitara) (.+?) (?:en|por|para) cada ([\p{L}-]+)(?: |$)/u)
 const s=m?.[1]??b?.[2],v=m?.[2]??b?.[1]
 const c=v&&cantidad(v)
 return s&&c&&valido(s)&&!rechazo.test(norm(t))?{s:forma(s),d:c.s,n:c.n}:null
}
function temporal(r,h){
 if(!r.piezas.get(clave(h.s))?.some(x=>igual(x.s,h.d)))return null
 return r.conCambio(h)
}
function cantidadPropuesta(a,d,x,hipotesis){
 if(!entero(a.n)||!x.factores.length)return null
 let total=a.n
 for(const factor of x.factores){
  const nuevo=operar(total,'*',factor)
  if(!entero(nuevo)||BigInt(nuevo)!==BigInt(total)*BigInt(factor))return null
  total=nuevo
 }
 const cuenta=[a.n,...x.factores].join(' × ')+' = '+total+'.'
 const fuentes=[a.cita,...x.pruebas,cuenta].filter(Boolean)
 const criterios=['cantidad '+a.origen,'unidad de origen y de destino','operación comprobada']
 return {tipo:'unidades',clave:'unidades/'+clave(d)+'/'+total+'/'+clave(a.s)+'/'+a.n,respuesta:(hipotesis?'En ese supuesto, ':'')+contar(total,x.s)+' para '+contar(a.n,a.s)+'. '+cuenta,fuentes,criterios,verificado:true,
  enlaces:x.enlaces,calculo:{a:{s:a.s,n:a.n},d:x.s},tema:a.s,alternativa:a.s,origen:a.origen}
}
function foco(s){
 const t=limpiar(s)
 const m=t.match(/(?:^| )cu[aá]nt[oa]s? (?:de (?:los |las )?)?([\p{L}-]+(?: de (?!los |las |mis |sus |verdad)[\p{L}-]+)?)/u)
 if(!m||/^(?:habria|habría|hay|me|necesito|serian|serían|son|habran|tendría|tendr[ií]a|caben|cabr[ií]an|quedan|hacen|tengo|saldr[ií]an|valen|cuestan|llevo|será|faltan|entran|gano|le|se|tienen|debo|van|tendr[eé])$/u.test(m[1]))return null
 return m[1]
}
export function interpretarUnidades58(q,ctx){
 const {r,metas=[],ultimo={},cantidadActual=()=>null}=ctx
 // «Hay ahora en N grupos» consulta las reglas vigentes de composición.
 // «Tengo ahora» y «me quedan» siguen siendo consultas del inventario.
 const t=limpiar(q),n=norm(q).replace(/\bhay ahora en /u,'hay en ')
 if(!r.piezas.size||q.length>540||/[\d][.,]\d|[-−+%=/]/u.test(q)||rechazo.test(n)||/\b(?:a menos|sin contar|ya tengo|ya tenia|luego de|por separado|que pasa si no|me quedan|me faltan|en realidad tengo|nos quedan|perdi|regale|gaste|vendi|prest[eé]|se rompen|se pierden)\b/u.test(n))return []
 const h=supuesto(q)
 const cuantas=/\bcuant[oa]s?\b/u.test(n)
 if(h&&!cuantas){
  if(!temporal(r,h))return duda('Me falta una regla de partida para comparar ese supuesto.')
  return [{tipo:'supuesto',clave:'hipotesis',hipotesis:h,respuesta:'Para este supuesto usaré '+contar(h.n,h.d)+' por '+h.s+'. Conservo la regla anterior.',fuentes:[limpio(q)],criterios:['supuesto temporal'],verificado:true}]
 }
 const sig=ultimo.calculo&&t.match(/^(?:y |ahora )?(?:si (?:fueran?|son|tengo|hago|tuviera|armo|fabrico|compro)|para|con|en) ([\p{L}\d ]+)$/u)
 if(!cuantas&&!sig)return []
 let destino=foco(q)
 const alternativa=h??(cuantas?ultimo.hipotesis:null)
 if(alternativa&&!destino)destino=alternativa.d
 if(sig)destino=ultimo.calculo.d
 if(!destino)return []
 const individual=/^(?:y |ahora )*cuant[oa]s? [\p{L}-]+ (?:tiene|lleva|trae|incluye|contiene|necesita|requiere|hay en|van en) cada un[ao](?: de ell[oa]s)?$/u.test(n)
 if(/\b(?:compro|compre|gano|gane|tenia|tengo|quedan|quedan ahora|tiene ahora|hay ahora|tengo ahora|tiene realmente|tengo de verdad)\b/u.test(n)&&!condicion.test(n)&&!preparacion.test(n)&&!/\b(?:por|para|en cada|si|con)\b/u.test(n))return []
 if(/\b(?:pued[oe]|podria|alcanza|alcanzan|armaria)\b/u.test(n)&&/^con /u.test(n))return []
 let fuentes=[],noEntendidas=[]
 const numeros=terminos(q)
 for(const x of numeros){
  const matches=grupos(r,x.s)
  if(alternativa&&igual(alternativa.d,x.s)&&x.n===alternativa.n)continue
  if(matches.length>1)return duda('Ese plural admite más de una definición. ¿A cuál te refieres?')
  if(!matches.length){noEntendidas.push(x);continue}
  for(const s of matches)fuentes.push({n:x.n,s,origen:'explícita',cita:contar(x.n,s)+' en la pregunta'})
 }
 if(sig&&!fuentes.length){
  const valor=cantidad56(sig[1])
  if(valor!==null)fuentes.push({n:valor,s:ultimo.calculo.a.s,origen:'de seguimiento',cita:valor+' en lugar de '+ultimo.calculo.a.n})
 }
 const posesivo=t.match(/\bmis? ([\p{L}-]+)/u)
 if(!fuentes.length&&posesivo){
  for(const s of grupos(r,posesivo[1])){
   const valor=cantidadActual(posesivo[1])
   if(entero(valor))fuentes.push({n:valor,s,origen:'del inventario',cita:contar(valor,s)+' en el relato'})
  }
 }
 if(noEntendidas.length&&fuentes.length&&/\b(?:y|mas|en total)\b/u.test(n))return duda('Me falta relacionar todas las cantidades. ¿Cómo se completa el otro grupo?')
 if(!fuentes.length&&noEntendidas.length){
  if(noEntendidas.some(x=>x.s.includes(' de ')&&grupos(r,x.s.split(' de ')[0]).length))
   return duda('Me falta una regla para esa variedad. ¿Cuántas unidades lleva?')
  return []
 }
 if(!fuentes.length){
  const uno=t.match(/(?:en |para |por )?cada ([\p{L}-]+)/u)
  if(individual){
   // Un pronombre no elige entre dos grupos en el inventario. Se busca
   // el contenido de UNA unidad de cada clase, nunca el total de la compra.
   const presentes=new Set()
   for(const e of ctx.hechos??[]){
    if(e.neg||e.tiempo==='futuro'||!e.obj)continue
    const nombre=e.obj.baseSingular
    if(!nombre||!entero(cantidadActual(nombre))||igual(nombre,destino))continue
    const posibles=grupos(r,nombre)
    if(posibles.length>1)return duda('Hay más de una definición. ¿A cuál te refieres?')
    if(!posibles.length)return duda('No tengo una regla para «'+nombre+'». ¿A cuál de los grupos te refieres?')
    presentes.add(posibles[0])
   }
   if(!presentes.size||presentes.size>6)return duda('¿A qué objeto te refieres con «cada uno»?')
   for(const s of presentes)fuentes.push({n:1,s,origen:'por unidad',cita:'cada '+s})
  }else if(uno)for(const s of grupos(r,uno[1]))fuentes.push({n:1,s,origen:'por unidad',cita:'cada '+s})
 }
 if(!fuentes.length&&/\b(?:necesito|llevo|llevar|necesitare|hacen falta|ocupo|uso|haran falta|necesitamos|debo comprar|necesitaria|tengo que llevar|en total|voy a usar|deberia comprar|serian|hacen|usare|gastare|voy a gastar|entre todos|han recibido)\b/u.test(n))fuentes=metas
 if(!fuentes.length)return []
 if(!alternativa&&condicion.test(n)&&/\bcada\b/u.test(n)&&/\b(?:tuviera|tuviese|fueran|costase|hubiera|llevase|hubiese|en vez|en lugar)\b/u.test(n))
  return duda('No entendí qué cantidad sustituye a la regla original. ¿Me lo precisas?')
 const opciones=[]
 const vista=alternativa?temporal(r,alternativa):r
 if(!vista)return duda('No puedo comprobar esa sustitución con las reglas actuales.')
 let ciclo=false,fallida=false,incompleta=false
 for(const a of fuentes){
  if(igual(a.s,destino))continue
  const rutas=vista.rutas(a.s,destino)
  if(!rutas.salida.length)incompleta=true
  if(rutas.incompleto||rutas.ciclo){ciclo=true;continue}
  for(const x of rutas.salida){
   const virtual=alternativa&&x.pruebas.some(p=>p.startsWith('Supuesto para '))
   if(alternativa&&!virtual)continue
   const op=cantidadPropuesta(a,destino,x,virtual||!!sig||condicion.test(n))
   if(op){
    if(virtual)op.fuentes.unshift('Cambio supuesto para '+alternativa.s)
    opciones.push(op)
   }else fallida=true
  }
 }
 if(alternativa&&!opciones.length)return duda('No encuentro una relación que incluya el cambio que propones.')
 if(incompleta&&fuentes.length>1&&fuentes.some(x=>x.origen==='explícita'))return duda('Me falta una equivalencia para contar todos los grupos.')
 if(ciclo)return duda('Hay una relación circular o una cadena demasiado larga. Necesito aclararla antes de contar.')
 if(fallida)return duda('La cantidad excede mi cálculo entero comprobable.')
 if(individual){
  if(incompleta||fuentes.length!==opciones.length||new Set(opciones.map(x=>x.tema)).size!==fuentes.length)
   return duda('No tengo una relación única para todos los grupos. ¿A cuál te refieres?')
  return [{tipo:'unidades',clave:'porUnidad/'+opciones.map(x=>x.clave).join('|'),
   respuesta:opciones.map(x=>'Cada '+x.tema+' tiene '+contar(Number(x.clave.split('/')[2]),x.calculo.d)+'.').join(' '),
   enlaces:opciones.flatMap(x=>x.enlaces),fuentes:opciones.flatMap(x=>x.fuentes),
   criterios:['inventario del relato','una unidad de cada tipo','operación comprobada'],verificado:true}]
 }
 if(opciones.length&&fuentes.length>1&&fuentes.some(a=>a.origen==='explícita')&&/\b(?:mas|y|junt[oa]s)\b/u.test(n)){
  if(fuentes.length===opciones.length&&!noEntendidas.length&&/\b(?:en total|junt[oa]s)\b/u.test(n)){
   const suma=opciones.reduce((u,x)=>u===null?null:operar(u,'+',Number(x.clave.split('/')[2])),0)
   if(entero(suma))return [{tipo:'unidades',clave:'unidades/'+clave(destino)+'/'+suma,respuesta:contar(suma,destino)+' en total. '+opciones.map(x=>x.respuesta).join(' '),enlaces:opciones.flatMap(x=>x.enlaces),fuentes:opciones.flatMap(x=>x.fuentes),criterios:['grupos independientes','misma unidad de destino','suma verificada'],verificado:true}]
  }
 }
 return opciones
}

