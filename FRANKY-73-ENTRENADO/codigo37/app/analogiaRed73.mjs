// Dos vocabularios distintos pueden realizar el mismo patrón. Los nombres
// de entidades y predicados son variables de clases disjuntas. La estructura
// incluye el sentido de cada flecha, bucles y reutilización del predicado.
import {validarHechos73,predecirRed73} from './inducirRed73.mjs'

function preparar(hechos){
 const entidades=[...validarHechos73(hechos)]
 const roles=[...new Set(hechos.map(h=>h[1]))]
 const nombres=[...entidades,...roles]
 const id=x=>entidades.indexOf(x),rol=x=>entidades.length+roles.indexOf(x)
 const ternas=hechos.map(([a,r,b])=>[id(a),rol(r),id(b)])
 const inciden=nombres.map(()=>[])
 for(const h of ternas)for(let i=0;i<3;i++)inciden[h[i]].push([i,h])
 return {entidades,roles,nombres,ternas,inciden,id,rol}
}
// Una biyección conserva la multiplicidad de cada par de argumentos.
// Esto descarta, por ejemplo, dos redes regulares con grados iguales pero
// distinta distribución de relaciones paralelas, antes de la búsqueda.
function multiplicidades(g){
 return [[0,2],[0,1],[1,2]].map(([i,j])=>{
  const porPar=new Map()
  for(const h of g.ternas){
   const k=h[i]*64+h[j]
   porPar.set(k,(porPar.get(k)??0)+1)
  }
  return [...porPar.values()].sort((a,b)=>a-b).join(',')
 }).join('|')
}
function colores(a,b){
 let n=2
 for(const s of [a,b])s.color=s.nombres.map((_,i)=>+(i>=s.entidades.length))
 for(let k=0;k<6;k++){
  const unicos=new Map()
  for(const s of [a,b]){
   s.color=s.inciden.map((lista,i)=>{
    const codigo=s.color[i]+'|'+lista.map(([pos,h])=>pos+'_'+h.map(t=>s.color[t]).join('.')+(h[0]===h[2]?'b':'')).sort().join(',')
    if(!unicos.has(codigo))unicos.set(codigo,unicos.size)
    return unicos.get(codigo)
   })
  }
  if(unicos.size===n)break
  n=unicos.size
 }
}
const inconcluyente=()=>({estado:'presupuesto',valor:null,motivo:'No se pudo agotar la búsqueda de correspondencias.'})
const incompatible=()=>({estado:'incompatible',valor:null,motivo:'No hay una correspondencia biyectiva que preserve todos los hechos.'})
function buscar(antes,despues,consulta,soloRoles){
 const a=preparar(antes),b=preparar(despues)
 if(a.entidades.length!==b.entidades.length||a.roles.length!==b.roles.length||antes.length!==despues.length)return incompatible()
 const objetivos=consulta.map(k=>soloRoles?a.rol(k):a.id(k))
 if(objetivos.some(i=>i<0||soloRoles&&i<a.entidades.length))throw Error('La referencia no figura en el origen.')
 if(multiplicidades(a)!==multiplicidades(b))return incompatible()
 colores(a,b)
 const opciones=a.color.map(t=>b.color.flatMap((u,i)=>t===u?[i]:[]))
 if(opciones.some(xs=>!xs.length))return incompatible()
 const orden=a.nombres.map((_,i)=>i).filter(i=>!objetivos.includes(i))
  .sort((i,j)=>opciones[i].length-opciones[j].length||a.inciden[j].length-a.inciden[i].length)
 const destinos=new Int16Array(a.nombres.length).fill(-1)
 const ocupado=new Uint8Array(b.nombres.length)
 const soluciones=[]
 let saldo=90000
 function posible(i,j){
  for(const [p,arco] of a.inciden[i]){
   let ok=false
   for(const [q,otro] of b.inciden[j]){
    if(--saldo<0)return false
    if(p!==q||(arco[0]===arco[2])!==(otro[0]===otro[2]))continue
    let cumple=true
    for(let t=0;t<3;t++){
     const s=arco[t],d=otro[t]
     if(destinos[s]>=0?destinos[s]!==d:ocupado[d]||a.color[s]!==b.color[d]){cumple=false;break}
    }
    if(cumple){ok=true;break}
   }
   if(!ok)return false
  }
  return true
 }
 // Una prueba completa por proyección. No enumerar simetrías que sólo
 // cambian vértices ajenos a la pregunta.
 function asignar(k){
  if(saldo<0)return false
  if(k===orden.length+objetivos.length){
   soluciones.push({entidades:a.entidades.map((x,i)=>[x,b.nombres[destinos[i]]]),
    relaciones:a.roles.map(x=>[x,b.nombres[destinos[a.rol(x)]]])})
   if(soluciones.length>128)saldo=-1
   return true
  }
  const principal=k<objetivos.length
  const i=principal?objetivos[k]:orden[k-objetivos.length]
  let alguna=false
  for(const j of opciones[i]){
   if(ocupado[j])continue
   ocupado[j]=1;destinos[i]=j
   const hallado=posible(i,j)&&asignar(k+1)
   ocupado[j]=0;destinos[i]=-1
   if(saldo<0)return false
   if(hallado&&!principal)return true
   alguna||=hallado
  }
  return alguna
 }
 asignar(0)
 if(saldo<0)return inconcluyente()
 if(!soluciones.length)return incompatible()
 return {soluciones}
}
export function analogiaRed73({origen,destino,foco}){
 const r=buscar(origen,destino,[foco],false)
 if(!r.soluciones)return r
 const candidatos=r.soluciones.map(s=>new Map(s.entidades).get(foco)).sort()
 if(candidatos.length!==1)return {estado:'ambiguo',valor:null,candidatos,pregunta:'¿Qué relación distingue a estos candidatos en el segundo mundo?'}
 return {estado:'deducido',valor:candidatos[0],testigo:r.soluciones[0]}
}
// La escena puente traduce relaciones, sin indicar la salida de ningún
// ejemplo del otro dominio. El problema final puede tener distinta topología.
export function transferirRed73(modelo,{origen,destino,consulta}){
 if(!modelo.programas.length)return {estado:modelo.estado,valor:null,motivo:modelo.motivo}
 const roles=[...new Set(modelo.programas.flat(1).flatMap(p=>p.pasos.map(t=>t.rol)))]
 const r=buscar(origen,destino,roles,true)
 if(!r.soluciones)return r
 let valor,prueba
 const candidatos=new Set()
 for(const s of r.soluciones){
  const dic=new Map(s.relaciones)
  const programas=modelo.programas.map(ps=>ps.map(p=>({...p,pasos:p.pasos.map(t=>({...t,rol:dic.get(t.rol)}))})))
  const res=predecirRed73({...modelo,programas},consulta)
  if(res.valor===null)return {...res,transferida:false}
  candidatos.add(res.valor)
  valor=res.valor
  prueba??={...res,correspondencia:s.relaciones}
 }
 if(candidatos.size!==1)return {estado:'ambiguo',valor:null,candidatos:[...candidatos],pregunta:'¿Qué relación del nuevo dominio corresponde a la original?'}
 return {...prueba,valor,transferida:true,traducciones:r.soluciones.length}
}
