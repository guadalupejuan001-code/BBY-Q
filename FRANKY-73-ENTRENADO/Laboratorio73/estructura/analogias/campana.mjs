import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {analogiaRed73} from '../../../codigo37/app/analogiaRed73.mjs'
import {bloque,tamano} from './generar.mjs'
import {diferencia,oraculo} from './oraculo.mjs'

const serial=x=>JSON.stringify(x)+'\n'
const huella=x=>createHash('sha256').update(x).digest('hex')
const fuentes=['campana.mjs','generar.mjs','oraculo.mjs',...['analogiaRed73','inducirRed73','aprender24','habla45'].map(x=>'../../../codigo37/app/'+x+'.mjs')]
const version=huella(Buffer.concat(fuentes.map(x=>readFileSync(new URL(x,import.meta.url)))))
const [dir,s='7310121',h='48',id]=process.argv.slice(2)
const semilla=Number(s),cantidad=Number(h)
if(!dir||!Number.isInteger(semilla)||semilla<1||semilla>=2**31||!Number.isInteger(cantidad)||cantidad<1||cantidad>64)
 throw Error('Indica carpeta de resultados, semilla y número de bloques de 1 a 64.')
const ruta=b=>join(dir,'bloque-'+String(b).padStart(2,'0')+'.json')
const guardar=(ruta,d)=>{
 writeFileSync(ruta+'.tmp',JSON.stringify(d,null,2)+'\n')
 renameSync(ruta+'.tmp',ruta)
}
function evaluar(caso){
 const esperado=oraculo(caso)
 let obtenido,fallo
 try{
  obtenido=analogiaRed73(caso)
  fallo=diferencia(caso,esperado,obtenido)
 }catch(e){obtenido={error:String(e)};fallo='excepcion'}
 return {esperado,obtenido,fallo}
}
function reproducir(i){
 if(!Number.isInteger(i)||i<0||i>=cantidad*tamano)throw Error('Índice incorrecto.')
 for(const x of bloque(semilla,Math.floor(i/tamano)))if(x.i===i)return {...x,...evaluar(x.caso)}
}
const sumar=(obj,k,n=1)=>{obj[k]=(obj[k]??0)+n}
function ejecutar(b){
 const p=ruta(b)
 if(existsSync(p)){
  const {sello,...d}=JSON.parse(readFileSync(p))
  if(d.b!==b||d.semilla!==semilla||d.version!==version||d.cuenta.pares!==tamano||huella(serial(d))!==sello)
   throw Error('Bloque inválido o versión distinta. Usa otra carpeta para una campaña nueva.')
  return {...d,sello}
 }
 const entradas=createHash('sha256'),salidas=createHash('sha256')
 const cuenta={},familias={},cambios={},nodos={},roles={},cardinalidad={},estados={},fallos=[]
 const d={version,semilla,b,cuenta,familias,cambios,nodos,roles,cardinalidad,estados,fallos}
 for(const {caso,i,familia,cambio,descartados} of bloque(semilla,b)){
  entradas.update(serial(caso))
  const {esperado:o,obtenido:r,fallo}=evaluar(caso)
  salidas.update(serial([i,o,r]))
  sumar(cuenta,'pares');sumar(cuenta,'repetidosDescartados',descartados)
  sumar(cuenta,'permutaciones',o.ensayos);sumar(cuenta,'biyecciones',o.biyecciones)
  sumar(cuenta,'conBucle',+caso.origen.some(([x,,y])=>x===y))
  sumar(cuenta,'rolesMultiples',+(o.roles>1))
  sumar(cuenta,'rolesHomonimos',+[caso.origen,caso.destino].some(g=>g.some(([,p])=>g.some(([x,,y])=>x===p||y===p))))
  sumar(cuenta,'simetriasFueraDelFoco',+(o.biyecciones>1&&o.candidatos.length===1))
  sumar(cuenta,'incompatiblesMismaDimension',+(o.ensayos>0&&o.estado==='incompatible'))
  sumar(cuenta,'candidatos',o.candidatos.length);sumar(cuenta,'fallos',+!!fallo)
  sumar(familias,familia);sumar(cambios,cambio);sumar(nodos,o.entidades);sumar(roles,o.roles)
  sumar(cardinalidad,o.candidatos.length);sumar(estados,o.estado)
  if(fallo)fallos.push({i,fallo,esperado:o.estado,obtenido:r?.estado})
 }
 d.entradas=entradas.digest('hex')
 d.salidas=salidas.digest('hex')
 d.sello=huella(serial(d))
 guardar(p,d)
 return d
}
if(id!==undefined&&id!=='fallos')console.log(JSON.stringify(reproducir(Number(id)),null,2))
else{
 mkdirSync(dir,{recursive:true})
 const resumen={version,semilla,tamano,bloques:cantidad,fallos:[],sellos:[]}
 for(let b=0;b<cantidad;b++){
  const d=ejecutar(b)
  if(id==='fallos'){
   for(const {i} of d.fallos)console.log(serial(reproducir(i)).trim())
   continue
  }
  for(const k of ['cuenta','familias','cambios','nodos','roles','cardinalidad','estados'])
   for(const [a,n] of Object.entries(d[k]))sumar(resumen[k]??={},a,n)
  resumen.fallos.push(...d.fallos)
  resumen.sellos.push(d.sello)
  console.log('Bloque',b,'pares',resumen.cuenta.pares,'fallos',resumen.cuenta.fallos)
 }
 if(!id){
  resumen.sello=huella(serial(resumen))
  guardar(join(dir,'resumen.json'),resumen)
  if(resumen.fallos.length)process.exitCode=1
 }
}
