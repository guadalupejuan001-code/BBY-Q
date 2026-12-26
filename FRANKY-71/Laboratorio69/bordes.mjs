import {crearInduccion69} from '../codigo37/app/inducir69.mjs'
import {writeFileSync} from 'node:fs'
const reglas=['2 → 5, 4 → 9, 7 → 15.','En un taller, 2 fichas dan 5 puntos, 4 fichas dan 9 puntos y 7 fichas dan 15 puntos.']
const variantes=['¿Cuánto da si aplico la misma regla a 9 cajas?','Usa la misma regla para 9 cajas.','¿Cuánto obtengo para nueve cajas con esa regla?','¿Y para 9?','Con esa regla y 9 maletas, ¿cuál es la salida?','Aplica esa regla a 9 cajas.','¿Qué resultado corresponde a 9?','Si cambio de dominio, ¿cuánto da con 9 luces?','Calcula el valor para 9 plumas según el patrón.','¿Y si en lugar de semillas tengo 9 cuadros, qué resultado da?']
const cambios=['pero hay un tope de capacidad','con un descuento distinto','si ahora se pierde una parte','pero la regla ya no se cumple','excepto las rotas','si cambia el precio','si hay pérdidas','si el coste pasa a ser variable','sin seguir esa regla','si solo sirven algunas','aunque cambia la regla','si ahora caduca una parte','con otra escala','si la relación no es lineal','pero hay un cargo extra','si cambian las unidades','si cada lote trae una cantidad diferente','si el ritmo se reduce','si nada garantiza que siga igual','si las cantidades varían','pero no vale la misma regla']
const negativas=['Sin usar esa regla, ¿cuánto da para 9?','No quiero que traslades esa regla a 9 coches.','¿Cuánto da con 9 si falla la regla?','Ahora con 9 piezas, ¿cuántos años tengo?','¿Cuánto cuesta 9 + 8?','¿Y con 9.3?','Si son 9 o más, ¿cuál es mi color favorito?','¿Cuánto da si la entrada es 9 o 11?','¿Cuánto da 9 por sí mismo?','Con 9, ¿cuál es el material?','¿Y si 9 es el resultado, cuál es la entrada?','Supón que la salida es 9, ¿qué entrada la produjo?','¿Qué significa la palabra nueve?','Con esa regla, ¿cuántas letras tiene nueve?','Si tengo 9 melones, ¿cómo se escribe el número?','Con 9 cajas, ¿cuánto da sin saber la regla?']
const grupos=[['aplicacion',variantes],['ruptura',cambios.map(c=>'Aplica esa regla a 9 cajas '+c+'.')],['ajena',negativas]]
const entradas=[]
for(const r of reglas)for(const [tipo,frases] of grupos)for(const q of frases){
 const motor=crearInduccion69()
 motor.turno(r)
 const a=motor.turno(q)
 const ok=tipo==='aplicacion'?a?.valor==='19':!a?.valor
 entradas.push({tipo,origen:r,q,salida:a?.texto??null,ok})
}
for(const [tipo] of grupos){
 const items=entradas.filter(z=>z.tipo===tipo)
 console.log(tipo,items.filter(x=>x.ok).length,'/',items.length)
 console.log([...new Set(items.filter(z=>!z.ok).map(x=>x.q))].join(' | '))
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(entradas,null,2)+'\n')

