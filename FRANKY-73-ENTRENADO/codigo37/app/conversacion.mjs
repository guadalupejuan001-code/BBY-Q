/* REVERSE 06. This file and the fitted parameters are identical on both targets.
   Only the conversation state crosses the call boundary. All text is data. */
function makeReverse06(P){
'use strict';
var own=Object.prototype.hasOwnProperty;
function get(o,k){return o&&own.call(o,k)?o[k]:undefined}
function tidy(s){return String(s||'').replace(/\s+/g,' ').replace(/^[¿?¡!.,:; "«»]+|[¿?¡!.,:; "«»]+$/g,'')}
function fold(s){return String(s).toLowerCase().replace(/[áéíóúü]/g,function(w){return 'aeiouu'['áéíóúü'.indexOf(w)]})}
function words(s){return s.match(/[a-z0-9ñáéíóúü]+/ig)||[]}
function norm(s){return words(fold(s)).map(function(w){return get(P.aliases,w)||w}).join(' ')}
function upper(s){return s.slice(0,1).toUpperCase()+s.slice(1)}
function limited(a,n){while(a.length>n)a.shift();return a}
function eq(a,b){return norm(a)===norm(b)}
function choose(arr,num){return arr[(num||0)%arr.length]}
function clean(s){return s.replace(/^(?:oye |pues |bueno |a ver |reverse |mira |y |bro |hermano |we |wey |entonces |dime )+/,'').replace(/ (?:xd+|jaja+|hermano|pues|wey|porfa|bro|reverse)$/,'')}
function namekey(s){return norm(s).replace(/^(?:la |el |las |los |una |un |mi |mis |tu |tus |de )/,'')}
function firstWord(s){return s.split(' ')[0]}
function has(s,w){return (' '+s+' ').indexOf(' '+w+' ')>=0}
function fmt(s){return s.replace(/\s+([?.!,])/g,'$1').replace(/\s+/g,' ')}
function address(s){
 var t={'mi':'tu','mis':'tus','yo':'tú','me':'te','conmigo':'contigo','soy':'eres','quiero':'quieres','tengo':'tienes','estoy':'estás','necesito':'necesitas','queria':'querías','tenia':'tenías','iba':'ibas','necesitaba':'necesitabas','podia':'podías','estaba':'estabas','vivo':'vives','puedo':'puedes','gusta':'gusta'};
 return s.replace(/[a-záéíóúüñ]+/ig,function(w){return get(t,fold(w))||w})
}
function byScore(d){
 return Object.keys(d).sort(function(a,b){return d[b]-d[a]||(a<b?-1:1)})
}
function predict(model,fs){
 var out={},j,t,w;
 for(j=0;j<fs.length;j++){
  w=get(model,fs[j]);if(!w)continue;
  for(t in w)if(own.call(w,t))out[t]=(out[t]||0)+w[t]
 }
 var keys=byScore(out),best=keys[0]||'other';
 return [best,(out[best]||0)-(out[keys[1]]||0),out[best]||0]
}
function intent(text){
 var ts=norm(text).split(' ').slice(0,36),f={'^':1},i,j,t;
 f['0'+ts[0]]=1;
 for(i=0;i<ts.length;i++){
  t=ts[i];f['w'+t]=1;f['s'+t.slice(0,4)]=1;
  if(i)f['p'+ts[i-1]+' '+t]=1;
  if(t.length>3)for(j=0;j<t.length-2;j++)f['c'+t.slice(j,j+3)]=1
 }
 return predict(P.intents,Object.keys(f))
}
var vt={},topics={};
P.verbs.forEach(function(row,i){row.forEach(function(w,j){vt[fold(w)]=[i,j,w]})});
Object.keys(P.topics).forEach(function(key){P.topics[key].aliases.forEach(function(w){topics[w]=key})});
function symbol(w){
 if(/^(ayer|antier|anteayer|hoy|anoche|mañana|lunes|martes|miercoles|jueves|viernes|sabado|domingo|noche|tarde|madrugada|mediodia)$/.test(w))return 'T';
 if(/^(el|los|las|la|un|una|unos|unas|este|esa|esta|ese|aquel|mis|mi|su|sus|tu|nuestro|nuestra|otro|otra|dos|tres)$/.test(w))return 'D';
 if(/^(de|en|al|a|con|porque|por|para|del|yo|no|nunca|antes|despues|sobre|desde|hacia|sin|ya|que|cuando)$/.test(w))return w;
 return '_'
}
function decode(ws,v){
 var pad=['^','^'].concat(ws,['$','$']),tags=[],h='^',key='*';
 for(var i=0;i<ws.length;i++){
  var a=pad[i],b=pad[i+1],c=pad[i+2],d=pad[i+3],e=pad[i+4],s=i<v?'<':(i>v?'>':'=');
  var fs=['_','x'+c,'b'+b,'d'+d,'s'+s,'f'+s+c,'g'+s+b+c,'p'+b+c+d,'h'+h,'i'+h+c,'u'+h+b+c,'y'+h+c+d,'w'+s+key,'r'+s+key+c,'v'+s+b,'m'+a+b+c,'n'+c+d+e,'k'+s+Math.min(Math.abs(v-i),4)+c,'q'+s+c+d];
  h=predict(P.roles,fs)[0];tags.push(h==='other'?'what':h);
  if(/^(con|en|a|para|por|porque|al|desde|sobre|hacia)$/.test(c))key=c
 }
 return tags
}
function parseEvent(s){
 var raw=words(s.replace(/\b(?:me|se) (?=(?:fui|fue|qued[oó]|volv[ií]|volvi[oó])\b)/ig,'')),ws=raw.map(fold),v=-1,vb,i,lbl,k;
 if(!ws.length||ws.length>34||/^(?:que|quien|si|ojala|tal|como|cuando|quizas|quiza|donde|puede|seguro|alguien|creo|cuando|mi|por que|segun|imagina|no se|me dijeron)(?: |$)/.test(norm(s)))return null;
 for(i=0;i<ws.length;i++){
  if(/^(porque|para)$/.test(ws[i])&&v>=0)break;
  var value=get(vt,ws[i]);
  if(!value)continue;
  if(i>0&&/^(el|mi|un|una|los|de|la)$/.test(ws[i-1]))continue;
  if(v>=0||value[1]===2)return null;
  v=i;vb=value
 }
 if(v<0||v>7)return null;
 var head=ws.slice(0,v),tail=ws.slice(v+1),cause=tail.indexOf('porque'),first=vb[1]===0;
 if(cause<0)cause=tail.indexOf('para');
 if(head.indexOf('y')!==-1||head.indexOf('si')!==-1||tail.slice(0,cause<0?tail.length:cause).indexOf('pero')!==-1)return null;
 if(!first&&v===0)return null;
 var encoded=ws.map(symbol);encoded[v]='V';lbl=decode(encoded,v);
 var ev={id:vb[0],me:first,verb:vb[2],negative:false,original:s,updates:[]},last={},key;
 for(i=0;i<ws.length;i++){
  key=cause>=0&&i>v+cause?'why':lbl[i];
  if(key==='verb'){if(i!==v)return null;continue}
  if(i===v)return null;
  if(key==='no'){
    if(!/^(no|nunca)$/.test(ws[i])||i>v)return null;
    ev.negative=true;continue
  }
  if(last[key]!==undefined&&last[key]+1!==i)return null;
  last[key]=i;
  ev[key]=(ev[key]?ev[key]+' ':'')+raw[i]
 }
 if(first&&ev.who&&!eq(ev.who,'yo'))return null;
 if(first)ev.who='yo';
 if(!first&&(!ev.who||ev.who.indexOf(' ')>=0||symbol(fold(ev.who))!=='_'||/^(?:ella|ellos|ellas|usted|yo|me|tu|se|alguien|nadie|eso|te|hay|nos|aqui|tambien|hace|por|mientras|luego|cuando|le|y|ayer|ahora|aun|asi)$/.test(norm(ev.who))))return null;
 if((head.indexOf('no')>=0||head.indexOf('nunca')>=0)!==ev.negative)return null;
 if(ev.where&&!/^(?:a |al |en |sobre |desde |hacia )/.test(norm(ev.where)))return null;
 if(ev.with&&!/^con .+/.test(norm(ev.with)))return null;
 if(ev.why&&!/^(?:porque|para) .+/.test(norm(ev.why)))return null;
 if(ev.when&&!words(ev.when).some(function(w){return symbol(fold(w))==='T'}))return null;
 if(ev.what&&/^(?:porque|con|en|al|no|ya|a|me|para|pero|que)( |$)/.test(norm(ev.what)))return null;
 if(ev.what&&/^(?:fui|fue|estuve|estuvo)$/.test(fold(ev.verb)))return null;
 if(ev.where&&/^a [a-zñ]+(?:ar|er|ir)\b/.test(norm(ev.where))&&/^(aprend|comen|empe)/.test(fold(ev.verb))){
    ev.what=ev.where;delete ev.where
 }
 if(!ev.what&&!ev.where&&!ev.with&&!ev.when&&!ev.why)return null;
 if(ev.what&&ev.what.length>90)return null;
 return ev
}
function eventPhrase(r){
 var lead=r.me?P.verbs[r.id][2]:r.who+' '+P.verbs[r.id][1];
 if(r.negative)lead=r.me?'no '+lead:r.who+' no '+P.verbs[r.id][1];
 if(r.when)lead=upper(r.when.toLowerCase())+' '+lead;
 var tail=[r.what,r.where,r.with,r.why].filter(Boolean).map(function(t){var a=t.replace(/^(Con|En|Al|A|Porque|Para) /,function(x){return x.toLowerCase()});return r.me?address(a):a}).join(' ');
 return upper(tidy(lead+' '+tail))+'.'
}
function pointTo(rows,k){
 var z=k.split(' '),hint=null,mark='',subset=[],i;
 for(i=0;i<z.length;i++){var v=get(vt,z[i]);if(v){hint=v;break}}
 rows.forEach(function(r){
   if(!r.me&&has(k,norm(r.who)))mark=norm(r.who)
 });
 for(i=rows.length-1;i>=0;i--){
   var r=rows[i];
   if(hint&&(hint[0]!==r.id||((hint[1]===0)!==r.me)))continue;
   if(mark&&norm(r.who)!==mark)continue;
   if(has(k,'yo')&&!r.me)continue;
   var requested=z.filter(function(x){return /^(hoy|ayer|anteayer|antier|lunes|martes|miercoles|jueves|viernes|sabado|domingo|anoche)$/.test(x)});
   if(requested.some(function(t){return !has(norm(r.when),t)}))continue;
   if(hint&&/^(?:quien|quienes|que persona) /.test(k)){
     var after=z.slice(z.indexOf(fold(hint[2]))+1);
     if(after.some(function(t){return !has('la las los el un una unos unas lo le se me mi mis tu tus de del al a en con por que eso',t)&&!has(norm([r.what,r.where,r.with,r.why,r.when].join(' ')),t)}))continue
   }
   subset.push(r)
 }
 return subset
}
var asks={who:'¿Quién hizo eso?',what:'¿Qué fue exactamente?',where:'¿En qué lugar?',when:'¿Cuándo fue?',with:'¿Con quién?',why:'¿Hubo algún motivo?'};
var labels={who:'la persona',what:'el objeto',where:'el lugar',when:'el momento',with:'la compañía',why:'el motivo'};
function slotQuestion(k,proposal){
 if(/^(con quien|en compañia|con que persona|quien .*acompa|quien .*conmigo|quien iba con)/.test(k))return 'with';
 if(/^(quien|quienes|que persona)\b/.test(k))return 'who';
 if(/^(donde|a donde|adonde|en donde|en que lugar|en que sitio|a que lugar)\b/.test(k))return 'where';
 if(/^(cuando|en que momento|que dia|a que hora|en que fecha)\b/.test(k))return 'when';
 if(/^(por que|porque|para que|cual era el motivo|cual fue el motivo|el motivo)\b/.test(k))return 'why';
 if(/^(que (?:cosa|objeto|articulo|fue lo que))\b/.test(k))return 'what';
 if(k.indexOf('que ')===0&&k.split(' ').some(function(x){return !!get(vt,x)}))return 'what';
 if(proposal[1]>18&&get(asks,proposal[0])&&/^(?:en|a|con|por|cual|que|quien|adonde|donde|cuando|me recuerdas|recuerdas|sabes|puedes|quien|de|el|la) /.test(k))return proposal[0];
 return ''
}
// end frames
function process(input){
 var text=tidy(input.q).slice(0,600),st=input.state||{},history=st.events||(st.events=[]),old=st.focus||'',n=(st.n||0)+1;
 var raw=tidy(text.replace(/^(?:(?:oye|pues|pz|ps|bueno|hermano|mira|a ver|reverse|bro|oye we|wey|we)[, !]+)+/i,'').replace(/[, ]+(?:xd+|jajaja+|hermano|bro|wey|we|porfa)$/i,''));
 if(!raw)raw=text;
 var k=clean(norm(raw)),full=norm(text),pred=intent(k||full),tag=pred[0],a,q,term,s,z,ev,num,i,hit,tip,record;
 var question=/[?¿]/.test(input.q)||/^(?:que|quien|como|cuando|por que|a donde|donde|con quien|a quien|de que|adonde|sabes|recuerdas|en que|cual|me puedes|me dices)\b/.test(k);
 var nick=st.nick||input.nick||'';
 function out(code,line,route,options){
    var opt=options||{};
    st.n=n;st.last=code;
    if(opt.focus)st.focus=opt.focus;
    var r={action:code,text:fmt(line),status:opt.status||(/[?]$/.test(line)?'ask':'answer'),intent:tag};
    if(opt.evidence)r.evidence06=opt.evidence;
    if(opt.role)r.role06=opt.role;
    if(opt.event)r.event06=opt.event;
    if(opt.policy)r.policy06=opt.policy;
    if(opt.uncertain)r.uncertain06=true;
    return {result:r,state:st,route:route||'primary'}
 }
 function ask(label,line,topic,route){
    return out(label,line,route,{status:'clarify',focus:topic,uncertain:true})
 }
 function stated(f){
    return [f.original].concat(f.updates||[])
 }
 function recordAnswer(f,slot){
   st.current=f.seq;st.slot=slot;delete st.picking;delete st.fill;
   var meta={role:slot,focus:'event',evidence:stated(f),policy:'dato'};
   if(f.negative){
     meta.policy='negacion';
     return out('negacion06','Me dijiste «'+f.original+'». No voy a dar por hecho que ocurrió.','primary',meta)
   }
   if(!f[slot]){
     st.fill=slot;meta.policy='preguntar';meta.status='ask';meta.uncertain=true;
     return out('falta06',({why:'No me dijiste por qué. ¿Cuál fue el motivo?',where:'Todavía no sé dónde fue. ¿Me dices el lugar?',with:'No mencionaste si ibas con alguien. ¿Con quién?',what:'No mencionaste el objeto. ¿Qué fue?',when:'No mencionaste cuándo fue. ¿Qué día ocurrió?'})[slot]||asks[slot],'primary',meta)
   }
   var phr=slot==='who'?(f.me?'Tú':f.who):(f.me?address(f[slot]):f[slot]);
   if(slot==='why'&&f.me&&/(\bme\b|\bmi\b|\bporque\b)/i.test(f[slot]))phr='Dijiste «'+f[slot]+'»';
   return out('dato06',upper(phr)+'.','primary',meta)
 }
 if(!full){
   return out('gesto06','Te leo. ¿Qué pasó?','rescue')
 }
 if(/^(?:quien eres|como te llamas|como te llamo|cual es tu nombre|como te dicen|eres bby q|eres reverse|que version eres)$/.test(k)){
   return out('identidad06','Soy FRANKY, edición 70. '+(/^eres (?:bby q|reverse)$/.test(k)?'Antes me llamaba REVERSE IA y, antes de eso, BBY Q. ':'Soy el nakama y el ingeniero de X. ')+(nick?'¿Qué traes en mente, '+nick+'?':'¿Cómo te digo?'),'primary',{focus:'intro'})
 }
 if(/^(?:que sabes hacer|en que me puedes ayudar|que puedes hacer|para que sirves|como te uso|que puedo probar|que me puedes contar|ayuda)$/.test(k))return out('capacidad06','Puedo seguir una historia, recordar detalles de este chat, aclarar palabras o pensar contigo una idea. Prueba contarme algo que te haya pasado hoy.','portable');
 if(/^(?:que recuerdas de mi|que sabes de mi|que sabes sobre mi|dime algo sobre mi|que te he dicho de mi|que te conte de mi|que recuerdas sobre mi)$/.test(k)){
    var memo=[];
    if(nick)memo.push('Te llamas '+nick+'.');
    (st.facts||[]).slice(-6).forEach(function(f){memo.push(f.report)});
    if(st.likes&&st.likes.length)memo.push('Me contaste que disfrutas '+st.likes.join(' y ')+'.');
    history.filter(function(x){return x.me}).slice(-2).forEach(function(x){memo.push(eventPhrase(x))});
    if(memo.length)return out('perfil06',memo.join(' '),'primary',{focus:'profile'});
    return ask('perfil_vacio06','Todavía me falta conocerte en este chat. ¿Cómo te gusta que te llame?','intro','rescue')
 }
 var start=raw.match(/^(?:(?:hola|hey|buenas|qué onda)(?:[,! ]+(?:reverse|amiga))?[,! ]+)?(?:yo soy|soy|me llamo|mi nombre es|dime|ll[aá]mame|puedes decirme|mi apodo es) +([a-záéíóúüñ0-9_-]{1,24})(?:[. ,]+(?:y |¿|tengo |me gusta |c[oó]mo |vivo ).*)?$/i);
 if(start&&!/^(un|una|feliz|triste|el|la|de|yo|tu|libre|algo|todo|eso|otra|que|mas|como|quien|donde|cuando|por|si|no|porque|hola|gracias|bueno|genial|humano|capaz|estudiante|hombre|mujer|asi|adulto|mayor|menor|nuevo|nueva|pequeño|grande|diferente|especial|real|igual|inteligente|nada|otra|joven)$/i.test(fold(start[1]))){
    if(!/^(?:soy |yo soy |dime )/.test(k)||/^[A-ZÁÉÍÓÚÑ]/.test(start[1])||old==='intro'){
        st.nick=start[1];
        return out('nombre06','¡Qué onda, '+st.nick+'! Soy FRANKY. '+(/como estas/.test(k)?'Aquí, lista para platicar. ¿Cómo te fue hoy?':'¿Qué te gustaría contarme?'),'portable',{focus:'intro'})
    }
 }
 if(old==='intro'&&!nick&&/^[A-Za-zÁÉÍÓÚÑáéíóúñ]{1,18}$/.test(raw)&&!question&&!/^(hola|quizas|nada|claro|bien|mal|gracias|no|si|yo|va|listo|oye|hey|bueno|asi|ok|dale|jaja|adios|genial|xd)$/.test(k)){
    st.nick=raw;return out('nombre06','Va, '+raw+'. ¿Qué traes en mente hoy?','primary',{focus:'social'})
 }
 if(/^(?:quien soy(?: yo)?|como me llamo|como me dicen|cual es mi nombre|como me llamaste|recuerdas mi nombre|sabes mi nombre|sabes como me llamo|como me dices|recuerdas como me llamo)$/.test(k)){
    return out('mi_nombre06',nick?'Me dijiste que te llamas '+nick+'.':'Todavía no me has dicho tu nombre en este chat. ¿Cómo te digo?','portable',{focus:nick?'profile':'intro'})
 }
 if(/^(?:que tal|como estas|como te va|como andas|como has estado|que onda|que hay|que cuentas|hola|holi|hello|hey|buenas|buen dia|buenos dias|buenas tardes|buenas noches|que haces|que paso|hol+a+)(?: (?:como estas|que tal|que onda|como andas|reverse|amiga|todo bien|que haces|bro|hermano|hoy|crack))*$/.test(k)&&!(k==='que paso'&&old)){
    var hello=nick?'¡Hey, '+nick+'! ':'¡Hola! ';
    return out('saludo06',hello+choose(['Aquí estoy. ¿Cómo te va hoy?','Me da gusto leerte. ¿Qué traes en mente?','¿Qué ha sido lo mejor de tu día hasta ahora?'],n-1),'primary',{focus:'social'})
 }
 if(/^(?:bien|muy bien|todo bien|aqui andamos|genial|mas o menos|regular|todo tranquilo|todo chido|muy mal|mal|cansado|cansada|bien gracias)(?: y tu| gracias y tu| y vos| gracias)?$/.test(k)&&(old==='social'||/y tu|y vos/.test(k))){
    var low=/mal|menos|regular|cansad/.test(k);
    return out('saludo_sigue06',(low?'Te leo. ¿Qué pasó hoy?':'Qué bueno. '+(/y tu/.test(k)?'Yo estoy lista para platicar. ':'')+'¿Pasó algo que te gustaría contarme?'),'primary',{focus:'social'})
 }
 if(k==='y tu'||k==='tu'||k==='a ti'||k==='tu tambien'||k==='tu como estas'||k==='y a ti'){
    if(st.likes&&st.likes.length)return out('reciproca06','No tengo gustos propios. De '+st.likes[st.likes.length-1]+', ¿qué es lo que más disfrutas?','portable');
    if(old==='social')return out('saludo_sigue06','Aquí, lista para seguir platicando contigo. ¿Cómo va tu día?')
 }
 if(/^(?:me gustan?|me encantan?|disfruto|adoro|tambien me gustan?|tambien me encantan?) /.test(k)&&!question){
    tip=tidy(raw.replace(/^(?:tambi[eé]n )?(?:me gustan?|me encantan?|disfruto|adoro) /i,''));
    st.likes=st.likes||[];
    if(!st.likes.some(function(v){return eq(v,tip)}))st.likes.push(tip.slice(0,100));
    limited(st.likes,12);
    return out('gusto06','¿Qué es lo que más disfrutas de '+tip+'?','portable',{focus:'taste'})
 }
 if(/^(?:ya )?no me gustan? /.test(k)&&st.likes){
    term=norm(raw).replace(/^(?:ya )?no me gustan? /,'');
    st.likes=st.likes.filter(function(w){return !eq(w,term)});
    return out('gusto06','Lo retiro de tus gustos de este chat.','portable',{focus:'taste'})
 }
 if(/^(?:que me gusta|que me gustan|que me encanta|cuales son mis gustos|que disfruto|que me gusta hacer)$/.test(k)){
    return out('gustos06',(st.likes||[]).length?'Me dijiste que disfrutas '+st.likes.join(' y ')+'.':'Aún no sé qué te gusta. ¿Qué disfrutas hacer?','portable',{focus:'taste'})
 }
 var expression=/^(?:cuanto es |cuanto da |calcula |cuanto son |resuelve )?(-?[0-9]{1,7}) *(mas|menos|por|entre|multiplicado por|dividido entre|[+*x/−-]) *(-?[0-9]{1,7})$/.exec(fold(raw));
 if(expression){
    var left=Number(expression[1]),right=Number(expression[3]),op=expression[2],sol;
    if(op==='+'||op==='mas')sol=left+right;
    else if(op==='menos'||op==='-'||op==='−')sol=left-right;
    else if(op==='entre'||op==='dividido entre'||op==='/'){
       if(!right)return out('cero06','La división entre cero no está definida.','primary');
       sol=left/right
    }else sol=left*right;
    return out('cuenta06',left+' '+op+' '+right+' = '+String(sol).replace('.',',' )+'.','primary')
 }
 // Facts are scoped to this thread. Replacements require explicit correction or confirmation.
 var facts=st.facts||(st.facts=[]);
 function retain(f,force){
    var prior=-1;
    for(var j=0;j<facts.length;j++)if(facts[j].key===f.key)prior=j;
    if(prior>=0&&!eq(facts[prior].value,f.value)&&!force){
      st.proposed=f;
      return ask('confirmar06','Antes me dijiste «'+facts[prior].value+'» y ahora «'+f.value+'». ¿Me quedo con el segundo dato?','fact')
    }
    if(prior>=0)facts.splice(prior,1);
    facts.push(f);limited(facts,30);st.subject=f.subject;delete st.proposed;
    return out('guardar06',(prior>=0?'Actualizado. ':'')+f.report+(prior<0&&f.hook?' '+f.hook:''),f.route,{focus:'fact',evidence:[f.original]})
 }
 if(st.proposed){
    if(/^(?:si|si asi es|ese|el segundo|segundo|correcto|exacto|cambialo|asi es|con el segundo|la segunda)$/.test(k))return retain(st.proposed,true);
    delete st.proposed;
    if(/^(?:no|el primero|primero|con el primero|la primera)$/.test(k))return out('mantener06','De acuerdo, conservo lo primero que me dijiste.')
 }
 function make(key,subject,value,report,hook,route){
    return retain({key:key,subject:subject,value:value,report:report,hook:hook||'',original:raw,route:route||'primary'},force)
 }
 function fact(key,question,prefer){
    var f=facts.filter(function(t){return t.key===key}).pop();
    if(!f)return ask('sin_dato06','Ese dato me falta. '+question,'fact',prefer||'primary');
    st.subject=f.subject;st.lastFact=f.key;
    return out('recordar06',f.report,prefer||f.route,{focus:'fact',evidence:[f.original]})
 }
 var force=/^(?:no[, ]|corrijo|en realidad|correccion|quise decir|me equivoque|te corrijo)/.test(fold(raw));
 var phr=tidy(raw.replace(/^(?:no,|corrijo|en realidad|correcci[oó]n|quise decir|me equivoqu[eé]|te corrijo)[,: ]+/i,''));
 var f=fold(phr),w;
 if(!question&&phr.length<=170){
    a=/^(?:yo )?tengo (\d{1,3}) (?:años|anos)$/.exec(f);
    if(a&&+a[1]<=130)return make('age','yo',a[1],'Tienes '+a[1]+' años.');
    a=/^(?:yo )?(?:vivo en|soy de|naci en|trabajo en|estudio en) (.+)$/.exec(f);
    if(a){
        var prop=f.indexOf('vivo en ')!==-1?'home':f.indexOf('soy de ')!==-1?'origin':f.indexOf('naci en ')!==-1?'born':f.indexOf('trabajo en ')!==-1?'job':'school';
        w=phr.slice(-a[1].length);
        return make(prop,'yo',w,({home:'Vives en ',origin:'Eres de ',born:'Naciste en ',job:'Trabajas en ',school:'Estudias en '})[prop]+w+'.',prop==='home'?'¿Qué te gusta de ese lugar?':'')
    }
    a=/^mi (.{1,30}?) (favorit[oa]|preferid[oa]) es (.{1,68})$/.exec(f);
    if(a){
        w=phr.slice(-a[3].length);
        return make('fav '+norm(a[1]),'yo',w,'Tu '+phr.slice(3,3+a[1].length)+' '+a[2]+' es '+w+'.','¿Qué tiene de especial para ti?')
    }
    a=/^mi (.{1,30}?) se llama (.{1,48})$/.exec(f);
    if(a){
        w=phr.slice(-a[2].length);
        return make('name '+norm(a[1]),norm(w),w,'Tu '+phr.slice(3,3+a[1].length)+' se llama '+w+'.','¿Cómo es '+w+'?')
    }
    a=/^(.{1,38}?) (esta en|vive en|es de color|come|tiene|usa|es un|es una) (.{1,60})$/.exec(f);
    if(a&&!/^(?:no |si |creo |para |mi .* favorit|es |esto |que |el problema |tal vez )| no$/.test(a[1])&&!/ (?:y|pero|aunque) /.test(a[3])){
        var label=phr.slice(0,a[1].length),id=namekey(label);
        if(/^(el|ella|eso|este|esta)$/.test(fold(label))&&st.subject&&st.subject!=='yo'){id=st.subject;label=upper(id)}
        var code={'esta en':'place','vive en':'reside','es de color':'color','come':'eats','tiene':'has','usa':'uses','es un':'is','es una':'is'}[a[2]];
        var val=phr.slice(-a[3].length);
        var ownLabel=upper(address(label));
        var rep=ownLabel+' '+a[2].replace('esta en','está en')+' '+address(val)+'.';
        return make(code+' '+id,id,val,rep,'',code==='place'||/^mi /.test(fold(label))?'rescue':'portable')
    }
 }
 if(/^(?:cuantos años tengo|que edad tengo|cual es mi edad)$/.test(k))return fact('age','¿Cuántos años tienes?');
 if(/^(?:donde vivo|en que (?:ciudad|lugar|pais) vivo|recuerdas donde vivo|sabes donde vivo)$/.test(k))return fact('home','¿Dónde vives?');
 if(/^(?:de donde soy|de donde vengo)$/.test(k))return fact('origin','¿De dónde eres?');
 if(k==='donde naci')return fact('born','¿Dónde naciste?');
 if(k==='donde trabajo')return fact('job','¿Dónde trabajas?');
 if(k==='donde estudio')return fact('school','¿Dónde estudias?');
 a=/^(?:(?:cual|que) es mi |recuerdas mi |mi |sabes cual es mi )(.+?) (?:favorit[oa]|preferid[oa])$/.exec(k);
 if(a)return fact('fav '+a[1],'¿Cuál prefieres?');
 a=/^(?:como se llama mi |cual es el nombre de mi |recuerdas como se llama mi )(.+)$/.exec(k);
 if(a)return fact('name '+a[1],'¿Cómo se llama?');
 a=/^(donde esta|donde vive|de que color es|que come|que tiene|que usa|que es|quien es)(?: (.*))?$/.exec(k);
 if(a&&facts.length){
    var key2={'donde esta':'place','donde vive':'reside','de que color es':'color','que come':'eats','que tiene':'has','que usa':'uses','que es':'is','quien es':'is'}[a[1]];
    var about=a[2]?namekey(a[2]):st.subject;
    if(about&&facts.some(function(x){return x.key===key2+' '+about}))return fact(key2+' '+about,'¿Me lo cuentas?','portable')
 }
 if(old==='fact'&&/^(como lo sabes|por que|de donde sacaste eso)$/.test(k)&&facts.length){
    record=facts.filter(function(row){return row.key===st.lastFact}).pop()||facts[facts.length-1];
    return out('fuente06','Me basé en lo que escribiste aquí. Dijiste «'+record.original+'».',record.route)
 }

 // The portable edition also follows explicit transfers in a limited active construction.
 var ledger=st.ledger||(st.ledger=[]),lastItem=ledger[ledger.length-1];
 var give=/^([a-záéíóúüñ]+) (no |nunca )?(?:le )?(prestó|presto|regaló|regalo|dio|entregó|entrego|pasó|paso|devolvió|devolvio|mandó|mando|envió|envio|vendió|vendio|cedió|cedio|obsequió|obsequio) ((?:el|la|los|las|un|una|su|sus) .{1,54}) a ([a-záéíóúüñ]+)$/i.exec(raw);
 if(give&&!question&&ledger.length<32){
   if(give[2])return out('negada06','Entendí que esa entrega no ocurrió.','portable',{focus:'loan'});
   ledger.push({who:give[1],to:give[5],item:give[4],lent:fold(give[3])==='presto',line:raw});
   return out('entrega06',give[5]+' recibió '+give[4]+' de '+give[1]+'.','portable',{focus:'loan'})
 }
 if(lastItem){
   if(/^(?:(?:luego|despues|entonces) )?(?:[a-zñ]+ )?se (?:lo|la|los|las) devolvio$/.test(k)&&!question){
      var loans=ledger.filter(function(z){return z.lent&&!z.done});
      if(loans.length!==1||loans[0]!==lastItem)return ask('precisar_objeto06','¿Quién devolvió qué objeto y a quién?','loan','portable');
      lastItem.done=true;
      ledger.push({who:lastItem.to,to:lastItem.who,item:lastItem.item,line:raw});
      return out('devolver06',lastItem.who+' recuperó '+lastItem.item+'.','portable',{focus:'loan'})
   }
   if(/^(quien (?:lo |la |los |las )?(?:tiene|recibio)|quien se lo presto|a quien se lo presto|de quien es|a quien pertenece)/.test(k)){
     if(/^de quien|^a quien pertenece/.test(k))return out('propiedad06','Sé quién lo recibió. Eso por sí solo no demuestra quién es el dueño.','portable');
     var distinct=[],matches2=ledger.filter(function(o){var t=namekey(o.item);if(distinct.indexOf(t)<0)distinct.push(t);return has(k,t)});
     var shortKey=namekey(k.replace(/^quien (?:tiene|recibio) /,'').replace(/ (?:ahora|al final)$/,''));
     if(/^quien (?:tiene|recibio) /.test(k)&&shortKey&&!/^(ahora|eso|al final|actualmente)$/.test(shortKey)){
       var supported=distinct.filter(function(item){return has(item,shortKey)});
       if(supported.length!==1)return ask('precisar_objeto06','No ubiqué un solo objeto con esa descripción. ¿A qué objeto te refieres?','loan','portable');
       matches2=ledger.filter(function(o){return namekey(o.item)===supported[0]})
     }
     if(!matches2.length&&distinct.length>1)return ask('precisar_objeto06','¿A cuál objeto te refieres?','loan','portable');
     var chosen2=matches2.pop()||lastItem;
     if(/presto/.test(k)){
       chosen2=ledger.filter(function(x){return x.lent&&eq(x.item,chosen2.item)}).pop();
       if(!chosen2)return ask('duda06','No tengo registrado ese préstamo. ¿Quién lo hizo?','loan','portable');
       return out('origen06',(/^a quien/.test(k)?chosen2.to:chosen2.who)+'.','portable')
     }
     return out('posesion06','Según tu relato, '+chosen2.to+' recibió '+chosen2.item+' en la última entrega que conozco.','portable',{focus:'loan'})
   }
 }
 // Narrative state. Questions never become evidence. Negative events do not assert an occurrence.
 var last=history.filter(function(r){return r.seq===st.current}).pop()||history[history.length-1];
 var focusEvent=old==='event', role=slotQuestion(k,pred);
 if(st.picking&&/^(?:la primera|el primero|primera|primero|uno|1|la segunda|el segundo|segunda|segundo|dos|2)$/.test(k)){
    var idx=/primer|uno|1/.test(k)?0:1;
    var selected=history.filter(function(row){return row.seq===st.picking[idx]}).pop();
    if(selected)return recordAnswer(selected,st.slot)
 }
 if(last&&(/^(?:volvamos a|retoma|regresa a|vuelve a|regresemos a|recuerdas) (?:la historia|mi historia|mi dia|lo de|lo que|el relato|mi relato|lo del)/.test(k)||/^(?:resume mi dia|que hice hoy|que te conte de mi dia|que paso en mi historia)$/.test(k))){
    hit=history.filter(function(r){return has(k,norm(r.who))||r.what&&has(k,namekey(r.what))||r.when&&has(k,norm(r.when))});
    if(hit.length)last=hit[hit.length-1];
    else if(/(?:lo de |lo del |que hice hoy)/.test(k))return ask('sin_prueba06','No ubiqué ese detalle en lo que me contaste. ¿Me das una pista?','event');
    st.current=last.seq;return out('retomar06',eventPhrase(last),'primary',{focus:'event',evidence:stated(last)})
 }
 if(last&&focusEvent&&(/^(?:como sabes|como lo sabes|por que dices eso|como lo supiste|de donde (?:salio|sacaste|sale) (?:ese dato|eso)|que te dije exactamente|en que te basas|donde lo dije)$/.test(k)||tag==='source'&&pred[1]>54&&k.split(' ').length<=8)){
    return out('fuente06','Dijiste «'+last.original+'».'+(last.updates.length?' Después precisaste «'+last.updates.join('», «')+'».':''),'primary',{evidence:stated(last)})
 }
 if(last&&focusEvent&&(/^(?:resumen|que te dije|que paso|que hice|que recuerdas|resume|que entendiste|repite|que conte|que te conte|resume lo que te conte|otra vez|resumelo)$/.test(k)||tag==='summary'&&pred[1]>60&&/^(?:resume|repit|haz un resumen|cuentame que)/.test(k))){
    return out('resumen06',history.slice(-4).map(eventPhrase).join(' '),'primary',{focus:'event',evidence:history.slice(-4).map(function(x){return x.original})})
 }
 if(last&&focusEvent&&!/[?¿]/.test(input.q)){
    var fix=tidy(phr.replace(/^(?:no[, ]+)?(?:era|fue|quise decir|qu[ií]se decir|m[aá]s bien|fui|estaba) +/i,''));
    var before=fold(fix);
    var pair=/^no (?:fue |era |fui )?(.{1,45}?)(?:,? sino |,? fue |,? era |,? fui |, )(.{1,62})$/.exec(before);
    var slot='';
    if(pair){
        var oldVal=pair[1];
        fix=fix.slice(-pair[2].length);before=fold(fix);
        Object.keys(labels).forEach(function(x){if(last[x]&&has(norm(last[x]),norm(oldVal)))slot=x});
        if(!slot)return ask('precisar06','No identifiqué qué parte quieres sustituir. ¿Era el lugar, la persona u otro detalle?','event')
    }
    var explicitFix=force||!!pair||/^(?:era |fue |mas bien )/.test(fold(raw));
    var implied=/^(?:con |en |al |a |hacia |ayer|antier|anteayer|hoy|anoche|esta tarde|esta mañana|el (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|porque |para )/.test(before);
    if(!slot&&/^con /.test(before))slot='with';
    if(!slot&&/^(?:en |al |a |hacia )/.test(before))slot='where';
    if(!slot&&/^(?:porque |para )/.test(before))slot='why';
    if(!slot&&implied&&!/ /g.test(before.replace(/^(?:el |esta )/,''))&&words(before).some(function(t){return symbol(t)==='T'}))slot='when';
    if(!slot&&(st.fill||explicitFix))slot=st.fill||st.slot;
    var hasVerb=words(fold(fix)).some(function(v){return !!get(vt,v)});
    if(slot&&slot!=='who'&&fix&&fix.length<105&&(!hasVerb||slot==='why')&&!last.negative&&
      (explicitFix||st.fill===slot||implied&&!last[slot])&&!/^(?:no se|no recuerdo|no estoy seguro|olvidalo|no|si|cambiemos de tema|gracias|hola|ok|cuentame|pues nada|nada|no importa|ya no|no quiero|hablemos|me gusta|quiero|tengo|estoy|me siento|ando |vivo |hablame|dime|que |como |otra |me llamo|oye|resumen|quien |donde |cuando )/.test(norm(fix))){
        if(slot==='where'&&!/^(?:en |a |al |hacia |sobre )/.test(before))fix='en '+fix;
        if(slot==='with'&&!/^con /.test(before))fix='con '+fix;
        if(slot==='why'&&!/^(?:porque|para) /.test(before))fix='porque '+fix;
        last[slot]=fix;last.updates.push(raw);limited(last.updates,6);st.slot=slot;delete st.fill;
        return out('corregir06',(explicitFix?'Corrijo. ':'')+eventPhrase(last),'primary',{focus:'event',evidence:stated(last),role:slot})
    }
 }
 var hasKnownVerb=k.split(' ').some(function(t){return !!get(vt,t)});
 if(last&&role&&(focusEvent||hasKnownVerb)&&!/^que (?:entendiste por|es|significa|quiere decir|opinas|me gusta|harias|sabemos|recuerdas de mi)|^como /.test(k)){
   var matches=pointTo(history,k);
   if(!matches.length&&(hasKnownVerb||/(?:hoy|ayer|anoche|lunes|martes|miercoles|jueves|viernes|sabado|domingo)/.test(k)))return ask('falta06','No tengo una acción así en lo que me contaste. ¿Qué pasó?','event');
   if(matches.length){
     if(!hasKnownVerb&&matches.indexOf(last)>=0)matches=[last];
     if(matches.length>1&&matches[0].id===matches[1].id&&matches[0].me===matches[1].me){
       var filtered=matches.filter(function(row){return row.what&&has(k,namekey(row.what))||!row.me&&has(k,norm(row.who))});
       if(filtered.length)matches=filtered;
       if(matches.length>1){
          var pairRows=matches.slice(0,2).reverse();st.picking=pairRows.map(function(x){return x.seq});st.slot=role;
          return ask('elegir06','¿A cuál te refieres? 1) '+eventPhrase(pairRows[0])+' 2) '+eventPhrase(pairRows[1]),'event')
       }
     }
     if(!hasKnownVerb&&k.split(' ').length>=4&&/^(?:por que |donde |quien |cuando )/.test(k)&&!/(?:eso|ahi|me acompa|iba conmigo|estaba conmigo|paso|sucedio)/.test(k))role='';
     if(role)return recordAnswer(matches[0],role)
   }
 }
 if(last&&focusEvent&&question&&hasKnownVerb){
   var refs=pointTo(history,k),ref=refs[0];
   if(!ref)return ask('falta06','Esa acción no aparece en este relato. ¿Quieres agregarla?','event');
   var leftover=k.split(' ').filter(function(t){return !get(vt,t)&&!has('yo el ella cierto es que no lo la un una acaso si entonces',t)&&!has(norm(ref.original),t)});
   if(leftover.length)return ask('sin_prueba06','Lo que sí me contaste fue «'+ref.original+'». ¿Quieres corregir esa parte?','event');
   return out('verificar06',((ref.negative===has(k,'no'))?'Sí. ':'No. ')+eventPhrase(ref),'primary',{evidence:stated(ref),policy:ref.negative?'negacion':'dato'})
 }
 if(!question&&raw.length<=240&&!/^(?:si |cuando |quizas |tal vez |supongamos |resulta que |no se |que |siempre |siempre que )/.test(k)){
    ev=parseEvent(phr);
    if(ev){
       var likelyTransfer=/^(?:prest|entreg|regal|mand|llev|recib|devolv|vend|cedi|obsequi)/.test(fold(ev.verb))&&/ (?:a|de|para) /.test(k);
       ev.seq=n;st.current=n;delete st.fill;delete st.slot;delete st.picking;
       if(force&&last&&last.id===ev.id&&last.me===ev.me){history.splice(history.indexOf(last),1);ev.updates=[raw]}
       history.push(ev);limited(history,18);
       tip=ev.negative||!ev.me?'':!ev.why&&!ev.with?' ¿Cómo te fue?':(!ev.why&&ev.with?' ¿Qué fue lo mejor de ese momento?':'');
       return out('relato06',(force?'Corrijo. ':'')+eventPhrase(ev)+tip,likelyTransfer?'portable':'primary',{focus:'event',event:ev,evidence:[ev.original],policy:ev.negative?'negacion':'dato'})
    }
 }
 if(last&&focusEvent&&/^(?:bien|muy bien|fue genial|me fue bien|me encanto|mal|fatal|fue horrible|me fue mal|estuvo genial|muy mal|mas o menos)$/.test(k)){
    return out('sentir06',/mal|horrible|fatal/.test(k)?'Vaya. ¿Qué fue lo que salió mal?':'Qué gusto. ¿Qué detalle se te quedó grabado?')
 }
 if(/^(?:cambiemos de tema|otra cosa|cambiar de tema|otro tema|hablemos de otra cosa|cambia de tema|dejemos eso)$/.test(k)){
    delete st.fill;delete st.slot;delete st.picking;delete st.listening;delete st.lex;
    return out('cambiar06','Va. Dejamos eso por ahora. ¿Qué traes en mente?',focusEvent||old==='project'||old==='emotion'?'primary':'portable',{focus:'fresh'})
 }

 // Listening, conversational collaboration and a goal that can be resumed.
 if(tag==='listen'&&pred[1]>30&&(/escuch|desahog|consej|solucion|oigas/.test(k))){
    st.listening=true;
    return out('escucha06','Te escucho. Cuéntamelo a tu ritmo.','portable',{focus:'emotion'})
 }
 var mood=/^(?:hoy |la verdad |ultimamente )?(?:me siento|estoy|ando|me senti|estuve) (.+)/.exec(fold(raw));
 if(mood&&!question&&/^(?:un poco |muy |algo |bien |super |tan |medio |bastante )?(?:cansad|triste|feliz|content|emocionad|enojad|agobiad|frustrad|nervios|confundid|orgullos|decepcionad|preocupad|perdid|bien|mal|sol[oa]|agotad|aburrid|ilusionad|estresad|de buenas|de malas|molest|inquiet|inspirad|animad|deprimid|saturad)/.test(mood[1])){
    var feeling=raw.slice(-mood[1].length),parts=feeling.split(/ porque | por | de que /i);
    st.mood=feeling.slice(0,160);st.reason=parts.slice(1).join(' ');
    var high=/feliz|content|emocionad|orgullos|ilusionad|de buenas|inspirad|animad|^(muy )?bien$/.test(parts[0].toLowerCase())&&!/no estoy/.test(k);
    if(st.listening)return out('escucha06','Aquí estoy. Te sigo leyendo.','portable',{focus:'emotion'});
    var response=high?'¡Qué gusto'+(nick?', '+nick:'')+'! '+(parts[1]?'¿Qué fue lo que más te emocionó?':'¿Qué pasó?'):
      /cansad|agotad/.test(k)?'Suena a que necesitas un respiro. ¿Qué fue lo que más te desgastó?':
      parts[1]?'Te leo. ¿Qué parte de lo que pasó te está pesando más?':'¿Quieres contarme qué te hizo sentir así?';
    return out('animo06',response,'rescue',{focus:'emotion'})
 }
 if(st.mood&&/^(?:como me (?:siento|sentia)|por que (?:me siento|estoy|estaba) .+|que me (?:pasa|pasaba)|que te dije que sentia)$/.test(k)){
    return out('recuerdo_animo06','Me dijiste que te sentías «'+st.mood+'».'+(st.reason&&!has(norm(st.mood),norm(st.reason))?' Lo relacionaste con «'+st.reason+'».':''),'primary',{focus:'emotion'})
 }
 if(old==='emotion'&&/^porque /.test(k)&&!question){
    st.reason=tidy(raw.slice(raw.indexOf(' ')+1)).slice(0,150);
    return out('causa06',st.listening?'Te leo, sigue.':'Gracias por contármelo. ¿Quieres que te escuche o que pensemos en algo que puedas hacer?','primary',{focus:'emotion'})
 }
 if(st.listening&&!question&&!/^(?:quiero un consejo|dame un consejo|ahora si|ya puedes|que opinas|ayudame|dejemos|hasta |adios|gracias)/.test(k)){
    return out('escucha06',choose(['Te leo.','Aquí sigo.','Puedes seguir, te escucho.'],n),'portable',{focus:'emotion'})
 }
 if(old==='emotion'&&/^(?:que opinas|que piensas|tu que piensas|como lo ves)$/.test(k)&&st.mood){
    return out('opinion06',st.reason?'Por lo que dices, «'+st.reason+'» influye en cómo te sientes. ¿Fue lo que esperabas o te sorprendió?':'Sé que te sientes «'+st.mood+'». Me falta saber qué pasó para poder opinar.','portable')
 }
 if(old==='emotion'&&(tag==='advice'||/consejo|recomiendas|que hago/.test(k))){
    delete st.listening;
    return out('apoyo06','Podemos empezar por algo pequeño. ¿Qué parte de esto depende de ti y qué parte necesitas pedirle a alguien más?','portable',{focus:'emotion'})
 }
 if(/^(?:quiero |me gustaria |tengo ganas de |mi plan es |quisiera |mi objetivo es |estoy intentando )/.test(k)&&!question){
    var target=raw.replace(/^(?:quiero |me gustar[ií]a |tengo ganas de |mi plan es |quisiera |mi objetivo es |estoy intentando )/i,'').split(/,? pero |,? aunque |,? solo que /i);
    if(/^[a-záéíóúñ]+(?:ar|er|ir) /i.test(target[0])&&!/^(?:saber|contar|decir|hablar|platicar|conversar|preguntar|cambiar|escuchar|volver a lo) /.test(fold(target[0]))){
      st.goal={topic:target[0].slice(0,105),problem:(target[1]||'').slice(0,120),option:0};
      if(!target[1])return out('meta06','¿Qué te gustaría lograr primero al '+st.goal.topic+'?','portable',{focus:'project'});
    }
 }
 if(st.goal&&(old==='project'||target&&target[1]||/^(?:retoma|volvamos|cual era mi (?:meta|plan)|que (?:queria|quiero) hacer)/.test(k))){
    var goal=st.goal;
    if(/^(?:retoma|volvamos|cual era mi|que (?:queria|quiero) hacer|resumen|que te dije|cual es mi objetivo)/.test(k))return out('meta_resumen06','Querías '+goal.topic+'.'+(goal.problem?' El obstáculo que mencionaste fue «'+goal.problem+'».':''),'portable',{focus:'project'});
    if(/^(?:pero |aunque |solo que |me da |no se |no tengo |me falta |tengo miedo|me cuesta )/.test(k)){goal.problem=raw.slice(0,130);goal.option=0}
    if(/^(?:otra idea|otra opcion|otra forma|otro enfoque|que mas|y luego|como empiezo|que hago|aconsejame)$/.test(k))goal.option++;
    if(goal.problem||goal.option||tag==='advice'){
      var steps=['hacer un primer intento de diez minutos y anotar dónde te atoras','buscar un ejemplo que te guste y escoger un solo detalle para practicar','probar dos formas distintas y comparar qué te resulta más fácil'];
      var p=norm(goal.problem);
      if(/dinero|presupuesto|caro|recursos/.test(p))steps[0]='probar la idea a pequeña escala con algo que ya tengas';
      if(/tiempo|ocupad|horario/.test(p))steps[0]='reservar diez minutos y elegir una sola cosa que practicar';
      if(/pena|verguenza|ridiculo|nervios/.test(p))steps[0]='ensayar en privado antes de mostrárselo a alguien';
      if(goal.option>=3)return out('meta_pregunta06','¿Cuál de las opciones se acerca más a lo que quieres y qué le cambiarías?','portable',{focus:'project'});
      return out('plan06','Para '+goal.topic+', podrías '+steps[goal.option]+'. '+choose(['¿Qué tienes a la mano para intentarlo?','¿Qué ejemplo se te ocurre?','¿Cómo sabrás cuál te funciona mejor?'],goal.option),'portable',{focus:'project'})
    }
 }
 if(/^(?:tengo una idea|se me ocurrio algo|se me ocurrio una idea|traigo una idea|tengo una teoria|escucha esto)$/.test(k)){
    st.idea={};return out('idea_inicio06','Te leo'+(nick?', '+nick:'')+'. ¿Qué se te ocurrió?','portable',{focus:'idea'})
 }
 if(/^(?:y si |si |creo que |pienso que |tengo la hipotesis de que |mi idea es |mi teoria es |imagina que |se me ocurrio que |siento que )/.test(norm(raw))&&!/^si .+,/.test(fold(raw))||old==='idea'&&st.idea&&!st.idea.thesis&&!question){
    var thesis=tidy(raw.replace(/^(?:y si |si |creo que |pienso que |tengo la hip[oó]tesis de que |mi idea es |mi teor[ií]a es |imagina que |se me ocurri[oó] que |siento que )/i,''));
    if(thesis.length>=7&&!/^si (?:quiero|claro|es|te|me|lo|era)/.test(k)){
      st.idea={thesis:thesis.slice(0,170),step:0};
      return out('idea06','Si ponemos a prueba tu idea de que '+st.idea.thesis+', ¿qué esperarías observar?','portable',{focus:'idea'})
    }
 }
 if(st.idea&&st.idea.thesis&&(old==='idea'||/^(?:retoma mi idea|cual es mi hipotesis|que idea tenia|recuerdame la idea|volvamos a mi idea)$/.test(k))){
    var idea=st.idea;
    if(/resumen|que dije|que te dije|mi idea|hipotesis|recuerdame|que idea/.test(k)){
       return out('idea_resumen06','Tu idea es que '+idea.thesis+'.'+(idea.support?' Como pista mencionaste «'+idea.support+'».':'')+' Todavía está por comprobar.','portable',{focus:'idea'})
    }
    if(!question&&!/^(?:otra pregunta|sigue|continua|por que|y luego|no se|gracias|ya|pasemos)/.test(k)){
       idea.support=raw.slice(0,160);idea.step++;
       return out('idea_pista06','Relacionas «'+idea.support+'» con tu idea de que '+idea.thesis+'. ¿Qué otra explicación podría encajar con eso?','portable',{focus:'idea'})
    }
    if(/como|por que|otra pregunta|sigue|continua|no se|que opinas|contradice|critica/.test(k)){
       if(idea.asked){idea.asked++;return out('idea_revision06',choose(['De tu idea, ¿qué parte puedes medir primero?', '¿Qué tendrías que ver para preferir otra explicación?', 'Imagina que eso fuera cierto. ¿Qué cambiaría al repetir la prueba?'],idea.asked-2),'portable',{focus:'idea'})}
       idea.asked=1;
       return out('idea_revision06','Para evaluar «'+idea.thesis+'», compararía dos casos que solo cambien en una cosa. ¿Qué resultado te haría dudar de tu idea?','portable',{focus:'idea'})
    }
 }
 // Contrastive meanings. Keep a pending word to interpret fragments like “en el parque”.
 var requested=/^(?:que significa|que quiere decir|que es|define|defineme|dime que significa|sabes que es|como se usa|explicame que es|cual es el significado de) (.+)$/.exec(k);
 var phrase=raw,lex=st.lex,amb=null,ctx=k,known;
 if(requested){
   var personal=requested[1].replace(/ para mi$/,'');
   if(facts.some(function(o){return o.key==='concept '+personal}))return fact('concept '+personal,'¿Cómo lo defines?','portable');
   term=requested[1].replace(/^(?:el |la |un |una |los |las )/,'');
   term=term.split(/ (?:en |cuando |si digo |de la frase |del ejemplo )/)[0];ctx=k;
   if(get(P.cards,firstWord(term)))term=firstWord(term)
   var definition=get(P.basics,term);
   if(definition){
      st.lex={word:definition[0],example:definition[2],basic:true};
      return out('basica06','«'+definition[0]+'» significa '+definition[1]+'.','primary',{focus:'word'})
   }
 }
 if(lex&&old==='word'&&!requested){
    if(/^(?:dame |un |otro |ponme )*(?:ejemplo|ejemplos)$/.test(k)){
       if(lex.example)return out('ejemplo06','«'+lex.example+'»',lex.basic?'primary':'portable');
       return out('ejemplo06','No tengo un ejemplo etiquetado en esta edición. ¿En qué frase quieres usar «'+lex.word+'»?','portable')
    }
    if(/^(?:por que|como lo sabes|como supiste|por que dices eso|como sabes|de donde lo sacaste)$/.test(k)){
       return out('pista06',lex.anchor?'La pista fue «'+lex.anchor+'». Por eso elegí ese sentido de «'+lex.word+'».':'Usé la entrada de «'+lex.word+'» del vocabulario disponible.','portable')
    }
    if(lex.options&&/^(?:la |el )?(?:primera|primer|primero|segunda|segundo|tercera|tercero|1|2|3)$/.test(k)){
       i=/primer|1/.test(k)?0:/segund|2/.test(k)?1:2;
       if(lex.options[i]){var picked=lex.options[i];lex.example=picked[2];delete lex.options;return out('elegida06','Entonces, «'+lex.word+'» significa '+picked[0]+'.','portable')}
    }
    if(lex.cards&&(/^(?:en |cuando |me refiero |si digo |con |era |al |otro sentido|del )/.test(k)||lex.options&&!question))term=lex.word
 }
 if(term&&(requested||old==='word')){
   var card=get(P.cards,term),idiom=get(P.idioms,term),abbr=get(P.chat,term);
   if(abbr){st.lex={word:term,example:abbr[2]};return out('jerga06','«'+term+'» puede significar «'+abbr[0]+'». '+abbr[1],'portable',{focus:'word'})}
   if(idiom){st.lex={word:term,example:idiom[1]};return out('modismo06','«'+term+'» significa '+idiom[0]+'.','portable',{focus:'word'})}
   if(card){
     amb=[];
     card.forEach(function(row){
        var clues=row[1].filter(function(t){return has(ctx,t)&&t!==term});
        if(clues.length)amb.push([row,clues])
     });
     if(amb.length===1||card.length===1){
        var chosen=amb.length?amb[0][0]:card[0];
        st.lex={word:term,example:chosen[2],anchor:amb.length?amb[0][1][0]:'',cards:true};
        return out('significado06','Aquí «'+term+'» puede referirse a '+chosen[0]+'.','portable',{focus:'word'})
     }
     st.lex={word:term,options:card,cards:true};
     return ask('aclarar_palabra06','Hay varias lecturas de «'+term+'». '+card.slice(0,3).map(function(t,i){return (i+1)+') '+upper(t[0])+'.'}).join(' ')+' ¿En qué frase aparece?','word','portable')
   }
 }

 var topicQuery=/^(?:hablemos de|hablame de|platiquemos de|quiero hablar de|que piensas de|que opinas de|explicame|cuentame de|volvamos a|volvamos a lo de|que sabes de) (.+)$/.exec(k);
 var findTopic=topicQuery?topicQuery[1]:(requested?term:k);
 findTopic=(findTopic||'').replace(/^(?:el |la |las |los |un |una |del |lo de |la idea de )/,'');
 var knownTopic=get(topics,findTopic);
 if(knownTopic){
    var aboutTopic=P.topics[knownTopic];
    st.subject06=knownTopic;st.part=0;
    return out('tema06',aboutTopic.short+' '+aboutTopic.prompt,'portable',{focus:'subject'})
 }
 if(old==='subject'&&st.subject06){
    var topic=P.topics[st.subject06];
    if(/^(?:por que|como|como funciona|mas|mas detalle|sigue|dime mas|profundiza|y luego|dame otro|otra idea|continua|explicame mas|mas sencillo|mas facil|un ejemplo|por ejemplo|resumen|dame un ejemplo|explica|otro ejemplo|ejemplo|me das un ejemplo)$/.test(k)){
       if(/resumen/.test(k))st.part=0;
       else if(/ejemplo|facil|sencillo/.test(k))st.part=2;
       else st.part=(st.part+1)%4;
       return out('tema_detalle06',[topic.short,topic.why,topic.example,topic.prompt][st.part],'portable',{focus:'subject'})
    }
 }
 if(requested&&term){
   var surface=words(raw).filter(function(x){return eq(x,term)}).pop()||term;
   var ds=get(P.portable,surface.toLowerCase())||get(P.portable,term);
   if(ds){
      st.lex={word:term};
      if(ds.length===1)return out('definicion06','«'+surface+'» ('+ds[0].p+'). '+ds[0].d,'portable',{focus:'word'});
      st.lex.options=ds.map(function(z){return [tidy(z.d),'','']});
      return ask('aclarar_palabra06','Algunos sentidos de «'+surface+'» son '+ds.map(function(d,i){return (i+1)+') '+d.d}).join(' ')+' ¿Cuál buscas?','word','portable')
   }
   return ask('desconocida06','No tengo una definición fiable para «'+term.slice(0,56)+'» aquí. Puedes enseñarme qué significa para ti.','learn','portable')
 }
 if(/^(?:para mi |cuando diga )/.test(k)){
    a=/^(?:para mi |cuando diga )(.{1,45}?) (?:significa|quiere decir|es|me refiero a) (.+)$/.exec(fold(raw));
    if(a){
       w=raw.slice(-a[2].length);
       return make('concept '+norm(a[1]),norm(a[1]),w,'Para ti, «'+a[1]+'» significa «'+w+'».','','portable')
    }
 }
 if(topicQuery)return ask('tema_nuevo06','¿Qué te interesa de «'+findTopic+'»? Puedo seguir una idea tuya si me das un poco de contexto.','fresh','portable');
 if(/^(?:no era broma|no iba en broma|iba en serio|no era sarcasmo|lo decia en serio|no era ironia)$/.test(k)||/^no, iba en serio/.test(fold(raw))){
    return out('literal06','Entendido. Lo tomo en serio.','portable')
 }
 if(/^(?:era broma|es broma|era sarcasmo|era ironia|estaba bromeando|no iba en serio)$/.test(k)){
    return out('broma06','Ya entendí el tono. Lo decías en broma.','portable')
 }
 if(/^(?:que (?:bien|puntual|genial|suerte|maravilla|buena|increible)|genial|excelente|perfecto|vaya|maravilloso|buenisimo|justo lo que necesitaba)/.test(k)){
    if(/fallo|se borro|retraso|tarde|perdi|rompio|no funciona|esperando|no sirve|desastre|se cayo/.test(k)){
       return ask('ironia06','El elogio y lo que salió mal parecen contradecirse. ¿Lo decías con ironía?','tone','portable')
    }
    if(/a tiempo|lo logre|funciono|salio bien|salio perfecto|arregle|termine|antes de/.test(k))return out('elogio06','¡Qué gusto! ¿Qué ayudó a que saliera bien?','portable');
    return ask('tono06','¿Lo dices en serio o con algo de ironía?','tone','portable')
 }
 if(/^(?:cuentame un chiste|dime un chiste|cuentame otro chiste|otro chiste|hazme reir)$/.test(k)){
   st.joke=((st.joke||0)+1)%3;
   return out('chiste06',choose(['¿Qué le dijo una pared a la otra? Nos vemos en la esquina.','Le pregunté al árbol por su familia y se fue por las ramas.','Quise pedirle tiempo al reloj, pero me dio la hora.'],st.joke),'portable',{focus:'joke'})
 }
 if(old==='joke'&&/^(?:por que|explicalo|no entendi|como)$/.test(k)){
   return out('explica_chiste06',choose(['Dos paredes contiguas se encuentran en una esquina. La frase también sirve para hacer una cita.','«Irse por las ramas» significa desviarse del tema. El árbol también tiene ramas de verdad.','Pedir tiempo puede ser pedir una pausa. El reloj lo interpreta como preguntar la hora.'],st.joke),'portable')
 }
 if(/^(?:se me ocurrio algo|quiero platicar|quiero hablar contigo|tengo ganas de hablar|no se de que hablar|preguntame algo|hazme una pregunta|cuentame algo|sorprendeme|saca un tema|otra pregunta|platiquemos|vamos a hablar)$/.test(k)||tag==='talk'&&pred[1]>65&&/hablar|conversa|platic|pregunt|tema/.test(k)){
    var starters=['¿Qué cosa pequeña de hoy te gustaría recordar dentro de un año?','¿Qué idea te ronda la cabeza aunque todavía no sepas cómo explicarla?','Si pudieras aprender una sola cosa este mes, ¿cuál elegirías?','¿Qué te gustaría inventar si hoy tuvieras un día entero libre?'];
    st.invite=st.invite===undefined?0:(st.invite+1)%starters.length;
    return out('platicar06',starters[st.invite],'portable',{focus:'open'})
 }
 if(/^(gracias|muchas gracias|mil gracias|te lo agradezco|te rifaste|gracias por todo|gracias por escucharme|gracias por escuchar|gracias amiga|eso es todo)$/.test(k)||tag==='thanks'&&pred[1]>80&&/^gracias/.test(k)){
    return out('gracias06','De nada'+(nick?', '+nick:'')+'. Aquí sigo.','portable')
 }
 if(/^(?:adios|hasta mañana|nos vemos|bye|luego hablamos|hasta luego|me voy|chao|me voy a dormir)$/.test(k)||tag==='farewell'&&pred[1]>75&&/luego|bye|hasta|adios/.test(k)){
    return out('salida06','Nos vemos'+(nick?', '+nick:'')+'. Que te vaya bien.','portable',{focus:'end'})
 }
 if(/^(?:como funciona esto|como funcionas|que eres|como aprendes|como razonas|cuales son tus limites|puedes hablar de todo)$/.test(k)){
    return out('limites06','Soy un programa de conversación. Combino patrones aprendidos con lo que dices en este chat. A veces confundo sentidos o pierdo el hilo. No consulto internet ni aprendo de forma permanente mientras hablamos.','portable')
 }
 if(old==='open'&&!question){
    st.openDetail=raw.slice(0,110);
    return out('seguir06','De «'+st.openDetail+'», ¿qué parte es la que más te importa?','portable',{focus:'share'})
 }
 if(/^(?:si|no|ok|vale|dale|bien|va|claro|no se|quizas|pues|aj[aá]|jajaja|jaja|xd)$/.test(k)){
    return out('breve06',/^(?:no se|quizas|no)$/.test(k)?'Va, lo dejamos abierto. ¿Prefieres cambiar de tema?':'Te leo. ¿Qué más quieres contarme?','portable')
 }
 if(question)return ask('limite06','No tengo suficiente información para contestar eso. ¿Puedes indicarme el tema o darme un ejemplo?','fresh','portable');
 if(old==='share'&&st.openDetail)return out('sigue06','Mencionaste «'+st.openDetail+'» y ahora «'+raw.slice(0,90)+'». ¿Cómo se conectan para ti?','portable',{focus:'fresh'});
 st.openDetail=raw.slice(0,105);
 return ask('abierta06','Cuando dices «'+st.openDetail+'», ¿me cuentas algo que pasó, una idea o cómo te sientes?','share','portable')
}
return {answer:process,parse:parseEvent,intent:intent,decode:decode};
}

/* REVERSE · Conversación 07. ES5 compartido por el chat y Genesis.
   Los nombres se mantienen como datos. Una petición de formato no altera la evidencia. */
function makeRelations07(model){
'use strict';
var own=Object.prototype.hasOwnProperty;
function get(o,k){return o&&own.call(o,k)?o[k]:undefined}
function copy(o){return JSON.parse(JSON.stringify(o))}
function clean(s){return String(s||'').replace(/\s+/g,' ').replace(/^[\s¿?¡!,.:;«»"'…]+|[\s¿?¡!,.:;«»"'…]+$/g,'')}
function low(s){return clean(s).toLowerCase().replace(/[áéíóúü]/g,function(ch){return 'aeiouu'['áéíóúü'.indexOf(ch)]})}
function tokens(s){return low(s).match(/[a-zñ0-9]+/g)||[]}
function key(s){return low(s).replace(/^(?:el|la|los|las|un|una) /,'')}
function article(s){return s.replace(/^(?:El|La|Las|Los|Un|Una) /,function(x){return x.toLowerCase()})}
function cap(s){s=clean(s);return s.charAt(0).toUpperCase()+s.slice(1)}
function style(s){
 var t=tokens(s.replace(/explicaciones/ig,'explicación')),ws=['^'].concat(t,['$']),f=['@'],i,j,w;
 for(i=0;i<t.length;i++)f.push('u'+t[i]);
 for(i=1;i<ws.length;i++)f.push('b'+ws[i-1]+'_'+ws[i]);
 var sc=model.styles.map(function(){return 0});
 f.sort();
 for(i=0;i<f.length;i++){
    if(i&&f[i-1]===f[i])continue;
    w=get(model.weights,f[i]);if(!w)continue;
    for(j=0;j<w.length;j++)sc[j]+=w[j]
 }
 var winner=sc.indexOf(Math.max.apply(null,sc));
 return model.styles[winner]
}
function policy(flags){
 var found=model.leaves.filter(function(l){
    return l[1].every(function(test){return flags[test[0]]===test[1]})
 });
 if(found.length!==1)throw Error('Política incompleta');
 return found[0][0]
}
var axes=[
 ['altura','alto','bajo','mide','mayor altura','menor altura'],
 ['rapidez','rápido','lento','corre','mayor velocidad','menor velocidad'],
 ['tamaño','grande','pequeño','','mayor tamaño','menor tamaño'],
 ['peso','pesado','ligero','pesa','mayor peso','menor peso'],
 ['longitud','largo','corto','','mayor longitud','menor longitud'],
 ['precio','caro','barato','cuesta','mayor precio','menor precio'],
 ['edad','viejo','joven','','mayor edad','menor edad'],
 ['fuerza','fuerte','débil','','mayor fuerza','menor fuerza'],
 ['anchura','ancho','estrecho','','mayor anchura','menor anchura']
];
var vocab=[],dimensions={};
function register(dim,sign,term,caption,opposite){
 vocab.push({dim:dim,sign:sign,term:low(term),caption:caption,inverse:opposite})
}
axes.forEach(function(row){
 dimensions[row[0]]=row;
 [1,2].forEach(function(i){
   var adj=row[i],other=row[3-i],sign=i===1?1:-1;
   function adjPair(v,w){
     register(row[0],sign,'más '+v,'es más '+v,'es más '+w);
     register(row[0],-sign,'menos '+v,'es menos '+v,'es más '+v)
   }
   adjPair(adj,other);
   if(/o$/.test(adj)||/o$/.test(other))adjPair(adj.replace(/o$/,'a'),other.replace(/o$/,'a'));
   if(row[3]){
      var plus=i===1?' más':' menos',minus=i===1?' menos':' más';
      register(row[0],sign,row[3]+plus,row[3]+plus,row[3]+minus)
   }
   register(row[0],sign,row[i+3],'tiene '+row[i+3],'tiene '+row[6-i])
 })
});
register('edad',1,'mayor','es mayor','es menor');register('edad',-1,'menor','es menor','es mayor');
register('rapidez',1,'más veloz','es más veloz','es más lenta');
register('rapidez',1,'más deprisa','va más deprisa','va más despacio');
register('rapidez',-1,'más despacio','va más despacio','va más deprisa');
register('altura',1,'más alto de estatura','es más alto','es más bajo');
register('peso',-1,'más liviano','es más liviano','es más pesado');
register('peso',-1,'más liviana','es más liviana','es más pesada');
register('precio',1,'vale más','vale más','vale menos');
register('precio',-1,'vale menos','vale menos','vale más');
register('precio',-1,'más económico','es más económico','es más caro');
register('precio',-1,'más económica','es más económica','es más cara');
register('edad',1,'tiene más años','tiene más años','tiene menos años');
register('edad',-1,'tiene menos años','tiene menos años','tiene más años');
axes.forEach(function(row){
 register(row[0],1,row[0]+' más alt' + (/a$|d$|z$/.test(row[0])?'a':'o'),'tiene mayor '+row[0],'tiene menor '+row[0]);
 register(row[0],-1,row[0]+' más baj' + (/a$|d$|z$/.test(row[0])?'a':'o'),'tiene menor '+row[0],'tiene mayor '+row[0])
});
register('altura',1,'mayor estatura','tiene mayor estatura','tiene menor estatura');
register('altura',-1,'menor estatura','tiene menor estatura','tiene mayor estatura');
register('altura',1,'más estatura','tiene más estatura','tiene menos estatura');
register('altura',-1,'menos estatura','tiene menos estatura','tiene más estatura');
register('altura',1,'más altita','es más alta','es más baja');
register('altura',-1,'más bajita','es más baja','es más alta');
register('edad',1,'más años','tiene más años','tiene menos años');
register('edad',-1,'menos años','tiene menos años','tiene más años');
register('rapidez',1,'más velocidad','tiene mayor velocidad','tiene menor velocidad');
register('rapidez',-1,'menos velocidad','tiene menor velocidad','tiene mayor velocidad');
register('rapidez',1,'velocidad más alta','tiene mayor velocidad','tiene menor velocidad');
register('rapidez',-1,'velocidad más baja','tiene menor velocidad','tiene mayor velocidad');
vocab.sort(function(a,b){return b.term.length-a.term.length});
function scale(k,dictionary){
 var x=' '+k.replace(/[?¿¡!:,.;«»"']/g,' ').replace(/\s+/g,' ').trim()+' ',i,r;
 for(i=0;i<vocab.length;i++)if(x.indexOf(' '+vocab[i].term+' ')>=0)return vocab[i];
 for(i=0;i<dictionary.length;i++){
    r=dictionary[i];if(x.indexOf(' '+r.term+' ')>=0)return r
 }
 return null
}
function invert(r){return {dim:r.dim,sign:-r.sign,term:r.term,caption:r.inverse,inverse:r.caption}}
function nodeName(s){
 var name=clean(s),word=key(name);
 if(!word||name.length>36||name.split(' ').length>4||!/^[a-z0-9ñáéíóúü][a-z0-9ñáéíóúü -]*$/i.test(name))return '';
 if(/(?:^| )(?:no|nunca|si|quien|quienes|que|como|cuando|donde|ella|el|yo|tu|es|entre|alguien|algo|todo|mejor|peor|quizas|puede|nadie|porque|pero|o|y|dime|entonces|dice|creo|imagina|mas|menos|hoy|ayer|ahora|verdad|tiene|corre|hablame|por|solo|tengo|segun|quizá|supongamos|nombre|tambien|deberia|pregunta|sabes)(?: |$)/.test(word))return '';
 return name
}
function asStatement(raw,aliases){
 var phrase=clean(raw),s=low(phrase);
 if(/[¿?]/.test(raw)||/^(?:no |nunca |si |supon|y si |tal vez|segun |creo que )/.test(s))return null;
 var m=/^(.{1,36}?) (es|va|corre|pesa|mide|cuesta|vale|tiene) (.{1,30}?) que (.{1,36})$/.exec(s);
 if(!m)return null;
 var rel=scale(m[2]+' '+m[3],aliases);
 if(!rel||!(m[3]===rel.term||m[2]+' '+m[3]===rel.term||rel.personal&&m[3]==='mas '+rel.term))return null;
 if(/^(?:mide|pesa|cuesta|vale)$/.test(m[2])&&rel.term.indexOf(m[2]+' ')!==0)return null;
 var l=nodeName(phrase.slice(0,m[1].length)),r=nodeName(phrase.slice(-m[4].length));
 if(!l||!r)return null;
 var a=rel.sign>0?l:r,b=rel.sign>0?r:l;
 return {kind:'scale',a:key(a),b:key(b),na:a,nb:b,dim:rel.dim,line:phrase,keep:false,rel:rel,who:[l,r]}
}
function path(rows,dim,a,b){
 var queue=[[key(a),[]]],seen=[key(a)],i,j,cur,r;
 while(queue.length){
   cur=queue.shift();
   if(cur[0]===key(b))return cur[1];
   for(j=0;j<rows.length;j++){
     r=rows[j];if(r.dim!==dim||key(r.a)!==cur[0]||seen.indexOf(key(r.b))>=0)continue;
     seen.push(key(r.b));queue.push([key(r.b),cur[1].concat([r])])
   }
 }
 return []
}
function has(k,x){return (' '+k+' ').indexOf(' '+x+' ')!==-1}
function people(rows,dim){
 var labels=[];
 rows.forEach(function(r){if(!dim||dim===r.dim){
    ['a','b'].forEach(function(k){
       var v=r['n'+k]||cap(r[k]);
       if(!labels.some(function(s){return key(s)===key(v)}))labels.push(v)
    })
 }});
 return labels.sort(function(x,y){return y.length-x.length})
}
function known(s,rows){
 var word=key(s);
 return people(rows).filter(function(t){return key(t)===word})[0]||cap(nodeName(s))
}
function references(k,rows){
 var text=' '+tokens(k).join(' ')+' ',matched=[];
 people(rows).forEach(function(x){
   var idx=text.indexOf(' '+key(x)+' ');
   if(idx>=0){
     matched.push([idx,x]);text=text.slice(0,idx+1)+new Array(key(x).length+1).join('_')+text.slice(idx+key(x).length+1)
   }
 });
 return matched.sort(function(a,b){return a[0]-b[0]}).map(function(q){return q[1]})
}
function redact(x){
 return low(x).replace(/\b(?:q|ke)\b/g,'que').replace(/\b(?:kien|kn)\b/g,'quien').replace(/\b(?:cual|kual)\b/g,'cual')
     .replace(/\b(?:xq|pq|xke)\b/g,'por que').replace(/\b(?:namas|nomas)\b/g,'nada mas').replace(/\b(?:porfa|por favor|pls|xd+|hermano|wey|bro|jaja+)\b/g,' ').replace(/\s+/g,' ').trim()
}
function formatOnly(k){
 return /(?:nombre|solo (?:la|el|dime)|una palabra|resum|cort[oa]|breve|grano|una frase|oracion|linea|otra (?:forma|manera)|otro modo|(?:otras|pocas|menos) palabras|diferente|simple|facil|sencill|distint|claro|entendi|reformul|razon|explic|demuestra|como (?:lo|sabes|llegaste|supiste)|en que te bas|paso|pruebas|justif|por que|de donde sale)/.test(k)
}
function askFrame(raw,state,rows){
 var k=redact(raw),last=state.active&&state.last,r=scale(k,state.aliases),after=false;
 if(/^(?:si |(?:para mi|cuando digo|recuerda para|guarda para|olvida lo|corrige lo|en esta historia|dato|premisa) |que significa|que es (?!mas |menos )|define |como se dice|quien te dijo|quien dijo|por que .* que )/.test(k))return null;
 var hasQ=/(?:^| )(?:quien|quienes|cual|cuales|entre|dime|diganme|elige|escoge|compara|comparando|verdad|sabes|seguro|acaso|es cierto)(?: |$)/.test(k)||/[?¿]/.test(raw);
 var shortFollow=!!last&&/^(?:y |ahora |pero |entonces )?(?:al reves|lo contrario|la otra|a la inversa|el contrario|lo opuesto|el otro extremo)$/.test(k);
 var names=references(k,rows);
 var dimOnly=/^(?:y |ahora |y ahora )?(?:en |por |en cuanto a |de )?(velocidad|altura|rapidez|edad|peso|precio|tamaño|longitud|fuerza|anchura)$/.exec(k);
 if(dimOnly&&last){
    var dim=dimOnly[1]==='velocidad'?'rapidez':dimOnly[1];
    r=scale('mas '+dimensions[dim][1],[]);
    return {pair:last.pair.slice(),r:r,polar:false,kind:'normal',follow:true}
 }
 if(!r&&last&&!names.length&&!shortFollow&&formatOnly(k)&&!/(?:quien (?:fue|hizo)|(?:del libro|de mi|de una|del gato|de la|me llamo|me gusta)|por que (?:el|la|las|los) )/.test(k)&&k.split(' ').length<=13){
    if(/^(?:(?:y |ahora |pues |va |pero |a ver |eso |puedes |podrias |si |lo |el |la |quiero |me |a mi |ok |dime |responde |respondeme |respuesta |contesta |contestame |en |dame |una |con |de |hazlo |otra |mas )*(?:demuestra|explica|nombre|solo|sin explica|nada mas|unicamente|solamente|puro |palabra|solo |por que|como |razon|justifica|reformula|corto|breve|resum|paso|oracion|linea|otras |pocas |menos |otra |manera|otra forma|forma|rapido|otro |simple|facil|sencill|una frase|frase|corta|ve al |dimelo|dilo|diferente|distinto|no (?:te )?entendi|te basas|que te basas|donde sale))/.test(k)){
      return {pair:last.pair.slice(),r:last.r,polar:last.polar,kind:style(k),follow:true}
    }
 }
 if(!r&&shortFollow)return {pair:last.pair.slice(),r:invert(last.r),polar:false,kind:'normal',follow:true};
 if(!r&&last&&/^(?:y |ahora )?(?:de|entre) (?:todos|todas|el grupo|l[ao]s (?:tres|cuatro|cinco|seis))$/.test(k)){
    var everyone=people(rows,last.r.dim);
    return everyone.length>1?{pair:everyone,r:last.r,polar:false,kind:'normal',follow:true}:{error:'Necesito al menos dos nombres para hacer la comparación.'}
 }
 if(!r&&last&&names.length===2&&/^(?:y |ahora |de |entre |que tal )/.test(k)&&!/(?:es|tiene|vive|va|come|prefiere|hizo|cual|quien) /.test(k))r=last.r;
 if(!r&&last&&/^(?:y |ahora )?(?:en |con )?(?:el |la )?(?:mas |menos )?[a-zñ]+$/.test(k)&&/^(?:y |ahora )?(?:el |la )?(?:mas |menos )/.test(k)){
    return {error:'No sé qué medida usar. ¿Te refieres a altura, precio, rapidez u otra cosa?'}
 }
 if(!r||(!hasQ&&!last&&!/ o /.test(k)))return null;
 if(!hasQ&&last&&!/^(?:y |ahora |el |la |por |mas |menos |de |al |dime |solo )/.test(k)&&!/ o /.test(k))return null;
 if(/\b(?:igual|tanto|empate|no es|no tiene|no pesa|no corre|no mide|no vale|no cuesta|nunca fue|si fuera|tal vez|podria ser)\b/.test(k))return {error:'Este tipo de comparación necesita más contexto. ¿Qué dos datos quieres comparar?'};
 var kind=formatOnly(k)||/una (?:palabra|sola)|nada mas|por que|breve|solo|nombre|explic|distinto/.test(k)?style(k):'normal';
 var body=low(k.replace(/(?:[?.,;!]+ *| +)(?:(?:y |pero |ahora |con )?(?:sin explic|no expli|dime solo|solo |nada mas |con el nombre|responde|dime unicamente|di solo|solo$|en (?:una |pocas |corto)|dame (?:el|solo)|por que|explica|justifica|dilo |unicamente|solamente|en otras |paso a paso|con pruebas|con razones|porfavor|se breve|dimelo|contesta|quiero solo|sin mas|nomas|en resumen|basta con|indicame solo|y explica|dame la razon)\b).*$/,'')).replace(/[¿?¡!;:,.]/g,' ').replace(/\s+/g,' ').trim();
 var polar=!/^(?:la|el) que /.test(body)&&!/\b(?:quien|cual|elige|escoge|entre|compara)\b| o /.test(body)&&/(?: que |mas que )/.test(body);
 if(!hasQ&&polar)return null;
 var candidates=names.slice(),m;
 if(names.length<2){
   var paired=/(?:^| )(?:entre|comparando|compara|de) (.{1,36}?) (?:y|o|con|e) (.{1,36}?)(?= (?:quien|cual|que|dime|el que|la que|es|tiene|cuesta|mide|pesa|va|corre) |$)/.exec(body);
   if(!paired&&body.indexOf(r.term)>=0){
      var tail=body.slice(body.indexOf(r.term)+r.term.length).trim();
      paired=/^(.{1,36}?) (?:o|y|u) (.{1,36})$/.exec(tail)
   }
   if(!paired&&polar)paired=/^(?:es |es verdad que |es cierto que |acaso |entonces )?(.+?) (?:es |va |corre |mide |pesa |tiene |vale |cuesta )?(?:mas |menos )?[^ ]+ que (.+)$/.exec(body);
   if(paired&&known(paired[1],rows)&&known(paired[2],rows))candidates=[known(paired[1],rows),known(paired[2],rows)]
 }
 if(candidates.length===1)return {error:'Me falta el otro nombre para comparar '+r.dim+'. ¿Con quién hago la comparación?'};
 var count=/(?:de|entre) (?:l[oa]s )?(?:tod[ao]s|tres|cuatro|cinco|seis|grupo|siete|ocho|nueve|diez)\b/.test(k);
 if(!names.length&&count){
    candidates=people(rows,r.dim);
    var number=/\b(tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\b/.exec(k);
    if(number&&['tres','cuatro','cinco','seis','siete','ocho','nueve','diez'].indexOf(number[1])+3!==candidates.length)return {error:'¿Qué nombres pertenecen a ese grupo?'};
 }
 if(candidates.length>2&&polar)return {error:'¿A qué dos nombres te refieres?'};
 if(!candidates.length&&count)return {error:'Todavía me faltan comparaciones de '+r.dim+'.'};
 if(!candidates.length&&!last&&people(rows,r.dim).length>2&&/^(?:quien|cual) /.test(k)&&!/ o | entre | que /.test(' '+body+' '))candidates=people(rows,r.dim);
 if(!candidates.length&&last&&people(rows,r.dim).length>2&&/^(?:quien|cual) /.test(k)&&!/ o | entre | que | de (?:las|los) dos /.test(' '+body+' '))candidates=people(rows,r.dim);
 if(!candidates.length&&last&&(!/ o | entre | que /.test(' '+body+' ')||/ de (?:las|los) dos/.test(body)||/^(la|el) que /.test(body)))candidates=last.pair.slice();
 if(!candidates.length){
    var all=people(rows,r.dim);
    if(all.length===2&&!/ o | entre | que /.test(' '+body+' '))candidates=all;
    else if(!rows.length)return null;
    else return {error:'¿Qué dos nombres quieres comparar en '+r.dim+'?'}
 }
 if(key(candidates[0])===key(candidates[1]))return {error:'Veo el mismo nombre dos veces. ¿Con quién lo comparo?'};
 return {pair:candidates,r:r,polar:polar,kind:kind,follow:false}
}
function handle(input){
 var st=input.state||{},rows=st.rows||(st.rows=[]),alias=st.aliases||(st.aliases=[]);
 var raw=(input.q||'').replace(/\s+/g,' ').trim(),k=low(raw),r,t,old,match,feedback=[],i,x;
 if(!k||raw.length>600)return null;
 function out(action,line,more){
    var result={action:action,text:line,status:action==='contradiccion'||action==='precisar07'?'clarify':action==='sin_prueba'?'ask':'answer'};
    if(more)Object.keys(more).forEach(function(k){result[k]=more[k]});
    if(feedback.length)result.stored=feedback.length;
    return {state:st,result:result}
 }
 function unclear(line){return out('precisar07',line)}
 function ref(text){return alias.filter(function(v){return v.term===text})[0]}
 var word=k.replace(/[«»"“”']/g,'').replace(/[,;:]/g,' ').replace(/\s+/g,' ');
 match=/^(?:(?:para mi|en este chat|cuando digo|te enseño|te enseño que|recuerda que|la palabra|yo digo|con) )?([a-zñ]{3,22}) (?:significa|significara|quiere decir|es como decir|quiero decir|equivale a|me refiero a) (?:ser |es )?(.+?)(?: que)?$/.exec(word);
 if(match&&!/[¿?]/.test(raw)){
    r=scale(match[2],[]);
    if(r&&r.term===match[2]){
       t=match[1];old=ref(t);
       if(/^(?:como|cuando|quien|cual|que|alto|alta|entre|mas|menos|solo|primero|por|si|nombre|mayor|menor|significa|para|eso|esto|ella|soy)$/.test(t)||scale('mas '+t,[]))return unclear('Esa palabra ya interviene en mis comparaciones. Elige otra para no confundirla.');
       if(old&&(old.dim!==r.dim||old.sign!==r.sign))return unclear('En este chat «'+t+'» ya significa «'+old.caption+'». Si quieres cambiarlo, dime «olvida la palabra '+t+'».');
       if(!old){
          if(alias.length>=24)return unclear('Ya hay 24 palabras nuevas en este chat. ¿Cuál puedo olvidar?');
          old=copy(r);old.term=t;old.personal=true;alias.push(old)
       }
       st.active=false;
       return out('apodo07','En este chat, «'+t+'» significa «'+r.caption+' que». Puedes usarla con otros nombres.',{word07:t})
    }
 }
 match=/^(?:que significa|que quiere decir|que es|recuerdas que significa|como defini) ([a-zñ]+)(?: para mi)?$/.exec(word);
 if(match&&(old=ref(match[1]))){
   st.active=false;return out('palabra07','Aquí «'+old.term+'» significa «'+old.caption+' que».')
 }
 match=/^olvida (?:la palabra |el significado de )?([a-zñ]+)$/.exec(word);
 if(match&&(old=ref(match[1]))){
    alias.splice(alias.indexOf(old),1);st.active=false;delete st.last;
    return out('olvidar07','Ya no usaré «'+match[1]+'» como abreviatura. Las comparaciones anteriores se conservan.')
 }
 var original=copy(st);
 function rollback(action,line,more){st=original;return out(action,line,more)}
 function proof(chain){
    return {premises:chain.map(function(e){return e.line}),scope:chain.some(function(e){return e.keep})?'perfil':'hilo',rule:'orden'}
 }
 function group(frame){
    var r=frame.r,names=frame.pair,kind=frame.kind,win='',best=[],found=[];
    if(names.length>24)return unclear('Puedo comparar grupos de hasta 24 elementos por turno.');
    names.forEach(function(v){
       var tested=[],ok=names.every(function(w){
          if(key(v)===key(w))return true;
          var step=r.sign>0?path(rows,r.dim,v,w):path(rows,r.dim,w,v);
          if(!step.length)return false;
          step.forEach(function(t){if(tested.indexOf(t)<0)tested.push(t)});
          return true
       });
       if(ok){win=v;best=tested;found.push(v)}
    });
    var data={prueba:found.length===1,conflicto:found.length>1,minimo:kind==='nombre',explicar:kind==='razon',reformular:kind==='redecir',resumen:kind==='breve',inversa:r.sign<0};
    var route=policy(data),trace={pair:names,dimension:r.dim,sign:r.sign,relation:r.caption,form:kind,decision:route,source:proof(best).premises,polar:false};
    var more={request07:data,comparison07:trace};
    st.last={pair:names,r:r,polar:false};st.active=true;
    if(route==='conflicto')return out('contradiccion','Las comparaciones son incompatibles. ¿Cuál dato quieres revisar?',more);
    if(route==='pedir')return out('sin_prueba','Me falta información para elegir entre todos por '+r.dim+'. ¿Puedes darme otra comparación?',more);
    trace.winner=win;more.proof=proof(best);more.source='relato';
    var line=cap(win)+' tiene '+(r.sign>0?'mayor':'menor')+' '+r.dim+' que el resto del grupo.';
    if(route==='nombre')line=cap(win);
    if(route==='normal'||route==='razon')line+=' '+trace.source.map(cap).join('. ')+'.';
    if(route==='redecir')line='Si comparamos a los '+names.length+' por '+r.dim+', '+article(win)+' queda en el extremo '+(r.sign>0?'superior':'inferior')+'.';
    return out('inferir',line,more)
 }
 function respond(frame){
    if(frame.error)return unclear(frame.error);
    var a=frame.pair[0],b=frame.pair[1],r=frame.r,kind=frame.kind;
    if(frame.pair.length>2)return group(frame);
    var pos=path(rows,r.dim,a,b),neg=path(rows,r.dim,b,a),chain=pos.length?pos:neg;
    var first=pos.length>0?r.sign>0:r.sign<0;
    var data={prueba:chain.length>0,conflicto:!!(pos.length&&neg.length),minimo:kind==='nombre',explicar:kind==='razon',reformular:kind==='redecir',resumen:kind==='breve',inversa:r.sign<0};
    var route=policy(data);
    var trace={pair:frame.pair,dimension:r.dim,sign:r.sign,relation:r.caption,form:kind,decision:route,source:proof(chain).premises,polar:!!frame.polar};
    var more={request07:data,comparison07:trace};
    st.last={pair:frame.pair,r:r,polar:!!frame.polar};st.active=true;
    if(route==='conflicto')return out('contradiccion','Tengo comparaciones incompatibles. ¿Qué dato habría que corregir?',more);
    if(route==='pedir'){
       var clue=rows.some(function(row){return row.dim===r.dim})?'Me falta una conexión de '+r.dim+' entre '+a+' y '+b+'.':'No tengo datos de '+r.dim+' para comparar a '+a+' y '+b+'.';
       return out('sin_prueba',clue+' ¿Qué dato puedes darme?',more)
    }
    var high=first?a:b,other=first?b:a;
    trace.winner=high;more.proof=proof(chain);more.source='relato';
    var truth=first?'Sí':'No',verdict=frame.polar?truth+'. ':'';
    var stated=chain.length===1&&chain[0].rel&&chain[0].rel.sign===r.sign?chain[0].rel:null;
    var caption=stated&&r.caption.indexOf('es más ')===0?stated.caption:r.caption;
    var statement=cap(high)+' '+caption+' que '+article(other)+'.';
    var why=chain.map(function(row){return cap(row.line)}).join('. ')+'.';
    var brief=verdict+statement,full=verdict+cap(high)+(r.sign>0?' queda por encima de ':' tiene menor '+(r.dim==='altura'?'estatura':r.dim)+' que ')+article(other)+(r.sign>0?' en '+r.dim:'')+'.';
    if(chain.length===1){if(r.sign>0)full=brief}
    else full+=' '+why;
    var simple=brief;
    if(chain.length>1){
       var order=r.sign>0?chain:chain.slice().reverse();
       var way=[high];
       order.forEach(function(e,j){
          var field=r.sign>0?'b':'a';
          way.push(j===order.length-1?other:e['n'+field]||cap(e[field]))
       });
       simple=verdict+'Por '+r.dim+', '+(r.sign>0?'de mayor a menor':'de menor a mayor')+', el orden es '+way.slice(0,-1).join(', ')+' y después '+other+'.'
    }else simple=verdict+cap(other)+' tiene '+(r.sign>0?'menor ':'mayor ')+r.dim+' que '+article(high)+'.';
    var detail=chain.length===1?'Me baso en el dato que diste, «'+clean(chain[0].line)+'». '+brief:
       why+' Al conectar esas comparaciones de '+r.dim+', se deduce que '+article(statement);
    if(frame.polar&&chain.length>1)detail=verdict+detail;
    var choices={normal:full,nombre:frame.polar?truth:cap(high),razon:detail,redecir:simple,breve:brief};
    return out('inferir',choices[route],more)
 }
 if(/^(?:recuerda (?:para|esto)|guarda |en esta historia |corrige lo guardado|olvida lo guardado|si |supongamos|premisa |dato |sabemos que )/.test(k))return null;
 var prompt=raw.replace(/^(?:(?:oye|mira|pues|pz|bueno|a ver|reverse|hermano|bro|oye we)[, !]+)+/i,'').replace(/[, ]+(?:xd+|porfa|hermano|bro|wey|we)$/i,'');
 var correcting=/^(?:corrijo|corrige|correccion|en realidad|me equivoque|no era asi)[, :]/.test(low(prompt));
 if(correcting)prompt=prompt.replace(/^(?:corrijo|corrige|correcci[oó]n|en realidad|me equivoqu[eé]|no era as[ií])[, :]+/i,'');
 // A batch is accepted atomically. A failed comparison never becomes a stored premise.
 var pieces=prompt.split(/(?:[.;\n]+ +|, +(?:y +)?| +y +| +(?=¿))/i);
 var sentences=[],pending=prompt;
 var offset=0;
 for(i=0;i<pieces.length&&i<12;i++){
    var part=pieces[i],f=asStatement(part,alias);
    if(!f)break;
    if(i+1<pieces.length&&/^\s*(?:de |en |del |las? |el |los |mayor |menor |[A-ZÁÉÉÍÓÚÑ][a-zñáéíóúü]+$)/.test(pieces[i+1])&&!asStatement(pieces[i+1],alias)&&!/[?¿]/.test(pieces[i+1]))break;
    sentences.push(f);offset=prompt.indexOf(part,offset)+part.length;
    pending=prompt.slice(offset).replace(/^[.,; ]+(?:y )?/i,'');
 }
 if(sentences.length&&pending&&!/[?¿]|\b(?:dime|quien|entre|cual|ahora|compara|de los|de las|cual|ordena)\b/i.test(low(pending))&&!/[?¿]/.test(pending)){
    if(/\b(?:pero|aunque|si|nunca|no)\b/.test(low(pending)))return unclear('Prefiero separar esas afirmaciones. ¿Me das una comparación por vez?');
    return null
 }
 if(sentences.length&&sentences.length<2&&/[?¿]/.test(prompt)&&!pending&&prompt.indexOf('¿')>=0)sentences=[];
 if(sentences.length){
    for(i=0;i<sentences.length;i++){
       var e=sentences[i];
       if(correcting){
          rows=rows.filter(function(v){return v.keep||v.dim!==e.dim||!((key(v.a)===e.a&&key(v.b)===e.b)||(key(v.a)===e.b&&key(v.b)===e.a))});
          st.rows=rows
       }
       var opposite=path(rows,e.dim,e.b,e.a);
       if(e.a===e.b||opposite.length){
          var pr=proof(opposite);
          feedback=[];
          return rollback('contradiccion',opposite.length?'Eso contradice lo que me contaste. '+pr.premises.join('. ')+'. ¿Cuál de esos datos quieres corregir?':'No puedo ordenar a alguien por encima de sí mismo.',{proof:pr})
       }
       if(!rows.some(function(v){return v.dim===e.dim&&key(v.a)===e.a&&key(v.b)===e.b})){
          if(rows.length>=(input.limit==null?48:input.limit)){feedback=[];return rollback('limite','Se alcanzó el límite de comparaciones de este hilo.')}
          e.turn=(input.turn||0);rows.push(e);feedback.push(e)
       }
       st.last={pair:e.who.slice(),r:e.rel,polar:false};st.active=true;
    }
    if(!pending){
       var ack=(correcting?'Corregido. ':'')+sentences.map(function(o){return cap(o.line)+'.'}).join(' ');
       return out('premisa',ack,{records:feedback.length,fact07:{dim:e.dim,pair:e.who}})
    }
    prompt=pending
 }
 if(!rows.length&&!alias.length&&!sentences.length&&!/[?¿]/.test(prompt))return null;
 var frame=askFrame(prompt,st,rows);
 if(frame)return respond(frame);
 if(sentences.length)return unclear('Guardé la comparación. ¿Cuáles son los dos nombres y qué quieres comparar?');
 return null
}
return {handle:handle,style:style,policy:policy}
}
function makeReverse07(base,course){
 'use strict';
 var rel=makeRelations07(course),old=makeReverse06(base);
 return {answer:function(input){
    var s=input.state||{},z=s.rel07||{},n=(s.n||0)+1;
    var msg=rel.handle({q:input.q,state:z,turn:n});
    if(msg){
       s.rel07=msg.state;s.n=n;s.focus='compare';s.last=msg.result.action;delete s.fill;delete s.picking;
       return {result:msg.result,state:s,route:'primary'}
    }
    if(s.rel07)s.rel07.active=false;
    var v=old.answer(input);
    if(v.result.action==='identidad06')v.result.text=v.result.text.replace('Conversación 06','Conversación 07');
    return v
 },relations:rel}
}

/* REVERSE 08. Un mismo lector de contexto para el cliente portátil y el programa de Linux. */
function makeSentido08(model,verbs,base){
'use strict';
function get(obj,k){return Object.prototype.hasOwnProperty.call(obj,k)?obj[k]:undefined}
function tidy(t){return String(t||'').replace(/\s+/g,' ').replace(/^[¿?¡!.,:;«»"“”' ]+|[¿?¡!.,:;«»"“”' ]+$/g,'')}
function fold(t){return String(t||'').toLowerCase().replace(/[áéíóúü]/g,function(c){return 'aeiouu'['áéíóúü'.indexOf(c)]})}
function norm(t){return (fold(t).match(/[a-zñ0-9]+/g)||[]).join(' ')}
function cap(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function has(text,term){return (' '+text+' ').indexOf(' '+term+' ')>=0}
function unique(a){return a.filter(function(v,i){return a.indexOf(v)===i})}
function classify(m,text){
 var w=['^'].concat(norm(text).split(' '),['$']),f=['@'],i,j;
 for(i=1;i<w.length;i++){
    var t=w[i];f.push('u'+t,'b'+w[i-1]+'_'+t);
    if(t.length>4)f.push('p'+t.slice(0,4));
    if(t.length>5)f.push('e'+t.slice(-4))
 }
 var scores=m.labels.map(function(){return 0}),known=0;
 f.sort();
 for(i=0;i<f.length;i++){
    if(f[i]===f[i-1])continue;
    var weight=get(m.weights,f[i]);if(!weight)continue;
    if(f[i]!=='@'&&f[i]!=='u$')known++;
    for(j=0;j<scores.length;j++)scores[j]+=weight[j]
 }
 var rank=scores.slice().sort(function(a,b){return b-a});
 return {label:known?m.labels[scores.indexOf(rank[0])]:'other',gap:rank[0]-rank[1],matched:known}
}
function route(v){
 var found=model.leaves.filter(function(l){return l[1].every(function(x){return v[x[0]]===x[1]})});
 if(found.length!==1)throw Error('Política semántica inválida');
 return found[0][0]
}
var patterns=model.senses.map(function(s){return new RegExp('(?:^| )('+s.rx+')(?= |$)')});
var lookup={};
verbs.forEach(function(a,i){a.slice(0,2).forEach(function(t,j){lookup[norm(t)]={id:i,person:j,verb:t,alias:false}})});
model.syn.forEach(function(a){a.slice(1).forEach(function(t,j){lookup[norm(t)]={id:a[0],person:j,verb:verbs[a[0]][j],alias:true}})});
function matchSense(k){
 for(var i=0;i<patterns.length;i++){
    var found=patterns[i].exec(k);if(found)return {id:i,surface:found[1],before:k.slice(0,found.index)}
 }
 return null
}
function clues(d,k){
 var plus=[],minus=[];
 unique(norm(k).split(' ')).forEach(function(w){
   if(!w||model.stop.indexOf(w)>=0)return;
   var t=w.length<5?'w'+w:'p'+w.slice(0,5),n=get(d.weights,t);
   if(n>0)plus.push(w);if(n<0)minus.push(w)
 });
 return {f:plus,l:minus}
}
function handle(input){
 var st=input.state||{},b=input.base||{},old=st.active||'',answer,flags,decision,selection;
 var raw=tidy(input.q).replace(/^(?:(?:oye|pz|ps|pues|hermano|bro|mira|reverse|we|wey|a ver|la neta)[, !]+)+/i,'').replace(/[, ]+(?:xd+|bro|hermano|jaja+|wey|porfa)$/i,'');
 var k=norm(raw),question=/[¿?]/.test(input.q),origin=input.q.slice(0,600);
 function decide(opt){
    flags={multiple:!!opt.multiple,negado:!!opt.no,ausente:!!opt.missing,literal:!!opt.literal,figura:!!opt.figure,propuesta:!!opt.plan,indirecta:!!opt.implicit};
    decision=route(flags);return decision
 }
 function out(action,text,kind,info,updatedBase){
    st.active=kind;
    if(kind!=='pickEvent')delete st.pick;
    if(kind!=='pickGoal')delete st.options;
    if(!flags)decide({});
    var detail=info||{};
    if(selection)detail.classifier=selection;
    detail.category=kind;detail.decision=decision;
    var result={action:action,text:text,status:decision==='aclarar'?'clarify':/\?$/.test(text)?'ask':'answer',meaning08:detail,request08:flags};
    return {state:st,result:result,base:updatedBase||null}
 }
 function pass(keep){
    if(!keep){st.active='';delete st.options;delete st.pick}
    return {state:st,result:null}
 }
 // Una paráfrasis puede referirse a una comparación de la 07 sin añadir premisas.
 if(input.comparing&&!input.blocked){
    var rewritten='',want='';
    if(/^(?:y |entonces |pero )?(?:como (?:lo )?(?:dedujiste|supiste|sabes|llegaste a eso)|en que te basas|de donde (?:sale|salio|sacaste) eso|dame (?:tus )?(?:razones|motivos|pruebas)|justificalo|que te hizo (?:pensar eso|elegir(?:la|lo)?))$/.test(k))rewritten='¿Por qué?';
    if(/^(?:(?:y |a ver |entonces |pero |no |todavia )*)(?:no te sigo|me perdi|no (?:lo )?(?:entiendo|entendi|capto)|explicamelo distinto|mas sencillo|sin tecnicismos|hazlo mas facil|de otra manera|a tu manera|como se lo dirias a un niño)$/.test(k))rewritten='Dímelo con otras palabras';
    if(/^(?:en corto|dilo cortito|resumelo|abrevia|hazlo cortito|una version corta)$/.test(k))rewritten='En pocas palabras';
    if(/^(?:nomas |puro |el puro |solo |unicamente |nada mas )?(?:su |el )?nombre(?: porfa| y ya| nada mas)?$/.test(k))rewritten='Solo el nombre';
    if(/^(?:si (?:solo |unicamente )?me (?:dieras|dices|das) (?:el |un )?nombre |respondeme (?:brevemente|en corto) |me interesa el porque |(?:de |comparando |entre |quien |cual |compara ))/.test(k)&&/\b(?:quien|cual)\b/.test(k)&&question&&!/\b(?:si fuera|corrijo|no es|supongamos|si fuese|imagina)\b/.test(k)){
       var normalized=raw.replace(/^(?:si (?:solo |[uú]nicamente )?me (?:dieras|dices|das) (?:el |un )?nombre|resp[oó]ndeme (?:brevemente|en corto)|me interesa el porqu[eé])[,.: ¿]+/i,'');
       if(/^(?:si (?:solo |unicamente )?me (?:dieras|dices|das))/.test(k))want='Solo el nombre';
       else if(/^(?:me interesa el porque)| (?:dame (?:tus )?(?:razones|motivos)|de donde (?:sacaste|sale) eso|que te hizo elegir(?:la|lo)?|con pruebas|justificalo|explica como (?:lo )?dedujiste|fundamenta(?:lo)?)(?: porfa)?$/.test(k))want='¿Por qué?';
       else if(/ (?:reformula tu respuesta|en palabras sencillas|de otro modo|con palabras mas simples)$/.test(k))want='Dímelo con otras palabras';
       else if(/^respondeme (?:brevemente|en corto)| (?:dame una respuesta (?:cortita|corta|breve)|en corto)$/.test(k))want='En pocas palabras';
       if(want){
          normalized=normalized.replace(/[,?. ¿]+(?:dame (?:tus )?(?:razones|motivos)|de d[oó]nde (?:sacaste|sale) eso|qu[eé] te hizo elegir(?:la|lo)?|con pruebas|justif[ií]calo|explica c[oó]mo (?:lo )?dedujiste|fundam[eé]nta(?:lo)?|reformula tu respuesta|en palabras sencillas|de otro modo|con palabras m[aá]s simples|dame una respuesta (?:cortita|corta|breve)|en corto)(?: porfa)?$/i,'');
          if(/^(?:quien|cual|entre|de |comparando|compara)/.test(norm(normalized)))rewritten=tidy(normalized)+'? '+want
       }
    }
    if(rewritten){var bridge=pass();bridge.question07=rewritten;return bridge}
 }
 if(!k||input.blocked||k.indexOf("si ")===0&&!(old==="sense"&&/^si (?:era|es|fue|lo decia|lo dije) (?:en (?:el )?sentido )?(?:literal|figurado)/.test(k))||/^(?:cuando diga|si digo|para mi |guarda para |recuerda para |corrige lo guardado|olvida lo guardado|premisa |en esta historia|supongamos |imagina que )/.test(k))return pass();
 var hit=matchSense(k),stored=st.sense,projectList=st.goals||[],project=projectList[st.index],activeGoal=old==='goal'||old==='proposal'||old==='listen'||old==='newGoal';
 function showSense(mem,mode){
    var d=model.senses[mem.id],kind=mem.kind,line;
    var info={lemma:d.lemma,reading:kind,evidence:mem.clues,source:mem.sources,interpretation:kind==='?'?null:d[kind],mode:mode};
    st.sense=mem;
    var picked=decide({multiple:kind==='?',no:mem.neg,literal:kind==='l',figure:kind==='f',implicit:mode==='react'});
    if(picked==='aclarar')return out('aclarar08','Hay dos lecturas de «'+d.lemma+'». ¿Te refieres a '+d.f+' o a '+d.l+'?','sense',info);
    if(mode==='example')line=kind==='f'?'«'+d.example+'» Aquí significa '+d.f+'.':'En tu frase, «'+mem.sources[0]+'», la lectura literal es '+d.l+'.';
    else if(picked==='negado')line='Lo estás negando. En «'+mem.sources[0]+'», la expresión «'+d.lemma+'» alude a '+d[kind]+'.';
    else if(mode==='why')line=mem.confirmed?'Me aclaraste el sentido con «'+tidy(mem.sources[mem.sources.length-1])+'». Entendí «'+d[kind]+'».':
       (mem.clues.length?'La pista fue «'+mem.clues.join('», «')+'». ':'Me basé en el uso habitual de «'+d.lemma+'». ')+(kind==='l'?'La lectura literal sería ':'La interpretación que propongo es ')+d[kind]+'.';
    else if(picked==='literal')line='Lo entiendo en sentido literal. Hablas de '+d.l+'.';
    else if(mode==='react'){
       var react=d.reply;
       if(d.lemma==='romper el hielo'&&/chiste|broma|historia|anecdota/.test(k))react='¿Cómo reaccionaron los demás?';
       if(d.lemma==='estar hecho polvo'&&/turno|jornada|trabaj/.test(k))react='¿Pudiste descansar después?';
       if(d.lemma==='tirar la toalla'&&/casi|a punto/.test(k))react='¿Qué te hizo seguir?';
       line=(d.lemma==='echar una mano'&&/^(?:me echas|me das|echame|dame|puedes|podrias|me puedes|me podrias)/.test(k))?react:
        'Entiendo «'+d.lemma+'» como '+d.f+'. '+react
    }else if(mode==='again')line='En otras palabras, «'+d.lemma+'» se refiere a '+d[kind]+'.';
    else if(mode==='confirm')line='Entendido. Usaste «'+d.lemma+'» en sentido figurado, para hablar de '+d.f+'.';
    else line='«'+d.lemma+'» suele significar '+d.f+'.';
    if(mode==='react'&&kind==='f'&&!mem.neg)mem.open=true;
    return out('sentido08',line,'sense',info)
 }
 // La coma distingue «No, era literal» de «No era literal».
 var correctionLit=/^no\s*[,;:.]\s*(?:(?:eso )?(?:es|era|fue) )?(?:en (?:el )?sentido )?literal(?:mente)?\b/.test(fold(raw));
 var deniesLit=/\bno (?:era|es|fue) (?:en (?:el )?sentido )?literal\b/.test(k);
 var deniesFig=/\bno (?:era|es|fue) (?:en (?:el )?sentido )?(?:figurado|una metafora)\b/.test(fold(raw));
 var detectFig=!correctionLit&&!deniesFig&&(deniesLit||/en sentido figurado|metaforic|como expresion|es un decir|en broma|de forma figurada|es una metafora/.test(k));
 var detectLit=deniesFig||!detectFig&&/(?:^| )(?:literal|literalmente|sentido literal|al pie de la letra)(?: |$)/.test(k);
 var isHelp=hit&&model.senses[hit.id].lemma==='echar una mano'&&activeGoal&&/^(?:me echas|me das|echame|dame|puedes|podrias|me puedes|me podrias)/.test(k);
 if(hit&&!isHelp){
    var d=model.senses[hit.id],evidence=clues(d,k.replace(hit.surface,' '));
    var reading=detectLit?'l':detectFig?'f':evidence.l.length&&evidence.f.length?'?':evidence.l.length?'l':evidence.f.length?'f':d.default;
    var request=/^(?:que (?:significa|quiere decir|es|entiendes)|explicame|como se usa|a que se refiere|cual es el significado)/.test(k);
    if(request&&reading==='?'&&!evidence.l.length&&!evidence.f.length)reading='f';
    var mem={id:hit.id,kind:reading,neg:/(^| )(?:no|ni|nunca|jamas|tampoco)(?: quiero| voy a| debo| pienso)?$/.test(hit.before),sources:[origin],clues:evidence[reading]||[],confirmed:detectFig||detectLit};
    if(!mem.neg&&/^(?:no|nunca|jamas) (?:me |la |lo |se |te |le )?/.test(k)&&!request)mem.neg=true;
    return showSense(mem,request?'definition':'react')
 }
 if(old==='sense'&&stored){
    // Un término explícito inicia una consulta nueva. Un demostrativo mantiene la referencia.
    var newTerm=/^(?:y )?(?:que significa|que quiere decir|que entendiste por|como se dice|que significa la palabra) (.+)$/.exec(k);
    if(newTerm&&!/^(?:esto|eso|aqui|ahi|lo (?:que dije|anterior)|lo que te dije|(?:la|esta|esa) (?:frase|expresion|palabra))(?: |$)/.test(newTerm[1]))return pass();
    if(/^(?:por que (?:el|la|las|los|hay|es|esta|tengo|me)|como lo sabes de) /.test(k))return pass();
    if(detectLit||detectFig||/^(?:la primera|la segunda|lo primero|lo segundo|la figurada|la metafora|la real)$/.test(k)||stored.kind==='?'){
       var e=clues(model.senses[stored.id],k);
       var sense=detectLit||/^(?:la segunda|lo segundo|la real)$/.test(k)?'l':detectFig||/^(?:la primera|lo primero|la figurada|la metafora)$/.test(k)?'f':e.f.length&&!e.l.length?'f':e.l.length&&!e.f.length?'l':'?';
       if(sense!=='?'){
          stored.kind=sense;stored.clues=e[sense];stored.confirmed=true;stored.sources=[stored.sources[0],origin];
          return showSense(stored,'confirm')
       }
    }
    if(/^(?:por que|que pista|como lo sabes|como sabes|en que te basas|por que crees|como te diste|que te hizo)/.test(k))return showSense(stored,'why');
    if(/^(?:un ejemplo|dame (?:un |otro )?ejemplo|ponme un ejemplo|usala en una frase)/.test(k))return showSense(stored,'example');
    if(/^(?:y )?(?:que (?:quise decir|significa|entendiste|quiere decir)|en otras palabras|mas (?:simple|claro)|dilo de otra|reformula|resum|dimelo|como lo dirias|que interpre|o sea|como asi|a que me referia|explicamelo)/.test(k))return showSense(stored,'again')
 }

 if(old==='sense'&&stored&&stored.kind==='f'&&!stored.neg){
    var label=model.senses[stored.id].lemma;
    if(/^(?:y )?(?:ahora que|ahora|que hago|por donde empiezo|como sigo|que me recomiendas|alguna sugerencia|dame una idea|un consejo|que puedo hacer|como le hago)$/.test(k)){
       var ideas={'quedarse en blanco':'escribe una palabra que sí recuerdes y trata de enlazarla con una segunda. ¿Qué palabra se te ocurre?',
          'irse el avión':'vuelve a la última frase que sí entendiste. ¿Cuál era?',
          'hacerse bolas':'dime qué dos cosas se confunden y buscamos una diferencia concreta.',
          'traer la cabeza a mil':'elige una sola idea y di qué te gustaría averiguar primero.',
          'estar hecho polvo':'podrías dejar lo que pueda esperar para otro momento. ¿Qué es realmente urgente?',
          'tirar la toalla':'si te interesa retomarlo, ¿qué tendría que cambiar para que valiera la pena?',
          'romper el hielo':'prueba una pregunta sencilla sobre algo que compartan. ¿Qué los reúne?'};
       decide({plan:true});
       return out('apoyo08',(stored.detail?'Me dijiste «'+stored.detail+'». ':'')+
          cap(get(ideas,label)||'¿Qué parte quieres cambiar primero?'),'sense',{source:stored.sources,lemma:label})
    }
    if(stored.open&&!question&&/^(?:me da miedo|cuando |era |fue |porque |me preocupa |me paso |intentaba |queria |estaba |quise |es que |el examen|me dan ganas|eran |me quede |con tantas |con el |con la |la clase|no pude |no recordaba )/.test(k)&&raw.length<131){
       stored.detail=tidy(raw);stored.sources=[stored.sources[0],origin];stored.open=false;
       return out('seguir08',(/miedo|me preocupa/.test(k)?'Te preocupa cómo saldrá. ':'Entiendo mejor lo de «'+label+'». ')+
        (/volver a intentarlo/.test(k)?'¿Qué cambiarías esta vez?':'¿Quieres que pensemos qué hacer ahora o prefieres contarme un poco más?'),'sense',{source:stored.sources,lemma:label})
    }
 }
 // Cada meta conserva su obstáculo y la última propuesta. Las propuestas no son hechos.
 function topicWords(t){
    return norm(t).split(' ').filter(function(w){
       return w.length>1&&model.stop.indexOf(w)<0&&!has('lo mis mi tema proyecto meta quiero queria sobre volvamos retoma retomemos regresemos sigamos regresar volver hablar del otra vez con seguir los objetivos objetivo retomando recuerda entonces podemos regresar platicar',w)
    })
 }
 function showGoal(g,act){
    var idx=projectList.indexOf(g),goal=g.target,problem=g.block||'',hint=norm(problem),step;
    var info={goal:goal,obstacle:problem,mode:act,source:[g.q].concat(g.latest?[g.latest]:[])};
    st.index=idx;
    var area='general',options=[
      'elige una parte pequeña y construye una prueba que puedas revisar hoy',
      'haz dos bocetos y compara cuál te permite probar lo que más dudas',
      'escribe una pregunta concreta que necesites responder antes de seguir'];
    if(/tiempo|minuto|horario|tarde|agenda|ocupad|horas|trabajo|rato/.test(hint)){
      area='tiempo';options=['reserva diez minutos para una sola parte. ¿En qué momento de tu día caben?', 'aprovecha una pausa que ya tengas y deja preparado el material antes de empezar', 'elige una sesión corta a la semana y anota qué alcanzaste a probar']
    }else if(/presupuesto|dinero|gastos|pagar|car[oa]|plata|lana|recursos|pesos|comprar|cuesta mucho/.test(hint)){
      area='dinero';options=['separa lo que sí puedes probar con lo que ya tienes de lo que tendrías que comprar','haz una lista de lo imprescindible y busca qué podrías pedir prestado','ensaya una versión gratuita antes de decidir en qué gastar']
    }else if(/nerv|miedo|pena|verg|juzg|insegur|confianza/.test(hint)){
      area='confianza';options=['haz un primer ensayo en privado, sin tener que enseñárselo a nadie','prueba con alguien de confianza y pídele una sola observación concreta','reduce la parte que te preocupa a un intento de un minuto']
    }else if(/empez|comenz|arranc|pasos|orden|donde|confus|parte/.test(hint)){
      area='inicio';options=['divide la tarea en tres partes. ¿Cuál de ellas puedes probar por separado?', 'imagina el resultado más sencillo y trabaja hacia atrás hasta encontrar el primer paso', 'dibuja un esquema de las piezas y marca cuáles dependen de otras']
    }else if(/espacio|material|herramient|equipo|taller/.test(hint)){
      area='material';options=['dibuja a escala una parte que puedas probar en el espacio disponible','separa los materiales imprescindibles de los que pueden esperar','empieza con una maqueta usando algo que ya tengas']
    }
    var which=decide({missing:act==='block'&&!problem,implicit:!question,plan:act==='step'||act==='change'});
    if(which==='falta')return out('preguntar08','De «'+goal+'» conozco la meta. ¿Qué te está frenando?','goal',info);
    if(which==='propuesta'){
       if(act==='change')g.variant=(g.variant||0)+1;
       else if(typeof g.variant!=='number')g.variant=0;
       if(g.variant>=options.length)return out('ajustar08','Ya exploramos tres maneras de '+goal+'. ¿Qué parte de las anteriores se te complica?','goal',info);
       step=options[g.variant];g.advice=step;info.basis=area;
       return out('paso08','Para '+goal+', '+step+(/[?.]$/.test(step)?'':'.'),'proposal',info)
    }
    if(act==='listen')return out('escucha08','Te leo. Dejamos las sugerencias a un lado. ¿Qué te ha pasado con lo de '+goal+'?','listen',info);
    if(act==='goal')return out('meta08','Querías '+goal+'.','goal',info);
    if(act==='block')return out('freno08','Sobre «'+goal+'» me dijiste «'+problem+'».','goal',info);
    if(act==='reason')return out('base08',g.advice?(problem?'Tomé en cuenta que dijiste «'+problem+'». ':'Me basé en tu objetivo de '+goal+'. ')+'El paso que propuse es una sugerencia mía.':'Me basé en lo que escribiste. «'+(g.latest||g.q)+'»','goal',info);
    return out('retomar08','Querías '+goal+'. '+(problem?'Sobre la dificultad dijiste «'+problem+'».':'Todavía no me has dicho qué se te complica.')+(g.advice?' La última propuesta fue «'+g.advice+'».':''),'goal',info)
 }
 var target=/^(?:(?:yo|la verdad|ahora|tambien) )?(?:quiero|me gustaria|quisiera|mi meta es|mi proposito es|mi objetivo es|me interesa|tengo ganas de|ando tratando de|estoy intentando|mi plan es|sueno con|me propuse|tengo en mente|voy a intentar) +([a-zñ]+(?:ar|er|ir)(?:me|lo|la|se)?\b.+)$/.exec(fold(raw));
 if(target&&!question&&raw.length<=235&&!/^(?:saber|decirte|hablar de|platicar|recordar|preguntar|retomar|volver a lo|escuchar|contarte|pedirte|cambiar de tema|entender que|decir que)\b/.test(target[1])){
    var tail=raw.slice(-target[1].length),parts=tail.split(/[,;. ]+(?:pero|aunque|sin embargo|solo que|el problema es que|y no s[eé]|nada m[aá]s que|el detalle es que|el obst[aá]culo es que) +/i);
    var goal=tidy(parts[0]),snag=tidy(parts.slice(1).join(' '));
    if(/\by no se /.test(fold(tail))&&snag)snag='no sé '+snag;
    if(goal.length>110||!topicWords(goal).length)return pass();
    var same=-1;
    projectList.forEach(function(g,i){if(norm(g.target)===norm(goal))same=i});
    if(same>=0){
       project=projectList[same];
       if(snag){project.block=snag;project.latest=origin;delete project.advice;project.variant=0}
       st.index=same
    }else{
       project={target:goal,block:snag,q:origin,variant:0};projectList.push(project);
       if(projectList.length>8)projectList.shift();st.index=projectList.length-1
    }
    st.goals=projectList;st.active='newGoal';delete st.options;delete st.pick;
    if(/mi meta es|mi proposito es|me propuse|tengo en mente|voy a intentar/.test(k))return showGoal(project,'summary');
    return pass(true)
 }
 var resume=/^(?:(?:y |podemos |me gustaria |quiero |vamos a )*)(?:volvamos|volvemos|retoma|regresemos|regresa|regresemos|retomemos|retomar|recupera|sigamos|seguimos|vuelve|regresar|volver|retomando|a lo de)\b/.test(k);
 var pointer=/(?:^| )(?:primer[ao]?|segund[oa]|tercer[ao]?|ultim[oa]|anterior)(?: |$)/.exec(k);
 var goalTerms=/\b(?:objetivo|meta|plan|proyecto|proposito|proyectos|metas)\b/.test(k);
 if(projectList.length&&(resume||old==='pickGoal'||/^(?:que|cuales|cuantos|cuantas) (?:son )?(?:mis )?(?:metas|objetivos|proyectos)/.test(k)||(pointer&&goalTerms)||/^(?:cuales eran|dime|recuerdame|que tengo|que tenia).*(?:metas|proyectos|objetivos|en mente)/.test(k))){
    var possibles=old==='pickGoal'&&!resume?st.options.slice():projectList.map(function(g,i){return i});
    if(/(?:metas|proyectos|objetivos)(?: |$)/.test(k)&&!resume&&!pointer){
       st.options=projectList.map(function(g,i){return i});return out('lista08','Me hablaste de '+projectList.map(function(g){return '«'+g.target+'»'}).join(', ')+'. ¿Cuál retomamos?','pickGoal',{goals:projectList.map(function(g){return g.target}),source:projectList.map(function(g){return g.q})})
    }
    var keys=topicWords(k),best=0;
    if(pointer){
       var lead=pointer[0].trim().slice(0,3);
       var at=lead==='pri'?0:lead==='seg'?1:lead==='ter'?2:lead==='ant'?st.index-1:possibles.length-1;
       possibles=at>=0&&at<possibles.length?[possibles[at]]:[]
    }else{
       var scores=possibles.map(function(i){
         var t=topicWords(projectList[i].target);
         return unique(keys).filter(function(w){return t.indexOf(w)>=0}).length
       });
       best=Math.max.apply(null,scores);
       if(best>0)possibles=possibles.filter(function(i,j){return scores[j]===best});
       else if(keys.length&&!goalTerms){
          if(old==='pickGoal')return pass();
          if(/^(?:volvamos a lo de|regresemos a lo de|retomemos lo de)/.test(k)&&!b.lex){
             decide({missing:true});return out('sin_meta08','No encuentro esa meta entre las que me contaste. ¿Cuál tenías en mente?','',{source:[]})
          }
          return pass()
       }
    }
    if(!possibles.length){
       decide({missing:true});return out('sin_meta08','No encuentro esa meta en este hilo. ¿Me recuerdas cuál era?','',{source:[]})
    }
    if(possibles.length>1){
       st.options=possibles;decide({multiple:true});
       return out('elegir_meta08','¿Cuál retomamos? '+possibles.map(function(i){return '«'+projectList[i].target+'»'}).join(' o ')+'.','pickGoal',{goals:possibles.map(function(i){return projectList[i].target}),source:possibles.map(function(i){return projectList[i].q})})
    }
    return showGoal(projectList[possibles[0]],/dificultad|problema|frenaba|obstaculo/.test(k)?'block':'summary')
 }


 if(project&&!activeGoal&&/^(?:cual (?:era|es) mi (?:objetivo|meta|problema)|que me frenaba|cual es el obstaculo|que proyectos|volvamos a mi meta)/.test(k))activeGoal=true;
 if(activeGoal&&project){
    if(old==='listen'&&!/ahora si|aconsej|ayuda|que opinas|que me recomiendas|ya puedes|me das|quiero un consejo|sugiere|primer paso|dame un consejo|cambiemos|otra cosa|nuevo tema|gracias|hablemos|adios|hasta|listo/.test(k)&&!question){
       project.heard=origin.slice(0,160);
       return out('escucha08',/frustra|me cuesta|no me sale|no puedo|dificil|me duele/.test(k)?'Suena frustrante. Te sigo leyendo, sin darte consejos.':'Te sigo leyendo. ¿Qué pasó después?','listen',{source:[origin],goal:project.target})
    }
    if(old==='listen'&&/ya puedes|ahora si|aconsej|que opinas|quiero un consejo|dame un consejo|que me recomiendas/.test(k))return showGoal(project,'step');
    if(/^(?:ah si|en serio|eso crees)$/.test(k))return showGoal(project,'reason');
    if(/^(?:que |cual |y )?(?:me |nos )?(?:impide|detiene|frena|bloquea|frenaba)\b/.test(k))return showGoal(project,'block');
    if(/^(?:y )?como (?:le )?(?:hacemos|hago) (?:con|para)/.test(k))return showGoal(project,'step');
    if(/^(?:ok|va|vale|bueno|entiendo|aja|jaja+|si|ajam|claro|tiene sentido|exacto|me gusta|bien|correcto)$/.test(k)){
       return out('sigue08',old==='listen'?'Aquí sigo.':old==='proposal'?'¿Qué le cambiarías a ese primer intento?':'¿Seguimos con «'+project.target+'»?',old,{goal:project.target,source:[project.q]})
    }
    var correction=/^(?:(?:no|corrijo|perdon|me equivoque)[, ]+)?(?:en realidad |ahora |mas bien |lo que pasa es que |el problema (?:es|era) (?:que )?|el obstaculo (?:es|era) (?:que )?)/.exec(fold(raw));
    var barrier=/^(?:no (?:tengo|puedo|se |alcanza|me da)|me (?:falta|frena|preocupa|da |cuesta|asusta|agobia)|tengo (?:poco|miedo|pena)|(?:pero|aunque|solo que) )/;
    if(!question&&raw.length<166&&(barrier.test(k)||correction&&barrier.test(norm(raw.slice(correction[0].length))))&&!/no se si |(?:acuerdo|olvid|recuerdo|duda|que hora|siento|cambiemos de tema)/.test(k)){
       project.block=tidy(raw.slice(correction?correction[0].length:0).replace(/^(?:pero|aunque|solo que) +/i,''));project.latest=origin;project.variant=0;delete project.advice;
       if(old==='newGoal'&&!correction&&/^(?:pero |aunque )/.test(k))return pass(true);
       return showGoal(project,old==='listen'?'listen':'block')
    }
    if(/^(?:ya no quiero|abandone|deje de intentar) /.test(k)&&!question){
       var wanted=norm(project.target);
       if(has(k,wanted)||/^(?:ya no quiero (?:seguir|hacerlo)|abandone (?:esto|ese proyecto))$/.test(k)){
          projectList.splice(st.index,1);st.index=projectList.length-1;
          return out('dejar08','Dejo de tratar «'+project.target+'» como una meta activa.','',{source:[origin]})
       }
    }
    if(/^(?:ya no (?:me falta|me frena|es un problema|tengo ese problema)|dejo de ser (?:un problema|un obstaculo)|supere (?:esa dificultad|ese miedo)|resolvi (?:el problema|eso)|se resolvio (?:el problema|eso))/.test(k)&&!question){
       project.block='';project.latest=origin;project.variant=0;delete project.advice;
       return out('cambio08','Dejo atrás la dificultad anterior con «'+project.target+'». ¿Qué sigue pendiente?','goal',{source:[origin],goal:project.target})
    }
    var oldForm=old==='newGoal'&&/^(?:otra opcion|otra idea|resumen|otro enfoque|que mas|como empiezo|que te dije|que queria hacer|cual es mi objetivo|dime otra)$/.test(k);
    var hasProjectWord=k.split(' ').some(function(w){return model.action_words.indexOf(w)>=0});
    if(!oldForm&&(hasProjectWord||/(^| )(?:pasos?|mano|obstaculo|traba|freno|bloque|problem[a]|quiero que me|resumen|resumelo|en que|como|consejos?|porque|por que|sugerencia|alternativa|opcion|otro|otra|diferente|distinto|partes|ayuda|propones|propusiste|recomiendas|impedimento|meta|dificultad|objetivo|hacer|ahora|primero|avanzar|hablar|proyecto|queria|falta|frena\w*|detiene|impide|decir eso|recordar|probar|intento|empiezo|arrancar|donde|plan|sigo|que mas|solo|sin|me vendria|nada mas|dame|sugerir|necesito|opinas|escucha\w*|basas|sale|cuesta|lograr|conseguir|anterior|sig[ou]\w*|recordame|recuerdame|ayudame|que dijimos|que hablamos)(?: |$)/.test(k)||isHelp)&&!/(?:^| )(?:significa|quien|como te|como se dice|compr[eoa]|no recuerdo|donde fue|no me acuerdo|cuando|que es |mas alt[oa]|entre |cambiemos de tema|hablemos de |tengo una idea|ayer|hoy fui|como estas|me llamo|pienso que)(?: |$)/.test(k)){
       var pc=classify(model.project,k);selection=pc;var act=pc.label;
       if(isHelp||/\b(?:orient\w+|guiar\w*|recomendacion|consejo|ayud\w+|empujon)\b|por partes|primer paso|que paso sigue|por donde (?:arranco|empiezo)|dame un consejo|que me recomiendas|que hago ahora/.test(k))act='step';
       if(/(?:^| )(?:frenaba|detenia|detuvo|complicaba|dificil|impedia|problema|dificultad|obstaculo|freno|traba|frena|impide|bloqueaba|faltaba)(?: |$)/.test(k))act='block';
       if(/otra opcion|otra (?:via|propuesta|posibilidad)|otro camino|otra forma|otra idea|otra alternativa/.test(k))act='change';
       if(/(?:que me escuches|solo escucha|solo quiero hablar|sin consejos|no (?:quiero|busco) (?:un )?consejo)/.test(k))act='listen';
       if(/^(?:resumen|en que quedamos|donde nos quedamos|en que ibamos|que teniamos|que teniamos pendiente|que hablamos)$/.test(k))act='summary';
       if(/^(?:por que|en que te basas|de donde (?:sale|salio|sacaste)|como lo sabes)/.test(k))act='reason';

       if(act!=='other'&&(act!==pc.label||pc.gap>=10&&pc.matched>=2))return showGoal(project,act);
       selection=null
    }
    if(old==='listen'&&!question&&!/^(?:cambiemos|otra cosa|nuevo tema|gracias|hablemos|adios|hasta|listo)/.test(k))return out('escucha08','Te sigo leyendo. ¿Qué pasó después?','listen',{source:[origin],goal:project.target})
 }

 // Los verbos alternativos se resuelven antes del análisis de eventos de la 06.
 // La cita siempre conserva las palabras originales del hablante.
 var events=b.events||[],words=k.split(' '),verb=null,verbPos=-1,token,vi;
 for(vi=0;vi<words.length;vi++){
    token=get(lookup,words[vi]);
    if(token&&!(vi>0&&has('el la un una del mi',words[vi-1])&&!token.alias&&!question&&!/quien|desconozco|recuerdo|olvid|acuerdo|duda|cuando|donde/.test(k))&&
       !(words[vi]==='fue'&&(/donde fue (?:aquello|eso|esto)|(?:se me fue |que fue lo que |quien fue |cuando fue |que dia fue |dia que fue |cual fue |fue el |fue la |en que fecha fue)/.test(k)))&&
       !(words[vi]==='hizo'&&(/\b(?:hizo (?:la compra|eso|esto|aquello)|quien lo hizo)\b/.test(k)))){
       if(verb&&token.id!==verb.id){verb=null;break}
       verb=token;verbPos=vi
    }
 }
 if(!verb&&has(k,'la compra')&&/quien|dia|fecha|lugar|sitio|momento|motivo/.test(k))verb={id:lookup.compre.id,person:-1};
 var alias=verb&&verb.alias;
 var indirect=/\b(?:se me (?:olvido|olvida|borro|perdio|fue|escapa)|no (?:recuerdo|retengo|ubico|me (?:acuerdo|viene|queda claro|acordaba))|me (?:falta recordar|gustaria saber|queda la duda|pregunto|quede con la duda)|tengo (?:la )?duda|necesito (?:recordar|saber)|olvide|a ver si (?:recuerdas|te acuerdas)|no logro recordar|quiero recordar|me podrias recordar|recu[eé]rdame|podr[ií]as decirme|seria (?:bueno|util) saber|me suena todo menos|tengo curiosidad|no tengo claro|trato de recordar|ni idea de|sigo sin recordar|no (?:tengo|me queda) (?:el|la) dato|no caigo en|quisiera saber|me falta (?:el|la) (?:sitio|nombre|fecha|lugar|persona|dia)|me puedes refrescar)\b/.test(k);
 if(!indirect)indirect=model.leads.some(function(q){return q.split(' ').length>=2&&has(k,q)})||/\b(?:no lo recuerdo|no me viene|tratando de recordar|no me quedo claro|no ubico|me quedo la duda|me puedes recordar|se me ha olvidado)\b/.test(k);
 var interrogative=question||indirect||/^(?:que|quien|cuando|donde|adonde|de que|con quien|por que|en que|en donde|como|para que|cual|a donde|a quien|alguien|dime|recuerdas|puedes|como)\b/.test(k);
 if(alias&&!interrogative&&raw.length<240&&verbPos<=6&&!/^(?:analiza|corrige|si|imagina|creo|quisiera|nunca dije|supongamos|tal vez|cuando|segun|cada vez|siempre)\b/.test(k)){
    var idx=-1;
    var translated=raw.replace(/[a-záéíóúüñ0-9]+/ig,function(t){idx++;return idx===verbPos?verb.verb:t});
    var event=base.parse(translated);
    if(event&&event.id===verb.id){
       var updated=base.answer({q:translated,state:b});
       if(updated.result.action==='relato06'){
          b=updated.state;var saved=b.events[b.events.length-1];
          saved.original=origin;saved.term08=words[verbPos];
          decide({no:!!saved.negative});
          return out('relato08',updated.result.text,'event',{verb:verb.verb,term:words[verbPos],source:[origin],negative:saved.negative},b)
       }
    }
 }
 // La unidad recuperada es un solo relato, nunca la unión de dos recuerdos incompatibles.
 var prompts={who:'¿Quién hizo eso?',what:'¿Qué fue?',where:'¿Dónde ocurrió?',when:'¿Cuándo fue?',with:'¿Con quién?',why:'¿Cuál fue el motivo?'};
 var labels={who:'la persona',what:'el objeto',where:'el lugar',when:'el momento',with:'la compañía',why:'el motivo'};
 function give(f,role,implied){
    var val=role==='who'&&f.me?'tú':f[role];
    var opt={role:role,source:[f.original].concat(f.updates||[]),verb:verbs[f.id][0],sequence:f.seq,indirect:implied};
    var how=decide({no:!!f.negative,missing:!val,implicit:implied});
    b.current=f.seq;b.slot=role;b.focus='event';b.active=true;delete b.fill;delete b.picking;
    if(how==='negado')return out('negado08','Me dijiste «'+f.original+'». La acción está negada, así que no puedo confirmar '+labels[role]+'.','event',opt,b);
    if(how==='falta'){
       b.fill=role;return out('falta08','Me falta '+labels[role]+' en ese relato. '+prompts[role],'event',opt,b)
    }
    opt.value=val;
    var line=f.me&&(/(^| )(?:yo|me|mi|mis|nos|conmigo)( |$)/.test(norm(val))||role==='why')?'Dijiste «'+val+'».':cap(val)+'.';
    return out('dato08',line,'event',opt,b)
 }
 if(old==='event'&&/^(?:como (?:lo sabes|sabes eso)|de donde sacaste eso|que te dije exactamente|en que te basas|que pista usaste)$/.test(k)){
    var ev=events.filter(function(o){return o.seq===b.current})[0];
    if(ev){
       var lines=[ev.original].concat(ev.updates||[]);
       return out('base08','Me basé en lo que contaste. «'+lines.join('» y «')+'»','event',{source:lines},b)
    }
 }
 function readRole(text){
    var focus=text.replace(/^(?:se me (?:olvido|fue|borro)|tengo (?:la )?duda de|no me acuerdo de|no recuerdo|me gustaria saber|no (?:recuerdo|me acuerdo) (?:ni|del)|quisiera saber|quiero saber|dime|recuerdame|podrias recordarme) /,'');
    var pred=classify(model.role,focus.replace(/^(?:del|de la) /,'el '));selection=pred;
    if(/^(?:(?:el|del|la|de la) )?(?:dia|fecha|hora|momento)$/.test(focus))return 'when';
    if(/^(?:que (?:cosa |objeto |producto |articulo )?(?:fue lo que )?(?:me |le |se |lo |la )?)([a-zñ]+)\b/.test(focus)&&verb&&verbPos>=1&&!/^que (?:dia|hora|fecha|motivo|lugar|sitio|persona|momento|razon)\b/.test(focus))return 'what';
    if(/\b(?:iba conmigo|estaba conmigo|venia conmigo|me acompañaba|mi acompañante|quien (?:me |la |lo )?(?:acompaño|acompañaba|venia conmigo|iba conmigo)|con quien|junto a quien|mi acompañante|quien (?:fue|estuvo) conmigo)\b/.test(focus))return 'with';
    if(/^(?:en que (?:sitio|lugar|ciudad|parte)|donde|adonde|en donde|a donde)\b/.test(focus))return 'where';
    if(/^(?:cuando|que dia|a que hora|en que (?:fecha|momento))\b/.test(focus))return 'when';
    if(/^(?:por que|para que|cual (?:era|fue) (?:el motivo|la razon))\b/.test(focus))return 'why';
    if(/^quien\b/.test(focus))return 'who';
    if(/\b(?:lo que|que cosa|que fue lo que)\b/.test(focus)&&verb)return 'what';
    if(/\b(?:motivo|razon|causa|por que|para que)\b/.test(text))return 'why';
    if(/(?:^| )(?:el|del|la) (?:lugar|ubicacion|sitio)(?: |$)/.test(text))return 'where';
    return pred.gap>=10&&pred.matched>=2?pred.label:'other'
 }
 var picking=old==='pickEvent'&&st.pick;
 var relevant=events.length&&(alias||indirect||picking||verb&&events.some(function(f){return f.term08&&f.id===verb.id}));
 if(relevant&&(picking||interrogative)&&!/(?:^| )(?:que significa|sabes hacer|que hora es|que dia es hoy|como se dice|tus|dime tu|quien soy|mi nombre|significado|sinonimo|deletrea|me llamo|multiplica|hipotesis|en ingles|ortografia|que proyecto|que metas|de mi infancia|me gusta|no quiero|no hace falta|por que el cielo|memoria ram|como te llamas|cuanto cuesta|que precio|quien eres|tipo de palabra)(?: |$)/.test(k)){
    var role=picking?st.pick.role:readRole(k),rows=events.slice(),specific=false;
    if(get(prompts,role)){
       if(picking){
          var ids=st.pick.ids;
          rows=rows.filter(function(f){return ids.indexOf(f.seq)>=0});
          if(/^(?:(?:el|la) )?(?:primer[ao]?|segund[ao]|ultim[ao]|1|2)$/.test(k)){
             var n=/segund|2/.test(k)?1:/ultim/.test(k)?rows.length-1:0;
             rows=rows.slice(n,n+1);specific=true
          }
       }
       if(verb){
          rows=rows.filter(function(r){
             return r.id===verb.id&&(verb.person===-1||(verb.person===0?r.me:!r.me))
          });specific=true
       }
       var times=words.filter(function(t){return has('hoy ayer anteayer antier anoche lunes martes miercoles jueves viernes sabado domingo',t)});
       if(times.length){specific=true;rows=rows.filter(function(f){return times.every(function(t){return has(norm(f.when),t)})})}
       // Cada entidad y atributo solicitado debe estar respaldado por ese relato.
       // Un complemento desconocido no se descarta para poder escoger cualquier fila.
       var neutral='acompañaba acompañada acompañado acompañante acompaño acordar acordarme acuerdas acuerdo adonde ah ahi ahora ahorita al alguien alguno andaba ando anterior antes apuntado aquel aquella articulo aun autor autora ayudame bien borro causa cierto ciudad claro como compañia compra comprador compradora compro con conmigo conoces contaste contigo cosa cual cuando curiosidad dato de debe del detalle dia dices diga dijo dime donde duda el en entonces era es esa escapa escapo ese eso esta estaba estaban este estoy estuve estuvo exacta exactamente exacto falta favor fecha fue fui gustaria ha habia hace hacer hacia he hice hizo hora hoy iba idea importa interesa junto justo la lado laguna las le les lo logro los luego lugar me memoria menos mente mi mismo momento motivo nada necesito ni ningun no nombre nos nunca objeto ocurrio olvida olvidado olvidar olvide olvido otra otro para parece parte pasaba pasado paso perdio perdon perdona pero persona pierdo podrian podrias por porfa porque preciso pregunta preguntaba pregunto presente primer primera primero producto proposito pudo puedes que queda quedaba quede quedo quien quienes quiero quisiera razon realizo recordar recordaras recordarias recordarme recordas recuerda recuerdame recuerdas recuerdo refrescar respecto responsable retener retengo saber sabrias se segunda segundo seguro semana sera seria señal si siendo sigo sin siquiera sitio sobre solicitud solo su suena supe tampoco temprano tengo termino tiene todo traigo tratando trato tu ubicacion ultima ultimo un una unas unos util venia verdad vez viene vino visita volver vos y ya yo';
       var nope=/\b(?:a quien|para quien|a que persona|destinatario|que color|cuantos|cuantas|cuanto|precio|que talla|de quien era|quien recibio)\b/.test(k);
       if(nope){
          decide({missing:true,implicit:indirect});
          return out('sin_relato08','Ese detalle no está claro en el relato. ¿Me das un poco más de contexto?','',{role:role,source:[]})
       }
       var leadIndex=-1;
       model.leads.forEach(function(lead){
          if(lead.split(' ').length>=2&&has(k,lead))leadIndex=Math.max(leadIndex,(' '+k+' ').lastIndexOf(' '+lead+' '))
       });
       if(leadIndex>0&&/[,;:]/.test(raw)&&!words.slice(0,k.slice(0,leadIndex).trim().split(' ').length).some(function(t){return events.some(function(f){return has(norm([f.who,f.what,f.with].join(' ')),t)&&t.length>3})})){
          // Las introducciones («tengo una duda, ...») no aportan entidades.
          var prefix=k.slice(0,leadIndex).trim();
          if(/^(?:tengo (?:una|la) (?:duda|laguna|pregunta)|mira|bueno|disculpa|perdon|no estoy seguro|me acuerdo de (?:la compra|eso)|que raro|oye|por cierto|ay|caray)/.test(prefix))neutral+=' '+prefix
       }
       var extra=unique(words.filter(function(t,j){
          return t.length>1&&j!==verbPos&&model.frame_words.indexOf(t)<0&&!has(neutral,t)&&times.indexOf(t)<0
       }));
       if(extra.length){
          specific=true;
          rows=rows.filter(function(r){
             var known=norm([r.who,r.what,r.where,r.with,r.when,r.why].join(' '));
             return extra.every(function(t){return has(known,t)})
          })
       }
       var hook=unique(words.filter(function(t){
          return t.length>1&&!has('el la las los mi mis le les lo en un una unos unas de del al como se me no yo su tus por mi ese este esa que si cuando aunque persona fue eso te quien otra ese otra dia nombre primera segundo fecha acompañante conmigo hora lugar objeto don de que alguien alguien para con esta',t)&&events.some(function(e){return has(norm([e.who,e.what,e.where,e.with].join(' ')),t)})
       }));
       if(hook.length){
          specific=true;rows=rows.filter(function(f){var line=norm([f.who,f.what,f.where,f.with].join(' '));return hook.every(function(t){return has(line,t)})})
       }
       if(!specific&&!picking&&b.focus==='event'&&b.current)rows=rows.filter(function(r){return r.seq===b.current});
       if(!rows.length){
          decide({missing:true,implicit:indirect});
          return out('sin_relato08','No encuentro un relato que encaje con esos datos. ¿Qué pasó y cuándo?','',{role:role,source:[]})
       }
       if(rows.length>1){
          decide({multiple:true,implicit:indirect});st.pick={role:role,ids:rows.map(function(r){return r.seq})};
          var candidates=rows.slice(0,3).map(function(f){return f.original});
          return out('elegir_relato08','Hay '+rows.length+' relatos posibles. ¿A cuál te refieres? '+candidates.map(function(v){return '«'+v+'»'}).join(' o ')+(rows.length>3?'…':''),'pickEvent',{role:role,source:candidates})
       }
       return give(rows[0],role,!!indirect)
    }
 }
 return pass()
}
return {handle:handle,route:route,classify:function(mode,text){return classify(model[mode],text)}}
}

function makeReverse08(course06,course07,course08){
'use strict';
var old=makeReverse07(course06,course07),sense=makeSentido08(course08,course06.verbs,makeReverse06(course06));
return {answer:function(input){
 var s=input.state||{},n=(s.n||0)+1,b={};
 var fields=['focus','current','events','slot','picking','fill','n','nick'];
 fields.forEach(function(k){if(s[k]!==undefined)b[k]=s[k]});
 var msg=sense.handle({q:input.q,state:s.semantics08||{},base:b,comparing:!!(s.rel07&&s.rel07.active),blocked:s.listening||s.proposed});
 s.semantics08=msg.state;
 if(msg.result){
    if(s.rel07)s.rel07.active=false;
    if(msg.base)fields.forEach(function(k){if(msg.base[k]!==undefined)s[k]=msg.base[k];else delete s[k]});
    else{s.focus='meaning';delete s.picking;delete s.fill}
    if(msg.result.action==='dejar08')delete s.goal;
    if(msg.state.goals&&msg.result.meaning08.goal){
       var g=msg.state.goals[msg.state.index];s.goal={topic:g.target,problem:g.block,option:g.variant}
    }
    s.n=n;s.last=msg.result.action;
    return {result:msg.result,state:s,route:'primary'}
 }
 var v=old.answer({q:msg.question07||input.q,state:s});
 if(v.result.action==='identidad06')v.result.text=v.result.text.replace('Conversación 07','Conversación 08');
 return v
},sense:sense}
}

/* REVERSE 09. Identificación, transferencia y estado común al programa y al chat. ES5. */
function makeTemas09(model){
'use strict';
function get(obj,k){return Object.prototype.hasOwnProperty.call(obj,k)?obj[k]:undefined}
function tidy(t){return String(t||'').replace(/\s+/g,' ').replace(/^[¿?¡!.,:;«»"“”' ]+|[¿?¡!.,:;«»"“”' ]+$/g,'')}
function fold(t){return String(t||'').toLowerCase().replace(/[áéíóúü]/g,function(c){return 'aeiouu'['áéíóúü'.indexOf(c)]})}
function norm(t){return (fold(t).match(/[a-zñ0-9]+/g)||[]).join(' ')}
function cap(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function has(text,term){return (' '+text+' ').indexOf(' '+term+' ')>=0}
function unique(a){return a.filter(function(v,i){return a.indexOf(v)===i})}
function classify(m,text){
 var w=['^'].concat(norm(text).split(' '),['$']),f=['@'],i,j;
 for(i=1;i<w.length;i++){
    var t=w[i];f.push('u'+t,'b'+w[i-1]+'_'+t);
    if(t.length>4)f.push('p'+t.slice(0,4));
    if(t.length>5)f.push('e'+t.slice(-4))
 }
 var scores=m.labels.map(function(){return 0}),known=0;
 f.sort();
 for(i=0;i<f.length;i++){
    if(f[i]===f[i-1])continue;
    var weight=get(m.weights,f[i]);if(!weight)continue;
    if(f[i]!=='@'&&f[i]!=='u$')known++;
    for(j=0;j<scores.length;j++)scores[j]+=weight[j]
 }
 var rank=scores.slice().sort(function(a,b){return b-a});
 return {label:known?m.labels[scores.indexOf(rank[0])]:'other',gap:rank[0]-rank[1],matched:known}
}
function route(v){
 var found=model.leaves.filter(function(l){return l[1].every(function(x){return v[x[0]]===x[1]})});
 if(found.length!==1)throw Error('Política semántica inválida');
 return found[0][0]
}

var books=model.cards, terms=[], names=Object.keys(books);
names.forEach(function(k){books[k].aliases.forEach(function(a){terms.push({a:a,k:k})})});
terms.sort(function(a,b){return b.a.length-a.a.length});
function label(k){return books[k].name}
function shortName(keys){return keys.map(label).join(' + ')}
function rank(t){
 var counts={},scores={},features=unique(t.split(' ').filter(function(x){return x.length>=3&&model.stop.indexOf(x)<0}).map(function(x){return x.slice(0,6)}));
 features.forEach(function(w){var lst=get(model.index,w)||[];lst.forEach(function(r){
   counts[r[0]]=(counts[r[0]]||0)+1;scores[r[0]]=(scores[r[0]]||0)+r[1]
 })});
 var sorted=Object.keys(scores).sort(function(a,b){return scores[b]-scores[a]||names.indexOf(a)-names.indexOf(b)});
 return sorted.map(function(k){return {k:k,score:scores[k],count:counts[k]}})
}
function identify(t){
 var padded=' '+t+' ',spans=[],found=[],rest=padded;
 terms.forEach(function(r){
   var p=rest.indexOf(' '+r.a+' ');
   if(p<0)return;
   spans.push({k:r.k,p:p,a:r.a});
   rest=rest.slice(0,p+1)+new Array(r.a.length+1).join(' ')+rest.slice(p+1+r.a.length)
 });
 spans.sort(function(a,b){return a.p-b.p});
 spans.forEach(function(s){
   var before=padded.slice(0,s.p+1);
   if(/(?:^| )(?:no|ni) (?:el |la |mi )?$/.test(before)&&spans.length>1)return;
   if(/(?:^| )(?:no era|no es|no uses|no toques|nada de|sin tocar|sin usar|sin modificar|sin alterar|sin cambiar|sin borrar|excepto|menos) (?:la |el |mi |tu )?$/.test(before))return;
   if(found.indexOf(s.k)<0)found.push(s.k)
 });
 var candidates=spans.length?[]:rank(t),best=candidates[0],next=candidates[1];
 if(best&&best.count>=2&&best.score>=670&&(!next||best.score-next.score>=180))found.push(best.k);
 return {keys:found,rest:norm(rest),mentions:spans.map(function(s){return s.a}),profile:best||null}
}
function measure(q){
 var v=fold(q).replace(/(\d),(\d)/g,'$1.$2'),m=v.match(/(?:antes|de|base|tardaba)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(ms|segundos?|segs?|s|fps|mib\/s)?\s*[,;]?\s*(?:y\s+)?(?:ahora|despues|a|candidata|tarda)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(ms|segundos?|segs?|s|fps|mib\/s)\b/);
 if(!m)return null;
 function unit(z){return z.indexOf('s')===0?'s':z}
 var a=Number(m[1]),b=Number(m[3]),u=unit(m[2]||m[4]),w=unit(m[4]);
 if((u==='ms'&&w==='s')||(u==='s'&&w==='ms')){if(u==='s')a*=1000;else b*=1000;u=w='ms'}
 if(u!==w||!isFinite(a+b)||a<=0||b<0)return {line:'Necesito una base positiva y valores de la misma magnitud para compararlos.'};
 var pct=100*(b-a)/a;
 if(!isFinite(pct))return null;
 return {base:a,actual:b,unit:w,delta:pct,line:'De '+a+' a '+b+' '+w+', '+(/^(ms|s)$/.test(w)?'el tiempo':'el rendimiento')+(pct===0?' se mantuvo.':(pct<0?' bajó ':' subió ')+String(+Math.abs(pct).toFixed(2)).replace('.',',')+' %.')+' Es la variación de estos dos valores. Para atribuirla al cambio, repetiría la misma carga con salida equivalente.'}
}
function handle(input){
 var q=tidy(input.q),t=norm(q),s=input.state||{},last=s.active||[],recent=s.recent||[],previous=s.previous||[],pending=s.pending||[];
 var reset=/^(?:olvida (?:esto|ese tema|todo)|cambiemos de tema|otro tema|nuevo tema|dejemos esto|dejalo|borra el contexto)$/.test(t);
 function pass(){return {state:s,result:null}}
 if(reset||!t||q.length>600||input.blocked){if(reset)s={};return pass()}
 if(/^(?:para mi |(?:dame (?:un |una )?)?(?:un |una )?(?:ejemplo|frase) real (?:de |con )|recuerda (?:que |para |esto |mi nombre )|olvida |ayer |hoy |anoche |el sabado |el lunes |la semana pasada |cuando era |estoy triste|solo escuchame|quiero que me escuches|acabo de |me gustaria aprender |quiero aprender a |que significa la palabra |define la palabra |busca en el diccionario |y si la (?:conciencia|memoria) |volvamos a lo de la semilla$)/.test(t)){
   s.active=[];s.pending=[];delete s.compare;return pass()
 }
 var alias=s.aliases||[],save=t.match(/^(?:cuando (?:yo )?diga|si (?:yo )?digo|cuando (?:yo )?digo) (.{2,45}?) (?:me refiero a|quiero decir|significa|entiende) (.+)$/),nick='',known='';
 if(save){
   var target=identify(save[2]);
   if(!target.keys.length){s.active=[];return pass()}
   if(target.keys.length&&target.keys.length<=2&&!identify(save[1]).keys.length&&save[1].split(' ').length<=6){
     nick=save[1];t=save[2];s.aliases=[{name:nick,ids:target.keys}].concat(alias.filter(function(e){return e.name!==nick})).slice(0,24)
   }else{
     return {state:s,result:{action:'aclarar09',text:'Necesito un apodo nuevo y uno o dos temas que ya reconozca. Por ejemplo, «Cuando diga órbita azul me refiero a la resortera y Laplace».',status:'clarify',meaning09:{topics:[],names:[],mode:'alias',decision:'aclarar',options:[]},request09:{ambiguo:true,datos:false,falta:false,critica:false,prueba:false,vinculo:false,continuacion:false}}}
   }
 }else{
   alias.some(function(e){
     if(!has(t,e.name))return false;
     known=e.name;
     t=norm((' '+t+' ').replace(' '+known+' ',' '+e.ids.map(function(k){return books[k].aliases[0]}).join(' ')+' '));
     return true
   })
 }
 var lookup=identify(t),ids=lookup.keys.slice(),explicit=ids.length,ask='',choices=[],resolved=false,correction=/^(?:no |no era |corrijo |correccion |quise decir |queria decir |me referia |me refiero |en realidad )/.test(t);
 // Un sustantivo aislado también puede ser el objeto de un relato corriente.
 // Las metas personales y las peticiones de datos tienen lectores especializados anteriores.
 var weak=lookup.mentions.length===1&&/^(?:guitarra|las semillas|el bus|pua|el disco|el todo|la vm)$/.test(lookup.mentions[0]);
 var event=/\b(?:compre|compro|compraron|vendi|vendio|recibi|regalo|regale|guardo|guarde|perdi|perdio|encontre|adquiri|adquirio|lleve|llevo|almacene|almaceno|deje|dejo|vi|preste|presto|sembramos|sembre|plante|germinaron)\b/.test(t);
 var life=/^(?:quiero |mi meta es |quisiera |me gustaria |tengo pensado ).*\b(?:pero|aunque|me falta|no puedo|no tengo)\b/.test(t)||/^(?:no |en realidad |no en realidad |ahora |lo que pasa es que )*(?:me falta|me faltan|no tengo|el problema es|el obstaculo es) /.test(t);
 if(!nick&&!known&&weak&&(event||life||/^(?:donde|quien|cuando|con quien|a quien|en que lugar|en donde|que dia) /.test(t))){
   s.active=[];s.pending=[];return pass()
 }
 var intent=classify(model.intent,lookup.rest),mode=intent.label,rawMode=mode,prevKey=last.join('/'),data=measure(q);
 var store=s.notes||{},extras=[],ret=/^(?:(?:oye |pz |bueno |ahora )*)(?:retoma|regresa|volvamos|vuelve|sigamos|retomemos|continua con|recupera|regresemos)/.test(t);
 var join=/\b(?:juntalos|unelos|conectalos|cruzalos|relacionalos|mezclalos|combinalos|ambos|los dos|con lo anterior|el mismo principio|eso a|eso en|usal[oa] (?:en|con|para)|aplical[oa]|sumale|lleval[oa]|integral[oa]|adaptal[oa]|trasladal[oa]|y ahora con|y si lo aplicamos|lo mismo (?:con|para|en)|pasal[oa] a)\b/.test(t);
 var proof=/\b(?:mide|medimos|medirias|midelo|midela|comprobar|compruebo|comprobamos|comprobarias|comprueba|prueba|pruebas|probar|pruebala|pruebalo|probamos|probarias|probarlo|verifica|verificar|validar|validamos|funciono|aporta|mejoro|demuestro|demostrar|evidencia|exito)\b/.test(lookup.rest);
 var plan=/\b(?:hazlo|hazla|haz|hazme|continua|arregla|diseña|construye|implementa|implementalo|avanza|plan|prepara|dale|entrena|acelera|optimiza|aplica|usa|ejecuta|programa|trabaja|arranca|enseñale|retoma|empieza|analiza|como lo harias|manos a la obra|que hacemos|siguiente paso)\b/.test(lookup.rest);
 var plain=t.replace(/^(?:(?:a ver|haber|oye|hermano|por favor|pz|pues|ahora|va|dime|reverse|entonces|necesito|quiero|podrias|puedes|me ayudas a|que me ayudes a|vamos a|ayudame a|dale) )+/,'').replace(/ (?:hermano|bro|crack|por favor|porfavor|porfa|xd|puedes|si puedes|sabes a cual me refiero)(?: (?:hermano|por favor|xd))?$/,'');
 var memory=/^(?:acelerar?|arreglar?|optimizar?|mejorar?|trabajar? en|usar?|retomar?|explicame) (?:lo de )?(?:mi |la )?memoria$/.test(plain);
 var bare=/^(?:reverse|el motor|mi motor|mi proyecto|el proyecto|la maquina|mi pc|el juego|el disco|el sistema)$/;
 var generic=plain.replace(/^(?:que es |hazlo en |retomar? |mejorar? |habla de |arreglar? |acelerar? |entrenar? |abrir |abre |usar? |explicame |trabajar? en |optimizar? |que hace |sigue con )/,'');
 var dirs=/^(?:que (?:tipo de )?temas (?:nuestros|mios|conoces|aprendiste|recuerdas)|nuestros temas|mis temas|que sabes de mis proyectos|mapa de temas|en que hemos trabajado|de que hemos hablado)$/.test(t);
 var ordinal=/^(?:el |la )?(?:primera|primero|segunda|segundo|tercera|tercero|[123])$/.test(t);
 if(pending.length&&!explicit){
   if(pending.length===1&&/^(?:si|esas|esos|exacto|asi es|correcto|eso|si esas|si esos)$/.test(t))ids=[pending[0]];
   if(ordinal){var j=/[12]$/.test(t)?+t.slice(-1)-1:/primer/.test(t)?0:/segund/.test(t)?1:2;if(j<pending.length)ids=[pending[j]]}
   else if(/\b(?:charla|conversacion|recuerdos|ia|asistente)\b/.test(t)&&pending.indexOf('ia')>=0)ids=['ia'];
   else if(/\b(?:ram|paginas)\b/.test(t)&&pending.indexOf('qram')>=0)ids=['qram'];
   else if(/\b(?:disco|sectores)\b/.test(t)&&pending.indexOf('qssd')>=0)ids=['qssd'];
   else if(/\b(?:windows|maquina)\b/.test(t)&&pending.indexOf('prime')>=0)ids=['prime'];
   resolved=!!ids.length
 }
 if(!ids.length&&lookup.mentions.length&&/^(?:no toques|no uses|no cambies|sin tocar|sin usar|no modifiques|no alteres) /.test(t)){
   if(last.length)ids=last.slice();else ask='Entendido, dejo eso fuera. ¿A qué proyecto se aplica este límite?'
 }
 if(!ids.length&&/\b(?:las|los) (?:dieciseis|16)\b/.test(t)&&/\b(?:trabaj|simultan|activ|paralel|espera|nucle|cpu|hilos|juntas|juntos)/.test(t)){
   if(last.some(function(k){return ['mundo','smp','cpu','prime'].indexOf(k)>=0}))ids=['smp'];
   else {ask='¿Te refieres a las 16 vCPU que pueden avanzar o quedar en espera, o a otro grupo de dieciséis?';choices=['smp']}
 }
 if(!ids.length&&memory){
   var relevant=last.filter(function(k){return ['qram','ia','qssd','semilla'].indexOf(k)>=0});
   if(relevant.length===1)ids=relevant;
   else choices=['ia','qram','qssd']
 }
 if(!ids.length&&(bare.test(generic)||t==="reverse")){
   choices=(generic==='reverse'||t==='reverse')?['ia','prime','desktop']:/juego/.test(generic)?['prisma','velocity','rift']:/motor/.test(generic)?['mundo','regraf','xi']:/disco/.test(generic)?['qssd','medio']:['desktop','prime','cosmic']
 }
 if(!ids.length&&/^(?:acelera eso|aceleralo|arregla eso|implementalo en mi maquina|arreglalo|implementalo|quiero que lo hagas|hazlo|midelo|pruebalo)$/.test(t)&&!last.length)ask='Me falta el objeto del encargo. ¿Qué quieres cambiar o comprobar y en qué proyecto?';
 if(choices.length&&!ask)ask='¿Te refieres a '+choices.map(label).join(', ').replace(/, ([^,]+)$/,' o $1')+'?';
 if(dirs){s.pending=[];s.active=[];return {state:s,result:{action:'mapa09',text:'Puedo retomar '+unique(names.map(function(k){return books[k].group})).join(' · ')+'. Por ejemplo, puedo aplicar la resortera a Laplace o el tempo de Wild Rift a la guitarra.',status:'answer',meaning09:{topics:[],names:[],decision:'desarrollar',mode:'mapa'},request09:{ambiguo:false,datos:false,falta:false,critica:false,prueba:false,vinculo:false,continuacion:false}}}}
 var note=q.match(/^(?:mi objetivo es|el objetivo es|quiero lograr|la meta es|mi meta es|mi hip[oó]tesis es|la hip[oó]tesis es|no quiero que|el l[ií]mite es|la condici[oó]n es|el requisito es|la referencia es|la entrada es|el dato es|el fallo es|el problema es)\s+(.+)$/i);
 if(note&&last.length&&(!explicit||ids.every(function(k){return last.indexOf(k)>=0})))ids=last.slice();
 if(ret&&!ids.length&&/\b(?:anterior|antes|primero|otra idea|otro proyecto)\b/.test(t)&&previous.length)ids=previous.slice();
 if(ret&&ids.length===1&&/\b(?:idea|hilo|pendiente|encargo|lo de|donde quedamos)\b/.test(t)){
    var saved=recent.filter(function(x){return x.indexOf(ids[0])>=0});
    if(saved.length)ids=saved[0].slice()
 }
 if(!ids.length&&!ask&&ret&&/\b(?:ultimo|donde estabamos|lo que haciamos|lo que vimos)\b/.test(t)&&recent.length)ids=recent[0].slice();
 if(!explicit&&last.length&&/\b(?:y (?:ahora )?(?:en|con) (?:el |la )?)?(?:en el disco|al disco)\b/.test(t)&&join)ids=['qssd'];
 if(ids.length===1&&ids[0]==='aporte'&&last.length){ids=last.slice();proof=true}
 if((join||/^(?:y (?:si )?(?:ahora )?(?:con|en|para) |ahora (?:con|en) )/.test(t))&&!correction&&last.length&&ids.length<=1&&!ask){
   if(!ids.length)ids=last.length>1?last.slice():unique(previous.slice(-1).concat(last));
   else if(last.indexOf(ids[0])<0)ids=unique([last[0]].concat(ids))
 }
 if(!ids.length&&!ask&&/^(?:usa|aplica|retoma|optimiza|mejora|acelera|repara|implementa|desarrolla|trabaja en) (?:la |el |mi )?[a-zñ0-9]{4,}(?: [a-zñ0-9]+)?$/.test(t)&&!join&&!ret&&!/ (?:esto|lo mismo|eso|esta idea|lo anterior)$/.test(t))ask='Todavía no ubico ese nombre. ¿Qué proyecto o idea quieres que use como referencia?';
 if(!ids.length&&!ask){
   var follow=join||proof||plan||note||data||ret||/^(?:en corto|en breve|en pocas palabras|sin rodeos|una frase|en una frase|version corta|haz un resumen|hazme un resumen|explica eso|por donde empiezo|un plan|que nos falta|resume|una prueba|un ejemplo|que falta|que propones|tu propuesta|mas detalles|primero que|que necesitas|que hacemos|alguna objecion|como seguimos|cual seria|ponlo a prueba|como retomo|como lo|que harias)\b/.test(plain)||/^(?:y |pero |ahora |entonces |pz |oye )*(?:resumen|resumelo|mas corto|abrevia|en (?:corto|breve|pocas)|solo lo|sin rodeos|que (?:te |dato |datos |informacion |necesitas|falta|puede |me |riesgo|significa|falla|sigue|hago|podria|hacemos|prueba|supuesto|estamos|nos |habria|pasaria)|que era|que entiendes|que es eso|por que|como (?:lo |la |podemos |se |puedo |saber |sabemos |funciona|empezamos|sabriamos|sabremos|deberia)|como asi|es seguro|estas seguro|donde |critica|cuestiona|ponlo |refuta|replantea|busca un contraejemplo|explicame|explicalo|dame |es lo mismo|cual es|cual seria|en que |comparalos|es un hecho|y eso|eso |desarrolla|dale|sigue|continua|que necesito|no me des|me falta|profundiza|que haria)/.test(t);
   if(!last.length||!follow||(!note&&!data&&t.split(' ').length>16)||/\b(?:clima|capital de|cocina|receta|futbol|mas alta|mas bajo|traduce|definicion de|significa la palabra|raiz cuadrada)\b/.test(t)){
     s.active=[];s.pending=[];delete s.compare;return pass()
   }
   ids=last.slice()
 }
 if(ids.length>1&&ids.indexOf('aporte')>=0){ids=ids.filter(function(k){return k!=='aporte'});proof=true}
 if(join&&!last.length&&ids.length===1&&!nick&&!known)ask='Tengo '+label(ids[0])+'. ¿Qué idea anterior quieres trasladar aquí?';
 if(ids.length>3){ask='Veo '+shortName(ids)+'. ¿Qué dos quieres trabajar primero?';choices=ids.slice(0,3)}
 if(ask){ids=[];s.pending=choices;s.active=[]}
 else{
   s.pending=[];
   if(last.length&&last.join('/')!==ids.join('/'))s.previous=last.slice();
   s.active=ids;s.recent=[ids].concat(recent.filter(function(a){return a.join('/')!==ids.join('/')})).slice(0,12)
 }
 if(intent.matched<2&&mode!=='explicar')mode='explicar';
 if(mode==='distinguir'&&ids.length<2&&!/compar|diferen|disting|mismo/.test(t))mode='explicar';
 if(intent.gap<24&&ids.length&&explicit)mode='explicar';
 if(!lookup.rest||(!intent.matched&&mode==='other')||intent.gap<9)mode='explicar';
 if(plan||resolved||/^(?:como (?:conseguir|lograr|hacer)|quisiera |me gustaria que |necesito (?:que |un |una |hacer |revisar )|quiero (?:que |un |una |hacer |revisar ))/.test(plain===t?t:t.replace(/^(?:oye |pz |hermano )+/,' ' ).trim())||/^(?:conecta|une|relaciona|combina|cruza) /.test(t)||/\b(?:revisa|comprueba el prompt|practica|entrenemos|comienza|preparame|activa|verifica el codigo|estudia|diseñame|crea|mejora|intenta|pon a prueba|practiquemos|quiero que|enseñale)\b/.test(t))mode='plan';
 if(join&&ids.length>1)mode='puente';
 if(ids.length===1&&mode==='puente'&&plan)mode='plan';
 if(proof||ids[0]==='aporte')mode='medir';
 if(/^(?:conecta|une|relaciona|combina|cruza|junta) /.test(t)&&ids.length>1)mode='puente';
 if(/\b(?:critica|seguro|cuestiona|refuta|limite|riesgo|fallar|punto debil|contraejemplo|se me escapa|que falla|demostrado|ya se demostro)\b/.test(lookup.rest))mode='critica';
 if(/\b(?:que te falta|que falta|que necesitas|que dato|que datos|que informacion|que me preguntarias|que te paso|que debo pasarte|que pregunta)\b/.test(t))mode='falta';
 if(/\b(?:diferencia|diferencias|distingue|distinguen|compara|comparalos|diferencian|lo mismo que|es lo mismo|son lo mismo|cual es cual|versus|vs|que hace cada)\b/.test(lookup.rest))mode='distinguir';
 if(/\b(?:resumen|resumelo|en corto|una frase|mas corto|en pocas palabras|sin rodeos|en breve)\b/.test(t))mode='breve';
 if(mode!=='distinguir'&&((correction&&!/^no (?:toques|uses|cambies|borres|alteres)/.test(t))||ret&&!plan||/^(?:que es|explica|explicame|recuerdas|te acuerdas|que era|dime que|hablame|que entiendes|como funciona)\b/.test(t)))mode='explicar';
 if(/\b(?:prueba que|eso significa que|demuestra que|significa que ya|ya terminamos|ya esta listo|ya cerramos|da por hecho)\b/.test(t))mode='critica';
 if(note||/^(?:continua con|manos a la obra|ponte con|encargate de|sigue con) /.test(t))mode='plan';
 if(/^(?:y |ahora |pz |que es |lo de |el |la |esa |esto |expl[ií]came )*$/.test(lookup.rest+' '))mode='explicar';
 if(!explicit&&/^(?:profundiza|sigue|y ahora|continua|dale|otro paso|dame un ejemplo|dame los pasos|dame una propuesta|que sigue|que harias|que hacemos|que propones|tu propuesta|como seguimos)/.test(t))mode='plan';
 if(!explicit&&/\b(?:en corto|en breve|en una frase|solo lo importante|resumen)\b/.test(plain))mode='breve';
 if(!explicit&&last.length&&/^(?:por que|y por que|estas seguro|y si falla|eso es un hecho)/.test(t))mode='critica';
 if(ids.length===1&&/\b(?:quiero comparar|quisiera comparar|como retomar|como retomo|por donde retomar|como sigo|como continuo|como puedo continuar|dime como empiezo|hagamos un plan|como reinicio|como puedo empezar|quiero aprender a medir)\b/.test(t))mode='plan';
 if(mode==='distinguir'&&ids.length===1&&!/compar[ae] (?:el rendimiento|la velocidad|el tiempo|los tiempos)/.test(t)){ask='Tengo '+label(ids[0])+'. ¿Con qué otra idea la comparo?';s.compare=ids[0]}
 else if(explicit&&ids.length===1&&s.compare){ids=unique([s.compare].concat(ids));s.active=ids;mode='distinguir';delete s.compare}
 else if(explicit)delete s.compare;
 var key=ids.join('/'),head=shortName(ids),A=books[ids[0]],B=books[ids[1]],C=books[ids[2]],direct=ids.length>1&&get(model.links,ids.slice(0,2).sort().join(' '));
 var flags={ambiguo:!!ask,datos:!!data,falta:mode==='falta',critica:mode==='critica',prueba:mode==='medir',vinculo:ids.length>1,continuacion:!explicit};
 var decision=route(flags),text='',why='',method='',criterion='',needs='',summary='',details=store[key]||{};
 if(decision==='aclarar')text=ask;
 else{
   if(!A)return pass();
   if(note){
     var field=/hipotesis/.test(t)?'Hipótesis':/^(?:el limite|la condicion|no quiero|el requisito)/.test(t)?'Condición':/^(?:la referencia|el fallo|el problema|la entrada|el dato)/.test(t)?'Dato':'Meta';
     details[field]=(field==='Condición'&&/^no quiero/i.test(q)?'Evitar que ':'')+note[1].slice(0,165);
   }
   var con=q.match(/\b(?:sin (?:tocar|cambiar|modificar|borrar|perder|alterar|usar|romper|sacrificar|saltar|saltarse)|no (?:toques|uses|cambies|borres|alteres))\b[^,.;!?]{1,84}/i);
   if(con)details['Condición']=con[0];
   if(note||con){store[key]=details;s.notes={};(s.recent||[]).forEach(function(r){var a=r.join('/');if(get(store,a))s.notes[a]=store[a]})}
   Object.keys(details).forEach(function(k){extras.push(k+' «'+details[k]+'».')});
   summary=ids.map(function(k){return label(k)+' — '+books[k].idea+'.'}).join('\n');
   method=direct?direct[0]:A.plan+(B?' y luego '+B.plan:'');
   criterion=direct?direct[1]:A.test+(B?'. En '+B.name+' comprobaría '+B.test:'');
   if(C){method+=' y después '+C.plan;criterion+='. Para '+C.name+' comprobaría '+C.test}
   why=(B?B.limit+'. '+A.limit:A.limit)+'.';needs=(C||B||A).ask;
   var testLine=/^que /.test(criterion)?'Comprobaría '+criterion+'.':/^si /.test(criterion)?cap(criterion)+'.':'Prueba propuesta\n'+cap(criterion)+'.';
   if(decision==='calcular')text=head+'. '+data.line;
   else if(decision==='preguntar')text=head+'. '+needs;
   else if(decision==='cuestionar')text=head+'. '+why+' '+testLine;
   else if(decision==='comprobar')text=head+'. '+testLine+' '+(direct?'Repetiría la comparación con un caso que no haya servido de ejemplo.':A.limit+'.');
   else if(mode==='distinguir')text=summary;
   else if(mode==='breve')text=head+' — '+(B?method:A.idea)+'.';
   else if(B)text=head+'. '+(direct?'Mi propuesta es ':'Una posibilidad que habría que ensayar es ')+method+'.\n'+testLine+' '+needs;
   else if(mode==='plan')text='Para '+head+' propongo '+method+'.\n'+testLine+' '+needs;
   else text=(correction?'Entendido. ':ret?'Retomo el hilo. ':'')+summary+' '+A.limit+'.';
   if(nick){mode='alias';text='En este hilo «'+nick+'» significa '+head+'. Puedes usar ese nombre en un encargo.'}
   else if(known)text='«'+known+'» → '+text;
   if(extras.length&&!nick)text=extras.join(' ')+'\n'+text;
 }
 var meaning={alias:nick||known,topics:ids,names:ids.map(label),mode:mode,decision:decision,options:choices,learned:rawMode,explicit:!!explicit,matched:lookup.mentions,profile:lookup.profile,method:method,check:criterion,needs:needs,linked:!!direct,conditions:details};
 if(data)meaning.measured=data;
 return {state:s,result:{action:decision+'09',text:text,status:ask?'clarify':/\?$/.test(text)?'ask':'answer',meaning09:meaning,request09:flags}}
}
return {handle:handle,identify:identify,classify:function(t){return classify(model.intent,t)},cards:books,normalize:norm}
}
function makeReverse09(course06,course07,course08,course09){
'use strict';
var old=makeReverse08(course06,course07,course08),topics=makeTemas09(course09);
return {topics:topics,answer:function(input){
 var s=input.state||{},msg=topics.handle({q:input.q,state:s.temas09||{},blocked:s.listening||s.proposed});
 s.temas09=msg.state;
 if(!msg.result){
   var r=old.answer({q:input.q,state:s});
   if(r.result.action==='identidad06')r.result.text=r.result.text.replace('Conversación 08','Conversación 09');
   return r
 }
 if(s.rel07)s.rel07.active=false;if(s.semantics08)s.semantics08.active='';
 s.focus='meaning';delete s.picking;delete s.fill;
 s.n=(s.n||0)+1;s.last=msg.result.action;
 return {result:msg.result,state:s,route:'primary'}
}}
}

/* Consulta del suplemento de física. Tablas de texto, sin generador gráfico ni ajuste de pesos. */
function makeFisica10(book){
'use strict';
var cards=book.cards,refs=book.refs,index=book.index;
var phrases=Object.keys(index).sort(function(a,b){return b.length-a.length});
function get(d,k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null}
function norm(q){
 return (String(q||'').toLowerCase().replace(/[áéíóúü]/g,function(z){return 'aeiouu'['áéíóúü'.indexOf(z)]}).replace(/²/g,'2').replace(/termo\s+dinamica/g,'termodinamica').match(/[a-z0-9ñ]+/g)||[]).join(' ')
}
function has(s,a){return (' '+s+' ').indexOf(' '+a+' ')>=0}
function find(t){
 var ids=[],s=' '+t+' ',spans=[];
 for(var i=0;i<phrases.length;i++){
    var a=phrases[i],j=s.indexOf(' '+a+' ');
    if(j<0)continue;
    spans.push([j,index[a]]);s=s.slice(0,j+1)+new Array(a.length+1).join(' ')+s.slice(j+a.length+1)
 }
 spans.sort(function(a,b){return a[0]-b[0]});
 spans.forEach(function(x){if(ids.indexOf(x[1])<0)ids.push(x[1])});return ids
}
function ordinal(t){
 var a=t.match(/(?:^| )(cero|0|primera?|1a?|segunda|segundo|2a?|tercera?|3a?|cuarta|4a?)(?: |$)/);
 if(!a)return null;
 var k=a[1];
 return /^(?:0|cero)$/.test(k)?0:/^(?:prim|1)/.test(k)?1:/^(?:seg|2)/.test(k)?2:/^(?:ter|3)/.test(k)?3:4
}
var therm=['termocero','termouno','termodos','termotres'],motion=['newton','inercia','fuerza','reaccion'];
var fruit=['manzana','verde','brillo','sombra','oscuridad','imagen','color'];
function appleQuery(t){return /manzana|fotones y pixeles|pixel y foton/.test(t)}
function handle(input){
 var q=input.q||'',t=norm(q),state=input.state||{},prev=get(cards,state.last)?state.last:'',active=!!state.active;
 var fresh={active:false,last:prev},prompt='';function skip(){return {result:null,state:fresh}}
 if(input.blocked||!t||q.length>600)return skip();
 if(/^(?:nuevo|cambiemos de tema|olvida todo|olvida esto|otro tema|dejemos esto)$/.test(t))return {result:null,state:{}};
 function reply(key,mode,body,asked,opt){
   var card=get(cards,key),more=card?card.related.slice(0,4):[],sources=card?card.refs.map(function(k){return refs[k].title}):[];
   var info={key:key,mode:mode,title:card?card.title:'Física',kind:card?card.kind:'guía',source:sources,related:more,options:opt||[]};
   return {result:{text:body,action:mode+'10',physics10:info,status:asked?'clarify':'answer'},state:{last:key||prev,active:true,choose:opt||[]}}
 }
 var manual=/^fisica (?:ficha|tema|sobre) /.test(t);
 if(manual)t=t.replace(/^fisica (?:ficha|tema|sobre) /,'');
 var direct=get(index,t),ids=direct?[direct]:find(t),key=ids[0]||'',selected='',speak=false;
 var thermo=/\b(?:termodinamic[ao]s?|termicas?|del calor)\b/.test(t),newton=has(t,'newton');
 var recall=/\b(?:retoma|vuelve|regresa|volvamos|retomemos|vuelveme|volviendo)\b/.test(t);
 var intent=/\b(?:fisica|ley|leyes|cientifica|principio|principios|teorema|ecuacion|formula|termodinamica|termodinamicas)\b/.test(t);
 if(!manual&&/^(?:mis temas|tema de x|retoma mi idea de|retoma mi proyecto de|en mi proyecto|mi idea de|explicame mi idea de|explicame mi proyecto de|como queria usar|aplica|conecta|combina|relaciona|une) /.test(t)&&!appleQuery(t))return skip();
 if(!manual&&(/^(?:para mi |ayer |hoy |compre |guarde |anoche |cuando diga |si digo |recuerda que |cuentame un cuento |traduce |como se escribe |que significa la palabra |que significa una palabra |analiza mi prom|estoy |me siento |solo escuchame)/.test(t)||
   /\b(?:lo que buscaba|para mi proyecto|mi proyecto|que buscaba|te acuerdas de mi|trabajamos|que habiamos|lo que te dije|de mis proyectos|aprovechar lo que perdemos|potenciar la naturaleza)\b/.test(t)))return skip();
 if(!manual&&/\b(?:laplace|mundo x|prime|qssd|qram|regraphics|bby q|reverse pc|mis prompts|el prompt|prisma|velocity|infinitecore|termux|simulacion de conciencia|guitarra|resortera|cuarta perspectiva|mi vm|prueba de aporte|worldlink|nerva|equipo de reverse)\b/.test(t)&&!intent&&key!=='landauer'&&key!=='cuerda'&&key!=='estado')return skip();
 var fam=thermo?'t':newton?'n':'';
 if(!manual&&!direct&&/\b(?:ley|principio|primera|segunda|tercera|cuarta|cero|primer|segundo|tercer)\b/.test(t)){
    var num=ordinal(t);
    if(!fam&&active&&/^(?:(?:y |ahora |explica|explicame |dime |entonces |que dice |cual es |vamos con |con |la |el |que hay de |hablame de |falto |pasamos a )+)(?:la |el )?(?:primer|segund|tercer|cuart|cero|ley)/.test(t)){
        if(therm.indexOf(prev)>=0||prev==='termo')fam='t';
        if(motion.indexOf(prev)>=0)fam='n'
    }
    if(fam&&num!==null&&num<4&&!(fam==='n'&&num===0)&&!/\b(?:primera y|segunda y|primera segunda|cero y)\b/.test(t))selected=fam==='t'?therm[num]:motion[num];
    if(fam==='t'&&num===4)return reply('termo','orden','La numeración convencional va de la ley cero a la tercera. Son cuatro en total. La última es la tercera y describe el límite de entropía al acercarse al cero absoluto.');
    if(!fam&&num>0&&num<4&&!key&&/\b(?:ley|principio)\b/.test(t))return reply('','duda','¿Te refieres a la ley de Newton o a la de termodinámica?',true,[motion[num],therm[num]]);
    if(!fam&&num!==null&&!key&&/^(?:(?:y |ahora |que dice |explicame |cual es |la |el )+)(?:primera|segunda|tercera) ley$/.test(t))return reply('','duda','¿Newton o termodinámica?',true,[motion[num],therm[num]])
 }
 if(state.choose&&state.choose.length===2&&active){
    if(/^(?:(?:la |el |de |las |es |me referia a |a |al |la de )+)?(?:newton|movimiento|primera opcion)$/.test(t))selected=state.choose[0];
    if(/^(?:(?:la |el |de |las |es |me referia a |a |al |la de )+)?(?:termodinamica|calor|segunda opcion)$/.test(t))selected=state.choose[1]
 }
 if(manual&&direct)selected=direct;
 if(!manual&&/^(?:primera|segunda|tercera) ley (?:de )?(?:la )?termica$/.test(t))selected=therm[ordinal(t)];
 if(!manual&&/(?:leyes (?:de )?newton|tres leyes del movimiento)/.test(t)&&!selected)selected='newton';
 if(!manual&&/termodinamic/.test(t)&&/(?:primera y segunda|segunda y primera|primer y segundo)/.test(t)){
    return reply('termo','comparar',cards.termouno.title+'\n'+cards.termouno.idea+'\n'+cards.termodos.title+'\n'+cards.termodos.idea)
 }
 if(!manual&&/^(?:y |pero |entonces )?(?:es lo mismo |diferencia entre |hay diferencia entre )?(?:el )?calor (?:que |y |o )(?:la )?temperatura/.test(t))selected='calor';
 if(!manual&&/\b(?:antes del big bang|antes de la gran explosion|leyes al principio del universo)\b/.test(t))selected='origen';
 if(!manual&&/\b(?:foton|fotones)\b/.test(t)&&/\b(?:pixel|pixeles|pixels)\b/.test(t))selected='comparapixel';
 if(!manual&&/\b(?:temperatura|temperaturas)\b/.test(t)&&has(t,'calor')&&/diferencia|mismo|compar|versus|calor y temperatura|temperatura y calor/.test(t))selected='calor';
 var apple=/\bmanzanas?\b/.test(t),fruitThread=active&&fruit.indexOf(prev)>=0;
 var followAp=fruitThread&&/^(?:y |entonces |con |bajo |ahora |si |sin |que pasa |que pasaria |como |por que |cuando |la |de que color |se veria |en |que color |donde |al |a |le |veria |cambia |apag)/.test(t);
 if(!manual&&/^(?:me puedes decir |explicame |cuales son |que son |quiero saber )?(?:las )?(?:principales )?leyes (?:primogen|primigen)/.test(t))selected='bases';
 if(!manual&&(apple||followAp)){
   if(/(?:oscuridad|a oscuras|sin (?:ninguna )?luz|apaga|apago|apague|no (?:le llega|hay) luz|quita[rs]? la luz|sin iluminacion)/.test(t))selected='oscuridad';
   else if(/\b(?:verde|azul|luz roja|rojo puro|luz de color rojo|roja solamente)\b/.test(t)&&!/(?:manzana verde|manzana azul)/.test(t))selected='verde';
   else if(/brillo|brilla|punto blanco|reflejo|mancha blanca/.test(t))selected='brillo';
   else if(/sombra|iluminacion lateral/.test(t))selected='sombra';
   else if(/por que (?:se )?cae|caida|cae la manzana|cae una manzana/.test(t))selected='gravedad';
   else if(apple&&/imagen mental|que (?:te )?(?:falta|necesit)|que datos|que informacion|representacion/.test(t))selected='imagen';
   else if(apple&&key!=='imagen'&&/(?:roja|visualiz|imagina|fotones|color|representacion)/.test(t))selected='manzana';
   if(apple&&/(?:imagina|dibuja|genera|crea la imagen|visualiza|renderiza|pinta)/.test(t))speak=true
 }
 if(!manual&&/^((?:explicame|ensename|quiero aprender|que sabes de|hablame de|que es|dame|conoces|muestrame|temas de) )?(?:la )?fisica(?: basica)?$/.test(t))selected='bases';
 if(!manual&&/(?:leyes (?:primoge|primige|primor)|leyes de la fisica)/.test(t)&&!/(?:cuantica|antes del big bang)/.test(t))selected='bases';
 if(!selected&&thermo&&!key)selected='termo';
 if(!selected&&newton&&!key&&/ley|movimiento/.test(t))selected='newton';
 if(!manual&&!key&&!selected){
   if(/^(?:a ver |y |ahora |dime |explicame |que es |que significa |hablame de |la |las |el |los )*(?:ondas|oscilaciones)$/.test(t))selected='onda';
   if(/^(?:a ver |y |ahora |dime |explicame |que es |que significa |hablame de |la |las |el |los )*(?:tiempo y espacio|espacio tiempo|espaciotiempo)$/.test(t))selected='equivalencia';
   if(/^(?:explicame |dime |que es |que significa |hablame de )?(?:la |el )?(?:fuerza|fuerza en fisica)$/.test(t))selected='fuerza';
   if(t==='luz'||/^(?:que es|como funciona|explicame|hablame de) la luz$/.test(t))selected='luz';
   else if(t==='calor')selected='calor';
   else if(t==='temperatura')selected='temperatura';
   else if(t==='energia')selected='energia';
   else if(/^(?:que es |explicame |hablame de )?(?:la )?fisica del (?:origen|universo)/.test(t))selected='origen';
   else if(/(?:leyes de la naturaleza|leyes mas basicas|leyes mas fundamentales|que leyes conoces|leyes del universo)/.test(t))selected='bases';
   else if(/leyes de la (?:dinamica|mecanica)/.test(t))selected='newton';
   else if(/ley de la gravedad|ley de gravedad/.test(t))selected='gravedad'
 }
 key=selected||key;
 var mode='idea';
 if(!manual&&!key&&/^(?:la |el |un |una )?(?:manzana|manzana roja)$/.test(t))key='manzana';
 if(!manual&&!key&&/\b(?:fisica cuantica|quantic[ao]s?)\b/.test(t)&&/\b(?:leyes|teoria|que es|principios|fundamentos)\b/.test(t))key='cuantica';
 if(/\b(?:fuente|fuentes|referencia|referencias|cita|citas|de donde (?:lo )?(?:sabes|sacaste|aprendiste)|bibliografia|donde (?:puedo )?verificar)\b/.test(t))mode='fuentes';
 else if(/(?:formula|ecuacion|expresion matematica|relacion matematica|en numeros|unidades|como se mide|en que se mide|en que unidad|unidad de medida|como se calcula|forma matematica|simbolos|valor de|cuanto vale)/.test(t))mode='formula';
 else if(/(?:limites|cuando falla|limitacion|deja de|excepciones|sus limites|en que casos|bajo que condiciones|que falta saber|siempre se cumple|que se desconoce|que queda abierto|que no sabemos|cuando se cumple|es seguro|esta comprobado)/.test(t))mode='limite';
 else if(/(?:ejemplo|caso concreto|situacion concreta|caso practico|vida diaria|vida cotidiana)/.test(t))mode='ejemplo';
 else if(/(?:en corto|resumelo|explica facil|mas simple|sencillo|en pocas palabras|resumen|mas facil|en una frase|sin formulas)/.test(t))mode='breve';
 else if(/(?:con que se relaciona|temas relacionados|que sigue|otras leyes relacionadas)/.test(t))mode='relacion';
 else if(/(?:completa|todo sobre|detalles|profundiza|a fondo|dime mas|mas detalle|amplia|desarrolla|explica bien)/.test(t))mode='detalle';
 if(direct&&key===direct)mode='idea';
 if(!key&&prev&&(active||recall)){
   if(!active&&recall&&/fisica|ley anterior/.test(t))key=prev;
   if(/^(?:y )?(?:ahora |vamos con )?(?:la |el )?siguiente(?: ley)?$/.test(t)){
     var list=therm.indexOf(prev)>=0||prev==='termo'?therm:motion.indexOf(prev)>=0?motion:[];
     if(list.length&&list.indexOf(prev)<list.length-1)key=list[list.indexOf(prev)+1];
     else if(list.length)return reply(prev,'orden','Esa es la última ley de la serie. Puedo repasar las anteriores o mostrar un ejemplo.')
   }
   if(!key&&((mode!=='idea'&&t.split(' ').length<12)||/^(?:y |pero |ahora |entonces )?(?:por que|como asi|segur[oa]|explicame|como funciona|que significa|que es eso|de que trata|sigue|cuentame mas|repite|retoma la fisica|volvamos a la fisica)$/.test(t))){
     key=prev;if(mode==='idea')mode='detalle'
   }
 }
 if(!key||!get(cards,key))return skip();
 var c=cards[key],heading=c.title+'\n',body=c.idea;
 if(speak)prompt='Puedo describirla con palabras. Esta edición no genera imágenes.\n';
 if(mode==='idea'&&!manual&&ids.length>1&&/diferenc|compara|mismo que|frente a|distingue|versus/.test(t)&&!selected){
   var second=cards[ids[1]];
   return reply(key,'comparar',heading+c.idea+'\n\n'+second.title+'\n'+second.idea)
 }
 if(mode==='formula')body=c.law+'\n'+c.limit;
 else if(mode==='ejemplo')body=c.example;
 else if(mode==='limite')body=c.limit;
 else if(mode==='fuentes')body=c.refs.map(function(k){return refs[k].title+'\n'+refs[k].url}).join('\n\n');
 else if(mode==='relacion')body=c.related.map(function(k){return cards[k].title+' — '+cards[k].idea}).join('\n');
 else if(mode==='detalle')body=[c.idea,c.law,c.example,c.limit].join('\n\n');
 else if(mode==='idea'){
    if(c.kind==='guía'||key==='entrelaza'||key==='medidaq'||key==='interacciones'||key==='imagen'||key==='inflacion'||key==='oscuro')body+='\n'+c.law+'\n'+c.limit;
    else if(key==='manzana')body+='\n'+c.law+'\n'+c.example;
    else if(key==='verde'||key==='oscuridad'||key==='brillo'||key==='comparapixel'||key==='color')body+='\n'+c.example+'\n'+c.limit;
    else body+='\n'+c.law+'\n'+c.limit
 }
 var result=reply(key,mode,prompt+heading+body);
 return result
}
return {handle:handle,cards:cards,refs:refs,groups:book.groups,normalize:norm}
}
function makeReverse10(c6,c7,c8,c9,c10){
'use strict';
var old=makeReverse09(c6,c7,c8,c9),science=makeFisica10(c10);
return {topics:old.topics,science:science,answer:function(input){
 var s=input.state||{},m=science.handle({q:input.q,state:s.fisica10||{},blocked:s.listening||s.proposed});
 if(s.fisica10||m.result)s.fisica10=m.state;
 if(!m.result){
    var r=old.answer({q:input.q,state:s});
    if(r.result.action==='identidad06')r.result.text=r.result.text.replace('Conversación 09','Conversación 10');
    return r
 }
 if(s.temas09){s.temas09.active=[];s.temas09.pending=[]}
 if(s.rel07)s.rel07.active=false;
 if(s.semantics08)s.semantics08.active='';
 s.focus='meaning';delete s.picking;delete s.fill;
 s.n=(s.n||0)+1;s.last=m.result.action;
 return {result:m.result,state:s,route:'primary'}
}}
}

/* Conversación 11. Un perceptrón multiclase en línea y un registro de observaciones.
   Las claves de salida se construyen únicamente desde ambos índices instalados.
   Los pesos son reconstruibles a partir del avance y de las correcciones del perfil.
   Ninguna respuesta de la red se usa como etiqueta. ES5 compartido por Duktape y el HTML. */
function makeAprende11(personal,science){
'use strict';
var has=Object.prototype.hasOwnProperty;
function own(o,k){return has.call(o,k)}
function dict(){return Object.create(null)}
function norm(t){return (String(t||'').toLowerCase().replace(/[áéíóúü]/g,function(c){return 'aeiouu'['áéíóúü'.indexOf(c)]}).match(/[a-zñ0-9]+/g)||[]).join(' ')}
function unique(a){return a.filter(function(x,i){return a.indexOf(x)===i})}
function same(x,y){return x.length===y.length&&x.every(function(t){return y.indexOf(t)!==-1})}
var stop=' a al ante bajo con contra de del desde el ella en entre es esa ese eso esta este la las lo los mas me mi mis no o para por que se si sobre su sus te tu un una unos unas y ya yo hay como que cual son una unos donde puede puedo puedes porque cual cuales tienen tiene dame dime explica explicame dime cuentame hablame ahora favor porfa oye hermano xd pz pues quiero saber sobre tema algo poco eso tenemos hablar habla muestra ver vamos funciona '.split(' ');
function words(t){return unique(norm(t).split(' ').filter(function(w){return w.length>1&&stop.indexOf(w)<0})).slice(0,16)}
function features(ws){
 var f=[];ws.forEach(function(w,i){
    f.push('w.'+w);
    if(w.length>=6)f.push('s.'+w.slice(0,5));
    if(i)f.push('b.'+ws[i-1]+'.'+w)
 });return f
}
var cards=dict(),direct=dict(),subjects=[],rows=[],reverse=dict();
function install(deck,prefix){
 Object.keys(deck).sort().forEach(function(k){
   var c=deck[k],key=prefix+k,title=c.title||c.name,aliases=unique([norm(title)].concat(c.aliases.map(norm)));
   cards[key]={title:title,q:prefix==='f.'?'Física ficha '+title:'Explícame mi proyecto de '+c.aliases[0],aliases:aliases};
   subjects.push(key);
   aliases.forEach(function(t){(direct[t]||(direct[t]=[])).push(key)})
 })
}
install(science.cards,'f.');install(personal.cards,'x.');
function label(t){
 var s=norm(t),prefer='',r;
 if(/^mi proyecto de /.test(s)){prefer='x.';s=s.slice(15)}
 if(/^fisica (?:tema|ficha|sobre) /.test(s)){prefer='f.';s=s.replace(/^fisica (?:tema|ficha|sobre) /,'')}
 r=direct[s]||direct[s.replace(/^(?:el |los |las |la |un |una )/,'')]||[];
 var chosen=r.filter(function(k){return !prefer||k.slice(0,2)===prefer});
 return chosen.length===1?chosen[0]:''
}
function title(k){return cards[k]?cards[k].title:'sin identificar'}
var catalogue=subjects.map(function(k){
 return cards[k].aliases.map(function(q){
   var w=words(q),id=w.join(' ');if(!w.length||direct[q].length!==1)return null;
   if(!own(reverse,id))reverse[id]=k;
   else if(reverse[id]!==k)reverse[id]='';
   return {key:k,w:w,q:q,id:id}
 }).filter(Boolean)
});
var used=dict();
for(var slot=0;slot<40;slot++){
 for(var j=0;j<subjects.length;j++){
   var row=catalogue[(j*37+slot*17)%subjects.length][slot];
   if(row&&reverse[row.id]===row.key&&!used[row.id]){used[row.id]=true;rows.push(row)}
 }
}
var LIMIT=rows.length*3, BATCH=6, MAX=48;
function blank(){return {schema:11,steps:0,lessons:[],paused:false}}
function valid(p){
 if(!p||p.schema!==11||typeof p.paused!=='boolean'||typeof p.steps!=='number'||p.steps%1!==0||p.steps<0||p.steps>LIMIT||
    !Array.isArray(p.lessons)||p.lessons.length>MAX||Object.keys(p).sort().join()!=='lessons,paused,schema,steps')return false;
 return p.lessons.every(function(l){
   return l&&Object.keys(l).sort().join()==='target,wrong,ws'&&typeof l.target==='string'&&typeof l.wrong==='string'&&
     (!l.target||own(cards,l.target))&&(!l.wrong||own(cards,l.wrong))&&l.wrong!==l.target&&
     Array.isArray(l.ws)&&l.ws.length>0&&l.ws.length<=10&&l.ws.every(function(x){return typeof x==='string'&&/^[a-zñ0-9]{2,28}$/.test(x)})&&
     words(l.ws.join(' ')).join(' ')===l.ws.join(' ')
 })
}
/* Matriz dispersa. Cada entrada no nula es una conexión de una característica
   a una salida. Las conexiones cuyo peso regresa a cero se eliminan. */
function network(){return {W:dict(),links:0,created:0,pruned:0,updates:0}}
function bump(net,f,key,d){
 if(!key)return;
 var r=net.W[f]||(net.W[f]=dict()),v=r[key]||0,n=Math.max(-16,Math.min(16,v+d));
 if(!v&&n){net.links++;net.created++}
 if(v&&!n){net.links--;net.pruned++;delete r[key]}else if(n)r[key]=n
}
function predict(net,ws){
 var logits=dict(),count=dict(),rank=[],proof=dict();
 features(ws).forEach(function(f){
   var r=net.W[f];if(!r)return;
   Object.keys(r).forEach(function(k){
     var v=r[k];logits[k]=(logits[k]||0)+v;
     if(v>0&&f.slice(0,2)==='w.'){count[k]=(count[k]||0)+1;(proof[k]||(proof[k]=[])).push(f.slice(2))}
   })
 });
 Object.keys(logits).forEach(function(k){if(logits[k]>0)rank.push(k)});
 rank.sort(function(a,b){return logits[b]-logits[a]||(a<b?-1:a>b?1:0)});
 var k=rank[0]||'',next=rank[1]||'',v=logits[k]||0,margin=v-(logits[next]||0);
 return {key:margin>0?k:'',winner:k,next:next,value:v,margin:margin,count:count[k]||0,cues:proof[k]||[]}
}
function update(net,ws,k,wrong,scale){
 features(ws).forEach(function(f){
   var delta=scale*(f.slice(0,2)==='w.'?2:1);
   bump(net,f,k,delta);bump(net,f,wrong,-delta)
 });net.updates++
}
function start(){return {net:network(),i:0,wrong:0,empty:0,repairs:0,recovered:0,ok:0,last:null}}
var recent=[];
function tick(st){
 var i=st.i++,n=rows.length,pass=Math.floor(i/n),ex=rows[(i%n+pass*83)%n],r=predict(st.net,ex.w),k=ex.key;
 if(r.key===k)st.ok++;
 else if(r.key)st.wrong++;
 else st.empty++;
 if(r.key!==k||r.margin<2){
   var minus=r.winner===k?r.next:r.winner;
   update(st.net,ex.w,k,minus,1);
   var after=predict(st.net,ex.w);
   if(r.key!==k&&after.key===k){
     st.recovered++;
     if(r.key){st.repairs++;st.last={q:ex.q,from:r.key,to:k}}
   }
 }
}
function at(n){
 // Reanudar el progreso más cercano sin mezclar perfiles. La caché guarda
 // únicamente estados deterministas del índice público, jamás términos de X.
 var best=-1;
 for(var j=0;j<recent.length;j++){
    if(recent[j].i<=n&&(best<0||recent[j].i>recent[best].i))best=j;
 }
 var model=best<0?start():recent.splice(best,1)[0];
 while(model.i<n)tick(model);
 recent.unshift(model);if(recent.length>4)recent.pop();
 return model
}
function privateNet(p){
 var net=network(),active=[];
 p.lessons.forEach(function(item){
   active=active.filter(function(old){return !same(old.ws,item.ws)});active.push(item)
 });
 active.forEach(function(l){update(net,l.ws,l.target,l.wrong,2)});
 return {net:net,active:active}
}
function stats(p){
 var m=at(p.steps),u=privateNet(p);
 return {turnsReviewed:p.steps,opportunities:LIMIT,deck:rows.length,topics:subjects.length,
    beforeCorrect:m.ok,withoutWinner:m.empty,beforeWrong:m.wrong,wrongFixed:m.repairs,withNewWinner:m.recovered,
    created:m.net.created,pruned:m.net.pruned,links:m.net.links,userLinks:u.net.links,updates:m.net.updates,
    lastRepair:m.last,lessons:p.lessons.length,paused:p.paused}
}
function association(p,ws){
 var u=privateNet(p),r=predict(u.net,ws),fit=false,conflict=false,bad=[],exact=null;
 u.active.forEach(function(l){
    if(same(ws,l.ws))exact=l;
    var hits=l.ws.filter(function(w){return ws.indexOf(w)>=0}).length;
    if(hits>=Math.min(2,l.ws.length)&&hits*3>=2*l.ws.length&&hits*2>=ws.length){
       if(l.wrong)bad.push(l.wrong);
       if(l.target&&l.target===r.key)fit=true;
       else if(l.target)conflict=true
    }
 });
 if(exact&&!exact.target)return {key:'',mode:'rejected',cues:[]};
 if(exact&&exact.target&&exact.target!==r.key)conflict=true;
 if(r.key&&fit&&!conflict&&r.margin>=2&&bad.indexOf(r.key)<0)
    return {key:r.key,mode:'personal',cues:r.cues,margin:r.margin};
 if(conflict||bad.length)return {key:'',mode:'uncertain',cues:[]};
 var a=predict(at(p.steps).net,ws);
 return {key:a.key,mode:'practice',cues:a.cues,margin:a.margin,solid:a.count>=2&&a.margin>=2}
}
function permitted(ws){return ws.length>0&&ws.length<=10&&ws.every(function(w){return /^[a-zñ0-9]{2,28}$/.test(w)&&!/[0-9]{5}/.test(w)})}
function teach(p,ws,target,wrong){
 if(!permitted(ws)||p.paused||target===wrong||(!target&&!wrong))return false;
 var last=p.lessons.filter(function(x){return same(ws,x.ws)}).pop();
 if(last&&last.target===target&&target)return false;
 p.lessons.push({ws:ws,target:target,wrong:wrong});if(p.lessons.length>MAX)p.lessons.shift();
 return true
}
function auditText(p){
 var t=stats(p),s='He practicado '+p.steps+' consultas con el índice de '+t.topics+' temas. Antes de ajustar los pesos confundí '+t.beforeWrong+' y me quedé sin una opción clara en '+t.withoutWinner+'. Al repetir la misma prueba corregí '+t.wrongFixed+' de esas confusiones.';
 s+='\nConexiones activas del repaso · '+t.links+'. De tus aclaraciones · '+t.userLinks+'.';
 if(t.lastRepair)s+='\nÚltimo cambio en el repaso de «'+t.lastRepair.q+'» · '+title(t.lastRepair.from)+' → '+title(t.lastRepair.to)+'.';
 if(p.lessons.length){
   var l=p.lessons[p.lessons.length-1];
   s+='\nÚltima pista tuya · «'+l.ws.join(' ')+'»'+(l.target?' → '+title(l.target):' dejó de apuntar a '+title(l.wrong))+'.'
 }
 return s+'\n'+(p.paused?'El aprendizaje está en pausa.':p.steps>=LIMIT?'Terminé las tres vueltas al índice. Sigo atendiendo tus correcciones.':'Practico cuando conversamos.')+' Estos números miden el reconocimiento de temas.'
}
/* El registro de cantidades vive solo en el hilo. Es evidencia declarada,
   nunca una etiqueta de entrenamiento. No equivale a verificar el mundo exterior. */
var kinds=[
 ['manzana','semillas','manzanas'],['pera','semillas','peras'],['caja','canicas','cajas'],
 ['bolsa','fichas','bolsas'],['robot','sensores','robots'],['flor','petalos','flores']
];
var numerals='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte'.split(' ');
function quantities(t,ctx,query){
 var id=-1,kind=null,old=ctx.last,amt=/\b([0-9]{1,4}|cero|un[oa]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete|dieciocho|diecinueve|veinte)\b(?: (semillas?|canicas?|fichas?|sensores?|sensor|petalos?)\b|$)/g;
 var count=null,unit='',num,all=[];
 while((num=amt.exec(t))!==null){
   count=/^\d+$/.test(num[1])?+num[1]:/^un[ao]?$/.test(num[1])?1:numerals.indexOf(num[1]);
   unit=num[2]||'';all.push(count)
 }
 var ask=query||/\b(cuantas?|cuantos?|todas tienen|todos tienen|es cierto|seguro que|recuerdas cuantas)\b/.test(t)&&!/^tod[oa]s l[oa]s /.test(t);
 var universal=/\b(todas|todos|cada|siempre|en general|cualquier)\b/.test(t);
 var imagined=/\b(imagina|imagina(te)?mos|imaginate|imaginaria|imaginario|imaginado|imaginada|imagino|ficticia|ficticio|inventa|supongamos|supon|hipotetica|hipotesis|tendria|podria tener|seria|y si|fantasia|en mi cuento)\b/.test(t);
 if(/^(?:si |que pasaria si |finge |pongamos |fantasea |en el ejemplo |en un cuento )/.test(t))imagined=true;
 var correction=/\b(corrijo|correccion|me equivoque|en realidad|reconte|volvi a contar|conte de nuevo|al volver a contar|otra vez|al contarlas|revise y|recuento)\b/.test(t);
 var observed=/\b(conte|medi|observe|vi|encontre|comprobe|revise|hay|tiene|tienen|tenia|trae|eran)\b/.test(t)||correction;
 for(var i=0;i<kinds.length;i++){
   var c=kinds[i];
   if(new RegExp('\\b('+c[0]+'|'+c[2]+')\\b').test(t)){
      if(kind)return null;id=i;kind=c
   }
 }
 if(!kind&&old&&(/semillas?|canicas?|fichas?|sensor|petalos?/.test(t)||correction||/^(?:y )?(?:la |el |las |los )?(?:real|imaginada|imaginado|otra|otro|todas|todos|cuantas|cuantos|eran|usa el|conserva el|que corregiste)/.test(t))){
    id=old.id;kind=kinds[id]
 }
 if(!kind)return null;
 var thing=kind[0],u=kind[1],plural=kind[2],suffix=thing==='robot'?'todos los ':'todas las ';
 if(unit&&unit!==u&&unit+'s'!==u&&unit+'es'!==u)return null;
 if(t.indexOf(u.slice(0,-1))<0&&!unit&&!((correction||ask||/^eran /.test(t))&&old&&id===old.id)&&!/^y (la |el )?(real|imaginada|imaginado|todas|todos)/.test(t))return null;
 if(!ask&&count===null)return null;
 var explicit=/\b(esta|este|mi|real|conte|observe|vi|encontre|de verdad)\b/.test(t);
 var slot=/\b(otra|otro|segunda|segundo)\b/.test(t)?'otra':/\b(primera|primero|primer|mi|esta|este)\b/.test(t)?'una':old&&old.id===id?old.slot:'una';
 if(ask&&!imagined&&!explicit&&/\b(?:una? |las |los )(?:manzanas?|peras?|cajas?|bolsas?|robots?|flores|flor)\b/.test(t))universal=true;
 if(!imagined&&!explicit&&!universal&&!correction&&old&&id===old.id&&old.imagined)imagined=true;
 var items=ctx.items||(ctx.items={}),row=items['k'+id]||(items['k'+id]={});
 var key=imagined?'i'+slot:'r'+slot,record=row[key];
 function result(action,text){
    if(!universal||!old||old.id!==id)ctx.last={id:id,slot:slot,imagined:imagined};
    return {action:action+'11',text:text,status:action==='conflicto'?'clarify':'answer',
      scope11:{subject:thing,unit:u,scope:universal?'general':imagined?'imagined':'reported',slot:slot}}
 }
 function check(){
   var keys=['runa','rotra'];
   for(var i=0;i<keys.length;i++){
     var r=row[keys[i]];if(r&&!r.pending&&row.claim!==undefined&&r.n!==row.claim)return r.n
   }return null
 }
 function general(){
   var v=check();
   if(v!==null)return 'Según tu recuento de '+v+' '+u+', hay un contraejemplo a la idea de que '+suffix+plural+' tienen '+row.claim+'. Retiro esa generalización.';
   return 'No puedo deducir una cantidad para '+suffix+plural+' a partir de casos aislados. Lo imaginado tampoco demuestra una regla general.'
 }
 if(all.length>1||/(?:^| )(?:no todas|no todos|no son|no eran|menos |supuestamente |puede que |dicen que )/.test(t)||/\b(no tiene|no hay|no eran|entre|quizas|tal vez|creo que|al menos|como mucho|mas de|menos de|parece que|aproximadamente|no estoy seguro)\b/.test(t))return result('conflicto','Falta una cantidad inequívoca. Dejo los recuentos anteriores como estaban.');
 if(universal){
   if(imagined&&count!==null&&!ask)return result('general','Ese supuesto colectivo pertenece al ejemplo imaginado. No cambia tus observaciones.');
   if(!ask&&!imagined&&observed&&count!==null)row.claim=count;
   if(count!==null&&ask&&!imagined){
      var seen=['runa','rotra'].some(function(k){return row[k]&&!row[k].pending&&row[k].n!==count});
      if(seen)return result('general','Uno de tus recuentos contradice esa cantidad universal. Solo puedo hablar de los casos que mencionaste.')
   }
   return result('general',general())
 }
 if(ask){
   if(record&&record.pending)return result('conflicto','Hay dos recuentos incompatibles. Dime «Volví a contar» y la cantidad para resolverlo.');
   if(!record)return result('sinDato','Me falta el dato de ese caso. Mantengo aparte las cantidades imaginadas y las observadas.');
   return result('caso',(imagined?'En el ejemplo imaginado había ':'Según tu recuento de ese caso había ')+record.n+' '+u+'.'+
     (record.before!==undefined?' El dato anterior era '+record.before+'.':'')+(imagined?' Es un supuesto.':''))
 }
 if(count===null||(!observed&&!imagined))return null;
 if(imagined){
    row[key]={n:count};return result('supuesto','En este ejemplo imaginamos '+count+' '+u+'. Lo mantengo separado de los recuentos reales.')
 }
 if(record&&record.n!==count&&!correction){
    record.pending=true;return result('conflicto','Me habías dicho '+record.n+' y ahora '+count+'. ¿Es otro caso o corregiste el recuento? Para corregirlo puedes decir «Volví a contar y eran '+count+'».')
 }
 var before=check(),changed=record&&record.n!==count;
 row[key]={n:count};if(changed)row[key].before=record.n;
 if(record&&!changed&&record.before!==undefined)row[key].before=record.before;
 var after=check(),msg=changed?'Actualicé tu recuento de '+record.n+' a '+count+' '+u+'.':'Según tu observación hay '+count+' '+u+' en ese caso.';
 if(after!==null)msg+=' La idea de que '+suffix+plural+' tienen '+row.claim+' queda contradicha por tu recuento. Retiro esa generalización.';
 else if(before!==null)msg+=' El dato corregido elimina el contraejemplo anterior. La regla general sigue sin demostrarse.';
 else if(row['i'+slot])msg+=' Las '+row['i'+slot].n+' del ejemplo imaginado siguen aparte.';
 return result(changed?'recuento':'dato',msg)
}
function handle(input){
 var raw=input.q||'',t=norm(raw),s=input.state||{},p=s.profile||blank(),prev=s.prompt;
 if(!valid(p))throw Error('Perfil de aprendizaje no válido');
 s.profile=p;
 function say(action,msg,status){
    return {state:s,result:{action:action+'11',text:msg,status:status||'answer'}}
 }
 function examine(){
   var x=say('red',auditText(p));x.result.network11=stats(p);return x
 }
 function use(k,msg,source,cues){
   return {state:s,route:cards[k].q,key:k,prefix:msg,source:source,cues:cues||[]}
 }
 function pass(){return {state:s}}
 if(/^(?:que (?:has )?aprendi(?:ste|do)(?: hoy)?|mis conexiones|muestra (?:tu |mi )?aprendizaje|ver aprendizaje|estado del aprendizaje|como va tu aprendizaje|que errores corregiste|ver conexiones|tu aprendizaje|que has corregido)$/.test(t))return examine();
 if(t==='pausa el aprendizaje'||t==='reanuda el aprendizaje'){
   p.paused=t.charAt(0)==='p';delete s.prompt;return say('pausa',p.paused?'Pausé el repaso y las nuevas conexiones. Las anteriores siguen disponibles.':'Retomé el aprendizaje local.')
 }
 if(t==='borra mi aprendizaje'){
   s.profile=blank();s.profile.paused=p.paused;delete s.prompt;
   return say('borrado','Reinicié la red del perfil. Se conservan el catálogo y el historial de este chat.')
 }
 if(t==='deshaz la ultima correccion'||t==='deshaz el ultimo aprendizaje'){
   delete s.prompt;
   var undone=p.lessons.pop();return say('deshacer',undone?'Deshice la última corrección personal de «'+undone.ws.join(' ')+'».':'No hay correcciones personales que deshacer.')
 }
 if(/^(?:cambiemos de tema|otro tema|olvida todo|dejemos esto|nuevo)$/.test(t))return {state:{profile:p}};
 if(!t||raw.length>600||input.blocked){delete s.prompt;return pass()}
 var probe=t.match(/^(?:a que tema (?:asocias|asociarias)|con que tema (?:asocias|relacionas)|que tema (?:reconoces|identificas) en|que te sugiere|asocia) (.+)$/);
 var hypothetical=/\b(?:supongamos|imagina|imaginate|imaginari[ao]|imaginad[oa]|inventa|fictici[oa]|hipotetic[ao]|supon|fantasia|y si)\b/.test(t);
 if(!p.paused&&!probe){p.steps=Math.min(LIMIT,p.steps+BATCH);at(p.steps)}
 var ledger=s.cases||{},counter=quantities(t,ledger,/[?¿]/.test(raw));
 delete s.prompt;
 if(counter){s.cases=ledger;return {state:s,result:counter}}
 if(hypothetical||/^(?:si |supongamos |en un cuento |en el ejemplo |simula )/.test(t))return pass();
 var fix=t.match(/^(?:(?:no|perdon|te equivocaste|eso esta mal|corrijo|error|no era eso|en realidad) )*(?:me referia a|me referia al|me refiero a|me refiero al|quise decir|queria decir|hablaba de|hablaba del|lo correcto era|era|es sobre|quise preguntar por) (.+)$/);
 if(!fix&&prev&&/^no (?:era |es )?/.test(t)&&label(t.replace(/^no (?:era |es )?/,'')))fix=[t,t.replace(/^no (?:era |es )?/,'')];
 var denial=/^(?:te equivocaste|no era eso|eso esta mal|eso es incorrecto|te confundiste|ese no era el tema|te has equivocado)$/.test(t);
 if(prev&&denial){
    var removed=prev.key&&teach(p,prev.ws,'',prev.key);
    s.prompt={ws:prev.ws,key:'',wrong:prev.key||prev.wrong||''};
    return say('rechazo',(removed?'Retiré esa asociación para tu expresión. ':'')+'¿A qué tema te referías?','clarify')
 }
 var affirmed=prev&&prev.suggested&&/^(?:si|exacto|ese|si ese|ese mismo|si es ese|correcto|es ese)$/.test(t);
 if(prev&&(fix||affirmed)){
    var target=affirmed?prev.key:label(fix[1]);
    if(!target){
       s.prompt=prev;return say('aclaracion','No pude identificar un tema único. Dime «Me refería a» y el título que aparece en el índice.','clarify')
    }
    var bad=prev.key===target?'':prev.key||prev.wrong||'';
    var changed=teach(p,prev.ws,target,bad);
    var message=changed?'Aprendí a relacionar «'+prev.ws.join(' ')+'» con '+title(target)+' en tu perfil.':p.paused?'Entendí la aclaración. El aprendizaje está en pausa.':'Retomo '+title(target)+'.';
    s.prompt={ws:prev.ws,key:target};
    return use(target,message,'clarification',prev.ws)
 }
 var query=probe?probe[1]:t,ws=words(query);
 var eligible=/^(?:a ver |oye |pz |ahora |hermano |por favor |pues )*(?:explicame|dime sobre|repasemos|que significa|que era|que es|que son|quiero saber de|hablame de|hablame del|cuentame de|cuentame sobre|que sabes de|recuerdame|desarrolla|muestrame|hablemos de|volvamos a|retoma|ensename) /.test(t);
 var clean=query.replace(/^(?:a ver |oye |pz |ahora |hermano |por favor |pues )*/,'').replace(/^(?:explicame|dime sobre|repasemos|que significa|que era|que es|que son|quiero saber de|hablame de|hablame del|cuentame de|cuentame sobre|que sabes de|recuerdame|desarrolla|muestrame|hablemos de|volvamos a|retoma|ensename) /,'');
 if(!probe)ws=words(clean);
 if(!permitted(ws)||/[@#=]|:\/\/|\b(?:clave|contrasena|token|secreto|correo|celular|password|telefono|direccion)\b/i.test(raw))return pass();
 var pinned=direct[clean]||direct[clean.replace(/^(?:el |los |las |la |un |una )/,'')]||label(clean)||/^mi proyecto de |^fisica ficha /.test(clean);
 if(pinned&&!probe)return pass();
 var a=association(p,ws);
 if(a.mode==='personal'&&(probe||eligible||same(words(t),ws)&&ws.length<=5&&t===ws.join(' '))){
   s.prompt={ws:ws,key:a.key};
   return use(a.key,'Por tus aclaraciones, lo relaciono con '+title(a.key)+'.','personal',a.cues)
 }
 if(probe){
   var high=a.key&&a.solid;
   s.prompt={ws:ws,key:high?a.key:'',suggested:!!high};
   var res=high?say('propuesta','Mi mejor pista es '+title(a.key)+' por «'+a.cues.join('», «')+'». ¿Era ese el tema?','clarify'):
     say('duda','No tengo pistas suficientes para asignarle un tema. Puedes aclararlo con «Me refería a…».','clarify');
   res.result.association11={target:high?a.key:'',source:a.mode};return res
 }
 if(eligible&&!/(\bmi proyecto\b|\bel ejemplo\b|\bde nuevo\b|\bel anterior\b|\bmas simple\b)/.test(t)){
    s.prompt={ws:ws,key:''};
    if(a.mode==='rejected'||a.mode==='uncertain')return say('duda','Tengo indicios incompatibles. ¿A qué tema te referías?','clarify');
    if(a.key&&a.solid)return {state:s,candidate:a.key,cues:a.cues}
 }
 return pass()
}
function finish(input){
 var plan=input.plan,ans=input.result||{},s=plan.state,k='';
 if(plan.route){
    k=ans.physics10&&ans.physics10.key?'f.'+ans.physics10.key:ans.meaning09&&ans.meaning09.topics&&ans.meaning09.topics.length===1?'x.'+ans.meaning09.topics[0]:'';
    if(k!==plan.key)throw Error('La ficha elegida no coincide con la respuesta');
    return {state:s,prefix:plan.prefix+'\n',association11:{target:k,source:plan.source,cues:plan.cues}}
 }
 if(s.prompt){
   if(ans.physics10&&ans.physics10.key)k='f.'+ans.physics10.key;
   if(ans.meaning09&&ans.meaning09.topics&&ans.meaning09.topics.length===1)k='x.'+ans.meaning09.topics[0];
   if(k)s.prompt.key=k;
   else if(plan.candidate&&/^(abstain|tema_nuevo06|limite06|abierta06|desconocida06|preguntar|falta|aclarar)$/.test(ans.action||'')){
     s.prompt.key=plan.candidate;s.prompt.suggested=true;
     return {state:s,result:{text:'Por «'+plan.cues.join('», «')+'» pensé en '+title(plan.candidate)+'. ¿Era ese el tema?',action:'propuesta11',status:'clarify',association11:{target:plan.candidate,source:'practice'}}}
   }
 }
 return {state:s}
}
return {handle:handle,finish:finish,blank:blank,valid:valid,stats:stats,label:label,cards:cards,
  // La edición 59 comparte el entrenador, el límite de correcciones y el
  // contraste entre etiquetas. Nunca interpreta la frase recibida como orden.
  asociar59:function(p,texto,destino,error){
    if(!valid(p)||!own(cards,destino)||(error&&!own(cards,error)))return false;
    return teach(p,words(texto),destino,error||'')
  },
  claves59:words,
  preview:function(p,q){return association(p,words(q))},reset:function(s){return {profile:s.profile||blank()}},
  probes:function(p,qs){var m=at(p.steps);return qs.map(function(q){return predict(m.net,words(q))})},
  deck:function(){return rows.map(function(row){return row.q})}}
}
function makeReverse11(c6,c7,c8,c9,c10){
'use strict';
var old=makeReverse10(c6,c7,c8,c9,c10),learn=makeAprende11(c9,c10);
return {topics:old.topics,science:old.science,learn:learn,answer:function(input){
 var s=input.state||{},plan=learn.handle({q:input.q,state:s.adaptive11||{},blocked:s.listening||s.proposed});
 s.adaptive11=plan.state;
 if(plan.result)return {state:s,result:plan.result,route:'adaptive'};
 var r=old.answer({q:plan.route||input.q,state:s}),a=r.result;
 var out=learn.finish({plan:plan,result:a});r.state.adaptive11=out.state;
 if(out.result)r.result=out.result;
 if(out.prefix){a.text=out.prefix+a.text;a.association11=out.association11}
 if(a.action==='identidad06')a.text=a.text.replace('Conversación 10','Conversación 11');
 return r
}}
}

export {makeReverse11,makeAprende11};
