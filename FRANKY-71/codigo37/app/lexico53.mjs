// Morfología de acciones del plan. Los índices siempre se refieren a la lista
// recibida. Nunca se usa el orden de la lista para desempatar una referencia.
const normal=t=>t.normalize('NFC').toLowerCase().replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)])
const palabras=t=>normal(t).match(/[a-zñ0-9]+/g)??[]
const conjunto=t=>new Set(t.split(/\s+/))
const articulo=/^(?:el|la|lo|los|las|un|una|unos|unas|mi|mis|tu|tus|su|sus|nuestro|nuestra|nuestros|nuestras|ese|esa|esos|esas|este|esta|estos|estas)$/
const particula=/^(?:a|al|de|del|con|en|por|para|hacia|desde|hasta|entre|y|e)$/
const pronombre=/^(?:me|te|se|le|les|nos|os|la|lo|las|los)$/
const directo=/^(?:la|lo|las|los)$/
const infinitivo=/^(ir|[a-zñ]+(?:ar|er|ir))(me|te|se|le|les|nos|os)?(lo|la|los|las)?$/
const noInf=conjunto('ayer anteayer mujer taller hogar lugar mar escolar familiar particular cualquier primer tercer alquiler')
const genero={el:'lo',un:'lo',una:'la',la:'la',las:'las',unas:'las',los:'los',unos:'los',este:'lo',esta:'la',estos:'los',estas:'las'}
const singular=w=>w.length>3&&/[aeiou]s$/.test(w)?w.slice(0,-1):w

// Cada verbo aporta su presente, pretérito, participio, futuro y subjuntivo.
// Las excepciones incluyen familias con prefijo (rehice, propuse, devuelto).
const excepciones=new Map(Object.entries({
 ir:'voy fui ido ire vaya',ser:'soy fui sido sere sea',dar:'doy di dado dare de',ver:'veo vi visto vere vea',
 estar:'estoy estuve estado estare este',andar:'ando anduve',hacer:'hago hice hecho hare haga',
 decir:'digo dije dicho dire diga',traer:'traigo traje',poner:'pongo puse puesto pondre ponga',
 tener:'tengo tuve tenido tendre tenga',venir:'vengo vine venido vendre venga',salir:'salgo sali salido saldre salga',
 abrir:'abro abri abierto',cubrir:'cubro cubri cubierto',volver:'vuelvo volvi vuelto',escribir:'escribo escribi escrito',
 resolver:'resuelvo resolvi resuelto',romper:'rompo rompi roto',morir:'muero mori muerto',
 saber:'se supe sabido sabre sepa',poder:'puedo pude podido podre pueda',querer:'quiero quise querido querre quiera',
 caber:'quepo cupe cabido cabre quepa',caer:'caigo',oir:'oigo',conocer:'conozco',imprimir:'imprimo imprimi impreso',
 freir:'frio frei frito',prever:'preveo previ previsto',satisfacer:'satisfago satisfice satisfecho satisfare satisfaga',
 reir:'rio',jugar:'juego',elegir:'elijo',seguir:'sigo',pedir:'pido',medir:'mido',servir:'sirvo',vestir:'visto',
 dormir:'duermo',contar:'cuento',mover:'muevo',entender:'entiendo',empezar:'empiezo',pensar:'pienso',
 cerrar:'cierro',regar:'riego',fregar:'friego',tender:'tiendo',colgar:'cuelgo',probar:'pruebo',tostar:'tuesto',
 preferir:'prefiero',repetir:'repito',sentir:'siento',sentar:'siento',despertar:'despierto',encontrar:'encuentro',
 comenzar:'comienzo',corregir:'corrijo',perder:'pierdo',hervir:'hiervo',acordar:'acuerdo',encender:'enciendo',
 mostrar:'muestro',recordar:'recuerdo',costar:'cuesto',devolver:'devuelvo devolvi devuelto'
}))
function formas(v){
 const r=v.slice(0,-2),ar=v.endsWith('ar')
 const prefijo=v.match(/^(.+?)(hacer|poner|tener|venir|decir|traer|abrir|cubrir|volver|escribir|resolver|seguir|conocer|pedir|vestir|tender)$/)
 const irr=(excepciones.get(v)??'').split(' ')
 if(!irr[0]&&prefijo)return formas(prefijo[2]).map(f=>prefijo[1]+f)
 const base=r.replace(/c$/,'qu').replace(/g$/,'gu').replace(/z$/,'c')
 const pres=irr[0]||(v.endsWith('ducir')?r.slice(0,-1)+'zco':v.endsWith('uir')&&!v.endsWith('guir')?r+'yo':ar?r+'o':r.replace(/g$/,'j').replace(/c$/,'z')+'o')
 return [pres,irr[1]||(ar?base+'e':v.endsWith('ducir')?r.slice(0,-1)+'je':r+'i'),
  irr[2]||r+(ar?'ado':'ido'),irr[3]||v+'e',irr[4]||(ar?pres.slice(0,-1).replace(/c$/,'qu').replace(/g$/,'gu').replace(/z$/,'c')+'e':pres.slice(0,-1)+'a')]
}

