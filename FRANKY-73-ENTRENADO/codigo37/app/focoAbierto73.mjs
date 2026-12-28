// Una pregunta puede identificar un atributo sin que éste pertenezca
// a una ontología fija. Los rasgos comparan los dos argumentos por separado.
import {normal59,raiz59} from './indice59.mjs'
import {grupo,articulo,copula,correccion,ahora,anterior,mental,negacion} from './semlexico72.mjs'
const enlace=grupo('de del para sobre en')
const inicio=grupo('cual cuales que dime recuerdame indicame confirmame saber necesito sabes pasa tiene tienen tenia vale lleva pone figura corresponde a resulta como llamado llama favor por me se puedes decirme dirias oye bueno y pues entonces ver venga final al exacto exacta actual asignado asignada definitivamente')
const cambio=grupo('cambio cambiaron cambia cambie cambiamos cambiara modifico modifique modificaron sustituye sustituyo sustituyeron anulo anularon descarto descartaron retiro retiraron revoco reemplazo cancelaron deja olvida')
const indeterminado=grupo('otro otros otra otras distinto distinta diferente alguien alguno alguna ninguno ninguna cualquiera pendiente pendientes incierto incierta desconocido desconocida indefinido indefinida falta faltan ignoro desconozco duda dudas nadie algo nuevo nueva igual anterior sin alguno cualquiera decidir definir asignar confirmar decidirse elegir precisar concretar concretado concretada')
const posible=grupo('si segun puede podria pueden probable probablemente seguramente quiza quizas acaso supongo posiblemente seria pudiera parece creo pueda pienso diria tal vez')
const relacion=grupo('es era fue sera sigue vale resulta figura pone tiene usa lleva corresponde tenia pasa llaman llama indica')
const quitar=grupo('ahora realmente todavia actualmente ya antes luego hoy tras mientras mucho muy exactamente definitivamente al final por fin despues simplemente eso por cierto')
const valorInicial=grupo('en a de como la el un una al ahora ya exactamente definitivamente')
const tokens=s=>s.normalize('NFC').match(/[\p{L}\p{N}]+(?:[-_][\p{L}\p{N}]+)*/gu)??[]
const alguno=(xs,...grupos)=>xs.some(k=>grupos.some(g=>g.has(k)))
const reducir=ks=>ks.filter(x=>x&&!alguno([x],articulo,copula,enlace,inicio,quitar,ahora,anterior,correccion,negacion,relacion,cambio,posible)&&!['que','ese','esa','otra','otro','lo','un','una','ya'].includes(x)).map(raiz59)
const limpio=s=>tokens(s).map(normal59)
export function foco73(q){
 const xs=limpio(q)
 if(xs.length>22||!alguno(xs,grupo('que cual dime recuerdame confirmame indicame'))||
   alguno(xs,mental,negacion,anterior,grupo('si segun seria suponiendo podria donde cuando porque quien cuantos cuantas como significa quiere ocurre pasa mejor mayor menor mas menos')))return null
 const i=xs.findIndex(k=>enlace.has(k)||relacion.has(k))
 const a=reducir(i<0?xs:xs.slice(0,i)),b=reducir(xs.slice(i+1))
 const todo=reducir(xs)
 if(todo.length<2||todo.length>6)return null
 const atributo=(a.length&&b.length?a:todo.slice(0,1))
 const sujeto=a.length&&b.length?b:todo.slice(1)
 return {atributo,sujeto,clave:[atributo.join(' '),sujeto.join(' ')].join('/')}
}
const extraer=(xs,ks,a)=>{
 let p=a
 while(valorInicial.has(ks[p]))p++
 const valor=xs.slice(p).join(' ')
 return valor&&xs.length-p<=5&&!alguno(ks.slice(p),copula,enlace,relacion,grupo('pero porque aunque ademas cuando que mientras tampoco'))?valor:null
}
export function observaciones73(filas){
 const res=[]
 for(const f of filas){
  // Un marcador de rectificación al principio modifica la predicación
  // que sigue. No atribuir intenciones ni añadir el texto de la pregunta.
  const partes=f.s.split(/\s+(?:pero|aunque|sin embargo)\s+|,\s*(?=(?:el|la|su|mi|ahora|ya|en cambio)\s)/iu)
  for(const s of partes){
   const xs=tokens(s),ks=xs.map(normal59)
   if(ks.length<2||ks.length>35)continue
   const d=ks.findIndex(k=>relacion.has(k))
   const l=ks.findIndex(k=>enlace.has(k))
   const revision=alguno(ks,correccion,ahora,cambio,grupo('definitivo definitiva realmente realidad finalmente vigente'))
   const invalida=alguno(ks,negacion,indeterminado,cambio)||ks.includes('o')
   const presunta=alguno(ks,mental,posible)
   if(d<0&&!invalida&&!presunta)continue
   const conector=ks.findIndex((k,i)=>i>d&&['a','por','como'].includes(k))
   const cabeza=d<0?ks:ks.slice(0,d)
   const sujeto= l>=0&&l<d?reducir(cabeza.slice(l+1)):reducir(cabeza)
   const atributo=l>=0&&l<d?reducir(cabeza.slice(0,l)):
    conector===d+1?reducir(ks.slice(d+2,d+3)):reducir(ks.slice(d+1,d+2))
   const pos=conector>d&&['tiene','usa','lleva','tenia'].includes(ks[d])?conector+2:d+1
   const valor=d<0||invalida||presunta?null:extraer(xs,ks,pos)
   if(valor===null&&!invalida&&!presunta)continue
   res.push({f,sujeto,atributo,todo:reducir(ks),cabeza:reducir(cabeza),valor,revision,invalida,presunta,
    previo:alguno(ks,anterior)||['era','tenia','fue'].includes(ks[d])})
  }
 }
 return res
}
function comparte(esperado,dado){return esperado.filter(k=>dado.includes(k)).length/esperado.length}
const igual=(a,b)=>a.join(' ')===b.join(' ')
// Todo el vector es invariante ante la sustitución uniforme de los
// sustantivos. El ajuste no recibe palabras, respuestas ni índices de caso.
export function rasgosFoco73({atributo:a,sujeto:b},obs){
 const {atributo:c,sujeto:d,cabeza:h,todo:t}=obs
 const x=comparte(a,t),y=comparte(b,t)
 return [1,x,y,x*y,+(x===1&&y===1),comparte(a,c),comparte(b,d),+igual(a,c),+igual(b,d),
  comparte(a,h),comparte(b,h),+igual(a,d),+igual(b,c),+!obs.valor,+(d.length>b.length),
  +(c.length>a.length),+((obs.invalida||obs.presunta)&&x*y===1)]
}
export function puntuacionFoco73(v,w){
 return 1/(1+Math.exp(-v.reduce((n,k,i)=>n+k*w[i],0)))
}
