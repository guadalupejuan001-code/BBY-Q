// Compara dos ejecuciones de la auditoría y una transición desde el perfil 71.
// Se usa una cuarta prueba de chat para exigir que la interfaz nueva recupere
// las leyes antiguas y las combine realmente con una operación histórica.
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {isDeepStrictEqual as igual} from 'node:util'
import {info} from '../codigo37/app/genesis13.mjs'

if(process.argv.length!==6)throw Error('Uso: node habilidadesComparar.mjs raíz71 resultados71 resultados71a72 resultados72')
const [origen,r71,puente,r72]=process.argv.slice(2).map(v=>resolve(v))
const destino=fileURLToPath(new URL('../',import.meta.url))
const huella=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
function comparar(archivos,carpetas){
  return archivos.map(archivo=>{
    const hashes=carpetas.map(c=>huella(join(c,archivo)))
    return {archivo,sha256:hashes[0],identico:new Set(hashes).size===1,
      ...(new Set(hashes).size===1?{}:{hashes})}
  })
}
const parteComun=comparar([
  ...['genesis13','nucleo13','primeros13','especialidades13','inversas13','lenguaje13','procesos13',
    'proposito49','combinacion13','rutas60','taller13','reto13','deduccion14'].map(n=>'app/'+n+'.mjs'),
  'app/datos/genesis13.json','pruebas/referencia.json','pruebas/contraste14.json.gz'
],[origen,destino].map(c=>join(c,'codigo37')))
const resultados=comparar(['habilidades.csv','habilidades.jsonl','habilidades-resumen.json',
  'habilidades-nucleos.json','habilidades-perfil.json','habilidades-especialidades.json','habilidades-incidencias.json'],
  [r71,puente,r72])

function chat(home,raiz,ordenes){
  const input=ordenes.map(t=>'/banco\n'+t).join('\n')+'\n/banco\n/salir\n'
  const proc=spawnSync(process.execPath,[join(raiz,'codigo37','app','reverse.mjs'),'--chat'],{
    input,encoding:'utf8',cwd:home,timeout:90000,maxBuffer:2*1024*1024,
    env:{HOME:home,PATH:process.env.PATH,LANG:'C.UTF-8',TMPDIR:home}
  })
  if(proc.status!==0)throw Error(proc.stderr||proc.error?.message||'No se logró abrir el chat.')
  const turnos=proc.stdout.split(info()+'\n').slice(1,-1).map(t=>t.trimEnd())
  if(turnos.length!==ordenes.length)throw Error('Cantidad de turnos no concordante.')
  return turnos
}
const casos=JSON.parse(readFileSync(join(r71,'habilidades-perfil.json'))).modelos
const hogares=[0,1].map(()=>mkdtempSync(join(r72,'migracion-')))
const consulta=t=>{
  const p={datos:{x:t.x,d:t.d},meta:'r',pasos:[{id:'~'+t.nombre,usa:['x'],da:'n'},{id:'IR-146',usa:['n','d'],da:'r'}]}
  return ['/predice72 '+t.nombre+' '+t.x,'/plan72 '+JSON.stringify(p)]
}
const perfil=()=>JSON.parse(readFileSync(join(hogares[0],'REVERSE','memoria','aprendizaje.json'))).leyes14
let migracion
try{
  const entrenamiento=chat(hogares[0],origen,casos.map(t=>t.orden))
  const antes=perfil()
  const ejemplos=casos.flatMap(t=>t.prueba.map(({x,y},i)=>({nombre:t.nombre,x,y,d:[7,11,5][i]})))
  const ordenes=ejemplos.flatMap(consulta)
  const prueba=chat(hogares[0],destino,ordenes),control=chat(hogares[1],destino,ordenes)
  const json=s=>{try{return JSON.parse(s)}catch{return {error:s}}}
  const registros=ejemplos.map((t,i)=>{
    const r=json(prueba[2*i+1]),c=json(control[2*i+1])
    const esperado=[Math.floor(t.y/t.d),t.y%t.d]
    const aciertoPrediccion=prueba[2*i].startsWith('hipotesis · '+t.nombre+'('+t.x+') = '+t.y+' ')&&
      control[2*i].startsWith('desconocido ')
    const aciertoPlan=r.estado==='resuelto'&&r.confianza>0&&r.confianza<1&&igual(r.valor,esperado)&&
      r.prueba?.length===2&&r.prueba[0].id==='~'+t.nombre&&r.prueba[0].valor===t.y&&
      r.prueba[1].evidencia==='ir:IR-146'&&c.estado==='pendiente'&&c.valor===null&&c.confianza===0
    return {...t,esperado,aciertoPrediccion,aciertoPlan,prediccion:prueba[2*i],sinPerfil:control[2*i],plan:r,planLimpio:c}
  })
  migracion={entrenamiento,registros,leyesConservadas:igual(antes,perfil()),consultas:registros.length,
    predicciones:registros.filter(r=>r.aciertoPrediccion).length,planes:registros.filter(r=>r.aciertoPlan).length}
}finally{for(const h of hogares)rmSync(h,{recursive:true,force:true})}
const resumen={
  parteComunIdentica:parteComun.every(t=>t.identico),resultadosIdenticos:resultados.every(t=>t.identico),
  leyesConservadas:migracion.leyesConservadas,consultas:migracion.consultas,predicciones:migracion.predicciones,planes:migracion.planes}
writeFileSync(join(r72,'habilidades-comparacion.json'),JSON.stringify({resumen,parteComun,resultados,migracion},null,2)+'\n',{flag:'wx'})
console.log(resumen)
if(!resumen.parteComunIdentica||!resumen.resultadosIdenticos||!resumen.leyesConservadas||
   resumen.planes!==resumen.consultas||resumen.predicciones!==resumen.consultas)process.exitCode=1
