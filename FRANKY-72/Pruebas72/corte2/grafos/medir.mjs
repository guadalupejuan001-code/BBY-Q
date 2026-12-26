import {readFileSync} from 'node:fs'
const leer=f=>readFileSync(f+'.jsonl','utf8').trim().split('\n').map(l=>JSON.parse(l))
const datos=leer('corpus'), r=leer('respuestas')
if(datos.length!==r.length)throw Error('longitud')
for(const [i,c] of datos.entries()){
  if(c.id!==r[i].id)throw Error('id')
  Object.assign(c,r[i])
}
const pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—'
const esC=c=>c.esperado==='contradiccion'
const diceC=c=>c.estado==='contradiccion'
const esU=c=>['desconocido','abstener'].includes(c.esperado)
const grupos=[...new Set(datos.map(c=>c.familia))].sort()
const pares=grupos.filter(f=>datos.some(c=>c.familia===f&&esC(c)))
function fila(nombre,a){
 const n=a.length, total=f=>a.filter(f).length
 const vp=total(c=>esC(c)&&diceC(c)),fp=total(c=>!esC(c)&&diceC(c))
 const fn=total(c=>esC(c)&&!diceC(c)),vn=n-vp-fp-fn
 const ac=total(c=>c.ok),inciertos=total(esU)
 const err=a.filter(c=>!c.ok),altas=a.filter(c=>c.confianza>=.8)
 const tipicos=new Map()
 for(const c of err){
   const p=(Array.isArray(c.esperado)?c.esperado[0]:c.esperado)+' → '+(c.estado??c.error??'sin estado')
   if(!tipicos.has(p))tipicos.set(p,{id:c.id,n:0})
   tipicos.get(p).n++
 }
 const motivo=[...tipicos].sort((a,b)=>b[1].n-a[1].n).slice(0,2).map(([t,s])=>t+' ×'+s.n+' (#'+s.id+')').join(', ')
 console.log('| '+[nombre,n,ac,pct(ac,n),vp,fp,vn,fn,pct(vp,vp+fp),pct(vp,vp+fn),total(c=>esU(c)&&c.ok)+'/'+inciertos,total(c=>c.confianza!==null),altas.length,altas.filter(c=>!c.ok).length,motivo||'—'].join(' | ')+' |')
}
console.log('# Resultados\n\nU indica aciertos sobre casos de incertidumbre esperada. C indica cuántas respuestas informan confianza válida. A indica cuántas alcanzan 0,8 y E cuántas de esas fallan. Los números con # remiten al corpus. Los dos patrones más frecuentes resumen los fallos por fila. El estado puede coincidir si el valor falla.\n')
console.log('| Grupo | N | Aciertos | % | VP | FP | VN | FN | Precisión | Recobrado | U | C | A | E | Fallos frecuentes |')
console.log('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|')
fila('total',datos)
fila('balanceado',datos.filter(c=>pares.includes(c.familia)))
for(const b of ['normal','dificil']){
 const a=datos.filter(c=>c.bloque===b)
 fila('**'+b+'**',a)
 fila(b+' balanceado',a.filter(c=>pares.includes(c.familia)))
 for(const f of grupos)if(a.some(c=>c.familia===f))fila(f,a.filter(c=>c.familia===f))
}
console.log('\n## Confianza\n')
for(const [l,h] of [[0,.5],[.5,.8],[.8,.9],[.9,1.01]]){
 const g=datos.filter(c=>c.confianza!==null&&c.confianza>=l&&c.confianza<h)
 console.log('- ['+l+', '+(h>1?'1]':h+')')+' obtuvo '+g.filter(c=>c.ok).length+' de '+g.length+' ('+pct(g.filter(c=>c.ok).length,g.length)+').')
}
console.log('\nExcepciones registradas en '+datos.filter(c=>c.error).length+' casos.')
