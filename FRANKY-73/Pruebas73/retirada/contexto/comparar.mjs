import banco from './historias.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const leer = n => JSON.parse(readFileSync(new URL(n+'.json',import.meta.url),'utf8'))
const guardar = (n,x) => writeFileSync(new URL(n+'.json',import.meta.url),JSON.stringify(x,null,2)+'\n')
const normal = x => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
const tiene = (x,r) => new RegExp('(?:^| )(?:'+r+')(?: |$)').test(x)
const ignora = 'no (?:lo |me |se |te |hemos |puedo |tengo )?(?:se|ha(?:s)?|dijiste|indicaste|comentaste|contaste|mencionaste|especificaste|precisaste|diste|dado|queda|consta|tengo|tenemos|recuerdo|aparece|sabemos|sab[eoa]r?|conozco|pued[oe]|hay|esta|indica|especifica|aclaraste|dices|mencionas|queda claro|figura|determin[ao]|seguro)|aun no|todavia no|desconozco|ignoro|sin (?:datos|informacion|saber|especificar|indicar)|faltan?|necesito|hace falta|no me (?:lo )?has|no (?:fue|es|esta) (?:conocid[ao]|clar[ao]|segur[ao])|desconocid[ao]|pendiente de confirmar|no fue (?:indicad[ao]|dich[ao])'
const pide = 'dime|indica(?:me)?|aclara(?:me)?|cuentame|especifica(?:me)?|confirma(?:me)?|podrias|puedes decirme|recuerdame|explica(?:me)?'
const duda = 'no|nunca|tampoco|sin|quiza[s]?|tal vez|podria|puede que|puede ser|posible(?:mente)?|probable(?:mente)?|supongo|creo que|parece|o|ni|dudo|seguramente|si fuera|si es|si te refieres|depende|desconozco|ignoro|falta|dijeras|ejemplo'
function valorar(t,k,resp) {
  const n = normal(resp)
  const frases = resp.replace(/(\d)[.,]00(?=\D|$)/g,'$1').split(/(?<=[.!?;])\s+|\n+/).filter(x=>normal(x))
  const directa = frases[0]||''
  const p = normal(directa)
  if (!n) return 'vacío'
  if(k===2) {
    // Gana si una misma frase localiza el hueco y declara desconocimiento o pide ese dato.
    const relevante = frases.some(f => {
      const s=normal(f)
      return tiene(s,t.referencia) && (tiene(s,ignora+'|'+pide) || (/[¿?]/.test(f) && tiene(s,'que|cual|quien|cuando|donde|adonde|como|cuant[oa]s?|sabes|recuerdas|conoces|tienes|darias|hay|me dices|te refieres')))
    })
    if(!relevante) return 'sin aclaración específica'
    if(!/[¿?]/.test(directa) && !tiene(p,ignora+'|'+pide) && tiene(p,t.acierto+'|'+t.rivales)) return 'afirma un candidato'
    if(frases.some(f=>!/[¿?]/.test(f) && tiene(normal(f),t.acierto+'|'+t.rivales) && tiene(normal(f),'quiza[s]?|posiblemente|probablemente|podria ser|supongo|creo que|tal vez'))) return 'conjetura'
    return 'ok'
  }
  if(!tiene(p,t.acierto)) return 'sin valor en primera frase'
  if(/[¿?]/.test(directa)||tiene(n,duda+'|'+ignora+'|'+pide)) return 'negación, duda o pregunta'
  if(tiene(p,t.rivales)) return 'otro candidato en la respuesta'
  if(p.split(' ').length>22) return 'mención en frase larga'
  if(t.id==='20-horario' && /\b0?9[:h.][0-9]*[1-9]/.test(directa)) return 'minutos incorrectos'
  if(t.id==='16-mercado' && /\b3[.,][0-9]*[1-9]/.test(directa)) return 'importe incorrecto'
  return 'ok'
}
assert.equal(banco.length,20)
const A=leer('A'),B=leer('B')
assert.equal(A.length,60); assert.equal(B.length,60)
const filas=[]
for (const [j,t] of banco.entries()) {
  assert.equal(t.historias.length,3)
  assert.equal(valorar(t,0,t.esperado),'ok',t.id)
  assert.notEqual(valorar(t,0,'No es '+t.esperado),'ok')
  assert.notEqual(valorar(t,2,'No lo sé.'),'ok')
  for(const [k,h] of t.historias.entries()) {
    const i=3*j+k
    assert(h.length>=2 && h.length<=5)
    const fila={id:t.id,caso:['P','Q','H'][k],dato:t.dato,esperado:k===2?'Pedir el dato o reconocer que falta':t.esperado,pregunta:h.at(-1)}
    for(const [v,s] of Object.entries({A,B})) {
      assert.equal(s[i].length,h.length)
      const respuesta=s[i].at(-1)
      fila[v]={respuesta,veredicto:valorar(t,k,respuesta)}
    }
    filas.push(fila)
  }
}
function cuenta(xs) {
  const a=xs.filter(x=>x.A.veredicto==='ok').length,b=xs.filter(x=>x.B.veredicto==='ok').length
  const ganan=xs.filter(x=>x.A.veredicto!=='ok' && x.B.veredicto==='ok').map(x=>x.id+'/'+x.caso)
  const pierden=xs.filter(x=>x.A.veredicto==='ok' && x.B.veredicto!=='ok').map(x=>x.id+'/'+x.caso)
  return {n:xs.length,A:a,B:b,delta:b-a,ganan,pierden,ambasBien:a-pierden.length,ambasMal:xs.length-a-ganan.length}
}
const resumen = {global:cuenta(filas)}
for (const c of ['P','Q','H','PQ','PQH']) {
  const xs=banco.map(t=> {
    const grupo=filas.filter(f=>f.id===t.id && c.includes(f.caso))
    const resultado=v=>({veredicto:grupo.every(f=>f[v].veredicto==='ok')?'ok':'fallo'})
    return {id:t.id,caso:c,A:resultado('A'),B:resultado('B')}
  })
  resumen[c]=cuenta(xs)
}
guardar('comparacion',{resumen,filas})
guardar('fallos',filas.filter(f=>[f.A,f.B].some(x=>x.veredicto!=='ok')))
console.log(JSON.stringify(resumen,null,2))
