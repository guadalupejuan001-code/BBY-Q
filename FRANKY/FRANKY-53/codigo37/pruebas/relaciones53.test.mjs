import test from 'node:test'
import assert from 'node:assert/strict'
import {relaciones53,consultaRelacion53} from '../app/relaciones53.mjs'
import {indice53} from '../app/lexico53.mjs'

const plan=(...pasos)=>({
 pasos:pasos.map((texto,i)=>({texto,id:i+1,hecho:false})),enlaces:[],
 meta:'',freno:'',carencia:false,foco:null,cambiado:null,sinOrden:false,conflicto:''
})
const lista=p=>p.pasos.map(x=>x.texto)
const api={
 resolver:(p,ref)=>ref==='eso'?p.pasos.find(x=>x.id===p.foco):ref==='lo primero'?p.pasos[0]:p.pasos[indice53(ref,lista(p))],
 describir:p=>lista(p).join(', ')
}
const proponer=(p,t)=>relaciones53(t,p,api)
const preguntar=(p,t)=>consultaRelacion53(t,p,api)
const verificar=(p,t)=>assert.equal(proponer(p,t)?.evento,'verificada',t)
const sinConflicto=({conflicto,...resto})=>resto

test('Relaciones 53 · invierte el orden gramatical sin invertir los requisitos',()=>{
 for(const frase of [
  'Tengo que pulir el cristal antes de colocarlo',
  'Después de pulir el cristal voy a colocarlo',
  'Antes de colocarlo, es imprescindible pulir el cristal',
  'No puedo colocarlo sin pulir el cristal',
  'Sin pulir el cristal no puedo colocarlo',
  'Para poder colocarlo me hace falta pulir el cristal',
  'Se necesita pulir el cristal para colocarlo',
  'Pulir el cristal es un requisito previo para colocarlo',
  'El requisito para colocarlo es pulir el cristal'
 ]){
  const p=plan()
  verificar(p,frase)
  assert.deepEqual(lista(p).map(s=>s.toLowerCase()),['pulir el cristal','colocarlo'],frase)
  assert.deepEqual(p.enlaces,[[1,2]])
  assert.match(preguntar(p,'¿Qué necesito para colocarlo?').texto,/pulir el cristal/i)
 }
})

test('Relaciones 53 · formas finitas, elipsis del objetivo y nombres de acción',()=>{
 for(const frase of [
  'Solo puedo pagar la entrada si confirmo la fecha',
  'Puedo pagar la entrada solo si confirmo la fecha',
  'Solo si confirmo la fecha puedo pagar la entrada'
 ]){
  const p=plan()
  verificar(p,frase)
  assert.match(preguntar(p,'¿De qué depende el pago?').texto,/confirmo la fecha/i)
  assert.equal(p.foco,p.pasos[0].id)
  assert.match(preguntar(p,'¿Para qué sirve eso?').texto,/pagar la entrada/)
 }
 const p=plan()
 verificar(p,'Quiero reparar la vela. Antes de repararla debo comprar hilo')
 assert.deepEqual(lista(p),['comprar hilo','reparar la vela'])
 const q={...plan(),provisional:'reparar la vela'}
 verificar(q,'Para eso necesito hilo')
 assert.deepEqual(lista(q),['hilo','reparar la vela'])
 assert.equal(q.provisional,'')
})

test('Relaciones 53 · presente en ambas direcciones y una acción entre dos hitos',()=>{
 const p=plan()
 verificar(p,'Antes de salir guardo el mapa')
 verificar(p,'Después de salir, reviso la ruta')
 assert.deepEqual(lista(p),['guardo el mapa','salir','reviso la ruta'])
 const q=plan()
 verificar(q,'Tengo que cenar antes de dormir y después de nadar')
 assert.deepEqual(lista(q),['nadar','cenar','dormir'])
 assert.equal(q.enlaces.length,2)
})

test('Relaciones 53 · requisitos independientes y requisitos con orden declarado',()=>{
 const p=plan()
 verificar(p,'Para viajar necesito la maleta, el billete y la llave')
 assert.equal(p.enlaces.length,3)
 assert.ok(p.enlaces.every(([,b])=>b===p.pasos.at(-1).id))
 assert.match(preguntar(p,'Qué necesito antes de viajar').texto,/maleta.*billete.*llave/)
 assert.equal(p.foco,null)
 const q=plan()
 verificar(q,'Para publicar necesito corregir y después firmar')
 assert.deepEqual(lista(q),['corregir','firmar','publicar'])
 assert.equal(q.enlaces.length,3)
 const previa=preguntar(q,'Qué necesito justo antes de publicar')
 assert.match(previa.texto,/firmar/)
 assert.doesNotMatch(previa.texto,/corregir/)
})

test('Relaciones 53 · distingue recursos coordinados de objetos del mismo verbo',()=>{
 const p=plan()
 verificar(p,'Para imprimir necesito papel y tinta')
 assert.deepEqual(lista(p),['papel','tinta','imprimir'])
 const otro=plan()
 verificar(otro,'Para imprimir necesito comprar papel y tinta')
 assert.deepEqual(lista(otro),['comprar papel y tinta','imprimir'])
})

