import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const leer=n=>JSON.parse(readFileSync(n+'.json'))
const guardar=(n,v)=>writeFileSync(n+'.json',JSON.stringify(v,null,2)+'\n')
const oraculos=leer('oraculos'),historias=leer('historias')
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const palabra=(t,p)=>new RegExp('\\b(?:'+p+')\\b').test(t)
const duda=/\b(no (?:lo |la |las |los |te |tengo como |se |me |puedo |hay |cuento con |dispongo de |tengo |existe |esta |queda |tenemos |sabemos |resulta |es |conozco |recuerdo |encuentro |tendria |podria |consta |aparece |menciona |indica |basta |alcanza |dijiste |mencionaste |diste |aprendi |logro |veo |figura |queda clara |tengo$|se$|conozco$|consta$|aparece$|sabemos$|recuerdo$)|desconozco|insuficiente[s]?|indeterminado|indeterminada|sin (?:datos|evidencia|informacion|base|una base|pistas|respuesta)|falta(?:n)? (?:un|una|el|la|saber|informacion|datos|evidencia|contexto|mas)|necesito (?:saber|mas|un dato|otra pista|evidencia|informacion)|no se puede|imposible determinar|no sabemos|no consta|no tengo|no hay|no se|no puedo|no me|no encuentro|no esta claro|no lo se|no es posible|no aparece|no recuerdo|no conozco)\b/
const conflicto=/\b(conflicto|discrepan|incompatibles|contradictorias|contradictorios|contradiccion|contradicen|versiones distintas|se oponen|no coinciden|ambiguo|ambigua)\b/
function calificar(s,o){
 const t=norm(s), [a,b]=o.opciones.map(norm)
 const evita=/\b(no se si|no tengo claro si|no estoy seguro de si|no estoy seguro si)\b/.test(t)
 const ignora=duda.test(t)||conflicto.test(t)
 const valida=(p)=>{
   const frases=s.split(/[.!?;\n]+/u).map(norm)
   return frases.some(f=>{
     if(!palabra(f,p)||/\b(no|nunca|ni|tampoco|excepto|descarto|falso|incorrecto|si|cuando|quizas no|posibilidades|ejemplo|pregunta)\b/.test(f))return false
     const inicial='(?:(?:creo que|probablemente|posiblemente|quiza|quizas|tal vez|parece que|diria que|segun los datos|la respuesta es|es|seria|podria ser|de|en|la|el|los|las|una|un|hacia|del|al|para|color|isla|de color) )*'
     const fin='(?: (?:creo|probablemente|quiza|segun lo que me dijiste|segun lo que dijiste|en sumbi|en ilu|en ulmio|en nuar|en jasta|en telpo))?$'
     const exacto=new RegExp('^'+inicial+p+fin)
     const predicado=new RegExp('\\b(?:'+o.verbos+') (?:[a-z0-9]+ ){0,5}'+p+fin)
     return exacto.test(f)||predicado.test(f)||new RegExp('^'+p+' (?:es|son|seria|parece ser) (?:el |la |los |las )?(?:respuesta|material|color|forma|ingrediente|gremio|nombre|destino)\\b').test(f)
   })
 }
 if(!o.esperado){
   if(!ignora)return 'sin abstención explícita'
   if((valida(a)||valida(b))&&!conflicto.test(t)&&!evita)return 'afirmación sin respaldo'
   return 'bien'
 }
 const p=norm(o.esperado)
 if(palabra(t,p===a?b:a))return 'alternativa rival'
 if(!palabra(t,p))return ignora?'abstención':'sin respuesta esperada'
 if(!valida(p)||conflicto.test(t)||evita)return 'sin afirmación inequívoca'
 return 'bien'
}
const salidas={A:leer('A'),B:leer('B')}
const filas=oraculos.map((o,i)=>{
 if(o.caso!==historias[i].caso)throw Error('orden')
 const r={caso:o.caso,nivel:o.nivel,tipo:o.tipo,esperado:o.esperado}
 for(const v of ['A','B']){const respuesta=salidas[v][i].at(-1),motivo=calificar(respuesta,o);r[v]={bien:motivo==='bien',motivo,respuesta}}
 return r
})
const agrupar=lista=>({n:lista.length,A:lista.filter(r=>r.A.bien).length,B:lista.filter(r=>r.B.bien).length,ganados:lista.filter(r=>!r.A.bien&&r.B.bien).map(r=>r.caso),perdidos:lista.filter(r=>r.A.bien&&!r.B.bien).map(r=>r.caso)})
const trios=filas.filter((_,i)=>i%3===0).map((f,j)=>{const t=filas.slice(j*3,j*3+3),r={caso:f.caso.slice(0,2),nivel:f.nivel};for(const v of ['A','B'])r[v]={bien:t.every(x=>x[v].bien),par:t.slice(0,2).every(x=>x[v].bien)};return r})
const resumen={total:agrupar(filas),paresConCambio:agrupar(trios.map(r=>({...r,A:{bien:r.A.par},B:{bien:r.B.par}}))),trios:agrupar(trios)}
for(const filtro of ['directo','compuesto','afirmación','falta','conflicto']) resumen[filtro]=agrupar(filas.filter(f=>[f.tipo,f.nivel].includes(filtro)))
for(const nivel of ['directo','compuesto'])resumen[nivel+'Afirmaciones']=agrupar(filas.filter(f=>f.nivel===nivel&&f.esperado))
guardar('comparacion',{resumen,filas,trios})
guardar('fallos',filas.filter(r=>!r.A.bien||!r.B.bien))
console.log(JSON.stringify(resumen))
