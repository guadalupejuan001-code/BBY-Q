// Análisis simbólico de una proposición en español. El vocabulario está
// ligado a predicados, no a parejas de frases, personas u objetos concretos.
// Ante dos análisis incompatibles el resultado queda sin determinar.
const limpiar=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ')
const min=s=>s.toLowerCase()
const doble=s=>min(s).replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0])
const palabras=s=>s?s.split(' '):[]
const unir=v=>v.filter(Boolean).join(' ')
const sinArticulo=s=>min(s).replace(/^(?:el|la|las|los) /u,'')
const igual=(a,b)=>sinArticulo(a)===sinArticulo(b)
const plural=t=>t+'n'
const verbos=new Map(),participios=new Map(),infinitivos=new Map(),continuos=new Map()
const flexion=(accion,tipo,lista)=>{
 for(const fila of lista.split(';')){
  const [v,pres,pas,part,fut,ger]=fila.trim().split(' ')
  const base={accion,tipo},r=v.slice(0,-2),a=v.endsWith('ar')
  const raiz=fut||v
  const insertar=(forma,tiempo,aspecto='simple')=>verbos.set(forma,{...base,tiempo,aspecto})
  const par=(f,g,t,aspecto)=>{insertar(f,t,aspecto);insertar(g,t,aspecto)}
  const [s,pl]=(pres||r+(a?'a':'e')).split('/')
  par(s,pl||plural(s),'presente')
  const [p,pp]=(pas||r+(a?'ó':'ió')).split('/')
  par(p,pp||r+(a?'aron':'ieron'),'pasado')
  const imp=r+(a?'aba':'ía')
  par(imp,plural(imp),'pasado','habitual')
  par(raiz+'á',raiz+'án','futuro')
  par(raiz+'ía',raiz+'ían','condicional')
  const participio=part||r+(a?'ado':'ido')
  for(const fin of ['o','a','os','as'])participios.set(participio.slice(0,-1)+fin,base)
  infinitivos.set(v,base)
  continuos.set(ger||r+(a?'ando':'iendo'),base)
 }
}
// Tipo de construcción. Una recepción completa invierte los participantes.
// Un envío puede no haber llegado y se distingue de una entrega.
flexion('entregar','a','entregar;dar da dio/dieron;ceder')
flexion('entregar','de','recibir recibe recibió')
flexion('enviar','a','enviar envía envió;mandar;remitir')
flexion('prestar','a','prestar')
flexion('conceder','a','conceder;otorgar')
flexion('regalar','a','regalar;obsequiar')
flexion('donar','a','donar')
flexion('devolver','a','devolver devuelve devolvió devuelto;retornar;restituir restituye restituyó/restituyeron')
flexion('vender','a','vender')
flexion('vender','compra','comprar;adquirir adquiere')
flexion('mostrar','a','mostrar muestra')
flexion('ofrecer','a','ofrecer')
flexion('asignar','a','asignar;adjudicar')
flexion('explicar','a','explicar')
flexion('contar','a','contar cuenta;narrar')
flexion('escribir','a','escribir escribe escribió escrito;redactar')
flexion('llevar','a','llevar;transportar;trasladar')
flexion('reparar','obj','reparar;arreglar;recomponer recompone recompuso/recompusieron recompuesto')
flexion('crear','obj','crear;generar')
flexion('construir','obj','construir construye construyó/construyeron construido construir construyendo;fabricar;edificar')
flexion('examinar','obj','examinar;inspeccionar')
flexion('utilizar','obj','utilizar;usar;emplear')
flexion('borrar','obj','borrar;eliminar;suprimir')
flexion('guardar','obj','guardar;almacenar')
flexion('resolver','obj','resolver resuelve resolvió resuelto;solucionar')
flexion('finalizar','obj','finalizar;terminar;completar;concluir concluye concluyó/concluyeron')
flexion('iniciar','obj','iniciar;empezar empieza;comenzar comienza')
flexion('abrir','obj','abrir abre abrió abierto')
flexion('cerrar','obj','cerrar cierra')
flexion('encender','obj','encender enciende;prender')
flexion('apagar','obj','apagar')
flexion('reducir','obj','reducir reduce redujo/redujeron;disminuir disminuye disminuyó/disminuyeron')
flexion('aumentar','obj','aumentar;incrementar')
flexion('poner','en','poner pone puso/pusieron puesto pondr;colocar;situar sitúa situó')
flexion('ver','persona','ver ve vio/vieron visto')
flexion('ayudar','persona','ayudar;auxiliar')
flexion('saludar','persona','saludar')
flexion('conocer','persona','conocer')
flexion('visitar','persona','visitar')
flexion('llamar','persona','llamar')
flexion('invitar','persona','invitar')
flexion('seguir','persona','seguir sigue siguió/siguieron')
flexion('buscar','persona','buscar')
flexion('hallar','persona','encontrar encuentra;hallar')
flexion('suministrar','a','suministrar;proporcionar')
flexion('rescatar','persona','rescatar;salvar')
flexion('elegir','obj','elegir elige eligió/eligieron;seleccionar')
flexion('leer','obj','leer lee leyó/leyeron leído leer leyendo')
flexion('hacer','obj','hacer hace hizo/hicieron hecho har;realizar')
flexion('romper','obj','romper rompe rompió roto')
flexion('medir','obj','medir mide midió/midieron')
flexion('durar','obj','durar')
flexion('tardar','obj','tardar;demorar')
flexion('ganar','obj','ganar')
flexion('perder','obj','perder pierde')
flexion('aprender','obj','aprender')
flexion('detener','obj','detener detiene detuvo/detuvieron detenido detendr;parar')
flexion('tener','obj','tener tiene tuvo/tuvieron tenido tendr')
flexion('probar','obj','probar prueba')
flexion('contener','obj','contener contiene contuvo/contuvieron contenido contendr')
flexion('obtener','obj','obtener obtiene obtuvo/obtuvieron obtenido obtendr;conseguir consigue consiguió/consiguieron')
flexion('escuchar','persona','escuchar')
flexion('recordar','obj','recordar recuerda')
flexion('olvidar','obj','olvidar')
flexion('dejar','en','dejar;depositar')
flexion('repetir','obj','repetir repite repitió/repitieron')
flexion('repartir','a','repartir;distribuir distribuye distribuyó/distribuyeron')
flexion('describir','obj','describir describe describió descrito')
flexion('reconstruir','obj','reconstruir reconstruye reconstruyó/reconstruyeron reconstruido reconstruir reconstruyendo')
flexion('cubrir','obj','cubrir cubre cubrió cubierto')
flexion('pedir','a','pedir pide pidió/pidieron;solicitar')
flexion('enseñar','a','enseñar')
flexion('correr','obj','correr;recorrer')
flexion('fallar','solo','fallar')
flexion('funcionar','solo','funcionar')
const regulares=
 'abandonar aceptar aclarar activar actualizar admirar adoptar alcanzar ampliar' +
 ' analizar aprobar archivar asumir bajar beber calcular calibrar cambiar' +
 ' cancelar capturar cargar clasificar clonar cocinar comentar comer comparar comprobar' +
 ' conectar configurar conservar contabilizar coordinar copiar corregir cortar cuidar decorar' +
 ' definir desactivar desarrollar descargar descifrar desconectar descubrir desinstalar desmontar desplazar' +
 ' detectar dibujar diseñar duplicar ejecutar elaborar empeorar empujar ensamblar escoger' +
 ' esconder esculpir estudiar evaluar exhibir extraer extrañar firmar fotografiar' +
 ' fusionar grabar iluminar impulsar instalar interpretar inventar investigar' +
 ' lavar limitar limpiar localizar meditar mejorar mencionar mezclar modelar modificar' +
 ' mover necesitar observar ocultar operar optimizar ordenar organizar pasar perforar' +
 ' pesar pintar plantar practicar preparar procesar proteger publicar pulir quemar' +
 ' rechazar recoger reconocer recopilar recuperar reemplazar registrar reiniciar' +
 ' reinventar relacionar reordenar respetar revisar sacar saltar separar' +
 ' simular subir subrayar superar suspender tirar tomar transformar validar vencer' +
 ' verificar'
