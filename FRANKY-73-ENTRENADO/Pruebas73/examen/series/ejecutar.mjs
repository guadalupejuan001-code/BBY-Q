import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {isAbsolute} from 'node:path'
import {generar} from './generador.mjs'
const [edicion,ruta]=process.argv.slice(2)
assert(edicion==='B'&&!ruta || edicion==='A'&&ruta&&isAbsolute(ruta))
const banco=JSON.parse(readFileSync('reserva.json','utf8'))
assert.deepEqual(banco,generar())
const url=edicion==='A'?pathToFileURL(ruta):new URL('../../../codigo37/app/induccion72.mjs',import.meta.url)
const {inducir72,transferir72,predecir72}=await import(url)
const resultados=[], fallos=[]
for(const s of banco) {
  for(const modo of ['solo','real','control']){
    const pares=structuredClone(s.destino)
    const fuente=modo==='control'?banco.find(t=>t.id===s.control):s
    const modelo=modo==='solo'?inducir72(pares):transferir72(inducir72(structuredClone(fuente.origen)),pares)
    for(const tramo of ['cerca','lejos']) for(const [x,y] of s[tramo]){
      const {valor,confianza,estado}=predecir72(modelo,x)
      assert(valor===null||Number.isFinite(valor))
      assert(Number.isFinite(confianza)&&confianza>=0&&confianza<=1)
      const juicio=valor===null?'abstencion':valor===y?'acierto':'error'
      const fila={serie:s.id,familia:s.familia,modo,tramo,x,y,valor,confianza,estado,juicio}
      resultados.push(fila)
      if(juicio!=='acierto') fallos.push(fila)
    }
  }
}
assert.equal(resultados.length,1728)
for(const [archivo,datos] of [[edicion,resultados],['fallos-'+edicion,fallos]]){
  writeFileSync(archivo+'.jsonl',datos.map(x=>JSON.stringify(x)+'\n').join(''))
}
