// Resolver por identidad de argumentos y procedencia. La posición de una
// fuente en el relato no le concede prioridad sobre otra.
import {normal59} from './indice59.mjs'
import {analizarLigadura73,clave,forma,nucleo,contenido,propio,indefinido} from './analizarLigadura73.mjs'
import {consultaLigadura73,proyectarLigadura73} from './consultaLigadura73.mjs'

const incluye=(frase,x)=>!!x&&(' '+frase+' ').includes(' '+x+' ')
const hay=(r,k)=>r.ts.some(t=>t.k===k)
function pertinente(q,r){
 const a=contenido(q.arg)
 return a.length>0&&a.every(t=>hay(r,t.k))||q.primera&&r.v?.v===q.v&&r.v.forma?.persona===1
}
function falta(q,rs,alias,sel){
 const afines=rs.filter(r=>pertinente(q,r))
 if(!afines.length){
  const plena=q.arg.filter(t=>!t.forma&&!/^(?:la|el|de|del|que|en|lo|al)$/.test(t.k))
  const hueco=rs.filter(r=>indefinido(r.xs)&&plena.length>=2&&plena.some(t=>r.xs.some(x=>x.raiz===t.raiz)))
  return hueco.map(r=>r.f)
 }
 if(alias.length||sel)return [...afines.map(r=>r.f),...alias.map(a=>a.r.f),...(sel?[sel.f]:[])]
 const sujeto=contenido(q.arg)
 const cercanas=afines.filter(r=>r.v?.v===q.v||r.dudosa||r.retira||r.negada||indefinido(r.xs))
 if(cercanas.length&&/^(?:color|dia|mes|material|lugar|nombre|actor|atributo|dueño|complemento|objeto)$/.test(q.tipo))return cercanas.map(r=>r.f)
 if(q.tipo==='lugar'&&sujeto.some(propio)&&afines.some(r=>nucleo(r.sujeto)===nucleo(q.arg)))return afines.map(r=>r.f)
 if(/^(?:color|dia|mes|material|nombre|actor|objeto)$/.test(q.tipo)&&afines.some(r=>nucleo(r.sujeto)===nucleo(q.arg)||nucleo(r.objeto)===nucleo(q.arg)))return afines.map(r=>r.f)
 return []
}
function aclarar(q,contradiccion,ambiguo){
 const foco=forma(q.arg)
 if(contradiccion)return '¿Qué fuente confirma el dato correcto'+(foco?' sobre «'+foco+'»':'')+'?'
 if(ambiguo)return '¿Cuál es el nombre completo de «'+foco+'»?'
 const campo={dia:'el día',mes:'el mes',lugar:q.clase==='ciudad'?'la ciudad':q.v==='vivir'?'el lugar de residencia':'el lugar',nombre:'el nombre',material:'el material',color:'el color',
  identidad:'la identidad',dueño:'quién es el dueño',actor:'quién realizó la acción',receptor:'quién lo recibió'}
 const dato=campo[q.tipo]??(q.atributo.length?'el dato de «'+forma(q.atributo.slice(0,1))+'»':'el dato que falta')
 return '¿Puedes confirmar '+dato+(foco?' para «'+foco+'»':'')+'?'
}
function descartar(vivos,r,previo){
 const termino=nucleo(r.ts)
 const coincide=d=>incluye(termino,normal59(d.valor))||d.r.origen.some(x=>incluye(termino,x))||incluye(termino,nucleo(d.r.sujeto))
 if(vivos.some(coincide))return vivos.filter(d=>!coincide(d))
 if(vivos.some(d=>d.r===previo)&&/^(?:me equivoque|confundi|eso |era |retiro lo dicho|corrijo|rectifico|olvida lo anterior|fue un error|hay un error|error)/.test(r.k))return []
 return vivos
}
function cambiaSinValor(q,r){
 if(r.dudosa||r.negada||!pertinente(q,r))return false
 const campo=q.clase??q.tipo
 const mencion=hay(r,campo)||q.tipo==='lugar'&&r.v?.v==='mudar'||q.tipo==='dia'&&hay(r,'fecha')
 return mencion&&(/^(?:cambiar|modificar|sustituir|reemplazar|anular)$/.test(r.v?.v)||r.actualiza&&indefinido(r.objeto))
}
export function ligadura73(pregunta,filas,previa=null){
 if(!pregunta||pregunta.length>512||!filas?.length||filas.length>24||filas.some(f=>!f.s||f.s.length>1200))return null
 const q=consultaLigadura73(pregunta,previa)
 if(!q)return null
 const rs=analizarLigadura73(filas)
 if(!rs.length||rs.some(r=>/^(?:cuando |todo |toda |siempre que |cualquier )/.test(r.k)||r.k.startsWith('si ')&&!r.dudosa))return null
 const {salida,alias,sel}=proyectarLigadura73(q,rs)
 const evidencia=new Set()
 let vivos=[],ultimo=null
 for(const d of salida){
  const {r,valor}=d
  const previo=ultimo
  if(!r.retira&&!r.dudosa)ultimo=r
  if(valor===undefined&&vivos.length&&cambiaSinValor(q,r)){
   vivos=[];evidencia.add(r.f)
  }
  if(q.tipo==='actor'&&/^(?:guardar|tener|custodiar)$/.test(q.v)&&/^(?:entregar|ceder|devolver|perder|prestar)$/.test(r.v?.v)&&
    !r.dudosa&&!r.negada&&vivos.some(x=>normal59(x.valor)===nucleo(r.sujeto))&&
    (r.ts.some(t=>/^(?:lo|la|las|los)$/.test(t.k))&&r.objeto.every(t=>!contenido([t]).length)||indefinido(r.objeto))){
   vivos=[];evidencia.add(r.f)
  }
  if(r.retira){
   const otros=descartar(vivos,r,previo)
   if(otros.length<vivos.length){
    vivos=otros;evidencia.add(r.f)
   }
   continue
  }
  if(valor===undefined)continue
  for(const f of [r.f,r.apoyo,...d.extra])if(f)evidencia.add(f)
  if(r.dudosa)continue
  if(r.negada){
   vivos=vivos.filter(x=>normal59(x.valor)!==normal59(valor))
   continue
  }
  if(r.actualiza||r.revision&&!r.origen.length||d.cambio){
   vivos=[]
  }
  if(valor===null)continue
  vivos.push(d)
 }
 const ids=alias.map(a=>clave(a.id))
 const ambiguo=ids.some(x=>new Set(rs.filter(r=>r.v?.v===q.v&&incluye(nucleo(r.sujeto),x)).map(r=>nucleo(r.sujeto))).size>1)
 if(!evidencia.size){
  const afines=falta(q,rs,alias,sel)
  if(!afines.length)return null
  for(const f of afines)evidencia.add(f)
 }
 const pruebas=[...evidencia].sort((a,b)=>a.i-b.i||a.j-b.j).map(f=>({
  turno:f.i,clausula:f.j,contenido:f.s,metodo:'ligadura de argumentos y fuentes'
 }))
 const base={evidencia:pruebas,decisivo:true,pasos:pruebas.length}
 const valores=new Set(vivos.map(d=>normal59(d.valor)))
 if(valores.size===1&&!ambiguo){
  const d=vivos.at(-1)
  return {...base,valor:d.valor,estado:'hipotesis',texto:d.valor+'.',confianza:d.seguro ? .75 : .63}
 }
 const conflicto=valores.size>1&&!ambiguo
 const consulta=aclarar(q,conflicto,ambiguo)
 return {...base,valor:null,estado:conflicto?'contradiccion':'desconocido',pregunta:consulta,
  confianza:0,texto:(conflicto?'Las fuentes se contradicen. ':'Falta información. ')+consulta}
}
