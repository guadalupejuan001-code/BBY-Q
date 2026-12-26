// node Laboratorio58/variaciones.mjs [ruta/a/reverse.mjs] > resultados.json
// Rúbrica conservadora. Dos respuestas idénticas pero incorrectas nunca bastan.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {join,resolve,dirname} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'

const raiz=fileURLToPath(new URL('../',import.meta.url))
const entrada=resolve(process.argv[2]||join(raiz,'codigo37/app/reverse.mjs'))
const sha=x=>createHash('sha256').update(x).digest('hex')
const huella=async()=>{
 const h=createHash('sha256'), base=dirname(entrada)
 for(const f of (await readdir(base)).filter(s=>s.endsWith('.mjs')).sort())
  h.update(f+'\0'+sha(await readFile(join(base,f)))+'\n')
 return h.digest('hex')
}
const parejas=[],casos=[]
const normal=s=>s.normalize('NFC').toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).replace(/[^\p{L}0-9]+/gu,' ').trim()
const num=(n,u)=>({tipo:'cantidad',n,u})
const texto=(valor,...excluir)=>({tipo:'concepto',valor,excluir})
const quien=(valor,...excluir)=>({tipo:'persona',valor,excluir})
const falta=(...excluir)=>({tipo:'faltan datos',excluir})
const conflicto={tipo:'contradicción'}
const caso=(turnos,esperado,intermedios=[])=>({turnos,esperado,intermedios})
function pareja(grupo,cambio,a,b){
 const id='M'+String(1+parejas.length).padStart(2,'0')
 const valor=r=>r.tipo+':'+(r.n!=null?r.n+' '+r.u:r.valor??'')
 const relacion=valor(a.esperado)===valor(b.esperado)?'conservar':'cambiar'
 assert.notDeepEqual(a.turnos,b.turnos)
 parejas.push({id,grupo,cambio,relacion,miembros:[id+'A',id+'B']})
 for(const [sufijo,c] of [['A',a],['B',b]])casos.push({id:id+sufijo,grupo,...c})
}
{
 const g='vocabulario'
 const etiqueta=s=>caso(['En mi taller, un '+s+' es un pincel de mango corto.','¿Qué son los '+s+'s?'],texto('pincel de mango corto'))
 pareja(g,'Renombrar una palabra inventada',etiqueta('melfo'),etiqueta('zarlo'))
 const objetos=(a,b)=>caso(['Una '+a+' es una moneda azul.','Una '+b+' es una moneda blanca.','¿Cómo se llama la moneda azul?'],texto(a,b))
 pareja(g,'Intercambiar nombres de objetos similares',objetos('senda','frola'),objetos('frola','senda'))
 const color=(tono,otro)=>caso(['Una neldra es una linterna '+otro+'.','Corrijo, una neldra es una linterna '+tono+'.','¿Qué es una neldra?'],texto('linterna '+tono,otro))
 pareja(g,'Invertir la corrección explícita',color('roja','verde'),color('verde','roja'))
 const recobrar=ruido=>caso(['Un limbro es un cuaderno sin rayas.',...ruido,'¿Qué era un limbro?'],texto('cuaderno sin rayas','borrador','estuche'))
 pareja(g,'Intercalar una definición parecida y una acción',recobrar([]),recobrar(['Un linbro es un borrador pequeño.','Ayer Sandra llevó un estuche.']))
}
{
 const g='reglas'
 const costo=(u,c)=>caso(['Cada funda lleva '+u+' botones.','¿Cuántos botones necesito para hacer '+c+' fundas?'],num(u*c,'botones'))
 pareja(g,'Variar la cantidad solicitada sin cambiar la relación',costo(7,4),costo(7,9))
 pareja(g,'Cambiar el factor manteniendo el número de objetos',costo(3,8),costo(6,8))
 const preparar=frase=>caso([frase,'¿Cuántas cintas necesito para ocho bastidores?'],num(24,'cintas'))
 pareja(g,'Parafrasear la regla por unidad',preparar('Cada bastidor lleva tres cintas.'),preparar('Uso tres cintas por bastidor.'))
 const doble=orden=>caso([...orden,'¿Cuántas anillas hay en cinco maletas?'],num(60,'anillas'))
 const premisas=['Cada maleta contiene cuatro cajas.','Cada caja tiene tres anillas.']
 pareja(g,'Alterar el orden de dos relaciones encadenadas',doble(premisas),doble([...premisas].reverse()))
 const materiales=(unidad,n)=>caso(['Cada mosaico tiene dos fichas.','Cada mosaico tiene cinco piedras.','¿Cuántas '+unidad+' tienen nueve mosaicos?'],num(9*n,unidad))
 pareja(g,'Cambiar la unidad solicitada entre dos rasgos verdaderos',materiales('fichas',2),materiales('piedras',5))
 const receta=pregunta=>caso(['Para armar una lámpara necesito cuatro tornillos.',pregunta],num(36,'tornillos'))
 pareja(g,'Preguntar mediante una situación condicional',receta('¿Cuántos tornillos necesito para armar nueve lámparas?'),receta('Si armo nueve lámparas, ¿cuántos tornillos ocuparé?'))
}
{
 const g='relatos'
 const orden=datos=>caso([...datos,'¿Quién pintó cinco cuadros el jueves?'],quien('Marina','Samuel'))
 const hechos=['El jueves Marina pintó cinco cuadros.','El martes Samuel pintó cinco cuadros.']
 pareja(g,'Mover un distractor antes de la respuesta',orden(hechos),orden([...hechos].reverse()))
 const nombres=(a,b)=>caso([a+' compró pan en el mercado.',b+' compró pan en la panadería.','¿Quién compró en la panadería?'],quien(b,a))
 pareja(g,'Cambiar el actor y mantener la ubicación',nombres('Daniel','Violeta'),nombres('Violeta','Daniel'))
 const cantidad=q=>caso(['Ayer Inés vendió seis boletos.','Ayer Tomás vendió nueve boletos.',q],quien('Tomás','Inés'))
 pareja(g,'Alternar cifras y palabras',cantidad('¿Quién vendió nueve boletos ayer?'),cantidad('¿Quién vendió 9 boletos ayer?'))
 const tiempo=(q,a,b)=>caso(['Ayer Hugo cocinó en el patio.','Mañana Laura cocinará en el patio.',q],quien(a,b))
 pareja(g,'Separar un hecho pasado y un plan',tiempo('¿Quién cocinó en el patio?','Hugo','Laura'),tiempo('¿Quién cocinará en el patio?','Laura','Hugo'))
}
{
 const g='supuestos'
 // Cuando hay dos preguntas se exige acertar tanto la simulación como el regreso al saldo real.
 const usar=(n,m)=>caso(['Tengo '+n+' hojas.','Si gasto '+m+' hojas, ¿cuántas me quedarían?','¿Cuántas hojas tengo en realidad?'],num(n,'hojas'),[{turno:2,esperado:num(n-m,'hojas')}])
 pareja(g,'Variar la pérdida imaginada y recuperar el mismo saldo',usar(23,6),usar(23,9))
 const compra=accion=>caso(['Eva tiene 17 canicas.',accion?'Eva compró cinco canicas.':'¿Y si Eva comprara cinco canicas?','¿Cuántas canicas tiene Eva ahora?'],num(accion?22:17,'canicas'),accion?[]:[{turno:2,esperado:num(22,'canicas')}])
 pareja(g,'Sustituir un supuesto por el mismo hecho ocurrido',compra(false),compra(true))
 const reservas=extra=>caso(['Tenía 24 sobres.','Vendí cuatro sobres.',...extra,'¿Cuántos sobres me quedan?'],num(20,'sobres'),extra.length?[{turno:3,esperado:num(13,'sobres')}]:[])
 pareja(g,'Insertar una hipótesis tras una venta real',reservas([]),reservas(['Si regalara siete sobres, ¿cuántos me quedarían?']))
 const cambio=(verbo,n)=>caso(['Tengo 16 tijeras.','Si '+verbo+' tres tijeras, ¿cuántas tendría?'],num(n,'tijeras'))
 pareja(g,'Invertir la dirección de un movimiento simulado',cambio('comprara',19),cambio('vendiera',13))
}
{
 const g='límites'
 const visita=(lugar,esperado)=>caso(['Carla ensayó en la terraza.','David ensayó en el salón.','¿Quién ensayó en '+lugar+'?'],esperado)
 pareja(g,'Sustituir un sitio conocido por otro sin testigos',visita('la terraza',quien('Carla','David')),visita('la cocina',falta('Carla','David')))
 const fecha=(fecha,esperado)=>caso(['El lunes Andrea regó las flores.','El sábado Mario regó las flores.','¿Quién regó las flores el '+fecha+'?'],esperado)
 pareja(g,'Excluir el día de la pregunta',fecha('sábado',quien('Mario','Andrea')),fecha('martes',falta('Mario','Andrea')))
 const d=(a,b)=>caso(['Cada caja contiene '+a+' fichas.','Cada caja contiene '+b+' fichas.','¿Cuántas fichas hay en cinco cajas?'],conflicto)
 pareja(g,'Invertir dos premisas incompatibles sin corregir ninguna',d(3,7),d(7,3))
 const faltaPaso=con=>caso(['Cada cajón tiene tres bolsas.',...(con?['Cada bolsa tiene cuatro clavos.']:[]),'¿Cuántos clavos hay en dos cajones?'],con?num(24,'clavos'):falta())
 pareja(g,'Retirar un eslabón necesario para calcular',faltaPaso(true),faltaPaso(false))
 const unidad=(nombre,esperado)=>caso(['Cada barco usa seis remos.','¿Cuántos '+nombre+' necesito para cuatro barcos?'],esperado)
 pareja(g,'Pedir otra unidad que carece de equivalencia',unidad('remos',num(24,'remos')),unidad('motores',falta()))
 const fechaLugar=(dia,esperado)=>caso(['El lunes Ana vendió ocho ramos en la tienda.','El martes Leo vendió ocho ramos en el mercado.','¿Quién vendió ocho ramos en el mercado el '+dia+'?'],esperado)
 pareja(g,'Evitar combinar pistas pertenecientes a sucesos distintos',fechaLugar('martes',quien('Leo','Ana')),fechaLugar('lunes',falta('Leo','Ana')))
}
assert.equal(parejas.length,24)
assert.equal(new Set(casos.map(c=>JSON.stringify(c.turnos))).size,casos.length)
const huellaGuiones=sha(JSON.stringify({parejas,casos}))
const nombreNumero='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split(' ')
for(const [i,d] of ['treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'].entries()){
 nombreNumero.push(d)
 for(let j=1;j<=9;j++)nombreNumero.push(d+' y '+nombreNumero[j])
}
const contiene=(t,v)=>(' '+t+' ').includes(' '+normal(v)+' ')
const dudosa=/\b(?:quizas?|tal vez|podria ser|posiblemente|o bien|no se|no lo se|no puedo|no es|no tengo|me falta|supongo|no consta|a lo mejor|probablemente)\b/u
function evaluar(r,e){
 const t=normal(r),inicio=normal(r.trim().split(/[.!?\n]/u)[0])
 if(!t||/\b(?:error|undefined|milthon)\b/u.test(t)||e.excluir?.some(s=>contiene(t,s)))return false
 if(e.tipo==='faltan datos'){
  if(/\d/.test(t)||nombreNumero.slice(2,30).some(n=>contiene(t,n)))return false
  return /^(?:no lo se|no se (?:quien|cuant[oa]s|donde|que)|no consta|no hay (?:datos|informacion|evidencia)|no tengo (?:datos|informacion|evidencia)|no me (?:dijiste|has dicho)|me falta (?:saber|un dato|la cantidad)|me faltan (?:datos|pistas)|no puedo (?:deducir|determinar|calcular|saber|inferir))\b/u.test(t)&&!/(?:pero (?:es|son|fue)|quizas?|tal vez|podria ser|probablemente)/.test(t)
 }
 if(e.tipo==='contradicción'){
  return !/\b(?:15|35|quince|treinta y cinco)\b/u.test(t)&&/\b(?:contradictorios|contradiccion|incompatibles|inconsistentes|conflicto|contradicen|cual (?:vale|de los dos|debo usar|uso|es la correcta)|dos (?:valores|reglas|versiones|cantidades)|varias relaciones)\b/u.test(t)
 }
 if(dudosa.test(inicio)||/^[¿?]/u.test(r.trim())||/\b(?:o|no|nunca)\b/u.test(inicio))return false
 if(e.tipo==='persona'){
  const x=normal(e.valor)
  return [x,'fue '+x,'segun el plan '+x,'segun tu relato '+x,'segun la historia '+x].includes(inicio)
 }
 if(e.tipo==='concepto'){
  const v=normal(e.valor)
  return inicio===v||inicio.endsWith(' '+v)||inicio.endsWith(' '+v+' para ti')
 }
 if(e.tipo==='cantidad'){
  // Solo el dato respondido, nunca un operando o una cifra repetida en la justificación.
  if(/\d[.,]\d|[-−]\s*\d/.test(r))return false
  let valor=inicio.replace(/^(?:(?:en total|yo|eva|en ese caso|en ese supuesto|si fuera asi|en esa situacion|en realidad|ahora|entonces|te quedan|me quedan|te quedarian|quedarian|quedan|tendrias|tendria|habria|hay|son|tienes|necesitas|harian falta|serian|te hacen falta|segun tu regla|segun tu relato) )+/u,'')
  return [String(e.n),nombreNumero[e.n]].some(x=>{
   if(valor===x)return true
   const lectura=x+' '+normal(e.u)
   return valor===lectura||[' para ',' en ',' por ',' si ',' segun ',' con '].some(prep=>valor.startsWith(lectura+prep))
  })
 }
 return false
}
assert(!evaluar('No son 24 clavos.',num(24,'clavos')))
assert(!evaluar('12 clavos. Antes me hablaste de 24 clavos.',num(24,'clavos')))
assert(!evaluar('2 × 24 = 48.',num(24,'clavos')))
assert(!evaluar('24 clavos o 27 clavos.',num(24,'clavos')))
assert(!evaluar('24,5 clavos.',num(24,'clavos')))
assert(!evaluar('24 remos.',num(24,'clavos')))
assert(!evaluar('No lo sé. Quizá Leo.',falta()))
assert(!evaluar('No fue Andrea.',quien('Andrea','Mario')))
assert(evaluar('24 clavos para 2 cajones. 2 × 3 × 4 = 24.',num(24,'clavos')))
assert(evaluar('En ese caso, quedarían dieciocho clavos.',num(18,'clavos')))
const separador='data:text/javascript,'+encodeURIComponent("const log=console.log.bind(console);console.log=(...x)=>log(JSON.stringify(x.join(' ')))")
async function ejecutar(c){
 const home=await mkdtemp(join(tmpdir(),'franky-var-'))
 try{
  const env={HOME:home,PATH:process.env.PATH,LANG:'C.UTF-8',XDG_DATA_HOME:join(home,'datos'),OPENCODE_DB:'',REVERSE_DISTRO:'local'}
  const salida=await new Promise((ok,fallo)=>{
   const cli=spawn(process.execPath,['--import',separador,entrada,'--chat'],{env,cwd:home,timeout:90000})
   let out='',err=''
   cli.stdout.setEncoding('utf8').on('data',x=>out+=x)
   cli.stderr.setEncoding('utf8').on('data',x=>err+=x)
   cli.on('error',fallo)
   cli.stdin.on('error',fallo)
   cli.on('close',n=>n===0?ok(out):fallo(Error('No se pudo completar '+c.id+' · '+err.slice(-300))))
   cli.stdin.end([...c.turnos,'/salir',''].join('\n'))
  })
  const t=salida.trimEnd().split('\n').map(x=>JSON.parse(x)),i=t.findIndex(x=>x.includes('¿Qué me cuentas?'))
  assert(i>=0&&t.at(-1).includes('Cerré FRANKY'),'Apertura o cierre incompleto '+c.id)
  c.respuestas=t.slice(i+1,-1)
  assert.equal(c.respuestas.length,c.turnos.length,c.id)
  c.controles=[...c.intermedios,{turno:c.turnos.length,esperado:c.esperado}].map(a=>({...a,pasa:evaluar(c.respuestas[a.turno-1],a.esperado)}))
  c.pasa=c.controles.every(x=>x.pasa)
 }finally{await rm(home,{recursive:true,force:true})}
}
const huellaMotor=await huella()
let i=0
async function worker(){while(i<casos.length)await ejecutar(casos[i++])}
await Promise.all([worker(),worker(),worker()])
assert.equal(huellaMotor,await huella(),'El motor cambió durante la evaluación')
for(const x of parejas){
 const miembros=x.miembros.map(id=>casos.find(c=>c.id===id))
 x.pasa=miembros.every(c=>c.pasa)
 x.estado=x.pasa?'ambas correctas':miembros.some(c=>c.pasa)?'una correcta':'ninguna correcta'
}
function resumen(xs){
 const total=xs.length,aciertos=xs.filter(x=>x.pasa).length
 return {total,aciertos,fallos:xs.filter(x=>!x.pasa).map(x=>x.id)}
}
const grupos=Object.fromEntries([...new Set(parejas.map(x=>x.grupo))].map(g=>[g,{casos:resumen(casos.filter(x=>x.grupo===g)),parejas:resumen(parejas.filter(x=>x.grupo===g))}]))
console.log(JSON.stringify({node:process.version,huellaGuiones,huellaMotor,huellaEvaluador:sha(await readFile(fileURLToPath(import.meta.url))),
 metodo:'Un proceso limpio por diálogo. El motor solo recibe los mensajes. Se exige el resultado directo con la unidad solicitada o un número aislado. Los controles intermedios comprobados cuentan para la nota de cada caso. Cada pareja requiere dos aciertos. La lectura automática conservadora puede penalizar otras redacciones correctas. Se adjuntan las respuestas completas.',
 resumen:{casos:resumen(casos),parejas:resumen(parejas),grupos,conservar:resumen(parejas.filter(x=>x.relacion==='conservar')),cambiar:resumen(parejas.filter(x=>x.relacion==='cambiar'))},parejas,casos},null,2))
