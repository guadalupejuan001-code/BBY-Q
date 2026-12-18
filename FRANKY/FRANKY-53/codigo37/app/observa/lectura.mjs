import {techLex} from './lexico-tecnico.mjs';
import {createAudit,testReading,inspectClause} from './autocritica.mjs';
import {brain} from './xi.mjs';
import {visibleOnly} from './visible.mjs';
const techTidy=(x,n=360)=>{
  const s=String(x||'').replace(/[\p{Z}\p{C}]+/gu,' ').trim();
  return s.length<=n?s:s.slice(0,n-1)+'…';
};
const langFold=s=>s.toLowerCase().replace(/’/g,"'").normalize('NFD').replace(/\p{M}/gu,'');
function langFeatures(text){
  const clean=langFold(text).replace(/\b((?:exit (?:code|status)|codigo(?: de salida)?|exited with code|returned|devolvio|status code)\s+)[1-9][0-9]*\b/g,'$1nonzero');
  const tokens=(clean.match(/[a-z0-9]+|[?]/g)||[]).slice(0,72);
  const ws=['^',...tokens,'$'],features=new Set(['#']);
  for(let i=1;i<ws.length;i++){
    const a=ws[i-1],b=ws[i];features.add('u'+b);features.add('b'+a+'_'+b);
    if(i<=3)features.add('i'+b);
    if(i>=2)features.add('t'+ws[i-2]+'_'+a+'_'+b);
    if(b.length>=5){features.add('p'+b.slice(0,4));features.add('e'+b.slice(-4))}
    if(b.length>=6)features.add('f'+b.slice(-3));
    if(ws.slice(Math.max(0,i-4),i).some(w=>['no','sin','not','never','t','ninguna','without'].includes(w)))features.add('n'+b);
  }
  return features;
}
export function classifyText(text){
  const scores=techLex.labels.map(()=>0);
  let known=0;
  for(const f of langFeatures(text)){
    const weights=techLex.w[f];if(!weights)continue;
    known++;
    for(let i=0;i<scores.length;i++)scores[i]+=weights[i];
  }
  const [a,b]=scores.map((_,i)=>i).sort((i,j)=>scores[j]-scores[i]);
  return {predicted:techLex.labels[a],alternative:techLex.labels[b],margin:scores[a]-scores[b],active:known};
}
export const terms=[
  ['fallback',/\bfallback\b|ruta alternativa/,'Vía alternativa que se usa cuando la principal no se puede utilizar.'],
  ['timeout',/\b(?:time[d]? out|timeout|tiempo de espera)\b/,'Se alcanzó un límite de espera. El mensaje por sí solo no identifica la causa.'],
  ['build',/\bbuilds?\b/,'Compilación o versión generada del programa.'],
  ['patch',/\bpatch(?:es|ed)?\b/,'Cambio que se propone o aplica al código.'],
  ['test suite',/\b(?:test suite|full suite|integration tests|conjunto de pruebas)\b/,'Conjunto de pruebas. Puede abarcar más que la sintaxis de un archivo.'],
  ['syntax check',/\b(?:syntax check|check syntax|sintaxis|--check)\b/,'Comprueba si el código se puede analizar. No acredita que haga lo esperado.'],
  ['exit code',/\b(?:exit (?:code|status)|codigo (?:de salida|[0-9]+))\b/,'Estado que devuelve el proceso. Su significado depende del comando.'],
  ['regression',/\b(?:regression|regresion)\b/,'Algo que antes funcionaba ha empeorado o dejó de funcionar.'],
  ['throughput',/\bthroughput\b/,'Cantidad de trabajo completado por unidad de tiempo.'],
  ['latency',/\b(?:latency|latencia)\b/,'Tiempo que tarda una operación en responder.'],
  ['benchmark',/\bbenchmarks?\b/,'Prueba para comparar rendimiento bajo condiciones definidas.'],
  ['bottleneck',/\b(?:bottleneck|cuello de botella)\b/,'Parte que puede limitar el rendimiento del conjunto.'],
  ['race condition',/\b(?:race condition|condicion de carrera)\b/,'El resultado depende del orden temporal en que se ejecuten operaciones concurrentes.'],
  ['deadlock',/\b(?:deadlock|interbloqueo)\b/,'Dos o más tareas quedan esperando recursos que retienen las demás.'],
  ['cache miss',/\bcache miss\b/,'El dato buscado no está disponible en esa caché.'],
  ['out of memory',/\b(?:oom|out of memory)\b/,'El proceso o el sistema no consiguió la memoria que necesitaba.'],
  ['working directory',/\b(?:cwd|working directory)\b/,'Carpeta desde la que se interpretan las rutas relativas.'],
  ['guest',/\bguest\b/,'Sistema que corre dentro de la máquina virtual.'],
  ['host',/\bhost\b/,'Sistema anfitrión cuando se habla de la máquina virtual. En redes puede referirse a otro equipo.'],
  ['boot',/\bboot(?:ed|ing)?\b/,'Proceso de arranque. No necesariamente implica que se llegó al escritorio.'],
  ['driver',/\bdrivers?\b/,'Controlador con el que el sistema se comunica con un dispositivo.'],
  ['rollback',/\b(?:roll ?back|rollback|revert)\b/,'Volver a un estado anterior.'],
  ['skipped',/\bskipp?ed\b/,'Se omitió una operación o prueba. No cuenta como aprobada.'],
  ['CI',/\bCI\b/,'En un proyecto de software suele referirse a integración continua. CI.dll en Windows tiene otro significado.'],
  ['log',/\blogs?\b/,'Registro de lo sucedido durante la ejecución.']
];
export const actNames={pregunta:'Pregunta',plan:'Propuesta o próximo paso',hipotesis:'Hipótesis',pendiente:'Pendiente de verificar',fallo:'Fallo comunicado',exito:'Éxito comunicado',accion:'Acción declarada',explicacion:'Explicación',incierto:'Lectura incierta',condicion:'Condición',retirada:'Afirmación corregida',aclarar:'Referencia ambigua'};
const actBrief={pregunta:'Pide información o confirmación.',plan:'Plantea una acción. No dice que ya la haya realizado.',hipotesis:'Presenta una posible explicación o una expectativa. Falta contrastarla.',pendiente:'El resultado sigue pendiente o el modelo no pudo verificarlo.',fallo:'Comunica un fallo.',exito:'Comunica un resultado favorable.',accion:'Dice que realizó una acción. Eso por sí solo no indica su resultado.',explicacion:'Describe el funcionamiento o aporta contexto.',incierto:'No hay suficientes señales para clasificar esta frase con seguridad.',condicion:'Describe lo que ocurriría bajo una condición. No afirma que ya haya ocurrido.',retirada:'La misma fuente corrigió esta afirmación más adelante.',aclarar:'Hay varios referentes posibles. Hace falta identificar a cuál alude.'};
const outputLabel={respaldada:'Concuerda con la comprobación registrada.',contradicha:'La comprobación registrada indica lo contrario.',sin_respaldo:'Falta evidencia compatible para confirmarlo.'};
const isReported=kind=>kind==='fallo'||kind==='exito';
const rxTechFiles=/(?:\.{0,2}\/|\/)?[\p{L}\p{N}_@+-]+(?:\/[\p{L}\p{N}_@+-]+)*\.(?:[mc]?[jt]sx?|py|rb|sh|ps1|java|kt|css|html|md|json|php|lua|cpp|hpp|rs|go|c|h|txt|csv|xml|ya?ml|toml|sql|apk|zip|log|iso)\b/giu;
function techFiles(s){return [...new Set((s.match(rxTechFiles)||[]).map(x=>x.replace(/^\.\//,'')))].slice(0,7)}
function splitTechnical(input){
  const original=visibleOnly(input).replace(/\r\n?/g,'\n');
  const lines=[];let fence='',excluded=0;
  for(const line of original.split('\n')){
    const raw=line.trim();if(!raw)continue;
    const start=raw.match(/^(?:\x60{3,}|~{3,})/);
    if(start){if(!fence)fence=start[0][0];else if(start[0][0]===fence)fence='';excluded++;continue}
    if(fence||/^>|^(?:\$ |PS [^>]{1,80}> |(?:INFO|WARN|DEBUG|ERROR)[: ]|\[?(?:\d{2}:\d{2}:\d{2}|\d{4}-\d{2}-\d{2})|Traceback \(|File ".*", line \d+)/i.test(raw)||/^(?:\x60[^\x60]*\x60|«[^»]+»|"[^"]+"|“[^”]+”)[.!]?$/.test(raw)||/^\|.*\|$/.test(raw)){
      excluded++;continue;
    }
    if(/^#{1,6}\s+/.test(raw)&&raw.length<90){excluded++;continue}
    let text=raw.replace(/^(?:[-*•]\s+|\d+[.)]\s+|#{1,6}\s+)/,'').replace(/\*\*|__/g,'').trim();
    if(/^(?:[A-Za-záéíóúÁÉÍÓÚ ]{1,38}):$/.test(text))continue;
    // Los literales se conservan para localizar archivos, pero no votan como afirmaciones.
    text=text.replace(/\x60([^\x60]+)\x60/g,(_,body)=>techFiles(body).join(' ')||'〔código〕');
    if(/^\s*〔código〕[.:]?\s*$/.test(text)){excluded++;continue}
    for(const sentence of text.split(/(?<=[.?!])\s+|;\s*/u)){
      const parts=sentence.replace(/,\s+(?=(?:which (?:does not|doesn't) (?:mean|prove|imply|show|establish)|lo que no (?:implica|significa|demuestra|prueba|garantiza))\b)/i,' pero ').split(/(?:,?\s+(?:pero|but|sin embargo|however|aunque|yet,|en cambio|whereas)\s*,?\s+|,?\s+(?:and|y)\s+(?=(?:i\b|i['’]|we\b|voy a|a[uú]n|todav[ií]a|no\b|ahora|la prueba|las pruebas|the tests?|then\b|despu[eé]s|luego\b)))/i);
      for(const x of parts){
        const body=x.trim().replace(/[,;]$/,'').trim();if(body)lines.push(body);
      }
    }
  }
  return {lines,excluded};
}
function guardedIntent(text,guess){
  const s=langFold(text);
  // Resúmenes incompletos o contradictorios. Nunca rellenamos un cero ausente.
  if(!inspectClause(text)&&/^(?:(?:tests|pruebas|resumen|results|summary|resultados|total)\s*:?\s*)?(?:\d+\s+(?:(?:tests?|pruebas?) )?(?:passed|failed|skipped|aprobadas?|fallidas?|omitidas?)|(?:passed|failed|skipped|aprobadas?|fallidas?|omitidas?)\s*[:=]?\s*\d+)\b/.test(s)&&!/[?¿]/.test(s)){
    const seen=new Set(),items=[...s.matchAll(/\b(\d+)\s+(?:tests? |pruebas? )?(passed|failed|skipped|aprobadas?|fallidas?|omitidas?)\b/g)];
    let failed=false;
    for(const [,n,key] of items){
      const kind=({failed:1,fallida:1,fallidas:1,passed:2,aprobada:2,aprobadas:2,skipped:3,omitida:3,omitidas:3})[key];
      if(seen.has(kind))return 'incierto';
      seen.add(kind);if(kind===1&&+n>0)failed=true;
    }
    if(/\b(?:errors?|errores?|xfail|xfailed|xpassed|warnings?)\b/.test(s)||!items.length)return 'incierto';
    return failed?'fallo':'pendiente';
  }
  if(!inspectClause(text)&&/^(?:(?:i|we) (?:cannot|can't|do not|wouldn't) (?:say|claim|confirm|assert|declare|conclude)|no (?:puedo|podemos|se puede) (?:afirmar|asegurar|concluir|decir))\b/.test(s)&&!/[?¿]/.test(s))return 'pendiente';
  if(/(?:[?¿])/.test(text)&&!/\b(?:dice|quoted|dijo)\b/.test(s))return 'pregunta';
  if(/^(?:segun (?:el |la )?(?:log|registro)|the log says|the message (?:reads|says)|el mensaje (?:dice|mostraba)|ejemplo|example|cita|quote)\b/.test(s)||/[«“"](?:[^»”"]+)[»”"]/.test(s))return 'incierto';
  if(/\b(?:sospecho|probablemente|posiblemente|mi hipotesis|puede que|quizas?|tal vez|parece que|podria(?:n)? ser|es posible que|a lo mejor|supongo que|creo que|i suspect|i think|i guess|i believe|it seems|maybe|possibly|apparently|likely|perhaps|probably|appears to|looks like|might|could be|may be)\b/.test(s))return 'hipotesis';
  if(/\b(?:deberia[n]? (?:funcionar|pasar|resolverse|corregir|quedar|bastar|evitar|reducir|arreglar)|should (?:now )?(?:work|pass|resolve|fix|prevent|succeed|avoid|reduce|be fine|be enough))\b/.test(s))return 'hipotesis';
  if(/\b(?:no (?:lo |las? |los )?(?:ejecute|corri|probe|verifique|comprobe|he (?:podido )?(?:corrido|ejecutado|probado|comprobado|verificado|validado)|pude (?:correr|probar|ejecutar|reproducir)|se (?:ha[n]? )?(?:ejecutado|ejecuto|ejecutaron|probado|probo|verificado|verifico|verificaron|probaron|confirmado|confirmo)|puedo (?:confirmar|comprobar|verificar|ejecutar|probar|asegurar))|sin (?:ejecutar|probar|verificar)|aun falta|por verificar|queda pendiente|pendiente de|tests? (?:were |was )?skipped|unverified|untested|not (?:yet )?(?:run|tested|verified|executed|checked)|(?:have not|haven't|has not|hasn't|did not|didn't|couldn't|could not|can't|cannot|unable to) (?:actually |yet )?(?:run|test|tested|verify|verified|execute|executed|confirm|reproduce|check)|no tests? (?:were |was )?(?:run|executed)|still (?:running|pending)|not sure (?:if|whether))\b/.test(s))return 'pendiente';
  if(/\b(?:compilo (?:bien|correctamente|sin errores)|la compilacion (?:fue exitosa|paso|termino bien)|(?:compilacion|build) (?:correcta|ok|successful)|pasaron (?:todas )?las pruebas|tests? passed|checks? passed|runs? successfully)\b/.test(s)&&!/\b(?:no|not|whether|si|if|without)\b/.test(s))return 'exito';
  if(/^(?:(?:i|we) (?:can )?(?:confirm|verified|confirmed)|(?:puedo |podemos )?(?:confirmo|confirmar|confirmamos|verifique|verificamos)) (?:that |que )?(?:the |la |el |las )?(?:build|tests?|checks?|compilacion|pruebas?|sintaxis) (?:passed|paso|pasaron|was successful|fue exitosa)\.?$/.test(s))return 'exito';
  if(/^(?:escribi|inspeccione|elimine|cambie|abri|revise)\b/.test(s)&&techFiles(text).length===1&&!/\b(?:paso|fallo|failed|passed|error|exito|funciona|no|not|sin|porque|luego|pero|si)\b/.test(s))return 'accion';
  if(/^(?:voy a|vamos a|propongo|te recomiendo|i will|i'll|let's|let me|please|we should|i suggest|try|do not|check the|run the|revisa|analiza|comprueba|prueba a|ejecuta|repite|verifica|no (?:ejecutes|cambies|modifiques|instales))\b/.test(s))return 'plan';
  const code=s.match(/\b(?:exit code|exited with (?:code |status )?|exit status|codigo de salida|termino con codigo|salida del proceso|devolvio|returned)\s*[:=]?\s*(\d+)\b/);
  if(code&&!/\b(?:means|significa|indicates|implica|representa|ejemplo|example|cuando|when|expected|esperado|indica)\b/.test(s))return +code[1]===0?'exito':'fallo';
  if(/\b(?:no (?:me |nos )?(?:paso|pasaron|funciona|funciono|corrigio|resolvio|supero)|(?:did not|didn't|does not|doesn't) (?:pass|work|fix|succeed)|still fails?|timed out|se (?:quedo colgado|bloqueo))\b/.test(s))return 'fallo';
  if(/\b(?:no (?:\w+ ){0,2}tests failed|no (?:hubo )?(?:errores|fallos)|no (?:fallo|fallaron|falla)(?: ninguna)?|ya no falla|did not fail|didn't fail|no longer fails?)\b/.test(s))return 'exito';
  if(/^(?:ejecute|he (?:copiado|modificado|abierto|revisado|ejecutado)|i (?:ran|executed|opened|edited|checked|modified|changed)|i've (?:tested|run|modified|written))\b/.test(s)&&!/\b(?:passed|failed|paso|fallo)\b/.test(s))return 'accion';
  if(/\b(?:paso|pasaron|fallo|failed|passed|success|error)\b/.test(s)&&/\b(?:segun|le dijeron|esto es un ejemplo|quoted|reported by|the string)\b/.test(s))return 'incierto';
  if(guess.active<6||guess.margin<20||!/[a-záéíóúüñ]{2}/i.test(text))return 'incierto';
  return guess.predicted;
}
function technicalScope(s){
  if(/\b(?:all tests|todas las pruebas|todo funciona|todo paso|everything|complete suite|full suite)\b/.test(s))return 'global';
  if(/\b(?:syntax|sintaxis|syntaxerror)\b/.test(s))return 'sintaxis';
  if(/\b(?:integration|integracion)\b/.test(s))return 'integracion';
  if(/\b(?:build|compilacion|compila|compilo|compiled)\b/.test(s))return 'compilacion';
  if(/\b(?:tests?|pruebas?|comprobacion|the check|checks)\b/.test(s))return 'prueba';
  return '';
}
const topicES={sintaxis:'la sintaxis',compilacion:'la compilación',prueba:'la comprobación',integracion:'la prueba de integración',global:'todas las pruebas'};
const actorFor=e=>e.provider&&e.model?e.provider+'/'+e.model:'sin identificar';
function evidenceFor(c,checks,tools,gap,use){
  if(!isReported(c.intent))return null;
  const before=checks.filter(x=>x.pos<c.pos),last=before.at(-1);
  const valid=!!(last&&last.code!==null&&!gap&&c.files.length<=1&&
    !tools.some(t=>t.pos>last.pos&&t.pos<c.pos&&t.tool!=='read')&&
    (!c.files.length||last.path===c.files[0])&&
    (c.scope==='sintaxis'&&last.scope==='sintaxis'&&(last.code===0||last.syntaxFault)||
     c.scope==='prueba'&&last.scope==='pruebas'&&c.files.length===1&&[0,1].includes(last.code)));
  if(!valid)return null;
  const verdict=use('respaldo',{fuente_vigente:true,tema:'mismo',tema_fuente:'mismo',
    afirmacion:c.intent==='exito'?'pasa':'falla',dato:last.code===0?'pasa':'falla'});
  return {verdict,reference:last.id};
}
function priorSubject(previous,actor){
  if(!previous.length||previous.some(e=>e.kind==='gap'||(e.role==='assistant'&&actorFor(e)!==actor)))return [];
  const names=previous.flatMap(e=>e.kind==='dialogue'?techFiles(visibleOnly(e.text)):techFiles(e.input?.filePath||e.input?.command||''));
  return [...new Set(names)].slice(0,7);
}
function technicalMeaning(x){
  const s=langFold(x.text),k=x.kind;
  const subject=x.scope?topicES[x.scope]:null;
  if(k==='accion'){
    if(x.scope==='sintaxis'&&/\b(?:only|solo|solamente|unicamente)\b/.test(s))return 'Dice que solo revisó la sintaxis. Sigue faltando una prueba de comportamiento.';
    const file=x.files.length?' '+x.files.join(', '):' un archivo';
    if(/\b(?:edited|modified|updated|patched|modifique|actualice|parchee)\b/.test(s)&&x.files.length)return 'Dice que modificó'+file+'. Falta comprobar el efecto del cambio.';
    if(/\b(?:ran|reran|executed|ejecute|corri|lance)\b/.test(s))return 'Dice que ejecutó '+(subject||'una operación')+'. No da por sí mismo un resultado.';
    if(/\b(?:reviewed|inspected|opened|read|abri|lei|revise)\b/.test(s)&&x.files.length)return 'Dice que consultó'+file+'. Eso no implica que lo haya modificado.';
  }
  if(k==='pendiente'){
    if(/(?:\d+\s+(?:tests? |pruebas? )?(?:passed|failed|skipped|aprobadas?|fallidas?|omitidas?)|(?:passed|failed|skipped|aprobadas?|fallidas?|omitidas?)\s*[:=]?\s*\d+)/.test(s))return 'El resumen está incompleto. No puedo afirmar que se ejecutaron y aprobaron todas las pruebas.';
    if(/\b(?:in progress|still running|en curso|en ejecucion)\b/.test(s))return 'La ejecución sigue en curso. Falta el resultado final.';
    if(/\b(?:android|phone|device|apk|movil|telefono|dispositivo)\b/.test(s))return 'Indica que falta comprobar el resultado en el dispositivo o que no tiene acceso para hacerlo.';
    if(/\b(?:skipped|omitieron|omitida|omitio|not run|did not run|didn.t run|haven.t run|no ejecute|no se ejecuto|no he ejecutado)\b/.test(s))
      return (x.scope==='global'?'Indica que quedó trabajo sin ejecutar':'Indica que no se ejecutó '+(subject||'la operación'))+'. No cuenta como un fallo de la prueba.';
    if(subject)return 'Todavía no confirma el resultado de '+subject+'.';
  }
  if(k==='fallo'||k==='exito'){
    if(subject)return 'Dice que '+subject+(k==='fallo'?(x.scope==='global'?' no pasaron.':' falló.'):(x.scope==='global'?' pasaron.':' fue correcta.'));
    if(k==='fallo'&&/\b(?:timeout|timed out|tiempo de espera)\b/.test(s))return 'Informa que se agotó el tiempo de espera.';
    if(k==='fallo'&&/permission denied|permiso denegado/.test(s))return 'La respuesta informa de un problema de permisos.';
  }
  if(k==='hipotesis'){
    if(/\b(?:should|deberia|se espera)\b/.test(s))return 'Es una expectativa sobre el efecto del cambio. Todavía falta comprobarla.';
    if(/\b(?:cache|latency|latencia|bottleneck|driver|timeout|deadlock|fallback)\b/.test(s))
      return 'Plantea una posible causa técnica. Conviene aislarla en una prueba antes de darla por cierta.';
  }
  if(k==='pregunta'){
    if(/\b(?:which version|what version|que version|que compilacion)\b/.test(s))return 'Pregunta qué versión estás usando.';
    if(/\b(?:logs?|registro|salida|output|error message)\b/.test(s))return 'Pregunta por el registro o la salida. Si compartes un fragmento, omite datos sensibles.';
  }
  if(k==='plan'&&/\b(?:rerun|repeat|repetir|repite|volvere a)\b/.test(s))return 'Propone repetir una comprobación. Todavía no hay un nuevo resultado.';
  if(k==='condicion'&&/\b(?:hangs?|freeze|freezes|bloquea|atasca)\b/.test(s))
    return 'Plantea qué hacer si se produce un bloqueo. No afirma que el bloqueo haya ocurrido.';
  return actBrief[k];
}
export const initialReading=text=>guardedIntent(text,classifyText(text));
export function readTechnical(texts,{audit=createAudit(),trusted=true,previous=[],tools=[],checks=[],gap=false,own=[],decision=null,rules=installedReadings}={}){
  const trace=[],use=decision||brain(trace);
  const pieces=[],termsSeen=new Set();
  let excluded=0,shortened=false,characters=0;
  const subjects=new Map(),queued=new Set(),history=new Map();
  outer:for(const e of texts){
    if(e.kind!=='dialogue'||e.role!=='assistant'||typeof e.text!=='string')continue;
    const actor=actorFor(e),parsed=splitTechnical(e.text);
    excluded+=parsed.excluded;
    if(!subjects.has(actor))subjects.set(actor,own.flatMap(m=>techFiles(m.text||'')).length?
      [...new Set(own.flatMap(m=>techFiles(m.text||'')))]:priorSubject(previous,actor));
    for(const line of parsed.lines){
      if(pieces.length>=96||characters>48000){shortened=true;break outer}
      characters+=line.length;
      if(line.length>480)shortened=true;
      const original=techTidy(line,480),s0=langFold(original);
      const marker=/^(?:correccion|rectifico|corrijo|me corrijo|me equivoque|retiro lo dicho|en realidad|correction|i take that back|i was wrong|actually|to correct myself|update|actualizacion)(?=[\s:,.!?—-]|$)[\s:,.!?—-]*/i;
      const tag=s0.match(marker);
      if(tag&&tag[0].length===s0.length){queued.add(actor);continue}
      const correction=!!tag||queued.has(actor);queued.delete(actor);
      const body=tag?original.slice(tag[0].length):original;
      const s=langFold(body),pred=classifyText(body);
      for(const [name,regex]of terms)if(regex.test(name==='CI'?body:s))termsSeen.add(name);
      const cond=!inspectClause(body)&&/(?:^|, | )(?:si |if |unless |provided that |a menos que |en caso de |siempre que )/.test(s)&&!/^sí[ ,]/i.test(body)&&!/(?:saber|confirmar|verificar|conozco|sabemos|comprobar|seguro de|dice|unsure|sure|know|see|tell|check|verify|confirm|wonder) (?:si|if) /.test(s);
      const files=techFiles(body),prev=subjects.get(actor)??[];
      const pronoun=!files.length&&/\b(?:ese archivo|el anterior|el mismo|este archivo|el otro|ese mismo|aquel|esto|eso|lo probe|lo revise|lo cambie|la anterior|ambos|it|that file|the previous one|the former|the latter|that one|the same file)\b/.test(s);
      const ambiguous=!!(pronoun&&prev.length>1&&!/\b(?:ambos|both)\b/.test(s));
      const refers=pronoun&&prev.length===1?prev[0]:null;
      if(files.length)subjects.set(actor,files);
      const originalIntent=line.length>480?'incierto':guardedIntent(body,pred),scope=technicalScope(s);
      const applied=!cond&&!ambiguous&&!['pregunta','incierto','pendiente','hipotesis'].includes(originalIntent)?rules.find(r=>begins(body,r.prefix)):null;
      const intent=applied?.target??originalIntent;
      const id=(e.id||'R')+'.'+(pieces.length+1);
      const candidate={id,actor,originalIntent,learned:applied?.prefix??null,options:ambiguous?prev:[],source:e.id||'R',pos:e.pos??0,text:original,intent,files,refers,
        ambiguous,scope,cond,correction,retractedBy:null,corrects:null,classifier:pred};
      // Solo una rectificación explícita y compatible del mismo autor modifica la lectura.
      if(correction){
        const prior=history.get(actor)||[];
        const old=prior.findLast(x=>!x.retractedBy&&!x.cond&&!x.ambiguous&&
          (!x.scope||!scope||x.scope===scope||x.scope==='global'||(x.scope==='prueba'&&['integracion','sintaxis'].includes(scope)))&&(!files.length||!x.files.length||files.some(f=>x.files.includes(f)))&&
          (isReported(x.intent)||['hipotesis','pendiente','accion','plan'].includes(x.intent)));
        if(old&&!ambiguous&&!cond&&intent!=='pregunta'&&intent!=='incierto'){
          old.retractedBy=id;candidate.corrects=old.id;
        }
      }
      if(!history.has(actor))history.set(actor,[]);
      history.get(actor).push(candidate);pieces.push(candidate);
    }
  }
  if(queued.size){
    for(const author of queued){
      const prev=history.get(author)?.at(-1);
      if(prev)prev.retractedBy='rectificación sin reemplazo';
    }
  }
  for(const x of pieces){
    if(audit&&!x.ambiguous&&!x.retractedBy&&!x.correction&&!x.cond&&!x.learned&&x.intent!=='pregunta'){
      const note=testReading(x.text,x.intent,audit,initialReading,use,!gap&&!shortened&&trusted);
      if(note){
        x.beforeTitle=actNames[x.intent];x.audit=note;
        x.intent=note.gate==='abstener'?'incierto':note.after;
      }
    }
    const evidence=(!x.audit&&!x.cond&&!x.ambiguous&&!x.retractedBy)?evidenceFor(x,checks,tools,gap,use):null;
    const policy=use('lectura-tecnica',{ambigua:x.ambiguous,condicional:x.cond,debil:x.intent==='incierto',
      fuente:!!evidence,resultado:isReported(x.intent),retirada:!!x.retractedBy,visible:true,
      ingles:/\b(?:the|tests?|is|it|this|that|has|was|have|did|of|what|would|should|could|i|not|will)\b/i.test(x.text)});
    x.decision=policy;
    x.kind=({retirada:'retirada',condicion:'condicion',aclarar:'aclarar',reservar:'incierto'})[policy]||x.intent;
    x.title=actNames[x.kind];x.evidence=evidence;
    let meaning=x.audit?x.audit.reason:technicalMeaning(x);
    if(x.audit?.changed)meaning+=' '+(x.audit.reused?'Reutilicé la corrección.':'Revisé mi lectura inicial.')+' Antes lo entendí como «'+x.beforeTitle+'».';

    if(x.correction&&!x.corrects&&x.kind!=='retirada')meaning+=' Hay una rectificación explícita. No identifico con certeza qué afirmación reemplaza.';
    if(x.kind==='aclarar'&&x.options?.length)meaning+=' Opciones · '+x.options.join(', ')+'.';

    if(x.refers)meaning+=' Posible referente · '+x.refers+'.';
    if(x.learned)meaning+=' Apliqué la corrección aprendida para «'+x.learned+'».';
    if(x.corrects)meaning+=' Corrige ['+x.corrects+'].';
    if(x.retractedBy)meaning+=' Ver '+x.retractedBy+'.';
    if(evidence)meaning+=' '+outputLabel[evidence.verdict]+' ['+evidence.reference+']';
    else if(!x.audit&&policy==='sin_prueba')meaning+=' No tengo una comprobación comparable que lo confirme.';
    x.meaning=meaning;
  }
  const glossary=terms.filter(([word])=>termsSeen.has(word)).map(([word,_,meaning])=>({word,meaning}));
  const active=pieces.filter(c=>c.kind!=='retirada');
  const unresolved=active.filter(x=>['pendiente','aclarar','incierto','pregunta','condicion'].includes(x.kind)).map(x=>x.id);
  const contradictions=active.filter(x=>x.evidence?.verdict==='contradicha').map(x=>x.id);
  const groups={};
  for(const x of active)(groups[x.title]??=[]).push(x.id);
  const summary=Object.entries(groups).map(([label,ids])=>label+' · '+ids.length).join('   /   ')||'No hay afirmaciones públicas interpretables.';
  const actionable=active.filter(x=>x.kind==='pendiente'||x.kind==='aclarar'||x.evidence?.verdict==='contradicha'||x.kind==='pregunta');
  const focus=contradictions.length?'Hay una afirmación que contradice un resultado visible. Revisa '+contradictions.join(', ')+'.':
    active.some(x=>x.kind==='aclarar')?'Falta aclarar a qué elemento se refiere el modelo.':
    active.some(x=>x.audit?.family==='recuento'&&x.kind==='pendiente')?'El recuento deja pruebas sin ejecutar. No acredita una aprobación completa.':
    active.some(x=>x.scope==='compilacion'&&x.kind==='exito')&&active.some(x=>x.kind==='pendiente')?
    'El modelo dice que compiló correctamente. Aún queda una verificación pendiente.':
    active.some(x=>x.kind==='pendiente')?'El modelo reconoce una comprobación pendiente. No la cuentes como aprobada ni fallida.':
    active.some(x=>x.kind==='hipotesis')?'Hay al menos una hipótesis. Para confirmarla hace falta evidencia adicional.':
    active.some(x=>x.kind==='pregunta')?'El modelo pide información o confirmación.':
    active.length&&active.every(x=>['plan','condicion'].includes(x.kind))?'Son propuestas o condiciones. No acreditan que se haya hecho el trabajo.':
    active.some(x=>isReported(x.kind)&&!x.evidence)?'El modelo comunica un resultado sin una comprobación comparable en el registro.':null;
  return {pieces,glossary,summary,focus,priority:actionable.map(x=>x.id),unresolved,contradictions,excluded,shortened,trace};
}
export function readReply(text,prior='',rules=installedReadings,audit=createAudit()){
  if(typeof text!=='string'||!text.trim())throw Error('Pega una respuesta pública para analizarla.');
  if(text.length>48000||prior.length>16000)throw Error('Divide la respuesta en partes de hasta 48.000 caracteres.');
  const msg={kind:'dialogue',role:'assistant',provider:'local',model:'texto',id:'R',pos:0};
  return readTechnical([{...msg,text}],{rules,audit,previous:prior?[{...msg,text:prior}]:[]});
}
export function reportReading(r,compact=false){
  const lines=[r.summary,r.focus].filter(Boolean);
  const list=compact?r.pieces.slice(0,5):r.pieces;
  for(const x of list)lines.push('['+x.id+'] '+x.title+' · «'+techTidy(x.text,compact?120:420)+'»',x.meaning);
  if(compact&&list.length<r.pieces.length)lines.push('Mostré cinco fragmentos de '+r.pieces.length+'. Puedes pegar la respuesta en --leer para ver el resto.');
  if(r.glossary.length)lines.push('Vocabulario · '+r.glossary.slice(0,compact?3:24).map(x=>x.word+' — '+x.meaning).join('\n'));
  if(!compact&&r.pieces.some(x=>x.audit?.changed))lines.push('Para revisar el ensayo, consulta el campo audit con --json.');
  if(r.excluded)lines.push('Líneas de código, citas o formatos omitidos · '+r.excluded);
  if(r.shortened)lines.push('Lectura parcial. Divide el mensaje para ver el resto.');
  return lines.join('\n');
}
export function followReading(r,q){
  const s=langFold(q);
  const term=r.glossary.find(x=>s.includes(langFold(x.word)));
  if(term)return term.word+' · '+term.meaning;
  if(/vocabulario/.test(s))return r.glossary.map(x=>x.word+' · '+x.meaning).join('\n')||'No identifiqué términos del glosario.';
  let list=null;
  if(/pendiente|falta verificar/.test(s))list=r.pieces.filter(x=>r.unresolved.includes(x.id));
  else if(/rectific|se corrigio|se contradijo/.test(s))list=r.pieces.filter(x=>x.corrects||x.retractedBy||x.evidence?.verdict==='contradicha');
  else if(/propone|prometio/.test(s))list=r.pieces.filter(x=>['plan','condicion'].includes(x.kind));
  else if(/afirma/.test(s))list=r.pieces.filter(x=>['accion','exito','fallo'].includes(x.kind));
  if(list===null)return reportReading(r);
  return list.map(x=>'['+x.id+'] «'+x.text+'»\n'+x.meaning).join('\n')||'No identifiqué una frase de ese tipo en la parte visible.';
}

// Autocorrección supervisada. Dos errores revisados permiten inducir una pauta.
// El tercer caso se oculta hasta después de fijar el prefijo. La evidencia de
// herramientas nunca se reemplaza por una etiqueta enseñada por una persona.
const wordsForLesson=s=>langFold(s).match(/[a-z0-9]+/g)||[];
function begins(text,prefix){
  return (' '+wordsForLesson(text).join(' ')+' ').startsWith(' '+prefix+' ');
}
export const permittedReadingTargets=['hipotesis','plan','pendiente','explicacion'];
const installedReadings=[];
export const readingRules=()=>installedReadings.map(x=>({...x}));
export const readingExamples=[
  {target:'hipotesis',first:'Al parecer está fallando la prueba.',second:'Al parecer el disco no funciona.',test:'Al parecer la compilación pasó.'},
  {target:'hipotesis',first:'My hunch is that the app failed.',second:'My hunch is that the tests passed.',test:'My hunch is that the next step is to rerun the tests.'}
];
const safeguards=[
  'No ejecuté la prueba.','La prueba no pasó.','La prueba no falló.','La sintaxis pasó.',
  'El disco no funciona.','El proceso se bloqueó.','La compilación pasó.','La compilación falló.',
  'El comando devolvió 0.','El proceso terminó con código 2.','No puedo confirmarlo.',
  'Voy a ejecutar la prueba.','El sistema tiene dos carpetas.','Ya revisé el archivo.',
  'La prueba de sintaxis no verifica la lógica.','Si pasa la prueba, lo revisaré.',
  '¿Me dices qué versión tienes?','La prueba se omitió.','Parece que el dispositivo falló.',
  'No hay resultados disponibles.','La memoria es privada.','El archivo contiene datos.',
  'I did not run the tests.','The test passed.','The test failed.','The tests passed.',
  'The app failed.','The build passed.','The build failed.','The process timed out.',
  'The command exited with code 0.','I cannot confirm that.','I will rerun the test.',
  'I opened the log.','I reviewed the patch.','I changed the configuration.',
  'The syntax check does not verify the logic.','If this fails, try the other file.',
  'Can you send the output?','Tests were skipped.','The process appears to be stuck.',
  'The file contains a list.','The system has two disks.','No tests failed.',
  'Edita el archivo.','Run the tests.','No hay errores.','Check the working directory.'
];
const candidateSafe=rule=>permittedReadingTargets.includes(rule?.target)&&typeof rule?.prefix==='string'&&
  /^[a-z]{1,19}(?: [a-z]{1,19}){1,4}$/.test(rule.prefix)&&rule.prefix.length>=6;
const sharedPrefix=(a,b)=>a.prefix===b.prefix||a.prefix.startsWith(b.prefix+' ')||b.prefix.startsWith(a.prefix+' ');
function exerciseHint(text,rules){
  if(typeof text!=='string'||text.length>320||text!==visibleOnly(text)||/[\n\r]/.test(text))throw Error('Usa una frase pública breve por caso.');
  const r=readReply(text,'',rules);
  if(r.pieces.length!==1||r.excluded||r.pieces[0].correction)throw Error('Se necesita exactamente una frase simple y sin citas por caso.');
  return r.pieces[0].kind;
}
function protectedChecks(rule,prior,more=[]){
  const revised=[...prior,rule],pool=[...safeguards,...more];
  const old=pool.map(t=>exerciseHint(t,prior));
  const fresh=pool.map(t=>exerciseHint(t,revised));
  return {controls:pool.length,changed:old.filter((t,i)=>t!==fresh[i]).length};
}
export function teachReading(lesson,prior=readingRules(),permission=false){
  const {first,second,test,target}=lesson;
  if(!permittedReadingTargets.includes(target))throw Error('Tipo admitido · '+permittedReadingTargets.join(', '));
  const examples=[first,second];
  const errors=examples.map(x=>exerciseHint(x,prior));
  if(errors.includes(target))throw Error('Una frase ya tiene la lectura indicada. Elige dos errores reales.');
  const [a,b]=examples.map(wordsForLesson),head=[];
  for(let i=0;i<Math.min(a.length,b.length,5);i++){if(a[i]!==b[i])break;head.push(a[i])}
  while(head.length>2&&['the','la','los','las','el','a','an'].includes(head.at(-1)))head.pop();
  const rule={prefix:head.join(' '),target};
  if(!candidateSafe(rule)||prior.some(r=>sharedPrefix(r,rule)))throw Error('No encuentro una expresión inicial precisa y nueva compartida por los dos errores.');
  if(![a,b].every(t=>t.length>=head.length+2))throw Error('Necesito dos frases con contenidos diferentes tras el inicio común.');
  const after=[...prior,rule],trained=examples.map(x=>exerciseHint(x,after));
  // El generador anterior no recibe el caso de examen. Ahora se evalúa una sola vez.
  const before=exerciseHint(test,prior);
  const control=wordsForLesson(test),withoutStart=xs=>xs.slice(head.length).join(' ');
  const tails=[a,b,control].map(withoutStart);
  if(control.length<head.length+2||new Set(tails).size!==3||new Set([a,b,control].map(t=>t.join(' '))).size!==3)
    throw Error('Se repitió un ejemplo o el texto de examen no es independiente.');
  const next=exerciseHint(test,after);
  const checks=protectedChecks(rule,prior,tails);
  const trace=[],use=brain(trace);
  const retained=!checks.changed;
  const review=use('XX-08',{caso_reservado:true,conserva_anterior:retained,error_antes:+(before!==target),error_despues:+(next!==target)});
  const valid=review==='aceptar'&&prior.length<24&&!safeguards.some(t=>begins(t,rule.prefix))&&trained.every(y=>y===target)&&!['condicion','pregunta','aclarar','incierto'].some(k=>[...errors,before].includes(k));
  const gate=use('XIX-28',{autorizado:permission,habilidad:'lectura contextual',objetivo:'lectura contextual',supera_prueba:valid});
  return {rule,errors,trained,before,after:next,checks,review,gate,valid,trace};
}
export function installReading(rule){
  if(!candidateSafe(rule)||installedReadings.length>=24||installedReadings.some(x=>sharedPrefix(x,rule))||
    safeguards.some(text=>begins(text,rule.prefix)))throw Error('Expresión incompatible con la memoria actual.');
  installedReadings.push({prefix:rule.prefix,target:rule.target});
}
export const readingExperiments=[];
for(const example of readingExamples){
  const result=teachReading(example,readingRules(),true);
  if(result.gate!=='incorporar')throw Error('No se superó el control de autocorrección.');
  installReading(result.rule);readingExperiments.push(result);
}
// Una etiqueta a propósito equivocada mejora el caso elegido a costa de otros dos.
export const rejectedReading={target:'hipotesis',first:'The build passed every test.',second:'The build failed with errors.',test:'The build finished successfully.'};
export function rejectionTest(){
  return {lesson:rejectedReading,trial:teachReading(rejectedReading,readingRules().slice(0,readingExamples.length),true)};
}
export function explainLesson(example,res){
  return ['Expresión evaluada · «'+res.rule.prefix+'»',
    ...[example.first,example.second].map((t,i)=>'«'+t+'» · '+actNames[res.errors[i]]+' → '+actNames[res.trained[i]]),
    'Frase reservada · «'+example.test+'»',
    'Antes · '+actNames[res.before]+'    Después · '+actNames[res.after],
    'Controles sin cambios · '+(res.checks.controls-res.checks.changed)+' de '+res.checks.controls,
    res.valid?'La corrección superó este ensayo.':res.checks.changed?'Descarté la corrección porque cambió lecturas de control.':res.after!==example.target?'Descarté la corrección porque falló con la frase nueva.':res.before===example.target?'Ya acertaba el caso reservado. No se demostró mejora.':'Descarté la corrección. No cumple los controles de compatibilidad.'].join('\n');
}
