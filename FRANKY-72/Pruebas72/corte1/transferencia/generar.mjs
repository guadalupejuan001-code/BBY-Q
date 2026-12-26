import {writeFileSync} from 'node:fs'
export const semilla=0x4c8f93a1
let s=semilla
const sorteo=(m,n)=>{s^=s<<13;s^=s>>>17;s^=s<<5;return m+(s>>>0)%(n-m+1)}
const signo=()=>sorteo(0,1)*2-1
const toma=(arr,n)=>{let a=[...arr];return Array.from({length:n},()=>a.splice(sorteo(0,a.length-1),1)[0]).sort((a,b)=>a-b)}
const rango=(ini,n)=>Array.from({length:n},(_,i)=>ini+i)
const pares=(xs,f)=>xs.map(x=>[x,f(x)])
const dominios=[
 ['salina | turnos → litros de salmuera','luthería | lotes → coste en céntimos','acuario | minutos → mililitros'],
 ['bobinado | capas → espiras','biblioteca | estantes → fichas','canal | días → caudal acumulado'],
 ['boya | minuto → altura','telar | pasada → hebra de color','escáner | línea → canal'],
 ['horno | minuto → temperatura','aduana | cajas → tasa','carril | distancia → peaje'],
 ['vivero | bandejas → abono','encuadernación | pliegos → grapas','cosecha | capazos → cajas'],
 ['escenario | compás → focos','riego | hora → válvulas','antena | barrido → ganancia'],
 ['archivo | posición → bandeja','ecografía | pulso → voltaje','pista | vuelta → luz'],
 ['reloj | día → deriva','mosaico | hilera → teselas','molino | hora → revoluciones']
]
const clases=['recta','parábola','rueda','codo','bloques','trenzado','bits','diente']
function ley(j) {
  let a=sorteo(2,9)*signo(), b=sorteo(16,140)*signo(), c=sorteo(1,7)*signo(), k=sorteo(9,17), p=sorteo(3,6)
  let tabla=toma(rango(-80,161),p)
  for(let i=0;i<p;i++){let t=sorteo(i,p-1);[tabla[i],tabla[t]]=[tabla[t],tabla[i]]}
  return [
    x=>a*x+b,
    x=>a*x*x+c*x+b,
    x=>b+tabla[x%p],
    x=>a*x+b+c*Math.max(0,x-k),
    x=>a*Math.floor((x+k)/p)+b+c*x,
    x=>b+(x%2?a*x:-a*x)+c*(x%3),
    x=>b+a*[...(x+k).toString(2)].filter(v=>v==='1').length+c*x,
    x=>b+c*x+a*Math.abs((x+k)%(2*p)-p)
  ][j]
}
const filas=[]
function guardar(j,i,prueba,datos){
  let d=dominios[j], u=i%3
  filas.push({id:filas.length+1,prueba,nivel:j<4?'ordinaria':'difícil',familia:clases[j],
    contexto:[d[u],d[(u+1)%3]],...datos})
}
for(let j=0;j<8;j++){
  for(let i=0;i<40;i++){
    let leyA=ley(j), m=[1,1,1,2][i%4], b=i%4<2?0:sorteo(3,23)*signo()
    let leyB=x=>m*leyA(x)+b
    let inicio=sorteo(0,2)
    let xs=rango(inicio,24), señuelos=ley((j+1+i%7)%8)
    let anclas=toma(rango(26,9),[1,2,2,3][i%4])
    let nuevos=[sorteo(35,41),sorteo(42,49),sorteo(62,90)]
    guardar(j,i,'transferencia',{variante:['idéntica_1','idéntica_2','desplazada_2','reescalada_3'][i%4],
      origen:pares(xs,leyA),ajeno:pares(xs,señuelos),anclas:pares(anclas,leyB),
      examen:pares(nuevos,leyB),sondas:i<8?pares(toma(rango(50,12),8),leyB):[]})
  }
  for(let i=0;i<12;i++) {
    let leyA=ley(j), leyB=ley((j+1+i%7)%8), xs=rango(1,24), xa=toma(rango(26,14),7)
    // Exigir que ni una calibración lineal de las salidas coincida.
    function incompatible(){
      let x=xa[0],y=xa.find(u=>leyA(x)!==leyA(u))
      if(y===undefined)return xa.some(z=>leyB(z)!==leyB(x))
      return xa.some(z=>(leyA(y)-leyA(x))*(leyB(z)-leyB(x))!==(leyB(y)-leyB(x))*(leyA(z)-leyA(x)))
    }
    while(!incompatible())leyB=ley((j+sorteo(1,7))%8)
    guardar(j,i,'rechazo',{origen:pares(xs,leyA),anclas:pares(xa,leyB),examen:pares(toma(rango(42,34),3),leyB)})
  }
  for(let i=0;i<10;i++){
    let leyA=ley(j), frontera=sorteo(35,44), salto=signo()*sorteo(30,120), leyB=x=>leyA(x)+(x>=frontera?salto:0)
    let sondas=toma(rango(31,frontera-31),3).concat(toma(rango(frontera,10),3))
    let examen=toma(rango(56,21),3)
    guardar(j,i,'ambigua',{origen:pares(rango(0,24),leyA),anclas:pares(toma(rango(24,7),3),leyA),
      mundos:[leyA,leyB].map(f=>({examen:pares(examen,f),sondas:pares(sondas,f)}))})
  }
}
for(let j of [0,1,2,3,4,5,6,7])for(let i=0;i<6;i++){
  let leyA=ley(j), x0=sorteo(21,27), d=signo()*sorteo(250,620)
  let futuros=rango(x0,7), examen=toma(rango(x0+8,12),3)
  let fs=[leyA,x=>leyA(x)+(x===x0?d:0),x=>leyA(x)+(x>=x0?d:0)]
  guardar(j,i,'incidente',{origen:pares(rango(0,x0),leyA),mundos:fs.map(f=>({serie:pares(futuros,f),examen:pares(examen,f)}))})
}
for(let row of filas){
  function revisar(x){
    if(Array.isArray(x)&&x.length===2&&typeof x[0]==='number'){
      if(!x.every(Number.isSafeInteger)||Math.abs(x[0])>1e6||Math.abs(x[1])>1e12)throw Error('fuera de dominio')
    }else if(typeof x==='object')Object.values(x).forEach(revisar)
  }
  revisar(row)
}
writeFileSync('corpus.ndjson',filas.map(x=>JSON.stringify(x)).join('\n')+'\n')
