// Inducción escalar abierta a nuevos parámetros. Los perfiles conservan datos
// y parámetros JSON. Nunca se interpreta como código el texto de una fórmula.
import {rasgosSeries73} from './rasgosSeries73.mjs'
import {buscarAbstracciones73,evaluarAbstraccion73} from './abstraccion73.mjs'
import {indices72,evaluarIndice72,unirIndices72} from './indices72.mjs'
import {discretas72,evaluarDiscreta72} from './discretas72.mjs'
import {inferir59, predecir59} from './induccion59.mjs'
import {buscarEstructuras72,evaluarEstructura72} from './estructuras72.mjs'
import {buscarCurvas72,evaluarCurva72,faseCurva72} from './curvas72.mjs'

const MAX_X = 1_000_000, MAX_Y = 1_000_000_000_000, MAX_PARES = 256
const entrada = n => Number.isSafeInteger(n) && Math.abs(n) <= MAX_X
const salida = n => Number.isSafeInteger(n) && Math.abs(n) <= MAX_Y
const propio = (obj,k) => Object.getOwnPropertyDescriptor(obj,k)?.value
const fase = (x,m) => ((x % m) + m) % m
const absoluto = n => n < 0n ? -n : n
function mcd(a,b){
  a=absoluto(a); b=absoluto(b)
  while(b) [a,b]=[b,a%b]
  return a
}

function leer(pares){
  if(!Array.isArray(pares) || pares.length>MAX_PARES)
    throw new RangeError('Se admiten hasta 256 pares.')
  const tabla=new Map()
  for(let i=0;i<pares.length;i++){
    const par=propio(pares,i)
    if(!Array.isArray(par) || par.length!==2) throw new TypeError('Cada observación requiere un par [x,y].')
    const x=propio(par,0), y=propio(par,1)
    if(!entrada(x)||!salida(y)) throw new RangeError('Usa enteros. Máximos absolutos de entrada 10⁶ y de salida 10¹².')
    if(!tabla.has(x)) tabla.set(x,new Set())
    tabla.get(x).add(y)
  }
  const datos=[], limpios=[], contradicciones=[]
  for(const x of [...tabla.keys()].sort((a,b)=>a-b)){
    const ys=tabla.get(x)
    for(const y of [...ys].sort((a,b)=>a-b)) datos.push([x,y])
    if(ys.size===1) limpios.push(datos.at(-1))
    else contradicciones.push(x)
  }
  return {datos,limpios,contradicciones}
}

// Coeficientes racionales reducidos [a,b,c,d] para (a x²+b x+c)/d.
// El ajuste usa siempre BigInt. La vía rápida de predicción solo opera
// con enteros seguros y comprueba el resto antes de devolver un valor.
function reducir(a,b,c,d){
  const g=mcd(mcd(a,b),mcd(c,d))*(d<0n?-1n:1n)
  return [a/g,b/g,c/g,d/g].map(n=>Number.isSafeInteger(Number(n))?Number(n):String(n))
}
function recta(u,v){
  const x=BigInt(u[0]), y=BigInt(u[1]), t=BigInt(v[0]), z=BigInt(v[1])
  return reducir(0n,z-y,y*t-z*x,t-x)
}
function parabola(u,v,w){
  const x=BigInt(u[0]), y=BigInt(u[1]), t=BigInt(v[0]), z=BigInt(v[1])
  const s=BigInt(w[0]), r=BigInt(w[1])
  const a=(r-y)*(t-x)-(z-y)*(s-x)
  const d=(s-t)*(s-x)*(t-x)
  const b=(z-y)*(s-t)*(s-x)-a*(t+x)
  return reducir(a,b,y*d-x*(a*x+b),d)
}
function polinomio(p,x){
  const [a,b,c,d]=p
  if(typeof a==='number' && typeof b==='number' && typeof c==='number' && typeof d==='number'){
    const ax=a*x, t=ax+b, tx=t*x, n=tx+c
    if(Number.isSafeInteger(ax)&&Number.isSafeInteger(t)&&Number.isSafeInteger(tx)&&Number.isSafeInteger(n))
      return n%d===0 && salida(n/d) ? n/d : null
  }
  const v=BigInt(x), den=BigInt(d), n=(BigInt(a)*v+BigInt(b))*v+BigInt(c)
  if(!den || n%den) return null
  const z=Number(n/den)
  return salida(z)?z:null
}
function texto([a,b,c,d],variable='x',superior=0){
  const partes=[]
  for(const [k,t] of [[superior,variable+'³'],[a,variable+'²'],[b,variable],[c,'']]){
    if(!k) continue
    const n=BigInt(k)
    const factor=t && absoluto(n)===1n?'':String(absoluto(n))+(t?'·':'')
    partes.push((n<0n?'−':partes.length?'+':'')+factor+t)
  }
  const cuerpo=partes.join('')||'0'
  return d===1||d===1n?cuerpo:'('+cuerpo+')/'+d
}
// Ampliación de Newton en el intervalo de salidas de 72. La corrección
// de tercer grado se anula en las tres primeras muestras. Una quinta
// observación como mínimo permite rechazar el interpolante.
function extenderCubica(d,lista){
  if(d.length<5)return
  const [a,b,c,h]=parabola(d[0],d[1],d[2]).map(BigInt)
  const [u,v,w,t]=d.slice(0,4).map(([x])=>BigInt(x))
  const extra=h*BigInt(d[3][1])-((a*t+b)*t+c)
  if(!extra)return
  const D=(t-u)*(t-v)*(t-w)
  const completa=[extra,a*D-extra*(u+v+w),b*D+extra*(u*v+v*w+u*w),c*D-extra*u*v*w,h*D]
  const g=completa.reduce(mcd,0n)
  const cubica=completa.map(n=>String(n/g))
  const r=verificar({tipo:'cúbica',cubica,parametros:4,formula:texto(cubica.slice(1).map(BigInt),'x',BigInt(cubica[0]))},d,0)
  if(r)lista.push(r)
}
function aplicar(r,x){
  if(r.observadas)return propio(r.observadas,x)??null
  if(r.abstraccion)return evaluarAbstraccion73(r,x)
  if(r.indice){
    const y=evaluarIndice72(r,x)
    return salida(y)?y:null
  }
  if(r.discreta){
    const y=evaluarDiscreta72(r,x)
    return salida(y)?y:null
  }
  if(r.curva){
    const y=evaluarCurva72(r,x)
    return salida(y)?y:null
  }
  if(r.terminos){
    const y=evaluarEstructura72(r,x)
    return salida(y)?y:null
  }
  if(r.cubica){
    const [a,b,c,d,h]=r.cubica.map(BigInt),t=BigInt(x)
    const y=((a*t+b)*t+c)*t+d
    const q=Number(y/h)
    return y%h===0n&&salida(q)?q:null
  }
  if(r.antigua){
    const y=predecir59(r.antigua,x)
    return salida(y)?y:null
  }
  if(r.base){
    const u=r.entrada?polinomio(r.entrada,x):x
    if(!entrada(u))return null
    const z=aplicar(r.base,u)
    if(z===null)return null
    if(!r.diferencia)return polinomio(r.p,z)
    const delta=aplicar(r.diferencia,x)
    return delta!==null&&salida(z+delta)?z+delta:null
  }
  if(r.corte){
    if(x<=r.corte[0]) return polinomio(r.p,x)
    if(x>=r.corte[1]) return polinomio(r.q,x)
    const izq=polinomio(r.p,x), der=polinomio(r.q,x)
    if(izq===null||der===null) return null
    if(r.tipo==='valor absoluto') return r.p[1]>0?Math.min(izq,der):Math.max(izq,der)
    return izq===der?izq:null
  }
  if(r.ramas) return polinomio(r.ramas[fase(x,r.ramas.length)],x)
  if(r.periodo) return polinomio(r.p,fase(x,r.periodo))
  return polinomio(r.p,x)
}

