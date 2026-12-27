import {auditText} from './autocritica.mjs';
import {reportReading,followReading} from './lectura.mjs';
import {promptText} from './prompt.mjs';
import {tidy} from './analisis.mjs';
import {lab} from './ensayo-datos.mjs';
const verdict={contradicha:'contradicha por la salida registrada',sin_respaldo:'sin evidencia suficiente para ese alcance',respaldada:'respaldada dentro de la prueba observada'};
export function labText(){
  return ['Control independiente · ejemplos fijos de JavaScript · '+lab.node,
    ...lab.items.map(x=>x.code+'  →  '+(x.syntax?'sintaxis válida, suma(7, 2) = '+x.result:'error de sintaxis')),
    'Al cerrar el paréntesis se admiten ambas operaciones. Solo sumar produce 9. La resta produce 5.',
    'Es un contraejemplo a la idea de que pasar la sintaxis garantiza el resultado correcto. La prueba se hizo con ejemplos propios.'].join('\n');
}
export function sections(r){
  const t=r.training;
  const facts=r.observations.map(e=>'['+e.id+'] '+(r.authors.length>1&&e.author!=='X'?e.author+' · ':'')+e.text);
  const labels=r.claims.map(x=>'['+x.id+'] «'+x.statement+'» · '+verdict[x.verdict]+(x.reference?' ['+x.reference+']':'')+'.');
  const learn=[];
  if(t){
    const s=t.score;
    learn.push('Oculté el último paso y ensayé cómo elegir qué prueba repetir. Generé ejemplos donde cambiaban el archivo, el fallo o el orden.');
    if(t.passed||t.proposed==='conocida'){
      learn.push('Regla inducida · buscar una única prueba previa fallida sobre la ruta editada. Si hay duda, abstenerme.',
        'En '+s.total+' escenarios sintéticos, repetir el último fallo acertó '+s.before+'. La regla aprendida acertó '+s.after+'.',
        'Por ejemplo, si fallan pago.js y luego otro.js, pero se modifica pago.js, la regla vuelve a la prueba de pago.js.');
      learn.push(t.proposed==='conocida'?'Ya tengo esta regla activa.':t.gate==='incorporar'?'La regla superó la evaluación y cuenta con autorización.':'La regla está en ensayo. La memoria activa sigue igual.');
    }else learn.push('No alcancé el criterio de incorporación.');
  }else{
    learn.push(r.language.contradictions.length?'Descarté el caso porque una afirmación contradice el resultado registrado.':r.prompt.code==='contradiccion'?'Este ejemplo contiene instrucciones incompatibles.':r.prompt.action?.verdict==='limite_excedido'?'Descarté el ejemplo porque la acción excedió un límite explícito.':({falta_traza:'Falta una secuencia completa y atribuible de prueba, cambio y nueva prueba.',
      varios_autores:'No atribuyo la edición y ambas pruebas a un mismo modelo.',
      sin_control:'Las comprobaciones no cubren de forma comparable el cambio solicitado.',
      sin_mejora:'No observé que un fallo previo se resolviera.',
      ambigua:'No puedo aislar un ejemplo fiable. Reviso el tipo de fallo, el cambio y el orden de las acciones.'})[r.authorize]||'Los datos son insuficientes.');
    learn.push('No incorporé una regla de verificación con este turno.');
  }
  if(r.language.pieces.some(x=>x.audit&&x.audit.gate!=='conservar'))learn.unshift(auditText(r.language));
  const future=[r.proposal,r.next].filter(Boolean);
  if(r.status==='recuperacion'&&r.prompt.code!=='contradiccion'&&r.prompt.action?.verdict!=='limite_excedido'&&r.limit.includes('sintaxis'))future.push('Después comprobaría un resultado de la función con entradas y salida esperada conocidas.');
  const skills=r.trace.map(x=>x.id+' → '+(x.value??'faltan datos')).join('\n');
  return {pedido:r.goal,lenguaje:r.language.pieces.length?reportReading(r.language,true):"Sin respuesta pública para interpretar.",prompt:promptText(r.prompt),hechos:facts.join('\n'),interpretacion:r.idea,alternativa:r.rival,
    resultado:[r.result,...labels,r.limit].join('\n'),siguiente:future.join('\n'),aprendizaje:learn.join('\n'),habilidades:skills};
}
const heads={hechos:'Lo que observé',prompt:'Tu pedido y el resultado',lenguaje:'Cómo entiendo la respuesta del modelo',interpretacion:'Mi interpretación',alternativa:'Cómo distingo las explicaciones',resultado:'Qué quedó demostrado',
  siguiente:'Cómo lo comprobaría',aprendizaje:'Qué puedo aprender',habilidades:'Decisiones de Genesis'};
