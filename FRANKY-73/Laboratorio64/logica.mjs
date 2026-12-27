// Prueba combinatoria sin aleatoriedad. Ejecución desde FRANKY-64.
// El oráculo y el orden de las historias quedan fijados antes de importar
// el módulo que se prueba. Una abstención no puntúa como acierto.
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
const matriz=[]
function caso(familia,turnos,esperado,exige='',evitar=''){
 matriz.push({id:matriz.length+1,familia,turnos,esperado,exige,evitar})
}
for(const pregunta of ['¿Eso refuta la regla?','¿Es un contraejemplo?']){
 for(const [grupo,paridad] of [['pares',0],['impares',1]])for(let d=2;d<10;d++)for(let candidato=0;candidato<25;candidato++){
  const refuta=candidato%2===paridad&&candidato%d!==0
  caso('divisibilidad',['Todos los números '+grupo+' son múltiplos de '+d+'.','Tengo el '+candidato+'.',pregunta],refuta?'refuta':'no',refuta?'resto de '+candidato%d:'')
 }
 for(let digito=0;digito<10;digito++)for(let fin=0;fin<10;fin++)for(const [hecho,miembro] of [['ganó un premio',true],['no ganó',false],['se imprimió ayer',null]]){
  const id='001'+fin
  caso('cifra',['Ningún billete premiado acaba en '+digito+'.','El billete '+id+' '+hecho+'.',pregunta],miembro===null?'pendiente':miembro&&digito===fin?'refuta':'no',id)
 }
 for(const [op,funcion] of [['menos de',(x,y)=>x<y],['más de',(x,y)=>x>y],['al menos',(x,y)=>x>=y],['como máximo',(x,y)=>x<=y]]){
  for(const limite of [3,26,153])for(const delta of [-1,0,1])for(const moneda of ['euros','pesos']){
   const importe=limite+delta
   caso('desigualdad',['Cada boleto digital vale '+op+' '+limite+' euros.','Un boleto digital cuesta '+importe+' '+moneda+'.',pregunta],moneda!=='euros'?'pendiente':funcion(importe,limite)?'no':'refuta')
  }
 }
 for(const dia of ['lunes','martes','miércoles','jueves','viernes','sábado','domingo'])for(const otro of ['lunes','martes','miércoles','jueves','viernes','sábado','domingo'])for(const estado of ['abierta','cerrada']){
  caso('calendario',['Cada '+dia+' abre la clínica.','El '+otro+' estuvo '+estado+'.',pregunta],otro===dia&&estado==='cerrada'?'refuta':'no',dia===otro?'':'días distintos')
 }
 for(const nombre of ['Fran','Dalia','Ko'])for(const rasgo of ['roja','nueva','pequeña'])for(const cumple of [true,false])for(const rectifica of [true,false]){
  const t=['Cada maleta '+rasgo+' lleva una placa.','La de '+nombre+' es '+rasgo+' y '+(cumple?'':'no ')+'lleva placa.']
  if(rectifica)t.push('Corrijo, la de '+nombre+' es '+rasgo+' y '+(cumple?'no ':'')+'lleva placa.')
  caso('rectificación',[...t,pregunta],cumple===rectifica?'refuta':'no',cumple===rectifica?nombre:'')
 }
 for(const grupo of ['flor','carpeta','maceta'])for(const lugar of ['patio','depósito','invernadero'])for(const otro of [true,false]){
  const t=['Según Iris, cada '+grupo+' de la sección del '+lugar+' tiene una marca.','Vi una '+grupo+' de la sección del '+lugar+' sin marca.']
  if(otro)t.push('Me equivoqué, era de otro '+lugar+'.')
  caso('pertenencia',[...t,pregunta],otro?'no':'refuta',otro?'fuera del grupo':'')
 }
}
for(let total=2;total<=22;total++)for(let k=1;k<=total+1;k++)for(const pasa of [true,false]){
 caso('muestra',['Las '+total+' esferas del depósito son azules.','Revisamos '+k+' y '+(pasa?'sí':'no')+' eran azules.','¿Quedó demostrado?'],k>total?'pendiente':!pasa?'refuta':k===total?'si':'pendiente',k<total&&pasa?String(total-k):'')
}
for(const quedan of [0,1,3,8])for(const tiene of [true,false]){
 caso('existencia',['Al menos un cofre del sótano tiene marca.','Revisé uno y '+(tiene?'':'no ')+'tenía marca. Quedan '+quedan+' sin revisar.','¿Eso demuestra que la afirmación era falsa?'],tiene?'existe':quedan?'pendiente':'agotado')
}
for(const x of ['turo','mipo','jalu'])for(const y of ['doro','vilo','raco'])for(const rasgo of ['cola','sombra','antena'])for(const sujeto of ['Alba','Melo','Duna'])for(const coincide of [true,false]){
 caso('cadena',['Todos los '+x+'s son '+y+'s. Todos los '+y+'s tienen '+rasgo+'.',sujeto+' es un '+(coincide?x:'galo')+'.','¿'+sujeto+' tiene '+rasgo+'?'],coincide?'cadena':'pendiente',coincide?sujeto+' tiene '+rasgo:'')
}
for(const objeto of ['tren','carro','juguete','bote'])for(const nombre of ['Sol','Jorge','Luna'])for(const [a,b] of [['usa pilas','lleva una marca'],['lleva una carga','tiene un permiso'],['tiene un motor','usa gasolina']]){
 for(const [origen,destino,fin] of [[a,b,'positivo'],[b,a,'pendiente'],['no '+a,b,'pendiente'],['no '+b,a,'negativo']]){
  caso('condición',['En un juego, si un '+objeto+' '+a+', '+b+'.','El '+objeto+' de '+nombre+' '+origen+'.','¿A fuerzas '+destino+'?'],fin,destino)
 }
}
const reglas={
 refuta:/^(?:Sí, hay|Hay) un contraejemplo/i,no:/^(?:No hay un contraejemplo|No refuta|Coincide con|Los casos observados|No\. .*fuera del grupo)/,
 pendiente:/./,si:/^Sí, para ese grupo/,cadena:/^Sí\./,positivo:/^Bajo esa regla/,negativo:/^No\. Según la regla/,
 existe:/demostrar la existencia/,agotado:/refutó la afirmación de existencia/
}
const firma=createHash('sha256').update(JSON.stringify(matriz)).digest('hex')
if(new Set(matriz.map(c=>JSON.stringify(c.turnos))).size!==matriz.length)throw Error('Historia duplicada')
const {crearLogica64}=await import('../codigo37/app/logica64.mjs')
const res={firma,total:matriz.length,aciertos:0,refutacionesEsperadas:0,falsosPositivos:0,porFamilia:{},fallos:[]}
for(const c of matriz){
 const h=crearLogica64()
 const r=c.turnos.map(q=>h.turno(q)).at(-1)
 const texto=r?.texto||''
 const estado=c.esperado==='pendiente'?'pendiente':['cadena','positivo','negativo'].includes(c.esperado)?'deducido':'comprobado'
 const fp=c.esperado!=='refuta'&&reglas.refuta.test(texto)||estado==='pendiente'&&r&&r.estado!=='pendiente'
 const f=res.porFamilia[c.familia]??={total:0,aciertos:0,falsosPositivos:0}
 f.total++
 if(c.esperado==='refuta')res.refutacionesEsperadas++
 if(fp){res.falsosPositivos++;f.falsosPositivos++}
 if(!fp&&r?.estado===estado&&reglas[c.esperado].test(texto)&&texto.includes(c.exige)&&(!c.evitar||!texto.includes(c.evitar))&&['operacion','prueba','datos'].every(k=>r[k]?.length)){
  res.aciertos++
  f.aciertos++
 }else res.fallos.push({...c,obtenido:r,falsoPositivo:!!fp})
}
writeFileSync(process.argv[2]||'Pruebas64/logica.json',JSON.stringify(res,null,2)+'\n')
console.log({...res,fallos:res.fallos.length})
