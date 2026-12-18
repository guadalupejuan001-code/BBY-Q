// Previsión empírica de actos públicos. Cada sesión aporta como máximo un voto
// por contexto, aunque se hayan observado muchos turnos o reintentos iguales.
import {brain} from './xi.mjs';
import {interpretCheck,tidy} from './analisis.mjs';
export function action(e,root){
  if(e.role==='user'||e.kind==='gap')return null;
  if(e.kind==='dialogue'){
    const text=tidy(e.text,1500).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
    if(/[?¿]/.test(text))return 'pregunta';
    if(/\b(no puedo|no se si|i cannot|insuficiente|falta informacion)\b/.test(text))return 'limitación';
    if(/\b(voy a|primero|propongo|i will|first|plan)\b/.test(text))return 'plan';
    return 'respuesta';
  }
  const label=interpretCheck(e,root)?.scope??({edit:'edición',read:'lectura',write:'escritura',bash:'comando'}[e.tool]);
  return label+' '+(e.status==='error'?'fallida':e.tool!=='bash'?'completada':e.exitCode==null?'sin resultado':e.exitCode===0?'con éxito':'con error');
}
function uniqueWinner(counts){
  const tops=[...counts].sort((a,b)=>b[1]-a[1]);
  return tops.length&&tops[0][1]>(tops[1]?.[1]||0)?tops[0][0]:null;
}
function votes(turns,root){
  const partial=new Map(),models=new Set();
  for(const events of turns){
    const actors=new Set(events.filter(e=>e.role==='assistant').map(e=>e.model&&e.provider?e.provider+'/'+e.model:null));
    if(!events.length||events[0].role!=='user'||actors.size!==1||actors.has(null)||events.some(e=>e.kind==='gap'))continue;
    const actor=[...actors][0];models.add(actor);
    const seq=events.map(e=>action(e,root)).filter(Boolean);
    for(let j=1;j<seq.length;j++)for(let length=1;length<=Math.min(3,j);length++){
      const prefix=seq.slice(j-length,j).join(' → '),target=seq[j];
      const row=partial.get(prefix)||new Map();
      row.set(target,(row.get(target)||0)+1);partial.set(prefix,row);
    }
  }
  return {models,partial};
}
export function discover(sessions,root){
  const trace=[],use=brain(trace),all=new Map();
  // Ordenadas por recepción. El conjunto de validación consiste en sesiones
  // que comienzan cuando ya terminó el último ejemplo de ese contexto.
  for(const {start,end,turns} of sessions){
    const {models,partial}=votes(turns,root);
    if(models.size!==1)continue;
    for(const [prefix,counts]of partial){
      const match=uniqueWinner(counts);if(!match)continue;
      const acc=all.get(prefix)||{prefix,history:new Map(),independent:0,correct:0,wrong:0,models:new Set(),lastEnd:0};
      if(acc.lastEnd>=start)continue;
      const predicted=uniqueWinner(acc.history);
      if(predicted&&acc.independent>=2){
        if(predicted===match)acc.correct++;else acc.wrong++;
      }
      acc.history.set(match,(acc.history.get(match)||0)+1);acc.independent++;
      acc.models.add([...models][0]);acc.lastEnd=end;all.set(prefix,acc);
    }
  }
  const patterns=[];
  for(const item of [...all.values()].sort((a,b)=>b.independent-a.independent||b.prefix.length-a.prefix.length)){
    if(item.independent<2)continue;
    const next=uniqueWinner(item.history);
    const stable=!!next&&item.correct>=1&&item.wrong===0&&item.history.size===1;
    const gate=use('VIII-46',{catalogada:false,efecto_estable:stable,minimo:3,repeticiones:item.independent});
    patterns.push({prefix:item.prefix,next,gate,counts:Object.fromEntries(item.history),n:item.independent,
      models:[...item.models],right:item.correct,wrong:item.wrong});
    if(patterns.length===16)break;
  }
  return {patterns,trace,sessions:sessions.length};
}
export function reportPatterns(d){
  const lines=['REVERSE · Patrones entre sesiones · '+d.sessions+' sesiones disponibles'];
  for(const x of d.patterns.slice(0,8)){
    lines.push('',x.prefix,'  Siguiente acción más frecuente · '+(x.next??'empate')+' · '+(x.counts[x.next]||0)+'/'+x.n,
      '  Predicciones posteriores · aciertos '+x.right+' · errores '+x.wrong,
      '  '+(x.gate==='proponer'?'Patrón candidato':'Evidencia insuficiente o en conflicto')+' · '+x.models.join(', '));
  }
  if(!d.patterns.length)lines.push('Faltan secuencias que se repitan en sesiones separadas. Una sesión repetitiva solo cuenta una vez.');
  lines.push('Un hábito frecuente puede ser incorrecto. Aquí solo predigo el siguiente acto visible.');
  return lines.join('\n');
}
