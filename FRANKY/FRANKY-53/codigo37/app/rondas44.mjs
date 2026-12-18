import {revisar45,politicas45} from './criterio45.mjs'
import {createHash,randomBytes} from 'node:crypto'
import {nuevaTabla43} from './observacion43.mjs'
import {evaluar44} from './ruido44.mjs'

export const ayuda44=[
 'FRANKY 53 · Loto de Buda 🪷',
 'Para empezar escribe «abre el loto». Puedes expresar varias cosas juntas y preguntar «¿Qué estoy dando por hecho?».',
 '/loto aprender impulso se me antoja · Enseñar un inicio de frase. /loto expresiones · Ver los aprendidos. /loto olvidar se me antoja · Retirar uno.',
 'Campos · intencion, observacion, sensacion, impulso, hipotesis, alternativa. El diccionario se descarta al cerrar la práctica.',
 '/loto revisar · Revisa tu interpretación. «Corrijo, sí me contestó» sustituye la última observación y retira las suposiciones previas.',
 '«Haz una pausa antes de actuar» · Revisar el impulso y la intención. «Solo escucha» · Suspender el análisis. /loto volver · Retomarlo.',
 '/loto calibrar · Comprueba con perfiles de prueba cómo varían tu atención y el Flow. /loto espejo · Ver el estado actual y el ensayo de cuatro casos.',
 '/loto rondas ms 2 flow caché · Define unidad, margen fijo y entre 2 y 5 factores. Usa un nombre corto por factor.',
 '/loto ronda r1 100 80 100 80 · Un identificador nuevo y las medidas de una ronda completa en orden 00 01 10 11.',
 '/loto serie [["r2",101,79,100,80],["r3",102,81,101,81]] · Añade rondas en orden temporal. Evita repetir mediciones con otro nombre.',
 '/loto plan · Orden sugerido de ejecución. /loto detalle · Ver comparaciones. /loto datos · Ver lecturas.',
 '/loto · Resumen. /loto cerrar · Descartar las notas y el ensayo actual. /ensayo44 · Demostración sin alterar tu sesión.',
 'En la terminal puedes usar --ensayo44, --calibrar44 o --ayuda44. /ayuda43 muestra los comandos de la tabla exacta.'
].join('\n')
const numero=x=>{
 if(!['number','string'].includes(typeof x)||!/^[-+]?\d{1,9}(?:[.,]\d{1,6})?$/.test(String(x)))
  throw Error('Escribe valores de hasta 9 dígitos y 6 decimales, en la unidad declarada.')
 return Number(String(x).replace(',','.'))
}
const valor=x=>x.toLocaleString('es-ES',{maximumFractionDigits:6,useGrouping:false})
const serie=t=>t.filas.map(f=>f.slice(1))
const calcular=t=>evaluar44(t.factores.length,serie(t),t.margen)
const columnas=t=>Array.from({length:1<<t.factores.length},(_,i)=>i.toString(2).padStart(t.factores.length,'0'))
const cabecera=t=>'Unidad · '+t.unidad+' · margen ±'+valor(t.margen)+' · '+t.factores.join(' / ')
const orden=t=>'Orden para anotar · '+columnas(t).join(' ')
export function plan44(t){
 if(t.filas.length>=96)return 'Presupuesto agotado. Ya hay 96 rondas.'
 // Cada dos rondas cambia la permutación. La segunda de cada par invierte
 // el orden de la primera. El orden de registro permanece siempre binario.
 const par=Math.floor(t.filas.length/2)
 const clave=b=>createHash('sha256').update(t.semilla+'-'+par+'-'+b).digest('hex')
 const sec=columnas(t).map(b=>[clave(b),b]).sort(([a],[b])=>a<b?-1:1).map(x=>x[1])
 if(t.filas.length%2)sec.reverse()
 return [cabecera(t),'Ronda '+(t.filas.length+1)+' · mide en este orden para repartir el efecto de ir primero.',sec.join(' → '),orden(t),
 '0 desactiva el factor y 1 lo activa. Mantén la misma carga y comprueba que el resultado de la tarea sea correcto.'].join('\n')
}
export function nueva44(arg){
 const [unidad,m,...factores]=arg.trim().split(/\s+/)
 const margen=numero(m)
 if(margen<0)throw Error('El margen no puede ser negativo.')
 try{nuevaTabla43([unidad,...factores].join(' '))}catch{throw Error('Ejemplo de unidad, margen y factores distintos · /loto rondas ms 2 flow caché')}
 return {unidad,margen,factores,filas:[],semilla:randomBytes(8).toString('hex')}
}
export function resumen44(t){
 const r=calcular(t)
 const texto=[cabecera(t),r.rondas+' de 96 rondas · '+r.pares.length+' comparaciones por ronda.']
 if(t.politica45&&t.politica45!=='inmediato')texto.push('Política de parada · '+politicas45[t.politica45]+'.')
 if(!r.rondas)return [...texto,orden(t),'Usa /loto plan antes de medir. Registra una ronda con /loto ronda r1 seguida de los valores en el orden para anotar.'].join('\n')
 if(r.alerta){
  const a=r.alerta
  texto.push('Suspendo la conclusión. Detecté '+a.motivo+' en la ronda '+a.ronda+' al cambiar '+t.factores[a.factor]+' ('+a.a+' → '+a.b+').',
   'Puede haber cambiado el patrón. Revisa el momento del cambio y las condiciones de la prueba antes de iniciar otra serie. Las lecturas anteriores siguen en /loto datos.')
 }else if(r.estado==='resuelto'){
  const pendiente=revisar45(t,r)
  if(pendiente)return [...texto,pendiente].join('\n')
  texto.push((r.provisional?'Revisaría la última lectura. ':'Puedo parar. ')+'En el control de '+r.corte+' rondas se clasificaron todas las comparaciones.')
  for(const [i,nombre] of t.factores.entries()){
   const pares=r.pares.filter(p=>p.factor===i)
   const signos=new Set(pares.map(p=>p.signo))
   const efecto=signos.has(-1)&&signos.has(1)?'cambia de dirección según el contexto':
     signos.has(-1)?'la medida baja':signos.has(1)?'la medida sube':'predominan las diferencias dentro del margen'
   const matiz=signos.has(0)&&signos.size>1?' solo en algunas condiciones':''
   texto.push(nombre+' · '+efecto+matiz+'.')
  }
  if(r.provisional)texto.push('Atención. Hay discrepancias recientes en '+r.provisional+' comparaciones. Repetiría la medición antes de decidir.')
  texto.push('Estas tendencias se limitan a lo medido. Para interpretar la prueba hacen falta rondas independientes y condiciones estables.')
 }else{
  texto.push(r.estado==='abierto'?'Sigo observando. Próximo control en la ronda '+r.siguiente+' · faltan '+(r.siguiente-r.rondas)+'.':'Límite de 96 rondas. Me abstengo de concluir.')
  if(r.corte)texto.push('En el control de '+r.corte+' rondas quedaron '+r.pendientes+' comparaciones sin resolver.')
 }
 return texto.join('\n')
}
export function detalle44(t){
 const r=calcular(t)
 return [cabecera(t),...(revisar45(t,r)?['Lectura preliminar. '+revisar45(t,r)]:[]),'Baja / dentro del margen / sube · conteos y mediana con todas las rondas. Decisión según el último control, en '+r.corte+' rondas.',
  ...r.pares.map(p=>[t.factores[p.factor]+' '+p.a+' → '+p.b,p.cuenta.join(' / '),
   p.mediana===null?'sin medidas':'mediana '+valor(p.mediana)+' '+t.unidad,
   r.alerta?'en revisión':p.signo===null?'pendiente':['baja','dentro del margen','sube'][p.signo+1]].join(' · '))].join('\n')
}
export function datos44(t){
 return [cabecera(t),orden(t),...t.filas.map(([id,...ys])=>id+' · '+ys.map(valor).join(' '))].join('\n')
}
export function registrar44(t,cmd,arg){
 let lote
 if(cmd==='ronda')lote=[arg.trim().split(/\s+/)]
 else if(cmd==='serie'){
  try{lote=JSON.parse(arg)}catch{throw Error('Usa una lista JSON de rondas con identificador, como en /ayuda44.')}
 }else throw Error('Usa /loto ronda o /loto serie.')
 if(!Array.isArray(lote)||!lote.length||t.filas.length+lote.length>96)throw Error('Introduce rondas completas sin superar el máximo de 96.')
 const ids=new Set(t.filas.map(f=>f[0].toLowerCase())),ancho=1<<t.factores.length
 const nuevas=lote.map(f=>{
  if(!Array.isArray(f)||f.length!==ancho+1)throw Error('Cada ronda necesita un identificador y '+ancho+' medidas. '+orden(t))
  const [id,...medidas]=f
  if(typeof id!=='string'||!/^[-_A-Za-z0-9]{1,24}$/.test(id))throw Error('Usa un identificador breve, como r1.')
  if(ids.has(id.toLowerCase()))throw Error('Ese identificador ya figura. No conté ninguna ronda del envío.')
  ids.add(id.toLowerCase())
  return [id,...medidas.map(numero)]
 })
 const filas=[...t.filas,...nuevas]
 const respuesta=resumen44({...t,filas})
 t.filas=filas
 return respuesta
}
export function ensayo44(){
 const t=nueva44('ms 2 flow caché')
 const ejemplo=Array.from({length:16},(_,i)=>{
  const a=100+i%5-2,b=i<12?a-20:a+20
  return ['r'+(i+1),a,b,a+i%2,b+i%2]
 })
 const paso=(i,j)=>registrar44(t,'serie',JSON.stringify(ejemplo.slice(i,j)))
 return ['🪷 Ensayo simulado · sin puntos ni guardado. Dos factores y una medida que varía de ronda a ronda.',
  'Primero baja el tiempo al activar la caché.',paso(0,12),
  'Llega una lectura contraria.',paso(12,13),
  'La misma discrepancia vuelve a aparecer.',paso(13,16),
  'Una alerta pide revisar la serie. Por sí sola no revela por qué cambió.'].join('\n\n')
}
