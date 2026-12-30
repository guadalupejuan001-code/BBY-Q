// Realización en castellano. Se combinan roles semánticos, cláusulas del
// interlocutor y recursos del hilo. Las palabras temáticas sirven de índice,
// no hay una tabla de mensajes con sus respuestas.
import {terminos59,normal59} from './indice59.mjs'
import {cap23,fin23} from './hilo23.mjs'
import {literal73,perspectiva73} from './maticesCharla73.mjs'

// Asunto, dos valores que se pueden contraponer, experiencia concreta y
// coste posible. Se usan también al explicar una opinión o cambiar el foco.
const campos=[
 ['canción disco concierto guitarra batería banda tocar piano ensayo música bailar canto cantar ritmo melodía','la música','una canción que te cambia el ánimo','la técnica de quien toca','los primeros segundos de una canción que reconoces al instante','tocar pendiente de cada error'],
 ['recuerdos infancia nostalgia foto pasado niño niña abuelo abuela olor olvidar memoria','los recuerdos','un detalle que te devuelve a un lugar','la fecha exacta en que ocurrió','el olor de una casa a la que hace años que no vuelves','olvidar cómo sonaba una voz'],
 ['amistad amigos amiga compa plan grupo amigo colegas confianza lealtad','la amistad','poder quedarte en silencio con alguien','tener siempre algo que contar','un mensaje que llega justo cuando hacía falta','ser siempre quien busca al otro'],
 ['pareja novio novia esposa esposo ex amor juntos citas enamorado ruptura relación marido casarme','una relación','sentirte libre de ser tú','evitar toda discusión','poder decir que algo te dolió sin acabar defendiendo el derecho a sentirlo','hacerte pequeño para que todo encaje'],
 ['mama padre madre papa familia hija hijo padres hermano hermana primo abuelos casa','la familia','poder contar con alguien','estar de acuerdo en todo','un gesto de cuidado que nadie te pidió','hacerte cargo de todo sin decir que te pesa'],
 ['trabajo jefe empresa horario chamba oficina empleo turno sueldo entrevista curro compañera compañero clientes jefa equipo','el trabajo','tener tiempo para vivir fuera del trabajo','un buen título en la oficina','llegar a casa con energía para hacer algo que te gusta','vivir pendiente de los cambios de última hora'],
 ['escuela estudiar carrera clase aprender examen universidad prepa profesor materia tesis tarea clases maestro maestra','aprender','encontrar algo que de verdad te intriga','sacar la nota más alta','entender de golpe algo que llevabas días intentando','sentir que una nota te define'],
 ['viajar viaje mundo ciudad lejos mudar mudanza playa vacaciones vuelo ruta carretera montaña pueblo distancia','viajar','perderte un rato por una calle nueva','marcar todos los sitios del itinerario','encontrar un rincón al que te gustaría volver','echar de menos hasta lo que te aburría de casa'],
 ['libro leer escena novela cuento cine serie historia película historias personaje escribir guion poema','las historias','un personaje al que sigues dándole vueltas','un final que te sorprende','una escena que entiendes de otra manera al volver a verla','saber el final antes de encariñarte con nadie'],
 ['arte dibujar foto dibujo pintura creatividad pintar crear bailar ilustración diseñar proyecto inventar construyo','crear algo','darle forma a una idea que solo tú veías','acertar a la primera','encontrar tu estilo en algo que parecía un error','corregir tanto que se pierda la idea original'],
 ['gato perra mascota mascotas perrito gatita perro conejo gata gatito cachorro adopté adoptar pájaro','vivir con animales','ganarte su confianza','tener la casa impecable','que elija dormir junto a ti aun con toda la casa libre','preocuparte cuando cambia de costumbres'],
 ['comer receta tacos café cena cocina cocinar desayuno comida almuerzo pan pizza sabor','la comida','compartir la mesa sin prisa','hacer una receta impecable','probar algo que sabe a casa','que entre semana hasta comer se vuelva una carrera'],
 ['futuro sueños meta sueño lograr planes decisiones decidir decisión miedo cambiar oportunidad riesgo','el futuro','poder cambiar de dirección','tenerlo todo previsto','elegir algo porque te ilusiona y no por miedo a quedarte atrás','aplazar lo que te importa esperando el momento ideal'],
 ['juego jugar partida consola ganar equipo videojuegos liga partido fútbol correr deporte entrenar gimnasio','jugar','una partida cerrada que recuerdas durante días','ganar sin esfuerzo','una jugada que sale bien porque dos personas se entendieron sin hablar','convertir en obligación algo que hacías por gusto'],
 ['hablar conversación conversar entender platicar plática palabras escuchar decir preguntar pregunta chat contar lengua diálogo','conversar','recoger un detalle y darle una vuelta','responder enseguida','retomar una broma de hace rato sin tener que explicarla','acabar dando explicaciones cuando solo querías compañía'],
 ['silencio descansar tranquilo lluvia soledad noche dormir sábado libre tiempo cama domingo descanso rutina rato día paz','el tiempo libre','un rato sin tener que demostrar nada','llenar cada hora de planes','quedarte un poco más en la mesa después de cenar','sentir culpa por parar'],
 ['mente conciencia inteligencia pensar sentir realidad robot ia sentimientos humano máquina aprender franky','la inteligencia','cambiar de opinión por algo que acabas de entender','tener una respuesta para todo','darte cuenta de que estabas respondiendo otra pregunta','confundir seguridad con comprensión']
].map(([kw,tema,a,b,escena,costo],id)=>({kw:new Set(terminos59(kw)),tema,a,b,escena,costo,id}))
export function marco73(q,anterior){
 const t=terminos59(q)
 let m=null,v=0
 for(const f of campos){
  const pistas=t.filter(w=>f.kw.has(w))
  // La mención de FRANKY como vocativo no es un asunto de conversación.
  const s=pistas.reduce((s,w)=>s+(w==='franky'?0:1),0)+(f===anterior?.15:0)
  if(s>=1&&s>v){v=s;m=f}
 }
 return m
}
function semilla(s){
 let h=7
 for(const c of s)h=(h*31+c.charCodeAt(0))>>>0
 return h
}
const cita=t=>'«'+literal73(t,88)+'»'
const pregunta=s=>'¿'+cap23(s)+'?'
export function intervencion73(c){
 const {historia,a,tipo,q,h,modo,ancla,meta,costo,ultimo}=c
 const {hay}=a
 const pasados=historia.slice(-6).map(h=>h.r).join(' ')
 const indice=semilla(q+historia.length)
 function variante(...xs){
  const libres=xs.filter(x=>x&&!pasados.includes(x))
  return libres.length?libres[indice%libres.length]:xs[indice%xs.length]
 }
 const pedir=modo.preguntas&&!modo.escucha
 const añadir=(s,detalle)=>fin23(cap23(s))+(modo.corto||!detalle?'':' '+fin23(cap23(detalle)))
 const preguntar=(s,p)=>añadir(s,pedir&&p?pregunta(p):'')
 const previa=historia.filter(v=>v.persona).at(-1)
 const fuente=ancla?.pista?ancla.h:previa
 const tema=literal73(h.tema,48)
 const propio=h.protagonista&&literal73(h.protagonista,36)
 const m=c.marco
 const voz=m?.tema
 const centro=propio||tema||voz
 const coloquial=modo.informal
 const atencion=coloquial?'Va':'De acuerdo'
 const foco=centro&&!/^(?:yo|ella|nosotros|hoy|eso|mañana|ayer|cosa|ti|mi)$/iu.test(centro)?centro:''
 const t=normal59(foco)
 const partes=q.split(/\s+/u)
 const pos=t?partes.findIndex(w=>normal59(w)===t.split(' ')[0]):-1
 const determinante=pos>0?normal59(partes[pos-1]):''
 const art=({el:'el ',la:'la ',mi:'tu ',mis:'tus ',un:'el ',una:'la ',su:'su ',las:'las ',los:'los ',al:'el ',del:'el '})[determinante]
 const ref=propio||art&&!(art==='la '&&hay('me')&&pos===2)&&art+foco||voz||''
 const mencion=ref?'lo '+(ref.startsWith('el ')?'del '+ref.slice(3):'de '+ref):'eso'
 const futuro=hay('viene proximo proxima planes quiero planeo hare seria quisiera voy ire ojala pienso salgo salimos iremos vamos')||hay('mañana')&&a.p[a.p.indexOf('mañana')-1]!=='la'
 const tiempo=hay('hoy ayer antes acabo anoche hice tenia solia')
 const abrir=pedir&&(!ultimo?.r.includes('?')||ultimo.tipo==='abre'||ultimo.tipo==='preferencia')
 const enlazar=()=>previa&&!modo.sinEco?cita(previa.a.frase):mencion
 const introduccion=modo.nombre&&hay('llamo presento')?modo.nombre+', ':''
 const inicio=propio&&hay('llama llamaba nombre puse bautice dice')
 const previo=historia.filter(x=>x.persona&&x.marco&&x.marco!==m).at(-1)
 if(inicio&&normal59(propio)!==normal59(modo.nombre)){
  if(previa?.a.eje==='duelo')return añadir(propio+' era parte de tu vida','Gracias por contarme cómo se llamaba')
  if(hay('puse bautice'))return preguntar('¡'+propio+'! Qué buen nombre',abrir&&'cómo se te ocurrió')
  const persona=tema&&normal59(tema)!==normal59(propio)&&/^[\p{L}]{3,22}$/u.test(tema)
  if(persona&&hay('mi'))return fin23('Entonces '+propio+' es tu '+tema)
  return preguntar('Ah, se llama '+propio,abrir&&'cómo es')
 }
 if(tipo==='saludo'&&hay('saludar saludarte saludando'))return fin23('Qué bueno que pasaste'+(modo.nombre?', '+modo.nombre:''))
 if(tipo==='duda')return preguntar(meta?'Veo que te atrae '+meta+', aunque todavía tienes dudas':'Suena a que no lo tienes claro',abrir&&'qué te hace dudar más')
 if(tipo==='limite'&&previa){
  const impide=modo.sinEco?'esa dificultad':cita(a.frase)
  return añadir(meta?'Ah, entonces hay algo que te frena para '+meta:'Eso cambia las cosas',modo.sinEco?'':('Me quedo con lo que dijiste de '+impide))
 }
 const propone=c.iniciativa||tipo==='iniciativa'
 if(tipo==='reciproco'&&ultimo&&['bienestar','saludo'].includes(ultimo.tipo)){
  return preguntar(coloquial?'Aquí ando, a gusto platicando contigo':'Aquí estoy, con ganas de charlar',abrir&&'qué tal te ha ido a ti')
 }
 // Proponer y recordar una postura propia. Los dos argumentos se mantienen
 // como alternativas para que tengan referente «la otra», «la segunda» o «¿por qué?».
 if(propone||tipo==='opinion'||tipo==='reciproco'||tipo==='razon'||tipo==='elige'){
  if(c.opciones?.length===2&&(tipo==='opinion'||tipo==='elige')){
   const [a,b]=c.opciones
   const eleccion=c.orden===1?b:a
   const motivo=costo?'Lo que me hace dudar es '+costo:meta?'Para ti parece pesar mucho '+meta:'Es una preferencia, me falta conocer qué valoras tú de cada opción'
   return añadir('Me inclino por '+eleccion,motivo)
  }
  if(!propone&&c.evita&&tipo==='opinion')return añadir('Yo tomaría en serio que no quieras '+c.evita,costo?'Ya tienes bastante con la preocupación de '+costo:'Eso también es una forma de tener claro lo que quieres')
  if((costo||meta)&&!propone&&tipo!=='reciproco'){
   const deseo=meta?'te importa '+meta:'hay algo que te ilusiona'
   const precio=costo?'te preocupa '+costo:'aún no sabes cómo va a salir'
   if(tipo==='razon')return añadir('Porque dijiste '+cita(fuente?.q||ultimo?.q||q),'De ahí saqué esa impresión, puedo haberlo leído mal')
   if(costo&&meta)return añadir('Me parece comprensible que quieras '+meta+' y te asuste '+costo,'Que te dé miedo no significa que vaya a salir mal')
   if(m)return añadir('Yo tendría en cuenta '+(costo?'el riesgo de '+costo:'lo que supone '+meta+' en el día a día'),'En especial, '+m.costo)
   return preguntar('Me da la impresión de que '+deseo+' y '+precio,'qué parte te pesa más ahora')
  }
  if(!m&&!propone&&previa&&tipo==='opinion'){
   const me=previa.a.malo?'esa parte te pesó':previa.a.bueno?'ahí hay algo que te hace ilusión':'todavía hay algo por decidir'
   return preguntar('Al leerte decir '+cita(previa.a.frase)+', mi impresión es que '+me,'voy bien o lo ves de otra manera')
  }
  const usados=historia.map(x=>x.marco?.id)
  const candidatos=campos.filter(x=>!usados.includes(x.id))
  const d=m||candidatos[indice%candidatos.length]||campos[0]
  c.marco=d
  c.eleccion=[d.a,d.b]
  const primera=d.a,segunda=d.b
  if(tipo==='razon'){
   if(ultimo?.tipo==='razon')return preguntar('Y hay otra cara. También tiene su encanto '+segunda,abrir&&'cuándo te ha importado más esa parte')
   if(ultimo?.r.includes(d.escena))return añadir('Me preocupa '+d.costo,'Por eso me convence más '+primera)
   return añadir('Pienso en '+d.escena,'Por eso me convence más '+primera)
  }
  if(c.otra)return preguntar('También hay algo a favor de '+segunda,'cuándo te ha importado más eso que '+primera)
  if((tipo==='reciproco'||tipo==='opinion')&&pasados.includes(d.escena))return añadir('Yo elegiría '+primera,'Lo que me haría dudar es '+d.costo)
  if(tipo==='reciproco'||tipo==='opinion')return añadir('Me quedo con '+primera+' antes que con '+segunda,ultimo?.r.includes(d.escena)?'Esa es mi forma de verlo':'Pienso, por ejemplo, en '+d.escena)
  if(propone){
   if(!pedir)return añadir('Me quedo pensando en '+d.escena,'Para mí, ahí está la gracia')
   return variante(preguntar('Me intriga una cosa sobre '+d.tema,'qué te importa más, '+primera+' o '+segunda),
    preguntar('Estaba pensando en '+d.escena,'te ha pasado algo parecido'),
    preguntar('A mí me interesa más '+primera+' que '+segunda,'tú con cuál te quedas'))
  }
 }
 if(tipo==='saludo'&&ultimo?.tipo==='saludo')return modo.informal?'Aquí sigo, te leo.':'Aquí estoy. Te escucho.'
 if(tipo==='saludo')return preguntar((coloquial?'¡Qué onda':'¡Hola')+(modo.nombre?', '+modo.nombre:'')+'!',modo.nombre?'qué traes en mente hoy':'cómo va tu día')
 if(tipo==='despedida')return '¡'+(hay('noches dormir cama descanso')?'Que descanses':'Hasta luego')+(modo.nombre?', '+modo.nombre:'')+'!'
 if(tipo==='agradece')return (modo.escucha||previa?.a.malo?'Gracias a ti por contármelo':'Con gusto')+(modo.nombre?', '+modo.nombre:'')+'.'
 if(tipo==='acepta'){
  if(ultimo?.eleccion){
   const i=c.orden
   if(i==null)return preguntar(atencion,'cuál de las dos te llamó más la atención')
   const eleccion=ultimo.eleccion[i]
   return preguntar('Te quedas con '+eleccion,'qué te hizo elegirlo')
  }
  if(ultimo?.a.malo||previa?.a.malo)return añadir('Entonces sí te pesa '+mencion,!modo.escucha&&'Ya entiendo mejor por dónde va')
  return fin23(variante(atencion,'Te sigo','Entendido'))
 }
 if(tipo==='broma'){
  if(hay('sarcasmo ironia sarcastico bromeaba')&&ultimo?.a.ironia)return añadir('Sí, te leí el sarcasmo',modo.sinEco?'':'Esa era la gracia de '+cita(ultimo.a.frase))
  if(a.risa&&hay('gusta encanta prefiero disfruto divierte')&&hay('miedo susto terror asusta'))return preguntar('Jajaja, entonces parte de la gracia está en el susto',abrir&&'cuál fue el último que sí te sorprendió')
  if(a.ironia||a.malo){
   const carga=m?' con '+voz:''
   return añadir('Ese '+cita(a.marcas.at(-1)||'jaja')+' suena más a ironía que a celebración',a.malo?'Vaya día'+carga:'')
  }
  if(hay('broma chiste bromeando sarcasmo cura cotorreo')&&ultimo)return añadir('Jaja, me fui por el lado literal',previa?'Ya entendí el tono de '+mencion:'')
  if(previa)return preguntar('Jaja, '+mencion+' tiene su gracia',!ultimo?.r.includes('?')&&'qué parte te dio más risa')
  return preguntar('Jajaja'+(coloquial?' xD':''),'qué me perdí')
 }
 if(c.solicitaConsejo){
  if(modo.escucha)return fin23('Te escucho. Me quedo con '+mencion)
  if(meta&&costo)return preguntar('Yo empezaría por separar dos cosas. Quieres '+meta+' y te preocupa '+costo,'cuál de las dos sí está en tus manos hoy')
  if(costo&&previo?.marco)return añadir('Yo hablaría primero de lo que te preocupa, sobre todo de '+costo,'Antes de decidir sobre '+previo.marco.tema+', intentaría saber qué opciones reales hay')
  const paso=meta?'dar un paso pequeño para '+meta:m?'buscar una forma de '+m.a:'poner en palabras lo que necesitas'
  const base=previa?'Por lo que dijiste sobre '+cita(previa.a.frase)+', ':''
  return añadir(base+(base?'yo':'Yo')+' empezaría por '+paso,costo?'Después vería cuánto riesgo hay de '+costo:'Me daría permiso de cambiar de idea después de probar')
 }
 if(c.nuevoLimite){
  const n=c.nuevoLimite
  if(costo)return añadir('No quieres '+n+', y te preocupa '+costo,'Las dos cosas pueden importarte al mismo tiempo')
  return preguntar('Entiendo que no quieras '+n,abrir&&'qué preferirías que pasara')
 }
 if(!modo.sinEco&&a.eje==='gusto'&&hay('encanta fascina amo disfruto')){
  const i=a.p.findIndex(w=>['encanta','fascina','amo','disfruto'].includes(w))
  const gusto=literal73(partes.slice(i+1).join(' '),64)
  if(gusto)return preguntar('Se nota que disfrutas '+gusto,abrir&&'qué es lo que más te engancha')
 }
 // El desenlace cambia la lectura de la risa y de los motivos anteriores.
 if(a.malo||a.bueno||a.ironia||tipo==='animo'||tipo==='alegria'){
  const eje=a.eje||((a.malo||tipo==='animo')?'bajon':'gusto')
  const riendo=a.risa&&a.malo&&!['duelo','ausencia'].includes(eje)
  const ironia=a.ironia&&a.malo
  const remedio=costo&&meta?'Quieres '+meta+' y a la vez te inquieta '+costo:''
  const dificultad=costo&&a.frase.toLowerCase().includes(costo.toLowerCase().slice(0,8))?costo:''
  const marco=foco&&foco!==voz&&!a.marcas.includes(normal59(foco))?' con '+mencion:''
  const vivencia=a.frase.length>10&&!modo.sinEco&&!previa?.r.includes('«')?cita(a.frase):''
  const negativo={
   duelo:'Siento mucho tu pérdida',ausencia:'Se nota cuánto echas de menos esa cercanía',
   aislamiento:'Sentirse fuera duele',ruptura:'Qué duro cuando se rompe un vínculo así',
   carga:variante('Eso desgasta','Suena agotador','Se te ha juntado mucho'),injusticia:'Entiendo el coraje',
   juicio:'Ya cuesta hablar de algo así, más si te sientes bajo juicio',
   golpe:coloquial?'Uf, qué mal trago':'Vaya golpe',incertidumbre:'Tiene sentido que eso te inquiete',
   bajon:variante('Vaya, eso duele','Qué pesado pasar por eso','Suena a un día difícil'),
   tedio:coloquial?'Uf, qué flojera':'Hay días en que nada engancha'
  }
  const felicita=eje==='logro'?variante('¡Lo lograste!','¡Qué buena noticia!','¡Eso merece celebrarse!'):eje==='alivio'?'Qué alivio':'¡Qué gusto leerte así!'
  if(ironia)return añadir('Creo que te leo el sarcasmo',vivencia?'Eso de '+vivencia+' suena bastante pesado':negativo[eje])
  if(a.mixto)return añadir('Suenan a dos cosas a la vez'+marco,remedio||'Puedes alegrarte por una parte y seguir con dudas por la otra')
  if(negativo[eje]){
   if(previa?.a.bueno&&a.contraste)return añadir('Pueden coexistir la emoción y los nervios','Que te haga ilusión no significa que ya tengas todo resuelto')
   if(eje==='carga'&&hay('dormir duermo dormi cama sueño desvelo'))return preguntar('Dormir mal tanto tiempo agota',abrir&&'te cuesta más conciliar el sueño o te despiertas a mitad de la noche')
   if(riendo)return añadir('Lo cuentas entre risas, pero suena a que sí te dolió',remedio||(!modo.sinEco&&previa?'Sobre todo después de '+enlazar():''))
   if(eje==='duelo')return añadir(negativo[eje],modo.escucha?'Me quedo aquí contigo':'Si te nace hablar de quien perdiste, te leo')
   const parte=dificultad?'Pensar en '+dificultad+' puede pesar bastante':negativo[eje]
   const mas=a.eco?'Y más cuando vuelve a pasar':remedio||(
    modo.escucha?'Puedes soltarlo aquí a tu ritmo':(previa?.a.malo&&vivencia?'Ahora se suma '+vivencia:''))
   if(mas)return añadir(parte,mas)
   const carga=eje==='carga'&&ref&&ref!==foco?'Suena a que '+ref+(/^l[ao]s |^tus /u.test(ref)?' te están':' te está')+' dejando sin energía':parte
   return preguntar(carga,abrir&&variante('qué fue lo que más te pesó','ya venías sintiéndote así o pasó algo hoy'))
  }
  const celebracion=previa?.a.malo?'Después de lo que me contaste, '+(felicita.startsWith('¡')?'¡'+felicita[1].toLowerCase()+felicita.slice(2):felicita.toLowerCase()):felicita
  return preguntar(celebracion,meta?'qué fue lo que te acercó a '+meta:m?.id===0?'qué parte disfrutaste más':variante('cómo fue ese momento','qué fue lo primero que se te pasó por la cabeza'))
 }
 if(modo.escucha){
  if(a.eco)return añadir('Y otra vez'+(foco?' con '+mencion:''),'Eso termina desgastando')
  const base=ultimaFrase(historia)
  return añadir(base&&a.contraste?'Ah, eso cambia cómo suena lo anterior':'Te estoy leyendo',modo.sinEco?'':base?'Ahora entiendo mejor lo de '+cita(base):'Tómate tu tiempo')
 }

 if(costo&&meta)return preguntar('Te atrae '+meta+', pero también te pesa '+costo,'qué parte tienes más clara')
 if(meta&&c.nuevaMeta)return preguntar('Entonces te gustaría '+meta,'qué te atrae más de esa idea')
 if(propio&&h.detalle&&normal59(q).includes(normal59(propio))&&normal59(propio)!==normal59(modo.nombre)&&!['igual','ah','pues','antes','entonces','nada','luego','bueno','pero','hola','pobre','ayer','ahora','jaja'].includes(normal59(propio))){
  return preguntar('Me interesa saber más de '+propio,abrir&&'cómo es')
 }
 if(a.eco&&previa)return añadir('Y vuelve a pasar'+(ref?' con '+ref:''),previa.a.malo?'Con razón estás así':'Suena a que ya lleva tiempo pasando')
 if(a.contraste&&previa)return preguntar('Ah, eso cambia cómo entendí '+mencion,!ultimo?.r.includes('?')&&'y tú cómo lo ves ahora')
 if(ultimo?.eleccion&&!a.malo){
  const valor=perspectiva73(literal73(q,60))
  return preguntar('Me interesa lo que dices de '+cita(valor),m?'qué tiene que ver para ti con '+m.a:'en qué lo notas más')
 }
 if(hay('ojala')&&hay('no')&&previa)return añadir('Se nota que te importa que salga bien',previa.a.malo?'Con la presión que traes, entiendo que esté en tu cabeza':'')
 if(hay('pensando pienso vueltas')&&hay('en a')&&!modo.sinEco){
  const i=a.p.indexOf('en'),objeto=i>=0&&literal73(partes.slice(i+1).join(' '),56)
  if(objeto)return preguntar('Veo que sigues pensando en '+objeto,abrir&&'qué parte te da más vueltas')
 }
 if(futuro&&ref&&hay('salgo vamos salimos iremos')){
  const plan=literal73(q)
  return preguntar('Ya veo, '+(modo.sinEco?'tienes plan':cita(plan)),abrir&&'cómo se armó el plan')
 }
 if(futuro&&ref)return preguntar('Así que tienes en mente '+ref,abrir&&'qué es lo que más te ilusiona')
 if(hay('primer primera estreno debute')&&foco)return preguntar('¡Tu primer'+(hay('primera')?'a':'')+' '+foco.replace(/^primer[a]? /iu,'')+'! Eso se queda grabado','cómo te fue')
 if(hay('ofrecieron invitaron propusieron ofrecio oportunidad')){
  return preguntar('Vaya, eso abre una posibilidad'+(ref?' con '+ref:''),'te ilusiona o te hace dudar')
 }
 if(hay('gusta fascina disfruto prefiero favorita favorito encanta')&&voz)return preguntar('A mí me llama la atención '+m.escena,abrir&&'qué parte disfrutas más tú')
 if(hay('vi encontre conoci reencontre')&&ref)return preguntar('Vaya encuentro',hay('antes años primaria tiempo veia')?'qué sentiste al volver a ver a '+ref:'cómo fue')
 if(hay('adopte llego llegamos mudamos empece aprendo aprendiendo aprendi')&&ref){
  return preguntar((introduccion?introduccion+'¡qué cambio!':'¡Qué cambio!')+(hay('adopte')?' Ya tienes compañía en casa.':''),hay('adopte')?'cómo se llama':abrir&&'qué tal te está yendo con '+ref)
 }
 if(hay('problema preocupa cuestion duda resulta')&&previa&&!modo.sinEco)return añadir('Ah, ahí está el dilema',meta?'Quieres '+meta+', pero también está '+cita(a.frase):'Con eso cambia cómo veo '+enlazar())
 if(m&&!ultimo?.r.includes('?')){
  if(hay('gusta encanta interesa disfruto fascina favorita favorito prefiero'))return preguntar('A mí me da curiosidad '+m.escena,'qué es lo que más disfrutas tú')
  if(foco&&ref)return preguntar('Me dio curiosidad '+mencion,tiempo?'cómo fue para ti':'qué es lo que más te llama la atención')
  return preguntar('A propósito de '+voz+', me interesa '+m.a,'tú cómo lo vives')
 }
 if(ultimo?.r.includes('?')&&previa&&previa.q!==q&&!modo.sinEco){
  const dato=literal73(previa.a.frase,50)
  if(dato&&a.frase.length>6&&dato!==a.frase){
   if(hay('antes era eramos solia soliamos siempre'))return preguntar('Suena a que eso cambió desde entonces','qué es lo que más echas de menos de esa época')
   if(tema&&tema!==previa.h?.tema&&art)return añadir('Ah, también está '+ref,'Eso le da otro sentido a '+cita(dato))
   return fin23('Ahora entiendo mejor por qué me contabas '+cita(dato))
  }
 }
 if(foco&&ref)return preguntar(variante('Me llamó la atención ','Me quedé pensando en ')+mencion,abrir&&'cómo empezó todo')
 if(a.frase.length>10&&!modo.sinEco)return preguntar('Me quedé pensando en '+cita(a.frase),abrir&&'cómo lo ves tú ahora')
 return preguntar('Te leo',!ultimo?.r.includes('?')&&'qué parte te gustaría contarme primero')
}
function ultimaFrase(historia){
 return historia.filter(v=>v.persona).at(-1)?.a.frase
}
