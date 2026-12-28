// Los cálculos son locales a una consulta. Ningún resultado inferido se
// inserta de nuevo en la conversación como si fuera una declaración.
import {leer,hay} from './baseEventoContextual73.mjs'
import {saldo} from './saldoEventoContextual73.mjs'
import {lugar} from './lugarEventoContextual73.mjs'
import {orden} from './ordenEventoContextual73.mjs'
import {ruta} from './rutaEventoContextual73.mjs'

export function eventoContextual73(pregunta,filas,previa=''){
 if(!filas?.length||!pregunta||pregunta.length>450)return null
 const q=leer(pregunta)
 if(!q.length||hay(q,/^(?:cree|piensa|supone|segun|opina|sabe|creia|creyo|dijo|dice|imagina|niega|no|nunca|habria)$/))return null
 const fs=filas.slice(-24).map(f=>({...f,xs:leer(f.s)}))
 return saldo(q,fs,previa)??ruta(q,fs)??orden(q,fs)??lugar(q,fs,previa)
}