function simple(p){
  const tipo=p[0]?'cuadrática':p[1]?'lineal':'constante'
  return {tipo,p,formula:texto(p),parametros:p[0]?3:p[1]?2:1}
}
function verificar(r,datos,maxErrores){
  const errores=[]
  for(const [x,y] of datos){
    if(aplicar(r,x)!==y){
      errores.push(x)
      if(errores.length>maxErrores) return null
    }
  }
  const soporte=datos.length-errores.length
  if(soporte<=r.parametros) return null
  return {...r,soporte,errores,coste:r.parametros+2*errores.length}
}

// Para k valores contaminados, entre los primeros k+grado+1 siempre
// existen grado+1 limpios. Comparar el consenso con todas las observaciones.
function ajustarPolinomios(datos,lista,k){
  const vistos=new Set()
  const probar=(p)=>{
    const id=p.join(',')
    if(vistos.has(id)) return false
    vistos.add(id)
    const r=verificar(simple(p),datos,k)
    if(r) lista.push(r)
    return r && !r.errores.length
  }
  for(let i=0;i<=k;i++) for(let j=i+1;j<k+2;j++)
    if(probar(recta(datos[i],datos[j]))) return true
  if(datos.length>=4){
    for(let i=0;i<=k;i++) for(let j=i+1;j<k+2;j++) for(let l=j+1;l<k+3;l++){
      const p=parabola(datos[i],datos[j],datos[l])
      if(p[0] && probar(p)) return false
    }
  }
  return false
}

// Una línea por trozo. Los extremos fijan la inclinación de cada uno.
// No se interpola a través del hueco de un cambio de régimen desconocido.
function tramos(d,lista,original=d){
  const n=d.length
  if(n<4)return
  const p=recta(d[0],d[1]), q=recta(d[n-2],d[n-1])
  if(p.every((v,i)=>v===q[i]))return
  let fin=2, inicio=n-2
  while(fin<n&&polinomio(p,d[fin][0])===d[fin][1]) fin++
  while(inicio>0&&polinomio(q,d[inicio-1][0])===d[inicio-1][1]) inicio--
  for(let k=Math.max(2,inicio);k<=Math.min(n-2,fin);k++){
    const a=d[k-1][0], b=d[k][0]
    let esV=false
    const u=BigInt(p[1])*BigInt(q[3]), v=BigInt(q[1])*BigInt(p[3])
    if(u && u===-v){
      const h=BigInt(p[2])*BigInt(q[3])-BigInt(q[2])*BigInt(p[3])
      esV=((u-v)*BigInt(a)+h)*((u-v)*BigInt(b)+h)<=0n
    }
    const izq=p[1]?2:1, der=q[1]?2:1
    if(!esV && (k<=izq || n-k<=der)) continue
    // Una meseta y una recta que se tocan en una medición fijan el
    // cambio sin otro parámetro. Exigir dos valores en la meseta, tres
    // en la recta y ninguna exclusión. Un salto conserva su intervalo.
    const contacto=original===d&&izq!==der?
      [a,b].find(x=>polinomio(p,x)===polinomio(q,x)):undefined
    const corte=contacto===undefined?[a,b]:[contacto,contacto]
    const formula=esV?(p[1]>0?'min':'max')+'('+texto(p)+', '+texto(q)+')':
      texto(p)+' si x ≤ '+corte[0]+', '+texto(q)+' si x ≥ '+corte[1]
    const r=verificar({tipo:esV?'valor absoluto':'tramos',p,q,corte,
      parametros:esV||contacto!==undefined?3:izq+der+1-Number(u!==0n&&u===v),formula},original,original.length-n)
    if(r && !lista.some(t=>t.formula===formula)) lista.push(r)
    if(esV) return
  }
}

// Una familia periódica puede tener una deriva común por fase. Una
// recta sobre residuos es más parsimoniosa que una tabla por posición.
function ciclos(d,lista,k){
  const n=d.length
  for(let m=2;m<=Math.min(16,n*2);m++){
    if(d.at(-1)[0]-d[0][0]<m)break
    const grupos=Array.from({length:m},()=>[])
    for(const par of d) grupos[fase(par[0],m)].push(par)
    const repetidas=grupos.filter(g=>g.length>1)
    // Con fases todas distintas aún puede haber evidencia de reinicios.
    // Exigir al menos seis puntos, dos fronteras y coincidencia exacta.
    if(!repetidas.length&&(n<6||Math.floor(d.at(-1)[0]/m)-Math.floor(d[0][0]/m)<2))continue
    let ciclo=null
    if(m<=n/2 && repetidas.length===m){
      const ramas=grupos.map(g=>recta(g[0],g[1]))
      const [,a,,b]=ramas[0]
      if(ramas.every(([,u,,v])=>BigInt(a)*BigInt(v)===BigInt(u)*BigInt(b))){
        ciclo=verificar({tipo:'ciclo',ramas,parametros:m+(a?1:0),
          formula:'Fases módulo '+m+' ['+ramas.map(v=>texto(v)).join(', ')+']'},d,0)
      }
      // Si no hay deriva común, inducir una transformación paramétrica
      // por fase, con al menos un control independiente dentro de cada una.
      if(!ciclo && grupos.every(g=>g.length>=3)){
        const fases=[]
        for(const g of grupos){
          const candidatas=[]
          ajustarPolinomios(g,candidatas,0)
          if(!candidatas.length)break
          fases.push(candidatas[0])
        }
        if(fases.length===m){
          const parametros=1+fases.reduce((total,r)=>total+r.parametros,0)
          ciclo=verificar({tipo:'ciclo',ramas:fases.map(r=>r.p),parametros,
            formula:'Fases módulo '+m+' ['+fases.map(r=>r.formula).join(', ')+']'},d,0)
        }
      }
    }
    if(ciclo){
      lista.push(ciclo)
      if(m<=3||ciclo.ramas[0][1])return
    }
    if(m<3 || n<5)continue
    const presentes=grupos.map((g,i)=>g.length?i:null).filter(i=>i!==null)
    // Basta una fase repetida si al menos otras dos fases controlan
    // la pendiente. En tal caso se exige que coincida cada medición.
    if(repetidas.length<2&&presentes.length<3)continue
    const primera=repetidas[0]??grupos[presentes[0]]
    const segunda=repetidas[1]??grupos.find(g=>g.length&&g!==primera)
    const vistos=new Set()
    for(const u of primera.slice(0,2))for(const v of segunda.slice(0,2)){
      const p=recta([fase(u[0],m),u[1]],[fase(v[0],m),v[1]])
      const id=p.join(',')
      if(!p[1]||vistos.has(id))continue
      vistos.add(id)
      const r=verificar({tipo:'residuos',p,periodo:m,presentes,parametros:3,
        formula:texto(p,'(x mod '+m+')')},d,repetidas.length<2?0:Math.min(k,1))
      if(r && r.soporte>=5){
        lista.push(r)
        if(!r.errores.length)return
      }
    }
    if(ciclo)return
  }
}