// Los sustantivos de acción irregulares no se deducen eliminando la última
// vocal de cualquier nombre. La derivación regular se contrasta con el plan.
const nombres=new Map(Object.entries({
 compra:'comprar',venta:'vender',llamada:'llamar',reserva:'reservar',visita:'visitar',entrega:'entregar',
 salida:'salir',llegada:'llegar',ida:'ir',vuelta:'volver',pago:'pagar',envio:'enviar',recogida:'recoger',
 entrada:'entrar',lectura:'leer',escritura:'escribir',firma:'firmar',limpieza:'limpiar',busqueda:'buscar',
 revision:'revisar',eleccion:'elegir',medicion:'medir',impresion:'imprimir',cierre:'cerrar',apertura:'abrir',
 ensayo:'ensayar',viaje:'viajar',traslado:'trasladar',cambio:'cambiar',inicio:'iniciar',arreglo:'arreglar',
 preparacion:'preparar',organizacion:'organizar',construccion:'construir',carga:'cargar',descarga:'descargar',
 montaje:'montar',retirada:'retirar',prueba:'probar',registro:'registrar',devolucion:'devolver',corte:'cortar'
}))
const verbos=conjunto(`acabar acampar acceder aceptar acompañar acordar ajustar alimentar alistar alquilar anotar apagar
aprender archivar armar arreglar asistir atraer avanzar averiguar ayudar añadir bailar bajar barrer
batir beber borrar buscar calcular cambiar caminar cancelar cansar cantar cargar celebrar cenar
cepillar cerrar cocinar coger colgar colocar comenzar comer compartir completar comprar comprobar
conducir conectar confirmar conocer conseguir conservar construir consultar contar contestar continuar
convenir coordinar copiar corregir correr cortar coser crear cruzar cuidar cumplir decidir dejar
depositar desarmar desarrollar desayunar descansar descargar describir deshacer despertar dibujar
diseñar distribuir doblar duchar editar elegir empacar empujar encargar encender encontrar ensayar
enseñar entrar entregar entrenar enviar envolver escanear escuchar esperar estudiar evaluar explicar
extender finalizar firmar grabar guardar hablar hervir hornear imaginar imprimir inflar informar
instalar intentar investigar ir jugar juntar lavar leer levantar limar limpiar llamar llegar llenar
llevar mandar mantener marcar mezclar mirar montar mover nadar navegar necesitar observar obtener
ocultar ordenar organizar pagar parar pasar pasear patinar pedir pegar pellizcar perder pesar pescar
pintar planchar planificar plantar practicar preparar presupuestar probar programar proponer proteger
publicar quitar raspar realizar recibir recoger recortar redactar regar regresar rehacer renovar
reparar repartir repetir reservar responder retirar retocar reunir revisar sacar salir saludar secar
seguir seleccionar separar subir sustituir terminar tocar tomar trabajar traducir traer transformar
transportar unir usar utilizar vaciar vender verificar viajar visitar volver zarpar`)
const flexiones=new Map(),pasados=new Map(),participios=new Map(),futuros=new Set()
function registrar(v){
 const [pres,pas,part,fut,sub]=formas(v)
 for(const f of [v,pres,pas,part,fut,sub])if(!flexiones.has(f))flexiones.set(f,v)
 pasados.set(pas,v)
 futuros.add(fut)
 for(const sufijo of ['o','a','os','as'])participios.set(part.slice(0,-1)+sufijo,v)
}
for(const v of [...excepciones.keys(),...verbos,...nombres.values()])registrar(v)
pasados.set('fui','ir')
participios.set('imprimido','imprimir')
participios.set('freido','freir')

