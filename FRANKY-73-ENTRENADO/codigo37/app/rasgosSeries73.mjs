// El banco sólo contiene descriptores de columnas. Cada regresión estima sus
// propios coeficientes a partir de la serie recibida por el usuario.
import {readFileSync} from 'node:fs'
const mod=(x,m)=>(x%m+m)%m
function primitiva(op,x,m){
 const r=mod(x,m)
 switch(op){
  case 0:return x
  case 1:return Math.abs(x)
  case 2:return Math.floor(Math.sqrt(Math.abs(x)))
  case 3:return r
  case 4:return Math.min(r,m-r)
  case 5:return Math.floor(x/m)
  case 6:return Math.floor(Math.abs(x)/m)
  case 7:return mod(Math.abs(x),m)
  case 8:return Number(!r)
  case 9:return Math.floor(r*2/m)
  case 10:return mod(x*x,m)
  case 11:return mod(Math.floor(x/m),2)
  case 12:return r*r
  case 13:return x===0?0:Math.sign(x)*r
  case 14:return Math.abs(x-m)
  case 15:return Math.abs(x+m)
  case 16:{
   let v=Math.abs(x),s=0
   while(v){s+=v%m;v=Math.floor(v/m)}
   return s
  }
 }
}
export function columna73([operacion,i,m,j,n],x){
 const a=primitiva(i,x,m)
 if(!operacion)return a
 const b=primitiva(j,x,n)
 if(operacion===1)return a*b
 if(operacion===2)return Math.abs(a-b)
 if(operacion===3)return Math.max(a,b)
 return mod(a,n)
}
function etiqueta(i,m){
 const r='(x mod '+m+')'
 return ['x','|x|','⌊√|x|⌋',r,'distancia(x,'+m+'ℤ)','⌊x/'+m+'⌋','⌊|x|/'+m+'⌋',
  '(|x| mod '+m+')','[x múltiplo de '+m+']','⌊2·'+r+'/'+m+'⌋','(x² mod '+m+')','(⌊x/'+m+'⌋ mod 2)',
  r+'²','sgn(x)·'+r,'|x−'+m+'|','|x+'+m+'|','sumaDígitos'+m+'(|x|)'][i]
}
export function formaSerie73([op,i,m,j,n]){
 const a=etiqueta(i,m)
 if(!op)return a
 const b=etiqueta(j,n)
 return [a,'('+a+'·'+b+')','|'+a+'−'+b+'|','max('+a+','+b+')','('+a+' mod '+n+')'][op]
}
let aprendidas
export function rasgosSeries73(){
 if(process.env.FRANKY_SIN_SERIES==='1')return []
 if(aprendidas)return aprendidas
 const modelo=JSON.parse(readFileSync(new URL('./datos/rasgosSeries73.json',import.meta.url)))
 return aprendidas=modelo.base.map(serie=>({op:'ensayo',serie,coste:serie[0]?4:2}))
}
