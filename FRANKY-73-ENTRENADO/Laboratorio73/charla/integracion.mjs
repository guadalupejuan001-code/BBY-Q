// Casos abiertos utilizados en el desarrollo. Ésta es la consola completa.
import {writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {correr} from '../../Laboratorio60/lotes.mjs'
import {restaurar73,raiz} from '../restaurar.mjs'
const casos=[
 ['metáfora',['Dale, ponte a fedear a Franky xD','fedeado como concepto de lol','no, me refiero al equivalente metafóricamente de fedeado','quiero que hable mejor conmigo','¿qué entendiste entonces?','Guárdalo.']],
 ['cambio de tema',['Hoy adopté un gato','Le puse Mango','por cierto, mañana me voy a la playa','Volviendo al gato, ¿cómo se llamaba?']],
 ['dos referentes',['Mira, mi abuela Cesapi vive en Gugula','Mi abuela Rodice vive en Metuba','¿Cómo se llama mi abuela?']],
 ['tono',['Ey','Estoy contentísimo por la entrevista']],
 ['iniciativa',['oye we platica conmigo','de lo que tú quieras','a ver, cuéntame más','¿qué me preguntaste antes?']],
 ['dos perspectivas',['Me ofrecieron un trabajo en otra ciudad','me da miedo dejar sola a mi mamá','y tú qué harías en mi lugar','pero tampoco quiero renunciar a la oportunidad']],
 ['seguir una corrección',['mi novia se llama Vero','y mi hermano se llama Daniel','¿cómo se llama mi novia?','perdón, mi hermano se llama Matías','¿Y mi hermano?','y tú como te llamas?']],
 ['escucha',['Estoy bien cansada de mi trabajo','Me cambiaron de turno otra vez','No quiero consejos, solo desahogarme','Encima mi jefe me dijo que exageraba','gracias por escucharme']],
 ['sin interrogatorio',['Me encanta el cine de terror','¿y a ti?','¿por qué?','oye ya no me preguntes al final de cada mensaje','¿qué te acabo de pedir?']],
 ['saludo',['hola!','cómo estás?','bien, un poco cansado y tú?','nada, solo pasaba a saludar','sale, nos vemos']],
 ['uso coloquial',['por fin es viernes!!','hoy salgo con mis compas','vamos a un bar','no sé si ir','es que también traigo un sueño']],
 ['clásico',['/charla clasico','Estoy pensando en adoptar un perro','todavía no sé si debería','¿crees que sea buena idea?','/charla auto']]
]
const copia=restaurar73('charla')
try{
 const invocar=dir=>correr(join(dir,'codigo37/app/reverse.mjs'),casos.map(([tipo,t])=>tipo==='clásico'&&dir===copia.original?t.slice(1,-1):t),{lote:32,paralelo:1})
 const anterior=await invocar(copia.original),actual=await invocar(copia.actual)
 copia.verificar()
 const resultados=casos.map(([tema,turnos],i)=>({tema,turnos,anterior:tema==='clásico'?[null,...anterior[i],null]:anterior[i],actual:actual[i]}))
 const archivo=join(raiz,'Pruebas73/charla/desarrollo-chat.json')
 const json=JSON.stringify(resultados,null,2)+'\n'
 if(process.argv.includes('--verificar'))assert.equal(readFileSync(archivo,'utf8'),json)
 else writeFileSync(archivo,json)
 for(const d of actual)for(const r of d)assert(r&&!r.startsWith('FRANKY · '),r)
 assert.match(actual[0][4],/hable mejor contigo/)
 assert.match(actual[1].at(-1),/Mango/)
 assert.match(actual[2].at(-1),/¿.*Cesapi.*Rodice/)
 assert(!actual[3].at(-1).includes('duele'))
 assert.match(actual[5].at(-1),/renunciar.*mamá/)
 assert.match(actual[6].at(-2),/Matías/)
 assert.match(actual[6].at(-1),/FRANKY/)
 assert(!actual[7].slice(-2).some(r=>r.includes('?')))
 assert(!actual[8].at(-1).includes('?'))
 assert.notEqual(actual[9][0],actual[9][1])
 assert.doesNotMatch(actual[10][0],/significa/)
 assert.deepEqual(actual.at(-1).slice(1,-1),anterior.at(-1))
 console.log('Regresión de desarrollo. Diálogos',casos.length,'turnos',actual.flat().length)
}finally{copia.limpiar()}
