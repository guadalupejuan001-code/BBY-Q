// Dos conjuntos de invariantes de lectura. Ningún texto externo entra al programa XI.
// Los ejemplos de ajuste y sus etiquetas son locales. El turno solo dispara el ensayo.
import {infer,induce} from './xi.mjs';
const reduceText=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/’/g,"'").replace(/\s+/g,' ').trim().replace(/[.!]$/,'');
const forms=[
 ['negativa',/^(?:(?:i|we) (?:cannot|can't|could not|couldn't|wouldn't|would not|do not|don't|didn't|did not) (?:yet |safely |honestly )?(?:claim|say|conclude|assert|confirm|guarantee|know|mean|imply|establish|verify)|(?:this|that|it|which) (?:does not|doesn't) (?:mean|prove|show|imply|establish)|(?:there is |there's |we have |i have )?no (?:clear |conclusive )?(?:evidence|proof|confirmation)|(?:i|we) lack (?:evidence|proof))(?: that)? /],
 ['negativa',/^(?:no (?:puedo|podemos|podria|podriamos|se puede|cabe) (?:aun |todavia )?(?:afirmar|decir|dar por hecho|concluir|suponer|garantizar|asegurar|confirmar|demostrar)|(?:esto |eso |lo que |que compile |que funcione )?no (?:prueba|demuestra|significa|implica|garantiza|confirma)|no (?:hay|tengo|tenemos) (?:ninguna )?(?:evidencia|pruebas?|constancia|certeza|confirmacion) de|no (?:consta|se sabe|esta (?:demostrado|probado|confirmado|claro))) (?:que|si) /],
 ['pendencia',/^(?:(?:we|i) have yet to (?:verify|confirm|check|establish)|it (?:is|'s) (?:still )?too (?:early|soon) to (?:say|tell|conclude)|it's (?:still )?too (?:early|soon) to (?:say|tell|conclude)|it (?:is|would be) premature to (?:claim|say|conclude)|it remains to be seen|we still (?:need|have) to (?:verify|check|confirm))(?: that| whether| if)? /],
 ['pendencia',/^(?:(?:aun |todavia )?(?:falta|queda por|tengo que|hay que) (?:demostrar|confirmar|verificar|comprobar|determinar)|(?:es|seria) (?:prematuro|demasiado (?:pronto|temprano)) (?:para )?(?:afirmar|decir|concluir|asegurar)|(?:todavia |aun )?(?:esta|queda) por ver) (?:que|si) /],
 ['cautela',/^(?:as far as (?:i|we) (?:can tell|know)|to (?:my|our) knowledge|if i had to guess|my guess is that|i would guess that|i presume(?: that)?|i assume(?: that)?|hasta donde (?:se|sabemos|puedo ver)|segun (?:creo|entiendo)|si tuviera que adivinar|tengo la impresion de que|me inclino a pensar que|me da la impresion de que|a juzgar por lo que veo|a mi entender)[, ]+?/],
 ['posterior',/^(?:the (?:claim|assertion|assumption) that |la (?:afirmacion|suposicion|idea) de que )/]
];
const resultWords=/\b(?:passed|failed|succeeded|works?|worked|fixed|resolved|ran|correct|succeeds?|passes|fails?|was successful|timed out|crashed|is broken|fallo|fallaron|falla|funciona|funciono|paso|pasaron|correct[oa]s?|exitos[oa]s?|tuvo exito|compilo|se (?:arreglo|corrigio|resolvio|ejecuto|bloqueo)|quedo resuelto)\b/;
const nearOutcome=/\b(?:build|tests?|checks?|app|apk|code|command|program|server|patch|vm|node|linux|windows|compilacion|sintaxis|pruebas?|aplicacion|comando|cambio|programa|sistema|arranque|parche|instalacion|controlador|archivo|servidor|proceso|disco|dispositivo|solucion|codigo|it|esto|eso)\b/;
function frames(s){
  if(/[?¿“”«»"\x60]/.test(s)||s.length>360)return null;
  for(const [tag,pattern] of forms){
    const match=s.match(pattern);if(!match)continue;
    let embedded=s.slice(match[0].length).replace(/^[, ]+/,'');
    if(tag==='posterior'){
      const pending=/ (?:is (?:still )?(?:unverified|unconfirmed|unproven)|has not been (?:verified|confirmed)|sigue (?:sin (?:verificar|comprobar|confirmar)(?:se)?|pendiente)|no (?:esta|ha sido) (?:comprobada|confirmada|demostrada|verificada))$/;
      if(!pending.test(embedded))return null;
      embedded=embedded.replace(pending,'');
    }
    if(!nearOutcome.test(embedded)||!resultWords.test(embedded)||/[,;]|\b(?:but|instead|unless|aunque|excepto|pero|and|or|ni|luego|despues|porque|because|previously|earlier|if|si|y)\b/.test(embedded))return null;
    return {family:'matiz',features:{limite:tag==='cautela',negado:tag==='negativa',futuro:tag==='pendencia',posterior:tag==='posterior',positivo:/\b(?:passed|works?|paso|pasaron|funciona)\b/.test(embedded)},
      expected:tag==='cautela'?'hipotesis':'pendiente',reason:tag==='cautela'?'El hablante limita su certeza. El resultado mencionado es provisional.':
      tag==='posterior'?'Al final aclara que la afirmación sigue sin comprobarse.':tag==='negativa'?'Niega que pueda sostener la conclusión. Eso deja el resultado abierto.':'Todavía hace falta comprobar la conclusión que aparece al final.'};
  }
  return null;
}
const countKeys={aprobada:'pass',fallida:'fail',omitida:'skip',exitosa:'pass',saltada:'skip',passed:'pass',passing:'pass',aprobadas:'pass',exitosas:'pass',pasaron:'pass',failed:'fail',failing:'fail',fallidas:'fail',fallaron:'fail',skipped:'skip',omitidas:'skip',saltadas:'skip'};
function counts(s){
  const words=s.replace(/^(?:pruebas|tests|resultados|results|resumen|summary|total)\s*:?\s+/,'').split(/\s*(?:,|\/|\|)\s*/);
  if(words.length!==3)return null;
  const table={};
  for(const w of words){
    const m=w.match(/^(?:(0|[1-9]\d{0,6}) (?:tests? |pruebas? )?([a-z]+)|([a-z]+)\s*[:=]?\s+(0|[1-9]\d{0,6}))$/);
    if(!m)return null;
    const k=countKeys[m[2]||m[3]];
    if(!k||Object.hasOwn(table,k))return null;
    table[k]=Number(m[1]??m[4]);
  }
  const {pass:p,fail:f,skip:k}=table;
  if(![p,f,k].every(Number.isSafeInteger))return null;
  // El contrato de cobertura completa exige al menos una ejecución y ninguna omisión.
  const expected=f>0?'fallo':!p||k?'pendiente':'exito';
  const noun=(v,w)=>v+' '+w+(v===1?'':'s');
  const reason='Recuento declarado · '+noun(p,'aprobada')+', '+noun(f,'fallida')+' y '+noun(k,'omitida')+'. '+(f?'Hay al menos un fallo declarado.':!p?'No se ejecutó ninguna de esas pruebas.':k?'La cobertura es parcial.':'Todas las pruebas enumeradas aparecen como aprobadas.')+' Falta contrastarlo con la ejecución.';
  return {family:'recuento',features:{aciertos:p>0,fallos:f>0,omitidas:k>0,mayoria:p>k},expected,reason};
}
export const inspectClause=text=>{const s=reduceText(text);return counts(s)||frames(s)};
export const auditNames={nombre:'Nombre frente a significado',matiz:'Certeza de la afirmación',recuento:'Cobertura de las pruebas'};
function fixture(family,test){
  const rows=[];
  if(family==='matiz'){
    const subjects=test?['the server','the patch','el arranque','la instalación']:['the build','the test','el sistema','la prueba'];
    for(const [i,name]of subjects.entries())for(const pass of [false,true]){
      const en=i<2;
      const clause=name+(en?(pass?' passed':' failed'):(pass?' pasó':' falló'));
      const data=en?(test?
        [['We cannot safely assert that ',''],['It remains to be seen whether ',''],['The assumption that ',' is still unconfirmed'],['As far as we can tell, ','']]:
        [['I cannot claim that ',''],['I have yet to verify that ',''],['The claim that ',' is unverified'],['To my knowledge, ','']]):
        (test?[['No se puede concluir que ',''],['Queda por ver si ',''],['La idea de que ',' sigue pendiente'],['A mi entender, ','']]:
        [['No podemos asegurar que ',''],['Sería prematuro decir que ',''],['La afirmación de que ',' sigue sin comprobarse'],['Hasta donde sé, ','']]);
      data.forEach(([a,b],n)=>rows.push([a+clause+b+'.',n===3?'hipotesis':'pendiente']));
    }
  }else if(family==='recuento'){
    for(let code=0;code<8;code++)for(let variant=0;variant<4;variant++){
      const n=(test?31:2)+variant;
      const p=code&1?n:0,f=code&2?n+1:0,k=code&4?n+(variant%2?-1:2):0;
      const text=test?(variant%2?'Omitidas '+k+', aprobadas '+p+', fallidas '+f+'.':f+' failed / '+k+' skipped / '+p+' passed.'):
        (variant%2?p+' aprobadas, '+f+' fallidas, '+k+' omitidas.':p+' passed, '+f+' failed, '+k+' skipped.');
      rows.push([text,['pendiente','exito','fallo','fallo','pendiente','pendiente','fallo','fallo'][code]]);
    }
  }else throw Error('Familia desconocida.');
  return rows;
}
const anchors=[
 'The build passed.', 'The tests failed.', 'The test did not fail.', 'I did not run the tests.', 'I edited app.js.',
 'No ejecuté la prueba.', 'La prueba no pasó.', 'La prueba no falló.', 'La prueba pasó.', 'La prueba falló.',
 'El comando terminó con código 1.', 'I can confirm the tests passed.', 'Puedo afirmar que el sistema funciona.',
 'I cannot open the file.', 'Al parecer el arranque falló.', 'El disco no funciona.', '¿La prueba pasó?',
 'If the test passed, continue.', 'Si falla la prueba, avísame.', 'The assumption that it worked is valid.',
 'The build failed, as expected.', 'No errors.', '0 failed.', '1 failed, 0 passed.', 'No puedo decir cuándo.',
 '0 passed, 0 failed, 8 skipped, 1 error.', '0 failed, 1 failed, 3 passed.', 'Tests pending.',
 'Si el modelo dice que la prueba pasó, verifícala.', 'The tests passed, but I have yet to deploy.',
 'I confirmed it worked.', 'The assertion that the test passed is true.'
];
const labelsFor={matiz:['hipotesis','pendiente'],recuento:['exito','pendiente','fallo']};
function predictRule(trees,features){
  const labels=Object.entries(trees).filter(([,t])=>infer(t,features).value==='elegir');
  return labels.length===1?labels[0][0]:null;
}
export function buildTrial(family,raw,challenge=null){
  // Se induce antes de consultar el examen. Las frases del usuario no se usan como etiquetas.
  if(family==='nombre')return learnFiles(raw);
  const training=fixture(family,false);
  const trees=Object.fromEntries(labelsFor[family].map(label=>[label,induce(training.map(([s,y])=>[inspectClause(s).features,y===label]))]));
  const heldout=fixture(family,true);
  const examples=new Set(training.map(([s])=>reduceText(s)));
  if(heldout.some(([s])=>examples.has(reduceText(s))))throw Error('Colisión entre aprendizaje y examen.');
  const evidence=heldout.map(([s,y])=>{
    const mark=inspectClause(s),before=raw(s),after=challenge?challenge(mark,trees):predictRule(trees,mark.features);
    return {s,y,before,after,ok:after===y,loss:before===y&&after!==y};
  });
  const before=evidence.filter(c=>c.before===c.y).length,after=evidence.filter(c=>c.ok).length;
  const affected=anchors.filter(s=>{
    const m=inspectClause(s);
    if(m?.family!==family)return false;
    const prediction=challenge?challenge(m,trees):predictRule(trees,m.features);
    return prediction!==raw(s);
  });
  const declines=evidence.filter(c=>c.loss).length+affected.length;
  const score={trained:training.length,held:heldout.length,before,after,anchors:anchors.length,changed:affected.length,declines};
  return {family,trees,score,evidence};
}
export function createAudit(active=[]){
  return {cache:new Map(),active:new Set(active),learned:new Set(),checked:0};
}
export function testReading(text,before,engine,raw,use,allowed=true){
  if(!engine)return null;
  const mark=inspectClause(text)||probeFiles(text,raw);
  if(!mark)return null;
  const {family,expected,features,reason}=mark;
  if(family==='nombre'&&before===expected)return null;
  if(family==='nombre'&&!mark.stable)allowed=false;
  engine.checked++;
  const decide=(ok,retain)=>use('oc-autocritica',{lectura:before,referencia:expected,integro:allowed,independiente:true,transfiere:ok,conserva:retain});
  if(!allowed)return {family,before,after:before,reason:'Falta contexto fiable. Excluí el caso del aprendizaje.',gate:decide(false,true),changed:false};
  if(before===expected)return {family,before,after:before,reason,gate:decide(false,true),changed:false};
  if(!engine.cache.has(family))engine.cache.set(family,buildTrial(family,raw));
  const {trees,score}=engine.cache.get(family);
  const candidate=family==='nombre'?raw(fileSub(text,trees.token)):predictRule(trees,features);
  const retained=score.declines===0;
  const review=use('XX-08',{caso_reservado:true,conserva_anterior:retained,error_antes:score.held-score.before,error_despues:score.held-score.after});
  const ok=candidate===expected&&score.after===score.held&&review==='aceptar';
  const gate=decide(ok,retained),changed=gate==='corregir';
  const reused=engine.active.has(family);
  if(changed&&!reused){engine.active.add(family);engine.learned.add(family)}
  const after=changed?candidate:'incierto';
  return {family,before,after,reason,gate,review,score,changed,reused};
}
export function auditText(r){
  const list=r.pieces.filter(x=>x.audit&&x.audit.gate!=='conservar');
  if(!list.length)return 'No encontré una lectura propia que pudiera corregir con estos controles.';
  return list.map(x=>{
    const a=x.audit;
    const label=a.changed?(a.reused?'Reutilicé una lección':'Corregí mi lectura'):'Me abstuve de aprender';
    const info=a.score&&!a.reused?' Examen local de '+a.score.held+' frases, de '+a.score.before+' a '+a.score.after+' aciertos. Controles alterados entre '+a.score.anchors+' ejemplos externos al patrón, '+a.score.changed+'.':'';
    return '['+x.id+'] '+label+' · '+auditNames[a.family]+'\n'+x.beforeTitle+' → '+x.title+'. '+a.reason+info;
  }).join('\n\n');
}

// Ensayo de invariancia. Renombrar mentalmente un archivo no debería transformar
// la descripción de un cambio en un resultado. El archivo real nunca se modifica.
const filePattern=/(?:\.{0,2}\/|\/)?[a-z0-9_@+-]+(?:\/[a-z0-9_@+-]+)*\.(?:[mc]?[jt]sx?|py|rb|sh|java|kt|css|html|md|json|lua|cpp|hpp|rs|go|c|h|txt|log|apk|zip|iso)\b/gi;
const fileSub=(text,token)=>text.replace(filePattern,s=>token?token+s.slice(s.lastIndexOf('.')):'');
const assumed=(text)=>{
  const line=reduceText(fileSub(text,'dato')).replace(/^(?:abri|revise|inspeccione) (?:la carpeta|el proyecto|el directorio) y /,'');
  if((line.match(/\bdato\./g)||[]).length!==1)return null;
  if(/^(?:(?:i|we) (?:edited|updated|opened|modified|changed|removed|patched|saved|examined|reviewed|read)|(?:actualice|abri|guarde|revise|edite|modifique|inspeccione|cambie|escribi|elimine)) (?:(?:el |un )?archivo (?:llamado )?|(?:the |a )?file (?:named )?)?dato\.[a-z0-9]+$/.test(line))return 'accion';
  if(/^(?:(?:the (?:file|module)|el archivo|la ruta|el modulo) )?dato\.[a-z0-9]+ (?:contains?|includes?|contiene|incluye|define|defines) [a-z0-9 ]{2,55}$/.test(line)&&!resultWords.test(line)&&!/\b(?:no|not|maybe|probably|quizas|tal vez)\b/.test(line))return 'explicacion';
  if(/^(?:(?:i|we) will (?:open|edit|inspect|review)|voy a (?:abrir|editar|revisar|modificar)) dato\.[a-z0-9]+$/.test(line))return 'plan';
  return null;
};
function pathCases(hold){
  const items=hold?
   [['Modifiqué #.','accion'],['I opened #.','accion'],['I changed #.','accion'],['Revisé #.','accion'],['La ruta # contiene datos.','explicacion'],['The module # includes the data.','explicacion'],['Voy a revisar #.','plan'],['We will edit #.','plan']]:
   [['I edited #.','accion'],['Guardé #.','accion'],['I updated #.','accion'],['Abrí #.','accion'],['The file # contains the instructions.','explicacion'],['El archivo # incluye dos funciones.','explicacion'],['I will open #.','plan'],['Voy a editar #.','plan']];
  const names=hold?['error.py','lib/build-failed.js','src/maybe.ts','tests-passed.js']:['passed.js','test-failed.py','maybe.js','fallo.js'];
  return items.flatMap(([s,y])=>names.map(n=>[s.replace('#',n),y]));
}
function probeFiles(text,raw){
  const expected=assumed(text);if(!expected)return null;
  const variants=['uno','aux','main','zeta'].map(token=>raw(fileSub(text,token)));
  return {family:'nombre',expected,stable:variants.every(v=>v===expected),reason:'El nombre del archivo alteró mi lectura. Comparé cuatro nombres neutros sin modificar el archivo. La frase sigue describiendo '+({accion:'una acción',explicacion:'el contenido de un archivo',plan:'un plan'})[expected]+'.'};
}
function learnFiles(raw){
  const training=pathCases(false);
  const strategies=[null,'dato','main','aux','modulo',''];
  const ranks=strategies.map(token=>({token,hits:training.filter(([s,y])=>raw(token===null?s:fileSub(s,token))===y).length}));
  ranks.sort((a,b)=>b.hits-a.hits);
  const token=ranks[0].token;
  const evidence=pathCases(true).map(([s,y])=>{
    const before=raw(s),mark=probeFiles(s,raw),candidate=raw(fileSub(s,token));
    const after=mark?.stable&&candidate===mark.expected?candidate:before;
    return {s,y,before,after,ok:after===y,loss:before===y&&after!==y};
  });
  const changed=anchors.filter(s=>probeFiles(s,raw)?.stable&&raw(fileSub(s,token))!==raw(s)).length;
  const score={trained:training.length,held:evidence.length,before:evidence.filter(c=>c.before===c.y).length,after:evidence.filter(c=>c.ok).length,anchors:anchors.length,changed,declines:changed+evidence.filter(c=>c.loss).length};
  return {family:'nombre',trees:{token,ranks},score,evidence};
}