function limpiar(texto){
 if(typeof texto!=='string'||texto.length>1200)return []
 let f=palabras(texto).join(' ')
 for(let i=0;i<4;i++)f=f.replace(/^(?:yo|ya|ahora|hoy|ayer|luego|primero|despues|antes|al final|por ultimo|tambien|por fin|tengo que|hay que|voy a|vamos a|debo|quiero|necesito|poder|haber|he|se ha|se han|lo de|lo del|el paso de|la tarea de|la accion de) /,'')
 f=f.replace(/ (?:justo antes|antes|despues|primero|al final)$/,'')
 return f?f.split(' '):[]
}
function analizar(texto){
 const tokens=limpiar(texto)
 let i=0,verbo='',clitico='',indirecto='',nominal=false
 if(tokens[0]==='a'&&infinitivo.test(tokens[1]))i++
 // «La guardo» lleva pronombre. «La caja» lleva determinante.
 let j=i
 while(j<i+2&&pronombre.test(tokens[j]))j++
 const perfecto=tokens[j]==='he'
 const pos=j+(perfecto?1:0)
 const finita=flexiones.has(tokens[pos])&&!participios.has(tokens[pos])||tokens[pos]==='visto'
 if(j>i&&(finita||perfecto&&participios.has(tokens[pos]))&&!nombres.has(singular(tokens[pos]))){
  for(const c of tokens.slice(i,j))if(directo.test(c))clitico=c
  else indirecto=c
  i=pos
 }
 const nombre=articulo.test(tokens[i])||/^(?:a|al|del|de)$/.test(tokens[i])
 if(nombre)while(articulo.test(tokens[i])||/^(?:a|al|del|de)$/.test(tokens[i]))i++
 const p=tokens[i]??'',inf=p.match(infinitivo)
 const nom=nombres.get(singular(p))
 if(nom&&(nombre||!flexiones.has(p)||tokens.length===i+1)){
  verbo=nom
  nominal=true
 }else if(!nombre){
  if(inf&&!noInf.has(p)&&!flexiones.has(p)){
   verbo=inf[1]
   indirecto=inf[2]||indirecto
   clitico=inf[3]||clitico
  }else{
   verbo=flexiones.get(p)??participios.get(p)??''
   if(p==='visto'&&!/\b(?:he|haber|ha|han)\s+visto\b/iu.test(texto))verbo='vestir'
   // «Lijaré» y «lijo el ...» también funcionan sin diccionario.
   if(!verbo&&/^(?:[a-zñ]+(?:ar|er|ir)|ir)e$/.test(p))verbo=p.slice(0,-1)
   if(!verbo&&p.length>3&&p.endsWith('o')&&articulo.test(tokens[i+1]))verbo=p.slice(0,-1)+'ar'
  }
 }
 const resto=tokens.slice(i+(verbo?1:0))
 const objetos=resto.filter(w=>!particula.test(w)&&!articulo.test(w))
 return {verbo,objetos,lema:[verbo,...objetos].filter(Boolean).join(' '),nominal,p,clitico,indirecto,
  genero:clitico||(Object.hasOwn(genero,resto[0])?genero[resto[0]]:''),tokens}
}
export function accion53(texto){
 const {verbo,objetos,lema}=analizar(texto)
 return {verbo,objetos,lema}
}

function derivado(v,n){
 if(!v||!n)return false
 const raiz=v.slice(0,-2)
 return raiz.length>=3&&['a','o','e','ado','ada','ido','ida','aje','acion','icion','amiento','imiento'].some(s=>raiz+s===n)
}
function incluye(objetos,buscados){
 let i=0
 for(const b of buscados){
  while(i<objetos.length&&objetos[i]!==b)i++
  if(i===objetos.length)return false
  i++
 }
 return true
}
function coincide(q,x){
 if(!q.lema||!x.lema)return false
 if(q.clitico&&x.genero&&q.clitico!==x.genero)return false
 if(q.indirecto&&q.indirecto.replace(/^se$/,'me')!==x.indirecto.replace(/^se$/,'me')&&
    !(q.indirecto==='se'&&q.clitico&&/^les?$/.test(x.indirecto)))return false
 // Las palabras del objeto tienen que estar y respetar su orden, incluso
 // cuando el nombre se parece a un verbo («Leo», «Marco», «Luz»).
 if(!q.verbo){
  if(incluye(x.objetos,q.objetos))return true
  if(!x.verbo)return false
  return (formas(x.verbo).includes(q.p)||derivado(x.verbo,q.p))&&incluye(x.objetos,q.objetos.slice(1))
 }
 if(q.nominal&&incluye(x.objetos,[q.p,...q.objetos]))return true
 if(q.verbo!==x.verbo){
  if(q.tokens.length===1&&incluye(x.objetos,q.tokens))return true
  // Una visita a un lugar puede haberse expresado como «ir a ...».
  if(q.nominal&&q.verbo==='visitar'&&(!x.verbo||x.verbo==='ir')&&q.objetos.length)return incluye(x.objetos,q.objetos)
  return false
 }
 return incluye(x.objetos,q.objetos)
}
export function indice53(ref,textos){
 if(!Array.isArray(textos)||textos.length>64)return -1
 const q=analizar(ref)
 let unico=-1
 for(let i=0;i<textos.length;i++)if(coincide(q,analizar(textos[i]))){
  if(unico!==-1)return -1
  unico=i
 }
 return unico
}

