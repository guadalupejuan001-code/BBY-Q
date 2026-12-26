// Grafo de una historia local. La ausencia de una arista no demuestra su negación.
// Cada inferencia devuelve los registros que permiten reproducirla.
import {resultado,falta,conflicto,ambiguo,binario} from './semrespuesta72.mjs'
import {leer} from './semlectura72.mjs'

const LIMITE=2048
const exclusivas=new Set(['en','color','estado','titular','hora','hora fin','dia','semana','orientacion','duracion','cantidad','modo','estado circuito'])
const transitivas=new Set(['antes','mayor','parte','es','causa','implica'])
const estrictas=new Set(['antes','mayor','parte'])
const clave=s=>s.toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
const igual=(a,b)=>clave(a)===clave(b)
const campos=['objeto','persona','accion','requisito','referencia','sujeto','reloj','meta','circulo','previo']
function cadena(x,vacia=false,n=120){
 if(typeof x!=='string'||x.length>n||/[\p{C}]/u.test(x))throw new TypeError('Etiqueta inválida')
 const t=x.normalize('NFC').trim().replace(/ +/g,' ')
 if(!vacia&&!t)throw new TypeError('Falta una etiqueta')
 return t
}
function fecha(x){
 if(!Number.isSafeInteger(x))throw new TypeError('Tiempo entero fuera de rango')
 return x
}
function contexto(d={}){
 const x={}
 for(const k of campos)x[k]=cadena(d[k]??'',true)
 return x
}
function registro(id,s,r,o,{positivo=true,tiempo=0,perspectiva='',corregir=false,fuente='',preposicion=''}={}){
 if(typeof positivo!=='boolean'||typeof corregir!=='boolean')throw new TypeError('Se requieren booleanos')
 return Object.freeze({id,sujeto:cadena(s),relacion:clave(cadena(r)),objeto:cadena(o).toLowerCase(),
  positivo,tiempo:fecha(tiempo),perspectiva:cadena(perspectiva,true),corregir,fuente:cadena(fuente,true,240),
  ...(preposicion?{preposicion:cadena(preposicion,false,32)}:{})})
}
const indice=(s,r,p)=>[clave(s),r,clave(p)].join('\0')
const unicos=registros=>[...new Set(registros)]
// Ordenar por tiempo de la observación, después por orden de recepción. Dos
// informes incompatibles simultáneos coexisten hasta una corrección explícita.
function vigentes(filas,t,unica){
 const activos=new Map()
 let ultimo=-Infinity
 for(const f of filas){
  if(f.tiempo>t||unica&&f.tiempo<ultimo)continue
  if(unica&&(f.tiempo>ultimo||f.corregir)){
   activos.clear()
   ultimo=f.tiempo
  }
  const k=clave(f.objeto)
  let a=activos.get(k)
  if(a&&a[0].tiempo>f.tiempo)continue
  if(!a||f.tiempo>a[0].tiempo||f.corregir)activos.set(k,a=[])
  if(!a.some(x=>x.positivo===f.positivo))a.push(f)
 }
 return [...activos.values()].flat()
}
function difieren(filas,unica){
 const afirman=new Set(filas.filter(f=>f.positivo).map(f=>clave(f.objeto)))
 return unica&&afirman.size>1||filas.some(f=>!f.positivo&&afirman.has(clave(f.objeto)))
}