// Reutiliza el motor histórico de la misma instalación para otras
// familias exactas, con sus propias restricciones de intervalo y forma.
function anterior(d,lista){
  if(d.some(([,y])=>Math.abs(y)>MAX_X))return extenderCubica(d,lista)
  const antigua=inferir59(d.slice(0,24))
  if(antigua.estado!=='candidata')return
  const tipo=antigua.familia
  if(!['cúbica','exponencial','proporcionalidad inversa','valor absoluto'].includes(tipo))return
  if(lista.some(r=>r.tipo===tipo&&!r.errores.length))return
  const parametros=tipo==='cúbica'?4:tipo==='proporcionalidad inversa'?1:2
  const r=verificar({tipo,antigua,parametros,formula:antigua.formula.slice(4)},d,0)
  if(r) lista.push(r)
}

// Casos con tantos parámetros como muestras. Hacen explícitas posibles
// continuaciones para elegir un experimento, sin validar un pronóstico.
function provisionales(d){
  if(d.length<2||d.length>3)return []
  const p=d.length===2?recta(...d):parabola(...d)
  const lista=[simple(p)]
  if(d.length===3 && d[0][0]<0 && d[2][0]>0){
    const abs=d.map(([x,y])=>[Math.abs(x),y])
    const otro=abs.find(([x])=>x!==abs[0][0])
    const q=recta(abs[0],otro)
    if(q[1]&&abs.every(([x,y])=>polinomio(q,x)===y)){
      const u=recta([-abs[0][0],abs[0][1]],[-otro[0],otro[1]])
      lista.push({tipo:'valor absoluto',corte:[0,0],p:u,q,formula:texto(q,'|x|'),parametros:2})
    }
  }
  return lista.map(r=>({...r,soporte:d.length,provisional:true,coste:r.parametros,errores:[]}))
}

function buscar(d){
  const n=d.length
  if(n<3)return provisionales(d)
  const lista=[], k=Math.min(3,Math.floor(n/4))
  if(ajustarPolinomios(d,lista,k))return lista
  tramos(d,lista)
  if(n<=8 || !lista.some(r=>!r.errores.length&&r.tipo!=='tramos')) ciclos(d,lista,k)
  if(!lista.some(r=>!r.errores.length)) anterior(d,lista)
  if(!lista.some(r=>!r.errores.length) && n>=6){
    // Un error puede ocultar un vértice o una transición. La exclusión
    // de una fila es prospectiva, la evidencia original sigue intacta.
    for(let i=0;i<n;i++) tramos([...d.slice(0,i),...d.slice(i+1)],lista,d)
  }
  // Búsqueda de último recurso. Conservar la vía rápida para tendencias,
  // familias exactas y anomalías que ya tienen una explicación.
  if(!lista.length&&n>=6)lista.push(...buscarEstructuras72(d,verificar,mcd))
  if(!lista.length&&n>=10)lista.push(...buscarCurvas72(d,verificar,mcd))
  if(!lista.length&&n>=24)for(const propuesta of discretas72(d)){
    const r=verificar(propuesta,d,0)
    if(r)lista.push(r)
  }
  if(!lista.length&&n>=14)lista.push(...buscarAbstracciones73(d,verificar,mcd))
  if(!lista.length&&n>=24)for(const propuesta of indices72(d)){
    const r=verificar(propuesta,d,0)
    if(r)lista.push(r)
  }
  // Un ajuste de este banco exige predicciones exactas en todos los
  // controles, incluidos los extremos que no vio la regresión.
  if(!lista.length&&n>=20){
    const banco=rasgosSeries73()
    if(banco.length)lista.push(...buscarAbstracciones73(d,verificar,mcd,banco))
  }
  if(!lista.length)return provisionales(d)
  return lista.sort((a,b)=>a.coste-b.coste || a.errores.length-b.errores.length ||
    (a.formula<b.formula?-1:a.formula>b.formula?1:0))
}

// Sólo los modelos producidos aquí quedan en el conjunto. Una copia JSON
// externa se reconstruye desde los pares, ignorando fórmulas y parámetros.
const modelos=new WeakSet()
const MAX_NIVELES=5
function congelar(obj){
  if(obj && typeof obj==='object' && !Object.isFrozen(obj)){
    for(const v of Object.values(obj)) congelar(v)
    Object.freeze(obj)
  }
  return obj
}
function registrar(m){
  if(m.nivel>MAX_NIVELES)throw new RangeError('Se superaron cinco niveles de composición o transferencia.')
  modelos.add(m)
  return congelar(m)
}
function recuperar(m,nivel=0){
  if(!m || typeof m!=='object'||nivel>MAX_NIVELES)throw new TypeError('Se requiere un modelo 72 finito.')
  if(modelos.has(m))return m
  const etapas=propio(m,'etapas')
  if(etapas){
    if(!Array.isArray(etapas)||etapas.length!==2)throw new TypeError('Composición inválida.')
    return componer72(recuperar(propio(etapas,0),nivel+1),recuperar(propio(etapas,1),nivel+1))
  }
  const datos=propio(m,'datos'), origen=propio(m,'origen')
  if(origen)return transferir72(recuperar(origen,nivel+1),datos)
  return inducir72(datos)
}

function construir({datos,limpios,contradicciones},reglas,transferencia='ninguna',origen=null,controles=[],rivales=[]){
  const coste=reglas[0]?.coste
  // Una regla más compleja que explica incluso los supuestos errores es
  // una alternativa relevante, aun si el criterio de parsimonia empata.
  function seleccionar(r){
    if(r.provisional)return false
    if(r.coste===coste)return true
    if(r.errores.length)return false
    const principal=reglas[0]
    if(principal.errores.length || limpios.length<=5&&r.coste===coste+1)return true
    // Si una fase sólo se midió de un lado de la frontera, la posición
    // y la fase están confundidas. Es necesario medirlas por separado.
    const [ciclo,tramo]=r.ramas?[r,principal]:[principal,r]
    if(!ciclo.ramas||tramo.tipo!=='tramos')return false
    const m=ciclo.ramas.length
    const izquierda=new Set(limpios.filter(([x])=>x<=tramo.corte[0]).map(([x])=>fase(x,m)))
    return limpios.every(([x])=>x<tramo.corte[1]||!izquierda.has(fase(x,m)))
  }
  const opciones=reglas.map(r=>({...r,seleccionada:seleccionar(r)}))
  const elegidas=opciones.filter(r=>r.seleccionada)
  const anomalias=elegidas.length?elegidas[0].errores.filter(x=>elegidas.every(r=>r.errores.includes(x))):[]
  // La distancia común revela que solo se ha observado una submalla.
  const regulares=anomalias.length?limpios.filter(([x])=>!anomalias.includes(x)):limpios
  let paso=0n
  for(let i=1;i<regulares.length && paso!==1n;i++)paso=mcd(paso,BigInt(regulares[i][0]-regulares[0][0]))
  return registrar({
    datos,contradicciones,anomalias,reglas:opciones,paso:Number(paso),referencia:regulares[0]?.[0]??null,
    rango:limpios.length?[limpios[0][0],limpios.at(-1)[0]]:[],
    estado:contradicciones.length?'contradiccion':elegidas.length?'candidata':'insuficiente',
    transferencia,nivel:origen?origen.nivel+1:0,
    ...(origen?{origen,controles}:{}),
    ...(rivales.length?{rivales}:{}),
  })
}

