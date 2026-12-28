import {reserva,claves} from './generador.mjs'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {isAbsolute} from 'node:path'
import assert from 'node:assert/strict'
const [v,ruta]=process.argv.slice(2)
assert(v==='B'||(v==='A'&&isAbsolute(ruta)))
const {inducir73,inferir73,sondear73}=await import(v==='B'?new URL('../../../codigo37/app/programas73.mjs',import.meta.url):pathToFileURL(ruta))
const resultado=[],fallos=[]
for(const {id,familia,control,inicial,banco,prueba} of reserva()){
  const entrenar=datos=>inducir73(datos.map(({x,y})=>[...x,y]))
  let base=entrenar(inicial)
  const caso={id,familia,control,n:inicial.length,aridad:inicial[0].x.length}
  for(const modo of claves){
    const libres=[...banco],datos=[...inicial],consultas=[]
    let m=base
    if(modo==='azar'){
      datos.push(...banco.slice(0,4))
      consultas.push(...banco.slice(0,4).map(({x,y})=>({x,y,origen:'azar'})))
      m=entrenar(datos)
    }
    if(modo==='sondeo')for(let i=0;i<4;i++){
      const s=sondear73(m,libres.map(({x})=>[...x]))
      const j=s==null?0:libres.findIndex(({x})=>JSON.stringify(x)===JSON.stringify(s.x))
      assert(j>=0)
      const [dato]=libres.splice(j,1)
      consultas.push({...dato,origen:s==null?'respaldo':'sondeo'})
      datos.push(dato)
      m=entrenar(datos)
    }
    const predicciones=prueba.map(({x,y},j)=>{
      const {valor,confianza,estado}=inferir73(m,[...x])
      assert(valor===null||Number.isFinite(valor))
      assert(Number.isFinite(confianza)&&confianza>=0&&confianza<=1)
      const clase=valor===null?'abstencion':valor===y?'acierto':confianza>=0.90?'errorAlto':'error'
      const fila={tramo:j<12?'interior':'exterior',x,y,valor,confianza,estado,clase}
      if(clase!=='acierto')fallos.push({id,modo,control,...fila})
      return fila
    })
    caso[modo]={consultas,predicciones}
  }
  resultado.push(caso)
  console.log(v,id)
}
for(const [nombre,datos] of [[v,resultado],['fallos-'+v,fallos]])writeFileSync(new URL(nombre+'.json',import.meta.url),'[\n'+datos.map(f=>JSON.stringify(f)).join(',\n')+'\n]\n')
