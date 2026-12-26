// Se consulta la misma asociación que recupera el diálogo 24. Las excepciones
// puntuales del relato nunca se promueven automáticamente a costumbres.
import {norm,limpio} from './lengua56.mjs'
import {estado24,tu24} from './lengua24.mjs'
import {analizarVerbo56,conjugar56} from './verbos56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

function habito(s,p,tema){
 const k=estado24(tema),h=s.sesion24
 const coincide=d=>d.tipo==='habito'&&d.k===k
 const d=h?.datos?.findLast(coincide)??(!h?.ocultos?.includes('habito '+k)&&p.asociaciones24?.find(coincide))
 return d
}
function costumbre(s,p,tema){
 const d=habito(s,p,tema)
 return d?.costumbre&&!d.indicio?d.v:null
}
const semana=/^(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)$/
export function habitos57(q,p,s,decir){
 if(q.startsWith('/')||q.length>420||p.topics?.paused||s.hilo23?.escucha||s.sesion24?.escucha||reservado24(q)||sinRegistro45(q))return null
 const n=norm(q),raw=limpio(q)
 const alias=()=>p.dialogo23?.find(d=>d.tipo==='nombre'||d.tipo==='hecho'&&d.k==='h apodo')
 if(/^(?:que apodo (?:tienes|has) guardado(?: para mi)?|cual es mi apodo guardado)$/.test(n)){
  const d=alias()
  if(!d)return 'No tengo ningún apodo guardado.'
  return / y mi /i.test(d.v)?'No puedo separar el apodo de otro dato antiguo.':'Tengo guardado «'+d.v+'».'
 }
 // Dos datos independientes. Solo un mandato de conservación explícito crea
 // entradas persistentes y cada una pasa por las comprobaciones originales.
 let m=raw.match(/^(?:acu[eé]rdate de que|recuerda que|guarda que|memoriza que) mi apodo es ([\p{L}\d_-]{1,22}(?: [\p{L}\d_-]{1,18})?) y mi ([\p{L} ]{1,36} (?:favorit[oa]|preferid[oa])) es ([\p{L}\d -]{1,80})$/iu)
 if(m&&!/[¿?]/.test(q)){
  if(/\b(?:no|olvida|borra|elimina|ni|excepto|pero|si|solo)\b| y mi /.test(norm(m[3])))return 'Dime por separado qué dato quieres que conserve.'
  const nombre=decir('Recuerda que mi apodo es '+m[1]+'.')
  return nombre+' '+decir('Recuerda que mi '+m[2]+' es '+m[3]+'.')
 }
 m=n.match(/^(?:olvida|borra|elimina) mi apodo (?:pero )?(?:lo (?:del|de la) |mi )([\p{L} ]{1,40}?) (?:si )?(?:guardalo|guardala|conservalo|conservala)$/u)
 if(m&&!/[¿?]/.test(q)){
  const r=decir('Olvida mi apodo.')
  if(alias())return 'No pude confirmar que se eliminó el apodo. Revisa lo guardado.'
  const otro=p.dialogo23?.find(d=>d.tipo==='hecho'&&(norm(d.titulo)===m[1]||norm(d.titulo).replace(/ (?:favorit[oa]|preferid[oa])$/,'')===m[1]))
  return r+(otro?' Conservo tu '+otro.titulo+'.':' No encontré el otro dato guardado por separado.')
 }
 m=n.match(/^(?:cuando|si) (.{2,50}?) donde suelo (dejar|guardar|poner|esconder|colocar) (.{1,52})$/)
 if(m){
  const v=costumbre(s,p,m[1])
  if(v&&norm(v).startsWith(m[2]+' '+m[3]+' en '))return 'Sueles '+tu24(v)+'. Es tu lugar habitual, no necesariamente el de hoy.'
  return 'No sé dónde lo sueles dejar en esa situación.'
 }
 m=n.match(/^que dia(?: de la semana)? (.{2,50}?)(?: ahora| actualmente)?$/)
 if(m){
  const v=costumbre(s,p,m[1])
  if(v?.startsWith('hacerlo el ')&&semana.test(norm(v.slice(11))))return v.slice(11)+'.'
  return null
 }
 if(/[¿?]/.test(q)||/\b(?:tal vez|quizas|no|nunca|antes|podria|supongamos|imagina)\b/.test(n))return null
 m=raw.match(/^(?:siempre que|cada vez que|cuando) ([\p{L} ]{2,46}?) (dejo|guardo|pongo|escondo|coloco) ((?:mi|mis|el|la|los|las) [\p{L} ]{1,44} en [\p{L} ]{1,48})$/iu)
 if(m){
  const verbo=analizarVerbo56(m[2].toLowerCase()).find(v=>v.persona===1&&v.numero==='singular'&&v.tiempo==='presente')
  if(habito(s,p,m[1]))return 'Ya tengo un hábito para ese contexto. Aclara si lo quieres corregir.'
  if(verbo)return decir('Si '+m[1]+' suelo '+verbo.lema+' '+m[3]+'.')
 }
 m=raw.match(/^(?:desde que [\p{L} ]{1,90} |ahora )?mi d[ií]a (?:fijo |habitual )?para (\p{L}+(?:ar|er|ir))([\p{L} ]{0,32}) es (?:el )?(\p{L}+)$/iu)
 if(m&&semana.test(norm(m[3]))){
  const forma=conjugar56(m[1].toLowerCase(),'presente',1,'singular')
  if(!forma)return null
  const tema=forma+m[2],anterior=habito(s,p,tema)
  if(!anterior||anterior.costumbre&&anterior.v.startsWith('hacerlo el '))return decir('Si '+tema+' suelo hacerlo el '+m[3].toLowerCase()+'.')
 }
 return null
}
