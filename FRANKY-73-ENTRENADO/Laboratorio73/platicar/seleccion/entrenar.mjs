// Los tres lotes antiguos ya se abrieron. Se aprende a comparar dos
// candidatas sin ver sus orígenes. La separación respeta conversaciones completas.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {estimar73,indicios73} from '../../../codigo37/app/continuidadVoz73.mjs'
const raiz=new URL('../../../',import.meta.url)
const leer=f=>JSON.parse(readFileSync(new URL(f,raiz),'utf8'))
function guardar(f,v){
 const s=JSON.stringify(v,null,2)+'\n'
 const archivo=new URL(f,raiz)
 if(process.argv.includes('--verificar'))assert.equal(readFileSync(archivo,'utf8'),s)
 else writeFileSync(archivo,s)
}
function conjunto(d){
 const out=[]
 for(const lote of ['escucha','platica','contexto']){
  const dir='Pruebas73/charla/'+d+'/'+lote+'/'
  const pares=leer(dir+'pares.json'),j=leer(dir+'juicio.json')
  for(const p of pares){
   const juicio=j.find(x=>x.id===p.id)
   const h={X:[],Y:[]}
   for(const [i,q] of p.turnos.entries()){
    const par=[]
    for(const k of ['X','Y']){
     const r=p[k][i]
     par.push({x:indicios73(q,r,h[k]),y:juicio[k][i]})
     h[k].push({q,r})
    }
    out.push(par)
   }
  }
 }
 return out
}
function ajustar(datos){
 const w=datos[0].x.map(()=>0)
 for(let epoca=0;epoca<360;epoca++){
  const delta=w.map((x,i)=>i===0?0:-x*1.6)
  for(const {x,y} of datos){
   const e=y-estimar73(w,x)
   for(let i=0;i<w.length;i++)delta[i]+=e*x[i]
  }
  for(let i=0;i<w.length;i++)w[i]+=delta[i]/datos.length
 }
 return w.map(v=>+v.toFixed(9))
}
const a=[...conjunto('examen'),...conjunto('segunda/examen')]
const b=conjunto('final')
const w=ajustar(a.flat()),media=a.flat().reduce((s,d)=>s+d.y,0)/(2*a.length)
let n=0,aciertos=0,empates=0,brier=0,constante=0
for(const par of b){
 const [x,y]=par.map(z=>estimar73(w,z.x))
 for(const t of par){
  brier+=(t.y-estimar73(w,t.x))**2
  constante+=(t.y-media)**2
 }
 if(par[0].y===par[1].y)continue
 n++
 if(x===y)empates++
 else if((x>y)===!!par[0].y)aciertos++
}
const calculo={entrenamiento:a.length*2,desarrollo:b.length*2,comparables:n,aciertos,empates,
 brier:brier/(2*b.length),constante:constante/(2*b.length),ajusteFinal:(a.length+b.length)*2}
console.log(calculo)
guardar('Laboratorio73/platicar/seleccion/desarrollo.json',calculo)
guardar('codigo37/app/datos/continuidadVoz73.json',ajustar([...a,...b].flat()))
