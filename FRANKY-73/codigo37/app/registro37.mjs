// Compartido por cuaderno y lotes. Una entrada expuesta no vuelve a ser inédita
// al cambiar la respuesta, el orden, el proyecto o el nombre del lote.
import {createHash} from 'node:crypto';
export const huella=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,32);
export const entrada37=xs=>huella(xs.map(String));
export const deFila37=row=>entrada37(row.slice(1));
const limite=16384;
export function registro37(d={usadas:[],refutadas:[]}){
 function leer(xs){
  if(!Array.isArray(xs)||xs.length>limite||xs.some(x=>typeof x!=='string'||!/^[a-f0-9]{32}$/.test(x))||new Set(xs).size!==xs.length)
   throw Error('Historial de controles incompatible. Se conserva el perfil anterior.');
  return new Set(xs)
 }
 const usadas=leer(d?.usadas),refutadas=leer(d?.refutadas);
 for(const x of refutadas)if(!usadas.has(x))throw Error('Control refutado sin historial.');
 return {
  vista:k=>usadas.has(k),refutada:k=>refutadas.has(k),
  anotar(ids,fallo=false){
   for(const k of ids){usadas.add(k);if(fallo)refutadas.add(k)}
   if(usadas.size>limite)throw Error('Historial completo. Conservé el perfil y sus controles sin añadir resultados.')
  },
  exportar:()=>({usadas:[...usadas],refutadas:[...refutadas]})
 }
}
export function cargarRegistro37(p){
 const r=registro37(p.reserva37);
 for(const f of p.cuaderno36.ideas)for(const e of f.estudios??[]){
  r.anotar(e.ajuste.map(deFila37));
  if(e.estado!=='pendiente')r.anotar(e.control.map(deFila37),e.estado==='refutada')
 }
 for(const s of p.destrezas35)if(s.entradas)r.anotar(s.entradas);
 p.reserva37=r.exportar()
}
