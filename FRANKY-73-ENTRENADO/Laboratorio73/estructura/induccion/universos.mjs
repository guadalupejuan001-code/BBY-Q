// Se muestrea una relación escondida antes de crear los mundos. Se construye
// el resultado junto con su testigo. El sintetizador sólo ve demostraciones.
const permutar=(a,r)=>{
 for(let j=a.length-1;j>0;j--){const k=r(j+1);[a[k],a[j]]=[a[j],a[k]]}
 return a
}
export function ejemploRed73(indice,fase,semilla){
 let estado=(Math.imul(indice+1,0x9e3779b9)^(fase+1)*712571^semilla)>>>0||1
 const r=n=>{estado^=estado<<13;estado^=estado>>>17;estado^=estado<<5;return (estado>>>0)%n}
 const tipo=indice%10,union=tipo===6||tipo===7
 const cantidad=2+r(3)
 const prefijo=['z','k','w'][fase]
 const extrana=fase===2
 const largo=union?1+r(extrana?3:2):tipo===0?1:tipo===1?2:tipo===2?3:tipo===3?(extrana?5:4):1+r(extrana?5:3)
 const roles=permutar(Array.from({length:14},(_,j)=>prefijo+j),r)
 const paso=i=>[roles[i],!!r(2)]
 const camino=Array.from({length:largo},(_,i)=>paso(i))
 if(tipo===4&&largo>1)camino[largo-1]=camino[0]
 const segundo=union?Array.from({length:tipo===6?1:2},(_,i)=>paso(i+5)):null
 const atajo=r(100)<(extrana?38:24),probabilidad=30+r(61)
 const paralelo=r(2)===0
 const tipoCaso=['uno','dos','tres','largo','repeticion','alternativa','interseccion','doble','terminal','indicador_valido'][tipo]
 function muestra(j,prueba){
  const hs=[],nombres=permutar(Array.from({length:26},(_,i)=>String.fromCharCode(65+i)),r)
  let k=0
  const nuevo=()=>nombres[k++]+j
  const inicio=nuevo(),fin=nuevo(),otro=nuevo(),inicial=union?nuevo():inicio
  function andar(a,b,recorrido){
   for(const [i,[rol,inverso]] of recorrido.entries()){
    const u=i===recorrido.length-1?b:nuevo()
    hs.push(inverso?[u,rol,a]:[a,rol,u])
    a=u
   }
  }
  if(tipo===8){
   const pasos=prueba?(extrana?12:7)+r(4):1+j
   andar(inicio,fin,Array(pasos).fill(camino[0]))
  }else andar(inicio,fin,camino)
  if(union){
   andar(inicio,otro,camino)
   andar(inicial,fin,segundo)
   andar(inicial,nuevo(),segundo)
  }else if(tipo===8)andar(nuevo(),otro,[camino[0]])
  else if(paralelo)andar(nuevo(),otro,camino)
  else if(largo>1)andar(inicio,otro,camino.slice(0,-1))
  // Algunas escenas admiten atajos espurios. La nueva escena se
  // construye con la misma ley y un contexto que puede desmentirlos.
  if(atajo)hs.push([inicio,roles[8],r(100)<probabilidad&&!prueba?fin:otro])
  if(tipo===5||tipo===9)hs.push([inicio,roles[9],prueba?otro:fin])
  const extra=1+r(4)
  for(let i=0;i<extra;i++){
   const desde=extrana&&r(2)?fin:hs[r(hs.length)][r(2)*2]
   hs.push([desde,roles[10+i],nuevo()])
  }
  if(extrana)hs.push([otro,roles[10],inicio])
  if(k>26)throw Error('Escena demasiado grande')
  return {entrada:union?[inicio,inicial]:inicio,hechos:permutar(hs,r),salida:tipo===9&&prueba?otro:fin}
 }
 const ejemplos=Array.from({length:cantidad},(_,j)=>muestra(j,false))
 const {salida,...consulta}=muestra(8,true)
 // El oráculo puede revelar una demostración adicional de la misma ley.
 // La escena de control queda sellada antes de sortear esa observación.
 return {tipo:tipoCaso,ejemplos,consulta,salida,observar:()=>muestra(7,true)}
}
