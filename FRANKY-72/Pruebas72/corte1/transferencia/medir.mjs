import {readFileSync,writeFileSync,appendFileSync} from 'node:fs'
import {inducir72,predecir72,actualizar72,sugerir72,transferir72} from '../../../codigo37/app/induccion72.mjs'
const corpus=readFileSync('corpus.ndjson','utf8').trim().split('\n').map(x=>JSON.parse(x))
let stats={}, fallos=0
function sumar(grupos,k,v=1){for(let g of grupos){let t=stats[g]??={};t[k]=(t[k]??0)+Number(v)}}
function pronostico(m,ex,g){
  return ex.map(([x,y])=>{
    let {valor:v,confianza:c}=predecir72(m,x)
    if((v!==null&&!Number.isFinite(v))||!Number.isFinite(c)||c<0||c>1)throw Error('predicción inválida')
    let clase=v===null?'omite':v===y?'acierta':'falla'
    sumar(g,'n');sumar(g,clase)
    if(v!==null&&c>=.8){sumar(g,'alta');if(v!==y)sumar(g,'altaMal')}
    return [v,c,clase[0]]
  })
}
const completo=r=>r.every(z=>z[2]==='a')
const avanzar=(m,[x,y])=>actualizar72(m,x,y,{corregir:false})
function evaluar(f){
  let {nivel:n,familia:l,prueba:p,origen:o,anclas:a,examen:e,mundos:w}=f
  let base=p+'/'+n,sub=p+'/'+l
  let log={id:f.id}
  if(p==='transferencia'){
    let puntuaciones=[]
    for(let [nombre,m] of [['con',transferir72(inducir72(o),a)],['solo',inducir72(a)],['ajeno',transferir72(inducir72(f.ajeno),a)]]){
      let g=[base,sub,base+'/'+f.variante].map(z=>z+'/'+nombre)
      let pred=pronostico(m,e,g)
      let t=m.transferencia??'sin'
      sumar(g,'casos');sumar(g,t);sumar(g,'completo',completo(pred))
      puntuaciones.push(pred.filter(x=>x[2]==='a').length)
      let tr=log[nombre]={t,pred}
      if(!f.sondas.length)continue
      let restante=f.sondas.slice(), ok=[completo(pred)], h=['evidencia/'+n+'/'+nombre]
      tr.pasos=[]
      for(let i=1;i<=6;i++){
        let x=sugerir72(m,restante.map(x=>x[0]))
        let pos=restante.findIndex(r=>x===r[0])
        if(pos===-1)sumar(h,'sustituciones')
        let par=restante.splice(Math.max(0,pos),1)[0]
        m=avanzar(m,par)
        let r=pronostico(m,e,[h[0]+'/'+i])
        tr.pasos.push([x,par[0],r]);ok.push(completo(r))
      }
      let k=ok.lastIndexOf(false)+1
      sumar(h,'casos');sumar(h,k===7?'sinResolver':'desde'+k)
    }
    for(let i of [1,2]){
      let d=puntuaciones[0]-puntuaciones[i]
      let g=[base,sub,base+'/'+f.variante].map(z=>z+'/vs'+(i===1?'Solo':'Ajeno'))
      sumar(g,'casos');sumar(g,'deltaAciertos',d);sumar(g,d===0?'empata':d>0?'gana':'pierde')
    }
  }
  if(p==='rechazo'){
    let m=transferir72(inducir72(o),a),g=[base,sub]
    log.t=m.transferencia;sumar(g,'casos');sumar(g,log.t)
    log.pred=pronostico(m,e,g)
  }
  if(p==='ambigua'){
    let nuevo=()=>transferir72(inducir72(o),a)
    let m=nuevo(),g=[base,sub]
    let x=sugerir72(m,w[0].sondas.map(z=>z[0]))
    let i=w[0].sondas.findIndex(z=>x===z[0])
    let separa=i!==-1&&w[0].sondas[i][1]!==w[1].sondas[i][1]
    sumar(g,'pares');sumar(g,'separa',separa);sumar(g,'sinPregunta',i===-1)
    log.x=x;log.t=m.transferencia;sumar(g,log.t)
    log.mundos=w.map(u=>{
      let antes=pronostico(nuevo(),u.examen,g)
      let despues=i<0?null:pronostico(avanzar(nuevo(),u.sondas[i]),u.examen,g.map(z=>z+'/después'))
      return {antes,despues}
    })
  }
  if(p==='incidente'){
    log.mundos=w.map((u,j)=>{
      let m=inducir72(o),nombre=['limpio','pulso','cambio'][j]
      let ok=[]
      let tr=u.serie.map((par,i)=>{
        m=avanzar(m,par)
        let g=[base+'/'+nombre+'/'+i,sub+'/'+nombre+'/'+i]
        let r=pronostico(m,u.examen,g)
        let marcas=m.anomalias??[]
        let tp=j===1&&marcas.includes(u.serie[0][0])
        sumar(g,'casos');sumar(g,'detectado',tp);sumar(g,'falsas',marcas.length-Number(tp))
        sumar(g,'algunaFalsa',marcas.length>Number(tp))
        ok.push(completo(r))
        return [marcas.slice(),r]
      })
      let k=ok.lastIndexOf(false)+1
      sumar([base+'/'+nombre],k===7?'sinResolver':'desde'+k)
      return tr
    })
  }
  return log
}
writeFileSync('registro.ndjson','')
for(let f of corpus){
  let r
  try{r=evaluar(structuredClone(f))}catch(e){r={id:f.id,error:String(e).slice(0,250)};fallos++}
  appendFileSync('registro.ndjson',JSON.stringify(r)+'\n')
}
writeFileSync('metricas.json',JSON.stringify({fallos,stats},null,2)+'\n')