export function crearSemantica72(){
 let hechos=[],porClave=new Map(),h=contexto(),ultimo=null
 const pendientes=new Map()
 const recordar=d=>(ultimo=d)
 function insertar(f){
  if(hechos.length>=LIMITE)throw new RangeError('Memoria de la historia llena')
  const k=indice(f.sujeto,f.relacion,f.perspectiva)
  if(!porClave.has(k))porClave.set(k,[])
  porClave.get(k).push(f)
  hechos.push(f)
 }
 function filas(s,r,p='',t=Infinity){
  return vigentes(porClave.get(indice(s,r,p))??[],t,exclusivas.has(r))
 }
 function aristas(p='',t=Infinity,r=null){
  const a=[]
  for(const grupo of porClave.values()){
   const f=grupo[0]
   if((!r||r===f.relacion)&&igual(p,f.perspectiva))a.push(...vigentes(grupo,t,exclusivas.has(f.relacion)))
  }
  return a
 }
 // Búsqueda en anchura. Nunca se usa como premisa intermedia un hecho en disputa.
 function camino(s,r,o,p,t){
  const cola=[s],anterior=new Map([[clave(s),null]])
  for(const nodo of cola){
   const a=filas(nodo,r,p,t),vetos=new Set(a.filter(x=>!x.positivo).map(x=>clave(x.objeto)))
   for(const x of a){
    const k=clave(x.objeto)
    if(!x.positivo||vetos.has(k))continue
    if(igual(o,k)){
     const prueba=[x]
     for(let y=anterior.get(clave(nodo));y;y=anterior.get(clave(y.sujeto)))prueba.push(y)
     return prueba.reverse()
    }
    if(!anterior.has(k)){anterior.set(k,x);cola.push(x.objeto)}
   }
  }
  return []
 }
 function consultar(s,r,o=null,{tiempo=null,perspectiva=''}={}){
  const t=tiempo===null?Infinity:fecha(tiempo),p=cadena(perspectiva,true)
  s=cadena(s);r=clave(cadena(r))
  if(o!==null)o=cadena(o)
  const unica=exclusivas.has(r),a=filas(s,r,p,t)
  const pertinentes=unica||o===null?a:a.filter(f=>igual(o,f.objeto))
  if(difieren(pertinentes,unica))return conflicto(pertinentes)
  const si=pertinentes.filter(f=>f.positivo),no=pertinentes.filter(f=>!f.positivo)
  const marco=p?'Según '+p+', ':''
  if(o===null){
   if(si.length>1)return ambiguo(si,'¿Cuál de estos valores interesa? '+si.map(f=>f.objeto).join(', ')+'.')
   if(si.length===1)return resultado('conocido',si[0].objeto,marco+s+' · '+r+' · '+si[0].objeto+'.',si,.9)
   return falta(p?'¿Qué observó '+p+' acerca de '+s+'?':'¿Qué valor tiene «'+r+'» para '+s+'?',no)
  }
  let positivos=si.filter(f=>igual(f.objeto,o)),negativos=no.filter(f=>igual(f.objeto,o))
  if(unica&&!positivos.length&&si.length)negativos=si
  if(transitivas.has(r)&&!positivos.length)positivos=camino(s,r,o,p,t)
  if(estrictas.has(r)){
   const inversa=camino(o,r,s,p,t)
   if(inversa.length)negativos=inversa
   if(igual(s,o)&&!positivos.length)return binario(false,'La relación «'+r+'» es estricta.',[])
  }
  if(positivos.length&&negativos.length)return conflicto([...positivos,...negativos])
  const e=positivos.length?positivos:negativos
  if(!e.length)return falta('¿Hay evidencia de «'+s+' '+r+' '+o+'»'+(p?' para '+p:'')+'?')
  const descripcion=e.map(f=>f.sujeto+' '+(f.positivo?'':'no ')+f.relacion+' '+f.objeto).join(' → ')
  return binario(!!positivos.length,marco+descripcion+'.',e,e.length>1?.8:.9)
 }
 function hecho(s,r,o,op){
  const f=registro(hechos.length+1,s,r,o,op)
  insertar(f)
  const a=filas(f.sujeto,f.relacion,f.perspectiva,f.tiempo)
  if(difieren(a,exclusivas.has(f.relacion)))return recordar(conflicto(a))
  if(estrictas.has(f.relacion)&&f.positivo){
   const vuelta=camino(f.objeto,f.relacion,f.sujeto,f.perspectiva,f.tiempo)
   if(vuelta.length)return recordar(conflicto([f,...vuelta]))
  }
  return recordar(resultado(f.corregir?'corregido':'registrado',f.objeto,
   (f.corregir?'Corregido. ':'Anotado. ')+f.sujeto+' '+(f.positivo?'':'no ')+f.relacion+' '+f.objeto+'.',[f]))
 }
 function consulta(...args){return recordar(consultar(...args))}

 // Un antecedente suficiente puede activar una consecuencia. Una intervención
 // fija el nodo e interrumpe sus entradas. La falta de una causa nunca excluye
 // otras salvo que el usuario declare cerrado el conjunto de causas.
 function predecir(evento,{presentes=[],ausentes=[],cerrado=false,fuentesCompletas=true,tiempo=null,perspectiva=''}={}){
  if(typeof cerrado!=='boolean'||typeof fuentesCompletas!=='boolean')throw new TypeError('Indica los supuestos de cierre como booleanos.')
  const objetivo=clave(cadena(evento))
  const datos=xs=>{
   if(!Array.isArray(xs)||xs.length>LIMITE)throw new TypeError('Intervención inválida')
   return new Set(xs.map(x=>clave(cadena(x))))
  }
  const si=datos(presentes),no=datos(ausentes)
  for(const k of si)if(no.has(k))return recordar(conflicto([]))
  const p=cadena(perspectiva,true),t=tiempo===null?Infinity:fecha(tiempo)
  const activas=aristas(p,t).filter(f=>f.relacion==='causa'||f.relacion==='implica')
  const par=f=>indice(f.sujeto,f.relacion,f.objeto)
  const negativas=new Set(activas.filter(f=>!f.positivo).map(par))
  const entradas=new Map(),salidas=new Map()
  for(const f of activas){
   if(!f.positivo||negativas.has(par(f)))continue
   const a=clave(f.sujeto),b=clave(f.objeto)
   if(!entradas.has(b))entradas.set(b,[])
   if(!salidas.has(a))salidas.set(a,[])
   entradas.get(b).push(f);salidas.get(a).push(f)
  }
  const cola=[...si,...no],prueba=new Map(cola.map(k=>[k,[]]))
  for(const k of cola)for(const f of salidas.get(k)??[]){
   const b=clave(f.objeto)
   if(prueba.has(b))continue
   if(si.has(k)){
    si.add(b);prueba.set(b,[...prueba.get(k),f]);cola.push(b)
   }else if(cerrado===true&&entradas.get(b).every(x=>no.has(clave(x.sujeto)))){
    no.add(b)
    prueba.set(b,unicos(entradas.get(b).flatMap(x=>[...prueba.get(clave(x.sujeto)),x])))
    cola.push(b)
   }
  }
  if(prueba.has(objetivo)){
   const e=prueba.get(objetivo),v=si.has(objetivo)
   return recordar(binario(v,'En este escenario '+(v?'se activa ':'queda excluido ')+evento+
    (e.length?' por '+e.map(f=>f.sujeto+' → '+f.objeto).join(', '):' por intervención')+'.',e,.8))
  }
  // En mundo cerrado, el cierre mínimo deja inactivos los ciclos sin
  // alimentación. Si las fuentes están incompletas la conclusión queda abierta.
  if(cerrado&&fuentesCompletas){
   const visitados=new Set([objetivo]),causas=[]
   for(const k of visitados)for(const f of entradas.get(k)??[]){
    causas.push(f)
    if(!no.has(clave(f.sujeto)))visitados.add(clave(f.sujeto))
   }
   const disputa=activas.filter(f=>f.positivo&&negativas.has(par(f))&&visitados.has(clave(f.objeto)))
   if(disputa.length)return recordar(conflicto(activas.filter(f=>disputa.some(v=>par(v)===par(f)))))
   return recordar(binario(false,'Con las fuentes declaradas y el mundo cerrado, ninguna ruta activa alcanza '+evento+'.',causas,.75))
  }
  return recordar(falta('¿Qué condiciones bastan para que ocurra '+evento+' y cuáles se cumplen?',entradas.get(objetivo)))
 }
 function analogia(a,b,c,{tiempo=null,perspectiva=''}={}){
  a=cadena(a);b=cadena(b);c=cadena(c)
  const p=cadena(perspectiva,true),t=tiempo===null?Infinity:fecha(tiempo)
  // Búsqueda simultánea sobre dos copias del grafo. En cada paso se
  // preservan la relación y la orientación. Solo compiten caminos mínimos.
  const links=new Map(),opciones=new Map(),cache=new Map()
  for(const f of aristas(p,t)){
   if(!f.positivo)continue
   const u=clave(f.sujeto),v=clave(f.objeto)
   for(const [s,o,valor,inversa] of [[u,v,f.objeto,false],[v,u,f.sujeto.toLowerCase(),true]]){
    if(!links.has(s))links.set(s,[])
    links.get(s).push({s,o,valor,inversa,f})
   }
  }
  function valida(f){
   if(!cache.has(f.id))cache.set(f.id,consultar(f.sujeto,f.relacion,f.objeto,{tiempo,perspectiva:p}).valor===true)
   return cache.get(f.id)
  }
  let frente=[{i:clave(a),j:clave(c),prueba:[],izq:[clave(a)],der:[clave(c)]}],restantes=12000
  for(let largo=1;largo<=4&&frente.length&&!opciones.size;largo++){
   const pendientes=[]
   for(const {i,j,prueba,izq,der} of frente)for(const x of links.get(i)??[]){
    if(izq.includes(x.o)||!valida(x.f))continue
    for(const y of links.get(j)??[]){
     if(--restantes<0)return recordar(falta('¿Qué relación hay que conservar? El grafo excede el presupuesto de búsqueda.'))
     if(x.inversa!==y.inversa||x.f.relacion!==y.f.relacion||der.includes(y.o)||!valida(y.f))continue
     const e=[...prueba,x.f,y.f]
     if(igual(x.o,b))opciones.set(y.o,{valor:y.valor,e})
     else pendientes.push({i:x.o,j:y.o,prueba:e,izq:[...izq,x.o],der:[...der,y.o]})
    }
   }
   frente=pendientes
  }
  const xs=[...opciones.values()]
  if(!xs.length)return recordar(falta('¿Qué relación verificable comparten ambos pares?'))
  if(xs.length>1)return recordar(ambiguo(xs.flatMap(x=>x.e),'¿Qué relación debe conservar la analogía?'))
  const {valor,e}=xs[0]
  const esquema=e.filter((_,i)=>i%2===0).map(f=>f.relacion).join(' → ')
  return recordar(resultado('conocido',valor,valor+'. Ambos pares comparten «'+esquema+'».',e,.7))
 }
 function borrar(){pendientes.clear();hechos=[];porClave=new Map();h=contexto();ultimo=null}
 function exportar(){return {version:1,hechos:hechos.map(f=>({...f})),contexto:{...h}}}
 function cargar(d){
  if(d?.version!==1||!Array.isArray(d.hechos)||d.hechos.length>LIMITE)throw new TypeError('Historia inválida')
  const registros=d.hechos.map((f,i)=>registro(i+1,f.sujeto,f.relacion,f.objeto,f))
  const nuevo=contexto(d.contexto)
  borrar()
  for(const f of registros)insertar(f)
  h=nuevo
 }
 function turno(q,pausa=false){
  const r=leer(q,pausa,{hecho,consulta,predecir,analogia,borrar,filas,aristas,vigentes:()=>aristas(),h,hechos,ultimo,pendientes})
  if(!r)return null
  return recordar(r).texto
 }
 return {turno,hecho,consulta,predecir,analogia,vigentes:()=>aristas(),detalle:()=>ultimo,exportar,cargar,borrar}
}
