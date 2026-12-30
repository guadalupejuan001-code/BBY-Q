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
 return {entidades,roles,nombres,ternas,id,rol}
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
// Hay como máximo 30 entidades y 16 roles. Cada cifra en base 64
// codifica un índice o un color. Las tres posiciones son distintas.
const clave=(x,r,y)=>(x*64+r)*64+y
function refinar(g,color,tabla){
 const firmas=color.map(()=>[])
 for(const [x,r,y] of g.ternas){
  const bucle=x===y?3:0
  firmas[x].push(clave(bucle,color[r],color[y]))
  firmas[r].push(clave(bucle+1,color[x],color[y]))
  firmas[y].push(clave(bucle+2,color[x],color[r]))
 }
 return firmas.map((lista,i)=>{
  const codigo=color[i]+'|'+lista.sort().join(',')
  if(!tabla.has(codigo))tabla.set(codigo,tabla.size)
  return tabla.get(codigo)
 })
}
const inconcluyente=()=>({estado:'presupuesto',valor:null,motivo:'No se pudo agotar la búsqueda de correspondencias.'})
const incompatible=()=>({estado:'incompatible',valor:null,motivo:'No hay una correspondencia biyectiva que preserve todos los hechos.'})
function buscar(antes,despues,consulta,soloRoles){
 const a=preparar(antes),b=preparar(despues)
 if(a.entidades.length!==b.entidades.length||a.roles.length!==b.roles.length||antes.length!==despues.length)return incompatible()
 const objetivos=consulta.map(k=>soloRoles?a.rol(k):a.id(k))
 if(objetivos.some(i=>i<0||soloRoles&&i<a.entidades.length))throw Error('La referencia no figura en el origen.')
 if(multiplicidades(a)!==multiplicidades(b))return incompatible()
 const hechos=new Set(b.ternas.map(h=>clave(...h)))
 const soluciones=[]
 // Cada unidad compara una terna por lado, tanto al refinar como
 // al comprobar el testigo. Nunca publicar una proyección incompleta.
 let saldo=90000
 function asignar(ca,cb,n){
  let clases
  // Al individualizar un par puede partirse toda su vecindad. Una
  // diferencia de cardinalidad excluye de una vez la rama completa.
  while(true){
   if((saldo-=antes.length)<0)return false
   const tabla=new Map()
   ca=refinar(a,ca,tabla)
   cb=refinar(b,cb,tabla)
   clases=Array.from({length:tabla.size},()=>({izq:[],der:[]}))
   ca.forEach((c,i)=>clases[c].izq.push(i))
   cb.forEach((c,j)=>clases[c].der.push(j))
   if(clases.some(c=>c.izq.length!==c.der.length))return false
   if(tabla.size===n||tabla.size===ca.length)break
   n=tabla.size
  }
  // Primero agotar las imágenes del foco o de los roles pedidos.
  // Para cada proyección basta una sola biyección completa.
  const principal=objetivos.find(i=>clases[ca[i]].izq.length>1)
  let i=principal
  if(i===undefined){
   // Intentar directamente una biyección dentro de las clases ahorra
   // enumerar grupos de gemelos. El color por sí solo no prueba nada.
   const destinos=[]
   for(const {izq,der} of clases){
    izq.forEach((x,k)=>destinos[x]=der[k])
    if(izq.length>1&&(i===undefined||izq.length<clases[ca[i]].izq.length))i=izq[0]
   }
   if((saldo-=antes.length)<0)return false
   if(a.ternas.every(([x,r,y])=>hechos.has(clave(destinos[x],destinos[r],destinos[y])))){
    soluciones.push({entidades:a.entidades.map((x,i)=>[x,b.nombres[destinos[i]]]),
     relaciones:a.roles.map(x=>[x,b.nombres[destinos[a.rol(x)]]])})
    if(soluciones.length>128)saldo=-1
    return true
   }
   if(i===undefined)return false
  }
  const nuevo=clases.length,izquierda=ca.slice()
  izquierda[i]=nuevo
  let alguna=false
  for(const j of clases[ca[i]].der){
   const derecha=cb.slice()
   derecha[j]=nuevo
   const hallado=asignar(izquierda,derecha,nuevo+1)
   if(saldo<0)return false
   if(hallado&&principal===undefined)return true
   alguna||=hallado
  }
  return alguna
 }
 const inicial=a.nombres.map((_,i)=>+(i>=a.entidades.length))
 asignar(inicial,inicial,2)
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
