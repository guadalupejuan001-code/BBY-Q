import {descubrirOperador73,aplicarOperador73,evidenciaOperador73} from './abstraerOperador73.mjs'
// Síntesis sobre relaciones finitas. La entrada de cada ejemplo es uno
// o dos vértices. Las entidades nunca son constantes de un programa.
// La búsqueda trabaja con conjuntos de destinos para no elegir un camino
// arbitrario cuando un enlace tiene varias imágenes.
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
const ids=v=>typeof v==='string'&&v.length<=48&&v.trim()===v&&/^[\p{L}\p{N}][\p{L}\p{N}\p{M}_ -]*$/u.test(v)&&!reservado24(v)&&!sinRegistro45(v)
const lista=x=>Array.isArray(x)?x:[x]
const unico=x=>x!==0&&(x&(x-1))===0
const indice=bit=>31-Math.clz32(bit)
const exigir=(ok,msg='Grafo inválido.')=>{if(!ok)throw Error(msg)}
const firma=e=>JSON.stringify([lista(e.entrada),e.hechos.map(h=>JSON.stringify(h)).sort()])
export function validarHechos73(h){
 exigir(Array.isArray(h)&&h.length>=1&&h.length<=80,'Se necesitan de 1 a 80 relaciones.')
 const nodos=new Set(),roles=new Set(),vistos=new Set()
 for(const f of h){
  exigir(Array.isArray(f)&&f.length===3&&f.every(ids),'Usa ternas de etiquetas breves, sin datos reservados.')
  const [a,r,b]=f
  nodos.add(a);nodos.add(b);roles.add(r)
  const k=JSON.stringify(f)
  exigir(!vistos.has(k),'Una relación ya aparece en este grafo.')
  vistos.add(k)
 }
 exigir(nodos.size<=30&&roles.size<=16,'Se admiten 30 entidades y 16 relaciones por escena.')
 return nodos
}
function validarCaso(e,ejemplo){
 exigir(e&&typeof e==='object'&&Object.keys(e).every(k=>k==='entrada'||k==='hechos'||ejemplo&&k==='salida'),'Revisa los campos de la escena.')
 const nodos=validarHechos73(e.hechos),xs=lista(e.entrada)
 exigir(xs.length>=1&&xs.length<=2&&xs.every(x=>nodos.has(x)),'Indica una o dos entidades presentes en la escena.')
 if(ejemplo)exigir(nodos.has(e.salida),'La salida de ejemplo debe estar representada en la escena.')
}
export function validarRed73(datos){
 exigir(Array.isArray(datos)&&datos.length>=1&&datos.length<=32,'Se admiten de 1 a 32 demostraciones.')
 datos.forEach(e=>validarCaso(e,true))
 exigir(datos.every(e=>lista(e.entrada).length===lista(datos[0].entrada).length),'Mantén el número de entradas.')
}
export function agregarRed73(previos,nuevos,corregir=false){
 validarRed73(nuevos)
 const conocidos=new Set(previos.map(firma)),cambios=new Set(nuevos.map(firma))
 if(corregir)exigir([...cambios].every(k=>conocidos.has(k)),'Para rectificar debes identificar una escena existente.')
 const base=corregir?previos.filter(e=>!cambios.has(firma(e))):previos.slice()
 const vistos=new Set(base.map(e=>JSON.stringify([firma(e),e.salida])))
 for(const e of nuevos){
  const k=JSON.stringify([firma(e),e.salida])
  if(!vistos.has(k)){vistos.add(k);base.push(e)}
 }
 validarRed73(base)
 return base
}
export function indexarRed73(e){
 const idx=new Map(),nombres=[],mapa=new Map()
 function id(s){
  if(!idx.has(s)){idx.set(s,idx.size);nombres.push(s)}
  return idx.get(s)
 }
 for(const [a,r,b] of e.hechos){
  const u=id(a),v=id(b)
  if(!mapa.has(r))mapa.set(r,[new Uint32Array(30),new Uint32Array(30)])
  const [ida,vuelta]=mapa.get(r)
  ida[u]|=1<<v;vuelta[v]|=1<<u
 }
 return {idx,nombres,mapa,origen:lista(e.entrada).map(x=>1<<idx.get(x)),meta:e.salida===undefined?0:1<<idx.get(e.salida)}
}
function mover(x,tabla){
 if(!tabla)return 0
 let y=0
 while(x){
  const bit=x&-x
  y|=tabla[indice(bit)]
  x^=bit
 }
 return y
}
function camino(origen,pasos){return {origen,pasos}}
const falta=(estado,motivo,examinadas=0)=>({estado,motivo,programas:[],examinadas})
export function inducirRed73(datos){
 validarRed73(datos)
 const unicos=new Map()
 for(const e of datos){
  const k=firma(e)
  if(unicos.has(k)&&unicos.get(k).salida!==e.salida)return falta('contradiccion','Una misma consulta tiene dos salidas. Rectifica su observación.')
  unicos.set(k,e)
 }
 if(unicos.size<2)return falta('insuficiente','Hace falta una segunda demostración distinta.')
 const gs=[...unicos.values()].map(indexarRed73)
 return descubrirOperador73(gs,sintetizarRed73(gs))
}
// API interna para campañas de grafos ya validados e indexados.
export function sintetizarRed73(gs,contrastar=true){
 const roles=[...gs[0].mapa.keys()].filter(r=>gs.every(g=>g.mapa.has(r))).sort()
 if(!roles.length)return falta('insuficiente','No hay relaciones comunes entre las demostraciones.')
 const aridad=gs[0].origen.length
 let examinadas=0,coste=Infinity,programas=[]
 const parciales=[]
 let frontera=Array.from({length:aridad},(_,origen)=>({origen,pasos:[],estados:gs.map(g=>g.origen[origen])}))
 function considerar(p,c){
  if(c<coste){coste=c;programas=[]}
  if(c===coste)programas.push(p)
 }
 // Búsqueda por coste de descripción. No se descartan programas porque
 // empaten en destinos en los datos de ajuste: pueden discrepar fuera de ellos.
 for(let longitud=1;longitud<=6&&longitud<=coste&&frontera.length;longitud++){
  const hijos=[]
  for(const base of frontera)for(const r of roles)for(const inv of [0,1]){
   if(++examinadas>36000)return falta('presupuesto','Se agotó la búsqueda de caminos.',examinadas)
   const estados=[]
   let cubre=true,exacta=true
   for(let j=0;j<gs.length;j++){
    const x=mover(base.estados[j],gs[j].mapa.get(r)[inv])
    if(!x)break
    estados.push(x)
    if(!(x&gs[j].meta))cubre=false
    if(x!==gs[j].meta)exacta=false
   }
   if(estados.length!==gs.length)continue
   const paso=camino(base.origen,[...base.pasos,{rol:r,inverso:!!inv}])
   if(cubre&&exacta)considerar([paso],longitud)
   if(cubre&&!exacta&&longitud+2<=coste&&longitud<=4){
    for(const previo of parciales){
     const c=longitud+previo.paso.pasos.length+1
     if(c>7||c>coste)continue
     if(++examinadas>36000)return falta('presupuesto','Se agotó la búsqueda de intersecciones.',examinadas)
     if(estados.every((x,i)=>(x&previo.estados[i])===gs[i].meta))considerar([previo.paso,paso],c)
    }
    parciales.push({paso,estados})
   }
   if(longitud<coste&&longitud<6)hijos.push({...paso,estados})
  }
  frontera=hijos
 }
 // Una única arista funcional puede iterarse hasta un extremo. Exigir
 // profundidades distintas en las demostraciones para justificar el salto.
 if(!programas.length){
  for(let origen=0;origen<aridad;origen++)for(const rol of roles)for(const inverso of [false,true]){
   const p={origen,pasos:[{rol,inverso}],repetir:'hasta_fin'}
   const profundidades=new Set()
   if(gs.every(g=>{
    const {valor,n}=terminal(g,p)
    profundidades.add(n)
    return valor===g.meta
   })&&profundidades.size>=2)considerar([p],7)
  }
 }
 if(!programas.length)return falta('sin_regla','Ningún camino de la gramática explica las demostraciones.',examinadas)
 if(programas.length>128)return falta('presupuesto','Hay demasiados programas equivalentes en estos datos.',examinadas)
 // Un enlace directo puede ser un indicador accidental de otro mecanismo.
 // Probar si todavía hay una explicación cuando ese indicador desaparece.
 // Se conservan las competidoras y sólo se afirmará lo que todas predigan.
 if(contrastar&&coste===1&&programas.length===1){
  const rol=programas[0][0].pasos[0].rol
  const sin=gs.map(g=>{
   const mapa=new Map(g.mapa)
   mapa.delete(rol)
   return {...g,mapa}
  })
  const alternativa=sintetizarRed73(sin,false)
  examinadas+=alternativa.examinadas
  if(alternativa.estado==='presupuesto'||alternativa.programas.length>=128)
   return falta('presupuesto','No se pudo acotar el conjunto de explicaciones rivales.',examinadas)
  programas.push(...alternativa.programas)
 }
 return {estado:programas.length===1?'hipotesis':'ambiguo',aridad,ejemplos:gs.length,coste,examinadas,programas}
}
function terminal(g,p){
 const t=p.pasos[0],tabla=g.mapa.get(t.rol)?.[+t.inverso]
 let valor=g.origen[p.origen],vistos=0,n=0
 while(valor&&!(vistos&valor)){
  vistos|=valor
  const otro=mover(valor,tabla)
  if(!otro&&n)return {valor,n}
  if(!unico(otro))break
  valor=otro;n++
 }
 return {valor:0,n}
}
function seguir(g,p){
 if(p.operador)return aplicarOperador73(g,p)
 if(p.repetir)return terminal(g,p).valor
 let x=g.origen[p.origen]
 for(const t of p.pasos){
  x=mover(x,g.mapa.get(t.rol)?.[+t.inverso])
  if(!x)break
 }
 return x
}
export function resultadoRed73(modelo,g){
 if(!modelo.programas.length)return {estado:modelo.estado,valor:null,motivo:modelo.motivo}
 exigir(g.origen.length===modelo.aridad,'El número de entradas no coincide con las demostraciones.')
 let acuerdo=0,todos=0,incompletos=0,discrepa=false
 for(const programa of modelo.programas){
  let x=seguir(g,programa[0])
  if(programa.length===2)x&=seguir(g,programa[1])
  if(!x)incompletos++
  if(!unico(x)||acuerdo&&x!==acuerdo)discrepa=true
  if(!acuerdo)acuerdo=x
  todos|=x
 }
 if(!discrepa)return {estado:'hipotesis',valor:g.nombres[indice(acuerdo)]}
 return {estado:incompletos?'insuficiente':'ambiguo',valor:null,
  candidatos:g.nombres.filter((_,i)=>todos&(1<<i)),incompletos}
}
function evidencia(g,p,valor){
 if(p.operador)return evidenciaOperador73(g,p)
 if(p.repetir)p={...p,pasos:Array(terminal(g,p).n).fill(p.pasos[0])}
 const capas=[g.origen[p.origen]]
 for(const t of p.pasos)capas.push(mover(capas.at(-1),g.mapa.get(t.rol)?.[+t.inverso]))
 let bit=1<<g.idx.get(valor)
 const filas=[]
 for(let j=p.pasos.length-1;j>=0;j--){
  const t=p.pasos[j],actual=g.nombres[indice(bit)]
  const posibles=mover(bit,g.mapa.get(t.rol)[+!t.inverso])&capas[j]
  bit=posibles&-posibles
  const anterior=g.nombres[indice(bit)]
  filas.unshift(t.inverso?[actual,t.rol,anterior]:[anterior,t.rol,actual])
 }
 return filas
}
export function predecirRed73(modelo,consulta){
 validarCaso(consulta,false)
 const g=indexarRed73(consulta),r=resultadoRed73(modelo,g)
 if(!r.valor)return {...r,pregunta:r.motivo??(r.incompletos?'¿Falta alguna relación en esta escena?':'¿Cuál de los candidatos corresponde a este caso?')}
 return {...r,ejemplos:modelo.ejemplos,coinciden:modelo.programas.length,
  programa:modelo.programas[0],evidencia:modelo.programas[0].map(p=>evidencia(g,p,r.valor))}
}
export function preguntarRed73(modelo,opciones){
 exigir(Array.isArray(opciones)&&opciones.length>=1&&opciones.length<=48,'Ofrece de 1 a 48 posibles experimentos sin sus salidas.')
 let mejor=null
 for(const [i,e] of opciones.entries()){
  validarCaso(e,false)
  const g=indexarRed73(e)
  if(!modelo.programas.length)continue
  exigir(g.origen.length===modelo.aridad)
  const votos=new Map()
  for(const p of modelo.programas){
   const {valor}=resultadoRed73({...modelo,programas:[p]},g)
   if(valor!==null)votos.set(valor,(votos.get(valor)??0)+1)
  }
  const ns=[...votos.values()],n=ns.reduce((x,y)=>x+y,0)
  const pares=(n*n-ns.reduce((x,y)=>x+y*y,0))/2
  if(pares>0&&(!mejor||pares>mejor.pares))mejor={indice:i,pares,consulta:e,alternativas:[...votos.keys()]}
 }
 return mejor??{estado:'sin_separacion',motivo:'Estas escenas no separan las hipótesis disponibles.'}
}

export function claveRed73(modelo){
 if(modelo.ampliada)return null
 const forma=modelo.programas.some(ps=>ps.some(p=>p.repetir))?'extremo':modelo.coste
 return [modelo.aridad,forma,modelo.ejemplos,modelo.programas.length>1?2:1].join('-')
}