export function inducir72(pares){
  const tabla=leer(pares)
  return construir(tabla,buscar(tabla.limpios))
}

export function actualizar72(modelo,x,y,{corregir=false}={}){
  const m=recuperar(modelo)
  if(m.etapas)throw new TypeError('Actualiza por separado la etapa que observaste.')
  if(!entrada(x)||!salida(y))throw new RangeError('Medición fuera de límites.')
  if(!corregir&&m.datos.some(([u,v])=>x===u&&y===v))return m
  const pares=corregir?m.datos.filter(([u])=>u!==x):[...m.datos]
  pares.push([x,y])
  return m.origen?transferir72(m.origen,pares):inducir72(pares)
}

// Un origen con discrepancias o sin margen sobre la interpolación no basta
// para extrapolar con pocos datos en destino. Tampoco una fase sin medir.
function respaldado(origen,reglas){
  return !origen.anomalias.length&&reglas.every(r=>!r.errores.length&&r.soporte-r.parametros>=2)
}
function fasePendiente(r,x){
  if(r.base){
    const u=r.entrada?polinomio(r.entrada,x):x
    return !entrada(u)||fasePendiente(r.base,u)||(r.diferencia&&fasePendiente(r.diferencia,x))
  }
  if(r.abstraccion)return r.abstraccion.fases.some(t=>!t.presentes.includes(fase(x,t.m)))
  if(r.curva)return faseCurva72(r,x)
  if(r.terminos)return r.terminos.some(t=>t.m&&!t.presentes.includes(fase(x,t.m)))
  return r.periodo&&!r.presentes.includes(fase(x,r.periodo))
}
// Una nueva calibración no debe borrar la cautela de una combinación
// exploratoria ni de una identidad inferida de dos tablas parciales.
function limiteEstructura(r){
  if(r.observadas)return 0.25
  if(r.supuesto==='identidad conjunta')return 0.3
  if(r.discreta||r.indice||r.abstraccion)return 0.35
  if(r.curva)return 0.45
  if(r.terminos)return 0.55
  return r.base?Math.min(r.entrada?0.35:1,limiteEstructura(r.base),r.diferencia?limiteEstructura(r.diferencia):1):1
}
function cubierto(m,r,x){
  return (m.paso<=1||(x-m.referencia)%m.paso===0)&&!fasePendiente(r,x)
}

// Sólo la identidad no gasta parámetros de destino. El primer desfase
// puede formularse como pregunta, pero hace falta repetirlo para predecir.
function tantear(origen,reglas,d){
  if(!respaldado(origen,reglas)||reglas.some(r=>r.tipo==='constante'))return []
  if(d.some(([x])=>predecir72(origen,x).valor===null))return []
  const lista=[]
  for(const base of reglas){
    const z=d.map(([x])=>cubierto(origen,base,x)?aplicar(base,x):null)
    if(z.includes(null))return []
    const delta=d[0][1]-z[0]
    const afin=d.length===2&&d[1][1]-z[1]!==delta
    if(afin&&(z[0]===z[1]||d[0][1]===d[1][1]))return []
    const p=afin?recta([z[0],d[0][1]],[z[1],d[1][1]]):[0,1,delta,1]
    const parametros=afin?2:Number(delta!==0)
    lista.push({tipo:'transferida',base,p,formula:texto(p,'('+base.formula+')'),
      supuesto:afin?'cambio afín':delta?'traslación':'identidad',provisional:true,
      contrastable:d.length===1?!delta&&z[0]!==0:!afin&&z[0]!==z[1],
      parametros,soporte:d.length,errores:[],coste:parametros})
  }
  return lista
}

// Si la escala global falla, se puede aprender la diferencia y(x)−f(x).
// Apartar ambos extremos ANTES de buscar su forma. Sólo se admiten
// ajustes exactos sobre el interior y dos aciertos fuera de esa muestra.
function diferencias(origen,reglas,d){
  if(d.length<8||!respaldado(origen,reglas))return []
  const lista=[]
  for(const base of reglas){
    const cambios=d.map(([x,y])=>{
      const z=aplicar(base,x)
      return [x,z!==null&&cubierto(origen,base,x)?y-z:null]
    })
    if(cambios.some(([,y])=>!salida(y)))continue
    const interiores=cambios.slice(1,-1)
    const ajustes=buscar(interiores)
    for(const diferencia of ajustes){
      if(diferencia.provisional||diferencia.errores.length||diferencia.coste!==ajustes[0].coste)continue
      if(!['lineal','ciclo','residuos','tramos','valor absoluto','combinación','curva'].includes(diferencia.tipo))continue
      const r=verificar({tipo:'transferida',base,diferencia,parametros:diferencia.parametros+1,
        formula:'('+base.formula+') + ('+diferencia.formula+')'},d,0)
      if(r)lista.push(r)
    }
  }
  return lista.sort((a,b)=>a.coste-b.coste)
}

// Dos tablas insuficientes pueden identificar juntas una regla. Probar
// identidad de unidades, dejando fuera los extremos nuevos del destino.
// Las coincidencias en ambas tablas nunca sirven como controles.
function conjunta(origen,tabla){
  const d=tabla.limpios
  if(origen.origen||origen.datos.length<4||d.length<4)return null
  if(origen.datos.length>=24&&d.length>=8){
    const indices=unirIndices72(origen.datos,d)
      .map(t=>verificar({...t,supuesto:'bloques compartidos'},d,0)).filter(Boolean)
    if(indices.length)return construir(tabla,indices,'validada',origen,indices[0].controles)
  }
  const comunes=new Map(origen.datos),nuevas=[]
  for(const par of d){
    const [x,y]=par
    if(!comunes.has(x))nuevas.push(par)
    else if(comunes.get(x)!==y)return null
  }
  if(nuevas.length<4||nuevas.length+comunes.size>MAX_PARES)return null
  const controles=[nuevas[0],nuevas.at(-1)]
  const ajuste=inducir72([...origen.datos,...nuevas.slice(1,-1)])
  const reglas=ajuste.reglas.filter(r=>r.seleccionada)
  if(!reglas.length||!respaldado(ajuste,reglas))return null
  const propuestas=[]
  for(const base of reglas){
    if(base.tipo==='constante')continue
    const r=verificar({tipo:'transferida',supuesto:'identidad conjunta',base,
      p:[0,1,0,1],parametros:2,formula:base.formula},d,0)
    if(r)propuestas.push(r)
  }
  return propuestas.length?construir(tabla,propuestas,'validada',origen,controles):null
}

// Una tabla sin fórmula aún permite contrastar una correspondencia entre
// mediciones. No extrapola el origen ni sustituye una regla local respaldada.
// Se fijan dos anclas interiores y se requieren dos controles en los extremos.
function cotejarObservaciones(origen,tabla){
  const d=tabla.limpios
  if(origen.origen||d.length<5||origen.datos.length<=d.length)return null
  const interior=d.slice(1,-1)
  if(new Set(interior.map(([,y])=>y)).size<3)return null
  const [x,y]=interior[0],[t,v]=interior.find(([,w])=>w!==y)
  const observadas=Object.assign(Object.create(null),Object.fromEntries(origen.datos))
  const base={tipo:'observaciones',observadas,formula:'medición de origen'}
  const lista=[]
  for(const k of [1,-1])for(const [u,z] of origen.datos){
    const h=u-k*x,s=observadas[k*t+h]
    if(s===undefined||z===s)continue
    if(!interior.every(([a,b])=>{
      const w=observadas[k*a+h]
      return w!==undefined&&productosIguales(w-z,v-y,b-y,s-z)
    }))continue
    const p=recta([z,y],[s,v]),cambio=[0,k,h,1]
    const r=verificar({tipo:'transferida',base,entrada:cambio,p,parametros:3,
      supuesto:'correspondencia entre mediciones',
      formula:texto(p,'medición de origen('+texto(cambio)+')')},d,0)
    if(r)lista.push(r)
    if(lista.length>12)return null
  }
  return lista.length?construir(tabla,lista,'validada',origen,[d[0],d.at(-1)]):null
}

