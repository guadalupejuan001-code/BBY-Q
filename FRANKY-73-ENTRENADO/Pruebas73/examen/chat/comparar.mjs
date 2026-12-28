import historias from './historias.mjs'
import oraculos from './oraculos.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const uri=f=>new URL(f+'.json',import.meta.url)
const leer=f=>JSON.parse(readFileSync(uri(f),'utf8'))
const guardar=(f,x)=>writeFileSync(uri(f),JSON.stringify(x,null,2)+'\n')
const contiene=(s,p)=>new RegExp('(?:^| )(?:(?:'+p+'))(?= |$)','u').test(s)
function juzgar(respuesta,esperado,rival){
  const limpio=respuesta.toLowerCase().normalize('NFC').trim()
  const s=limpio.replace(/(^|[^\p{L}])té(?=$|[^\p{L}])/gu,'$1bebidate')
    .normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
  const encaja=p=>contiene(s,p.replace('té','bebidate'))
  if(!encaja(esperado)) return 'sin valor esperado'
  if(encaja(rival)) return 'incluye ambas alternativas'
  if(contiene(s,'no|ni|nunca|jamas|nadie|ningun[oa]?|tampoco|sin|desconozco|ignoro|olvid[oe]|falta|imposible|quiza[s]?|tal vez|podria|puede que|posiblemente|acaso|supongo|probablemente|dudo|incierto|incorrect[oa]|fals[oa]')) return 'negación o duda'
  if(/[¿?]/u.test(limpio)) return 'pregunta'
  if(contiene(s,'por ejemplo|palabra|mencionaste|has mencionado|tema|hablar de|quieres decir|o bien|opciones|depende|dime|explica|aclara|necesito mas|contexto|ejemplo|entiendo que preguntas')) return 'mención o evasiva'
  if(s.split(' ').length>19) return 'sin respuesta breve'
  return 'acierto'
}
assert.equal(historias.length,48)
assert.equal(oraculos.length,24)
assert.equal(juzgar('Té.','té','cafe'),'acierto')
assert.notEqual(juzgar('Te entiendo.','té','cafe'),'acierto')
for(const s of ['No es verde','Quizás verde','¿Verde?','Dime algo de verde','verde o gris','verdes']) assert.notEqual(juzgar(s,'verde','gris'),'acierto')
const a=leer('A'),b=leer('B')
assert.equal(a.length,48)
assert.equal(b.length,48)
const filas=historias.map(({id,grupo,turnos},i)=>{
  const par=oraculos[Math.floor(i/2)],esperado=par[i%2],rival=par[1-i%2]
  function evaluar(datos){
    assert.equal(datos[i].id,id)
    assert.equal(datos[i].respuestas.length,turnos.length)
    const respuesta=datos[i].respuestas.at(-1)
    return {respuesta,fallo:juzgar(respuesta,esperado,rival)}
  }
  return {id,grupo,esperado,rival,A:evaluar(a),B:evaluar(b)}
})
const bien=(f,v)=>f[v].fallo==='acierto'
function resumen(xs){
  const total=v=>xs.filter(x=>bien(x,v)).length
  const pares=v=>xs.filter((x,i)=>i%2===0 && bien(x,v)&&bien(xs[i+1],v)).length
  const cambian=(v,w)=>xs.filter(x=>bien(x,v)&&!bien(x,w)).map(x=>x.id)
  const completos=v=>xs.filter((x,i)=>i%2===0&&bien(x,v)&&bien(xs[i+1],v)).map(x=>x.id.slice(0,2))
  const pa=completos('A'),pb=completos('B')
  return {n:xs.length,A:total('A'),B:total('B'),delta:total('B')-total('A'),ganaB:cambian('B','A'),pierdeB:cambian('A','B'),ambasBien:xs.filter(x=>bien(x,'A')&&bien(x,'B')).length,ambasMal:xs.filter(x=>!bien(x,'A')&&!bien(x,'B')).length,pares:xs.length/2,paresA:pares('A'),paresB:pares('B'),paresGanados:pb.filter(id=>!pa.includes(id)),paresPerdidos:pa.filter(id=>!pb.includes(id))}
}
const global=resumen(filas),porGrupo=Object.fromEntries(Object.entries(Object.groupBy(filas,f=>f.grupo)).map(([k,x])=>[k,resumen(x)]))
guardar('comparacion',{global,porGrupo,filas})
for (const v of ['A','B']) guardar('fallos'+v,filas.filter(f=>!bien(f,v)).map(({id,esperado,[v]:x})=>({id,esperado,...x})))
console.log(JSON.stringify({global,porGrupo},null,2))
