// Compilar una definición nominal a una secuencia dirigida de relaciones.
// Las clases y los predicados se introducen en el relato. La identidad de
// una clase sirve para unir los cuantificadores, nunca los individuos.
export const normal=s=>s.toLowerCase().normalize('NFC').replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
 .replace(/[^a-zñ0-9, ]+/g,' ').replace(/\bdel\b/g,'de el').replace(/\bal\b/g,'a el').replace(/\s+/g,' ').trim()
const limpia=s=>s.replace(/^(?:(?:el|la|los|las|un|una|cada|ese|esa|este|esta|dicho|dicha|solo|sola|unico|unica|primer|primera|exactamente) )+/,'')
const vinculo=(a,b,v,f,inv=false,unico=false)=>({a,b,v,f,inv,unico})
const art='(?:el|la|una?|cada|ese|esa|esta|este)'
const clase='[a-zñ]+'
const antecedente=new RegExp('^'+art+' ('+clase+') (.+?) '+art+' (.+)$')
const unica=s=>/\b(unic[oa]|sol[oa]|exactamente|exclusiv[oa])\b/.test(s)
function pasos(s,f){
 const r=[]
 for(let parte of s.replace(/^en [^,]*, /,'').split(/ y (?=(?:cada|ese|esa|la|el|una?) )/)){
  const m=parte.split(',')[0].match(antecedente)
  if(!m||/^(?:el|la) \S+ [^,]+(?: es | se llama )/.test(parte)||/\b(es|son|no|si|que|llama)\b/.test(m[2]))continue
  const a=m[1],resto=m[2]+' '+m[3]
  // Un complemento preposicional final puede introducir el rol siguiente.
  const n=resto.match(/^(.+? (?:de|en|a|para|con)) (?:el |la |una? )?((?:unic[oa] |sol[oa] )?[a-zñ]+)$/)
  const fin=n?.[2]??m[3]
  const b=limpia(fin).split(' ')[0]
  const v=(n?.[1]??m[2]).replace(/\b(?:el|la|una?|su) /g,'').replace(/ a$/,'')
  if(!b||!v||v.split(' ').length>5)continue
  r.push(vinculo(a,b,v,f,false,unica(parte)))
  const rel=m[3].match(/^\S+ que (\S+) (?:a )?(?:una?|el|la) (\S+)$/)
  if(rel)r.push(vinculo(b,rel[2],rel[1],f))
 }
 return r
}
function ruta(aristas,inicio,fin,visitados=new Set(),limite={restan:128}){
 if(--limite.restan<0)return null
 if(inicio===fin)return []
 if(visitados.size>=10||visitados.has(inicio))return null
 const opciones=[]
 for(const e of aristas){
  if(e.a!==inicio||visitados.has(e.b))continue
  const resto=ruta(aristas,e.b,fin,new Set([...visitados,inicio]),limite)
  if(limite.restan<0)return null
  if(resto)opciones.push([e,...resto])
  if(opciones.length>1)return null
 }
 return opciones.length===1?opciones[0]:null
}
// Descomponer de fuera adentro, y aplicar luego desde el argumento interior.
function relativa(s,f){
 const externos=[]
 while(s&&externos.length<12){
  s=limpia(s)
  const [rol,...r]=s.split(' ')
  if(!rol)return null
  if(!r.length)return {externos,base:rol}
  let inv=false,verbo='',resto=''
  if(r[0]==='natal'&&r[1]==='de'){
   verbo='nacio en';resto=r.slice(2).join(' ')
  }else if(r[0]==='de'&&r[2]!=='que'){
   verbo='@';resto=r.slice(1).join(' ')
  }else if(r[0]==='cuya'||r[0]==='cuyo'){
   if(r.length!==4)return null
   externos.unshift(vinculo(r[1],rol,'@',f,true))
   externos.unshift(vinculo(r[3],r[1],r[2],f))
   return {externos,base:r[3]}
  }else{
   const t=(rol==='quien'?'que ':'')+r.join(' ')
   const m=t.match(/^(que|donde|de el que|a el que) (?:se )?(\S+) (.+)$/)
   if(!m)return null
   verbo=m[2];inv=m[1]==='que'
   if(m[3].startsWith('en '))verbo+=' en'
   resto=m[3].replace(/^(?:a|en|de|con) /,'')
   if(m[1]==='donde')verbo+=' en'
   if(m[1]==='de el que')verbo+=' de'
  }
  const b=limpia(resto).split(' ')[0]
  externos.unshift(vinculo(b,rol,verbo,f,inv,unica(resto)))
  s=resto
 }
 return null
}
export function esquema(q,filas){
 const pregunta=normal(q).match(/^(?:quien|cual|que(?: otra)?(?: \S+)?) (?:es|seria) (?:(?:el|la) )?(\S+) de (.+)$/)
 if(!pregunta)return null
 const [,nombre,obj]=pregunta
 const inicio=limpia(obj).split(' ').at(-1)
 if(!/^[a-zñ]+$/.test(nombre))return null
 const oraciones=filas.map(f=>({s:normal(f.s),f}))
 const aristas=oraciones.flatMap(({s,f})=>pasos(s,f).filter(e=>
  !f.s.split(/\s+/).some((t,i)=>i>0&&/^\p{Lu}/u.test(t)&&normal(t)!==nombre)))
 const unidad=oraciones.find(({s})=>/\bcada (?:paso|vinculo|referencia|relacion|enlace) es unic[oa]|\b(?:unic[oa]|sol[oa]) \S+ (?:por|en cada) |\bsolo hay una? \S+ (?:en cada|por) |\b\S+ unic[oa] en cada /.test(s))?.f
 const cabecera=new RegExp('(?:^|, )(?:(?:el|la|una?) )?'+nombre+' de (?:'+art+' )?(\\S+) (?:es|designa|significa|se llama) (.+)$')
 const cierre=new RegExp('^(.+?) (?:se (?:l[ao] )?(?:llama|denomina|conoce como)|es) (?:(?:el|la) )?'+nombre+' de (?:'+art+' )?(\\S+)$')
 for(const {s,f} of oraciones){
  if(!s.split(' ').includes(nombre)&&!s.includes(nombre+'s '))continue
  const pares=s.match(new RegExp('(?:^|, )dos (\\S+) son '+nombre+'s? (?:si|cuando) (\\S+) (?:el|la) mism[oa] (\\S+)$'))
  if(pares){
   const a=pares[1].replace(/s$/,''), b=pares[3], v=pares[2].replace(/n$/,'')
   const u=oraciones.find(o=>o.s.startsWith('cada '+a+' ')&&o.s.includes(b)&&unica(o.s))?.f
   return {inicio,f,unidad:u,camino:[vinculo(a,b,v,f),vinculo(b,a,v,f,true)],distinto:true}
  }
  const m=s.match(cabecera),c=s.match(cierre)
  const n=s.match(new RegExp('^se (?:llama|denomina) '+nombre+' de (?:'+art+' )?(\\S+) a (.+)$'))
  if(!m&&!c&&!n){
   // Relación descrita como una secuencia, con un nombre al principio y al final.
   const titulo=s.match(new RegExp('^una? '+nombre+' de una? (\\S+) se (?:obtiene|define|calcula)'))
   if(titulo){
    const final=oraciones.find(o=>o.s.endsWith('que es el '+nombre)||o.s.endsWith('que es la '+nombre))
    const destino=aristas.filter(e=>e.f===final?.f).at(-1)?.b
    const camino=destino&&ruta(aristas,titulo[1],destino)
    if(camino?.length>1)return {inicio,f,unidad,camino}
   }
   continue
  }
  const origen=m?.[1]??n?.[1]??c[2]
  const cuerpo=(m?.[2]??n?.[2]??c[1]).replace(/^a /,'').split(',')[0]
  const r=relativa(cuerpo,f)
  if(!r)continue
  const base=r.base==='alguien'?'persona':r.base
  const prefijo=ruta(aristas.filter(e=>e.f!==f),origen,base)
  if(!prefijo)continue
  const camino=[...prefijo,...r.externos]
  for(const e of r.externos){
   const rol=e.b==='quien'?'persona':e.b
   const directa=aristas.find(a=>a.a===e.a&&a.b===rol&&a.v===e.v)
   if(directa)e.inv=false
   e.limite=aristas.find(a=>a.a===e.a&&a.b===rol&&a.unico)?.f
  }
  if(camino.length<2)continue
  return {inicio,f,unidad,camino}
 }
 return null
}
