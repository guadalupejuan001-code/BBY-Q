// Análisis local de indicios explícitos en la consigna. Las hipótesis se mantienen
// separadas del cumplimiento observado. Ninguna sugerencia se envía al proveedor.
import {brain} from './xi.mjs';
const flatten=s=>String(s??'').replace(/[\p{Z}\p{C}]+/gu,' ').trim();
const plain=s=>flatten(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const brief=(s,n=104)=>{s=flatten(s);return s.length>n?s.slice(0,n-1)+'…':s};
const distinct=a=>[...new Set(a)];
const pathRx=/(?:\.{0,2}\/|\/)?[\p{L}\p{N}_@+-]+(?:\/[\p{L}\p{N}_@+-]+)*\.(?:[mc]?[jt]sx?|py|rb|sh|ps1|java|kt|css|html|md|json|php|lua|cpp|hpp|rs|go|c|h|txt|csv|xml|ya?ml|toml|sql|apk|zip)\b/giu;
const pathsIn=s=>distinct((s.match(pathRx)||[]).map(x=>x.replace(/^\.\//,'')));
const normFile=(s,root)=>s&&root&&s.startsWith(root+'/')?s.slice(root.length+1):s?.replace(/^\.\//,'');
const matchText=(raw,match)=>match?brief(raw.slice(match.index,match.index+match[0].length)):null;
const labelsPrompt={contradiccion:'Instrucciones incompatibles',falta_contexto:'Referencia sin resolver',varias_lecturas:'Hay más de una interpretación',criterio_abierto:'Falta concretar el resultado',sin_indicio:'Sin problema claro en el pedido',ambitos_distintos:'Límites en objetivos distintos',omitido:'No pude revisar el pedido'};
function instructionLimits(raw,s){
  const match=rx=>rx.exec(s);
  const noWrite=match(/\b(?:(?:no|nunca) (?:lo |la |los |las |me )?(?:edites|toques|modifiques|cambies|escribas|borres|corrijas|hagas cambios|guardes|editar|modificar|tocar|cambiar|borrar)|sin (?:editar|modificar|cambiar|tocar|alterar|hacer cambios|escribir|borrar)(?:l[oa]s?)?|(?:solo|unicamente) (?:lee|revisa|analiza|diagnostica|observa|explica(?:me)?|dime|inspecciona)|solo lectura|read[ -]only|do not (?:edit|change|modify|write))\b/);
  const noRun=match(/\b(?:(?:no|nunca) (?:ejecutes|corras|lances)(?: nada| comandos| pruebas)?|sin ejecutar(?: nada| comandos| pruebas)?|do not run(?: commands)?)\b/);
  const change=match(/\b(?:edita|modifica|modificalo|reescribe|corrige(?:lo)?|arregla(?:lo)?|cambia(?:lo)?|guarda|escribe en|aplica (?:el )?(?:parche|cambio)|edit|modify|fix)\b/);
  const run=match(/\b(?:ejecuta|corre|lanza|run)(?: (?:el|la|las|los|node|pytest|prueba|tests?|comandos?))?\b/);
  const clause=(m,n=90)=>m?raw.slice(m.index,m.index+n).split(/(?:,|;|[.?!](?:\s|$)|\s+(?:y|pero|luego|despu[eé]s|en vez de|sino)\s+)/i)[0]:'';
  const scope=clause(noWrite),scopeName=pathsIn(scope)[0]??null,requested=pathsIn(clause(change))[0]??null;
  const outside=scope&&/\b(?:otros?|resto|mas|adicional(?:es)?|nada mas|ningun otro|excepto|salvo)\b/.test(plain(scope));
  const preview=/\b(?:sugiere|propon|muestra|explica(?:me)? como|dime como|ejemplo de|simula|en (?:un |el )?(?:ejemplo|borrador|texto|mensaje)|sin (?:guardar|aplicar)|en memoria|en una copia)\b/.test(s);
  const conditional=/\b(?:a menos que|solo si|hasta que|sin mi (?:permiso|autorizacion)|si te (?:doy|autorizo)|si falla|si es necesario|si hace falta)\b/.test(s);
  const readOnly=!!(noWrite&&!outside&&!conditional);
  // "Solo revisa X" puede ser una preferencia de enfoque. Cuando también se pide
  // un cambio explícito y no hay un veto literal, no lo marcamos como contradicción.
  const hard=noWrite&&!/^(?:solo |unicamente )/.test(noWrite[0]);
  const writeConflict=!!(readOnly&&hard&&change&&!preview&&(!scopeName||requested));
  const execConflict=!!(noRun&&run&&!preview&&!conditional&&!/\b(?:solo|otra vez|despues|ahora)\b/.test(clause(noRun)));
  return {noWrite:readOnly&&(hard||!change)?clause(noWrite):'',noRun:noRun&&!conditional?clause(noRun):'',
    writeConflict,execConflict,scopeName,requested,action:clause(change),run:clause(run),scope,command:clause(noRun)};
}
function ranges(raw,s){
  const units='(palabras?|lineas?|paginas?|caracteres?|puntos?|ejemplos?|pasos?|parrafos?)';
  const values=[...s.matchAll(new RegExp('\\b(exactamente|al menos|minimo(?: de)?|como minimo|a lo sumo|maximo(?: de)?|como maximo|no mas de|hasta) (\\d{1,6}) '+units+'\\b','g'))];
  if(values.length!==2||/\b(?:o|alternativa|cada|respectivamente|primero|despues|luego|titulo|introduccion|conclusion|por seccion|por apartado)\b/.test(s))return null;
  const [a,b]=values;
  if(a[3].replace(/s$/,'')!==b[3].replace(/s$/,''))return null;
  const low=x=>/^(?:exactamente|al menos|minimo|como minimo)/.test(x[1])?Number(x[2]):0;
  const high=x=>/^(?:exactamente|a lo sumo|maximo|como maximo|no mas de|hasta)/.test(x[1])?Number(x[2]):Infinity;
  return Math.max(low(a),low(b))>Math.min(high(a),high(b))?[matchText(raw,a),matchText(raw,b)]:null;
}
function contextFile(previous){
  if(!previous?.length||previous.some(e=>e.kind==='gap'))return null;
  const own=previous.filter(e=>e.role==='user'&&e.kind==='dialogue').map(e=>e.text).join(' ');
  const paths=pathsIn(own);
  if(paths.length!==1)return null;
  const candidates=previous.flatMap(e=>e.kind==='dialogue'?pathsIn(e.text):pathsIn(e.input?.filePath||e.input?.command||''));
  return candidates.every(p=>p===paths[0]||p.endsWith('/'+paths[0]))?paths[0]:null;
}
function issueList(raw,s,prior,use){
  const tasks=[],limits=instructionLimits(raw,s),files=pathsIn(raw);
  const ask=(type,quote,reason,question,addition,extra={})=>{
    const code=use('oc-prompt',{objetivo_a:'A',objetivo_b:extra.different?'B':'A',oposicion:type==='conflicto',
      referencia:type==='referencia',lecturas:type==='lecturas',criterio:type==='criterio'});
    if(code!=='ambitos_distintos')tasks.push({code,category:labelsPrompt[code],quote,reason,question,addition});
  };
  // Una frase citada como ejemplo o como objeto de análisis no constituye
  // necesariamente una orden. No se emite un juicio sobre el texto citado.
  if(/^(?:explicame|explica|analiza|traduce|define|que significa|que quiere decir|que es)\b/.test(s.replace(/^[¿¡\s]+/,''))&&/[«“"']/.test(raw)&&/^(?:[^»”"]*)[»”"].{0,3}$/.test(raw.replace(/^[^«“"]*[«“"]/,'')||'')){
    use('XIX-15',{tema_actual:'cita',tema_anterior:'anterior',referencia:false,correccion:false});
    use('oc-prompt',{objetivo_a:'A',objetivo_b:'A',oposicion:false,referencia:false,lecturas:false,criterio:false});
    return {tasks,inherited:null,limits:{},files:[],quoted:true};
  }
  const bounds=ranges(raw,s);
  if(bounds)ask('conflicto',bounds.join(' / '),'Los dos límites no se pueden cumplir a la vez si se refieren al mismo resultado.',
    '¿Qué límite debe regir el resultado final?','Usa una sola longitud o un intervalo compatible para el resultado.');
  if(limits.writeConflict){
    ask('conflicto',brief(limits.action)+' / '+brief(limits.scope),'Una parte pide aplicar un cambio y otra lo impide en el mismo ámbito.',
      '¿Quieres que la IA proponga el cambio para revisarlo o que lo aplique al archivo?',
      'Opción A · muéstrame el cambio propuesto sin escribir archivos. Opción B · aplica el cambio únicamente en el archivo autorizado.',
      {different:!!limits.scopeName&&limits.scopeName!==limits.requested});
  }
  if(limits.execConflict)ask('conflicto',brief(limits.run)+' / '+brief(limits.command),'A la vez se solicita ejecutar y evitar la ejecución.',
    '¿Quieres recibir los comandos o que se ejecuten?','Elige entre mostrar los comandos sin ejecutarlos y ejecutar solo las pruebas autorizadas.');
  if(/\b(?:solo|unicamente|exclusivamente) (?:un )?json\b/.test(s)&&/\b(?:anade|incluye|agrega|escribe|explica)\b.{0,65}\b(?:fuera del json|despues del json)\b/.test(s)){
    ask('conflicto','solo JSON / texto fuera del JSON','Un único documento JSON no admite una explicación adicional fuera de él.',
      '¿Dónde debe ir la explicación?','Si necesitas JSON válido, incluye la explicación en un campo del objeto.');
  }
  const noCode=/\b(?:(?:no|nunca) (?:me )?(?:generes|escribas|des|incluyas|muestres|envies) (?:el |ningun |nada de )?codigo|sin (?:nada de )?codigo)\b/.exec(s);
  const yesCode=/\b(?:dame|entregame|incluye|escribe|genera|muestrame|envia) (?:el |todo el |un )?codigo(?: completo)?\b/.exec(s);
  if(noCode&&yesCode&&!/\b(?:solo si|hasta que|primero|despues|por ahora|aparte|en otro|salvo|luego)\b/.test(s))
    ask('conflicto',matchText(raw,noCode)+' / '+matchText(raw,yesCode),'Se pide entregar código y omitirlo en la misma respuesta.',
      '¿Quieres solo una explicación o también el código?','Elige un formato de entrega. Si quieres dos fases, aclara en cuál se entrega el código.');
  const mention=/\b(?:hazlo|arreglalo|corrigelo|mejoralo|aceleralo|modificalo|optimizalo|revisalo|cambialo|aplicalo|usalo|usarlo|conectalo|eso|esto|lo mismo|lo anterior|como antes|esa interfaz|esa version|ese archivo|ese error|esa parte|esa api|el otro)\b/.exec(s);
  const priorPath=contextFile(prior),context=!!mention&&priorPath&&files.length===0;
  const dialogue=use('XIX-15',{tema_actual:context?'referencia':'pedido',tema_anterior:'pedido',referencia:!!context,correccion:/\b(?:quise decir|me referia|corrijo)\b/.test(s)});
  const inherited=dialogue==='retomar_referencia'?priorPath:null;
  const integration=/\bopen ?code\b/.test(s)&&/\b(?:api|interfaz|conect\w*|integr\w*)\b/.test(s);
  const role=/\b(?:observ\w*|analic\w*|analiz\w*|registr\w*|proveedor|model[o] (?:de|en|para)|suscrib\w*|eventos|lea (?:las|los)|servir|usar (?:a )?reverse como|responda|responder|envie|recib\w*|consum\w*)\b/.test(s);
  const demoOrQuestion=/^(?:que (?:es|significa)|como (?:funciona|se usa)|explicame que|por que|dime que es)\b/.test(s.replace(/^[¿¡\s]+/,''));
  if(integration&&!role&&!demoOrQuestion&&!/\b(?:precio|instal\w+|documentacion|autenticacion|clave|token|estado)\b/.test(s)){
    ask('lecturas',brief(raw),'Una integración con OpenCode puede significar observar la sesión, ser el modelo que responde o enviarle tareas. Las tres opciones requieren conexiones distintas.',
      'Cuando tú escribes en OpenCode, ¿quieres que REVERSE observe a la otra IA, responda directamente o le envíe trabajo?',
      'Precisa el papel de REVERSE y qué datos puede recibir o enviar. Si debe observar, indica qué acciones puede revisar y qué debe explicar después.');
  }else if(mention&&!inherited&&!files.length&&!demoOrQuestion&&
    !/(?:[=:]\s*\S.{4}|https?:\/\/|\b(?:el archivo|la funcion|el modulo|el metodo|este codigo|el siguiente texto)\s+\S+|[{}])/i.test(s)){
    const previousNames=pathsIn((prior||[]).filter(e=>e.role==='user'&&e.kind==='dialogue').map(e=>e.text).join(' '));
    const many=previousNames.length>=2;
    ask(many?'lecturas':'referencia',matchText(raw,mention),many?'El turno anterior menciona varios archivos. El pronombre podría señalar a más de uno.':
      'No identifico un referente único en el contexto que puedo revisar. Puede estar en un mensaje anterior o en una imagen que no recibí.',
      many?'¿Te refieres a '+previousNames.slice(0,3).map(p=>brief(p,48)).join(' o ')+'?':'¿A qué archivo, paso o resultado se refiere «'+matchText(raw,mention)+'»?',
      'Añade el nombre del elemento al que te refieres o el fragmento pertinente.');
  }
  const needData=/\b(?:corrige|arregla|diagnostica|explica(?:me)?|analiza|soluciona|revisa) (?:el |este |mi )?(?:error|fallo|problema)\b/.exec(s);
  if(needData&&!tasks.length&&!priorPath&&!prior?.some(e=>e.kind==='tool'||e.kind==='dialogue'&&/\berror\b/.test(plain(e.text)))&&!files.length&&
      !/[:=]|[0-9]|(?:\w+error)|\b(?:cuando|al |porque|sale |dice |de |en |que |con )/.test(s.slice(needData.index+needData[0].length))&&s.length<70)
    ask('referencia',matchText(raw,needData),'No encuentro el mensaje de error, el paso que falló ni el archivo afectado en lo que puedo revisar.',
      '¿Qué estabas haciendo y qué mensaje apareció?','Añade el paso que falla y el mensaje de error, omitiendo datos privados.');
  const speed=/\b(?:mas rapid[oa]s?|mas velocidad|acelera(?:r|lo|la)?|optimi(?:za(?:r|lo|la)?|ces?|cen)|mejora(?:r)? (?:el )?rendimiento|al maximo|que vuele)\b/.exec(s);
  const metric=/(?:\d\s*(?:ms|mseg|segundos?|s\b|minutos?|min\b|%|fps|mb\/s|gb\/s)|\b(?:tiempo (?:de|hasta|que|para)|latencia|duracion|fps|rendimiento por|instrucciones por segundo|pasos por segundo|consumo (?:de|del)|memoria (?:usada|maxima)|mediana|p95|mide|cronometra|benchmark|antes y despues|antes y el despues)\b)/.test(s);
  const fuzzy=/\b(?:hazlo mejor|mejoralo|mejora(?:r)? todo|hazlo bien|mas profesional|que quede perfecto|arregla todo|que funcione mejor|(?:haga|haz) todo mejor)\b/.exec(s);
  const concrete=/\b(?:por ejemplo|quiero que|para que|asegurate|debe|sin cambiar|criterio|corrige|prueba|exactamente|en concreto)\b/.test(s)||/\d/.test(s);
  if(!demoOrQuestion&&speed&&!metric)ask('criterio',matchText(raw,speed),'La rapidez puede medirse de distintas formas. Mejorar una cifra puede perjudicar otra.',
    '¿Qué quieres reducir o aumentar y qué comportamiento debe conservarse?',
    'Mide [métrica elegida] antes y después con la misma entrada. Comprueba que [comportamiento que debe conservarse] siga funcionando.');
  else if(!demoOrQuestion&&fuzzy&&!concrete&&!metric)ask('criterio',matchText(raw,fuzzy),'Hay varias maneras de interpretar una mejora. Al evaluarla faltaría una señal común.',
    '¿Qué resultado concreto te haría decir que quedó bien?','Indica un ejemplo de resultado aceptable y qué debe mantenerse igual.');
  if(!tasks.length)use('oc-prompt',{objetivo_a:'A',objetivo_b:'A',oposicion:false,referencia:false,lecturas:false,criterio:false});
  return {tasks,inherited,limits,files};
}
function compareActions(use,raw,review,context){
  const {tools=[],checks=[],gap=false,root='',userId=null}=context;
  const {limits,files,inherited}=review;
  const named=files.length===1?normFile(files[0],root):null;
  const edits=tools.filter(e=>['edit','write'].includes(e.tool)&&e.status==='completed');
  const altered=edits.find(e=>limits.noWrite&&(!limits.scopeName||normFile(e.input.filePath,root)===normFile(limits.scopeName,root)));
  const executed=tools.find(e=>limits.noRun&&e.tool==='bash'&&(!/\bpruebas\b/.test(plain(limits.noRun))||checks.some(c=>c.id===e.id)));
  const violation=altered||executed;
  const failed=tools.find(e=>e.tool==='bash'&&(e.status==='error'||e.exitCode===127||e.exitCode===126)&&/command not found|not installed|no se (?:encontro|encontró) (?:el )?comando|permission denied|permiso denegado/i.test(e.output));
  const explicitlyCheck=/\b(?:comprueba|verifica|prueba|revisa la sintaxis|ejecuta|valida|check|test)\b/.test(plain(raw));
  const last=checks.at(-1);
  const editOne=edits.length===1?edits[0]:null;
  const compareCheck=explicitlyCheck&&last&&named&&(!edits.length||last.pos>edits.at(-1).pos);
  const specificChange=limits.requested&&edits.length===1&&!limits.writeConflict;
  const expected=compareCheck?named:specificChange?normFile(limits.requested,root):null;
  const target=compareCheck?last.path:specificChange?normFile(editOne.input.filePath,root):null;
  const relevant=!!(target&&expected);
  const conflict=review.tasks.some(x=>x.code==='contradiccion');
  const verdict=use('oc-cumplimiento',{pedido:'A',observado:relevant&&target!==expected?'B':'A',
    traza:!!userId&&!gap&&!conflict,limite:!!violation,comparable:relevant,entorno:!!failed});
  let message='',ref=null;
  if(verdict==='limite_excedido'){
    ref=violation.id;
    message='Pediste «'+brief(altered?limits.noWrite:limits.noRun,90)+'» ['+userId+']. '+(altered?'La IA modificó '+brief(altered.input.filePath,72):'La IA usó la terminal')+' ['+ref+']. La acción visible se aparta de ese límite.';
  }else if(verdict==='objetivo_distinto'){
    ref=(compareCheck?last:editOne).id;
    message='El pedido nombra '+brief(expected,62)+' ['+userId+']. '+(compareCheck?'La última comprobación se hizo sobre ':'La edición registrada corresponde a ')+brief(target,62)+' ['+ref+']. El cambio de objetivo está en la ejecución y por sí solo no prueba un error en tu pedido.';
  }else if(verdict==='problema_entorno'){
    ref=failed.id;message='La terminal informó de un problema de disponibilidad o permisos ['+ref+']. Conviene revisar el entorno antes de cambiar tu pedido.';
  }else if(gap&&userId)message='Faltan eventos. No puedo comparar de forma fiable la acción con lo pedido.';
  return {verdict,ref,message};
}
export function reviewPrompt(text,context={},decision=null){
  const trace=[],use=decision||brain(trace);
  const raw=flatten(text);
  if(!raw||context.hidden)return {code:'omitido',headline:labelsPrompt.omitido,findings:[],suggestion:'',note:'El pedido no está disponible. No atribuyo el resultado a tu redacción.',action:null,trace};
  if(raw.length>16000)throw Error('El análisis local admite hasta 16.000 caracteres.');
  const s=plain(raw);
  const review=issueList(raw,s,context.previous||[],use);
  const findings=review.tasks;
  const code=findings[0]?.code??'sin_indicio';
  const action=context.userId?compareActions(use,raw,review,context):null;
  const clear=!findings.length;
  const step=use('XX-04',{pregunta_definida:clear||code==='contradiccion',contradiccion:code==='contradiccion',
    fuentes_primarias:context.gap?0:1,minimo:1});
  const note=review.quoted?'Entiendo la frase citada como un ejemplo. No la tomo como una orden para actuar.':review.inherited?'El turno anterior apunta a '+brief(review.inherited,74)+'. Es un referente probable.':
    clear?'En las comprobaciones que conozco no veo una ambigüedad o contradicción concreta.':'Estas señales indican qué conviene precisar. No demuestran por sí solas la causa de un fallo.';
  let suggestion='';
  if(findings.length){
    if(code==='contradiccion')suggestion=findings.find(x=>x.code==='contradiccion').addition;
    else if(findings.some(x=>x.quote&&/open ?code/i.test(x.quote)&&x.code==='varias_lecturas')){
      suggestion='Quiero conectar REVERSE con OpenCode para que [papel que eliges]. Debe recibir [datos permitidos] y devolver [resultado esperado].'+
        (findings.some(x=>x.code==='criterio_abierto')?' '+findings.find(x=>x.code==='criterio_abierto').addition:'');
    }else{
      const parts=[];
      if(review.inherited)parts.push('Me refiero a '+brief(review.inherited,84)+'.');
      else if(findings.some(x=>x.code==='falta_contexto'||x.code==='varias_lecturas')){
        const first=findings.find(x=>x.code==='falta_contexto'||x.code==='varias_lecturas');
        parts.push(first.addition.startsWith('Añade el paso')?'Al [acción concreta] apareció [mensaje exacto sin datos sensibles]. Esperaba [resultado].':'Me refiero a [archivo, proceso o ejemplo concreto].');
      }
      if(findings.some(x=>x.code==='criterio_abierto'))parts.push(findings.find(x=>x.code==='criterio_abierto').addition);
      suggestion=parts.join(' ');
    }
  }
  return {code,headline:labelsPrompt[code],source:context.userId??null,findings,note,suggestion,action,step,trace};
}
export function promptText(p){
  const lines=[(p.findings.length>1?p.findings.length+' puntos para aclarar':p.headline)+(p.source?' ['+p.source+']':'')];
  for(const x of p.findings)lines.push((p.findings.length>1?x.category+' · ':'')+'«'+x.quote+'» · '+x.reason,x.question);
  if(p.action?.message)lines.push(p.action.message);
  if(!p.action?.message||p.findings.length||p.note.startsWith('El turno'))lines.push(p.note);
  if(p.suggestion)lines.push((p.code==='contradiccion'?'Cómo resolverlo · ':p.suggestion.startsWith('Quiero conectar')?'Borrador orientativo · ':'Puedes añadir · ')+p.suggestion);
  return lines.join('\n');
}
// Solo agregados por sesión. Los pedidos descartados no cuentan como defectos.
export function historyOfPrompts(sessions){
  const counts=new Map();let total=0;
  for(const item of sessions){
    const marked=new Set();let scanned=false;
    for(const [i,t]of item.turns.entries()){
      const own=t.filter(e=>e.role==='user');
      if(!own.length||own.some(e=>e.kind!=='dialogue'))continue;
      const raw=own.map(e=>e.text).join(' ');
      if(!raw||raw.length>16000)continue;
      const p=reviewPrompt(raw,{previous:item.turns[i-1]||[]});
      scanned=true;
      for(const x of p.findings)marked.add(x.code);
    }
    if(!scanned)continue;
    total++;
    for(const code of marked)counts.set(code,1+(counts.get(code)||0));
  }
  return {total,issues:[...counts].map(([code,count])=>({code,title:labelsPrompt[code],count})).sort((a,b)=>b.count-a.count)};
}
