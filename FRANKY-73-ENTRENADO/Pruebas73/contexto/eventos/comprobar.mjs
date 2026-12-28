// Contraste exhaustivo de los grafos orientados simples con tres vértices.
// El oráculo enumera directamente las seis permutaciones posibles.
import assert from 'node:assert/strict'
import {eventoContextual73} from '../../../codigo37/app/seguirEventoContextual73.mjs'

const nombres=['Jo','Luz','Mar']
const arcos=nombres.flatMap(a=>nombres.filter(b=>a!==b).map(b=>[a,b]))
const ordenes=arcos.map(([a,b])=>[a,b,nombres.find(x=>x!==a&&x!==b)])
const cuenta={determinada:0,ambigua:0,contradiccion:0,sinRestricciones:0}
for(let mascara=0;mascara<2**arcos.length;mascara++){
 const datos=arcos.filter((_,i)=>mascara&(1<<i))
 const validas=ordenes.filter(o=>datos.every(([a,b])=>o.indexOf(a)<o.indexOf(b)))
 const frases=['Son tres: Jo, Luz y Mar',...datos.map(([a,b])=>a+' va antes que '+b)]
 const fs=frases.map((s,i)=>({s,i:i+1,j:1}))
 for(const [pos,ordinal] of ['primero','segundo','tercero'].entries()){
  const r=eventoContextual73('¿Quién va '+ordinal+'?',fs)
  const valores=new Set(validas.map(o=>o[pos]))
  const caso=mascara+' / '+ordinal
  if(!datos.length){
   assert.equal(r,null,caso)
   cuenta.sinRestricciones++
  }else if(valores.size===1){
   assert.equal(r?.valor,[...valores][0],caso)
   cuenta.determinada++
  }else{
   assert.equal(r?.estado,valores.size?'desconocido':'contradiccion',caso)
   assert.ok(r?.pregunta?.endsWith('?'),caso)
   cuenta[valores.size?'ambigua':'contradiccion']++
  }
 }
}
console.log(JSON.stringify(cuenta))