test('Relaciones 53 · dependencia transitiva y justificación sin acciones ajenas',()=>{
 const p=plan()
 verificar(p,'Para entrar necesito la llave, que a su vez requiere un pase')
 assert.deepEqual(lista(p),['un pase','la llave','entrar'])
 assert.match(preguntar(p,'Puedo entrar sin el pase').texto,/pase.*llave.*entrar/)
 assert.equal(preguntar(p,'Puedo entrar después de obtener otra cosa'),null)
 const antes=structuredClone(p)
 assert.match(preguntar(p,'Puedo entrar antes de la llave').texto,/No .*llave.*entrar/)
 assert.match(preguntar(p,'Puedo entrar después de la llave').texto,/permiten/)
 assert.deepEqual(p,antes)
})

test('Relaciones 53 · un ciclo con participio conserva el último plan posible',()=>{
 const p=plan()
 verificar(p,'Para entregar el informe necesito imprimir el índice')
 verificar(p,'Para imprimir el índice tengo que repasar el borrador')
 const antes=structuredClone(p)
 const fallo=proponer(p,'Para repasar el borrador necesito haber entregado el informe')
 assert.equal(fallo.evento,'conflicto')
 assert.match(fallo.texto,/ciclo/)
 for(const paso of lista(antes))assert.ok(fallo.texto.includes(paso))
 assert.deepEqual(sinConflicto(p),sinConflicto(antes))
 for(const pregunta of ['¿Se puede cumplir todo?','¿Son compatibles las condiciones?','¿Por dónde empiezo sin saltarme nada?','¿Qué sigue?'])
  assert.equal(preguntar(p,pregunta).texto,fallo.texto)
 verificar(p,'Para repasar el borrador necesito buscar los apuntes')
 assert.equal(p.conflicto,'')
 assert.match(preguntar(p,'¿Son compatibles las condiciones?').texto,/son compatibles/)
})

test('Relaciones 53 · una obligación inicial se opone a la prioridad inversa',()=>{
 const p=plan('llamar a María','escribir a Carlos','revisar la lista')
 verificar(p,'La llamada tiene que ir primero, sí o sí')
 assert.equal(p.enlaces.length,2)
 const antes=structuredClone(p)
 assert.equal(proponer(p,'Es imprescindible que escriba a Carlos antes de llamar a María').evento,'conflicto')
 assert.deepEqual(sinConflicto(p),sinConflicto(antes))
})

test('Relaciones 53 · no se aplican fragmentos válidos de un turno incompatible',()=>{
 const p=plan()
 const x=proponer(p,'Para leer necesito encender la lámpara y para encender la lámpara necesito leer')
 assert.equal(x.evento,'conflicto')
 assert.equal(p.pasos.length,0)
 assert.equal(p.enlaces.length,0)
 assert.match(preguntar(p,'¿Hay alguna forma de respetar ambos requisitos?').texto,/ciclo/)
})

test('Relaciones 53 · respeta hechos, referencias ordinales y datos ajenos al cambio',()=>{
 const p={...plan('medir','cortar','limpiar'),cambiado:3,freno:'lluvia'}
 p.pasos[0].hecho=true
 const antes=structuredClone(p)
 assert.equal(proponer(p,'Antes de lo primero tengo que dibujar').evento,'conflicto')
 assert.deepEqual(sinConflicto(p),sinConflicto(antes))
 verificar(p,'Antes de cortar necesito preparar el banco')
 assert.deepEqual(lista(p),['medir','preparar el banco','cortar','limpiar'])
 assert.equal(p.pasos[0].hecho,true)
 assert.equal(p.cambiado,3)
 assert.equal(p.freno,'lluvia')
})

test('Relaciones 53 · no deduce el objeto entre varias opciones ni añade un noveno paso',()=>{
 const p=plan('lavar la taza','lavar la olla','secar','guardar','barrer','fregar','recoger','terminar')
 const antes=structuredClone(p)
 assert.equal(proponer(p,'Antes de lavar tengo que secar').evento,'duda')
 assert.equal(proponer(p,'Para terminar necesito cenar').evento,'faltan')
 assert.deepEqual(p,antes)
})

test('Relaciones 53 · no convierte hipótesis, cambios libres o temas externos en vínculos',()=>{
 const p=plan()
 verificar(p,'Para dibujar necesito una hoja')
 const antes=structuredClone(p)
 for(const frase of [
  'Si llueve, entonces salgo después de comer','Mejor pon la hoja antes de dibujar',
  'Prefiero dibujar antes de dormir','Pasa lo primero después de lo último',
  'Primero comer y luego descansar','Quiero una taza de café','¿Qué necesito para viajar?'
 ])assert.equal(proponer(p,frase),null,frase)
 for(const frase of ['¿Qué es un ciclo?','¿Hay alguna forma de leer más rápido?','¿Qué necesito para estudiar química?'])
  assert.equal(preguntar(p,frase),null,frase)
 assert.deepEqual(p,antes)
})

