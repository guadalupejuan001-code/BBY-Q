import {actualizar23} from './memoria28.mjs';
import {normal23,bajo23} from './intencion23.mjs';
import {nuevo23,cap23} from './hilo23.mjs';
import {decidir24} from './modelo24.mjs';
import {limpia24,clave24,numero24,verso24,decir24,tu24} from './lengua24.mjs';
import {aprende24,ficha24,revisar24,reservado24} from './aprender24.mjs';
import {interpretarEscena24} from './escena24.mjs';

const nueva=()=>({n:0,prev:'inicio',datos:[],salidas:[],preguntas:true,escucha:false,ocultos:[],foco:null,pendiente:null,choque:null});
const esFicha=d=>d.tipo==='voz'||d.tipo==='habito';
const id=d=>d.tipo+' '+d.k;
const publica=d=>({tipo:d.tipo,k:d.k,tema:d.tema,v:d.v,...(d.tipo==='habito'?{etiqueta:d.etiqueta,veces:d.veces,indicio:d.indicio,costumbre:d.costumbre}:{})});
function unidas(h,f){
 const v=[...h.datos].reverse();
 for(const d of f)if(!h.ocultos.includes(id(d))&&!v.some(x=>id(x)===id(d)))v.push(d);
 return v
}
export function notas24(state,f=[]){
 const h=state.sesion24||nueva();
 return unidas(h,f).filter(esFicha).map(d=>({texto:ficha24(d),conservada:f.some(x=>id(x)===id(d)&&x.v===d.v),tipo:d.tipo,indicio:!!d.indicio}))
}
const privacidad=/^(?:no (?:te )?quiero (?:que (?:tu )?(?:sepas|conozcas|preguntes|averigues)|decir(?:te)?|contar(?:te)?|hablar de|explicar(?:te)?)|prefiero (?:no (?:decir|hablar|contar|explicar)|guardarme|reservarme)|es (?:algo )?(?:privado|personal|un secreto)|eso (?:es privado|me lo guardo)|no preguntes (?:por que|el motivo))/;
const limite=/^(?:no |ahora |solo |por ahora |de momento |hoy )?(?:(?:solo )?(?:quiero |prefiero )?(?:que me (?:leas|escuches)|desahogarme|escucha(?:me)?|leeme)|sin (?:darme )?(?:consejos|soluciones)|me des (?:consejos|soluciones)|quiero (?:consejos|soluciones))$/;
const fuente=/^(?:y |pero |dime |entonces )*(?:como (?:lo )?(?:sabes|supiste)(?: eso)?|como llegaste a (?:eso|esa conclusion)|en que te (?:basas|basaste)|de donde (?:lo |te )?(?:sacaste|sabes)|que (?:te hace|te hizo) (?:pensar|decir)|que pista|de donde viene (?:esa|eso)|por que (?:lo )?dices|que te dije para)/;
const fuenteCorta=/^(?:y |pero )?(?:por que|como asi)$/;
const finLimite=/^(?:y |bueno |ahora |ahora si |ya |si )*(?:puedes (?:aconsejarme|opinar|darme un consejo)|dime que hago|dame (?:un consejo|tu opinion)|quiero (?:una sugerencia|un consejo)|que (?:harias|me (?:aconsejas|recomiendas)|opinas|hago)|tienes una recomendacion)/;
const sesion=/^(?:que (?:aprendiste|has aprendido|sabes|recuerdas) (?:de|sobre|en) (?:mi|esta (?:charla|conversacion)|mis (?:expresiones|preferencias|habitos))|(?:ver |muestra |dime )?(?:mis |las )?asociaciones(?: aprendidas)?|que (?:has )?aprendido (?:aqui|de mi)|que aprendiste hoy)$/;
const forma=/^(?:guarda|conserva|recuerda|olvida|borra|elimina) (?:mis asociaciones|las asociaciones|lo aprendido aqui|lo aprendido en (?:este hilo|esta charla)|esto para (?:despues|otra vez)|lo que (?:me (?:sirve|ayuda)|aprendiste de mi))$/;
const pista=/^(?:no quiero|no te quiero|prefiero|cuando |si |a mi |entre nosotros|en casa|me referia|yo llamo|aqui |con |hoy |ando |otra vez|oye |el |la |guarde|deje|puse|tengo|traia|estoy|me siento|ayer |antes |ahora |mi |como sabes|cual |donde |que me|cambiemos |me da )/;
export function conversador24(base,b,perfil=[]){
 revisar24(perfil);
 const predice=(q,h)=>b?decidir24(q,h?.prev||'inicio',b):{seguro:false,acto:'base',cobertura:0,margen:0};
 function prioridad(q,state={},memoria=[]){
  if(q.startsWith('/'))return false;
  const t=normal23(q),h=state.sesion24,p=predice(q,h);
  return base.prioridad(q,state,memoria)||!!h?.pendiente||!!h?.choque||!!h?.privado||!!h?.escucha||sesion.test(t)||forma.test(t)||fuente.test(t)||p.seguro&&p.acto!=='base'||/^(?:como aprendes|como construyes|puedes aprender|no guardes|ya puedes aprender|siempre que |en (?:el |la |mi |tu )|anotar |me preocupa )/.test(t)||pista.test(t)&&!/(?:circuito|ejemplo o[0-9]|maquina de estados)/.test(t)
 }
 function answer({q,state={},memoria=[],archivo=perfil}){
  const raw=limpia24(q),t=normal23(raw);
  if(!state.adaptive11)state.adaptive11={profile:base.learn.blank()};
  const a=state.hilo23??=nuevo23(),h=state.sesion24??=nueva(),pausa=!!state.adaptive11.profile.paused;
  const pred=predice(q,h),acto=pred.seguro?pred.acto:'otro';
  const esPregunta=/[?¿]/.test(q)||/^(?:y |pero |dime |entonces )*(?:donde |por que |cuando (?:es|era|quedo|sera|fue|toca) |cuant[oa]s? |como |quien |que (?:hago|hice|era|es|me|puedo|significa|dije)|a quien |en que |sabes |te acuerdas |recuerdas |cual )/.test(t);
  const listaDe=tipo=>unidas(h,archivo).filter(x=>x.tipo===tipo);
  const busca=(tipo,k)=>listaDe(tipo).find(x=>x.k===k);
  const abrirConsejo=()=>{h.escucha=a.escucha=false};
  const descarta=(tipo,k)=>{
   const clave=tipo+' '+k;
   h.datos=h.datos.filter(x=>id(x)!==clave);
   for(let i=archivo.length-1;i>=0;i--)if(id(archivo[i])===clave)archivo.splice(i,1);
   h.fuente=null;h.salidas=[];a.respuestas=[]
  };
  const guarda=(tipo,tema,v,mas={})=>{
   const d={tipo,tema,k:clave24(tema),v,n:h.n,origen:raw,...mas};
   if(!pausa||!esFicha(d)){
    h.datos=[...h.datos.filter(x=>id(x)!==id(d)),d].slice(-160);
    h.foco={tipo,k:d.k}
   }
   return d
  };
  function salir(p){
   const d=p.dato;
   let text=decir24(p,h);
   if(pausa&&d&&esFicha(d)&&d.n===h.n)text='El aprendizaje está en pausa. No añadí esa asociación.';
   if((!h.preguntas||h.escucha)&&p.plan!=='verso')text=text.replace(/\s*¿[^?]*\?/gu,'').trim()||'Te sigo leyendo.';
   if(!text)text='Me falta un detalle para responderte.';
   if(p.plan!=='fuente')h.fuente=d&&(!pausa||d.n!==h.n)?{...d}:null;
   h.salidas=[...h.salidas,text].slice(-8);h.anterior=p.plan;
   a.turno++;a.respuestas=[...a.respuestas,text].slice(-8);a.ultima='sesion24';a.pendiente='';
   return {state,result:{text,action:p.plan+'24',intent:acto,status:text.endsWith('?')?'ask':'answer'},route:'dialogo24',clasificacion:pred}
  }
  const di=(texto,plan='charla',dato)=>salir({texto,plan,dato});
  function legado(frase=q){
   const r=base.answer({q:frase,state,memoria});r.state.sesion24=h;
   const prev=r.state.hilo23;
   h.preguntas=prev.preguntas;h.corto=prev.corto;
   if(prev.escucha)h.escucha=true;
   if(['cambio23','tema23','opinar23'].includes(r.result.action))h.escucha=prev.escucha;
   if(h.animo&&['cambio23','tema23','iniciativa23'].includes(r.result.action))h.animo.interrumpido=true;
   if(/pausa/.test(r.result.action)||/pausa el aprendizaje/.test(t))h.animo=null;
   if(h.privado&&/por qu[eé]|motivo|causa|qu[eé] pas[oó]/i.test(r.result.text)&&!esPregunta)r.result.text='Te escucho. Puedes seguir por donde quieras.';
   if(h.escucha||!h.preguntas)r.result.text=r.result.text.replace(/\s*¿[^?]*\?/g,'').trim()||'Te sigo leyendo.';
   r.result.text=r.result.text.replace(/\bde el /g,'del ').replace(/\ba el /g,'al ');
   if(r.result.status==='ask'&&!r.result.text.includes('?'))r.result.status='answer';
   h.fuente=null;h.anterior='base';h.salidas=[...h.salidas,r.result.text].slice(-8);
   return {...r,clasificacion:pred}
  }
  h.n++;h.prev=acto;if(pausa)h.animo=null;
  if(/^(pausa el aprendizaje|reanuda el aprendizaje|que aprendiste|que has aprendido|repaso local)$/.test(t))return legado();
  if(/^(?:no (?:quiero que (?:aprendas|guardes|recuerdes)|aprendas|guardes nada)|deja de (?:aprender|guardar)|pausa (?:la memoria|tu aprendizaje))/.test(t)&&!/^(?:no guardes|no lo guardes) (?:que |mi )/.test(t)){
   h.animo=null;return legado('Pausa el aprendizaje')
  }
  if(/^(?:ya |ahora |ahora si )?(?:puedes (?:volver a )?aprender|reanuda la memoria|vuelve a aprender)$/.test(t))return legado('Reanuda el aprendizaje');
  if(/^(?:y |tu )*(?:como aprendes|como (?:aprendiste|aprendes) de mi|puedes aprender|aprendes (?:de mi|cuando|mientras)|como funciona tu memoria|que puedes aprender)/.test(t))
   return di('Si me cuentas que algo te sirvió, puedo relacionarlo con una situación parecida. Si pasó una vez, lo trato como una pista. Puedes revisar mis asociaciones y pedirme que las olvide.','capacidad');
  if(/^(?:y |tu )*como (?:piensas|razonas|(?:armas|construyes|formas|decides|generas|preparas) (?:una |tus? |la |que )?(?:frase|respuesta|decir|contestar|responder))/.test(t))
   return di('Intento reconocer qué buscas y qué detalles ya me diste. A veces puedo combinarlos en una frase nueva y otras veces uso una respuesta preparada. Si falta una pieza, puedo pedirte que la aclares.','capacidad');
  if(forma.test(t)){
   if(/^(olvida|elimina|borra)/.test(t)){
    const n=notas24(state,archivo).length;
    archivo.splice(0);h.datos=h.datos.filter(d=>!esFicha(d));h.asunto=null;h.animo=null;h.fuente=null;h.salidas=[];a.respuestas=[];
    return di(n?'Borré las asociaciones personales de esta edición.':'No había asociaciones para borrar.','olvido')
   }
   if(pausa)return di('El aprendizaje está en pausa. No guardé asociaciones.');
   const guardar=unidas(h,archivo).filter(esFicha).filter(d=>!d.indicio).map(publica);
   if(!guardar.length)return di('Aún no tengo expresiones ni hábitos claros para conservar. Una experiencia aislada se queda en este hilo.');
   if(guardar.length>48)return di('Hay más de 48 asociaciones. Quita alguna antes de guardarlas.');
   revisar24(guardar);
   const propias=guardar.filter(d=>d.tipo!=='voz'||!actualizar23(memoria,a,d.k,d.v)||archivo.some(v=>v.tipo==='voz'&&v.k===d.k));
   archivo.splice(0,archivo.length,...propias);
   return di('Conservé '+guardar.length+(guardar.length===1?' asociación.':' asociaciones.'),'guardar')
  }
  if(sesion.test(t)||t==='que guardaste'){
   const notas=notas24(state,archivo).filter(x=>t!=='que guardaste'||x.conservada);
   if(notas.length){
    const viejos=t==='que guardaste'?memoria.length:a.hechos.length+memoria.length;
    const pref=viejos?legado().result.text+' ':'';
    return di(pref+notas.map(x=>x.texto).join(' '),'notas')
   }
   if(!/^(?:que (?:recuerdas|sabes) (?:de|sobre) mi|que guardaste)$/.test(t))return di('En este hilo aún no he identificado expresiones ni hábitos tuyos.','notas')
  }
  if(/^olvida |^borra |^elimina /.test(t)){
   const clave=clave24(t.replace(/^(?:olvida|borra|elimina) (?:lo de |la expresion |la asociacion (?:con |de |para )?|el habito (?:de )?)?/,''));
   const d=unidas(h,archivo).find(x=>esFicha(x)&&(x.k===clave||clave24(x.tema)===clave));
   if(d){
    descarta(d.tipo,d.k);
    if(d.tipo==='voz')for(const arr of [memoria,a.hechos])for(let i=arr.length-1;i>=0;i--)if(arr[i].tipo==='expresion'&&clave24(arr[i].titulo)===d.k)arr.splice(i,1)
    return di('Quité esa asociación.','olvido')}
   return legado()
  }
  if(reservado24(raw)&&!esPregunta)return di('Evita poner aquí datos privados o claves. No aprendí nada de ese mensaje.','privado');
  if(/^(?:recuerda que\b|memoriza\b|anota\b|guarda\b|aprende que\b|cuando (?:te |yo )?diga |cuando (?:te |yo )?digo .{1,65} quiero decir |si te digo|cada vez que te diga|no guardes|solo en este chat|no lo guardes)/.test(t)||[...memoria,...a.hechos].some(x=>x.tipo==='respuesta'&&x.k==='r '+t))return legado();
  if(privacidad.test(t)||acto==='limite'&&/guardarme|por que|motivo|razon|contar el/.test(t)){
   h.privado=true;return di('Entendido. Puedes reservarte el motivo. Seguimos con la parte que quieras compartir.','limite')
  }
  if(h.privado&&/(que|cual|sabes|dije|conte).*(?:razon|motivo|por que|causa|me impulsa)/.test(t))return di('El motivo te lo reservaste. No lo sé.','limite');
  if(/^(?:ya |ahora )?(?:si )?(?:puedes (?:preguntar|saber) (?:el motivo|la razon|por que)|te cuento el motivo)/.test(t)){
   h.privado=false;return di('Te leo.','limite')
  }
  if(/(?:sin (?:intentar |tratar de )?(?:arreglar|resolver)|solo (?:busco|necesito|quiero) (?:tu )?compañia|(?:me |solo )?acompañame |solo (?:te pido que |necesito que )?me escuches)/.test(t)){
   h.escucha=a.escucha=true;return di('Aquí estoy, te escucho.','escucha')
  }
  if((limite.test(t)&&!/^(?:quiero (?:consejos|soluciones)|no quiero (?:que me escuches|desahogarme))$/.test(t))||acto==='limite'&&/(?:escuch|sin consejo|leeme|ahorrate|no me des)/.test(t)){
   h.escucha=a.escucha=true;return di('Te escucho. Cuéntamelo a tu ritmo.','escucha')
  }
  if(/^(?:ya |ahora |ahora si )?puedes (?:volver a )?preguntar/.test(t))abrirConsejo();
  if(finLimite.test(t)||acto==='consejo'&&/aconsej|consejo|recom|sugeren|opinar/.test(t))abrirConsejo();
  if(/^(?:no me hagas preguntas|sin preguntas|no preguntes|ahora si puedes preguntar|ya puedes preguntar|ya puedes preguntarme)$/.test(t))return legado();
  if(fuente.test(t)||acto==='fuente'&&/pista|sabes|basas|sacaste|hace pensar|dije|llegaste/.test(t)||h.fuente&&fuenteCorta.test(t)){
   const d=h.fuente;
   if(d?.tipo==='saldo')return di(d.cuenta+' = '+d.v+' '+d.moneda+'.','fuente');
   if(d?.enlace)return di('Relacioné «'+d.enlace+'» con «'+d.significa+'» y con lo que me contaste sobre '+tu24(d.v)+'.','fuente');
   if(d?.origen){
    const origen=d.n===h.n-1?'Me acabas de decir':'Me dijiste';
    return di(origen+' «'+d.origen+'».'+(d.devuelto?' Después mencionaste la devolución.':d.indicio?' Lo tomo como un ejemplo, podría ser distinto esta vez.':''),'fuente')
   }
   if(d&&esFicha(d))return di('Lo conservaste en tus asociaciones personales. '+ficha24(d),'fuente');
   if(/pista|de donde sacaste|en que te basas/.test(t)&&!a.hilos.length)return di('No tengo una fuente para afirmarlo.','duda')
  }
  const v=t.match(/(?:verso|linea|frase)(?: cort[ao]| cortit[ao])? de ([a-z]+|\d+) palabras? (?:que )?(?:termine|acabe|cierre) (?:en |con )?([\p{L}]+)$/u);
  if(v){
   const r=verso24(numero24(v[1]),raw.match(/([\p{L}]+)$/u)?.[1]||v[2]);
   return di(r||'Puedo intentar entre dos y diez palabras con una palabra final.','verso')
  }
  const c={t,raw,h,acto,pred,listaDe,busca,guarda,descarta,abrirConsejo,esPregunta};
  if(/^(?:que se supone que hiciste|que hiciste|que has hecho|que entendiste|de que estabamos hablando|cual era el tema|que te conte|que recuerdas de eso)$/.test(t)&&h.fuente){
   const d=h.fuente;
   if(esFicha(d))return di(ficha24(d),'recordar',d);
   if(d.tipo==='gusto')return di('Te gusta '+tu24(d.v)+'.'+(d.motivo?' Dijiste «'+d.motivo+'».':''),'recordar',d);
   if(['lugar','agenda','saldo','prestamo'].includes(d.tipo))return salir({plan:({lugar:'lugar',prestamo:'tenencia',agenda:'fecha',saldo:'saldo'})[d.tipo],dato:d})
  }
  if(/^como (?:funciona|funcionan|se entiende|se explica) (?:el |la |los |las )?/.test(t)&&!h.fuente)return legado(t.replace(/^como (?:funciona|funcionan|se entiende|se explica) /,'qué es '));
  if(/^que (?:me contaste|me dijiste|hablamos) (?:de|sobre) /.test(t))return legado('volvamos a '+t.replace(/^que (?:me contaste|me dijiste|hablamos) (?:de|sobre) /,''));
  if(/^(?:llevo (?:un rato|horas|dias)|me quede|he estado) pensando$/.test(t))return legado('aquí pensando');
  if(/^(?:como va todo|que tal todo|que tal andas|que cuentas hoy|como andamos)$/.test(t))return legado('cómo estás');
  if(/^(?:(?:hoy|yo|ahora|oye|te) )*(?:queria|quiero|tengo ganas de|ando con ganas de) (?:contarte|platicarte|decirte) (?:algo|una cosa|lo que me paso)(?: corto| corto y rapido| breve| nuevo| rapido| interesante)?$/.test(t))return legado('te quiero contar algo');
  if(/^(?:hola otra vez|hola de nuevo|tienes un rato|hablemos un rato|andas por ahi|estas por ahi|quiero platicar un rato)$/.test(t))return di('Aquí estoy'+(state.nick?', '+state.nick:'')+'. ¿Qué tienes en mente?','abrir');
  if(/^(?:vamos a cambiar de tema|pasemos a otro tema)$/.test(t))return legado('cambiemos de tema');
  if(!pausa&&h.fuente?.enlace&&/^(?:no|no era eso|te equivocaste|entendiste mal|no es eso)$/.test(t)){
   h.animo=null;h.asunto=null;return di('De acuerdo, retiro esa interpretación. ¿Qué querías decir aquí?','correccion')
  }
  if(/^(?:me gustaria que |quiero que |quisiera que )?(?:tengas|tuvieras|ten|toma|tomaras|tomes|muestres|muestra) (?:un poco |la )?(?:mas )?iniciativa/.test(t)){
   if(h.escucha)return di('De acuerdo. Te propongo un tema cuando quieras volver a conversar.','estilo');
   return legado('cuéntame algo')
  }
  if(/^(?:que me (?:gusta|encanta)|que dije que me gusta|que te dije que me gusta|que es lo que mas me gusta)(?: de (?:eso|esto))?$/.test(t)&&listaDe('gusto').length){
   const d=listaDe('gusto')[0];return di('Me dijiste que te gusta '+tu24(d.v)+'.','recordar',d)
  }
  const gusto=raw.match(/^(?:(?:a m[ií]|a mi tambi[eé]n|pues|oye|en realidad)[, ]+)?me (gusta|encanta|apasiona|fascina) (.{2,98})$/i);
  if(gusto&&!esPregunta&&!pausa&&!/\b(?:cuando|si|porque|que|como)\b/.test(bajo23(gusto[2]))){
   const valor=gusto[2].replace(/ (?:xd+|jaja)$/i,'');
   const d=guarda('gusto','preferencia',valor);
   const x=tu24(valor),musica=/^el ritmo$|^la letra$|^la melodia$/.test(bajo23(valor));
   if(h.escucha)return di('Te sigo.','escucha',d);
   if(musica)return di('Te atrae '+x+'. ¿Hay alguna canción que te venga a la mente enseguida?','gusto',d);
   if(a.hilos[0]?.tipo==='tema'&&a.pendiente==='tema')return di('¿Qué fue lo primero que te atrajo de '+x+'?','gusto',d);
   return di('¿Qué es lo que más disfrutas de '+x+'?','gusto',d)
  }
  if(h.anterior==='gusto'&&h.fuente?.tipo==='gusto'&&/^(?:porque |es que |me |cuando |puedo )/.test(t)&&!esPregunta){
   const anterior=h.fuente.v;
   const motivo=raw.replace(/^(?:porque|es que) /i,'');
   const d=guarda('gusto','preferencia',anterior,{motivo});
   return di('Ahora entiendo mejor qué te atrae de '+tu24(anterior)+'. Me quedo con lo que dijiste, «'+motivo+'».','gusto',d)
  }
  const plan=aprende24(c)||interpretarEscena24(c);
  if(plan)return salir(plan);
  if(acto==='consejo'&&/^(?:ya puedes|ahora si quiero|ya estoy|tienes una|ahora si dame|ahora dime)/.test(t)){
   if(h.privado)return di('Podemos dejar el motivo aparte. Empezaría por elegir una cosa pequeña que sí esté en tus manos cambiar hoy.','consejo');
   return legado('Ahora sí, ¿qué me aconsejas?')
  }
  if(acto==='limite'&&/(?:soluci|consej|prefier|guardarme)/.test(t)&&!/quiero un|dame|puedes/.test(t)){
   h.escucha=a.escucha=true;return di('Está bien, te leo.','escucha')
  }
  
  if(!esPregunta&&/(?:ahora |ya |y )?(?:estoy|me siento|quede|me quede) (?:mas |muy |mucho mas )?(?:tranquil[oa]|aliviad[oa]|en paz)\b/.test(t)&&!/\bno\b/.test(t)){
   return di('Qué alivio. Me alegra que ahora sientas un poco más de calma.','animo')
  }
  if(acto==='sentir'&&!esPregunta&&/\b(?:emociona|ilusion|nervios|pena|alegra|temo|da miedo|asusta|entusiasma)\b/.test(t)&&!/\b(?:no|nunca|si)\b/.test(t)){
   const alegre=/emociona|alegra|ilusion|entusiasma/.test(t);
   return salir({plan:'animo',texto:alegre?'Se nota que eso te ilusiona.':'Parece que esto te inquieta.',pregunta:h.privado?'':'¿Quieres contarme más?'})
  }
  if(acto==='localizar'&&esPregunta&&/(?:puse|guarde|escondi|deje)/.test(t)&&!listaDe('lugar').length)return di('No me has dicho dónde lo dejaste.','duda');
  if((acto==='aplicar'&&esPregunta||/^que (?:me|suelo) /.test(t))&&/me (?:suele |)(?:sirve|servir|ayuda)|suelo hacer|me funciona/.test(t)&&!listaDe('habito').length)return di('No sé todavía qué te funciona en ese caso.','duda');
  return legado()
 }
 return {...base,answer,prioridad}
}
