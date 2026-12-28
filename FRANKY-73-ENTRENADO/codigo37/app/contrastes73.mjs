// Inducción relativa en una escena. Dos proposiciones paralelas generan
// dos columnas intercambiables, sin diccionario de los objetos del relato.
import {readFileSync} from 'node:fs'
import {recursosRelato72 as api} from './relato72.mjs'
import {esColor,grupo,negacion} from './semlexico72.mjs'
const omitir=grupo('como tambien que cual cuales quien quienes por cuando donde adonde hacia para desde si sin ante tras lo le se me mi mis tus su sus cada otro otra otros otras de del en la el los las al a un una unos unas con entre por tanto y o e pero ya mientras luego vez veces pues mismo misma no sino ni ahora mas ahora siendo muy si es son eran esta estan hay estaba fue sera ha han he solo bien aun todo todos')
const duda=grupo('duda dudo dudamos quizas quiza ignoro desconozco nadie imposible perdido perdida perdio indeciso incierto incierta incognito desconocido desconocida confuso confusa olvide olvidado extravio')
const mental=grupo('recordar saber recordar ver notar conocer identificar distinguir confirmar decidir determinar decir mostrar especificar recordar revelar indicar averiguar entender aclarar oir')
const trueque=grupo('intercambio intercambiaron intercambian intercambiar intercambiado permutaron permutar invirtieron invertido invierten invertir viceversa reves')
const ordinal=new Map([['primero',0],['primera',0],['primer',0],['segundo',1],['segunda',1],['ultimo',1],['ultima',1]])
const dias=grupo('lunes martes miercoles jueves viernes sabado domingo')
const tiempos=grupo('noche tarde mañana hoy ayer madrugada dia mediodia anoche amanecer atardecer')
const verbo=t=>t.v&&!omitir.has(t.k)&&!t.may&&!t.cita
const tipo=t=>t.cita?'cita':esColor(t)?'color':dias.has(t.k)?'dia':tiempos.has(t.k)?'tiempo':ordinal.has(t.k)?'orden':t.may?'nombre':verbo(t)?'verbo':'otro'
const leer=s=>api.leer(s).map((t,i,a)=>({...t,may:/^\p{Lu}/u.test(t.t),i,
 cita:s.includes('«'+t.t+'»')||s.includes('"'+t.t+'"'),prep:a[i-1]?.k}))
