// Inferencias de clase acotadas al ejemplo del interlocutor. Las relaciones
// expresadas con «todos» no se deducen a partir de una única observación.
import {sustantivo56,cantidad56} from './numero56.mjs'
import {red,operar,contar,cantidad} from './conexiones57.mjs'
import {normal59 as norm} from './indice59.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
const plano=s=>s.replace(/^[ ,:¿¡]+|[ !,.:;?]+$/gu,'').replace(/ +/g,' ')
const limpiar=s=>plano(s).replace(/^(?:(?:también|tambien|por tanto|además|ademas|y|entonces|ahora|en este ejemplo|para este ejemplo|en este caso|en mi relato|en esta historia|en este cuento|según esto|segun esto|según lo anterior|por lo tanto|dime si)[, ]+)+/iu,'')
const sinArticulo=s=>s.replace(/^(?:(?:el|la|las|los|un|una|unas|unos|mi|mis) )+/iu,'')
const bien=s=>/^[\p{L}]{2,25}(?: [\p{L}]{2,25})?$/u.test(s)&&
 !/\b(?:el|de|a|todos|todas|ningun|ese|esta|esa|ella|otras?|cosas?|nadie|no|sin|alguno|ante|si|como|hay|ahora|fue|ser|soy|solo|tu|yo|que|es|son|cuanto|cuantas|unos|unas|cada|quien|nunca|repite|privado|ejecuta|escribe|aprende|borra|guarda|registra|hace|habia|tiene|contra|clave|creo|dijo|segun|mi|aqui|esos|algunos|tal|todo)\b/.test(norm(s))
