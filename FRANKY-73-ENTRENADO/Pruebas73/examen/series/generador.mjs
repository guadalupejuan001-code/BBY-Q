import {familias} from './oraculos.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'

const rango = (n,k=0) => Array.from({length:n},(_,i)=>i+k)
const pares = (xs,f) => xs.map(x=>[x,f(x)])
export function generar() {
  const banco=[]
  for(const j of rango(4)){
    const lista=familias(j)
    const n=[40,44,48,52][j], m=[9,11,12,10][j]
    for(const [i,[familia,f,g]] of lista.entries()){
      const destino=x=>g(f,x)
      const control=lista[(i+5)%lista.length][0]
      const lejos=[57,69,88,116,163,251].map((x,k)=>x+(i+3*j+2*k)%7)
      const serie={id:familia+'-'+(j+1),familia,control:control+'-'+(j+1),
        origen:pares(rango(n),f), destino:pares(rango(m),destino),
        cerca:pares(rango(6,m),destino), lejos:pares(lejos,destino)}
      for(const [x,y] of [...serie.origen,...serie.destino,...serie.cerca,...serie.lejos]){
        assert(Number.isSafeInteger(x)&&Math.abs(x)<=1e6&&Number.isSafeInteger(y)&&Math.abs(y)<=1e12)
      }
      assert.equal(new Set([...serie.destino,...serie.cerca,...serie.lejos].map(([x])=>x)).size,m+12)
      banco.push(serie)
    }
  }
  assert.equal(new Set(banco.map(s=>s.id)).size,48)
  assert.equal(new Set(banco.map(s=>s.control)).size,48)
  for(const s of banco) assert.notDeepEqual(s.origen,banco.find(t=>t.id===s.control).origen)
  return banco
}
if(import.meta.main) writeFileSync('reserva.json', JSON.stringify(generar())+'\n')
