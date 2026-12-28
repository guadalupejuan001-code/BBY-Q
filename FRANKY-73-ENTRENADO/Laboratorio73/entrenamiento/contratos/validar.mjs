import {porRegistro,inventario} from '../selector/banco.mjs'
import {auditarContrato73,verificar73} from '../../../codigo37/app/contratos73.mjs'
import {run} from '../../../codigo37/app/genesis13.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const banco=JSON.parse(readFileSync(new URL('../../../codigo37/app/datos/contratos73.json',import.meta.url)))
const total={n:0,consulta:0,alertasEntrada:0,alertasSalida:0,coincidencias:0,eliminaciones:0,detectadas:0,
 perturbaciones:0,cambiosDetectados:0,cambiosDeTipo:0,tiposDetectados:0}
const filas=[]
for(const [id,{reserva}] of porRegistro){
 const m=banco[id],x=reserva[0],y=run(id,structuredClone(x)).value
 const publica=inventario.find(t=>t.registro===id).id
 const comprobado=verificar73(publica,{entrada:x})
 const q=auditarContrato73(m,x,y)
 total.n++
 if(!comprobado.sinResultado)total.consulta++
 if(q.entrada.length)total.alertasEntrada++
 if(q.salida.length)total.alertasSalida++
 if(q.coincidencias.length)total.coincidencias++
 const fila={registro:id,publica,estado:q.estado,entrada:q.entrada,salida:q.salida,coincidencias:q.coincidencias.length,
  eliminadas:0,detectadas:0,alteradas:0,cambios:0}
 function comprobarFalta(v){
  fila.eliminadas++;total.eliminaciones++
  const aviso=!q.entrada.length&&auditarContrato73(m,v,y).entrada.length>0
  if(aviso){fila.detectadas++;total.detectadas++}
  let valida=false
  try{valida=run(id,structuredClone(v)).status==='answer'}catch{}
  const clave=valida?'aceptada':'rechazada'
  const g=total[clave]??={n:0,alertas:0}
  g.n++
  if(aviso)g.alertas++
 }
 if(Array.isArray(x)&&x.length)comprobarFalta(x.slice(0,-1))
 else if(x&&typeof x==='object')for(const k of Object.keys(x)){const v=structuredClone(x);delete v[k];comprobarFalta(v)}
 if(!q.entrada.length&&!q.salida.length){
  const otra=y===null?[]:null
  total.cambiosDeTipo++
  if(auditarContrato73(m,x,otra).salida.length)total.tiposDetectados++
 }
 function alterar(v){
  total.perturbaciones++;fila.alteradas++
  if(!q.entrada.length&&!q.salida.length&&auditarContrato73(m,x,v).salida.length){total.cambiosDetectados++;fila.cambios++}
 }
 if(Number.isSafeInteger(y))alterar(y+1)
 else if(y&&typeof y==='object')for(const k of Object.keys(y))if(Number.isSafeInteger(y[k])){
  const v=structuredClone(y);v[k]++;alterar(v)
 }
 filas.push(fila)
}
writeFileSync(process.argv[2],filas.map(v=>JSON.stringify(v)).join('\n')+'\n')
console.log(JSON.stringify(total,null,1))
