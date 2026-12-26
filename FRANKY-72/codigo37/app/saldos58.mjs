// Reconstrucción efímera del saldo. El historial sigue intacto incluso al rectificar.
import {norm,limpio} from './lengua56.mjs'
import {cantidad56} from './numero56.mjs'
import {clave,contar} from './conexiones57.mjs'

const seguro=n=>n>=0n&&n<=BigInt(Number.MAX_SAFE_INTEGER)
const duda=()=>[{tipo:'saldo',bloquear:true,duda:'Hay un cambio que no puedo aplicar con seguridad. ¿Qué cantidad entró o salió y en qué unidad?'}]
function propuesta(modo,n,unidad,datos,cuenta='',saldoCompleto=false){
 if(!seguro(n))return saldoCompleto?duda():[]
 return [{tipo:'saldo',clave:[modo,clave(unidad),n].join('/'),criterios:[modo,'cantidad y unidad explícitas'],
  fuentes:[...datos.map(f=>f.raw),...(cuenta?[cuenta]:[])],verificado:true,saldoCompleto,
  respuesta:contar(Number(n),unidad)+'.'}]
}
function extraer(t){
 const tokens=t.split(' '),resultado=[]
 for(let i=0;i<tokens.length;i++){
  if(cantidad56(tokens[i])===null&&tokens[i]!=='ciento')continue
  for(let j=Math.min(tokens.length-1,i+8);j>i;j--){
   const n=cantidad56(tokens.slice(i,j).join(' '))
   if(n===null||!/^\p{L}+$/u.test(tokens[j])||/^(?:y|de|a|para|en|por|cada|del|con)$/.test(tokens[j]))continue
   resultado.push({n:BigInt(n),u:clave(tokens[j]),antes:tokens.slice(0,i).join(' '),despues:tokens.slice(j+1).join(' ')})
   i=j
   break
  }
 }
 return resultado
}
const condiciones=/\b(?:imagina|imaginemos|supongamos|si|supon|en el juego|en ese mismo juego|en ese juego|en un juego|en el cuento)\b/
function datosReales(xs){
 const lista=[]
 let supuesto=false
 for(const entrada of xs.slice(-12)){
  if(typeof entrada!=='string'||entrada.length>600||/[¿?]/u.test(entrada))continue
  for(const raw of entrada.split(/[;!]|\.(?!\d)/u).map(s=>s.trim()).filter(Boolean)){
   const t=norm(raw).replace(/^acabo de (gastar|pagar|comprar|vender|recibir|dar|regalar|perder|ganar) /u,
    (_,v)=>({gastar:'gaste',pagar:'pague',comprar:'compre',vender:'vendi',recibir:'recibi',dar:'di',regalar:'regale',perder:'perdi',ganar:'gane'}[v]+' '))
   if(/\b(?:de verdad|realmente|en realidad|en la vida real|termino el juego|fin del juego|volviendo a la realidad)\b/.test(t))supuesto=false
   if(condiciones.test(t)){
    if(/\b(?:imagina|imaginemos|supongamos|supon|juego|cuento)\b/.test(t))supuesto=true
    continue
   }
   if(supuesto||/\b(?:no|nunca|quizas|tal vez|seria|podria|dijo)\b/.test(t))continue
   const incierto=/\d[.,]\d|[+\-−=%]/u.test(raw)||/\b(?:casi|medio|media|aproximadamente|al menos|mas de|menos de|unos|unas)\b/.test(t)
   lista.push({raw,t,xs:extraer(t),incierto})
  }
 }
 return lista
}
function propiedad(q,u,info){
 const capacidad=/\b(?:caben?|capacidad)\b/.test(q)
 const precio=/\b(?:pague|costo|cuesta|precio|salio)\b/.test(q)
 const longitud=/\b(?:mide|miden|longitud|es mi|es el|es la|pesa|dura)\b/.test(q)
 if(!capacidad&&!precio&&!longitud)return []
 const candidatas=[]
 for(const f of info){
  if(f.xs.length!==1||f.xs[0].u!==clave(u)||f.incierto)continue
  const {n,antes}=f.xs[0]
  const m=capacidad?antes.match(/^(?:en |a )?(?:(?:la|el|mi|tu) )?(\p{L}+) (?:le |tiene )?(?:caben?|capacidad (?:de|para))$/u):
   precio?antes.match(/^(?:(?:el|la|mi) )?(\p{L}+) (?:me )?(?:salio en|costo|cuesta|vale|tiene un precio de)$/u):
   antes.match(/^((?:mi |tu |la |el )?\p{L}+) (?:mide|pesa|dura)$/u)
  if(!m)continue
  if(longitud&&/\b(?:pesa|dura|mide)\b/.test(q)&&!q.split(' ').includes(antes.split(' ').at(-1)))continue
  candidatas.push({f,n,k:m[1].split(' ').at(-1),propietario:m[1].split(' ')[0]})
 }
 if(/\b(?:mas|menos)\b/.test(q)){
  if(candidatas.length!==2||!/(?:la mia|el mio)$/.test(q))return []
  const a=candidatas.find(x=>x.propietario==='mi'),b=candidatas.find(x=>/^(?:tuya|tuyo)$/.test(x.k))
  if(!a||!b)return []
  const [x,y]=q.includes(' menos ')?[b,a]:[a,b]
  return propuesta('diferencia',x.n-y.n,u,[x.f,y.f],x.n+' − '+y.n+' = '+(x.n-y.n))
 }
 const elegidas=candidatas.filter(x=>q.split(' ').includes(x.k)&&
   !((x.propietario==='tu'&&q.includes(' mi '))||(x.propietario==='mi'&&q.includes(' tu '))))
 if(elegidas.length!==1)return []
 const {f,n}=elegidas[0]
 return propuesta(capacidad?'capacidad':precio?'precio':'medida',n,u,[f])
}
const base=/^(?:yo )?(?:tengo|tenia|traia|llevo|llevaba|hay|habia|tenemos|teniamos|prepare|dispongo de|empece con|contaba con)$/
const alta=/^(?:me |nos )?(?:dieron|regalaron|pagaron|devolvieron|dieron de regalo|entregaron|regalo|dio|recibi|gane|agregue|añadi|anadi|consegui|encontre|compre)$/
const baja=/^(?:(?:le|les|te|se los|se las) )?(?:di|regale|gaste|vendi|entregue|pague|perdi|consumi|use|saque|retire|reparti|tire|derrame|preste|devolvi)$/
const ajuste=/^(?:perdon|corrijo|correccion|me equivoque|quise decir|mejor dicho|disculpa) /
const limpiar=s=>s.replace(ajuste,'').replace(/^(?:(?:luego|despues|entonces|tambien|ayer|hoy|ahora|de verdad|en realidad|realmente|yo) )+/u,'')
function inventario(q,u,info){
 if(!/\b(?:tengo|tenemos|quedan?|quedaron|quedo|sobran?|restan?|hay)\b/.test(q))return []
 const k=clave(u),materia=q.match(/cuant[oa]s? \p{L}+ de (\p{L}+)/u)?.[1]
 const origenes=[],cambios=[]
 const dinero=/^(?:peso|euro|dolar|sol|libra)$/.test(k)
 if(/\b(?:mas que|menos que|diferencia|necesito|faltan|en la|en el|por persona|puedo|podria|le quedan|les quedan)\b/.test(q))return []
 let incompleto=false
 for(const f of info){
  const {t,xs}=f
  const coinciden=xs.filter(x=>x.u===k)
  const x=coinciden[0]
  if(x&&!f.incierto&&xs.length===1&&base.test(limpiar(x.antes))){
   const objeto=x.despues.match(/^de (\p{L}+)$/u)?.[1]
   if(materia&&materia!==objeto)continue
   if(x.despues&&!objeto&&!/^(?:en total|al inicio|al principio)$/.test(x.despues))continue
   origenes.push({n:x.n,fuentes:[f],cuenta:String(x.n),objeto})
   continue
  }
  const regla=x?.antes.match(/^cada (\p{L}+) (?:trae|tenia|lleva|tiene|contiene|guarda)$/u)
  if(regla&&xs.length===1&&!f.incierto){
   for(const g of info){
    const a=g.xs[0]
    if(g.incierto||g.xs.length!==1||a.u!==clave(regla[1])||!base.test(limpiar(a.antes))||/\b(?:vaci[oa]s?|parcialmente|mitad)\b/.test(g.t))continue
    if(materia&&!g.t.split(' ').includes(materia)&&!t.split(' ').includes(materia))continue
    origenes.push({n:x.n*a.n,fuentes:[g,f],cuenta:a.n+' × '+x.n,objeto:a.despues.match(/\bde (\p{L}+)/u)?.[1]})
   }
   continue
  }
  if(!origenes.length)continue
  if(!x){
   const operacion=limpiar(t).split(' ').slice(0,2).join(' ')
   if(t.split(' ').some(p=>clave(p)===k)||baja.test(operacion)||alta.test(operacion)||baja.test(operacion.split(' ')[0])||alta.test(operacion.split(' ')[0])||ajuste.test(t))incompleto=true
   continue
  }
  const verbo=limpiar(x.antes)
  const compra=dinero&&/^compre un[a]? \p{L}+ (?:de|por|en|a)$/u.test(verbo)
  const signo=compra||baja.test(verbo)?-1n:alta.test(verbo)?1n:null
  const objeto=x.despues.match(/^de (\p{L}+)/u)?.[1]
  if(!signo||coinciden.length!==1||f.incierto||(!compra&&xs.length!==1)||objeto&&objeto!==origenes[0].objeto||x.despues&&!/^(?:en total|a \p{L}+|de \p{L}+|mas)$/u.test(x.despues)){
   incompleto=true
   continue
  }
  if(ajuste.test(t)){
   if(cambios.at(-1)?.verbo!==verbo||cambios.at(-1).despues!==x.despues.replace(/^en total$/,'')){incompleto=true;continue}
   cambios.pop()
  }
  cambios.push({f,n:x.n,signo,verbo,despues:x.despues.replace(/^en total$/,'')})
 }
 if(origenes.length!==1)return origenes.length>1&&cambios.length?duda():[]
 const inicio=origenes[0]
 if(incompleto)return duda()
 if(!cambios.length&&inicio.fuentes.length===1)return []
 let n=inicio.n,cuenta=inicio.cuenta
 for(const c of cambios){
  n+=c.signo*c.n
  if(!seguro(n))return duda()
  cuenta+=(c.signo===1n?' + ':' − ')+c.n
 }
 return propuesta('inventario',n,u,[...inicio.fuentes,...cambios.map(c=>c.f)],cuenta+' = '+n,cambios.length>0)
}
export function interpretarSaldos58(q,{intercambios=[]}={}){
 if(typeof q!=='string'||q.length>450)return []
 const t=norm(q),u=limpio(q).toLowerCase().match(/\bcu[aá]nt[oa]s? (\p{L}+)/u)?.[1]
 if(!u||condiciones.test(t)||/\b(?:antes|ayer|manana|mañana|quedarian|tendria|sin|cada|no)\b/.test(t))return []
 let info=datosReales(intercambios)
 // Normalizar solo un recipiente inequívoco, con una referencia explícita
 // a ese mismo origen en la salida. Mantener las citas originales.
 let consulta=t
 const zona=t.match(/ en (?:el|la|mi) (\p{L}+)$/u)
 if(zona&&/\b(?:quedaron|quedan|restan)\b/u.test(t)){
  const lugares=info.flatMap(f=>[...f.t.matchAll(/\b(?:en|de) (?:el|la|mi) (\p{L}+)/gu)].map(x=>x[1]))
  if(lugares.length&&lugares.every(x=>x===zona[1])&&info.some(f=>/\b(?:de ahi|de alli|de la|del|de mi)\b/u.test(f.t))){
   consulta=t.slice(0,zona.index)
   info=info.map(f=>{
    const linea=f.t.replace(/^de (?:ahi|alli) /u,'').replace(/ (?:en|de) (?:la|el|mi) \p{L}+(?= para |$)/u,'')
      .replace(/ para (?:un|una|el|la) \p{L}+$/u,'')
    return {...f,t:linea,xs:extraer(linea)}
   })
  }
 }
 return propiedad(t,u,info).concat(inventario(consulta,u,info))
}
