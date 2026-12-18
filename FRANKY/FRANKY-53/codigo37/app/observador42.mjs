// Medida real sobre una instancia independiente del decodificador local.
// 0,1,2,3 representan los bytes 00,41,D8,DC. Al cerrar, se mide cuántas
// unidades UTF-16 se emiten todavía. No se describe ninguna transición.
import {TextDecoder} from 'node:util'
const bytes=[0,65,216,220]
export function cierre42(xs){
 if(!Array.isArray(xs)||xs.some(c=>!Number.isInteger(c)||c<0||c>3))throw Error('Símbolo no admitido por el sensor.')
 const d=new TextDecoder('utf-16le')
 d.decode(Uint8Array.from(xs,i=>bytes[i]),{stream:true})
 return d.decode().length
}
function serie(semilla){
 return n=>Array.from({length:n},()=>{
  semilla=(Math.imul(semilla,1664525)+1013904223)>>>0
  return semilla>>>30
 })
}
export function ejemplos42(){
 const lista=serie(420515)
 return [0,1,2,3].map(c=>[c]).concat(Array.from({length:14},(_,i)=>lista(4+i%7))).map(x=>[x,cierre42(x)])
}
export function reservar42(){
 const lista=serie(421112)
 return Array.from({length:128},(_,i)=>lista(40+i)).map(x=>[x,cierre42(x)])
}