// A diferencia de una referencia, una afirmación de fin necesita evidencia
// gramatical de pasado o resultado. Un infinitivo solo nunca basta.
const reserva=/\b(?:no|nunca|tampoco|ni|sin|jamas|si|cuando|apenas|aun|todavia|casi|quizas?|creo|dudo|parece|ojala|posiblemente|tal vez|aunque|pero|salvo|excepto|antes de|despues de|en caso de|supongo|imagina|pensaba|podria|quisiera|quiero|intent[eoa]|intentado|tratado|trate|pense|pensado|pretendo|decidi|decidido|quise|querido|puedo|debo|necesito|voy a|vamos a|acaso|falta|pendiente|manana|mañana|deberia|que|como|donde|por que|y|o)\b/
const terminado=/^(?:hech[oa]s?|list[oa]s?|terminad[oa]s?|acabad[oa]s?|completad[oa]s?|finalizad[oa]s?)$/
function participio(w,textos){
 if(participios.has(w))return participios.get(w)
 const base=w.replace(/([ia]d)[oa]s?$/,'$1o')
 for(const t of textos){
  const v=analizar(t).verbo
  if(v&&formas(v)[2]===base)return v
 }
 return ''
}
function pasado(w,textos){
 if(pasados.has(w))return pasados.get(w)
 for(const t of textos){
  const v=analizar(t).verbo
  if(v&&formas(v)[1]===w)return v
 }
 return ''
}
function fin(v,obj,textos){
 const t=obj.join(' ')
 if(/^(?:terminar|acabar|completar|finalizar)$/.test(v)&&obj.length)return indice53(t.replace(/^de /,''),textos)
 const i=indice53(v+' '+t,textos)
 if(i===-1&&v==='hacer'&&analizar(t).nominal)return indice53(t,textos)
 return i
}
export function cierre53(texto,textos){
 if(typeof texto!=='string'||texto.length>1200||!Array.isArray(textos)||textos.length>64||/[?¿;:"'«»“”\r\n]/u.test(texto))return null
 const original=texto.trim().replace(/^¡/,'').replace(/[.!…]+$/,'')
 if(/[.!…]|,(?! )/.test(original))return null
 const t=palabras(original).join(' ')
 if(!t||reserva.test(t))return null
 const f=t.replace(/^(?:(?:yo|ya|por fin|hoy|ayer|tambien|finalmente) )+/,'')
 const tokens=f.split(' ')
 // «La ventana ya está abierta», «ya quedaron enviados los archivos»,
 // «ya tengo terminada la revisión». Se conserva el sujeto como objeto.
 const estado=tokens.findLastIndex(w=>/^(?:esta|estan|quedo|quedaron|tengo|fue|fueron)$/.test(w))
 if(estado>=0){
  const antes=tokens.slice(0,estado).filter(w=>w!=='ya')
  const resto=tokens.slice(estado+1).filter(w=>w!=='ya')
  for(const k of [0,resto.length-1]){
   const w=resto[k]
   if(!w)continue
   const v=participio(w,textos)
   if(!v&&!terminado.test(w))continue
   const sujeto=[...antes,...resto.filter((_,i)=>i!==k)]
   if(terminado.test(w))return indice53(sujeto.join(' '),textos)
   return fin(v,sujeto,textos)
  }
  return null
 }
 if(terminado.test(f))return -1
 if(/^se (?:ha|han) /.test(f)){
  const v=participio(tokens[2],textos)
  return v?fin(v,tokens.slice(3),textos):null
 }
 if(/^(?:acabo|termine|acabe) de /.test(f))return indice53(f.replace(/^\w+ de /,''),textos)
 const prefijo=[]
 while(prefijo.length<2&&pronombre.test(tokens[0]))prefijo.push(tokens.shift())
 const perfecto=tokens[0]==='he'
 if(perfecto)tokens.shift()
 const w=tokens.shift()
 if(!w||futuros.has(w))return null
 const v=perfecto?participio(w,textos):pasado(w,textos)
 if(!v)return null
 // Sin un marcador de pasado, «prepare el café» puede ser una orden.
 if(!perfecto&&w.endsWith('e')&&formas(v)[4]===w&&!/\b(?:ya|ayer|por fin)\b/.test(t)){
  const originalVerbo=original.normalize('NFC').match(/[\p{L}0-9]+/gu)?.find(s=>normal(s)===w)
  if(!/é$/iu.test(originalVerbo))return null
 }
 if(/^(?:una?|uno)$/.test(tokens[0])&&tokens[1]==='de')return -1
 if(prefijo.length){
  if(v==='hacer'&&!tokens.length)return -1
  return indice53(v+prefijo.join('')+' '+tokens.join(' '),textos)
 }
 return fin(v,tokens,textos)
}
