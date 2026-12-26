import {practicar63,medir63} from '../codigo37/app/practica63.mjs'
import {sesion62} from '../codigo37/app/dialogo62.mjs'
import {codificar63} from '../codigo37/app/modelo63.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const version62=process.argv.find(x=>x.startsWith('--base='))
const guardar=(n,x)=>writeFileSync('Pruebas63/'+n+'.json',JSON.stringify(x,null,1)+'\n')
const m=practicar63(sesion62,63001,null,true),r=m.resumen
assert.ok(r.aceptar)
const [an,b]=r.desarrollo
const paso=practicar63(sesion62,731,m.modelo,false,'practica',m.modelo,null)
assert.ok(paso.resumen.aceptar)
const resultado=paso.resumen.desarrollo[1]
const peso={version:1,pesos:codificar63(m.modelo),segunda:codificar63(paso.modelo),resumen:{seed:731,ajustes:paso.resumen.ajustes,bien:resultado.bien,total:resultado.n}}
const path='codigo37/app/pesos63.json'
if(process.argv.includes('--guardar')){
 writeFileSync(path,JSON.stringify(peso)+'\n')
 guardar('entrenar',{resumen:r,desarrollo:m.antes.casos.map((c,i)=>({...c,despues:m.despues.casos[i].respuesta,correctoDespues:m.despues.casos[i].cumple,usoModelo:m.despues.casos[i].aprendida})),control:m.referencia.casos.map((c,i)=>({...c,despues:m.examen.casos[i].respuesta,correctoDespues:m.examen.casos[i].cumple}))})
}else assert.deepEqual(JSON.parse(readFileSync(path)),peso)
if(version62){
 const {sesion62:vieja}=await import(pathToFileURL(resolve(version62.slice(7))))
 const d=medir63(vieja,m.antes.casos,null),v=medir63(vieja,m.referencia.casos,null)
 guardar('base63',{desarrollo:d,control:v})
 console.log('62',d.resumen.bien,v.resumen.bien)
}
const local=practicar63(sesion62,731,paso.modelo,false,'local',m.modelo,paso.modelo)
if(process.argv.includes('--guardar'))guardar('segunda-capa',paso.resumen)
if(process.argv.includes('--guardar'))guardar('practica-local',local.resumen)
for(const x of [r,paso.resumen,local.resumen])console.log(x.tipo,x.aceptar,x.factor,x.ajustes,[...x.desarrollo,...x.control].map(t=>[t.bien,t.n,t.fp]))