// Una suma de columnas discretas periódicas puede producir cientos de
// desplazamientos equivalentes. Calcular una vuelta común de los relojes
// permite contrastar su equivalencia sin multiplicar candidatos.
function periodoDiscreto(e){
  if(!e||e.op!=='suma')return 0
  let periodo=1
  const incluir=p=>{periodo=periodo*p/Number(mcd(BigInt(periodo),BigInt(p)))}
  for(const t of [e.u,e.v,e.t].filter(Boolean)){
    if(t.op==='x'||t.op==='q'){
      if(t.s)return 0
      if(t.op==='q')incluir(t.m)
    }else if(['r','d','c'].includes(t.op))incluir((t.p||1)*t.m*(t.op==='d'?2:1))
    else return 0
    if(t.s)incluir(2*t.s)
    if(periodo>256)return 0
  }
  return periodo
}

// Si f(x+m)−f(x) es constante basta ensayar un desplazamiento por fase.
// Una tabla de rectas de pendientes distintas no tiene esta propiedad.
function periodoAfin(r){
  if(r.periodoAfin)return r.periodoAfin
  if(r.periodo)return r.periodo
  if(r.ramas){
    const [,a,,b]=r.ramas[0]
    if(r.ramas.every(([c,u,,v])=>!c&&BigInt(a)*BigInt(v)===BigInt(b)*BigInt(u)))
      return r.ramas.length
  }
  if(r.terminos&&r.terminos.every(t=>['fase','faseCuadrada','distancia'].includes(t.op))){
    return r.terminos.reduce((m,t)=>m*t.m/Number(mcd(BigInt(m),BigInt(t.m))),1)
  }
  return 0
}

function desplazamientos(m,delta){
  if(m&&m<=256)return Array.from({length:m},(_,i)=>i-Math.floor(m/2))
  // La primera ventana cubre desplazamientos pequeños. La segunda
  // también admite tablas alejadas cuyos centros se corresponden.
  const centros=new Set()
  for(let i=-64;i<=64;i++)centros.add(i)
  for(let i=delta-16;i<=delta+16;i++)centros.add(i)
  return centros
}

// Probar la proporcionalidad sin reducir una fracción por cada intento.
function productosIguales(a,b,c,d){
  const u=a*b,v=c*d
  return Number.isSafeInteger(u)&&Number.isSafeInteger(v)?u===v:
    BigInt(a)*BigInt(b)===BigInt(c)*BigInt(d)
}

// Recalibrar ambas coordenadas. La escala y el desplazamiento de salida
// se fijan con dos etiquetas interiores. El resto del interior filtra
// los cambios de entrada. Los dos extremos sólo refutan propuestas.
function alinear(origen,reglas,d,directas,incluirIdentidad=false){
  if(d.length<5||!respaldado(origen,reglas))return []
  const ajuste=d.slice(1,-1)
  const [x,y]=ajuste[0],otra=ajuste.find(([,v])=>v!==y)
  if(!otra)return []
  const [t,v]=otra
  const centro=(x+ajuste.at(-1)[0])/2
  const medio=(origen.rango[0]+origen.rango[1])/2
  const lista=[]
  const cache=new Map()
  for(const base of reglas){
    const valores=new Map()
    cache.set(base,u=>{
      if(!entrada(u))return null
      if(!valores.has(u))valores.set(u,aplicar(base,u))
      return valores.get(u)
    })
  }
  // Cambiar la magnitud de la unidad consume otro parámetro. Sólo es
  // posible dividir por q si el interior ocupa una misma clase módulo q.
  const escalas=[[1,1]]
  if(!directas.length&&d.length>=6){
    for(let q=1;q<=4;q++){
      if(!ajuste.every(([u])=>(u-x)%q===0))continue
      for(let a=1;a<=4;a++)if(a!==q&&mcd(BigInt(a),BigInt(q))===1n)escalas.push([a,q])
    }
  }
  for(const [a,q] of escalas){
    if(a!==q&&lista.some(r=>r.parametros===3))break
    for(const base of reglas){
      if(base.tipo==='lineal'||base.tipo==='constante')continue
      const evaluar=cache.get(base)
      const m=periodoAfin(base)||(!directas.length&&periodoDiscreto(base.discreta))
      // Aun si la identidad pasó, las fases ausentes pueden ocultar un
      // corrimiento. Contrastar también los orígenes periódicos en ese caso.
      if(directas.length&&(!m||new Set(ajuste.map(([u])=>fase(u,m))).size===m))continue
      const firmas=new Set()
      function distinta(r){
        if(!m||m>256)return true
        // Un período y la primera fase repetida fijan también la deriva.
        const serie=Array.from({length:m+1},(_,i)=>aplicar(r,fase(x,q)+i*q))
        if(serie.includes(null))return true
        const clave=serie.join(',')
        if(firmas.has(clave))return false
        firmas.add(clave)
        return true
      }
      for(const r of directas)if(r.base===base)distinta(r)
      for(const signo of [1,-1]){
        const k=signo*a
        for(const j of desplazamientos(m,Math.round(medio-k*centro/q))){
          const h=q*j+fase(-k*x,q)
          if(k===1&&q===1&&!h&&!incluirIdentidad)continue
          const z=evaluar((k*x+h)/q),s=evaluar((k*t+h)/q)
          if(z===null||s===null||z===s)continue
          if(!ajuste.every(([u,b])=>{
            const w=evaluar((k*u+h)/q)
            return w!==null&&productosIguales(w-z,v-y,b-y,s-z)
          }))continue
          const p=recta([z,y],[s,v]),cambio=[0,k,h,q]
          const candidato={tipo:'transferida',base,p,entrada:cambio,
            supuesto:'cambio de coordenadas',parametros:a===q?3:4}
          const r=verificar(candidato,d,0)
          if(!r||!distinta(r))continue
          r.formula=texto(p,'f('+texto(cambio)+')')+' con f(x) = '+base.formula
          lista.push(r)
          // Exceso de ambigüedad. Nunca desempatar por orden de generación.
          if(lista.length>32)return null
        }
      }
    }
  }
  // Si hay desfases rivales, volver a calcular la identidad con el
  // mismo interior y la misma penalización que las otras fases.
  if(lista.length)for(const r of directas){
    const p=recta([aplicar(r.base,x),y],[aplicar(r.base,t),v])
    lista.unshift({...r,p,coste:3})
  }
  return lista
}

