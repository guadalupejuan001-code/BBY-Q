import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {casos} from './validacion.mjs'
import {preparar} from './corpus.mjs'
import {cotidiano73,proponerCotidiano73,resolverCotidiano73} from '../../../codigo37/app/lectorCotidiano73.mjs'
import {crearGenesis72} from '../../../codigo37/app/genesis72.mjs'
import {normal59} from '../../../codigo37/app/indice59.mjs'
const modelo=JSON.parse(readFileSync(new URL('../../../codigo37/app/datos/cotidiano73.json',import.meta.url)))
const neutro={...modelo,pesos:Object.fromEntries(Object.keys(modelo.pesos).map(k=>[k,0])),umbral:0}
const huella=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
function anotar(r,x,bruto=r?.texto??null){
 const valor=r?.valor??null,pruebas=r?.evidencia?.length??0
 const bien=x.valor===null?valor===null:normal59(x.valor)===normal59(valor)&&pruebas>0
 return {bien,valor,texto:bruto,pruebas,metodo:r?.evidencia?.[0]?.metodo,decisivo:r?.decisivo===true}
}
async function motor(x,sin){
 const previo=process.env.FRANKY_SIN_COTIDIANO
 process.env.FRANKY_SIN_COTIDIANO=sin?'1':'0'
 try{
  const m=crearGenesis72({},()=>{throw Error('Escritura inesperada en el perfil')})
  let texto
  for(const t of [...x.turnos,x.previa,x.pregunta].filter(Boolean))texto=await m.turno(t)
  return anotar(m.detalle(),x,texto)
 }finally{
  if(previo===undefined)delete process.env.FRANKY_SIN_COTIDIANO
  else process.env.FRANKY_SIN_COTIDIANO=previo
 }
}
const registros=[]
for(const x of casos){
 const args=[x.pregunta,preparar(x),x.previa],p=proponerCotidiano73(...args)
 registros.push({...x,neutro:anotar(resolverCotidiano73(p,neutro),x),lector:anotar(cotidiano73(...args),x),
  sin:await motor(x,true),con:await motor(x,false)})
}
const resumen={}
for(const k of ['neutro','lector','sin','con']){
 const datos=registros.filter(x=>x.valor!==null),controles=registros.filter(x=>x.valor===null)
 const trios=new Set(registros.map(x=>x.id))
 resumen[k]={preguntas:datos.length,bien:datos.filter(x=>x[k].bien).length,omision:datos.filter(x=>x[k].valor===null).length,
  mal:datos.filter(x=>!x[k].bien&&x[k].valor!==null).length,controles:controles.length,rechazo:controles.filter(x=>x[k].bien).length,
  solicita:controles.filter(x=>x[k].bien&&x[k].texto?.includes('?')).length,
  trios:[...trios].filter(id=>registros.filter(x=>x.id===id).every(x=>x[k].bien)).length}
}
const guardar=(n,o)=>writeFileSync(new URL('../../../Pruebas73/profundizacion/cotidiano/'+n+'.json',import.meta.url),JSON.stringify(o,null,2)+'\n')
guardar('validacion',{casos:huella(casos),modelo:huella(modelo),resumen,registros})
console.log(resumen)