const clave=s=>{
 const palabra=sinArticulo(plano(s)).toLowerCase()
 if(!bien(palabra))return ''
 return norm(sustantivo56(palabra)?.baseSingular||palabra)
}
const relacion=v=>v.startsWith('tien')?'tiene':v.startsWith('pued')?'puede':v.startsWith('necesit')?'necesita':'es'
const hecho=/^(?:(tod[ao]s?|ning[uú]n|ninguna|cada|l[ao]s) +)?(?:l[ao]s? |el |una? |mi )?([\p{L}]+(?: [\p{L}]+)??) +(no +)?(es|son|pertenecen? a|tienen?|pueden?|necesita[n]?) +(?:un tipo de |una clase de )?(.+?)$/iu
const negativo=h=>h.neg?'no '+h.v:h.v
const ruta=xs=>xs.map(z=>z.s+' '+negativo(z)+' '+z.t).join(' → ')
const singular=s=>sustantivo56(s.toLowerCase())?.baseSingular||s
function interpretar(s){
 const t=limpiar(s)
 const m=t.match(hecho)
 if(!m||/^(?:parte de|una parte de|la parte de) /i.test(m[5])||m[3]&&/^ning/.test(norm(m[1])))return null
 const pred=relacion(norm(m[4]))
 const a=clave(m[2]), b=clave(m[5])
 if(!a||!b||a===b||cantidad56(m[5].split(' ')[0])!==null&&!/^un[ao]? /iu.test(m[5])||/^\d/.test(a)||/\b(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|veinte|cien)\b/.test(b))return null
 if(norm(m[1])==='cada'&&pred!=='es'&&cantidad56(m[5].split(' ')[0])!==null)return null
 const gen=!!m[1]
 if(!gen&&(!/^[A-ZÁÉÍÓÚÑ]/u.test(m[2])||m[4].toLowerCase()==='son'))return null
 const neg=!!m[3]||/^ning/.test(norm(m[1]))
 const supuesto=/^l[ao]s$/i.test(m[1]||'')
 const sujeto=gen?singular(m[2]):m[2]
 const objeto=pred==='es'?singular(sinArticulo(m[5])):m[5].toLowerCase()
 return {a:gen?a:'@'+norm(m[2]),b,v:pred,neg,gen,supuesto,s:sujeto,t:objeto}
}
function rutaA(aristas,inicio,verbo='',meta='',max=12){
 const cola=[[inicio,[]]],vistos=new Set([inicio]),r=[]
 for(let j=0;j<cola.length;j++){
  const [k,prev]=cola[j]
  if(prev.length>=max)continue
  for(const e of aristas){
   if(e.a!==k||prev.length&&!e.gen)continue
   const camino=[...prev,e]
   if((!verbo||verbo===e.v)&&(!meta||meta===e.b))r.push({e,camino})
   if(e.v==='es'&&!e.neg&&!vistos.has(e.b)){
    vistos.add(e.b);cola.push([e.b,camino])
   }
  }
 }
 return r
}
const claveDe=z=>[z.a,z.v,z.b,z.neg,z.gen].join('|')
function armar(base,otros){
 const a=new Map(base.map(e=>[claveDe(e),e]))
 for(const v of otros){
  if(!v.tema||!v.v)continue
  const b=clave(v.v),k=clave(v.tema)
  if(!k||!b||k===b||!base.some(e=>e.gen&&e.a===b))continue
  const e={s:v.tema,t:sinArticulo(v.v),a:k,b,v:'es',gen:true,neg:false,alias:true}
  a.set(claveDe(e),e)
 }
 return [...a.values()]
}
function consulta(q){
 let t=limpiar(q).replace(/^(?:se sigue que|puedo concluir que|es verdad que|es cierto que|segun eso|se puede decir que|podemos deducir que) /iu,'')
 let m=t.match(/^(?:qu[eé] (es|son|tienen?|necesitan?|pueden?)(?: hacer)?|a qu[eé] (?:clase|grupo|categor[ií]a) pertenece) (.+)$/iu)
 if(m)return {a:clave(m[2]),literal:norm(sinArticulo(m[2])),v:relacion(norm(m[1]||'es')),b:''}
 m=t.match(/^(es|son|tienen?|necesitan?|pueden?) (\p{L}+) (.+)$/iu)
 if(m)return clave(m[3])?{a:clave(m[2]),literal:norm(m[2]),v:relacion(norm(m[1])),b:clave(m[3])}:null
 m=t.match(hecho)
 if(m&&!m[3]&&!/^ning/.test(norm(m[1]))&&clave(m[5]))return {a:clave(m[2]),literal:norm(sinArticulo(m[2])),v:relacion(norm(m[4])),b:clave(m[5]),universal:!!m[1]}
 return null
}
// Reusar las equivalencias cuantitativas del hilo sin copiar ni modificar el perfil.
// El paso de pertenencia conserva el número. Una relación de contenido lo multiplica.
function contarClases(q,base,defs){
 if(!base.length||!defs.length||!/[¿?]/.test(q))return null
 const m=limpiar(q.toLowerCase()).match(/^(?:cu[aá]nt[ao]s) ([\p{L}-]+) (?:hay (?:ahora )?en|tienen|contienen|traen|llevan|necesitan|usan) (.{1,70})$/u)
 const entrada=m&&cantidad(m[2])
 if(!entrada)return null
 const origen=clave(entrada.s)
 if(!origen||!base.some(e=>e.a===origen&&e.gen&&e.v==='es'))return null
 const clases=base.filter(e=>e.gen&&e.v==='es'&&!e.neg).map(e=>({s:e.s,t:'clase',v:e.t}))
 const r=red({},{},clases,defs).rutas(entrada.s,m[1])
 if(!r.salida.length)return null
 if(r.ciclo||r.incompleto||r.salida.length>1)return 'Hay más de una ruta posible o un ciclo en las equivalencias. ¿Qué relación debo usar?'
 const op=r.salida[0],ruta=rutaA(base.filter(e=>e.gen),origen)
 if(ruta.some(z=>z.e.neg&&ruta.some(t=>!t.e.neg&&t.e.b===z.e.b&&t.e.v===z.e.v)))return 'Hay una contradicción en las premisas. ¿Qué relación es correcta?'
 const valores=[entrada.n,...op.factores]
 let v=entrada.n
 for(const k of op.factores){
  v=operar(v,'*',k)
  if(!Number.isSafeInteger(v))return 'No puedo comprobar el producto con enteros de este tamaño.'
 }
 const razon=op.pruebas.join(' → ')+'. '+valores.join(' × ')+' = '+v+'.'
 return {valor:v,unidad:contar(v,op.s).replace(/^\d+ /,''),origen:entrada.s,destino:op.s,texto:contar(v,op.s)+' para '+contar(entrada.n,entrada.s)+'. '+razon,razon}
}
export function crearClases60(){
 let base=[],ultimo=null
 function borrar(){base=[];ultimo=null}
 function turno(q,definiciones=[]){
  if(typeof q!=='string'||q.length>620||q.startsWith('/')||/[\p{C}]/u.test(q)||reservado24(q)||sinRegistro45(q))return null
  const n=norm(q)
  if(/^(?:otra cosa|olvida|borra|reinicia|cambia de tema|cambiemos de tema|terminamos el ejemplo)\b/.test(n)){borrar();return null}
  if(/\b(?:quizas|tal vez|parece que|a veces|por lo general|algunos|seguramente|a menudo|a menos que|siempre que|casi|probablemente|no aprendas|no registres|solo escucha|me dijo|dice que|suelen|excepto|salvo|podrian)\b/.test(n))return null
  if(ultimo&&/^(?:como lo (?:sabes|dedujiste)|por que|de donde sale eso|explica la relacion)$/.test(n))return ultimo.razon
  const seguimiento=ultimo?.medida&&n.match(/^(?:y |ahora )+(?:con |en |para |si son )?(.+)$/u)
  const m=ultimo?.medida
  const repetida=seguimiento&&cantidad(seguimiento[1])
  const entrada=repetida&&clave(repetida.s)===clave(ultimo.medida.origen)?repetida.n:seguimiento&&cantidad56(seguimiento[1])
  const pregunta=Number.isSafeInteger(entrada)?'¿Cuántos '+m.destino+' hay en '+entrada+' '+m.origen+'?':q
  const productos=contarClases(pregunta,base,definiciones)
  if(productos){
   ultimo=Number.isSafeInteger(productos.valor)?{razon:productos.razon,medida:productos}:null
   return typeof productos==='string'?productos:productos.texto
  }
  if(/\d/u.test(q)){ultimo=null;return null}
  const previo=ultimo
  ultimo=null
  const frase=q.replace(/^(?:¿)?((?:y )?si [^¿?]+,) *¿/iu,'¿$1 ')
  const grupos=frase.replace(/\s+y\s+(?=(?:tod[oa]s?|ning[uú]n|ninguna|cada)\s+)/giu,'. ').split(/[.;]|(?=¿)/gu).map(s=>s.trim()).filter(Boolean)
  const final=/[¿?]/.test(grupos.at(-1))?grupos.pop():null
  let operaciones=[]
  const sup=final?.match(/^[¿ ]*(?:y )?si (.+?), (.+?)[? ]*$/iu)
  if(sup){
   const e=interpretar(sup[1])
   if(!e||!base.length)return null
   operaciones.push(e)
  }
  const correccion=/^(?:corrijo|correccion|me equivoque|rectifico|en realidad)\b/.test(n)
  if(!sup)for(const t of grupos){
   const e=interpretar(t.replace(/^(?:corrijo|correcci[oó]n|me equivoqu[eé]|rectifico|en realidad)[ ,:]+/iu,''))
   if(!e)return null
   operaciones.push(e)
  }
  const universal=operaciones.some(e=>e.gen)
  if(!universal&&!base.length)return null
  if(!universal&&operaciones.length&&!operaciones.some(e=>base.some(b=>b.a===e.b||b.b===e.b||b.a===e.a)))return null
  if(operaciones.length){
   if(operaciones.every(z=>z.v!=='es')&&!base.length&&!operaciones.some(z=>z.gen&&!z.supuesto))return null
   const cambios=new Map(base.map(z=>[claveDe(z),z]))
   for(const e of operaciones){
    for(const [k,z] of cambios)if(e.a===z.a&&e.v===z.v&&z.gen===e.gen){
     if(correccion&&e.b===z.b&&e.neg!==z.neg)cambios.delete(k)
     if(correccion&&!e.gen&&e.v==='es'&&!e.neg&&e.b!==z.b&&!z.neg)cambios.delete(k)
    }
    cambios.set(claveDe(e),e)
   }
   if(cambios.size>96)return 'Hay demasiadas relaciones en este ejemplo. Podemos empezar otro con /nuevo.'
   if(!sup){base=[...cambios.values()];ultimo=null}
   if(!final)return (correccion?'Actualicé el ejemplo. ':'En este ejemplo, ')+ruta(operaciones)+'.'+(operaciones.some(z=>z.supuesto)?' Tomo el plural como una regla del relato. Si hay excepciones, acláralas.':'')
  }
  if(!final)return null
  const red=armar(sup?[...base,...operaciones]:base,definiciones)
  let p=consulta(sup?sup[2]:final)
  if(!p&&previo?.p){
   const otra=norm(final).match(/^y (?:el |la |los |las )?(\p{L}+)$/u)
   if(otra)p={...previo.p,a:clave(otra[1]),literal:norm(otra[1])}
  }
  if(p?.literal&&!p.universal&&red.some(z=>z.a==='@'+p.literal))p.a='@'+p.literal
  if(!p?.a||!red.some(z=>z.a===p.a||z.b===p.a))return null
  const aristas=p.universal?red.filter(v=>v.gen):red
  const todas=rutaA(aristas,p.a)
  const vinculadas=todas.filter(z=>z.e.v===p.v&&(!p.b||z.e.b===p.b))
  const pos=vinculadas.filter(z=>!z.e.neg),neg=vinculadas.filter(z=>z.e.neg)
  if(!vinculadas.length){
   if(!p.b&&!sup)return null
   return 'Con lo que dijiste no puedo deducirlo. Me falta un vínculo entre «'+p.a.replace(/^@/,'')+'» y «'+(p.b||p.v)+'».'
  }
  const choque=pos.find(z=>neg.some(y=>y.e.b===z.e.b))
  if(choque){
   const opuesta=neg.find(z=>z.e.b===choque.e.b)
   return 'Hay una contradicción en los datos. Por una vía, '+ruta(choque.camino)+'. Por otra, '+ruta(opuesta.camino)+'. ¿Qué premisa corrijo?'
  }
  // Una premisa negada en mitad de una ruta también invalida su conclusión.
  for(const z of vinculadas)for(const h of z.camino.slice(0,-1)){
   const conflicto=todas.find(y=>y.e.b===h.b&&y.e.neg&&y.e.v==='es')
   if(conflicto)return 'Hay una contradicción en una premisa. '+ruta(z.camino)+'. Pero también '+ruta(conflicto.camino)+'. ¿Qué premisa corrijo?'
  }
  const prueba=p.b?vinculadas[0]:(pos.at(-1)||neg[0])
  const razon='En tu ejemplo sigo esta ruta. '+ruta(prueba.camino)+'.'
  const respuesta=(p.b?(prueba.e.neg?'No. ':'Sí. '):'')+razon
  if(!sup)ultimo={p,razon}
  return (sup?'Bajo ese supuesto, sin cambiar el relato original. ':'')+respuesta
 }
 return {borrar,turno,medida(){return ultimo?.medida}}
}
