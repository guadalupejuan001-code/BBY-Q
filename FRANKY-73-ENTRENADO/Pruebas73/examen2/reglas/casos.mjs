import {leyes} from './leyes.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
export const clave=x=>x.join(',')
function generador(id) {
 let s=0x6a09e667
 for (const c of id) s=Math.imul(s^c.charCodeAt(0),16777619)>>>0
 return (a,b)=>{
   s^=s<<13;s^=s>>>17;s^=s<<5
   return a+Math.floor((s>>>0)/4294967296*(b-a+1))
 }
}
function cotas({k,tipo}){
 if(tipo==='reducido')return [[-4,4],[-9,9]]
 if(tipo==='natural')return [[0,63],[0,127]]
 if(tipo==='positivo')return k===1?[[1,64],[1,128]]:[[1,16],[1,32]]
 return k===1?[[-24,24],[-48,48]]:[[-8,8],[-16,16]]
}
function construir(ley) {
 const {id,nivel,k,f,partir,familia}=ley
 const [interior,exterior]=cotas(ley)
 const dentro=x=>x.every(n=>n>=interior[0]&&n<=interior[1])
 const azar=generador(id)
 const usados=new Set()
 const etiquetar=x=>[...x,f(...x)]
 function grupo(n,fuera=false,dividir=false,anclas=[]){
   for(let vuelta=0;vuelta<20000;vuelta++){
     const grupo=anclas.map(x=>[x]),local=new Set(grupo.map(clave))
     for(let i=0;grupo.length<n&&i<10000;i++){
       const x=Array.from({length:k},()=>azar(...(fuera?exterior:interior)))
       if(dentro(x)===fuera||usados.has(clave(x))||local.has(clave(x))) continue
       grupo.push(x);local.add(clave(x))
     }
     assert.equal(grupo.length,n,id)
     const positivos=dividir&&partir?grupo.filter(x=>partir(...x)).length:0
     if(dividir&&partir&&(positivos<3||positivos>n-3)) continue
     if(dividir&&new Set(grupo.map(x=>f(...x))).size<2) continue
     for(const x of grupo) usados.add(clave(x))
     return grupo.map(etiquetar)
   }
   throw Error(id)
 }
 const anclas=k===1?[interior[0]<0?-1:interior[0],interior[0]<0?0:interior[0]+1,interior[0]<0?1:interior[0]+2]:[]
 const ajuste=grupo(14,false,true,anclas)
 const prueba=grupo(12,false,true).concat(grupo(12,true,true))
 const candidatos=grupo(16)
 return {id,nivel,familia,k,interior,exterior,ajuste,candidatos,prueba}
}
const fila=(ns,f)=>ns.map(n=>[n,f(n)])
function controles(){
 const rango=(n,a=0)=>Array.from({length:n},(_,i)=>a+i)
 const comun={familia:'Controles',nivel:0,k:1,interior:[0,13],exterior:[-26,29]}
 const ambiguo=(id,f)=>({...comun,id,ajuste:fila(rango(14),f),
   candidatos:fila([14,15,16,17,-1,18,-2,19,20,21,22,23,24,25,26,27],f),
   prueba:fila(rango(24,-26),f)})
 return [ambiguo('C1',x=>x),ambiguo('C2',x=>Math.abs(x)),
   {...comun,id:'C3',ajuste:[...fila(rango(13),x=>x+2),[5,-7]],
    candidatos:fila(rango(16,13),x=>x+2),
    prueba:[[5,null],...fila(rango(11,1).filter(x=>x!==5),x=>x+2),[0,2],...fila(rango(12,-12),x=>x+2)]}]
}
export function generar(){return [...leyes.map(construir),...controles()]}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const casos=generar()
 writeFileSync(new URL('datos.json',import.meta.url),JSON.stringify(casos,null,1)+'\n')
}
