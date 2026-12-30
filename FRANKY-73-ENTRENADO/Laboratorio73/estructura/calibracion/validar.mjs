// Reproduce los turnos de la quinta ronda publicada sin emplear sus
// etiquetas o respuestas para estimar los parámetros ni elegir lambda.
import {mkdirSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {calibrarDialogo73} from '../../../codigo37/app/ajustarConfianzaDialogo73.mjs'
import {probabilidad73} from '../../../codigo37/app/rasgosConfianzaDialogo73.mjs'
import {paneles} from './paneles.mjs'
import {entrenamiento,comprobarUnicos,capturar,informe,registrar} from './entrenar.mjs'
import {observador} from './observar.mjs'
const modelo=JSON.parse(readFileSync(new URL('../../../codigo37/app/datos/confianzaDialogo73.json',import.meta.url),'utf8'))

function cotejar(){
 const leer=f=>JSON.parse(readFileSync(new URL('../../../Pruebas73/examen5/'+f+'.json',import.meta.url)))
 const jueces=new Map()
 for(const {id,clase,respuestas,acierto} of leer('libre/salidas-B'))
  jueces.set('5/libre/'+id+'/'+'12?'.indexOf(clase),[respuestas.at(-1),acierto])
 for(const {id,respuestas,ok} of leer('cadenas/B'))
  jueces.set('5/cadenas/'+id.slice(0,-2)+'/'+id.at(-1),[respuestas.at(-1),ok])
 const notas=leer('duda/notasB')
 for(const [i,r] of leer('duda/salidasB').entries()){
  const n=notas[Math.floor(i/3)],k=i%3,base='5/duda/'+n.id+'/'
  if(k<2)jueces.set(base+k,[r.at(-1),k?n.segunda:n.primera])
  else{
   jueces.set(base+'control',[r.at(-3),n.abstencion])
   jueces.set(base+'seguimiento',[r.at(-1),n.recuperacion])
  }
 }
 return jueces
}

const [,,base,destino]=process.argv
assert(base&&destino,'Uso: node validar.mjs BASE DESTINO')
const validacion=paneles(true),jueces=cotejar()
comprobarUnicos([...entrenamiento(),...validacion])
const observar=await observador(base),probabilidades=new Map()
const filas=await capturar(async c=>{
 const f=await observar(c)
 if(!f.motivo){
  const r=calibrarDialogo73(f.pregunta,f.filas,f.r)
  for(const k of Object.keys(f.r))if(k!=='confianza')assert.equal(r[k],f.r[k])
  assert.equal(r.confianzaOriginal,f.r.confianza)
  probabilidades.set(f.id,r.confianza)
 }
 return f
},validacion)
for(const f of filas){
 const [salida,nota]=jueces.get(f.id)
 f.coincideTexto=f.texto!=null&&f.texto.trim()===salida.trim()
 if(f.motivo)continue
 f.p=probabilidades.get(f.id)
 assert.equal(f.p,probabilidad73(f.x,modelo))
 if(f.coincideTexto){
  assert.equal(typeof nota,'boolean')
  f.juez=nota
 }
}
const cotejo=filas.map(c=>({...c,ok:c.juez??null,motivo:c.motivo??(c.coincideTexto?null:'texto distinto')}))
const resumen={modelo:modelo.modelo,huella:modelo.huella,valor:informe(filas),jueces:informe(cotejo),
 discrepancias:filas.filter(c=>c.juez!==undefined&&c.ok!==c.juez).map(c=>c.id)}
mkdirSync(destino,{recursive:true})
registrar(join(destino,'validacion.jsonl'),filas)
registrar(join(destino,'validacion.json'),resumen)
console.log(JSON.stringify(resumen.valor.total,null,2))