export function report(r){
  const parts=sections(r),out=['REVERSE · '+r.session+' · '+(r.authors.join(', ')||'sin modelo identificado'),
    'Evidencia · '+r.support];
  for(const k of Object.keys(heads).filter(k=>k!=='habilidades'))out.push('',heads[k],parts[k]);
  return out.join('\n');
}
export function answer(r,q){
  const s=sections(r),text=tidy(q,400).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  if(/autocritica|tu error|te equivocaste|te corregiste|tu lectura inicial|tus errores|error propio/.test(text))return auditText(r.language);
  if(/deep ?seek|lenguaje|que (?:dijo|quiso decir|significa|quedo pendiente|entendiste|falta verificar|propone|prometio|afirma)|rectific|se corrigio|vocabulario|traduce|en espanol|esta pendiente|se contradijo/.test(text))return followReading(r.language,text);
  const target=text.match(/\be(\d{1,3})\b/)?.[1];
  if(target)return r.observations[+target-1]?.text||'Ese evento no existe en el turno seleccionado.';
  if(/intern[oa]|cifrad|reasoning|privad|que penso|pensamiento/.test(text))return 'No tengo acceso al razonamiento privado del modelo. Mi interpretación se basa en lo registrado.\n'+s.interpretacion+'\n'+s.alternativa;
  if(/promp?t|consigna|mi (?:peticion|instruccion|orden|pedido|error)|que pedi mal|me equivoque|lo pedi mal|mi culpa|fue mio|como pedir|como lo pido|que debi pedir|quien fallo/.test(text))return s.prompt;
  if(/habilidad|genes[ií]s|que usaste/.test(text))return s.habilidades;
  if(/contraejemplo|laboratorio|7.?2|suma\(/.test(text))return labText();
  if(/aprend|entren|regla|transfer|ensen/.test(text))return s.aprendizaje;
  if(/alternativa|otra explicacion|y si|hipotesis|otra posibilidad|distinguir/.test(text))return s.alternativa+'\n'+s.siguiente;
  if(/prueb[ao]s? harias|que harias|siguiente|como lo (probar|verificar|comprobar)|que falta/.test(text))return s.siguiente;
  if(/por que|como (lo )?sabes|fuente|evidencia|en que te basas/.test(text))return s.hechos+'\n'+s.interpretacion+'\n'+s.resultado;
  if(/intent|estrateg|interpre|para que|buscaba|objetivo|explica/.test(text))return s.pedido+'\n'+s.interpretacion+'\n'+s.alternativa;
  if(/que (paso|hizo|viste|observ)|hechos|pasos/.test(text))return s.hechos;
  if(/resultado|demostr|segur|conclu|funcion|verific|afirm|logro|consiguio|limite/.test(text))return s.resultado;
  if(/todo|resumen|informe/.test(text))return report(r);
  return 'Puedo responder sobre tu prompt, hechos, interpretación, evidencia, alternativas, límites, siguiente prueba, aprendizaje y habilidades. También puedes escribir E2 o «contraejemplo».';
}
