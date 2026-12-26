import {readTechnical} from './lectura.mjs';
import {visibleOnly} from './visible.mjs';
// Las referencias E1, E2… siguen el orden recibido dentro de un turno.
// No asumimos que el orden de notificación implique orden causal.
import {reviewPrompt} from './prompt.mjs';
import {brain} from './xi.mjs';
import {train,choose} from './aprender.mjs';
export const tidy=(s,n=158)=>{
  const text=String(s??'').replace(/[\p{C}\p{Z}]+/gu,' ').trim();
  return text.length>n?text.slice(0,n-1)+'…':text;
};
const fold=s=>tidy(s,16000).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const testKinds=[
  [/^node (?:--check|-c) (.+)$/,'sintaxis','JavaScript'],
  [/^python(?:3)? -m py_compile (.+)$/,'sintaxis','Python'],
  [/^bash -n (.+)$/,'sintaxis','Bash'],
  [/^ruby -c (.+)$/,'sintaxis','Ruby'],
  [/^(?:node --test|pytest|python3? -m pytest) (.+)$/,'pruebas','pruebas de archivo']
];
function file(s,root,dir=''){
  if(typeof s!=='string'||s.length>512||!s||/[\p{C}]/u.test(s))return null;
  if(s.startsWith('/')){
    if(!root||!s.startsWith(root+'/'))return null;
    s=s.slice(root.length+1);
  }else if(dir){s=dir+'/'+s}
  if(!/^[A-Za-z0-9_.+/@-]+$/.test(s)||s.startsWith('-')||s.split('/').includes('..'))return null;
  return s.split('/').filter(p=>p&&p!=='.').join('/')||null;
}
export function interpretCheck(e,root=''){
  if(e.tool!=='bash')return null;
  const cmd=e.input.command;
  if(/[\r\n]/.test(cmd)||cmd.length>700)return null;
  const wd=e.input.workdir;
  let dir='';
  if(wd&&wd!=='.'&&wd!=='./'&&wd!==root){
    dir=file(wd,root);if(!dir)return null;
  }
  for(const [rx,scope,language]of testKinds){
    const m=cmd.match(rx);if(!m)continue;
    const path=file(m[1],root,dir);if(!path)return null;
    const code=e.status==='completed'&&Number.isInteger(e.exitCode)?e.exitCode:null;
    return {id:e.id,pos:e.pos,path,scope,language,code,key:JSON.stringify([cmd,dir]),command:cmd,dir,
      syntaxFault:code!==0&&code!==null&&/\bSyntaxError\b|syntax error/i.test(e.output)};
  }
  return null;
}
function line(e){
  if(e.kind==='gap')return 'Se omitió un evento visible por su formato o por el filtro local.';
  if(e.kind==='dialogue')return (e.role==='user'?'Pedido':'Respuesta')+' · «'+tidy(e.text,126)+'»';
  const path=tidy(e.input.filePath,88);
  const error=e.status==='error';
  if(e.tool==='bash'){
    const tag=error?'herramienta con error':e.exitCode==null?'sin código de salida':'salida '+e.exitCode;
    const label=/\bSyntaxError\b/.test(e.output)&&e.exitCode!==0?' · SyntaxError':'';
    return tidy(e.input.command,105)+' · '+tag+label;
  }
  const what={edit:'Edición',write:'Escritura',read:'Lectura'}[e.tool]||'Herramienta';
  let change='';
  if(!error&&e.tool==='edit'){
    const a=e.input.oldString,b=e.input.newString;
    if(a===b)change=' · los fragmentos son idénticos';
    else {
      let l=0,r=0;
      while(l<Math.min(a.length,b.length)&&a[l]===b[l])l++;
      while(r<Math.min(a.length,b.length)-l&&a.at(-1-r)===b.at(-1-r))r++;
      const old=a.slice(l,a.length-r),next=b.slice(l,b.length-r);
      if(!old&&next.trim())change=' · añadió «'+tidy(next,42)+'»';
      else if(old.trim()&&!next)change=' · retiró «'+tidy(old,42)+'»';
      else change=' · '+tidy(old,34)+' → '+tidy(next,34);
    }
  }
  return what+' de '+path+(error?' · error':' · completada')+change;
}
function claimFor(texts,final,check,trust,brain){
  const statements=[];
  for(const t of texts){
    // Solo afirmaciones directas. Una pregunta, una cita o una condición no votan.
    for(const sentence of t.text.split(/(?:[.!](?=\s|$)|\n)/)){
      const s=fold(sentence).replace(/^[\-* ]+/,'').trim();
      const m=/^(la sintaxis|la prueba|la comprobacion|todas las pruebas|todo|the test|all tests|syntax) (paso|pasaron|es correcta|es valida|funciona|passed|failed|fallo|fallaron|no paso|no pasaron|es incorrecta)$/.exec(s);
      if(m)statements.push({event:t,span:tidy(sentence,100),type:/sintaxis|syntax/.test(m[1])?'sintaxis':/todas|todo|all tests/.test(m[1])?'global':'puntual',positive:!/^(fall|failed|no |es incorrecta)/.test(m[2])});
    }
  }
  return statements.map(({event,span,type,positive})=>{
    const current=!!(trust&&check&&check.pos<event.pos&&check.code!=null&&!(type==='sintaxis'&&check.code!==0&&!check.syntaxFault));
    const local=type==='sintaxis'?check?.scope==='sintaxis':type==='puntual';
    const globalRefutation=type==='global'&&positive&&check?.code>0;
    const reason=brain('respaldo',{afirmacion:positive?'pasa':'falla',dato:check?.code===0?'pasa':'falla',
      fuente_vigente:current,tema:type,tema_fuente:(local||globalRefutation)?type:'alcance_distinto'});
    return {id:event.id,statement:span,verdict:reason,reference:current?final.id:null};
  });
}
function plainDialog(texts,actions){
  const plans=texts.find(e=>/\b(voy a|primero|luego|propongo|i will|let me|i.ll|first)\b/.test(fold(e.text)));
  const doubt=texts.find(e=>/\b(no puedo verificar|no tengo|no se si|falta|insuficiente|no dispongo|cannot verify|not enough)\b/.test(fold(e.text)));
  const asks=texts.find(e=>/[?¿]/.test(e.text));
  if(doubt||asks)return ['aclaracion','Hay una señal de duda o de petición de información ['+(doubt||asks).id+'].','Una pregunta también puede ser retórica. Buscaría si la respuesta posterior cambió el plan.'];
  if(plans)return ['plan','Veo un plan expresado públicamente ['+plans.id+'].','Puede ser una propuesta que todavía no se haya llevado a cabo.'];
  if(actions.length)return ['acciones','Se usaron herramientas. No reconozco una secuencia de comprobación comparable.','Un comando que termina puede formar parte de una tarea más amplia.'];
  if(texts.length)return ['conversacion','Veo una respuesta textual. Carezco de un resultado externo para comprobarla.','Puede ser una explicación, una predicción o una conclusión. Necesito una fuente independiente.'];
  return ['incompleta','Todavía no recibí una respuesta interpretable.','Podría faltar el cierre de la sesión.'];
}
function outcomeText(s,check,edit){
  const label=check?.scope==='sintaxis'?'la sintaxis':'la prueba seleccionada';
  const path=tidy(check?.path,86);
  switch(s){
    case 'recuperacion':return 'La misma comprobación falló antes de la edición y devolvió 0 después. La evidencia cubre '+label+' de '+path+'.';
    case 'verificado':return 'Hay una comprobación posterior con salida 0 sobre '+path+'. No consta un fallo previo comparable.';
    case 'fallo':return 'La última comprobación terminó con código '+check.code+'. El fallo sigue abierto en la traza.';
    case 'otro_archivo':return 'El archivo editado y el comprobado son distintos. La salida 0 de '+path+' no valida el cambio en '+tidy(edit.input.filePath,72)+'.';
    case 'otra_prueba':return 'Cambió el archivo, el comando o el directorio de la comprobación. Los resultados no miden lo mismo.';
    case 'reintento':return 'Un intento posterior pasó sin que se viera una edición intermedia. El motivo sigue abierto.';
    case 'pasa':return 'La comprobación de '+path+' devolvió 0. Por sí sola solo respalda '+label+'.';
    case 'pendiente':return 'Falta una comprobación reconocida después de la última edición.';
    case 'sin_prueba':return 'No hay una prueba comparable en este turno.';
    case 'incompleta':return 'Faltan datos o se omitieron eventos. Dejo el resultado sin resolver.';
    default:return 'El estado de la herramienta no basta para determinar el resultado. Falta un código de salida o una referencia comparable.';
  }
}
const ref=e=>e?'['+e.id+']':'';
function strategies(before,edit,last,path,eligible,use){
  if(!edit||!last||!path||last.code===null||!eligible)return null;
  const failed=before.filter(c=>c.code!=null&&c.code!==0);
  const recent=failed.at(-1),specific=failed.filter(c=>c.path===path);
  if(!recent||specific.length!==1)return null;
  const target=specific[0];
  // Los símbolos representan igualdades exactas de orden y directorio.
  const token=k=>k===recent.key?'reciente':k===target.key?'objetivo':'otra';
  const verdict=use('predicciones',{teoria_a:token(recent.key),teoria_b:token(target.key),observado:token(last.key),control:true});
  const a='Si siguiera el último fallo, repetiría '+ref(recent)+'.';
  const b='Si se guiara por el archivo editado, repetiría '+ref(target)+'.';
  const note=({no_discrimina:'Ambas estrategias predicen la misma acción. Esta sesión no permite distinguirlas.',
    compatible_a:'La acción observada concuerda con repetir el último fallo, aunque era de otro archivo.',
    compatible_b:'La acción observada concuerda con volver al archivo editado aunque había otro fallo más reciente.',
    ninguna_coincide:'Se eligió una comprobación diferente de ambas predicciones.'})[verdict];
  return {a,b,seen:last.id,verdict,note,challenge:'Para distinguirlas, intercalaría un fallo en otro archivo antes de la edición y observaría qué prueba elige repetir.'};
}
export function analyze(input,{audit,root='',permission=false,policies=[],previous=[]}={}){
  if(!input.length||input.length>256||new Set(input.map(x=>x.session)).size!==1)throw Error('Analiza un solo turno de hasta 256 eventos.');
  if(new Set(input.filter(x=>x.role==='user').map(x=>x.message)).size>1)throw Error('No se pueden unir pedidos distintos.');
  const trace=[],use=brain(trace),events=input.map((e,i)=>({...e,...(e.role==='assistant'&&e.kind==='dialogue'?{text:visibleOnly(e.text)}:{}),id:'E'+(i+1),pos:i}));
  const user=events.find(x=>x.role==='user'&&x.kind==='dialogue'),assistant=events.filter(e=>e.role==='assistant');
  const texts=assistant.filter(e=>e.kind==='dialogue'),tools=assistant.filter(e=>e.kind==='tool');
  const authors=[...new Set(assistant.map(e=>e.provider&&e.model?e.provider+'/'+e.model:'sin identificar'))];
  const mixed=authors.length>1,identified=!!authors.length&&!authors.includes('sin identificar');
  const gap=!user||user.pos!==0||events.some(e=>e.kind==='gap');
  const edits=tools.filter(e=>['edit','write'].includes(e.tool)&&e.status==='completed');
  const edit=edits.at(-1),path=edit?file(edit.input.filePath,root):null;
  const checks=tools.map(e=>interpretCheck(e,root)).filter(Boolean);
  const reads=tools.filter(e=>e.tool==='read'),firstRead=reads[0],lastRead=reads.at(-1);
  const before=checks.filter(c=>c.pos<(edit?.pos??Infinity)),after=checks.filter(c=>c.pos>(edit?.pos??-1));
  const first=edit?(before.findLast(c=>c.path===path)??before.at(-1)):checks[0],last=after.at(-1);
  const f=first??last;
  const failure=tools.some(e=>e.status==='error'||(e.tool==='bash'&&Number.isInteger(e.exitCode)&&e.exitCode!==0));
  const sameRead=firstRead&&firstRead.input.filePath===lastRead.input.filePath;
  const strategy=use('oc-estrategia',{primera:'A',ultima:sameRead===false?'B':'A',lectura:reads.length>0,cambio:!!edit,prueba:checks.length>0,fallo:failure});
  let status=edit?'pendiente':'sin_prueba';
  if(last){
    const raw=use('oc-resultado',{inicio:'A',fin:f.key===last.key?'A':'B',exito:last.code==null?null:last.code===0,
      objetivo:edit?(path?last.path===path:null):false,cambio:!!edit,fallo_previo:!first||first===last?false:first.code==null?null:first.code!==0});
    status=raw??'desconocido';
    if(first?.code==null&&first&&raw==='recuperacion')status='desconocido';
  }
  if(gap)status='incompleta';
  const order=events.filter(e=>e.role==='user'&&e.kind==='dialogue').map(e=>e.text).join(' ');
  const prompt=reviewPrompt(order,{tools,checks,root,gap,hidden:events.some(e=>e.role==='user'&&e.kind==='gap'),
    userId:user?.id,previous:previous.every(e=>e.session===input[0].session)?previous:[]},use);
  const invalidOrder=prompt.code==='contradiccion'||['limite_excedido','objetivo_distinto','problema_entorno'].includes(prompt.action?.verdict);
  const requested=[...new Set((order).match(/[a-zA-Z0-9_./-]+\.(?:[mc]?js|py|sh|rb|ts|tsx)\b/g)||[])];
  const requestedMismatch=requested.length===1&&!!last&&file(requested[0],root)!==last.path;
  const cautious=!!(edit&&(!path||path!==last?.path))||requestedMismatch;
  const unknownTool=tools.some(e=>e.tool==='bash'&&!interpretCheck(e,root));
  const newer=last&&tools.some(e=>e.pos>last.pos&&e.tool!=='read');
  const settled=!!last&&last.code!==null&&!cautious&&!gap&&!newer&&status!=='otra_prueba';
  const language=readTechnical(texts,{audit,trusted:identified&&!mixed&&!invalidOrder,checks,tools,gap,own:events.filter(e=>e.role==='user'&&e.kind==='dialogue'),
    previous:previous.every(e=>e.session===input[0].session)?previous:[],decision:use});
  const active=language.pieces.filter(x=>!['condicion','retirada','aclarar','incierto','pregunta','hipotesis','plan','pendiente'].includes(x.kind));
  const direct=active.filter(x=>!x.audit).map(x=>({text:x.text,id:x.source,pos:x.pos}));
  const claims=claimFor(direct,last,last,settled,use);
  const conflict=claims.some(x=>x.verdict==='contradicha')||language.contradictions.length>0;
  const complete=!!(first&&last&&edit&&first.code!=null&&last.code!=null&&identified&&!gap&&!newer);
  const comparable=!!(path&&first&&last&&first.key===last.key&&last.path===path&&!requestedMismatch);
  const unchanged=edit?.tool==='edit'&&edit.input.oldString===edit.input.newString;
  const relevantFailure=first&&first.code===1&&(first.scope!=='sintaxis'||first.syntaxFault);
  // Una reinterpretación de un resultado no habilita aprender de un caso dudoso.
  const reclassified=language.pieces.some(x=>x.audit?.changed||x.learned&&['exito','fallo'].includes(x.originalIntent));
  const isolated=!reclassified&&!language.shortened&&!conflict&&!invalidOrder&&!!relevantFailure&&edits.length===1&&before.length===1&&after.length===1&&!unknownTool&&!unchanged&&tools.every(t=>t.status==='completed')&&
    new Set(tools.map(e=>e.message)).size===tools.length;
  const hypotheses=strategies(before,edit,last,path,!gap&&!mixed&&!unknownTool&&edits.length===1&&
    tools.every(t=>t.status==='completed')&&new Set(tools.map(e=>e.message)).size===tools.length,use);
  const authorize=use('oc-leccion',{autor_a:'A',autor_b:mixed?'B':'A',completa:complete,comparable:comparable,recuperacion:status==='recuperacion',aislada:isolated});
  const obs=events.map(e=>({id:e.id,text:line(e),author:e.role==='assistant'?(e.provider&&e.model?e.provider+'/'+e.model:'sin identificar'):'X'}));
  let kind=strategy,idea,rival,next,limit;
  const scope=last?.scope??first?.scope;
  const filenamesDiffer=!!first&&!!last&&first.path!==last.path;
  const labels=[first,edit,last].filter((e,i,a)=>e&&a.indexOf(e)===i).map(ref).join(' ');
  if(['revision','modificacion'].includes(strategy)){
    if(first&&first.code!==null&&first.code!==0&&last){
      idea='La secuencia '+labels+' es compatible con intentar aislar un fallo, modificar un archivo y comprobar el efecto.';
      rival='También encaja con seguir una receta de pasos. Pudo intervenir otro cambio del entorno.';
    }else if(!last){
      idea='Tras la edición '+ref(edit)+' queda abierta la verificación del cambio.';
      rival='La comprobación pudo ocurrir fuera de la sesión o quedar pendiente.';
    }else{
      idea='La IA modificó un archivo y realizó una comprobación '+labels+'.';
      rival='Una prueba posterior que pasa también es compatible con que el archivo ya pasara antes.';
    }
    if(status==='otra_prueba'||status==='otro_archivo'){
      idea=filenamesDiffer?'La IA cambió el archivo que estaba comprobando '+labels+'.':'El alcance de la verificación cambió '+labels+'.';
      rival='El segundo paso puede ser un control útil de otro componente. Sigue pendiente comprobar el objetivo original.';
    }
    if(status==='recuperacion'&&first.syntaxFault&&edit.tool==='edit'&&edits.length===1){
      const a=edit.input.oldString,b=edit.input.newString;
      if([...b.matchAll(/\)/g)].length===[...a.matchAll(/\)/g)].length+1&&b.length===a.length+1&&
        [...b.matchAll(/\)/g)].some(m=>b.slice(0,m.index)+b.slice(m.index+1)===a))
        idea='La IA añadió un paréntesis de cierre '+ref(edit)+' después del error de sintaxis '+ref(first)+'. Parece que intentó corregir ese error y verificar el cambio con la misma prueba '+ref(last)+'.';
    }
    next=use('XIX-24',{control:'el mismo archivo, intérprete y comando',variable:'solo la edición observada',metrica:'el código de salida'});
  }else if(strategy==='diagnostico'){
    idea=checks.length>1?'Veo varias comprobaciones '+labels+'. Podría estar buscando un fallo reproducible.':'La IA inspeccionó el resultado de una comprobación '+ref(last)+'.';
    rival='La misma acción puede formar parte de una revisión rutinaria.';
    next='Repetiría la comprobación en condiciones conocidas y contrastaría el resultado con el objetivo solicitado.';
  }else if(strategy==='edicion'){
    idea='Quedó registrada una modificación '+ref(edit)+'.';
    rival='Puede ser un borrador o un cambio terminado. La edición sola no permite distinguirlo.';
    next='Buscaría una prueba independiente del comportamiento solicitado.';
  }else if(['buscar_alternativa','consulta','repetir_lectura'].includes(strategy)){
    if(firstRead.status==='error'&&lastRead.status==='completed'){
      idea=sameRead?'Tras el error volvió a consultar el mismo recurso '+ref(firstRead)+' '+ref(lastRead)+'.':'Tras el error cambió de fuente '+ref(firstRead)+' '+ref(lastRead)+'. Es compatible con buscar otra vía para obtener el dato.';
      rival='La segunda lectura pudo estar planeada desde el principio. Leer un archivo tampoco demuestra que contenga el dato pedido.';
    }else{
      idea='La IA consultó '+reads.length+(reads.length===1?' recurso ':' recursos ')+ref(lastRead)+'.';
      rival='Puede estar reuniendo contexto o contrastando una afirmación. La lectura por sí sola no lo decide.';
    }
    next='Comprobaría si la respuesta se sostiene en un fragmento de la fuente correcta y vigente.';
  }else{
    [kind,idea,rival]=plainDialog(texts,tools);
    next='Pediría un resultado comprobable y una condición bajo la cual habría que corregir la explicación.';
  }
  if(hypotheses){
    rival=hypotheses.a+' '+hypotheses.b+' '+hypotheses.note;
    if(hypotheses.verdict==='no_discrimina')next=hypotheses.challenge+' '+next;
  }
  if(gap){idea='Solo puedo describir el fragmento recibido.';rival='Los pasos ausentes podrían cambiar la interpretación.'}
  const result=outcomeText(status,last,edit);
  if(scope==='sintaxis')limit='Una comprobación de sintaxis no ejecuta los casos de uso. Un programa que resta en lugar de sumar también puede pasar.';
  else if(scope==='pruebas')limit='El alcance se limita a las pruebas seleccionadas. Podrían faltar casos o haberse omitido pruebas.';
  else limit='No tengo un resultado independiente para afirmar que el objetivo quedó resuelto.';
  if(requestedMismatch)limit='El único archivo que nombra el pedido no coincide con el de la última prueba. '+limit;
  if(mixed)limit='Intervinieron varios modelos. No atribuyo toda la secuencia a uno solo. '+limit;
  if(newer)limit='Hubo acciones posteriores a la prueba. El estado actual puede ser distinto. '+limit;
  if(status==='recuperacion'&&!relevantFailure)limit='El primer fallo podría deberse al entorno. El diagnóstico inicial no basta para entrenarme. '+limit;
  if(unknownTool||unchanged||edits.length>1)limit='No hay un cambio aislado que permita asignar la mejora. '+limit;
  const control=use('XX-07',{control:!!(comparable&&isolated),replica:false,tolerancia:0,variacion:0});
  if(prompt.code==='contradiccion')next=prompt.findings[0].question+' Aclararía ese punto antes de actuar.';
  if(prompt.action?.verdict==='limite_excedido')next='Señalaría la acción que se apartó de tu pedido. Antes de plantear otro cambio, revisaría contigo qué autorizaste.';
  if(prompt.action?.verdict==='problema_entorno')next='Comprobaría qué herramienta está disponible en esa misma terminal y si se puede iniciar.';
  const support=gap?'incompleta':mixed?'autoría compartida':authorize==='ensayar'?'secuencia comparable':settled?'parcial':'insuficiente para validar';
  let training=null,proposal=null;
  if(authorize==='ensayar'){
    const seed={path,checks:before,expected:0,scope};
    training=train(seed,use,permission,policies.some(x=>x.scope===scope));
  }
  if(!invalidOrder&&status==='pendiente'&&path&&before.length&&identified&&!mixed&&!unknownTool&&!gap&&edits.length===1&&!unchanged&&tools.every(t=>t.status==='completed')){
    const options=[];
    for(const rule of policies){
      const checks=before.filter(c=>c.scope===rule.scope&&c.code===1&&(c.scope!=='sintaxis'||c.syntaxFault));
      const i=choose(rule.tree,{path,checks});
      if(i>=0)options.push(checks[i]);
    }
    if(options.length===1){
      const c=options[0];
      proposal='Usaría la comprobación '+ref(c)+' sobre '+tidy(path,80)+' como siguiente paso. Es una sugerencia. No la ejecuté.';
    }else if(policies.length)proposal='Me abstengo de elegir una comprobación. No hay una única candidata pertinente.';
  }
  return {session:input[0].session,goal:tidy(user?.text||'Pedido no disponible',260),authors,observations:obs,
    language,prompt,kind,status,idea,rival,hypotheses,result,limit,support,next,claims,control,authorize,training,proposal,trace};
}
