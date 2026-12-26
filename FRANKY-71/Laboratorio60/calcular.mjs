// El proceso recibe sólo listas. Devuelve, por página, una huella por fórmula.
// No lee resultados esperados. La implementación de contraste está en Python.
import {paginas60} from '../codigo37/app/entrenamiento38.mjs'
import {computar29,rasgos29} from '../codigo37/app/formula29.mjs'
import {computar40,rasgos40} from '../codigo37/app/lenguaje40.mjs'
import {buscarBanco40} from '../codigo37/app/banco40.mjs'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const xs=JSON.parse(readFileSync(0,'utf-8'))
const filas=xs.map(x=>({x,v:rasgos29(x),w:rasgos40(x)}))
const resumir=(a,mod)=>{
 let errores=0,fuera=0
 const seq=[]
 for(const {x,v,w} of filas){
  let y
  try{y=mod===38?computar29(a,x,v):computar40(a,x,w)}catch{}
  if(!Number.isSafeInteger(y)){errores++;seq.push('x')}
  else{seq.push(String(y));if(Math.abs(y)>1e6)fuera++}
 }
 return [createHash('sha256').update(seq.join(',')).digest('hex'),errores,fuera]
}
for(const pagina of paginas60())console.log(JSON.stringify(pagina.map(f=>[f.id,...resumir(f.a,38)])))
const b=[]
for(let j=1;j<=100000;j++){
 const id='B'+j,a=buscarBanco40(id)
 if(!a)break
 b.push([id,...resumir(a,40)])
}
console.log(JSON.stringify(b))
