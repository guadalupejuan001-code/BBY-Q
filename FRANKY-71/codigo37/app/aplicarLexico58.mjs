// La expansión sólo empieza en el complemento de una oración cuyo sujeto
// y verbo coinciden con la pregunta. Cada enlace es local a esta lectura.
import {norm,limpio} from './lengua56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const apta=t=>typeof t==='string'&&t.length<=900&&!t.trim().startsWith('/')&&!reservado24(t)&&!sinRegistro45(t)
const excluir=/\b(?:no|nunca|si|quizas?|supongamos|imagina|seria|podria|tal vez|creo que|parece que|probablemente|antes|olvida|borra|elimina)\b/u
const articulo=/^(?:el|la|un|una|los|las|unos|unas) /u
const base=s=>limpio(s).toLowerCase().replace(articulo,'')
const duda=()=>[{duda:'No tengo una única interpretación para esa palabra en la frase. ¿Puedes precisar su significado?',bloquear:true}]
const prefijo=/^(?:aqu[ií]|para m[ií]|en (?:mi|nuestro|nuestra|el|la) [\p{L}-]+) /u
const corrige=/^(?:corrijo|rectifico|ahora|en realidad|me equivoqu[eé]|mejor dicho) /u

export function interpretarAplicacion58(q,{definiciones=[],intercambios=[]}={}){
 if(!apta(q)||!Array.isArray(definiciones)||!Array.isArray(intercambios)||!intercambios.length||excluir.test(norm(q)))return []
 const n=norm(q).replace(/^(?:en espa[ñn]ol|en castellano|segun lo que te conte) /u,'')
 const directa=n.match(/^que es (?:un|una|el|la) ([\p{L}-]+)$/u)
 const sujeto=n.match(/^que (?:(?:(?:tipo|clase) de )?[\p{L}-]+ )?(\p{L}+) ([\p{L}-]+)$/u)
 const color=n.match(/^(?:de )?que (?:color|tono) (\p{L}+) (?:mi|tu|su|el|la|un|una) ([\p{L}-]+)$/u)
 if(!directa&&!sujeto&&!color)return []
 const red=new Map(),usos=[],locales=new Set()
 function alta(s,v,fuente,correccion=false){
  const k=norm(base(s)),valor=base(v)
  if(!/^[\p{L}-]{2,40}$/u.test(k)||!/^[\p{L}-]{2,40}(?: [\p{L}-]+){0,4}$/u.test(valor)||
     /^(?:tiene|tienen|contiene|equivale|vale|cuesta|usa|necesita|es|son|hay) /u.test(norm(valor))||excluir.test(norm(valor)))return
  if(correccion||!red.has(k))red.set(k,new Map())
  red.get(k).set(norm(valor),{valor,fuente})
 }
 for(const d of definiciones){
  if(apta(d?.tema)&&apta(d?.v)&&apta(d.tema+' '+d.v))alta(d.tema,d.v,'«'+d.tema+'» significa «'+d.v+'»')
 }
 for(const t of intercambios.slice(-12)){
  if(!apta(t)||/\b(?:olvida|borra|elimina|cambiemos de tema|no aprendas)\b/u.test(norm(t)))return []
  if(/[¿?«»“”"]/u.test(t)||excluir.test(norm(t)))continue
  const texto=limpio(t).toLowerCase().replace(prefijo,'')
  const corregido=corrige.test(texto)||/\b(?:en realidad|ahora|realmente)\b/u.test(texto)
  const frase=texto.replace(corrige,'')
  const nombre=frase.match(/^(?:le |les )?(?:decimos|digo|llamamos|llamo) ([\p{L}-]+) al? (.+)$/u)
  const definicion=frase.match(/^(?:un|una|el|la) ([\p{L}-]+) es (.+)$/u)||
   frase.match(/^([\p{L}-]+) (?:en realidad |ahora |realmente )?(?:significa|quiere decir|equivale a) (.+)$/u)
  if(nombre||definicion){
   const [,s,v]=nombre||definicion
   if(nombre)locales.add(norm(s))
   alta(s,v,t,corregido)
   continue
  }
  const f=norm(frase)
  if(color){
   const [,verbo,obj]=color
   const poseedor=s=>s.match(/\b(mi|tu|su) /u)?.[1]
   if(poseedor(n)&&poseedor(f)&&poseedor(n)!==poseedor(f))continue
   const p=f.match(/^(?:[\p{L}-]+ )?(\p{L}+) (?:mi|tu|su|el|la|un|una) ([\p{L}-]+) (?:(?:es |esta )?(?:de )?(?:color )?)([\p{L}-]+)$/u)
   const atributo=f.match(/^(?:mi|tu|su|el|la|un|una) ([\p{L}-]+) (?:es|esta) (?:de )?(?:color )?([\p{L}-]+)$/u)
   if(p&&p[2]===obj&&(verbo===p[1]||verbo==='es'))usos.push({k:p[3],t,corregido})
   if(atributo&&atributo[1]===obj&&verbo==='es')usos.push({k:atributo[2],t,corregido})
  }else if(!directa&&sujeto){
   const p=f.match(/^([\p{L}-]+) (\p{L}+) (?:un |una |el |la )?([\p{L}-]+)(?: (?:en|a|por|para|con|del|de) .+)?$/u)
   if(p&&p[1]===sujeto[2]&&p[2]===sujeto[1])usos.push({k:p[3],t,corregido})
  }
 }
 if(directa&&locales.has(directa[1]))usos.push({k:directa[1]})
 const vigentes=usos.slice(Math.max(0,usos.findLastIndex(u=>u.corregido)))
 if(!vigentes.some(u=>red.has(u.k)))return []
 if(new Set(vigentes.map(u=>u.k)).size!==1)return duda()
 const uso=vigentes.at(-1),fuentes=uso.t?[uso.t]:[],visitados=new Set()
 let k=uso.k,valor
 while(red.has(k)){
  const opciones=red.get(k)
  if(visitados.has(k)||visitados.size>=6||opciones.size!==1)return duda()
  visitados.add(k)
  const enlace=opciones.values().next().value
  valor=enlace.valor
  fuentes.push(enlace.fuente)
  k=norm(valor)
 }
 return [{tipo:'vocabulario',tema:uso.k,clave:k,respuesta:valor+'.',verificado:true,fuentes,
  criterios:[color?'atributo del mismo objeto':directa?'nombre local explícito':'mismo sujeto y verbo','definición única en cada paso']}]
}
