// Los programas verdaderos nunca se pasan al estimador. Se reparten los
// votos de una tabla entre las familias que explican sus observaciones.
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {generador73} from './ejercicios.mjs'
import {ejecutar73} from '../../../codigo37/app/programas73.mjs'
import {familias73,iniciarPesos73,aprenderPesos73} from '../../../codigo37/app/gramaticaSintesis73.mjs'
const semilla=44913563
const crear=generador73(semilla)
const pesos=iniciarPesos73(),dominios={},grupos=[],unicas=new Set()
const huella=createHash('sha256')
for(const [n,total] of [[1,2000],[2,8000],[3,10000]]){
 const claves=new Set(),familias=familias73(n)
 let usadas=0,multiples=0
 for(let i=0;i<total;i++){
  const {filas,clave,dominio}=crear(n,true)
  const id=JSON.stringify(filas)
  if(unicas.has(id))throw Error('Tabla repetida')
  unicas.add(id);huella.update(id)
  claves.add(clave)
  dominios[dominio]=(dominios[dominio]??0)+1
  if(new Set(filas.map(f=>f[n])).size===1)continue
  const compatibles=familias.filter(g=>g.programas.some(p=>filas.every(f=>ejecutar73(p,f)===f[n])))
  if(!compatibles.length)throw Error('Ley de entrenamiento fuera de la gramática')
  aprenderPesos73(pesos,compatibles)
  usadas++
  if(compatibles.length>1)multiples++
 }
 grupos.push({n,total,ternas:claves.size,usadas,multiples})
 console.error('Procesadas '+total+' tablas de '+n+' entradas.')
}
const archivo=JSON.stringify(pesos,(_,v)=>typeof v==='number'?Number(v.toFixed(6)):v,1)+'\n'
const destino=process.argv[2]??new URL('../../../codigo37/app/datos/sintesis73.json',import.meta.url)
writeFileSync(destino,archivo)
console.log(JSON.stringify({semilla,tablas:unicas.size,filas:unicas.size*16,dominios,grupos,
 datosSHA256:huella.digest('hex'),pesosSHA256:createHash('sha256').update(archivo).digest('hex')},null,1))