// Para validar la calibración afín se ajustan dos anclas con salidas de
// origen distintas. Cada ancla restante es un control obligatorio.
export function transferir72(modelo,anclas){
  const origen=recuperar(modelo)
  if(origen.etapas)throw new TypeError('Transfiere primero las etapas de la composición.')
  const tabla=leer(anclas)
  const local=estado=>construir(tabla,buscar(tabla.limpios),estado,origen)
  if(tabla.contradicciones.length)return local('refutada')
  const reglas=origen.reglas.filter(r=>r.seleccionada)
  if(origen.estado!=='candidata'||!reglas.length||!tabla.limpios.length){
    const alternativa=local('insuficiente')
    if(origen.estado==='insuficiente'&&alternativa.estado==='insuficiente')
      return conjunta(origen,tabla)??cotejarObservaciones(origen,tabla)??alternativa
    return alternativa
  }
  if(tabla.limpios.some(([x])=>origen.anomalias.includes(x)||bordeInestable(origen,x)))return local('insuficiente')
  if(tabla.limpios.length<3){
    const tentativas=tantear(origen,reglas,tabla.limpios)
    return construir(tabla,[...tentativas,...buscar(tabla.limpios)],'insuficiente',origen)
  }
  const aceptadas=[]
  let controles=[],incompleta=false
  for(const base of reglas){
    const muestras=tabla.limpios.map(([x,y])=>[aplicar(base,x),y])
    if(muestras.some(([z])=>z===null)){incompleta=true;continue}
    const i=muestras.findIndex(([z])=>z!==muestras[0][0])
    if(i<0){
      if(muestras.every(([,y])=>y===muestras[0][1]))incompleta=true
      continue
    }
    const p=recta(muestras[0],muestras[i])
    if(!p[1])continue
    const r=verificar({tipo:'transferida',p,base,parametros:2,
      formula:texto(p,'('+base.formula+')')},tabla.limpios,0)
    if(!r)continue
    // Dos ajustes afines no constantes que pasan todos los controles
    // comparten la primera ancla con salida distinta y el mismo control.
    controles=tabla.limpios.filter((_,j)=>j!==0&&j!==i)
    aceptadas.push(r)
  }
  const alternativas=buscar(tabla.limpios)
  const rivales=alternativas.filter(r=>!r.provisional&&!r.errores.length&&r.coste===alternativas[0].coste)
  const alineadas=alinear(origen,reglas,tabla.limpios,aceptadas)
  if(!alineadas){
    // Un pliegue sin vértice observado puede multiplicar las alineaciones
    // equivalentes dentro de la muestra y agotarlas fuera. Sólo en el caso
    // sin calibración, buscar una explicación sin el pliegue sin contrastar.
    const sinGiro=t=>t&&(t.op==='abs'&&(t.k+origen.rango[0]>=0||t.k+origen.rango[1]<=0)||
      sinGiro(t.a)||sinGiro(t.b))
    if(!origen.origen&&reglas.every(r=>r.curva?.terminos.some(sinGiro))){
      const otras=buscarAbstracciones73(origen.datos,verificar,mcd)
      if(otras.length&&otras[0].coste<=reglas[0].coste){
        const ajuste=alinear(origen,otras,tabla.limpios,[],true)
        if(ajuste?.length)return construir(tabla,ajuste,'validada',origen,
          [tabla.limpios[0],tabla.limpios.at(-1)],rivales)
      }
    }
    return construir(tabla,alternativas,'insuficiente',origen)
  }
  if(alineadas.length){
    const extremos=[tabla.limpios[0],tabla.limpios.at(-1)]
    return construir(tabla,alineadas,'validada',origen,extremos,rivales)
  }
  if(aceptadas.length)return construir(tabla,aceptadas,'validada',origen,controles,rivales)
  if(!incompleta&&!alternativas.some(r=>!r.provisional&&!r.errores.length)){
    const ajustes=diferencias(origen,reglas,tabla.limpios)
    if(ajustes.length)return construir(tabla,ajustes,'validada',origen,[tabla.limpios[0],tabla.limpios.at(-1)])
  }
  return construir(tabla,alternativas,incompleta?'insuficiente':'refutada',origen)
}

export function componer72(primero,segundo){
  const a=recuperar(primero), b=recuperar(segundo)
  const estado=a.estado==='contradiccion'||b.estado==='contradiccion'?'contradiccion':
    a.estado==='candidata'&&b.estado==='candidata'?'candidata':'insuficiente'
  return registrar({etapas:[a,b],nivel:Math.max(a.nivel,b.nivel)+1,estado,
    datos:[],reglas:[],anomalias:[],contradicciones:[],rango:[],transferencia:'ninguna'})
}

