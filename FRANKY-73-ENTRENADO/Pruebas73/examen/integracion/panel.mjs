import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const guardar=(f,x)=>writeFileSync(f,JSON.stringify(x,null,2)+'\n')
const reglas=[
  ['lino','Encuadernación','x+7', x=>x+7],
  ['ocaso','Campanadas','3*x', x=>3*x],
  ['nacar','Mosaicos','x*x+2', x=>x*x+2],
  ['bruma','Avistamientos','x+y', (x,y)=>x+y],
  ['cauce','Semilleros','x*y', (x,y)=>x*y],
  ['senda','Peaje','x*y+3', (x,y)=>x*y+3],
  ['surco','Existencias','x+y-z', (x,y,z)=>x+y-z],
  ['marea','Aforo','x*y+z', (x,y,z)=>x*y+z],
  ['tiza','Talleres','(x+y)*z', (x,y,z)=>(x+y)*z],
  ['vela','Envíos','x*y+z*w', (x,y,z,w)=>x*y+z*w],
  ['brezo','Cupones','x+y*z-w', (x,y,z,w)=>x+y*z-w],
  ['jade','Píxeles','(x+y)*(z+w)', (x,y,z,w)=>(x+y)*(z+w)]
]
const curso={
  energia:(p,t)=>p*t, posicion:(x,v,t)=>x+v*t,
  rectangulo:(b,h)=>b*h, poblacion:(i,n,b)=>i+n-b
}
let semilla=37073
const entero=(a,b)=>(semilla=semilla*48271%2147483647,a+semilla%(b-a+1))
const cmd=(op,n,v)=>'/'+op+'73 '+n+' '+JSON.stringify(v)
const entradas=[],oraculos={},fichas=[]
function agregar(id,perfil,turnos,criterio) {
  assert(!entradas.some(s=>s.id===id))
  entradas.push({id,perfil,turnos:[turnos].flat()})
  if (criterio) oraculos[id]=criterio
}
function espejo(id,orden,criterio) {
  agregar('vacio-'+id,'vacio',orden,{tipo:'vacio',par:id})
  agregar(id,'aprendido',orden,criterio)
}
const pasos=(id,usa,da)=>({id,usa,da})
function plan(id,datos,lista) {
  const memoria={...datos}, traza=[]
  for (const p of lista) {
    const f=p.id[0]==='%'?curso[p.id.slice(1)]:reglas.find(r=>r[0]===p.id.slice(1))[3]
    const valor=f(...p.usa.map(k=>memoria[k]))
    assert(Number.isSafeInteger(valor)&&valor>=0)
    memoria[p.da]=valor
    traza.push({id:p.id,valor})
  }
  espejo(id,'/plan72 '+JSON.stringify({datos,meta:'fin',pasos:lista}),{tipo:'plan',valor:memoria.fin,traza})
}
const lecciones=[]
for(const [nombre,dominio,ley,f] of reglas) {
  const vistos=new Set(), filas=[]
  for(let i=0;i<17;i++){
    const xs=[i===15?entero(29,35):i===16?entero(36,45):entero(8,28),entero(2,18),entero(1,7),entero(1,6)].slice(0,f.length)
    if(vistos.has(xs.join())){i--;continue}
    vistos.add(xs.join())
    filas.push([...xs,f(...xs)])
  }
  fichas.push({nombre,dominio,ley,filas})
  lecciones.push(cmd('ejemplos',nombre,filas.slice(0,10)),cmd('control',nombre,filas.slice(10,14)))
}
agregar('lecciones','aprendido',lecciones)
for(const [i,{nombre,filas}] of fichas.entries()) {
  for(const j of [14,15]) {
    const fila=filas[j]
    espejo(nombre+'-'+(j===14?'interior':'exterior'),cmd('deduce',nombre,fila.slice(0,-1)),{tipo:'directa',valor:fila.at(-1)})
  }
  const v=filas[16].slice(0,-1), k=['x','y','z','w'].slice(0,v.length)
  const datos=Object.fromEntries(k.map((key,i)=>[key,v[i]])), lista=[]
  if(i%2===1) {
    datos.a=datos.x+1;datos.b=3;datos.c=4;delete datos.x
    lista.push(pasos('%poblacion',['a','b','c'],'x'))
  }
  lista.push(pasos('@'+nombre,k,'r'))
  datos.t=entero(2,6)
  switch(i%4){
    case 0: lista.push(pasos('%energia',['r','t'],'fin'));break
    case 1: datos.u=7;lista.push(pasos('%posicion',['u','r','t'],'fin'));break
    case 2: lista.push(pasos('%rectangulo',['r','t'],'fin'));break
    case 3: datos.u=1;lista.push(pasos('%poblacion',['r','t','u'],'fin'))
  }
  plan('plan-'+nombre,datos,lista)
}
plan('plan-enlace',{x:53,y:11,z:8,t:3},[
 pasos('@bruma',['x','y'],'r'),pasos('%energia',['r','t'],'s'),
 pasos('@surco',['s','z','t'],'u'),pasos('%rectangulo',['u','t'],'fin')])
const serie=(inicio,n,k)=>Array.from({length:n},(_,i)=>[inicio+i,inicio+i+k])
const rev=(op,filas)=>cmd(op,'musgo',filas)
agregar('sembrar','revision',[rev('ejemplos',serie(2,10,8)),rev('control',serie(12,4,8))])
agregar('antes','revision',rev('deduce',[26]),{tipo:'antes',valor:34})
agregar('refutar','revision',rev('control',serie(16,4,9)))
agregar('suspendida','revision',rev('deduce',[27]),{tipo:'suspension'})
agregar('corregir','revision',[rev('rectifica',serie(2,10,9)),rev('control',serie(20,4,9))])
agregar('despues','revision',rev('deduce',[28]),{tipo:'despues',valor:37})
guardar('entradas.json',entradas)
guardar('oraculos.json',{fichas,revision:{inicial:'x+8',nueva:'x+9'},criterios:oraculos})
