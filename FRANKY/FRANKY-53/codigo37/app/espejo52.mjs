// La predicción siempre se fija antes de recibir la etiqueta. Las fuentes no se
// mezclan. Una respuesta de X mide su intención, una prueba mide una fórmula.
const grupos=['plan','regla']
const titulos={plan:'Interpretaciones de planes',regla:'Programas recurrentes'}
const nuevo=()=>({n:0,si:0,reciente:.5,perdida:0,acumulada:0,rapida:0})
export const vacio52=()=>({version:1,plan:nuevo(),regla:nuevo(),ultimo:null})
const exigir=x=>{if(!x)throw Error('Estado de autoevaluación incompatible. Conservé el perfil anterior.')}
const entero=x=>Number.isSafeInteger(x)&&x>=0
const prob=x=>Number.isFinite(x)&&x>=0&&x<=1
const claves=(o,c)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===c.length&&c.every(k=>Object.hasOwn(o,k))
const pct=x=>(100*x).toFixed(1).replace('.',',')+' %'
const red=x=>x.toFixed(4).replace('.',',')
export function validarEspejo52(d){
 exigir(claves(d,['version','plan','regla','ultimo'])&&d.version===1)
 for(const g of grupos){
  const c=d[g]
  exigir(claves(c,Object.keys(nuevo()))&&entero(c.n)&&c.n<=1e9&&entero(c.si)&&c.si<=c.n&&prob(c.reciente))
  for(const k of ['perdida','acumulada','rapida'])exigir(Number.isFinite(c[k])&&c[k]>=0&&c[k]<=c.n)
  if(!c.n)exigir(c.reciente===.5)
 }
 const u=d.ultimo
 if(u===null)exigir(d.plan.n+d.regla.n===0)
 else{
  exigir(claves(u,['grupo','antes','acierto'])&&grupos.includes(u.grupo)&&prob(u.antes)&&typeof u.acierto==='boolean')
  const a=d[u.grupo]
  exigir(u.acierto?a.si>0:a.si<a.n)
 }
 return d
}
// Estimador de historial y estimador reciente compiten por error predictivo.
// Se conserva un mínimo de peso para reexaminar cambios de régimen.
export function anticipar52(d,grupo){
 exigir(grupos.includes(grupo))
 const c=d[grupo],historia=(1+c.si)/(2+c.n),reciente=c.reciente
 const peso=.05+.9/(1+Math.exp(Math.min(20,Math.max(-20,4*(c.rapida-c.acumulada)))))
 const valor=historia*(1-peso)+reciente*peso
 return Object.freeze({grupo,n:c.n,historia,reciente,peso,valor,confirmar:valor<.5})
}
export function contrastar52(d,antes,acierto){
 exigir(typeof acierto==='boolean')
 const ref=anticipar52(d,antes.grupo)
 exigir(Object.keys(ref).every(k=>ref[k]===antes[k]))
 const g=antes.grupo,c=d[g],y=Number(acierto)
 const r={...d,[g]:{n:c.n+1,si:c.si+y,reciente:.72*c.reciente+.28*y,
   perdida:c.perdida+(antes.valor-y)**2,acumulada:c.acumulada+(antes.historia-y)**2,rapida:c.rapida+(antes.reciente-y)**2},
  ultimo:{grupo:g,antes:antes.valor,acierto}}
 return validarEspejo52(r)
}
export function pronostico52(a){
 const objeto=a.grupo==='plan'?'que haya entendido tu plan':'que la regla pase toda la próxima tanda'
 return 'Antes de comprobarlo estimo '+pct(a.valor)+' de probabilidad de '+objeto+'. '+
  (a.n?'Me baso en '+a.n+(a.n===1?' revisión anterior.':' revisiones anteriores.'):'Parto del 50 % por falta de historial.')
}
export function resumen52(p){
 const d=p.contraste52
 return 'Autoevaluación · '+d.plan.n+' valoraciones de X · '+d.regla.n+' tandas de controles · '+(p.inventos52?.length??0)+' fórmulas guardadas. /espejo'
}
export function observar52(d,pendientes={},plan={},taller={}){
 const s=['X, puedo separar lo que hice, lo que preveía y lo que aún falta comprobar.']
 if(d.ultimo){
  const u=d.ultimo,g=u.grupo
  const fuente=g==='plan'?(u.acierto?'Confirmaste mi interpretación.':'Corregiste mi interpretación.'):(u.acierto?'La regla pasó todos los controles aportados.':'La regla falló al menos un control.')
  s.push('Última comprobación · '+fuente+' Mi pronóstico anterior era '+pct(u.antes)+'. El próximo es '+pct(anticipar52(d,g).valor)+'.')
 }else s.push('Todavía no hay valoraciones de X ni tandas de prueba para contrastar mis previsiones.')
 for(const g of grupos){
  const a=anticipar52(d,g),c=d[g],f=pendientes[g]
  if(c.n){
   const error=c.perdida/c.n
   s.push(titulos[g]+' · '+c.si+' de '+c.n+'. Error cuadrático medio '+red(error)+'. Con una previsión fija del 50 % habría sido 0,2500.'+
     (error>.25?' Hasta aquí el valor fijo tuvo menor error.':''))
  }
  if(f)s.push('Pendiente · '+pronostico52(f))
  if(a.confirmar)s.push(g==='plan'?'Voy a pedir confirmación del orden antes de darlo por entendido.':'Voy a pedir más controles antes de guardar otra fórmula.')
 }
 if(plan.pasos)s.push('Hilo actual · '+plan.pasos+' pasos, '+plan.pendientes+' pendientes. Solo conozco los avances que me comunicas.')
 if(taller.estado==='duda')s.push('Hay una búsqueda abierta sin una regla única.')
 s.push('Puedo revisar mis decisiones. Esta evidencia no demuestra que tenga experiencia subjetiva.')
 return s.join('\n')
}

// Intervención en copias contrafactuales. No se presenta ninguna de las
// dos alternativas como una observación o como parte del historial real.
export function alternativas52(d,grupo){
 const a=anticipar52(d,grupo)
 function si(etiqueta){
  const copia=contrastar52(d,a,etiqueta)
  return anticipar52(copia,grupo)
 }
 const mostrar=b=>pct(b.valor)+(grupo==='plan'?(b.confirmar?' y pediría confirmación':' y mantendría el orden propuesto'):(b.confirmar?' y pediría 9 controles como mínimo':' y pediría 6 controles como mínimo'))
 const titulo=grupo==='plan'?'Interpretar tu plan':'Proponer una fórmula'
 return [titulo+' · Mi estimación actual es '+pct(a.valor)+'.',
  'Si acertara, pasaría a '+mostrar(si(true))+'.',
  'Si fallara, pasaría a '+mostrar(si(false))+'.'].join('\n')
}
export function ensayoEspejo52(d){
 return ['Dos futuros hipotéticos, sin cambiar el historial.',alternativas52(d,'plan'),alternativas52(d,'regla'),
  'Solo actualizo estas cifras cuando me evalúas o cuando compruebo la fórmula.'].join('\n')
}