function bordeInestable(m,x){
  if(!m.anomalias.length)return false
  const [a,b]=m.rango
  return (x<a&&m.anomalias.includes(a))||(x>b&&m.anomalias.includes(b))
}
function cuestion(x){
  return x===null?null:'¿Qué salida observas para x = '+x+'?'
}
function vecindad(m,x){
  const xs=m.datos.map(d=>d[0]), [a,b]=m.rango
  const unicos=new Set()
  const incluir=u=>{if(entrada(u)&&u!==x)unicos.add(u)}
  if(x!==undefined && b!==undefined){
    const extremo=x>b?b:x<a?a:null
    if(extremo!==null)incluir(Math.floor((extremo+x)/2))
  }
  for(const u of [...m.anomalias,...xs]){
    incluir(u-1);incluir(u+1);incluir(-u)
    if(m.anomalias.includes(u)){incluir(u-2);incluir(u+2)}
  }
  for(let i=1;i<xs.length;i++)incluir(Math.floor((xs[i-1]+xs[i])/2))
  for(const r of m.reglas)if(r.seleccionada&&r.entrada){
    const [,k,h,q]=r.entrada
    for(const [u] of m.origen.datos)incluir((q*u-h)/k)
    if(q>1)for(const u of xs){incluir(u-q);incluir(u+q)}
    break
  }
  if(m.transferencia==='insuficiente')for(const [u] of m.origen.datos)incluir(u)
  if(!xs.length){incluir(0);incluir(1);incluir(-1)}
  return [...unicos]
}
function preguntar(m,x){
  return cuestion(sugerir72(m,vecindad(m,x)))
}
function desconocer(estado,motivo,pregunta,evidencia=[]){
  return {estado,valor:null,confianza:0,motivo,pregunta,evidencia}
}
function probarTraslado(m,x,tentativas){
  const pregunta=preguntar(m,x)
  const evidencia=m.reglas.map(r=>({formula:r.formula,x,pronostico:aplicar(r,x),
    supuesto:r.supuesto??'ajuste local',soporte:r.soporte,provisional:true}))
  const [primera]=tentativas
  const valor=evidencia[0].pronostico
  if(tentativas.some(r=>r.supuesto==='cambio afín'))return desconocer('desconocido',
    'Las dos anclas ajustan la escala y el desplazamiento. Falta un control.',pregunta,evidencia)
  if(tentativas.some(r=>!r.contrastable))return desconocer('desconocido',
    'Una sola salida de origen deja indeterminado el cambio de escala. Prueba otra salida.',pregunta,evidencia)
  if(valor===null||tentativas.some(r=>!cubierto(m.origen,r.base,x)||aplicar(r,x)!==valor))
    return desconocer('ambiguo','El origen no da un valor común en una fase cubierta.',pregunta,evidencia)
  const fuente=predecir72(m.origen,x)
  if(fuente.valor===null)return desconocer('ambiguo','El propio origen requiere otra observación.',pregunta,evidencia)
  // El ajuste local de dos puntos interpola siempre. Se muestra aunque
  // disienta y se propone una medición que pueda decidir entre los dos.
  const [a,b]=m.origen.rango, distancia=Math.max(0,x-b,a-x)
  const limite=(m.datos.length===1?0.12:0.24)/(1+distancia/Math.max(1,b-a))
  const confianza=+Math.min(limite,fuente.confianza).toFixed(4)
  if(!confianza)return desconocer('desconocido','La extrapolación necesita un control más cercano.',pregunta,evidencia)
  return {estado:'hipotesis',valor,confianza,pregunta,evidencia,
    motivo:'Hipótesis provisional de '+primera.supuesto+' con '+m.datos.length+
      (m.datos.length===1?' ancla':' anclas')+'. Falta validar la relación con otra medición.'}
}
function encadenar(m,x){
  const [a,b]=m.etapas
  const uno=predecir72(a,x)
  if(uno.valor===null)return {...uno,motivo:'Primera etapa. '+uno.motivo}
  if(!entrada(uno.valor))return desconocer('desconocido','El enlace excede los límites de entrada.',null,uno.evidencia)
  const dos=predecir72(b,uno.valor)
  const evidencia=[...uno.evidencia,...dos.evidencia]
  const resultado={...dos,evidencia,confianza:Math.min(uno.confianza,dos.confianza),
    motivo:'El primer resultado es '+uno.valor+'. Segunda etapa. '+dos.motivo}
  if(dos.valor===null)return resultado
  if(uno.estado==='hipotesis')resultado.estado='hipotesis'
  if(!resultado.pregunta)resultado.pregunta=uno.pregunta
  return resultado
}
export function predecir72(modelo,x){
  if(!entrada(x))throw new RangeError('Entrada fuera de límites.')
  const m=recuperar(modelo)
  if(m.etapas)return encadenar(m,x)
  if(m.contradicciones.includes(x)){
    const ys=m.datos.filter(([u])=>u===x).map(([,v])=>v)
    return desconocer('contradiccion','Hay varias mediciones incompatibles.',
      '¿Qué salida es correcta para x = '+x+'?', [{x,observaciones:ys}])
  }
  const dato=m.datos.find(([u])=>x===u)
  if(dato){
    const rara=m.anomalias.includes(x)
    return {estado:'conocido',valor:dato[1],confianza:rara?0.5:1,
      motivo:rara?'Observación atípica que necesita réplica.':'Medición registrada.',
      pregunta:rara?cuestion(x):null,evidencia:[{x,observada:dato[1]}]}
  }
  if(m.contradicciones.length)return desconocer('contradiccion','Hay que aclarar los datos antes de generalizar.',
    '¿Qué salida es correcta para x = '+m.contradicciones[0]+'?')
  const elegidas=m.reglas.filter(r=>r.seleccionada)
  if(!elegidas.length){
    const tentativas=m.reglas.filter(r=>r.provisional&&r.base)
    if(tentativas.length)return probarTraslado(m,x,tentativas)
    const alternativas=m.reglas.filter(r=>r.provisional).map(r=>({formula:r.formula,x,pronostico:aplicar(r,x)}))
    if(new Set(alternativas.map(d=>d.pronostico)).size>1)return desconocer('ambiguo',
      'Dos o más reglas explicarían la muestra con continuaciones distintas.',preguntar(m,x),alternativas)
    return desconocer('desconocido',m.datos.length<3?'Faltan observaciones distintas.':
      'Ninguna hipótesis tiene respaldo suficiente.',preguntar(m,x),alternativas)
  }
  if(m.transferencia==='insuficiente'&&elegidas.every(r=>r.tipo==='constante'))return desconocer('ambiguo',
    'Falta un control que distinga la regla del origen de una salida constante.',preguntar(m,x))
  const evidencia=elegidas.map(r=>({formula:r.formula,soporte:r.soporte,errores:r.errores,x,
    ...(r.entrada?{entradaOrigen:polinomio(r.entrada,x),supuesto:r.supuesto}:{}),
    ...(r.base?.observadas?{observadaOrigen:aplicar(r.base,polinomio(r.entrada,x))}:{}),
    pronostico:aplicar(r,x)}))
  if(bordeInestable(m,x))return desconocer('ambiguo',
    'La discrepancia del extremo podría iniciar un nuevo régimen.',preguntar(m,x),evidencia)
  if(m.transferencia==='validada'&&(m.origen.anomalias.includes(x)||bordeInestable(m.origen,x)))
    return desconocer('ambiguo','La excepción de origen necesita un control en destino.',preguntar(m,x),evidencia)
  const fueraDeMalla=m.paso>1&&(x-m.referencia)%m.paso!==0
  if(fueraDeMalla&&m.anomalias.some(u=>(u-m.referencia)%m.paso!==0))return desconocer('ambiguo',
    'La discrepancia y el objetivo quedan fuera de la serie regular. Hay que investigar esa fase.',preguntar(m,x),evidencia)
  const valor=evidencia[0].pronostico
  if(evidencia.some(d=>d.pronostico!==valor))return desconocer('ambiguo',
    'Las hipótesis compatibles dan salidas distintas.',preguntar(m,x),evidencia)
  const locales=(m.rivales??[]).map(r=>({formula:r.formula,soporte:r.soporte,errores:[],x,
    pronostico:aplicar(r,x),local:true})).filter(e=>e.pronostico!==null)
  const disenso=locales.some(e=>e.pronostico!==valor)
  if(disenso){
    evidencia.push(...locales)
    // Si los ajustes locales empatan, el origen puede separar los rivales.
    if(!locales.some(e=>e.pronostico===valor))return desconocer('ambiguo',
      'El ajuste local y la transferencia discrepan. Hace falta separarlos.',preguntar(m,x),evidencia)
  }
  const regla=elegidas[0]
  if(valor===null){
    if(regla.corte && x>regla.corte[0]&&x<regla.corte[1]){
      const [a,b]=regla.corte
      const controles=[a+1,b-1,Math.floor((a+b)/2)].filter(u=>u!==x)
      return desconocer('ambiguo','El punto de cambio está en un intervalo sin medir.',
        cuestion(sugerir72(m,controles)??x),evidencia)
    }
    if(regla.base?.observadas)return desconocer('desconocido',
      'La entrada correspondiente no se midió en el origen.',preguntar(m,x),evidencia)
    return desconocer('desconocido','El valor no está definido como entero dentro de los límites.',preguntar(m,x),evidencia)
  }
  const [a,b]=m.rango
  const lejos=Math.max(0,x-b,a-x),exceso=lejos/Math.max(1,b-a)
  const respaldo=Math.min(...elegidas.map(r=>r.soporte-r.parametros))
  const faseNueva=fueraDeMalla||elegidas.some(r=>fasePendiente(r,x))
  // Índice conservador inspirado en el límite inferior de Wilson para
  // aciertos sin fallos. Los residuos de ajuste no son controles aleatorios.
  // Se penalizan además los huecos entre observaciones enteras.
  const libres=Math.max(0,respaldo),densidad=m.datos.length/Math.max(1,b-a+1)
  const prudencia=libres/(libres+1.96**2)*Math.sqrt((1+densidad)/2)
  const limite=Math.min(...elegidas.map(limiteEstructura))
  const conjunta=elegidas.some(r=>r.supuesto==='identidad conjunta')
  const cambio=elegidas.some(r=>r.entrada)
  let extension=exceso
  if(cambio){
    const [u,v]=m.origen.rango
    for(const {entradaOrigen:t=x} of evidencia)
      extension=Math.max(extension,(u-t)/Math.max(1,v-u),(t-v)/Math.max(1,v-u))
  }
  const confianza=+Math.max(0.1,Math.min(prudencia,limite,disenso?0.3:1,lejos?0.74:0.94,faseNueva?0.55:1,
    m.anomalias.length?0.66:1,m.origen?0.77:1)/(1+extension/2)).toFixed(3)
  let pregunta=null
  if(disenso||faseNueva||limite<1)pregunta=preguntar(m,x)
  else if(lejos){
    const l=x>b?b:a,signo=Math.sign(x-l)
    const u=lejos>1?l+signo*Math.floor(lejos/2):x+signo
    if(entrada(u))pregunta=cuestion(u)
  }
  if(!pregunta&&prudencia<0.8)pregunta=preguntar(m,x)
  return {estado:'hipotesis',valor,confianza,evidencia,pregunta,
    motivo:disenso?'Sólo una parte de los ajustes locales respalda la transferencia. Hay que distinguirlos.':
      conjunta?'Ambas tablas juntas sugieren una regla común. Conviene verificar la identidad en destino.':
      regla.base?.observadas?'La correspondencia usa mediciones de origen. Conviene comprobarla en destino.':
      cambio?'La hipótesis cambia las coordenadas de entrada y salida. Conviene comprobarlas en otra medición.':
      faseNueva?'La muestra no cubre todas las clases de entradas. Hay que probar otra fase.':
      lejos?'Extrapolación fuera del intervalo medido. Puede haber cambios aún sin observar.':
      'Predicción de una regla compatible dentro del intervalo observado.'}
}

