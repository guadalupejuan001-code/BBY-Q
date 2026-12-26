// Validación de desarrollo de la política de muestreo. La elección ya está
// fijada cuando se construyen las series de comparación. No se actualiza con
// el resultado de los controles. Ambas ramas reciben las mismas coordenadas.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {crearGenesis72,validarPerfil72} from '../codigo37/app/genesis72.mjs'
import {inducir72,predecir72} from '../codigo37/app/induccion72.mjs'
import {elegirEntrada72,crearSelector72} from '../codigo37/app/estrategias72.mjs'
const archivo=fileURLToPath(import.meta.url)
function proceso(op,x){
 return JSON.parse(execFileSync(process.execPath,[archivo,op],{input:JSON.stringify(x),encoding:'utf8'}))
}
const emitir=x=>console.log(JSON.stringify(x))
if(process.argv[2]==='aprender'){
 const p={},m=crearGenesis72(p,()=>{})
 for(const k of [8,9])await m.turno('/aprende72 margen'+k+' '+JSON.stringify(Array.from({length:16},(_,x)=>[x,x<k?2*x:4-x])))
 emitir(p)
}else if(process.argv[2]==='elegir'){
 const p=JSON.parse(readFileSync(0,'utf8'))
 validarPerfil72(p)
 emitir(JSON.parse(await crearGenesis72(p,()=>{}).turno('/estrategia72')))
}else if(process.argv[2]==='contrastar'){
 const historial=JSON.parse(readFileSync(0,'utf8')), elegir=crearSelector72()
 const ensayos=[],resumen={}
 // Familias de saltos, saturación, periodicidad, valor absoluto y polinomios.
 // Cada dominio incluye dos entradas fuera del intervalo.
 for(let k=1;k<=12;k++){
  const baja=2*k-8
  const funciones={
   salto:x=>x<baja?4*x-2*k:k-x,
   saturacion:x=>Math.min(k+x,2*k+1),
   abs:x=>Math.abs(3*x-5*k),
   periodica:x=>x*x+((x%k)+k)%k,
   cubica:x=>k*x*x*x-4*x+7
  }
  if(k===1)for(const corte of [8,9,10,11]){
    for(const factor of [-5,7,13]){
     funciones['afin_'+corte+'_'+factor]=x=>factor*(x<corte?2*x:4-x)+17
    }
   }
  for(const [familia,f] of Object.entries(funciones)){
   const afines=familia.startsWith('afin_')
   const reserva=afines?[-2,2,5,9,12,14,16,17]:[-11,-7,-2,4,7,12,17,23]
   for(const rama of ['base','aprendida']){
    const xs=Array.from({length:afines?16:30},(_,j)=>afines?j:j-9).filter(x=>!reserva.includes(x))
    const filas=[],metodo=[]
    let m=inducir72([])
    for(let j=0;j<8;j++){
     const d={conceptos:[...historial,{nombre:'objetivo',datos:filas}]}
     const accion=rama==='base'?'separar':elegir(d,'objetivo').metodo
     metodo.push(accion)
     const x=elegirEntrada72(m,xs,accion)
     if(!xs.includes(x))throw Error('Entrada no disponible')
     xs.splice(xs.indexOf(x),1)
     filas.push([x,f(x)])
     m=inducir72(filas)
    }
    const salidas=reserva.map(x=>[x,predecir72(m,x).valor,f(x)])
    const r=resumen[afines?"afines":familia]??={}
    const t=r[rama]??={aciertos:0,errores:0,abstenciones:0}
    for(const [,obs,esp] of salidas)t[obs===esp?'aciertos':obs===null?'abstenciones':'errores']++
    ensayos.push({familia,k,rama,metodo,filas,salidas})
   }
  }
 }
 emitir({resumen,ensayos})
}else{
 const p=proceso('aprender',{}),seleccion=proceso('elegir',p)
 emitir({entrenamiento:p.genesis72.conceptos,seleccion,...proceso('contrastar',p.genesis72.conceptos)})
}
