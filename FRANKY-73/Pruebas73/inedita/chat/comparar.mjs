import {readFileSync,writeFileSync} from 'node:fs'
import {casos} from './casos.mjs'
const ruta=x=>new URL(x+'.json',import.meta.url)
const guardar=(x,d)=>writeFileSync(ruta(x),JSON.stringify(d,null,2)+'\n')
const [A,B]=['A','B'].map(x=>JSON.parse(readFileSync(ruta(x),'utf8')))
function evaluar(r,txt){
 const t=txt.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
 const tiene=pat=>new RegExp('\\b(?:'+pat+')\\b').test(t)
 if(!tiene(r.si))return 'ausente'
 if(tiene(r.no))return 'ambas'
 if(tiene('no|ni|nunca|tampoco|jamas|desconozco|ignoro|desconocid[oa]|imposible|falso|incorrect[oa]|quiza[s]?|tal vez|podria|puede ser|posiblemente|a lo mejor|dudo|faltan? datos|sin datos|sin informacion'))return 'negacion o duda'
 if(/[¿?]/.test(txt)||tiene('preguntas|preguntaste|quieres saber|has dicho|has mencionado|me dijiste|mencionaste|dices que|hablas de|entiendo que dices|siempre que|en caso de|por ejemplo|significa|se refiere a|se define|segun el diccionario'))return 'pregunta, eco o definicion'
 if(t.split(' ').length>32)return 'extensa'
 return 'ok'
}
const cambio=(a,b)=>a?(b?'ambos':'soloA'):(b?'soloB':'ninguno')
const pares=casos.map(({id,tipo,ambito,ramas},i)=>{
 const condiciones=ramas.map((r,j)=>{
  const n=i*2+j, a=evaluar(r,A[n].at(-1)),b=evaluar(r,B[n].at(-1))
  return {rama:j+1,esperado:r.si,A:a,B:b,cambio:cambio(a==='ok',b==='ok')}
 })
 const pasa=k=>condiciones.every(c=>c[k]==='ok')
 return {id,tipo,ambito,condiciones,cambio:cambio(pasa('A'),pasa('B'))}
})
const fallos=[]
for(const [i,p] of pares.entries())for(const [j,c] of p.condiciones.entries())if(c.cambio!=='ambos'){
 const n=i*2+j
 fallos.push({id:p.id,...c,chat:casos[i].ramas[j].chat,respuestaA:A[n].at(-1),respuestaB:B[n].at(-1)})
}
function contar(f){
 const n=c=>f.filter(x=>x.cambio===c).length
 const ambos=n('ambos'),soloA=n('soloA'),soloB=n('soloB')
 return {total:f.length,A:ambos+soloA,B:ambos+soloB,delta:soloB-soloA,ambos,soloA,soloB,ninguno:n('ninguno')}
}
const resumen={}
for(const clave of ['total',...new Set(pares.flatMap(p=>[p.ambito,p.tipo]))]){
 const grupo=pares.filter(p=>[p.ambito,p.tipo,'total'].includes(clave))
 resumen[clave]={pares:contar(grupo),condiciones:contar(grupo.flatMap(p=>p.condiciones))}
}
guardar('comparacion',{resumen,pares})
guardar('fallos',fallos)
console.log(resumen.total,resumen.cotidiano,resumen.inventado)
