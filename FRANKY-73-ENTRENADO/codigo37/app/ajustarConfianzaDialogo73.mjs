// P(acierto del valor | afirmación y contexto). Ninguna decisión de
// respuesta depende de la probabilidad. El texto y la evidencia son los
// del lector, y la puntuación previa sigue disponible para inspección.
import {readFileSync} from 'node:fs'
import {rasgosConfianza73,probabilidad73} from './rasgosConfianzaDialogo73.mjs'
const modelo=JSON.parse(readFileSync(new URL('./datos/confianzaDialogo73.json',import.meta.url),'utf8'))

export function calibrarDialogo73(pregunta,filas,resultado){
 if(!resultado)return resultado
 const {valor,confianza:confianzaOriginal}=resultado
 if(valor==null||!Number.isFinite(confianzaOriginal)||!pregunta||resultado.calibracion?.modelo===modelo.modelo)
  return {...resultado}
 const x=rasgosConfianza73(pregunta,filas,resultado)
 const confianza=probabilidad73(x,modelo)
 const calibracion={modelo:modelo.modelo,huella:modelo.huella,ejemplos:modelo.ejemplos,
  objetivo:'acierto del valor propuesto'}
 return {...resultado,confianzaOriginal,confianza,calibracion}
}
