// Reproduce los cinco exámenes retirados con la instantánea original, o como
// regresión con el motor actual. Nunca sobrescribe el material sellado.
import {cpSync,mkdirSync,readFileSync,writeFileSync,mkdtempSync,existsSync,unlinkSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {gunzipSync} from 'node:zlib'
const src=fileURLToPath(new URL('../',import.meta.url))
const dir=mkdtempSync(join(tmpdir(),'franky-corte-'))
const vieja=process.argv.includes('--original')
const segundo=process.argv.includes('--segundo')
const tercero=process.argv.includes('--tercero')
const cuarto=process.argv.includes('--cuarto')
const quinto=process.argv.includes('--quinto')
const origen=quinto?'Pruebas72/corte5':cuarto?'Pruebas72/corte4':tercero?'Pruebas72/corte3':segundo?'Pruebas72/corte2':'Pruebas72/corte1'
const clonar=(a,b=a)=>cpSync(join(src,a),join(dir,b),{recursive:true})
clonar('codigo37');clonar('Laboratorio60');clonar(origen,'Pruebas72/inedita')
if(vieja){
 const datos=JSON.parse(gunzipSync(readFileSync(join(src,origen,'cambios.json.gz'))))
 for(const [path,body] of Object.entries(datos)){
  if(!/^codigo37\/app\/[a-z0-9_-]+\.mjs$/i.test(path))throw Error('Ruta inválida.')
  const dest=join(dir,path)
  if(body===null){if(existsSync(dest))unlinkSync(dest)}
  else writeFileSync(dest,body)
 }
}
const ejecutar=(cwd,programa,args)=>execFileSync(programa,args,{cwd,stdio:['ignore','pipe','inherit'],timeout:300000,maxBuffer:8000000})
ejecutar(dir,'sha256sum',['-c','--quiet',vieja?'Pruebas72/inedita/sello72.sha256':join(src,'Pruebas72/sello72.sha256')])
if(process.argv.includes('--restaurar')){
 console.log(dir)
 process.exit(0)
}
const resultados={}
if(quinto){
 for(const k of ['chat','contexto','transferencia']){
  const d=join(dir,'Pruebas72/inedita',k)
  const json=p=>JSON.parse(readFileSync(join(d,p)))
  const revisar=()=>{for(const h of ['SELLO.sha256','RESULTADOS.sha256'])ejecutar(d,'sha256sum',['--quiet','-c',h])}
  revisar()
  const numerica=k==='transferencia'
  const ejecucion=numerica?['evaluar.mjs','B']:k==='chat'?['ejecutar.mjs','B']:['ejecutar.mjs']
  ejecutar(d,process.execPath,ejecucion)
  ejecutar(d,process.execPath,['comparar.mjs'])
  if(numerica)resultados[k]=json('B/resumen.json')
  else if(k==='chat'){
   const casos=json('B-notas.json')
   resultados[k]={n:casos.length,aciertos:casos.filter(x=>x.bien).length,
    pares:casos.filter((c,i)=>i%2&&casos[i-1].bien&&c.bien).length,casos}
  }else resultados[k]={resumen:readFileSync(join(d,'resumen.tsv'),'utf8'),casos:json('salidas-B.json')}
  if(vieja)revisar()
 }
}else if(cuarto){
 for(const k of ['chat','contexto','transferencia']){
  const d=join(dir,'Pruebas72/inedita',k)
  const json=p=>JSON.parse(readFileSync(join(d,p)))
  ejecutar(d,'sha256sum',['--quiet','-c','SELLO.sha256'])
  ejecutar(d,'sha256sum',['--quiet','-c','RESULTADOS.sha256'])
  const guiones=k==='chat'?[['medir.mjs','B'],['medir.mjs','comparar']]:
   k==='contexto'?[['ejecutar.mjs'],['evaluar.mjs']]:[['ejecutar.mjs','B'],['puntuar.mjs']]
  for(const a of guiones)ejecutar(d,process.execPath,a)
  resultados[k]=k==='chat'?json('B-resumen.json'):k==='contexto'?json('B-evaluacion.json').resumen:json('resumen-B.json')
  if(vieja)ejecutar(d,'sha256sum',['--quiet','-c','RESULTADOS.sha256'])
 }
}else if(tercero){
 for(const k of ['chat','transferencia','logica']){
  const d=join(dir,'Pruebas72/inedita',k)
  const json=p=>JSON.parse(readFileSync(join(d,p)))
  ejecutar(d,'sha256sum',['-c','--quiet','SELLO.sha256'])
  ejecutar(d,process.execPath,k==='chat'?['evaluar.mjs','nueva']:['evaluar.mjs'])
  if(k==='chat'){
   const {inicio,ms,...resumen}=json('nueva/72-medicion.json')
   resultados.chat=resumen
   if(vieja)for(const tipo of ['salidas','fallos','evaluacion']){
    const archivo='72-'+tipo+'.json'
    if(!readFileSync(join(d,'resultados',archivo)).equals(readFileSync(join(d,'nueva',archivo))))throw Error('Diferencia en '+archivo)
   }
  }else{
   if(vieja)ejecutar(d,'sha256sum',['-c','--quiet','RESULTADOS.sha256'])
   if(k==='logica')resultados.logica=json('metricas.json').global
   else{
    const r=json('resultados.json')
    resultados.transferencia={...r,paneles:Object.fromEntries(Object.entries(r.paneles).filter(([x])=>!x.startsWith('familia=')))}
   }
  }
 }
}else if(segundo){
 for(const [k,script,control] of [
  ['dialogo','ejecutar.mjs','repeticion72.sha256'],
  ['series','evaluar.mjs','RESULTADOS.sha256'],
  ['grafos','evaluar.mjs','SALIDA.sha256']
 ]){
  const d=join(dir,'Pruebas72/inedita',k)
  ejecutar(d,'sha256sum',['-c','--quiet','SELLO.sha256'])
  const out=ejecutar(d,process.execPath,[script])
  if(k==='grafos'){
   writeFileSync(join(d,'respuestas.jsonl'),out)
   const md=ejecutar(d,process.execPath,['medir.mjs'])
   writeFileSync(join(d,'resultados.md'),md)
   resultados.grafos=md.toString().split('\n').filter(x=>x.startsWith('| total ')||x.startsWith('| balanceado '))
  }else if(k==='series'){
   const x=JSON.parse(readFileSync(join(d,'resultados.json')))
   resultados.series={errores:x.errores,validas:x.validas,informativas:x.informativas,
     bloques:Object.fromEntries(Object.entries(x.grupos).filter(([k])=>k.split('/').length<=2))}
  }else resultados.dialogo=JSON.parse(readFileSync(join(d,'resumen72.json')))
  if(vieja)ejecutar(d,'sha256sum',['-c','--quiet',control])
 }
}else for(const [k,script] of [['estructuras','evaluar.mjs'],['transferencia','medir.mjs'],['lenguaje','correr.mjs']]){
 const d=join(dir,'Pruebas72/inedita',k)
 ejecutar(d,'sha256sum',['-c','--quiet','SELLO.sha256'])
 ejecutar(d,process.execPath,[script])
 const leer=p=>JSON.parse(readFileSync(join(d,p)))
 if(k==='lenguaje')resultados[k]=leer('resultado72.json').resumen
 else if(k==='estructuras')resultados[k]=leer('metricas.json').tramos
 else resultados[k]=leer('metricas.json')
 if(vieja)for(const nombre of ['metricas.json','resultado72.json','salidas72.json','registro.ndjson']){
  const f=join(d,nombre)
  if(!existsSync(f))continue
  const anterior=join(src,origen,k,nombre)
  const normalizar=file=>{
   if(k!=='estructuras'||nombre!=='metricas.json')return readFileSync(file)
   const o=JSON.parse(readFileSync(file));delete o.duracionMs
   return Buffer.from(JSON.stringify(o))
  }
  if(!normalizar(f).equals(normalizar(anterior)))throw Error('Diferencia en '+k+'/'+nombre)
 }
}
console.error('Evidencias y copia aislada · '+dir)
console.log(JSON.stringify(resultados,null,2))
