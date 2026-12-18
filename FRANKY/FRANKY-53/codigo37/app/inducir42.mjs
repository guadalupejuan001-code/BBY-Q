// Inducción activa de operadores recurrentes a partir de observaciones.
// Los contextos que terminan igual pueden diferir tras el mismo sufijo.
// La tabla crece únicamente cuando se encuentra una distinción medible.
import {simbolos42,tabla42,recorrer42,clave42} from './primitiva42.mjs'
import {fabricar41} from './fabricar41.mjs'
import {calcular41} from './instrumento41.mjs'
const json=JSON.stringify,clave=x=>x.join(','),ent=Number.isSafeInteger
const limite=Symbol('presupuesto'),falta=Symbol('necesito una observación'),agotado=Symbol('modelo demasiado grande')
export function pares42(pares,min=6,max=3072,longitud=32){
 if(!Array.isArray(pares)||pares.length<min||pares.length>max)throw TypeError('Se necesitan de '+min+' a '+max+' pares [lista, entero].')
 return Array.from(pares,p=>{
  if(!Array.isArray(p)||p.length!==2||!ent(p[1])||Math.abs(p[1])>1e9)throw TypeError('Cada salida debe ser un entero entre −1000000000 y 1000000000.')
  return [simbolos42(p[0],longitud),p[1]]
 })
}
export function base42(pares){
 let candidatos=[]
 const a=pares.slice(0,24)
 if(a.length&&a.every(t=>t[1]===a[0][1])){
  const distinta=pares.find(t=>t[1]!==a[0][1])
  if(distinta)a.splice(1,1,distinta)
 }
 if(a.length>=6&&new Set(a.map(p=>p[1])).size>1){
  const r=fabricar41(a.map(([x,y])=>[x.map(c=>[c]),y]),{flow:true,ampliar:true})
  candidatos=r.candidatos.map(c=>c.a)
 }
 return candidatos
}
function acierta(a,x,y){
 try{return calcular41(a,x.map(c=>[c]))===y}catch{return false}
}
function* motor(entradas,{presupuesto=1500,sondas=144,comparar=true,flow=null,adaptar=true}={}){
 if(!ent(presupuesto)||presupuesto<0||presupuesto>3000||!ent(sondas)||sondas<8||sondas>1024)throw Error('Presupuesto de búsqueda fuera de rango.')
 const refuerzo=flow?.refuerzo===true
 const datos=pares42(entradas),a=[...new Set(datos.flatMap(([x])=>x))].sort((u,v)=>u-v)
 simbolos42(a,12)
 const m=new Map(),observaciones=[],cambios=[]
 let pregunta=null,t=null,razon='',intentos=0,refutaciones=0,ejemplo=null,verificadas=0,dirigidas=0
 let base=[],primera=null,iniciales=0,invalida=null
 const informe=estado=>({estado,tabla:estado==='propuesta'?t:null,consulta:estado==='pendiente'?pregunta:null,
  consultas:observaciones.length,observaciones,refutaciones,cambios,sondas:verificadas,dirigidas,
  base:primera,baseFinal:base[0]??null,baseInicial:iniciales,baseCompatible:base.length,refutacionBase:invalida,
  novedad:comparar&&base.length===0&&estado==='propuesta',motivo:razon,ejemplo,
  flow:refuerzo})
 for(const [x,y] of datos){
  const k=clave(x)
  if(m.has(k)&&m.get(k)!==y){razon='Una misma secuencia tiene resultados incompatibles.';return informe('contradiccion')}
  m.set(k,y)
 }
 if(m.size!==datos.length)throw Error('Una entrada repetida no añade evidencia.')
 if(comparar){
  base=base42(datos);primera=base[0]??null;iniciales=base.length
  for(const [x,y] of datos)base=base.filter(b=>acierta(b,x,y))
 }
 // La palabra vacía no es consultable. El valor convencional no interviene
 // en las predicciones sobre palabras no vacías.
 const inicio=datos[0][1]
 function* medir(x){
  if(!x.length)return inicio
  const k=clave(x)
  if(m.has(k))return m.get(k)
  if(x.length>32||observaciones.length>=presupuesto)throw limite
  pregunta=x.slice()
  const y=yield pregunta.slice()
  if(y===null||y===undefined)throw falta
  if(!ent(y)||Math.abs(y)>1e9)throw Error('La fuente debe responder con un entero admisible.')
  if(base.length){
   if(!invalida&&primera&&!acierta(primera,x,y))invalida=[x.slice(),y]
   base=base.filter(b=>acierta(b,x,y))
  }
  m.set(k,y);observaciones.push([x.slice(),y])
  return y
 }
 let seed=Number.parseInt(clave42(datos).slice(0,8),16)
 function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 const suf=[[]],reps=[[]]
 function* fila(x){
  const out=[]
  for(const e of suf)out.push(yield* medir(x.concat(e)))
  return json(out)
 }
 function* cerrar(){
  const ids=new Map(),salidas=[],transiciones=[]
  for(let k=0;k<reps.length;k++)ids.set(yield* fila(reps[k]),k)
  if(ids.size!==reps.length)throw Error('Colisión de clases al refinar.')
  for(const prefijo of reps){
   salidas.push(yield* medir(prefijo))
   const v=[]
   for(const c of a){
    const x=prefijo.concat(c),h=yield* fila(x)
    if(!ids.has(h)){
     if(reps.length>=32)throw agotado
     ids.set(h,reps.length);reps.push(x)
    }
    v.push(ids.get(h))
   }
   transiciones.push(v)
  }
  // Si un estado tiene la misma conducta futura que la raíz ficticia,
  // úsalo como punto de entrada cuando la raíz no tenga aristas entrantes.
  let inicial=0
  if(transiciones.every(row=>!row.includes(0))){
   const j=transiciones.findIndex((row,i)=>i&&json(row)===json(transiciones[0]))
   if(j>0)inicial=j
  }
  return {alfabeto:a,inicial,transiciones,salidas}
 }
 function canon(u){
  if(u.inicial===0)return tabla42(u)
  return tabla42({alfabeto:a,inicial:u.inicial-1,transiciones:u.transiciones.slice(1).map(r=>r.map(s=>s-1)),salidas:u.salidas.slice(1)})
 }
 function* error(modelo){
  for(const [x,y] of datos)if(recorrer42(modelo,x)!==y)return [x,y]
  for(const [x,y] of observaciones)if(recorrer42(modelo,x)!==y)return [x,y]
  verificadas=0
  // Las extensiones se alternan con caminos aleatorios para cubrir estados
  // profundos sin enumerar todos los textos posibles.
  const objetivo=sondas+(refuerzo?Math.min(128,(ent(flow.capacidad)&&flow.capacidad>0?flow.capacidad:6)*4):0)
  // Estimar qué memorias visita poco la exploración uniforme sin pedir
  // etiquetas al observador. Mutar sus rutas de acceso y sus continuaciones.
  // El redondeo sólo ordena las sondas, no interviene en el programa.
  if(adaptar&&a.length>=2){
   const muchas=reps.length
   let p=Array(muchas).fill(0);p[0]=1
   const visitas=Array(muchas).fill(0)
   for(let k=0;k<24;k++){
    const u=Array(muchas).fill(0)
    for(let i=0;i<muchas;i++)for(const s of modelo.transiciones[i])u[s]+=p[i]/a.length
    p=u;u.forEach((q,i)=>visitas[i]+=q/24)
   }
   const indices=visitas.map((_,i)=>i).filter(i=>visitas[i]>0).sort((i,j)=>visitas[i]-visitas[j])
   const escasos=indices.filter(i=>visitas[i]<.32/indices.length)
   const elegidos=escasos.length?escasos:indices.slice(0,1)
   const tope=Math.max(0,Math.min(presupuesto-observaciones.length-objetivo-48,
    escasos.length?(refuerzo?920:490):(refuerzo?100:50)))
   let usadas=0
   function* mutar(){
    // Introducir o quitar un símbolo en las trayectorias distintivas.
    for(const i of elegidos.slice(0,4)){
     const u=reps[i]
     for(let k=0;k<u.length;k++){
      yield u.slice(0,k).concat(u.slice(k+1))
      for(const c of a)yield u.slice(0,k).concat(c,u.slice(k))
     }
    }
    const orden=suf.slice().sort((u,v)=>u.length-v.length)
    let nivel=[[]]
    for(let d=1;d<=7;d++){
     const nuevas=[]
     for(const w of nivel)for(const c of a){
      const z=w.concat(c);nuevas.push(z)
      for(const i of elegidos.slice(0,5))for(const e of orden.slice(0,d<4?4:2))yield reps[i].concat(z,e)
     }
     nivel=nuevas
    }
   }
   if(tope>0)for(const x of mutar()){
    if(!x.length||x.length>32||m.has(clave(x)))continue
    const y=yield* medir(x)
    dirigidas++
    if(recorrer42(modelo,x)!==y)return [x,y]
    if(++usadas>=tope)break
   }
  }
  const borde=reps.flatMap(p=>a.flatMap(c=>a.map(d=>p.concat(c,d))))
  let i=0,vueltas=0
  while(verificadas<objetivo&&vueltas++<objetivo*8+32){
   let x
   if(i<borde.length&&vueltas%3!==0){
    const r=i+rnd(borde.length-i);[borde[i],borde[r]]=[borde[r],borde[i]]
    x=borde[i++].concat(suf[rnd(suf.length)])
   }else{
    const pref=vueltas%2?reps[rnd(reps.length)]:[]
    x=pref.concat(Array.from({length:1+rnd(32-pref.length)},()=>a[rnd(a.length)]))
   }
   if(x.length>32||m.has(clave(x)))continue
   if(observaciones.length>=presupuesto&&verificadas>=Math.min(24,objetivo))break
   const y=yield* medir(x)
   if(recorrer42(modelo,x)!==y)return [x,y]
   verificadas++
  }
  return null
 }
 try{
  while(intentos++<33){
   const h=yield* cerrar(),e=yield* error(h)
   if(!e){
    if(new Set(m.values()).size<2){razon='No se observó variación.';return informe('insuficiente')}
    // En un alfabeto unario es posible agotar el dominio de sondas cortas.
    if(verificadas<Math.min(16,sondas)&&!(a.length===1&&m.size===32))throw limite
    if(comparar&&new Set(datos.map(t=>t[1])).size===1){
     const todas=datos.concat(observaciones)
     base=base42(todas).filter(b=>todas.every(([x,y])=>acierta(b,x,y)))
    }
    t=canon(h)
    razon=base.length?'También existe una expresión compatible en la búsqueda anterior.':'No quedó una expresión compatible en la búsqueda anterior.'
    return informe('propuesta')
   }
   refutaciones++
   const [x,y]=e;ejemplo={x,y,anterior:recorrer42(h,x)}
   // Encuentra el corte donde reemplazar el prefijo por su representante
   // altera el futuro observado. Ese futuro se convierte en una nueva prueba.
   let s=0,previo=y,encontrado=false
   for(let k=0;k<x.length;k++){
    const c=x[k],dest=h.transiciones[s][a.indexOf(c)],cola=x.slice(k+1)
    const z=yield* medir(reps[dest].concat(cola))
    if(z!==previo){
     if(!cola.length||suf.some(t=>clave(t)===clave(cola)))throw Error('Distinción inconsistente.')
     cambios.push({estados:reps.length,sufijo:cola.slice(),longitud:x.length})
     suf.push(cola);encontrado=true;break
    }
    s=dest;previo=z
   }
   if(!encontrado)throw Error('No se pudo separar el testigo.')
  }
  throw agotado
 }catch(err){
  if(err===falta){razon='Necesito medir otra entrada antes de continuar.';return informe('pendiente')}
  if(err===limite||err===agotado){razon=err===limite?'Se agotó el presupuesto de medición.':'Se superó el límite de estados.';return informe('limite')}
  throw err
 }
}
export function inducir42(datos,observar,config){
 const it=motor(datos,config);let r=it.next()
 while(!r.done)r=it.next(observar?.(r.value))
 return r.value
}
export async function investigar42(datos,observar,config){
 const it=motor(datos,config);let r=it.next()
 while(!r.done)r=it.next(await observar(r.value))
 return r.value
}
