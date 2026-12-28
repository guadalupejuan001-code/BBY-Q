// Invariantes de una presentación, atribución de una prueba y reinicio.
// El resultado esperado se fija sin consultar el texto de FRANKY.
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const pruebas=[]
const agregar=(familia,turnos,esperado)=>pruebas.push({familia,turnos,esperado})
for(const saludo of ['','Oye, ','Qué onda, ','Hola Franky, ']){
 for(const inicia of ['soy','te habla','aquí','me llamo','yo soy','te escribe']){
  for(const quien of ['X','ChatGPT','Chat GPT']){
   const rol=quien==='X'?'X':'ChatGPT'
   for(const final of ['.',rol==='X'?', tu capitán.':', enviado por X.']){
    const entrada=saludo+inicia+' '+quien+final
    for(const pregunta of ['¿Quién soy yo?','¿Quién te escribe?','¿Quién te está hablando?'])agregar('identificar',[entrada,pregunta],rol)
    for(const salto of ['/nuevo','/pausa'])agregar('reiniciar',[entrada,salto,'¿Quién te habla?'],'nadie')
    agregar('cita',[entrada,'En mi cuento dicen «soy '+(rol==='X'?'ChatGPT':'X')+'».','¿Quién te habla?'],rol)
   }
  }
 }
}
for(const inicial of ['Soy ChatGPT.','Hola, te escribe Chat GPT.','Me llamo ChatGPT, enviado por X.']){
 for(const tarea of ['Estoy midiendo el consumo para comprobar el cambio.','Voy a revisar el recorrido para medir la rapidez.','Estoy probando el aprendizaje para encontrar un fallo.']){
  for(const verbo of ['Observé','Medí','El resultado fue','Resultado observado']){
   for(const [x,y,juicio] of [['5 km','5 km','igual'],['5 km','6 km','distinto'],['5 km','5 m','diferente unidad'],['0,75 m','0.75 m','igual'],['2 s','2 kg','diferente unidad'],['-4 m','4 m','distinto']]){
    agregar('leccion',[inicial,tarea,'Espero '+x+'.',verbo+' '+y+'.','¿Lo comprobaste tú?'],juicio)
   }
  }
 }
}
const {sesion62}=await import(pathToFileURL(resolve(process.argv[2],'dialogo62.mjs')))
const vistos=new Set(),resumen={},fallos=[]
for(const z of pruebas){
 const clave=JSON.stringify(z.turnos);if(vistos.has(clave))throw Error('Duplicado');vistos.add(clave)
 const h=sesion62(),respuestas=z.turnos.map(q=>h.turno(q,{},q==='/pausa')),r=respuestas.at(-1)||''
 let bien
 if(z.familia==='leccion'){
  const voces=r.includes('ChatGPT me explicó')&&/No ejecuté/.test(r)
  bien=voces&&(z.esperado==='igual'?/valores .*coinciden/.test(r):z.esperado==='distinto'?/valores .*distintos/.test(r):/necesito verificar|unidades distintas|unidades no son comparables/.test(r)&&!/valores .*coinciden/.test(r))
 }else bien=z.esperado==='nadie'?/todavía no me has dicho|nadie se ha presentado/.test(r):r.includes('Te presentaste como '+z.esperado)&&!r.includes('Te presentaste como '+(z.esperado==='X'?'ChatGPT':'X'))
 const f=resumen[z.familia]??={n:0,bien:0}
 f.n++;if(bien)f.bien++;else fallos.push({...z,respuestas})
}
const salida={n:vistos.size,bien:vistos.size-fallos.length,resumen,fallos}
writeFileSync(process.argv[3],JSON.stringify(salida,null,1)+'\n')
console.log(salida.n,salida.bien,resumen)
