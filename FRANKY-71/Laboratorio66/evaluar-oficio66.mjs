// Ejecución desde la raíz de las fuentes descomprimidas.
// node Laboratorio66/evaluar-oficio66.mjs > Pruebas66/oficio.json
// Para repetir la primera evaluación, en una copia de trabajo aplicar
// patch -p0 < Pruebas66/oficio-previo.patch
// Después ejecutar node Laboratorio66/evaluar-oficio66.mjs --primera
// Para la segunda medición partir de otra copia limpia y aplicar
// patch -p0 < Pruebas66/oficio-intermedio.patch
// Después ejecutar node Laboratorio66/evaluar-oficio66.mjs --intermedia
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {entrenar66,reconocer66} from '../codigo37/app/oficio66.mjs'
import {normal59} from '../codigo37/app/indice59.mjs'
const vistos=new Set()
const semilla=6601
const {aceptar,propuesta,practica,control}=entrenar66(semilla)
const final=aceptar?propuesta:null
function medir(cs){
 const n=f=>cs.filter(f).length
 return {total:cs.length,antes:n(x=>x.antes===x.intencion),despues:n(x=>x.despues===x.intencion),
  recuperadas:n(x=>x.antes!==x.intencion&&x.despues===x.intencion),perdidas:n(x=>x.antes===x.intencion&&x.despues!==x.intencion),
  sinPropuesta:n(x=>x.despues===null&&x.intencion!==null),propuestaIndebida:n(x=>x.despues!==null&&x.intencion===null)}
}
function leer(nombre,huella){
 const datos=readFileSync(new URL(nombre,import.meta.url))
 const sha256=createHash('sha256').update(datos).digest('hex')
 assert.equal(sha256,huella)
 const banco=JSON.parse(datos)
 const casos=banco.map(({frase,intencion})=>{
  const clave=normal59(frase)
  assert.equal(vistos.has(clave),false)
  vistos.add(clave)
  return {frase,intencion,antes:reconocer66(frase).intencion,despues:reconocer66(frase,final).intencion}
 })
 const areas=Object.fromEntries([...new Set(casos.map(c=>c.intencion))].map(c=>[c??'abstenerse',medir(casos.filter(x=>x.intencion===c))]))
 return {sha256,reserva:medir(casos),areas,casos}
}
const repaso=leer('reserva-oficio66.json','ba62f7fb11486bd09a4248c5645c786811741aa7e9225a5c1573b70bb1a98f87')
if(process.argv.includes('--primera')){
 const {sha256,reserva,areas,casos}=repaso
 console.log(JSON.stringify({semilla,sha256,aceptar,practica,control,reserva,areas,
 alcance:'Se compara una etiqueta por solicitud. Cada abstención esperada cuenta como un acierto. La práctica y su control participan en la selección. La reserva no interviene en el entrenamiento ni en la decisión de guardar. Esta métrica no certifica la ejecución de trabajos.',casos},null,2))
}else{
 const cierre=leer('cierre-oficio66.json','dfaeeb772ee83a0a7ef27f3d6aece5597107a16a5fa166fff7aead268bf8e4a5')
 if(process.argv.includes('--intermedia'))console.log(JSON.stringify({semilla,aceptar,practica,control,
 alcance:'Una etiqueta por solicitud. Las abstenciones pedidas cuentan como aciertos. La primera reserva se usó para mejorar las reglas y se midió de nuevo como repaso. El cierre se hizo con la versión final ya fijada y con frases aparte. La práctica y su control deciden si se guardan los pesos. Esta prueba mide intención, no ejecución.',
 repaso,cierre},null,2))
 else{
  const finalCiego=leer('final-oficio66.json','7c8ffcbf611043eb82e2157a5c38a39e9e66d8118a68e2adcbfa4a9febc923d2')
  console.log(JSON.stringify({semilla,aceptar,practica,control,
   alcance:'Una etiqueta por petición. Las abstenciones esperadas cuentan como aciertos. Se corrigieron las reglas y se amplió la práctica después de conocer la primera y segunda prueba. Solo el cierre se calificó por primera vez con el clasificador final ya fijado. La práctica y su control deciden si se guardan los pesos. El clasificador elige un tipo de plan, sin ejecutar tareas.',
   repaso,segundoRepaso:cierre,cierre:finalCiego},null,2))
 }
}