test('Relaciones 53 · grafos de dos a ocho pasos, aristas repetidas y ciclos de cualquier longitud',()=>{
 const textos=['medir','dibujar','recortar','pegar','secar','pintar','empaquetar','entregar']
 for(let n=2;n<=8;n++){
  const p=plan(...textos.slice(0,n).reverse())
  for(let i=1;i<n;i++){
   const orden='Antes de '+textos[i]+' tengo que '+textos[i-1]
   verificar(p,orden)
   verificar(p,orden)
   assert.equal(p.enlaces.length,i)
  }
  assert.deepEqual(lista(p),textos.slice(0,n))
  const antes=structuredClone(p)
  for(let i=0;i<n;i++){
   const x=proponer(p,'Para '+textos[i]+' necesito '+textos[n-1])
   assert.equal(x.evento,'conflicto')
   assert.deepEqual(sinConflicto(p),sinConflicto(antes))
  }
 }
})

test('Relaciones 53 · 4000 combinaciones reproducibles frente al cierre transitivo independiente',()=>{
 const nombres=['pesar','llenar','calcular','atar','preparar','firmar','programar','medir']
 let semilla=71
 const elegir=n=>((semilla=(Math.imul(semilla,1664525)+1013904223)>>>0)>>>8)%n
 for(let prueba=0;prueba<100;prueba++){
  const n=2+elegir(7),p=plan(...nombres.slice(0,n))
  const exige=Array.from({length:n},()=>Array(n).fill(false))
  for(let ronda=0;ronda<40;ronda++){
   const i=elegir(n),j=elegir(n),a=nombres[i],b=nombres[j]
   const frase=['Antes de '+b+' tengo que '+a,'Después de '+a+' voy a '+b,
    'Para '+b+' debo '+a,'No puedo '+b+' sin '+a][elegir(4)]
   if(i===j||exige[j][i]){
    const antes=structuredClone(sinConflicto(p))
    assert.equal(proponer(p,frase).evento,'conflicto',frase)
    assert.deepEqual(sinConflicto(p),antes)
    continue
   }
   verificar(p,frase)
   exige[i][j]=true
   // El oráculo usa Floyd–Warshall, sin compartir el recorrido del motor.
   for(let k=0;k<n;k++)for(let x=0;x<n;x++)for(let y=0;y<n;y++)
    exige[x][y]||=exige[x][k]&&exige[k][y]
   const orden=lista(p)
   assert.equal(orden.length,n)
   for(let x=0;x<n;x++)for(let y=0;y<n;y++)if(exige[x][y])
    assert.ok(orden.indexOf(nombres[x])<orden.indexOf(nombres[y]),frase)
  }
 }
})

test('Relaciones 53 · distingue quién debe actuar cuando se repite el mismo verbo',()=>{
 const p=plan()
 verificar(p,'No puedo presentar la solicitud hasta que la firme Ana')
 verificar(p,'Julia no puede firmarla hasta que yo la presente')
 assert.equal(p.pasos.length,3)
 const antes=structuredClone(p)
 const ciclo=proponer(p,'Ana no puede firmarla hasta que yo la presente')
 assert.equal(ciclo.evento,'conflicto')
 assert.match(ciclo.texto,/Ana/)
 assert.doesNotMatch(ciclo.texto,/Julia/)
 assert.deepEqual(sinConflicto(p),sinConflicto(antes))
 assert.equal(preguntar(p,'¿Por qué paso puedo empezar si mantengo los requisitos?').texto,ciclo.texto)
})

test('Relaciones 53 · contrae artículos y conserva la obligación entre dos nombres de actividad',()=>{
 const p=plan()
 verificar(p,'La lectura debe ir antes del debate')
 const x=proponer(p,'El debate debe ir antes de la lectura. Hay que cumplir ambas reglas')
 assert.equal(x.evento,'conflicto')
 assert.equal(preguntar(p,'¿Se puede organizar así?').texto,x.texto)
 assert.deepEqual(lista(p),['La lectura','el debate'])
 assert.equal(proponer(plan(),'Windows depende de QRAM. Laplace depende de QRAM'),null)
})

test('Relaciones 53 · una condición puede retomar el resultado del paso anterior',()=>{
 const p=plan()
 verificar(p,'Primero tengo que pedir permiso para poder abrir la puerta')
 verificar(p,'Solo cuando esté abierta podré sacar la bici')
 assert.deepEqual(lista(p),['pedir permiso','abrir la puerta','sacar la bici'])
 const x=preguntar(p,'¿Qué necesito hacer justo antes de sacar la bici?')
 assert.match(x.texto,/abrir la puerta/)
 assert.doesNotMatch(x.texto,/pedir permiso/)
 const q=plan()
 verificar(q,'Quiero pintar el salón, pero eso depende de que antes deje secar la pared')
 assert.match(preguntar(q,'¿Qué paso es necesario antes de pintar?').texto,/secar la pared/)
})
