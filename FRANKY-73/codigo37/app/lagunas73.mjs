// Búsqueda de evidencia parcial en la ventana de trabajo. Los argumentos
// observados no se convierten en respuestas por proximidad o por frecuencia.
import {grupo} from './semlexico72.mjs'
import {emitir,falta,oraciones,texto} from './creenciasBase73.mjs'

const funcion=grupo('el la los las le lo un una unos unas me tu mi su mis tus sus se al del te nos os les en de con a desde antes ahora ya eso este esta por para sin y o ha hay es que quien como cuando donde cual cuales adonde yo el ella mi aqui hoy solo mas muy')
const incierto=grupo('no ni nunca tampoco sin apenas si duda quizas quiza probablemente aparentemente parece puede podria tal vez suponer seria queria creia supongo creo supuse tengo tendria dijeron dicen opina afirma asegura segun ignoro deseo')
const debil=grupo('ir haber estar ser tener hacer dar saber querer poder deber')
const indefinido=grupo('persona gente alguien alguno alguna algo nadie cualquiera unos quien cosa otra otro')
const temporal=grupo('dia mes año hora fecha instante momento minuto semana')
const destinos=grupo('a hacia hasta')
const propia=t=>/^\p{Lu}/u.test(t.t)
const contenido=x=>x.n===null&&!funcion.has(x.k)&&!debil.has(x.v)
const excluida=xs=>xs.some(x=>incierto.has(x.k))
const sustantivo=x=>x&&contenido(x)&&!x.forma&&!indefinido.has(x.k)
const solapa=(p,xs,igual)=>p.filter(a=>xs.some(b=>igual(a,b)))
const posesivo=grupo('mio mia mios mias tuyo tuya suyo suya')
const auxiliar=grupo('de en a la el las los lo por que me se te nos quien con un una como al y su')
const posibleVerbo=x=>x&&!auxiliar.has(x.k)&&(x.forma||['aron','ieron','aba','aban','ian','iran','aran'].some(s=>x.k.length>s.length+2&&x.k.endsWith(s)))
const menciona=(a,xs)=>xs.some(b=>a.k===b.k||a.raiz===b.raiz)


// Una causa sólo se afirma si la narración la enlaza al suceso preguntado.
// Los conectores anafóricos sólo pueden tomar una frase inmediatamente previa.
export function motivo73(filas,q,{leer,igual}){
 if(q.length<3||q.length>32||excluida(q)||q[0].k!=='por'||q[1].k!=='que')return null
 // En un relato personal el módulo de memoria afectiva mantiene
 // separado el motivo de la reacción y administra su borrado.
 const personal=grupo('yo mi mis nosotros nosotras nuestro nuestra me nos')
 if(filas.some(f=>leer(f.s).some(x=>personal.has(x.k))))return null
 const rasgos=q.slice(2).filter(contenido)
 if(!rasgos.length)return null
 const demandas=rasgos.filter(sustantivo)
 const propuestas=[],cercanos=[]
 for(const [i,f] of filas.entries()){
  const xs=leer(f.s)
  if(xs.length>=96||excluida(xs)||xs.some(x=>x.n!==null))continue
  let parte=xs,causa=[],origen=[{f}]
  const j=xs.findIndex(t=>['porque','por','pues'].includes(t.k))
  if(j>0){
   if(xs[j].k==='por'&&(!['la','el','los','las','un','una','su'].includes(xs[j+1]?.k)||
     xs.some((t,k)=>!['la','el','un','una','mi','los','las','su'].includes(xs[k-1]?.k)&&['ir','pasar','caminar','viajar','pagar','comprar','multiplicar','dividir','cruzar','pasear','ser','cambiar'].includes(t.v))))continue
   parte=xs.slice(0,j);causa=xs.slice(j+1)
  }else if(i&&j===0&&['ello','eso','tanto'].includes(xs[1]?.k)){
   parte=xs.slice(2)
   const previa=filas[i-1]
   causa=leer(previa.s)
   if(causa.length>25||excluida(causa)||causa.some(t=>t.n!==null))continue
   origen=[{f:previa},{f}]
  }
  if(solapa(rasgos,parte,igual).length!==rasgos.length)continue
  if(!demandas.length&&filas.length>1&&parte.some((t,k)=>propia(t)&&k>0&&sustantivo(t)))continue
  cercanos.push({f})
  if(!causa.length||causa.length>25||causa.some(t=>['y','o','pero','igual','que'].includes(t.k)))continue
  if(!causa.some(contenido)||causa.some(t=>indefinido.has(t.k)))continue
  if(xs[j]?.k==='por'&&j>0&&(!parte.some(posibleVerbo)||!demandas.length))continue
  propuestas.push({origen,valor:texto(causa)})
 }
 if(propuestas.length===1&&cercanos.length===1){
  const {valor,origen}=propuestas[0]
  return emitir('hipotesis',valor,'El relato da como motivo «'+valor+'».',origen,'motivo explícito en el relato')
 }
 return cercanos.length&&!propuestas.length?falta(cercanos,'¿Qué motivo se dio para ese suceso?'):null
}