const igual=(t,u)=>t.k===u.k||!!(t.v&&u.v&&t.v===u.v&&t.k.length>=4&&u.k.length>=4)
const tiene=(ts,k)=>ts.some(t=>t.k===k)
const aparece=(ts,u)=>ts.some(t=>igual(t,u))
const util=t=>!omitir.has(t.k)||t.cita
function extraer(xs,ys){
 const distintos=(a,b)=>a.filter(t=>util(t)&&!aparece(b,t))
 const a=distintos(xs,ys),b=distintos(ys,xs)
 if(a.length<2||b.length<2||b.length>6||a.length>15)return null
 // Los núcleos del lado derecho suelen conservar los argumentos del
 // primero y omitir su verbo. Un modificador puede extender un argumento.
 function nucleos(z,w){
  // Con una preposición homóloga se ubica el inicio real de la primera
  // proposición incluso si la precede una introducción extensa.
  if(z.length>2&&w.length===2){
   const c=z.slice(0,-1).findLast(t=>tipo(t)===tipo(w[0])&&['cita','dia','tiempo','color'].includes(tipo(t)))
   if(c)return [c,z.at(-1)]
  }
  if(z.length>2&&w.length===2&&w[0].prep&&omitir.has(w[0].prep)){
   const t=z.slice(0,-1).findLast(u=>u.prep===w[0].prep)
   if(t)return [t,z.at(-1)]
  }
  if(z.length>2&&w.length===2&&tipo(z.at(-1))===tipo(w.at(-1))&&tipo(z.at(-2))===tipo(w[0]))return z.slice(-2)
  if(z.length<=2)return z
  const ns=z.filter(t=>!verbo(t)||esColor(t))
  const pares=ns.length>=2?ns:z
  const u=pares.at(-2),v=pares.at(-1)
  if(pares.length>=3&&u.i===v.i-1&&(esColor(v)||v.may&&u.may)&&!esColor(u)){
   return [pares.at(-3),{...u,t:u.t+' '+v.t}]
  }
  return pares.slice(-2)
 }
 const l=nucleos(a,b),r=nucleos(b,a)
 if(l.some(t=>negacion.has(t.k))||r.some(t=>negacion.has(t.k)))return null
 return [[l[0],r[0]],[l[1],r[1]]]
}
function* relaciones(fs){
 for(let i=0;i<fs.length;i++){
  const {ts}=fs[i]
  if(ts.length<2||ts.length>65)continue
  const cortes=ts.flatMap((t,k)=>['y','mientras','pero','e'].includes(t.k)&&k>1&&k<ts.length-2?[k]:[])
  for(let k=0;k<cortes.length;k++){
   const c=cortes[k],a=ts.slice(k?cortes[k-1]+1:0,c),b=ts.slice(c+1,cortes[k+1])
   if(falto(ts)||ts.some(t=>negacion.has(t.k)))continue
   const par=extraer(a,b)
   if(par)yield {par,desde:i,hasta:i}
  }
  if(!cortes.length&&i>0){
   const a=fs[i-1].ts
   if(a.length>32||a.some(t=>t.k==='y')||ts.some(t=>t.k==='y'))continue
   const solape=ts.filter(t=>util(t)&&aparece(a,t))
   if(!solape.length||!solape.some(verbo)&&solape.length<2)continue
   const par=extraer(a,ts)
   if(par)yield {par,desde:i-1,hasta:i}
  }
 }
}
function falto(ts){
 return ts.some((t,i)=>duda.has(t.k)||negacion.has(t.k)&&ts.slice(i+1,i+5).some(u=>mental.has(u.v)||mental.has(u.k)||['se','sabe','sabemos','recuerdo','recuerda','conozco','acuerdo','dicen','dicho','dado','constancia','visto','informacion','datos'].includes(u.k)))
}
const permuta=ts=>ts.some(t=>trueque.has(t.k))||tiene(ts,'dos')&&ts.some(t=>t.v==='cambiar')
const forma=t=>t.k.match(/^\d+$/u)?Number(t.k):t.n
function seleccion(ts,claves){
 const r=[]
 for(const [i,t] of ts.entries()){
  for(const [j,u] of claves.entries()){
   if(!igual(t,u)&&!(forma(t)>0&&forma(t)===forma(u)))continue
   const contexto=ts.slice(Math.max(0,i-3),i)
   const negado=contexto.some(t=>negacion.has(t.k))&&!tiene(contexto,'sino')
   r.push({j,i,negado})
  }
 }
 if(r.length<2)return r[0]
 if(new Set(r.map(z=>z.j)).size===1)return r.at(-1)
 if(tiene(ts,'pero')||tiene(ts,'sino')||tiene(ts,'por')&&ts.some(t=>t.v==='cambiar')||r[0].negado&&!r.at(-1).negado)return r.at(-1)
 return {varios:true}
}
function propuesta(rel,fs,q,dir){
 const {par,desde,hasta}=rel,ids=par[dir],vs=par[1-dir]
 const marco=fs.slice(desde,hasta+1).flatMap(f=>f.ts)
 const despues=fs.slice(hasta+1)
 const apoyo=q.filter(t=>util(t)&&aparece(marco,t)).length
 const pregunta=seleccion(q,ids)
 if(pregunta?.varios||seleccion(q,vs))return null
 let elige=pregunta,pista=-1,rev=false,vacio=false,simultaneo=false,contexto=0
 for(let k=0;k<despues.length;k++){
  const ts=despues[k].ts
  if(permuta(ts)){rev=!rev;continue}
  const elec=seleccion(ts,ids)
  const enlace=ts.filter(t=>util(t)&&aparece(q,t)).length
  if(falto(ts))vacio=true
  if(!elec||pregunta)continue
  if(elec.varios){simultaneo=true;continue}
  if(elec.negado){if(elige?.j===elec.j)elige=null;continue}
  if(elige&&contexto&&ts.some(t=>t.k==='pero')&&!enlace)continue
  elige=elec;pista=k;contexto=enlace
 }
 if(!elige||elige.negado)return null
 const pendiente=q.some(t=>t.v==='faltar'||t.k==='pendiente')&&pista>=0&&tiene(despues[pista].ts,'ya')
 const j=elige.j^Number(rev)^Number(pendiente),valor=vs[j].t
 const indicios=despues.slice(Math.max(0,pista)).flatMap(f=>f.ts)
 const cambioIncierto=vacio||simultaneo&&!pregunta||tiene(indicios,'alguien')&&tiene(indicios,'otra')||falto(marco)
 const formas=vs.map(tipo),claves=ids.map(tipo)
 const material=tiene(q,'color')||tiene(q,'tono')
 const persona=tiene(q,'quien')||tiene(q,'quienes')
 const lugar=tiene(q,'donde')||tiene(q,'adonde')||tiene(q,'ciudad')||tiene(q,'lugar')
 // Si otra persona, fecha o verbo aparece en la pregunta directa, exigir
 // que pertenezca a la escena. La coincidencia de un sustantivo no basta.
 const otraEntidad=q.some(t=>util(t)&&(dias.has(t.k)||t.may&&t.i>0)&&!fs.some(f=>aparece(f.ts,t)))
 const otraRelacion=pregunta&&desde!==hasta&&q.some(t=>verbo(t)&&!['ser','estar','quedar','tener','llamar','encontrar','decir','recordar','hacer','saber'].includes(t.v)&&!aparece(marco,t))
 const temporal=tiene(q,'cuando')||tiene(q,'dia')||tiene(q,'fecha')
 const atributoAjeno=temporal&&!marco.some(t=>dias.has(t.k)||tiempos.has(t.k)||t.n>0)||tiene(q,'material')&&formas.includes('color')||tiene(q,'hora')&&!marco.some(t=>t.n>0||t.k==='hora')
 const incompatible=persona&&formas.some(t=>t==='verbo'||t==='tiempo'||t==='color'||t==='dia')||lugar&&formas.includes('verbo')
 const noAplica=incompatible||otraEntidad||otraRelacion||atributoAjeno||material&&!formas.includes('color')||persona&&claves.every(c=>c==='nombre')&&formas.every(c=>c!=='nombre')||
  lugar&&formas.includes('color')
 const simetria=par.map(c=>c.every(t=>t.prep===c[0].prep&&t.prep!==undefined))
 const hayCambio=marco.some(t=>tiene(q,t.k)&&!omitir.has(t.k)&&!ids.some(u=>igual(t,u)))
 const rasgos=[1,!!pregunta,apoyo>0,contexto>0,desde===hasta,formas[0]===formas[1],claves[0]===claves[1],
  formas.every(t=>t==='nombre'||t==='cita'),dir===0,rev,cambioIncierto,noAplica,pista>=0,marco.some(t=>t.v&&aparece(q,t)&&util(t)),
  formas.includes('verbo'),pista===despues.length-1,pista<0&&despues.length>2,
  simetria.some(Boolean),hayCambio,marco.some(t=>negacion.has(t.k)),
  vs.every(t=>!verbo(t)),ids.every(t=>!verbo(t)),formas[0]===formas[1]&&claves[0]===claves[1],
  despues.length>0,vs.some(t=>t.k.endsWith('ado')||t.k.endsWith('ido')),marco.some(t=>t.cita),
  marco.some(t=>t.k==='si'||t.k==='cuando'),marco.some(t=>t.k==='cada')]
 const evidencia=[...fs.slice(desde,hasta+1),...despues.filter((f,k)=>k===pista||permuta(f.ts)||falto(f.ts))]
  .map(f=>({turno:f.i,clausula:f.j,contenido:f.s,metodo:'correspondencia entre alternativas'}))
 return {valor,rasgos:rasgos.map(Number),evidencia,cambioIncierto,noAplica,regla:par.map(v=>v.map(t=>t.t)),j}
}
const abiertas=grupo('quien quienes que cual cuales cuando donde adonde como')
export function candidatosContraste73(pregunta,filas){
 const q=leer(pregunta)
 if(!q.some(t=>abiertas.has(t.k))||q.some(t=>['segun','cree','piensa','creia','antes','sabe','opina','cuantos','cuantas'].includes(t.k)))return []
 const fs=filas.slice(-10).map(f=>({...f,ts:leer(f.s)}))
 const r=[]
 for(const rel of relaciones(fs))for(const dir of [0,1]){
  const p=propuesta(rel,fs,q,dir)
  if(p)r.push(p)
 }
 return r
}
export const puntuarContraste73=(p,pesos)=>p.rasgos.reduce((t,x,i)=>t+x*pesos[i],0)
let modelo
export function contrastes73(q,filas,m){
 const xs=candidatosContraste73(q,filas)
 if(!xs.length)return null
 m??=modelo??=JSON.parse(readFileSync(new URL('./datos/contrastes73.json',import.meta.url)))
 const revisar=xs.map(x=>({...x,nota:puntuarContraste73(x,m.pesos)})).sort((a,b)=>b.nota-a.nota)
 const a=revisar[0]
 const conflicto=revisar.some(x=>x.valor!==a.valor&&x.nota>a.nota-m.margen)
 const evidencia=a.evidencia
 if(a.cambioIncierto||conflicto){
  if(a.noAplica||!a.rasgos[2]&&!a.rasgos[3]&&!a.rasgos[1]&&!a.rasgos[12])return null
  const pregunta='¿Cuál de las dos alternativas sigue vigente?'
  return {estado:'desconocido',valor:null,confianza:0,texto:'Falta información. '+pregunta,pregunta,evidencia,decisivo:true}
 }
 if(a.nota<m.corte||a.noAplica)return null
 return {estado:'hipotesis',valor:a.valor,texto:a.valor+'.',evidencia,regla:a.regla,confianza:.62,decisivo:a.nota>=m.firme}
}
