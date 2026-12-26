import {bajo23,normal23} from './intencion23.mjs';
export const limpio23=s=>s.trim().replace(/^[¿?¡!.,\s«»"'“”]+|[¿?¡!.,\s«»"'“”]+$/gu,'').trim();
export const cap23=s=>s?s[0].toUpperCase()+s.slice(1):'';
export const fin23=s=>/[.!?…]$/.test(s)?s:s+'.';
export const clave23=s=>bajo23(s).replace(/^(?:(?:el|la|unos|unas|las|los|un|una|mi|mis|tu|tus|lo de|de|del|al|a) )+/,'');
const palabras=s=>clave23(s).split(' ').filter(x=>x.length>2&&!/^(?:las|los|sus|nos|mis|tus|con|del|sin|por|para|que|como|fue|desde|era|pero|cuando|tengo|hoy|ayer|otro|una)$/.test(x));
export function nuevo23(){
 return {turno:0,hilos:[],hechos:[],voces:[],ultimas:[],respuestas:[],preguntas:true,corto:false,escucha:false,orden:0,pendiente:'',ultima:'',cambio:false};
}
export function abrir23(h,titulo,tipo='libre',nuevo=false){
 const clave=clave23(titulo);
 let item=nuevo?null:h.hilos.find(r=>r.tipo===tipo&&r.clave===clave);
 if(!item)item={tipo,clave,titulo,datos:[],vistas:0,paso:0,id:++h.orden,usados:[]};
 enfocar23(h,item);return item
}
export function enfocar23(h,item){
 h.hilos=[item,...h.hilos.filter(r=>r!==item)].slice(0,12);
 h.cambio=false;h.pendiente='';h.escucha=false;h.ambiguedad=null;
}
export function encontrar23(h,raw){
 const k=clave23(raw),tokens=new Set(palabras(k));
 const score=s=>palabras(s).reduce((t,p)=>t+Number(tokens.has(p)),0);
 const opciones=h.hilos.map(f=>[f,Number(f.clave===k)*100+score(f.clave)*4+score(f.datos.join(' '))]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]);
 return opciones.filter(a=>a[1]===opciones[0][1]).map(a=>a[0])
}
export function recordar23(f,s){
 const x=limpio23(s).slice(0,310);
 if(x&&f.datos.at(-1)!==x)f.datos=[...f.datos,x].slice(-12);
}
function narrar23(oracion){
 const gramatica={voy:'vas',saldré:'saldrás',ire:'irás',fui:'fuiste',fuiste:'fuiste',compre:'compraste',estuve:'estuviste',hice:'hiciste',vi:'viste',visite:'visitaste',sali:'saliste',construi:'construiste',arme:'armaste',trabaje:'trabajaste',probe:'probaste',pinte:'pintaste',camine:'caminaste',lei:'leíste',cocine:'cocinaste',dibuje:'dibujaste',lleve:'llevaste',jugué:'jugaste',jugue:'jugaste',llegue:'llegaste',estoy:'estás',estudio:'estudias',tengo:'tienes',aprendi:'aprendiste',termine:'terminaste',dormi:'dormiste',conoci:'conociste',quiero:'quieres',pude:'pudiste',pelee:'peleaste',ando:'andas',perdi:'perdiste',siento:'sientes',tuve:'tuviste',regrese:'regresaste',olvide:'olvidaste',viaje:'viajaste',salimos:'salieron',hicimos:'hicieron',probamos:'probaron',fuimos:'fueron',escribi:'escribiste',deje:'dejaste',recibi:'recibiste'};
 const m=oracion.match(/^((?:(?:ayer|hoy|ayer por la tarde|anoche|anteayer|el lunes|el martes|el domingo|el viernes|el s[aá]bado|al final|entonces|y|pero|porque|esta vez|mi|no|yo|me|lo|la|es que) )*)([\p{L}]+)(.*)$/iu);
 const esp=s=>s.replace(/\bmi(s?)\b/gi,'tu$1').replace(/\bme\b/gi,'te').replace(/^yo /i,'').replace(/^y /i,'');
 if(m&&Object.hasOwn(gramatica,bajo23(m[2]))&&!/\b(?:yo|mi|me) (?:dijo|dio|regalo)\b/.test(bajo23(oracion)))return cap23(esp(m[1])+gramatica[bajo23(m[2])]+esp(m[3]));
 if(/^(?:la |el |me |mi |se |es |despues |luego )/.test(bajo23(oracion)))return cap23(esp(oracion));
 return 'Me dijiste «'+oracion+'»'
}
export function resumen23(f){
 if(!f)return 'Este hilo acaba de empezar. Aún no tengo un tema para retomar.';
 if(f.tipo==='decision')return 'Estabas entre '+f.opciones.join(' y ')+(f.elegida?'. Elegiste '+f.elegida:'')+(f.motivo?' por '+f.motivo:'')+'.';
 if(f.tipo==='idea')return 'Tu idea era «'+f.titulo+'».'+(f.datos.length>1?' Después añadiste «'+f.datos.at(-1)+'».':'');
 if(f.tipo==='tema')return 'Hablábamos de '+f.titulo+'.'+(f.meta?' Querías '+f.meta+'.':'')+(f.datos.length?' También dijiste «'+f.datos.at(-1)+'».':'');
 if(f.tipo==='cuento')return 'Estábamos inventando una historia sobre '+f.titulo+'. '+(f.ultimo||'');
 if(!f.datos.length)return 'Hablábamos de '+f.titulo+'.';
 const partes=f.datos.length<=3?f.datos:[f.datos[0],...f.datos.slice(-2)];
 return partes.map(x=>fin23(narrar23(x))).join(' ');
}
export function alternar23(h,opciones){
 const r=opciones.find(x=>!h.respuestas.includes(x));
 return r||opciones[h.turno%opciones.length]
}
export function explicito23(t){
 return /^(?:por que|que|quien|como|cuando|donde|cuanto|recuerdas|te acuerdas|me dices|quieres|puedes|a quien|con quien|cual|por donde|y (?:tu|por que|que|si|ahora|como))\b/.test(t)
}
export function acto23(t,ml){
 const corto=t.split(' ').length<=10;
 if(/(?:sin (?:darme )?(?:consejos|soluciones)|solo (?:escucha|quiero (?:hablar|que me escuches|desahogarme))|no (?:me (?:des (?:consejos|soluciones)|aconsejes)|(?:quiero|necesito|busco|queria).*(?:consejo|solucion|aconsej))|dejame (?:hablar|terminar)|desahogarme|solo (?:que )?(?:me )?escuchar)/.test(t))return 'escucha';
 if(/^(?:no (?:era|quise decir|dije) eso|no (?:es|fue) lo que (?:yo )?(?:te )?(?:pregunte|dije|quise decir)|(?:me )?entendiste (?:mal|otra cosa)|no me (?:entiendes|entendiste)|te equivocaste|no te (?:he )?dije eso|no (?:es|fue) eso|no me referia a eso)/.test(t))return 'correccion';
 if(/^(?:(?:y|pero|dime|entonces|a ver|recuerdas|me recuerdas|te acuerdas|aun recuerdas|ahora) )*(?:de que (?:estabamos |te |hemos )?(?:habla|platic|convers)|en que (?:nos )?(?:quedamos|ibamos)|por donde ibamos|que (?:fue lo (?:ultimo|primero) que |es lo que )?te (?:he |habia |acabo de )?(?:dije|conte|dicho|contado|decir)|que (?:recuerdas|entendiste) (?:de lo que|de esta)|lo que te (?:dije|conte)|resume (?:la|nuestra) (?:charla|conversacion))/.test(t))return 'resumen';
 if(/^(?:(?:bueno|ahora|mejor|ya|si|y|pues|pero|entonces|tu|a ti|dime|ahora si|eso|lo que) )*(?:que (?:te parece|piensas|opinas|dirias)|como (?:lo |la )?ves|dame tu (?:opinion|punto de vista)|dime (?:tu opinion|lo que piensas)|quiero tu opinion)(?: (?:de (?:eso|ello|todo esto)|tu|eso|ahora|al respecto|de esto|de mi idea|en serio|entonces|sinceramente))*$/.test(t))return 'opinion';
 if(/^(?:(?:bueno|ahora|ya|si|y|pues|entonces|tu|a ver|dime|pero|mejor) )*(?:que (?:recomiendas|sugieres|hago|puedo hacer|harias|me (?:recomiendas|aconsejas|sugieres))|dame (?:un |una )?(?:consejo|ideas?|solucion)|aconsejame|ayudame|por donde (?:empiezo|arranco|comienzo)|como (?:empiezo|lo hago|lo resuelvo|lo arreglo)|que (?:debo|deberia) hacer|cual (?:es|seria) el primer paso)(?: (?:yo|ahora|primero|entonces|con eso|en mi lugar|para empezar|tu|en mi caso|al respecto|que haga))*$/.test(t))return 'consejo';
 if(/^(?:y |entonces |pero |eso |tu |dime )*(?:por que|porque|por que (?:dices eso|lo dices|crees eso|piensas eso|seria asi|eso|no)|como (?:lo )?sabes(?: eso)?|en que te basas|cual es (?:la |el )?(?:motivo|razon))$/.test(t))return 'razon';
 if(/^(?:ahora |y |vale |bien |a ver |si |entonces |pero )*(?:dame |ponme |quiero |me das |me pones |dime |puedes darme )?(?:un |una |otro |otra |algun |por )?(?:ejemplos?|caso|analogia|comparacion)(?: (?:concreto|real|practico|facil|mas|de eso|distinto|diferente|cotidiano|sencillo|simple|con eso))*$/.test(t))return 'ejemplo';
 if(/^(?:y |pero |ahora |mejor |mas )*(?:mas corto|mas breve|corto|resumelo|resumeme eso|en (?:una (?:frase|linea|oracion)|pocas palabras)|ve al grano|sin (?:tanto )?rollo|menos texto|dilo (?:breve|corto)|resumido|mas resumido)$/.test(t))return 'corto';
 if(/^(?:y |pero |no |a ver )?(?:no (?:te |lo )?entiendo|no (?:te |lo )?entendi|me perdi|en cristiano|como asi|mas simple|mas sencillo|mas facil|a que te refieres|como que|que significa eso|explica(?:me)?(?:lo)? (?:eso|mejor|mas simple))$/.test(t))return 'explicar';
 if(/^(?:y |si |ahora |dale |anda |pero )*(?:luego|ya|ya con eso|que sigue|continua|sigue|dime mas|cuentame mas|que mas|eso es todo|continua con eso|algo mas|que paso despues|y despues|profundiza|que viene despues)$/.test(t)&&t!=='ya')return 'seguir';
 if(/^(?:(?:y|ahora|pero|a ver|dime|a ti|tu) )*(?:que (?:te gustaria|quieres|quisieras|te interesa|aprenderias|prefieres)|te gusta (?:hablar|platicar|conversar)|tienes (?:suenos|curiosidad))(?: (?:a ti|aprender|hacer|conocer|saber|ser|tu|de mi|mas|ahora|primero))*$/.test(t))return 'deseo';
 if(/^(?:hola |hey |y |que onda |buenas |tu )*(?:como (?:te va|estas|andas|amaneciste|va todo|te sientes|te fue|te ha ido)|que (?:cuentas|andas haciendo|haces|tal (?:va )?tu dia)|todo bien)(?: (?:hoy|tu|contigo|ahorita|ahora|por ahi|de verdad))*$/.test(t))return 'bienestar';
 if(/^(?:hola|holi|hey|ola|buenas|que hubo|que onda|que rollo|buenos dias|buen dia|buenas tardes|buenas noches|ey|que tal|quiubo)(?: (?:de nuevo|como vas|amiga|mi gente))*$/.test(t))return 'saludo';
 if(/^(?:cuentame algo|preguntame algo|elige tu|saca (?:un )?tema|sorprendeme|empieza tu|hazme (?:una )?pregunta|no se de que (?:hablar|platicar)|(?:de que|que) (?:te gustaria|quieres) (?:hablar|platicar)|me aburro)$/.test(t))return 'iniciativa';
 if(/^(?:te (?:voy a |quiero )?(?:contar|cuento|platico) (?:una cosa|algo|un secreto)|quiero (?:hablar|platicar)(?: contigo)?|te puedo (?:contar|decir) algo|quieres (?:saber|que te cuente) algo|podemos (?:hablar|charlar|platicar)|sabes que|tengo (?:algo que decirte|una historia))$/.test(t))return 'abrir';
 if(/^(?:de nada|mil gracias|muchas gracias|gracias(?: por (?:escucharme|entenderme|la ayuda|todo))?|te lo agradezco)$/.test(t))return 'gracias';
 if(/^(?:jaja|xd+|era (?:un )?(?:chiste|broma)|es (?:broma|sarcasmo)|te estoy (?:molestando|vacilando))$/.test(t))return 'humor';
 if(/^(?:si|ok|vale|sip|dale|tal cual|aja|claro|si claro|va|exacto|eso mismo|asi es|justo eso|entendi|entendido|ya entendi|tienes razon|de acuerdo)$/.test(t))return 'acuerdo';
 if(/^(?:hoy |ayer |ultimamente |la verdad |me siento |estoy |ando |ya |muy |un poco |bien |super |algo )*(?:frustrad[oa]|triste|cansad[ao]|preocupad[oa]|agotad[oa]|de malas|enojad[oa]|nervios[oa]|estresad[oa]|harto|harta|me siento mal|me fue mal|tuve un mal dia|mal dia|me da miedo|no me sale|me preocupa|estoy mal)\b/.test(t))return 'malestar';
 if(/^(?:ayer |hoy |ahora |por fin |al fin |me siento |estoy |ando |muy |super |bien |ya )*(?:feliz|content[ao]|emocionad[ao]|orgullos[ao]|lo logre|pude hacerlo|me salio|lo consegui|me fue bien|funciono|me siento bien|de buenas|tengo buenas noticias)\b/.test(t))return 'alegria';
 if(!corto||!ml.segura||ml.cobertura<.48||/^(?:ayer|ma[ñn]ana|mi|el|la|porque|por que |como hago|que es|tengo |quiero aprender|hoy |no se |me gusta|como se llama|y si )/.test(t))return 'otro';
 if(['resumen','alegria','malestar','escucha','volver','cambio','correccion','consejo','opinion','razon','ejemplo','seguir','saludo','identidad','acuerdo'].includes(ml.tipo)&&ml.cobertura<.79)return 'otro';
 return ml.tipo
}
