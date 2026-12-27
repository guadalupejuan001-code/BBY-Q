// Perceptrón multiclase con margen. Los rasgos son palabras, parejas y
// fragmentos de palabra. No se guardan textos de conversación en los pesos.
import {normal59} from './indice59.mjs'
import {azar30} from './ejercicios30.mjs'
import {clases63} from './mutaciones63.mjs'
const DIM=8192,N=clases63.length
export const vacio63=()=>new Int8Array(N*DIM)
export const codificar63=w=>Buffer.from(w.buffer,w.byteOffset,w.byteLength).toString('base64')
export function decodificar63(x){
 if(typeof x!=='string'||x.length!==Math.ceil(DIM*N/3)*4)return null
 const b=Buffer.from(x,'base64')
 if(b.length!==DIM*N||b.toString('base64')!==x)return null
 return new Int8Array(b.buffer,b.byteOffset,b.byteLength)
}
function indice(s){
 let v=2166136261
 for(const c of s)v=Math.imul(v^c.charCodeAt(0),16777619)
 return (v^(v>>>16))&(DIM-1)
}
const ruido=new Set('oye franky franki ey hey bro pz tio porfa we wey güey pues hola perdon disculpa xd a ver dime ahorita favor serio plis'.split(' '))
export function resumir63(t){
 return normal59(t).replace(/\b(?:chat gpt|gpt|codex)\b/g,'chatgpt').replace(/\b(?:kien|qien|k i e n)\b/g,'quien').replace(/\b(?:ke|q|k)\b/g,'que').replace(/\b(?:pa|pa ra)\b/g,'para').replace(/\bcapi\b/g,'capitan').replace(/\b(?:una duda|en pocas palabras|segun tu|por favor|me puedes decir|quisiera saber|quiero saber|a ver si sabes|con tus palabras|ahora mismo)\b/g,' ').split(/\s+/).filter(s=>s&&!ruido.has(s)).join(' ')
}
export function rasgos63(t){
 const v=new Map()
 const add=(s,w)=>{const j=indice(s);v.set(j,Math.max(w,v.get(j)||0))}
 add('!',1)
 let ult=''
 for(const p of resumir63(t).split(' ')){
  add('w'+p,p.length>3?4:2)
  if(ult)add('b'+ult+' '+p,2)
  if(p.length>=4){
   const a='^'+p+'$'
   for(let i=2;i<a.length;i++)add('c'+a.slice(i-2,i+1),1)
   add('p'+p.slice(0,5),2)
  }
  ult=p
 }
 return [...v]
}
function puntuar(v,w){
 const s=new Int32Array(N)
 for(let i=0;i<N;i++)for(const [k,b] of v)s[i]+=w[i*DIM+k]*b
 return s
}
function mejor(s,excluir=-1){
 let j=-1
 for(let i=0;i<N;i++)if(i!==excluir&&(j<0||s[i]>s[j]))j=i
 return j
}
export function predecir63(t,w){
 const v=rasgos63(t),s=puntuar(v,w),i=mejor(s),j=mejor(s,i)
 const margen=Math.floor(10*(s[i]-s[j])/Math.sqrt(v.reduce((n,[,x])=>n+x*x,1)))
 return {clase:clases63[i],alternativa:clases63[j],margen}
}
export function entrenar63(origen,datos,semilla,pasadas=5){
 const w=new Int8Array(origen),r=azar30(semilla),filas=[],unicos=new Set()
 for(const d of datos){
  const clave=resumir63(d.q),y=clases63.indexOf(d.clase)
  if(y<0)throw Error('Categoría desconocida')
  if(unicos.has(clave))continue
  unicos.add(clave)
  filas.push({v:rasgos63(d.q),y})
 }
 let ajustes=0
 for(let p=0;p<pasadas;p++){
  for(let i=filas.length-1;i>0;i--){const j=r(i+1);[filas[j],filas[i]]=[filas[i],filas[j]]}
  for(const {v,y} of filas){
   const s=puntuar(v,w),j=mejor(s,y)
   if(s[y]-s[j]>=100)continue
   for(const [k,b] of v){
    const l=y*DIM+k,z=j*DIM+k
    w[l]=Math.min(120,w[l]+b)
    w[z]=Math.max(-120,w[z]-b)
   }
   ajustes++
  }
 }
 return {w,ajustes,unicos:unicos.size}
}
