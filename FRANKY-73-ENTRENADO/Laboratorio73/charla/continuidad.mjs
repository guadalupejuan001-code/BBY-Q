// Comprobaciones cruzadas después de los juicios. No altera las calificaciones.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {raiz} from '../restaurar.mjs'
import {normal23} from '../../codigo37/app/intencion23.mjs'
import {leer as ejemplos} from './actos/corpus.mjs'
const dir=join(raiz,'Pruebas73/charla')
const leer=(...p)=>JSON.parse(readFileSync(join(dir,...p),'utf8'))
const norm=q=>normal23(q).replace(/\b\d+(?:\.\d+)?\b/g,'numero')
const vistos=new Set(),conjuntos={}
const fuentes={
 entrenamiento:new Set(ejemplos('entrenamiento').map(e=>e.clave)),
 desarrollo:new Set(ejemplos('desarrollo').map(e=>e.clave)),
 chat:new Set(leer('desarrollo-chat.json').flatMap(e=>e.turnos.map(norm)))
}
for(const ronda of ['examen','segunda/examen','final']){
 const resumen=leer(ronda,'resumen.json')
 const mensajes=[],avances=[],primerError=[]
 const etapa=()=>({turnos:0,base:0,actual:0})
 const inicio=etapa(),medio=etapa(),ultimo=etapa()
 for(const [tema,lote] of Object.entries(resumen.lotes)){
  const textos=leer(ronda,tema,'guiones.json')
  const notas=leer(ronda,tema,'juicio.json')
  for(const {id,actual} of lote.detalle){
   const juicio=notas.find(d=>d.id===id),a=juicio[actual==='X'?'Y':'X'],b=juicio[actual]
   const dialogo=textos[id-1].map(norm)
   const huella=JSON.stringify(dialogo)
   assert(!vistos.has(huella),'Diálogo repetido')
   vistos.add(huella)
   mensajes.push(...dialogo)
   let saldo=0
   for(let i=0;i<dialogo.length;i++){
    const t=i===0?inicio:i===dialogo.length-1?ultimo:medio
    t.base+=a[i];t.actual+=b[i];t.turnos++
    saldo+=b[i]-a[i]
   }
   avances.push(saldo)
   primerError.push(b.includes(0)?b.indexOf(0)+1:null)
  }
 }
 const comunes=Object.fromEntries(Object.entries(fuentes).map(([k,prev])=>[k,[...new Set(mensajes.filter(x=>prev.has(x)))]]))
 const suma=k=>inicio[k]+medio[k]+ultimo[k]
 assert.equal(suma('actual'),resumen.total.ahora)
 assert.equal(suma('base'),resumen.total.antes)
 conjuntos[ronda]={mensajes:mensajes.length,distintos:new Set(mensajes).size,comunes,
  inicio,medio,ultimo,dialogosConMasRespuestasAceptadas:avances.filter(x=>x>0).length,
  dialogosConMenos:avances.filter(x=>x<0).length,
  dialogosSinDiferencia:avances.filter(x=>x===0).length,
  aceptanLosPrimerosDosTurnos:primerError.filter(t=>!t||t>2).length}
 fuentes[ronda]=new Set(mensajes)
}
const salida=JSON.stringify({dialogosDistintos:vistos.size,conjuntos},null,2)+'\n'
const destino=join(dir,'continuidad.json')
if(process.argv.includes('--verificar'))assert.equal(readFileSync(destino,'utf8'),salida)
else writeFileSync(destino,salida)
console.log(salida)