// Relacionar la incógnita con una entidad, una propiedad o un predicado
// realmente mencionado. Una pregunta sin correspondencia sigue su ruta usual.
export function laguna73(filas,q,{leer,igual}){
 if(!filas.length||q.length<3||q.length>25||excluida(q)||q.some(x=>x.n!==null||['o','y','antes','despues','pasaria','segun','podria','significa','cada'].includes(x.k)))return null
 const j=q.findIndex(t=>['que','quien','cuando','donde','adonde','como','cual'].includes(t.k))
 if(j<0||j>1||j===1&&q[0].k==='por')return null
 // Una pregunta dirigida al agente requiere consultar sus datos de
 // identidad. No se presupone una incógnita dentro de la narración.
 if(q.some(t=>['te','tu','tus','ti','usted','ustedes'].includes(t.k)))return null
 const modo=q[j].k,post=q.slice(j+1)
 const verbo=post.find(x=>x.forma&&!funcion.has(x.k)&&!debil.has(x.v))
 const esNombre=modo==='como'&&verbo?.v==='llamar'
 let propiedad=modo==='que'&&sustantivo(post[0])?post[0]:null
 if(modo==='cual'&&post[0]?.v==='ser'&&post.length>2)propiedad=post.slice(1).find(sustantivo)
 // Una única palabra entre interrogativo y sujeto podría ser un
 // predicado nuevo. Exigir una marca de relación para tratarla como campo.
 if(propiedad&&!post.some(t=>t.forma||['de','del','para','en','con','a'].includes(t.k)))return null
 if(!propiedad&&!['donde','adonde','quien','cuando'].includes(modo)&&!esNombre)return null
 const temas=post.filter(x=>x!==propiedad&&sustantivo(x))
 const pistas=post.filter(x=>sustantivo(x)||x===verbo)
 if(!pistas.length)return null
 const es=oraciones(filas,leer)
 if(!es?.length)return null
 const coincidencias=es.flatMap(e=>{
  const anclas=solapa(pistas,e.xs,igual)
  if(!anclas.length)return []
  const foco=anclas.find(t=>temas.includes(t))
  if(!foco&&temas.length&&!anclas.includes(propiedad))return []
  if(!foco&&!anclas.includes(verbo)&&!anclas.includes(propiedad))return []
  return [{e,foco,peso:anclas.length+Number(!!foco)}]
 })
 if(!coincidencias.length)return null
 const mejor=Math.max(...coincidencias.map(x=>x.peso))
 const seleccion=coincidencias.filter(x=>x.peso===mejor)
 const datos=seleccion.map(x=>x.e)
 const foco=temas.find(propia)??temas.find(x=>datos.some(e=>menciona(x,e.xs)))??
  temas.find(x=>!posesivo.has(x.k)&&!posibleVerbo(x))
 // Nunca asignar a una persona el dato que se comunicó sobre otra.
 const nombre=foco?.t
 let campo=esNombre?'el nombre':modo==='quien'?'la identidad de quien realiza la acción':
  modo==='donde'?'el lugar':modo==='adonde'?'el destino':modo==='cuando'?'el momento':null
 if(propiedad){
  campo='el dato «'+propiedad.t+'»'
  if(j===1&&destinos.has(q[0].k)&&!temporal.has(propiedad.k))campo+=' de destino'
  if(j===1&&q[0].k==='desde')campo+=' de origen'
 }
 if(!campo||!nombre&&(!verbo||modo==='quien'))return null
 const asunto=nombre?' de «'+nombre+'»':''
 if(modo==='quien'&&verbo&&nombre){
  const objeto=post.indexOf(verbo)
  const resto=texto(post.slice(objeto, objeto+7))
  return falta(datos,'Falta identificar a la persona. ¿Quién '+resto+'?')
 }
 if(modo==='donde'&&nombre)return falta(datos,'Me falta la ubicación de «'+nombre+'». ¿Dónde se encontraba?')
 if(esNombre&&nombre)return falta(datos,'Me falta el nombre'+asunto+'. ¿Cómo se llama?')
 const pregunta='Me falta '+campo+asunto+'. ¿Puedes precisarlo?'
 return emitir('desconocido',null,pregunta,datos,'coincidencia parcial, sin valor inferido',false,pregunta)
}