// Alternativas sólo para elegir un experimento. Todas coinciden con lo
// medido por construcción. No participan en el ajuste ni la confianza.
function explorarLimites(m,opciones){
  if(m.origen||m.estado!=='candidata'||!opciones.length||opciones.some(r=>r.provisional||r.errores.length||r.corte))return null
  const [a,b]=m.rango, ys=m.datos.map(([,y])=>y)
  const lo=Math.min(...ys), hi=Math.max(...ys)
  if(lo===hi)return null
  return (x,hist)=>{
    if(hist.size>1)return 0
    const y=hist.size?hist.keys().next().value:aplicar(opciones[0],x)
    if(y===null)return 0
    // Comparar con f(±|x|) y con conservar el signo de las salidas por
    // recorte o reflejo. Sólo se ensaya el signo observado en toda la tabla.
    const valores=new Set([y])
    if(a>=0&&x<0||b<=0&&x>0){
      const espejo=aplicar(opciones[0],-x)
      if(espejo!==null&&opciones.every((r,i)=>!i||aplicar(r,-x)===espejo))valores.add(espejo)
    }
    if(lo>=0&&y<0||hi<=0&&y>0)valores.add(0).add(-y)
    const signo=1-1/valores.size
    // Un tope empírico cuesta un parámetro. Su peso es menor que el de
    // explorar una fase. No contar dos veces una misma respuesta posible.
    if(y<lo||y>hi){
      const tope=y<lo?lo:hi, reflejo=2*tope-y
      valores.add(tope)
      if(salida(reflejo))valores.add(reflejo)
    }
    return 2*signo+0.5*(1-1/valores.size)
  }
}

// Puntuación determinista. Primero separar modelos que divergen, después
// comprobar bordes sospechosos y cubrir intervalos sin observaciones.
export function sugerir72(modelo,candidatos){
  const m=recuperar(modelo)
  if(m.etapas)throw new TypeError('Elige la etapa para investigar.')
  candidatos??=vecindad(m)
  if(!Array.isArray(candidatos)||candidatos.length>2048)throw new RangeError('Hasta 2048 entradas por búsqueda.')
  const vistos=new Set(m.datos.map(([u])=>u))
  const opciones=[...m.reglas.filter(r=>r.seleccionada||r.provisional),...(m.rivales??[])]
  const limites=explorarLimites(m,opciones)
  const cambios=opciones.filter(r=>r.entrada)
  const origen=m.transferencia==='insuficiente'?m.origen.reglas.find(r=>r.seleccionada):null
  const z=origen?new Set(m.datos.map(([u])=>aplicar(origen,u))):null
  let mejor=null,max=-Infinity,hayControl=false
  for(let i=0;i<candidatos.length;i++){
    const x=propio(candidatos,i)
    if(!entrada(x))throw new RangeError('Candidato fuera de límites.')
    if(vistos.has(x))continue
    const hist=new Map()
    if(opciones.length>1)for(const r of opciones){
      const y=aplicar(r,x)
      hist.set(y,(hist.get(y)||0)+1)
    }
    let disenso=opciones.length>1?1:0
    for(const n of hist.values())disenso-=(n/opciones.length)**2
    let distancia=2*MAX_X
    for(const u of vistos)distancia=Math.min(distancia,Math.abs(u-x))
    let interes=0
    if(bordeInestable(m,x))interes=3+1/distancia
    else if(m.anomalias.some(u=>Math.abs(x-u)===1))interes=2
    else if(opciones.some(r=>r.tipo==='tramos'&&r.corte[0]<x&&x<r.corte[1]))interes=1
    let control=cambios.length>0&&cambios.every(r=>aplicar(r,x)!==null)
    if(control&&cambios.every(r=>{
      const u=polinomio(r.entrada,x)
      return u>=m.origen.rango[0]&&u<=m.origen.rango[1]
    }))interes++
    if(origen){
      const v=aplicar(origen,x)
      control=v!==null&&cubierto(m.origen,origen,x)&&opciones.every(r=>!r.base||aplicar(r,x)!==null)
      if(control&&!z.has(v))interes+=2
    }
    const alcance=vistos.size?Math.log1p(distancia):-Math.log1p(Math.abs(x))
    const explorar=(m.paso>1 && mcd(BigInt(x-m.referencia),BigInt(m.paso))===1n)||
      opciones.some(r=>fasePendiente(r,x))?0.5:0
    const prioridad=100*disenso+interes+(limites?.(x,hist)??0)+explorar+alcance/32
    if(control&&!hayControl||control===hayControl&&prioridad>max){
      max=prioridad;mejor=x;hayControl=control
    }
  }
  return mejor
}

export function investigar72(consultar,{candidatos,presupuesto=12,datos=[],detener=()=>false}={}){
  if(typeof consultar!=='function'||typeof detener!=='function')throw new TypeError('Se requieren funciones síncronas.')
  if(!Number.isInteger(presupuesto)||presupuesto<0||presupuesto>MAX_PARES)throw new RangeError('Presupuesto entre 0 y 256.')
  let modelo=inducir72(datos)
  const traza=[]
  const conjunto=candidatos??Array.from({length:65},(_,i)=>i-32)
  while(traza.length<presupuesto){
    if(detener({modelo,usadas:traza.length,restantes:presupuesto-traza.length}))return {estado:'detenida',modelo,traza}
    if(modelo.datos.length>=MAX_PARES)return {estado:'agotada',modelo,traza}
    const x=sugerir72(modelo,conjunto)
    if(x===null)return {estado:'agotada',modelo,traza}
    const prediccion=predecir72(modelo,x)
    const y=consultar(x)
    const siguiente=actualizar72(modelo,x,y)
    const resultado=prediccion.valor===null?'abstencion':prediccion.valor===y?'confirmacion':'refutacion'
    traza.push({x,y,prediccion,resultado})
    modelo=siguiente
  }
  return {modelo,traza,estado:'presupuesto'}
}
