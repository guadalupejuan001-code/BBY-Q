import {presentacion49} from './proposito49.mjs';
import {normal23,bajo23,inferir23} from './intencion23.mjs';
import {nuevo23,limpio23,cap23,clave23,fin23,abrir23,enfocar23,encontrar23,recordar23,resumen23,alternar23,explicito23,acto23} from './hilo23.mjs';
import {revisar23,vocabulario23} from './memoria23.mjs';
import {preguntaRelato23,reparar23,reaccion23,consejo23} from './relato23.mjs';
const fragmento23=s=>s.split(/(?<=[.!?])\s+/)[0].slice(0,250);

export function conversador23(base,pesos,temas,extra){
 const porClave=new Map();
 for(const c of [...extra,...Object.values(temas)])for(const a of [c.title,...c.aliases]){
  const k=clave23(a);
  if(!porClave.has(k))porClave.set(k,c)
 }
 const intereses=['creatividad','amistad','musica','tiempo','intuicion','filosofia','imaginacion','futuro','lenguaje','conciencia'];
 function answer({q,state={},memoria=[]}){
  revisar23(memoria);
  if(!state.adaptive11)state.adaptive11={profile:base.learn.blank()};
  const h=state.hilo23??=nuevo23();
  const pausa=state.adaptive11.profile.paused;
  if(!state.nick)state.nick=memoria.find(e=>e.tipo==='nombre')?.v;
  const raw=limpio23(q),anterior=h.ultima,pend=h.pendiente;
  const turnoPrevio=h.ultimas.at(-1);
  let t=normal23(q),f=h.cambio?null:h.hilos[0],m;
  h.turno++;
  const intercambioNombre=h.intercambioNombre;
  h.intercambioNombre=/(?:me llamo|llamame|me llamas|me dices|yo soy|te llamo|nombre|como me llamo|puedes decirme|^soy )/.test(t);
  const pred=inferir23(q,pesos);
  let a=acto23(t,pred);
  if(/^(?:hablemos |platiquemos |quiero hablar de |volvamos |retomemos |me referia |ahora hablemos |otra cosa |cuentame (?:un )?chiste|como se llama mi |dime (?:un )?chiste|que (?:es|significa|opinas de|piensas de) |hablame |como (?:aprendo|hago) |aprend|te quiero$|sabes que es |que hice |no se (?:como|si) |te gustan? |que (?:compre|hice|lleve|regale)|me compre|es de color|no mejor |y si |quiero (?:crear|hacer|que aprendas|aprender) |tu tienes |recuerda que)/.test(t))a='otro';
  if(/^(?:y )?(?:de que (?:estamos|estabamos) (?:hablando|platicando)|que te conte|me estas entendiendo|entiendes (?:lo )?que (?:te )?digo|que te estaba contando|que te estaba diciendo|recuerdas lo que te dije)$/.test(t))a='resumen';
  if(/^(?:entiendo|ya entendi|ok ya|ah bien|perfecto|tal cual|me gusto)$/.test(t))a='acuerdo';
  if(/^(?:me siento|estoy|ando|ayer|mañana|hoy|mañana|anoche|el sabado|el martes|el viernes|esta tarde) /.test(t)&&!['alegria','malestar','escucha'].includes(a))a='otro';
  if(/^(?:puedes platicar conmigo|adivina que|te cuento|te puedo contar algo|quieres platicar|quieres hablar conmigo|me escuchas)$/.test(t))a='abrir';
  if(/^bien y tu$|^(?:muy |todo )?bien$/.test(t))a='otro';
  if(/^(?:y )?(?:como (?:lo (?:harias|hariamos|vas a hacer|haras)|puedo arreglarlo)|ayudame con eso|dime (?:ahora )?que hago)$/.test(t))a='consejo';
  if(/^(?:y )?(?:antes de eso|antes de (?:eso )?que te habia contado|de que hablabamos antes|que (?:te conte|te dije|hablamos) antes (?:de eso|de esto))$/.test(t))a='previo';
  const salir=(accion,msg,espera='',op={})=>{
   let text=msg.replace(/\s+([.!?,])/g,'$1').replace(/\.{2}$/g,'.').trim();
   if(!h.preguntas||op.callar)text=text.replace(/\s*¿[^?]*\?/g,'').trim()||'Te sigo leyendo.';
   if(h.corto&&text.length>145&&!['dato','resumen','recuperar','corregir'].includes(accion))text=fragmento23(text);
   if(text===h.respuestas.at(-1)&&accion==='escucha')text='Aquí sigo.';
   h.ultima=accion;h.pendiente=espera;h.respuestas=[...h.respuestas,text].slice(-8);
   if(!['dato','resumen','privado','nombre'].includes(accion))h.ultimas=[...h.ultimas,{q:raw,a:accion}].slice(-24);
   return {state,result:{text,action:accion+'23',status:text.endsWith('?')?'ask':'answer',intent:a},route:'dialogo23'}
  };
  function presentacion(){
   // La normalización de vocativos elimina «Reverse» y transforma la «Q».
   if(/\beres (?:reverse(?: ia)?|bby q)\b/.test(bajo23(raw)))return 'Soy FRANKY, antes REVERSE IA y BBY Q.';
   if(/\b(?:que eres|eres una ia)\b/.test(t))return 'Soy FRANKY, un programa de inteligencia artificial creado por X.';
   if(state.nick&&String(state.nick).toUpperCase()!=='X')return 'Soy FRANKY, el nakama y el ingeniero de X.';
   return presentacion49;
  }
  function previo(){
   const r=base.answer({q,state});
   r.state.hilo23=h;
   const b=r.result;
   if(b.action==='identidad06')b.text=presentacion();
   if(['abierta06','sigue06','limite06','tema_nuevo06','preguntar06','desconocida06'].includes(b.action)&&!state.adaptive11?.prompt?.suggested){
    if(!explicito23(t)&&!q.includes('?')&&raw.length>2){
      const m=raw.match(/^(?:quiero hablar|hablemos|cu[eé]ntame|quiero platicar|platiquemos) (?:de|sobre|del) (.+)$/i);
      if(m){f=abrir23(h,m[1],'libre');return salir('aclarar','No conozco bien «'+m[1]+'». ¿Qué significa para ti?','definir')}
      return relatar(raw)
    }
    return salir('duda','No tengo una respuesta clara sobre eso. ¿Puedes darme un dato más para ubicar la pregunta?','aclarar')
   }
   if(b.action==='relato06'){
    if(!f||f.tipo!=='relato')f=abrir23(h,raw,'relato',true);
    recordar23(f,raw)
   }
   h.ultima=b.action==='nombre06'?'nombre':'anterior';h.pendiente='';h.ultimas=[...h.ultimas,{a:'anterior',q:raw}].slice(-24);
   h.respuestas=[...h.respuestas,b.text].slice(-8);return r
  }
  function relatar(s,fuerza=false){
   if(!f||fuerza||!['relato','idea','libre'].includes(f.tipo)){
    const silencio=h.escucha;f=abrir23(h,s,'relato',true);h.escucha=silencio
   }
   recordar23(f,s);
   return salir(h.escucha?'escucha':'relato',reaccion23(h,f,t),'relato',{callar:h.escucha})
  }
  function tema(c,modo='inicio',meta=''){
   if(!f||f.tipo!=='tema'||f.titulo!==c.title)f=abrir23(h,c.title,'tema');
   if(meta)f.meta=meta;
   f.vistas++;
   const l=c.title,ej=c.example;
   const otros={
    'programación':'Un contador de palabras puede dividir «sol y luna» en tres. ¿Qué debería devolver si solo recibe espacios?',
    'aprender a programar':'Haz una lista de tres temperaturas y muestra la mayor. Por ejemplo, max([18, 22, 15]) devuelve 22.',
    'memoria':'Entras en una cocina y un olor te trae de golpe una tarde que llevabas años sin recordar.',
    'música':'Prueba a tararear una melodía conocida muy despacio. La reconoces aunque cambie la velocidad.',
    'amistad':'Un amigo te avisa en privado de algo que te habría dado vergüenza descubrir frente a otros.',
    'tiempo':'Una espera de cinco minutos y cinco minutos jugando pueden sentirse muy distintos.',
    'abstracción':'Para jugar ajedrez a distancia basta con saber en qué casilla está cada pieza. El material del tablero da igual.',
    'conversación':'Si dices «déjalo» después de que te haga varias sugerencias, probablemente prefieres que pare.',
    'cuarta dimensión':'Para acordar una cita necesitas un lugar y una hora. Llegar al sitio correcto otro día cambia el resultado.'
   };
   if(modo==='ejemplo'&&h.respuestas.includes(ej)){
    const segundo=otros[l];
    if(segundo&&!h.respuestas.slice(-3).includes(segundo))return salir('tema',segundo);
    return salir('tema','No tengo otro ejemplo claro de '+l+' a mano. ¿Qué situación quieres que usemos?')
   }
   const frase=({razon:c.why,ejemplo:ej,explicar:c.simple||ej,corto:c.simple||fragmento23(c.short),
    seguir:c.more||c.why,consejo:l==='aprender a programar'?ej:c.more||ej,opinion:c.short,inicio:c.short,retomar:'Volvamos a '+l+'. '+(c.simple||c.short)})[modo]||c.short;
   let txt=frase;
   if(modo!=='corto'&&h.respuestas.slice(-3).includes(frase)){
    const mas=[c.simple,c.example,c.why,c.more,c.prompt].filter(x=>x&&x!==frase&&!h.respuestas.slice(-4).includes(x));
    txt=mas[0]||frase
   }
   if(modo==='inicio'&&!meta&&!/^que (?:es|significa)|^define|^explica/.test(t)&&c.prompt&&h.preguntas&&!h.corto&&txt!==c.prompt)txt+=' '+c.prompt;
   return salir('tema',txt,txt.endsWith('?')?'tema':'')
  }
  function retorno(foco){
   if(!foco)return salir('duda','En este hilo todavía no ubico ese tema. ¿Me recuerdas una palabra?','aclarar');
   enfocar23(h,foco);f=foco;
   return salir('recuperar',resumen23(f))
  }
  if(/^(?:pausa el aprendizaje|reanuda el aprendizaje|deshaz la ultima correccion|que aprendiste|que has aprendido|como va tu aprendizaje|repaso local)\b/.test(t)||/\b(?:landauer|peaje del olvido|olvido y su peaje)\b/.test(t))return previo();
  if(/(?:no (?:me )?hagas (?:mas )?preguntas|sin preguntas|no (?:me )?preguntes|deja de preguntar)/.test(t)){
   h.preguntas=false;
   if(/escuch|desahog/.test(t))h.escucha=true;
   return salir('estilo','Te leo. Voy a dejarte hablar sin hacerte preguntas.')
  }
  if(/^(?:ya |ahora |si )*(?:puedes (?:volver a )?preguntar(?:me)?|hazme preguntas|vuelve a preguntar)$/.test(t)){
   h.preguntas=true;return salir('estilo','Va. ¿Qué parte quieres que exploremos?')
  }
  if(/^(?:habla|hablame|contesta|respondeme|responde|se) (?:mas )?(?:directo|breve|corto|al grano|sin rodeos)/.test(t)){
   h.corto=true;return salir('estilo','Va, voy al grano.')
  }
  if(/^(?:ya |ahora )?(?:habla|hablame|responde|respondeme) (?:normal|con detalle|mas largo|mas extenso)/.test(t)){
   h.corto=false;return salir('estilo','De acuerdo, puedo extenderme otra vez.')
  }
  if(/^antes de (?:eso|esto) que (?:te )?(?:dije|conte|habia contado)$/.test(t))return retorno(h.hilos[1]);
  if(/^que (?:te )?parece (?:si )?hablamos/.test(t))a='abrir';
  const personal=vocabulario23(state,h,memoria,q.trim(),t,pausa);
  if(typeof personal==='string')return salir('dato',personal);
  if(personal?.texto)return salir('aprendido',personal.texto,personal.texto.includes('?')?'historia':'',{callar:h.escucha});
  if(personal?.uso){
   t=personal.uso;a=acto23(t,inferir23(t,pesos))
  }
  if(/^(?:que (?:dijiste|me (?:acabas de decir|respondiste|dijiste))|repite (?:eso|lo ultimo|tu respuesta))$/.test(t))return salir('repetir',h.respuestas.at(-1)||'Acabamos de empezar este hilo.');
  if(/^(?:que (?:fue lo (?:ultimo|primero) que )?te (?:dije|pregunte|conte) (?:antes|al (?:inicio|principio))|que fue lo (?:primero|ultimo) que te (?:dije|conte|pregunte))$/.test(t)){
   const v=/primer|inicio|principio/.test(t)?h.ultimas[0]:turnoPrevio;
   return salir('resumen',v?'Dijiste «'+v.q+'».':'Todavía no tengo un mensaje anterior de este hilo.')
  }
  if(a==='previo')return retorno(h.hilos[h.cambio?0:1]);
  if(/^te acuerdas de mi$/.test(t))return salir('dato',state.nick?'Sí, te llamas '+state.nick+'.':'No tengo tu nombre en este hilo. ¿Cómo te digo?','nombre');
  if(t==='te quiero')return salir('afecto','Gracias por decírmelo. Me alegra que te sientas a gusto hablando conmigo.');
  if(/^(?:y )?(?:que (?:comiste|cenaste|desayunaste)|ya comiste)$/.test(t))return salir('social','Yo no como, pero sí me puedes antojar una buena receta. ¿Qué preparaste tú?');
  if(/^(?:y |a ti )?te gustan? (?:los |las |el |la )?(.+)$/.test(t)&&!t.includes('conversar')){
   const x=t.match(/te gustan? (.+)$/)[1];
   const elec=/gatos|perros|animales/.test(x)?'Me da curiosidad cómo cada animal tiene sus propias manías. ¿Tienes alguno?':'No tengo gustos personales como los tuyos. ¿Qué es lo que te atrae de '+x+'?';
   return salir('social',elec,'historia')
  }
  if(/^cuentame (?:un |otro )?chiste$|^dime (?:un |otro )?chiste$|^hazme reir$/.test(t)||anterior==='chiste'&&/^(?:otro|otro mas|uno mas)$/.test(t)){
   return salir('chiste',alternar23(h,['¿Qué hace una abeja en el gimnasio? ¡Zum-ba!','Mi calendario tiene los días contados.','Le pregunté al árbol por su familia y se fue por las ramas.','Mi computadora me pidió un descanso. Le puse un fondo de playa.']))
  }
  if(a==='resumen'||/^(?:que (?:entendiste|recuerdas)|me seguiste|me entendiste|si me entendiste|cual (?:es|era) mi (?:meta|objetivo)|cual era mi idea|que quiero (?:hacer|conseguir))$/.test(t)){
   return salir('resumen',resumen23(f||h.hilos[0]))
  }
  if(/^(?:y |pero |a ver )?(?:quien eres|como te llamas|que eres|eres reverse|que version eres|eres bby q|como te digo|como (?:puedo|te puedo) llamarte|cual es tu nombre|como te llamo|eres una ia)(?: tu)?$/.test(t)||
     a==='identidad'&&/eres|quien|te llam|tu nombre/.test(t)){
   return salir('identidad',presentacion()+(state.nick?' ¿Qué traes en mente, '+state.nick+'?':' ¿Cómo te gusta que te llame?'),state.nick?'':'nombre')
  }
  if(/^(?:que (?:puedes|sabes) hacer|para que sirves|en que (?:me )?puedes ayudar|como funcionas|que aprendiste a hacer)/.test(t))return salir('capacidad','Podemos platicar, explorar una idea, revisar código o ensayar soluciones. Si algo no queda claro, dime «ponme un ejemplo» o «más corto».');
  if(pend==='nombre'&&/^[\p{L}][\p{L}\d_-]{0,21}$/u.test(raw)&&a==='otro'&&!/^(?:no|bien|mal|yo|nada|tal|hola)$/.test(t)){
   state.nick=raw;h.hechos.push({k:'nombre',tipo:'nombre',titulo:'nombre',v:raw});return salir('nombre','Mucho gusto, '+raw+'.')
  }
  if(a==='escucha'){
   h.escucha=true;
   const parte=raw.match(/(?:esc[uú]chame|sin consejos|desahogarme|solo escucha|me escuches)[.,: ]+(.{6,})$/i);
   if(parte&&!/^(?:por favor|no me|sin|no quiero)/i.test(parte[1]))return relatar(parte[1]);
   return salir('escucha',alternar23(h,['Te escucho. Cuéntamelo a tu ritmo.','Va, dejo los consejos para después.','Aquí estoy, sigue.']),'relato')
  }
  // La pregunta recíproca depende de lo que acaba de preguntar cada lado.
  const reciproca=/^(?:y )?(?:tu|a ti|tu que|como te llamas tu)$/.test(t);
  if(reciproca&&(anterior==='nombre'||intercambioNombre&&['anterior','dato'].includes(anterior)))
    return salir('identidad','Yo soy FRANKY.');
  if(/^(?:(?:muy |todo |bastante |mas o menos )?(?:bien|mal|regular|tranquilo|tranquila|normal|mas o menos|de maravilla|excelente|aqui ando))(?: gracias| gracias por preguntar)?(?: y tu| y a ti| que me cuentas| y como estas tu| y tu que tal)?$/.test(t)&&!h.escucha){
   if(/mal|regular|mas o menos/.test(t))return salir('animo','Vaya. Si te apetece hablar de eso, te escucho.','historia');
   if(/que me cuentas/.test(t))a='iniciativa';
   else return salir('animo',/ y (?:como|tu|a ti)/.test(t)?'Me alegra. Aquí ando, lista para platicar contigo.':'Me alegra'+(state.nick?', '+state.nick:'')+'. ¿Qué traes en mente?','historia')
  }
  if(!h.escucha&&(/^(?:cuentame (?:algo|una cosa)(?: nuevo| nueva| interesante| curioso| de ti)?|dime algo (?:interesante|curioso)|(?:y tu |tu )?que me cuentas|sorprendeme)$/.test(t)||/ que me cuentas$/.test(t))){
   const claves=['musica','tiempo','abstraccion','creatividad','imaginacion','memoria','filosofia','intuicion'];
   const c=porClave.get(claves[(h.ideas||0)%claves.length]);h.ideas=(h.ideas||0)+1;
   if(c){f=abrir23(h,c.title,'tema');return salir('iniciativa',c.example+' '+c.prompt,'tema')}
  }
  if(/^(?:aqui |aca |nada |solo |pues |nomas |ando |estoy |estaba |yo )*(?:pensando|pensativo|pensativa|dandole vueltas a algo)(?: en algo| en una cosa| en cosas)?$/.test(t)){
   return salir('pensar',h.escucha?'Te leo, tómate tu tiempo.':'¿En qué andas pensando?','pensar')
  }
  if((pend==='pensar'||/^(?:me gustaria|tengo ganas de|quisiera|estoy pensando en) /.test(t))&&!q.includes('?')&&!explicito23(t)&&!/(?:aprender|hablar|platicar|conversar|no se si|estoy entre|pedirte|preguntarte|que (?:me |te )?)/.test(t.replace(/^en que /,''))){
    const objeto=raw.replace(/^(?:en que |en |que |me gustar[ií]a |tengo ganas de |quisiera |estoy pensando en )+/i,'');
    if(objeto.length>1){
     const sil=h.escucha;f=abrir23(h,objeto,'idea',true);h.escucha=sil;recordar23(f,objeto);f.deseo=objeto;
     const viaje=/^(?:ir|volver|viajar|regresar|escapar|escaparme|irme|salir) (?:a|al|de) /.test(bajo23(objeto));
     return salir('plan',sil?'Te sigo.':viaje?'¿Qué te atrae de '+objeto+'?':'¿Qué parte de «'+objeto+'» te llama más la atención?','idea')
    }
  }
  if(f?.deseo&&(/^(?:y )?(?:a ti )?(?:tu )?(?:te (?:gustaria|animarias|apuntas)|quieres|puedes) (?:ir|venir|hacerlo|intentarlo|acompañarme)(?: tambien| conmigo)?$/.test(t)||reciproca)){
    f.razon='Porque solo podemos explorar ese plan a través de lo que me cuentes.';
    return salir('opinar','Puedo imaginar contigo cómo sería '+f.deseo+'. ¿Cómo te gustaría que empezara ese día?')
  }
  if(/^(?:y |pero |entonces )?(?:tu )?(?:estas viv[oa]|tienes vida|eres un ser vivo|sientes de verdad|eres real|eres consciente)(?: tu| de verdad)?$/.test(t)||/^(?:que opinas|que piensas) de (?:que (?:yo )?te (?:este )?dando vida|darte vida)$/.test(t)){
   const c=porClave.get('conciencia artificial');
   if(c)f=abrir23(h,c.title,'tema');
   return salir('tema','Soy un programa. Puedo aprender expresiones y seguir una historia, pero eso por sí solo no demuestra que tenga una experiencia propia. ¿Qué sería para ti estar vivo?','tema')
  }
  if(/^(?:ah |a |bueno |ahh )+(?:ok|okey|vale|va|sale|entiendo|claro|ya|ya veo)$/.test(t))return salir('breve',alternar23(h,['Va.','Te sigo.','Claro.']));
  if(/^(?:y |pero |ahora |bueno )*(?:tu|a ti|a ti que|tu que|me refiero a ti|no me (?:referia|refiero) a (?:mi sino a |el sino a )?ti)$/.test(t)){
   if(pend==='dia'||['saludo','bienestar','animo'].includes(anterior))a='bienestar';
   else if(f)a='opinion';else a='deseo'
  }
  if(/^(?:no )?me referia a ti$/.test(t)&&anterior==='deseo')return salir('deseo','A mí me vendría bien aprender cuándo seguir una broma y cuándo quieres que te tome en serio.');
  if(f?.tipo==='decision'&&/^(?:y )?(?:que (?:elegi|escogi|preferi)|cual elegi|con cual me quede)$/.test(t)){
   return salir('detalle',f.elegida?'Elegiste '+f.elegida+'.':'Aún no elegiste entre '+f.opciones.join(' y ')+'.')
  }
  if(a==='deseo')return salir('deseo','Si pudiera elegir qué practicar contigo ahora, elegiría captar lo que das por entendido. Por ejemplo, saber a qué vuelves cuando me dices «lo de antes» sin hacerte repetir media historia.');
  if(a==='saludo')return salir('saludo',alternar23(h,['¡Qué onda'+(state.nick?', '+state.nick:'')+'! ¿Cómo va tu día?','¡Hola! ¿Qué me cuentas?','Aquí ando. ¿Qué tal todo?']),'dia');
  if(a==='bienestar')return salir('bienestar',alternar23(h,['Aquí estoy, con ganas de platicar. ¿Cómo te ha ido hoy?','Yo sigo por aquí. ¿Qué tal estuvo tu día?','Lista para escucharte.']),'dia');
  if(a==='gracias')return salir('gracias',h.escucha?'Gracias a ti por contármelo.':alternar23(h,['De nada'+(state.nick?', '+state.nick:'')+'.','Un gusto.','Cuando quieras.']));
  if(a==='despedida')return salir('despedida',/dormir|mañana|noche/.test(t)?'Que descanses. Aquí seguimos cuando vuelvas.':'Hasta luego'+(state.nick?', '+state.nick:'')+'.');
  if(a==='humor')return salir('humor',/broma|chiste|molestando|vacilando|sarcasmo/.test(t)?'Jajaja, esa sí me la tomé en serio.':'Jajaja'+(q.toLowerCase().includes('xd')?' xD':'.'));
  if(a==='abrir'&&!/chiste/.test(t))return salir('abrir',alternar23(h,['Claro, cuéntame.','Te leo. ¿Qué pasó?','Aquí estoy. Cuéntame desde donde quieras.']),'historia');
  if(a==='iniciativa'&&/^(?:preguntame|hazme|dime|cuentame|de que|no se|elige|sorprende|saca|pregunta|empieza|se te ocurre|me aburro|inicia|entreten|podemos)/.test(t)){
   const c=porClave.get(intereses[(h.iniciativa||0)%intereses.length]);h.iniciativa=(h.iniciativa||0)+1;
   f=abrir23(h,c.title,'tema');return salir('iniciativa',c.prompt,'tema')
  }
  if(h.ambiguedad&&/^(?:la |el )?(?:primera?|primero|segund[oa]|1|2)$/.test(t)){
   const i=/2|segund/.test(t)?1:0;
   return retorno(h.hilos.find(v=>v.id===h.ambiguedad[i]))
  }
  if((m=t.match(/^(?:y |ahora |mejor |quiero |podemos )*(?:volvamos|regresemos|retomemos|retoma|regresa|vuelve|sigamos|volver|retomar|te acuerdas|recuerdas|que paso|que dijimos|que te conte|que dije|que hablamos|que recuerdas) (?:a |con |de |del |sobre |al )?(?:lo de |lo del |el tema de |la parte de )?(.+)$/))||
      (m=t.match(/^y lo de (.+)$/))||a==='volver'){
   const tem=m?.[1]||'anterior';
   if(/^(?:lo |el |la |mi )?(?:anterior|otro|otra|tema anterior|de antes|de hace rato|tema previo|de lo nuestro|que hablabamos|antes|primero|primer tema|primer asunto)$/.test(tem)){
    return retorno(/primer/.test(tem)?h.hilos.reduce((a,b)=>a?.id<b.id?a:b,null):h.hilos[h.cambio?0:1])
   }
   const lista=encontrar23(h,tem);
   if(lista.length>1){
    h.ambiguedad=lista.slice(0,2).map(x=>x.id);
    return salir('ambiguo','Me vienen dos temas. ¿El primero, «'+lista[0].titulo+'», o el segundo, «'+lista[1].titulo+'»?','elegir')
   }
   if(lista.length||/^(?:y lo de|volvamos|retomemos|regresa|vuelve|sigamos|retoma)\b/.test(t))return retorno(lista[0])
  }
  if((a==='cambio'&&!/^(?:hablemos|platiquemos|hablame|explicame) /.test(t))||/^(?:ahora |mejor )?(?:otra cosa|cambiemos de tema|otro tema|cambia de tema|hablemos de otra cosa|dejemos eso)$/.test(t)){
   h.cambio=true;h.escucha=false;h.ambiguedad=null;
   return salir('cambio','Va, cambiamos de tema. ¿Qué traes en mente?','cambio')
  }
  if(f?.tipo==='relato'){
   if(/^(?:y )?(?:que (?:me )?(?:compre|arme|hice|construi|prepare|dibuje|vimos|visitamos)|que fue lo que (?:compre|arme|hice))/.test(t)){
    const datos=f.datos.find(x=>/\b(compre|arme|hice|construi|prepare|dibuje|vimos|visitamos)\b/.test(bajo23(x)));
    return salir('detalle',datos?'Me contaste «'+datos+'».':'No mencionaste esa parte todavía.')
   }
   if(/^de que color|^que color/.test(t)){
    const dato=f.datos.findLast?f.datos.findLast(x=>/\b(?:color|rojo|verde|negra|azul|amarillo)\b/.test(x)):[...f.datos].reverse().find(x=>/color|rojo|verde|negra|azul|amarillo/.test(x));
    return salir('detalle',dato?'Dijiste «'+dato+'».':'No me has dicho el color.')
   }
   if(/(?:pelee|disc[uí]|enoj|no me habla|mensaje|hablar)/.test(bajo23(f.datos.join(' ')))){
    if(/^y si no (?:me )?(?:responde|contesta|habla|quiere)/.test(t))return salir('opinar','Le daría tiempo. Una invitación a hablar puede quedarse abierta sin que tengas que insistir.');
    if(/^(?:y )?(?:como se lo digo|que le (?:escribo|digo)|dame un ejemplo)/.test(t))return salir('opinar',consejo23(f,'ejemplo'))
   }
   if(/^(?:no |quise decir |correccion |perdon |en realidad |me equivoque |fue |era |me referia a |mas bien )/.test(t)||pend==='corregir'){
    const nueva=reparar23(f,raw);
    if(nueva)return salir('corregir',nueva)
   }
   const respuesta=preguntaRelato23(f,t.replace(/^(?:y |dime |recuerdas )/,''));
   if(respuesta)return salir('detalle',respuesta)
  }
  if(/^(?:no |quise decir |correccion |me referia a |mas bien )/.test(t)&&f?.tipo==='decision'){
   m=raw.match(/(?:no,? |quise decir |me refer[ií]a a |mejor )(.+?)(?:,? no .+)?$/i);
   if(m){
    const alt=f.opciones.find(o=>clave23(o)===clave23(m[1]));
    if(alt){f.elegida=alt;return salir('corregir','Entonces te quedas con '+alt+'.')}
   }
  }
  if(anterior==='aprendido'&&pend==='historia'&&!explicito23(t)&&!q.includes('?')&&/^(?:un |una |hacer |crear |construir |inventar )/.test(t)){
   f=abrir23(h,raw,'idea',true);recordar23(f,raw);
   return salir('idea',/juego/.test(t)?'¿Qué podría hacer quien juega que no puede hacer en la vida diaria?':'¿Qué te gustaría que cambiara con esa idea?','idea')
  }
  if((m=raw.match(/(?:^|\b)(?:estoy entre|dudo entre|no s[eé] si|estoy decidiendo entre|me cuesta elegir entre|no s[eé] qu[eé] elegir[, ]+|tengo dos opciones[, ]+|quiero elegir entre) (.{1,84}?) (?:y|o) (.{1,84})$/i))){
   const opciones=[m[1],m[2]].map(limpio23);
   const estabaEscuchando=h.escucha;
   f=abrir23(h,opciones.join(' o '),'decision',true);f.opciones=opciones;h.escucha=estabaEscuchando;
   if(h.escucha)return salir('decision','Te sigo. Estás entre '+opciones.join(' y ')+'.');
   return salir('decision','¿Qué pesa más para ti al elegir entre '+opciones.join(' y ')+'?','criterio')
  }
  if(f?.tipo==='decision'){
   const op=/^(?:(?:no|perdon|en realidad|quise decir|me referia a|pues|creo que|prefiero|elijo|me quedo con|me inclino por|mejor|quiero|la|el|lo) )*(primer[oa]?|segund[oa]|1|2)(?: opcion)?$/.exec(t);
   const cual=op?f.opciones[/^seg|^2/.test(op[1])?1:0]:f.opciones.find(o=>clave23(o)===clave23(t.replace(/^(?:prefiero|elijo|me quedo con) /,'')));
   if(cual){if(f.elegida&&f.elegida!==cual)delete f.motivo;const previa=f.elegida;f.elegida=cual;
    const ms=previa&&previa!==cual?'Cambio la elección a '+cual+'.':'Entonces te quedas con '+cual+'.';
    return salir('elegir',ms+(h.escucha||previa?'':' ¿Qué te convenció?'),'motivo')}
   if(/^(?:y )?(?:cual (?:elegi|escogi|preferi|era la (?:primera|segunda))|con cual me quede|que elegi|cuales eran las opciones|que opciones tenia)$/.test(t)){
    if(/primera|segunda/.test(t))return salir('detalle',cap23(f.opciones[Number(t.includes('segunda'))])+'.');
    return salir('resumen',resumen23(f))
   }
   if(['criterio','motivo'].includes(pend)&&!explicito23(t)&&!q.includes('?')&&a==='otro'&&!/^(?:hablemos|cambia|quiero hablar)/.test(t)){
    f.motivo=raw.replace(/^(?:porque|por|me importa) /i,'');
    return salir('decision',pend==='criterio'?'Entonces el criterio es «'+f.motivo+'». ¿Cuál de las dos opciones encaja mejor?':'Ya veo qué inclinó la balanza hacia '+f.elegida+'.')
   }
  }
  const esCambio=/^(?:(?:y|ahora|mejor|otra cosa|cambiando de tema|pasemos a|bueno|oye|no|pues) )*/;
  const pet=t.replace(esCambio,'').replace(/^tu (?=sabes que es |que (?:opinas|piensas|sabes) )/,'').replace(/^(hablemos|platiquemos|quiero hablar|cuentame|hablar) del /,'$1 de ').replace(/^sabes que es /,'que es ').replace(/^(?:quiero que |podemos |me puedes |puedes |quiero |me gustaria )?(?:me hables de|me cuentes sobre|hablemos de|hablemos sobre|hablar de|hablar sobre|platiquemos de|platicar de|platiquemos sobre|hablame (?:sobre|de)|hablame del|explicame|explica|explicarme|cuentame (?:algo )?de|que significa|que es|que opinas (?:de|sobre)|que piensas (?:de|sobre)|que sabes (?:de|sobre)|que te parece|me referia a|me refiero a|quise decir|define|dime que es|aprender sobre) /,'');
  const peticion=clave23(pet.replace(/^(?:quiero |me gustaria |quisiera )(?=aprender )/,''));
  const prioridad=/(?:aprend|quiero|primero|prioridad|antes que nada|necesit|importante)/.test(t)&&/(?:convers|platicar|habl\w* (?:bien|fluido|fluidamente)|fluidez)/.test(t);
  let c=porClave.get(peticion);
  if(prioridad&&!/^(?:cuando|si|para mi) /.test(t))c=porClave.get('conversacion');
  if(c&&(!/^(?:reverse|hablar|otra cosa|mi idea|ayer|mañana|oye)$/.test(t))){
   if(prioridad&&/aprend|primero|prioridad|fluida|fluidez/.test(t)&&!/^(?:que es|explica|que significa)/.test(t)){
    f=abrir23(h,c.title,'tema');f.meta='que aprenda a conversar con fluidez';
    const contexto=/(?:pc|workspace|work space|computadora|espacio de trabajo)/.test(t);
    return salir('tema',(contexto?'La computadora puede esperar. ':'')+'Quieres que sepa seguir una plática, incluso cuando cambias de idea o das algo por entendido. ¿Qué te gustaría contarme?','historia')
   }
   if(pend==='ejemplo')return tema(c,'ejemplo');
   return tema(c,/opinas|piensas|te parece/.test(t)?'opinion':'inicio',/quiero aprender/.test(t)?c.title:'')
  }
  if(/^(?:entiendo|ya entendi|ok ya|ah bien|perfecto|tal cual)$/.test(t))a='acuerdo';
  if(a==='correccion'||/^(?:no |eso )?(?:entendiste otra cosa|me entendiste mal|eso no era|no me entendiste|asi no|no dije eso|no fue asi)$/.test(t)){
   return salir('correccion','Puede que haya entendido mal. ¿Qué parte cambio?','corregir')
  }
  if(t==='demuestralo'||t==='a ver demuestralo'){
   if(f)return salir('prueba',resumen23(f)+' Cambia un detalle de lo que me contaste y después pregúntame por él.');
   return salir('prueba','Cuéntame dos cosas que te hayan pasado y luego pregúntame por una de ellas.')
  }
  if(f?.clave==='conciencia artificial'&&/algun dia|podri|llegar/.test(t))return salir('tema','Es una pregunta abierta. Para distinguir una respuesta convincente de una experiencia real primero necesitaríamos una forma de comprobar esa experiencia.');
  if((m=raw.match(/^(?:oye[, ]+|mira[, ]+|pues |pz |y )*(?:mi idea es|mi plan es|se me ocurri[oó]|estaba pensando (?:que|en)|tengo la idea de|imagina que|qu[eé] tal si|y si|quiero (?:crear|montar|hacer|inventar|construir|diseñar)|tengo una idea[, ]+)[ ,:]+(.+)/i))){
   const objeto=limpio23(m[1]);
   if(objeto.length>1){
    const sil=h.escucha;f=abrir23(h,objeto,'idea',true);h.escucha=sil;recordar23(f,objeto);
    return salir('idea',sil?'Te sigo.':/quiero (?:hacer|crear|inventar|construir)/.test(t)?'¿Qué te gustaría conseguir con '+objeto+'?':/^(?:y si|qué tal si)/i.test(raw)?'Imaginemos que sucede. ¿Qué sería lo primero que cambiaría?':'¿Qué te gustaría que pasara si «'+objeto+'» se hiciera realidad?','idea',{callar:sil})
   }
  }
  if(a==='ejemplo'&&f?.tipo==='relato'&&anterior==='opinar')return salir('opinar',consejo23(f,a));
  if(/^que (?:te )?(?:parece|opinas|piensas) de (?:esto|esa idea|lo que te dije|lo que te conte)$/.test(t))a='opinion';
  if(['opinion','consejo'].includes(a))h.escucha=false;
  if(f?.tipo==='tema'&&['ejemplo','razon','seguir','corto','explicar','opinion','consejo'].includes(a)){
   c=porClave.get(f.clave);if(c)return tema(c,a)
  }
  if((a==='opinion'||a==='consejo'||(a==='razon'&&f?.razon)||(['ejemplo','explicar','corto'].includes(a)&&f?.tipo==='decision'))){
   return salir('opinar',consejo23(f,a))
  }
  if(['corto','explicar','razon','ejemplo','seguir'].includes(a)&&anterior!=='anterior'){
   const ultimo=h.respuestas.at(-1);
   if(a==='corto'||a==='explicar')return salir('explicar',f&&['relato','libre','idea'].includes(f.tipo)?resumen23(f):ultimo?fragmento23(ultimo):'¿Qué parte quieres que aclare?');
   if(a==='razon'&&anterior==='deseo')return salir('razon','Porque cuanto menos tengas que repetirme, más espacio nos queda para seguir con tu idea.');
   if(a==='razon'&&anterior==='opinar')return salir('razon',f?.razon||'Me basé en lo que me acabas de contar. Todavía me falta tu punto de vista.');
   if(a==='razon'&&f)return salir('razon',f.tipo==='relato'?'Puedo decirte qué pasó según tu relato, pero no dar el motivo por hecho.':'Me basé en lo que dijiste sobre «'+f.titulo+'». ¿Te referías a otra cosa?');
   if(a==='seguir'&&f)return salir('seguir',f.tipo==='idea'?consejo23(f,'opinion'):resumen23(f)+' Hasta ahí te sigo.');
   if(a==='ejemplo'&&!f)return salir('duda','¿De qué tema quieres el ejemplo?','ejemplo');
   if(a==='seguir'&&!f)return salir('seguir','Te sigo leyendo. ¿Qué pasó después?')
  }
  if(['malestar','alegria'].includes(a)&&!['nada','bien','mal','asi asi'].includes(t)){
   const positivo=a==='alegria';
   if(!f||!['relato','idea'].includes(f.tipo)){
    const v=h.escucha;f=abrir23(h,raw,'relato',true);h.escucha=v
   }
   recordar23(f,raw);f.sentir=a;
   const fuerte=/cansad|agotad/.test(t)?'Suena a que te quedaste sin energía.':/enoja|frustr|coraje/.test(t)?'Qué frustrante.':/triste|mal|preocup/.test(t)?'Siento que estés pasando por eso.':'Vaya, eso pesa.';
   const resp=positivo?(f.tropiezo?'¡Al fin! Con lo que te estaba costando.':'¡Qué gusto!')+(h.escucha?'':' ¿Qué fue lo mejor?'):fuerte+(h.escucha?' Te leo.':/porque | por /.test(t)?' ¿Qué parte te está pesando más?':' ¿Qué pasó?');
   return salir('animo',resp,'relato',{callar:h.escucha})
  }
  if((pend==='dia'||t==='bien y tu')&&/^(?:muy |mas o menos |todo )?(?:bien|mal|regular|mas o menos|normal|nada)(?: y tu)?$/.test(t))return salir('animo',/mal|regular|mas o menos/.test(t)?'Vaya. ¿Qué te complicó el día?':t.includes('y tu')?'Me da gusto. Yo estoy aquí para platicar contigo.':'¿Algo que te haya hecho sonreír hoy?','historia');
  if(a==='acuerdo'){
   if(pend==='historia'||pend==='relato')return salir('breve','Te leo, sigue.','relato');
   if(anterior==='tema'&&f&&porClave.has(f.clave)&&/^(?:si|dale|va)$/.test(t))return tema(porClave.get(f.clave),'seguir');
   return salir('breve',alternar23(h,['Va.','Entendido.','De acuerdo.']))
  }
  if(h.escucha&&!explicito23(t)&&!q.includes('?'))return relatar(raw);
  if((pend==='relato'||pend==='historia')&&/^que (?:me |se me |sentí |senti |tuve |vi |pude |fue |estaba |mi )/i.test(raw)&&!/[?¿]/.test(q))return relatar(raw);
  if(pend==='tema'&&f?.tipo==='tema'&&!explicito23(t)&&!q.includes('?')){
   recordar23(f,raw);
   return salir('aporte','¿Qué te hizo pensar en '+raw.replace(/^mi /,'tu ')+'?')
  }
  if((pend==='idea'||f?.tipo==='idea'&&/^(?:para |es que |porque |seria |quiero que |y )/.test(t))&&!explicito23(t)&&!q.includes('?')){
   recordar23(f,raw);f.meta=raw;
   const meta=raw.replace(/^para (?:que )?/i,'').replace(/\bmi(s?)\b/gi,'tu$1').replace(/\bconmigo\b/gi,'contigo').replace(/\bme\b/gi,'te');
   return salir('aporte',/^para que /i.test(raw)?'Entonces quieres que '+meta.replace(/\bmi /i,'tu ')+'. ¿Cómo te imaginas ese momento?':'Entiendo, buscas «'+meta+'». ¿Cómo sabrías que funcionó?')
  }
  if(!explicito23(t)&&!q.includes('?')&&!/^(?:explicame|hablame|me referia|dime|define|recuerda|aprende|cuentame|traduce|quiero aprender|me gusta|para mi|si |cuando |no me|mejor |deshaz |papel )/.test(t)&&
    (pend==='historia'||pend==='relato'||/^(?:ayer |mañana |hoy |anoche |el (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo) |esta (?:tarde|mañana|noche) |y hoy |y luego |al final |resulta que |el otro dia )/.test(t)||f?.tipo==='relato'&&/^(?:y |pero |al |despues |porque |se |entonces |la |el |al final |luego |es que |me )/.test(t))){
   return relatar(raw,pend==='historia'&&!h.escucha)
  }
  return previo()
 }
 function prioridad(q,state,memoria=[]){
  if(q.startsWith('/'))return false;
  if(state?.hilo23?.escucha||state?.hilo23?.ambiguedad)return true;
  const n=normal23(q);
  if([...(state?.hilo23?.hechos||[]),...memoria].some(d=>d.tipo==='respuesta'&&d.k==='r '+n))return true;
  if(/^(?:si te digo|cada vez que|y tu|que me cuentas|como estas|aqui pensando|cuentame algo|muy bien|todo bien|olvida la respuesta|bien gracias)\b/.test(n))return true;
  if(/^(?:estoy entre|dudo entre|no se si|no se que elegir|quiero (?:aprender a programar|aprender python|platicar|hablar|que aprendas)|recuerda que|cuando (?:te |yo )?dig[ao]|hablemos de|que te conte|ahora si|me gustaria aprender a programar|mejor la (?:primera|segunda))\b/.test(n))return true;
  return ['malestar','alegria','escucha','opinion','consejo','saludo','abrir','correccion','volver','resumen'].includes(acto23(n,inferir23(q,pesos)))
 }
 return {...base,answer,prioridad}
}