for(const v of palabras(regulares)){
 flexion(v,'obj',({comprobar:'comprobar comprueba',corregir:'corregir corrige corrigió/corrigieron',mover:'mover mueve',descubrir:'descubrir descubre descubrió descubierto',extraer:'extraer extrae extrajo/extrajeron extraído'})[v]||v)
}
// Las tildes se conservan en entidades y cantidades. En una flexión sin
// tilde se rechaza una lectura ambigua, p. ej. entrega o entregará.
const variantes=new Map()
for(const [v,f] of verbos){
 const k=doble(v),previo=variantes.get(k)
 variantes.set(k,previo===undefined?f:null)
}
function buscar(s){
 const v=min(s)
 return verbos.get(v)??variantes.get(doble(v))??null
}
const auxiliares=new Map()
for(const [t,p,h,f,i] of [
 ['presente','es son','ha han','va van','está están'],
 ['pasado','fue fueron','había habían','iba iban','estaba estaban'],
 ['futuro','será serán','habrá habrán','irá irán','estará estarán'],
 ['condicional','sería serían','habría habrían','iría irían','estaría estarían']
]){
 for(const [clase,formas] of [['pasiva',p],['perfecto',h],['futuro',f],['curso',i]])
  for(const forma of palabras(formas))auxiliares.set(forma,{clase,t})
}
for(const forma of ['era','eran'])auxiliares.set(forma,{clase:'pasiva',t:'pasado',aspecto:'habitual'})
const modales=new Map([
 ['puede','posible'],['pueden','posible'],['podría','posible'],['podrían','posible'],
 ['planea','intencion'],['quiere','intencion'],['quieren','intencion'],['planean','intencion'],
 ['pretende','intencion'],['intenta','intencion'],['piensa','intencion'],['desea','intencion'],
 ['debe','obligacion'],['deben','obligacion'],['debería','obligacion']
])
function predicado(ws,i){
 const [v,x,y]=ws.slice(i,i+3).map(min),aux=auxiliares.get(v)
 if(['haya','hayan','hubiera','hubieran','hubiese','hubiesen'].includes(v)){
  const pasiva=x==='sido',base=participios.get(pasiva?y:x)
  if(base)return {...base,largo:pasiva?3:2,pasiva,tiempo:'pasado',aspecto:'simple',subjuntivo:true}
 }
 if(modales.get(v)==='posible'&&x==='haber'&&participios.has(y))
  return {...participios.get(y),largo:3,tiempo:'pasado',aspecto:'simple',modalidad:'posible',modal:v+' haber'}
 if(aux){
  let base,aspecto=aux.aspecto||'simple',tiempo=aux.t,pasiva=false,largo=2
  if(aux.clase==='pasiva'){base=participios.get(x);pasiva=true}
  if(aux.clase==='perfecto'){
   pasiva=x==='sido';if(pasiva)largo=3
   base=participios.get(pasiva?y:x)
   if(temporalSimple(v))tiempo='pasado';else aspecto='perfecto'
  }
  if(aux.clase==='futuro'&&x==='a'){tiempo='futuro';base=infinitivos.get(y);largo=3}
  if(aux.clase==='curso'){base=continuos.get(x);aspecto='en curso'}
  if(base)return {...base,largo,pasiva,tiempo,aspecto}
 }
 if(modales.has(v)&&infinitivos.has(x))return {...infinitivos.get(x),tiempo:'indefinido',aspecto:'simple',largo:2,modalidad:modales.get(v),modal:v}
 const f=buscar(v)
 return f?{...f,largo:1}:null
}
const temporalSimple=v=>v==='ha'||v==='han'
const unidades=new Map()
function unidad(d,f,alias){for(const k of alias.split(' '))unidades.set(k,{d,f:BigInt(f)})}
unidad('longitud',1,'mm milimetro milimetros')
unidad('longitud',10,'cm centimetro centimetros')
unidad('longitud',1000,'m metro metros')
unidad('longitud',1000000,'km kilometro kilometros')
unidad('masa',1,'mg miligramo miligramos')
unidad('masa',1000,'g gramo gramos')
unidad('masa',1000000,'kg kilogramo kilogramos kilo kilos')
unidad('volumen',1,'ml mililitro mililitros')
unidad('volumen',1000,'l litro litros')
unidad('tiempo',1,'ms milisegundo milisegundos')
unidad('tiempo',1000,'s segundo segundos seg')
unidad('tiempo',60000,'min minuto minutos')
unidad('tiempo',3600000,'h hora horas')
const cardinales='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' ')
function cantidad(s){
 let [n,u,...resto]=palabras(s)
 if(!n)return null
 const pegado=n.match(/^(\d+(?:[.,]\d+)?)(\p{L}+|%)$/u)
 if(pegado){if(u)resto.unshift(u);n=pegado[1];u=pegado[2]}
 if(/^(un|una)$/i.test(n))n='1'
 if(cardinales.includes(min(n)))n=String(cardinales.indexOf(min(n)))
 if(!/^\d{1,14}(?:[.,]\d{1,8})?$/.test(n))return null
 const [a,b='']=n.split(/[.,]/)
 const m=unidades.get(doble(u||'')),d=m?.d||'conteo'
 const valor=BigInt(a+b.padEnd(8,'0'))*(m?.f||1n)
 return {dimension:d,valor:String(valor),referente:min(unir(m?resto:[u,...resto]))}
}
const pronombres=/^(?:yo|tú|él|ella|ellos|ellas|eso|esto|aquello|ese|esa|éste|ésta|aquél|alguien|nosotros|nosotras|ustedes|nadie|algo|ella misma|él mismo)$/iu
const incompleto=/^(?:el|la|las|los|un|una|unos|unas|de|del|en|para|con|a|por|su|sus|mi|mis|se|le|les|lo|me|te|nos|que|y|o|no|sí|si|al|sobre|esta|este|tu|tuya|sus|cuyo|desde|sin)$/iu
const vago=/^(?:tal vez|al parecer|[a-z]+mente|segun .+|(?:puede|parece|supongo|creo|dijo|afirma) que) /u
function termino(x){
 const t=palabras(x),k=doble(x)
 if(!t.length||t.length>12||x.length>130||incompleto.test(t.at(-1))||
    /^(?:que|si|no|como|desde|a|al|por|para|con|sin|en|de|del|lo|le|les|se|me|te|nos|puede|podria|hay|haber|nunca|ni|segun|quizas?|donde|cuando|antes|despues|entonces|solo|excepto|incluso|casi|seguramente)\b/.test(k)||vago.test(k))return false
 if(/\b(?:no|sin|nunca|porque|cuando|pero|aunque|sino|mientras|ni|siempre|quiza|quizas|probablemente|posiblemente|aparentemente|seguramente|tal vez|a lo mejor|que|quien|ninguna?|alguien|aun|tampoco|ningun|debe|deberia|parece|quiere)\b/.test(k))return false
 return !t.some((w,i)=>i>0&&incompleto.test(t[i-1])&&/^(?:no|le|les)$/i.test(w))
}
function inicial(s,pregunta=false){
 if(typeof s!=='string'||s.length>1200||/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/u.test(s))return null
 let t=limpiar(s)
 if(pregunta)t=t.replace(/^¿/,'').replace(/\?$/,'').trim()
 t=t.replace(/[.!]$/,'').trim()
 if(!t||/[^\p{L}\p{M}\p{N} .,%'’-]/u.test(t)||/\.(?!\d)|(?<!\d)\./u.test(t)||/(?:^| )(?:pero|aunque|porque|si|sino|ni|o|y|entonces|después de que|mientras)(?: |$)/i.test(t))return null
 return t
}
const fechas='(?:anteayer|antier|ayer|hoy|mañana|anoche|ahora|antes|después|esta (?:mañana|tarde|noche|semana)|el (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo|mes pasado|año pasado)|(?:el )?\\d{1,2} de [a-záéíóú]+(?: de \\d{4})?|en \\d{4}|a las? \\d{1,2}(?: (?:horas?|de la (?:mañana|tarde|noche)))?)'
const prefijoFecha=new RegExp('^('+fechas+'),? +','iu'),finalFecha=new RegExp(' +('+fechas+')$','iu')
// El origen de una declaración y el grado de certeza de su contenido
// son independientes. «Según X, tal vez…» no atribuye una certeza a X.
const dudaInicial=/^(tal vez|quizás?|quizas?|acaso|probablemente|posiblemente|aparentemente|presuntamente|supuestamente|a lo mejor|creo que|pienso que|supongo que|parece que|es posible que|puede que|es probable que|sospecho que|me parece que|al parecer|imagino que|se dice que|se rumorea que|no es seguro que|no está claro que|no estoy segur[oa] de que|dudo que|no creo que),? +/iu
const origenInicial=/^(?:seg[uú]n(?: dice| dijo| afirma)?|de acuerdo con|en palabras de|en opini[oó]n de) ([^,]{1,80}), +/iu
const origenFinal=/, +(?:seg[uú]n|de acuerdo con|en palabras de) ([^,]{1,80})$/iu
const declarada=/^([^,]{1,80}?) (dijo|dice|contó|informó|informa|aseguró|asegura|afirmó|afirma|declaró|declara|indicó|indica|comentó|sostuvo|sostiene|cree|piensa|supone|considera|sospecha|opina) que +/iu
const creencia=/^(?:cree|piensa|supone|considera|sospecha|opina)$/u
function encuadre(s){
 let t=s,modalidad='afirmada',fuente='',cuando='',invertir=false,marca='',matiz=''
 for(let j=0;j<4;++j){
  const voz=t.match(origenInicial),final=t.match(origenFinal),declaracion=t.match(declarada)
  const dub=t.match(dudaInicial)
  const neg=t.match(/^(?:no es (?:cierto|verdad) que|es falso que) +/iu)
  if(neg){
   if(invertir||modalidad!=='afirmada')return null
   invertir=true;t=t.slice(neg[0].length);continue
  }
  if(dub){
   if(invertir||modalidad==='posible'||matiz)return null
   if(fuente)matiz=doble(dub[1])
   else{modalidad='posible';marca=doble(dub[1])}
   t=t.slice(dub[0].length);continue
  }
  if(voz||declaracion||final){
   if(modalidad!=='afirmada'||invertir)return null
   const r=voz||declaracion||final
   // La fecha del acto de hablar no determina la fecha del suceso.
   if(!termino(r[1])||prefijoFecha.test(r[1]))return null
   fuente=r[1];marca=doble(r[2]||'según')
   modalidad='referida';t=r===final?t.slice(0,-r[0].length):t.slice(r[0].length)
   continue
  }
  const pref=t.match(prefijoFecha),fin=t.match(finalFecha)
  if(!pref&&!fin)break
  if(cuando)return null
  cuando=min((pref||fin)[1])
  t=pref?t.slice(pref[0].length):t.slice(0,-fin[0].length)
 }
 if(/(?<!\d),|,(?!\d)/.test(t))return null
 return {t,modalidad,fuente,cuando,invertir,marca,matiz}
}
const articulo=/^(?:el|la|los|las|unos?|unas?|mi|mis|su|sus|este|esta|estos|estas|[0-9]+)$/i
const inversa=p=>p.tipo==='de'||p.tipo==='compra'
const preposicion=p=>({a:'a',compra:'a',de:'de',en:'en'})[p.tipo]||''
const prep=w=>({al:'a',del:'de'})[min(w)]||min(w)
const tras=(p,ws)=>unir([/^(al|del)$/i.test(p)?'el':'',...ws])
function argumentos(p,sujeto,ws){
 const enlace=preposicion(p)
 let actor=sujeto,objeto='',otro=''
 if(p.pasiva){
  if(p.tipo==='solo')return null
  objeto=sujeto;actor=''
  for(let i=0;i<ws.length;){
   const k=prep(ws[i])
   if(k!=='por'&&k!==enlace)return null
   let j=i+1
   while(j<ws.length&&prep(ws[j])!=='por'&&prep(ws[j])!==enlace)++j
   const valor=tras(ws[i],ws.slice(i+1,j))
   if(!valor||(k==='por'?actor:otro))return null
   if(k==='por')actor=valor
   else otro=valor
   i=j
  }
 }else if(p.tipo==='solo'){
  if(ws.length)return null
 }else if(!enlace){
  objeto=ws.length&&p.tipo==='persona'&&prep(ws[0])==='a'?tras(ws[0],ws.slice(1)):unir(ws)
 }else{
  let i=ws.findIndex(w=>prep(w)===enlace)
  // «De» también introduce la sustancia de una medida. Evitar atribuir
  // a la propia sustancia el papel de quien entregó la cantidad.
  if(enlace==='de'&&i>0){
   const c=cantidad(unir(ws.slice(0,i)))
   if(c&&c.dimension!=='conteo')i=ws.findIndex((w,j)=>j>i&&prep(w)===enlace)
  }
  if(i<0)objeto=unir(ws)
  else if(i===0){
   // Construcción «le dio a [persona] [artículo] [cosa]».
   const j=ws.findIndex((w,k)=>k>1&&articulo.test(w))
   if(j<0)return null
   otro=tras(ws[0],ws.slice(1,j));objeto=unir(ws.slice(j))
  }else{
   objeto=unir(ws.slice(0,i));otro=tras(ws[i],ws.slice(i+1))
   if(!otro||ws.slice(i+1).some(w=>prep(w)===enlace))return null
  }
 }
 if(p.tipo!=='solo'&&!objeto)return null
 if([actor,objeto,otro].some(v=>v&&!termino(v)))return null
 return inversa(p)?{agente:otro,objeto,destino:actor}:{agente:actor,objeto,destino:otro}
}
function anteriores(ws){
 const x=[...ws]
 const dativo=/^les?$/i.test(x.at(-1))?x.pop():''
 const negado=/^no$/i.test(x.at(-1))
 if(negado||/^sí$/i.test(x.at(-1)))x.pop()
 return {dativo,negado,sujeto:unir(x)}
}
const demostrativo=/^(?:ese|esa|esas|esos|este|esta|estos|estas|aquel|aquellos|aquella|aquellas) /iu
const adverbioDuda=/ (quizás?|quizas?|tal vez|probablemente|posiblemente|aparentemente|supuestamente|presuntamente)$/iu
function estructurar(ctx,ws,i,p){
 let {sujeto,dativo,negado}=anteriores(ws.slice(0,i))
 let resto=ws.slice(i+p.largo)
 const adverbio=sujeto.match(adverbioDuda)
 if(adverbio){
  if(ctx.modalidad==='posible'||ctx.matiz||ctx.invertir||p.modalidad||p.tiempo==='condicional')return null
  const grado=doble(adverbio[1])
  ctx=ctx.fuente?{...ctx,matiz:grado}:{...ctx,modalidad:'posible',marca:grado}
  sujeto=sujeto.slice(0,-adverbio[0].length)
 }
 if(dativo&&!p.pasiva&&p.tipo==='a'&&/^(a|al) /i.test(sujeto)){
  const inicioObjeto=resto.findIndex((w,j)=>j>0&&articulo.test(w))
  if(inicioObjeto<0)return null
  resto=[...resto.slice(inicioObjeto),...palabras(sujeto)]
  sujeto=unir(ws.slice(i+p.largo,i+p.largo+inicioObjeto))
 }
 if(!termino(sujeto)||dativo&&!['a','compra'].includes(p.tipo))return null
 if(ctx.invertir&&(p.modalidad||p.tiempo==='condicional'||p.subjuntivo&&negado))return null
 if(p.modalidad&&ctx.modalidad!=='afirmada'&&(!ctx.fuente||ctx.matiz))return null
 if(p.subjuntivo&&ctx.modalidad==='afirmada'&&!ctx.invertir)return null
 const roles=argumentos(p,sujeto,resto)
 if(!roles)return null
 const {fuente,cuando}=ctx
 const modalidad=ctx.modalidad!=='afirmada'?ctx.modalidad:p.modalidad||(p.tiempo==='condicional'?'hipotetica':'afirmada')
 const matiz=ctx.matiz||(fuente&&(p.modal||(p.subjuntivo?'subjuntivo':'')))
 const pendiente=!!(dativo&&!(inversa(p)?roles.agente:roles.destino))||
  [...Object.values(roles),fuente].some(s=>pronombres.test(s)||/^(?:su|sus|mi|mis|tu|tus|nuestro|nuestra) /iu.test(s))
 const deictico=!pendiente&&!demostrativo.test(fuente)&&Object.values(roles).some(s=>demostrativo.test(s))
 const dependiente=pendiente||deictico||demostrativo.test(fuente)
 return {agente:roles.agente,accion:p.accion,objeto:roles.objeto,destino:roles.destino,
  negado:ctx.invertir!==negado,modalidad,fuente,marca:ctx.marca||p.modal||'',
  ...(matiz?{matiz}:{}),...(deictico?{deictico}:{}),
  tiempo:p.tiempo,aspecto:p.aspecto,cuando,voz:p.pasiva?'pasiva':inversa(p)?'inversa':'activa',
  dependiente,sujeto,verbo:unir(ws.slice(i,i+p.largo))}
}
const locuciones={hizo:'entregó',hicieron:'entregaron',hace:'entrega',hacen:'entregan',hará:'entregará',harán:'entregarán'}
function normalizarLocuciones(s){
 return s.replace(/\b(hizo|hicieron|hace|hacen|hará|harán) entrega (de|del) /iu,
  (_,v,d)=>locuciones[min(v)]+' '+(min(d)==='del'?'el ':''))
}
function preguntaSimple(s){
 return s&&s.replace(/^qui[eé]n (?:fue|es) (?:(?:el|la) que|quien) /iu,'quién ')
  .replace(/^qu[eé] (?:fue|es) lo que /iu,'qué ')
  .replace(/^a qui[eé]n (?:fue|es) (?:al que|a la que|a quien) /iu,'a quién ')
}
export function analizar45(texto){
 const s=inicial(texto),ctx=s&&encuadre(s)
 if(!ctx)return null
 const ws=palabras(normalizarLocuciones(ctx.t))
 if(ws.length>36)return null
 let resultado=null
 for(let i=1;i<ws.length;i++){
  const p=predicado(ws,i)
  if(!p)continue
  const r=estructurar(ctx,ws,i,p)
  if(!r)continue
  if(resultado)return null
  resultado=r
 }
 if(resultado?.fuente)resultado.enunciado=s
 return resultado
}
function analizarDato(s){
 if(typeof s==='string')return analizar45(s)
 if(!s||typeof s!=='object'||typeof s.negado!=='boolean'||!s.accion)return null
 return ['agente','accion','objeto','destino','tiempo','cuando','aspecto','fuente','marca','modalidad'].every(k=>typeof s[k]==='string'&&s[k].length<=150)?s:null
}
function mismo(a,b){
 if(igual(a,b))return true
 const x=cantidad(a),y=cantidad(b)
 return !!(x&&y&&x.dimension===y.dimension&&x.valor===y.valor&&x.referente===y.referente)
}
const nombres={agente:'quién actuó',objeto:'el objeto o la cantidad',destino:'el destinatario o el lugar'}
export function comparar45(izquierda,derecha){
 const a=analizarDato(izquierda),b=analizarDato(derecha)
 const fin=(estado,motivo)=>({estado,motivo,a,b})
 const duda=m=>fin('incierto',m)
 if(!a||!b)return duda('No pude identificar una sola proposición en cada frase.')
 if(a.dependiente||b.dependiente){
  // La equivalencia lingüística de dos descripciones con el mismo
  // demostrativo no nos autoriza a decidir a qué entidad real se refieren.
  if(!a.deictico||!b.deictico||a.negado!==b.negado||a.accion!==b.accion||
    !Object.keys(nombres).every(k=>min(a[k])===min(b[k])))return duda('Hay una referencia sin resolver.')
 }
 if(a.modalidad!==b.modalidad||a.marca!==b.marca||a.matiz!==b.matiz||!igual(a.fuente,b.fuente))
  return duda('Cambia la fuente o el grado de certeza. No puedo tratarlo como el mismo hecho.')
 if(a.accion!==b.accion)return fin('diferente','Cambia la acción.')
 if(a.tiempo!==b.tiempo||a.aspecto!==b.aspecto)return fin('diferente','Cambia el tiempo o el aspecto de la acción.')
 if(a.cuando!==b.cuando){
  if(!a.cuando||!b.cuando)return duda('Solo una frase precisa cuándo ocurrió.')
  return fin('diferente','Cambia la referencia temporal.')
 }
 if(['entregar','vender'].includes(a.accion)){
  const papelesOpuestos=(x,y)=>x.agente&&!x.destino&&y.destino&&!y.agente&&igual(x.agente,y.destino)
  if(papelesOpuestos(a,b)||papelesOpuestos(b,a))return fin('diferente','El mismo participante ocupa papeles opuestos en la transferencia.')
 }
 for(const rol of Object.keys(nombres)){
  if(Boolean(a[rol])!==Boolean(b[rol]))return duda('Falta precisar '+nombres[rol]+' en una frase.')
  if(!mismo(a[rol],b[rol]))return fin('diferente','Cambia '+nombres[rol]+'.')
 }
 if(a.negado===b.negado)return fin('equivalente','Coinciden la acción, los roles, el tiempo, la modalidad y la negación.')
 if(a.modalidad!=='afirmada')return duda('No son dos afirmaciones directas sobre el hecho.')
 if(!a.agente&&a.destino&&a.voz!==b.voz)return duda('No se conoce el origen de la transferencia.')
 return fin('contradiccion','Una frase afirma lo que la otra niega, con los mismos roles y tiempo.')
}
// Se enlaza la incógnita con un papel de la misma proposición. Cada palabra
// añadida a la pregunta debe encajar en un argumento o en el marco temporal.
function coincide(ws,partes){
 if(!partes.length)return !ws.length
 const [[valor,enlace],...resto]=partes
 if(!valor)return false
 if(enlace){
  if(!ws.length||prep(ws[0])!==enlace)return false
  ws=ws.slice(1)
 }
 for(let i=1;i<=ws.length-resto.length;i++)
  if(mismo(unir(ws.slice(0,i)),valor)&&coincide(ws.slice(i),resto))return true
 return false
}
function consultar(r,p,interrogativo,antes,despues){
 const actor=inversa(p)?'destino':'agente',otro=inversa(p)?'agente':'destino'
 const sujeto=p.pasiva?'objeto':actor
 const enlace=preposicion(p)
 let rol=''
 switch(interrogativo){
  case 'quien':rol=sujeto;break
  case 'que':case 'cuanto':rol='objeto';break
  case 'a quien':rol=p.tipo==='persona'?'objeto':enlace==='a'?otro:'';break
  case 'por quien':if(p.pasiva)rol=actor;break
  case 'de quien':if(enlace==='de')rol=otro;break
  case 'donde':if(enlace==='en'||p.accion==='llevar')rol=otro;break
  case 'cuando':rol='cuando';break
 }
 if(interrogativo&&(!rol||!r[rol]))return null
 if(interrogativo==='cuanto'&&!cantidad(r.objeto))return null
 const clitico=/^(lo|la|los|las)$/i.test(antes.at(-1))
 if(clitico&&(rol==='objeto'||!r.objeto||p.pasiva))return null
 if(clitico){
  const articuloObjeto=r.objeto.match(/^(el|la|los|las|un|una|unos|unas) /iu)
  const pronombre={el:'lo',la:'la',los:'los',las:'las',un:'lo',una:'la',unos:'los',unas:'las'}
  if(articuloObjeto&&pronombre[min(articuloObjeto[1])]!==min(antes.at(-1)))return null
  antes=antes.slice(0,-1)
  if(/^se$/i.test(antes.at(-1))&&enlace==='a'&&r[otro])antes=antes.slice(0,-1)
 }
 const x=anteriores(antes)
 if(x.dativo&&!['a','compra'].includes(p.tipo))return null
 if(interrogativo&&x.negado!==r.negado)return null
 if(x.sujeto&&(rol===sujeto||!mismo(x.sujeto,r[sujeto])))return null
 const args=[]
 if(rol!==sujeto&&!x.sujeto)args.push([r[sujeto],''])
 if(!clitico&&!p.pasiva&&rol!=='objeto'&&r.objeto)
  args.push([r.objeto,p.tipo==='persona'&&despues.some(w=>prep(w)==='a')?'a':''])
 const extra=[]
 if(p.pasiva&&rol!==actor&&r[actor])extra.push([r[actor],'por'])
 if(enlace&&rol!==otro&&r[otro])extra.push([r[otro],enlace])
 const formas=[args.concat(extra)]
 if(extra.length&&args.length)formas.push([...args.slice(0,-1),...extra,args.at(-1)])
 if(extra.length===2)formas.push(args.concat(extra.slice().reverse()))
 // De una recepción afirmada con origen conocido sí se sigue la
 // recepción. Una negación limitada a ese origen no autoriza el inverso.
 if(!interrogativo&&!r.negado&&extra.length)formas.push(args)
 if(interrogativo){
  formas.push(args)
  if(!x.sujeto&&args.length&&args[0][0]===r[sujeto]){
   formas.push(args.slice(1),[...args.slice(1),...extra])
   if(args.length>1)formas.push([...args.slice(1),...extra,args[0]])
  }
  if(rol===sujeto)formas.push([],extra)
 }
 if(!formas.some(forma=>coincide(despues,forma)))return null
 if(rol)return r[rol]
 return r.negado===x.negado?'Sí.':'No.'
}
function accionDe(r,s){
 const m=s.match(/^qu[eé] (hizo|hace|hará) (.+)$/iu)
 if(!m||r.negado||r.aspecto!=='simple'||buscar(m[1])?.tiempo!==r.tiempo)return null
 const receptor=r.destino&&igual(m[2],r.destino)
 const accion=receptor?({entregar:'recibir',vender:'comprar'})[r.accion]:r.accion
 if(!receptor&&(!r.agente||!igual(m[2],r.agente)))return null
 const p=infinitivos.get(accion)
 if(!p)return null
 const otro=receptor?r.agente:r.destino
 const objeto=r.objeto.replace(/^(El|La|Los|Las|Un|Una|Unos|Unas) /,min)
 return unir([accion,objeto,otro&&preposicion(p),otro]).replace(/ a el /g,' al ').replace(/ de el /g,' del ')
}
export function responder45(premisa,pregunta){
 const r=analizarDato(premisa),s=preguntaSimple(inicial(pregunta,true))
 if(!r||!s||r.dependiente)return null
 if(r.modalidad!=='afirmada')return null
 const accion=accionDe(r,s)
 if(accion)return accion
 const m=s.match(/^(?:(?:a|por|de) +)?qui[eé]n\b|^(?:qu[eé]|cu[aá]ndo|d[oó]nde|cu[aá]nto)(?= |$)/iu)
 const interrogativo=doble(m?.[0]||'')
 if(m&&s===m[0]){
  if(r.negado)return null
  return ({quien:r.agente,que:r.objeto,'a quien':r.destino,cuando:r.cuando})[interrogativo]||null
 }
 const ctx=encuadre(m?s.slice(m[0].length).trim():s)
 if(!ctx||ctx.invertir||ctx.modalidad!=='afirmada'||ctx.cuando&&ctx.cuando!==r.cuando)return null
 if(r.negado&&r.cuando&&!ctx.cuando&&!interrogativo)return null
 const ws=palabras(normalizarLocuciones(ctx.t))
 if(ws.length>36)return null
 if(!interrogativo){
  const c=comparar45(r,ctx.t+(ctx.cuando?' '+ctx.cuando:''))
  if(c.estado==='equivalente')return 'Sí.'
  if(c.estado==='contradiccion')return 'No.'
  // En preguntas pasivas el sujeto también puede ir entre ser y el participio.
  if(auxiliares.get(min(ws[0]||''))?.clase==='pasiva'){
   const j=ws.findIndex((v,j)=>j>1&&participios.has(min(v)))
   if(j>1&&mismo(unir(ws.slice(1,j)),r.objeto))ws.unshift(...ws.splice(1,j-1))
  }
 }
 for(let i=0;i<ws.length;i++){
  const p=predicado(ws,i)
  if(!p||p.modalidad||p.subjuntivo||p.accion!==r.accion||p.tiempo!==r.tiempo||p.aspecto!==r.aspecto)continue
  const respuesta=consultar(r,p,interrogativo,ws.slice(0,i),ws.slice(i+p.largo))
  if(respuesta)return respuesta
 }
 return null
}

// Consultas sobre lo dicho. La proyección sin fuente se usa exclusivamente
// para comprobar los roles de una pregunta. Nunca se guarda ni se devuelve.
function contenido46(r){
 const {matiz,enunciado,...p}=r
 return {...p,modalidad:'afirmada',marca:'',fuente:''}
}
function relacion46(r,texto){
 if(!texto)return 'misma'
 const z=analizar45(texto)
 if(!z||z.dependiente||z.modalidad!=='afirmada')return null
 const p=contenido46(r)
 const {estado}=comparar45(p,z)
 if(estado==='equivalente')return 'misma'
 if(estado==='contradiccion')return 'opuesta'
 if(estado!=='incierto'||z.cuando&&z.cuando!==p.cuando)return null
 // Preguntas menos específicas solo si se deducen de la proposición.
 const polar=responder45(p,texto)
 return polar==='Sí.'?'misma':polar==='No.'?'opuesta':null
}
const incierto46=r=>!!(r.matiz||creencia.test(r.marca)||r.tiempo==='condicional')
function certeza46(r,relacion,explicita){
 const niega=explicita?relacion==='opuesta':r.negado
 if(r.modalidad==='afirmada')
  return niega?'El relato lo niega.':'El relato lo afirma sin verificación independiente.'
 const falta='No está confirmado. '
 if(r.fuente){
  if(incierto46(r))return falta+'El relato atribuye una conjetura a '+r.fuente+'.'
  return falta+(niega?'El relato atribuye la negación a ':'El relato lo atribuye a ')+r.fuente+'.'
 }
 const clase={posible:'una posibilidad',hipotetica:'una hipótesis',intencion:'una intención',obligacion:'una obligación'}[r.modalidad]
 return clase?falta+'El relato lo presenta como '+clase+'.':null
}
const preguntaOrigen=/^(?:segun quien|cual es (?:su|la) fuente(?: de (?:eso|esta informacion|esa informacion|esa afirmacion|la informacion))?|quien es la fuente|de quien (?:viene|procede) (?:eso|la informacion|esa informacion)|quien (?:lo )?(?:dice|dijo|afirma|afirmo|asegura|aseguro|sostiene|declaro|informo|conto|reporto|cree|piensa|supone|sospecha)(?: eso| esto)?)$/
const origenDe=/^quien (dice|dijo|afirma|afirmo|asegura|aseguro|sostiene|declaro|informo|conto|cree|piensa|supone|sospecha) que (.+)$/
const certezaDe=/^(?:(?:esto |eso )?es (?:esto |eso )?(?:seguro|cierto|verdad|un hecho(?: confirmado)?|solo una posibilidad)|(?:esto |eso )?esta (?:esto |eso )?(?:confirmado|verificado|comprobado)|se (?:sabe(?: con certeza)?|confirmo|ha confirmado|puede confirmar)|(?:que tan )?estas segur[oa] de|hay certeza de)(?: que (.+))?$/
const dudaBreve=/^(?:estas segur[oa]|es fiable|hay certeza|lo sabemos con certeza|que tan seguro es|que tan cierto es|cual es el grado de certeza|con que certeza|que certeza hay|es una posibilidad|hay pruebas|es una conjetura|se puede dar por hecho)$/
export function fuente46(premisa,pregunta){
 // También se admite el signo inicial después del inciso de atribución.
 if(typeof pregunta==='string'&&pregunta.length<=1200)
  pregunta=pregunta.replace(/^((?:seg[uú]n|de acuerdo con|en palabras de) [^,¿?]{1,80}, +)¿/iu,'¿$1')
 const r=analizarDato(premisa),s=preguntaSimple(inicial(pregunta,true))
 if(!r||!s||r.dependiente)return null
 const q=doble(s),certeza=q.match(certezaDe)
 if(certeza||dudaBreve.test(q)){
  const texto=certeza?.[1]?s.slice(-certeza[1].length):''
  const relacion=relacion46(r,texto)
  return relacion?certeza46(r,relacion,!!texto):null
 }
 if(!r.fuente||r.modalidad!=='referida')return null
 const origen=q.match(origenDe)
 if(preguntaOrigen.test(q)||origen){
  const opinion=/^quien (?:lo )?(?:cree|piensa|supone|sospecha)\b/.test(q)
  if(opinion&&!creencia.test(r.marca))return null
  if(!opinion&&incierto46(r)&&/^quien /.test(q)&&!(q==='quien lo dijo'&&!creencia.test(r.marca)))return null
  if(origen&&relacion46(r,s.slice(-origen[2].length))!=='misma')return null
  return r.fuente
 }
 const cita=s.match(/^qu[eé] (dijo|dice|afirm[oó]|afirma|declar[oó]|inform[oó]|cont[oó]|sostiene|cree|piensa|supone) (.+)$/iu)
 if(cita){
  if(creencia.test(doble(cita[1]))!==creencia.test(r.marca))return null
  if(min(cita[2])!==min(r.fuente)||!r.enunciado||inicial(r.enunciado)!==r.enunciado)return null
  const original=analizar45(r.enunciado)
  if(!original||comparar45(original,r).estado!=='equivalente')return null
  return 'En el relato aparece «'+r.enunciado+'».'
 }
 if(incierto46(r))return null
 const autor=s.match(/^lo (?:dijo|dice|afirm[oó]|afirma|sostiene) (.+)$/iu)
 if(autor)return min(autor[1])===min(r.fuente)?'Sí. El relato lo atribuye a '+r.fuente+'.':null
 // La mención explícita de la fuente delimita la consulta y la respuesta.
 const pref=s.match(origenInicial),fin=s.match(origenFinal)||s.match(/ seg[uú]n (.{1,80})$/iu)
 if(!pref&&!fin||pref&&fin||min((pref||fin)[1])!==min(r.fuente))return null
 const contenido=pref?s.slice(pref[0].length):s.slice(0,-fin[0].length)
 const dato=responder45(contenido46(r),contenido)
 return dato?'Según '+r.fuente+', '+dato.replace(/\.$/,'')+'.':null
}
