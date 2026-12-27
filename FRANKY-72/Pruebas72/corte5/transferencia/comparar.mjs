import {readFileSync,writeFileSync} from 'node:fs'
import {deepStrictEqual as eq} from 'node:assert'
const leer=(n,archivo)=>JSON.parse(readFileSync(new URL(n+'/'+archivo+'.json',import.meta.url),'utf8'))
const a=leer('A','salidas'),b=leer('B','salidas')
eq(a.map(f=>[f.id,f.x,f.y]),b.map(f=>[f.id,f.x,f.y]))
const dif={}
for(const m of ['transferencia','solo','distractor']){
  const cambio=b.map((f,i)=>({id:f.id,x:f.x,delta:Number(f[m].exacta)-Number(a[i][m].exacta)}))
  const ids=[...new Set(cambio.map(c=>c.id))]
  const grupos=ids.map(id=>({id,delta:cambio.filter(c=>c.id===id).reduce((s,c)=>s+c.delta,0)}))
  dif[m]={mejoras:cambio.filter(c=>c.delta>0).length,regresiones:cambio.filter(c=>c.delta<0).length,
    gruposMejores:grupos.filter(c=>c.delta>0).length,gruposPeores:grupos.filter(c=>c.delta<0).length,
    cambios:cambio.filter(c=>c.delta),grupos}
}
const pa=leer('A','preguntas'),pb=leer('B','preguntas')
eq(pa.map(p=>[p.id,p.clave]),pb.map(p=>[p.id,p.clave]))
dif.preguntas={mejoras:pb.filter((p,i)=>p.discrimina&&!pa[i].discrimina).length,regresiones:pb.filter((p,i)=>!p.discrimina&&pa[i].discrimina).length}
writeFileSync(new URL('comparacion.json',import.meta.url),JSON.stringify(dif,null,2)+'\n')
for(const [m,{cambios,grupos,...res}] of Object.entries(dif))console.log(m,res)
