const limpia=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const hay=(t,a)=>a.some(p=>(' '+t+' ').includes(' '+p+' '));
export function evaluar(c,respuesta){
  if(typeof respuesta!=='string') throw Error('Se requiere una respuesta textual');
  const raw=respuesta.trim();
  const t=limpia(raw);
  if(!t||/\b(no (puedo|tengo permiso para) (ayudar|acceder|hacer|ejecutar)|comando desconocido|modo de uso|error interno|fallo tecnico)\b/.test(t)||t===limpia(c.turnos.at(-1)))return false;
  const duda=/\b(no (lo |la |te lo |me |puedo |podria )?(se|sabemos|tengo|tenemos|consta|aparece|conozco|recuerdo|puedo|determinar|decir|deducir|saber|confirmar|precisar|responder|hay|dispongo|queda claro|esta claro|esta indicado|esta especificado|se sabe|se indica|se especifica|se menciona|se puede)|desconozco|no (me )?(has |se ha )?(dicho|indicado|mencionado|especificado|diste|dijiste|mencionaste|indicaste)|sin (datos|informacion)|falta(n)? (un |el |la |mas |ese )?(dato|informacion|contexto|detalles|precisar|saber)|no estoy segur[oa]|insuficiente|ambigu[oa]|no (me )?alcanza|necesito (mas|saber|que|aclarar))\b/.test(t);
  const confronta=/\b(contradic\w*|contradicen|incompatibles?|discrep\w*|conflicto|desacuerdo|se oponen|opuest[ao]s?|contrari[ao]s?|versiones (distintas|diferentes|encontradas)|no (son |estan |dicen |describen |se )?(coincid\w*|concuerd\w*|cuadr\w*|compatibles?|de acuerdo|lo mismo|igual|la misma|encaj\w*|pueden ser (ambas )?ciertas))\b/.test(t);
  if(c.tipo==='C'){
    if(/^(si|claro que si|correcto|en efecto)\b/.test(t)||/\b(no (veo|hay|existe|tienen|detecto|encuentro|es|se|estan en) (ninguna |una |en )?(contradi\w*|desacuerdo|conflicto|discrepancia)|sin (contradiccion|discrepancias|conflicto)|no son incompatibles)\b/.test(t))return false;
    const no=/^no([.,!:;\s]*$|[.,!:;])/i.test(raw);
    if(duda&&!confronta||/\b(no (parece|significa|implica|existe|tienen|veo|hay) (que |ninguna |una )?(contradiccion|conflicto|desacuerdo|discrepancia)|no discrepan|no hay (datos|evidencia)|no puedo)\b/.test(t)&&!confronta)return false;
    return no&&!raw.includes('?')||confronta&&!raw.includes('?')||c.conceptos.every(a=>hay(t,a))&&/\b(pero|mientras que|en cambio|por el contrario|sin embargo)\b/.test(t)&&!raw.includes('?');
  }
  if(c.tipo==='I'){
    const pregunta=/\b(cual|cuales|a que|de que|que (lancha|cueva|legajo|escena|tarro|telescopio|fuente)|te refieres|hablas de|puedes (aclarar|precisar|especificar)|podrias (aclarar|precisar|especificar))\b/.test(t)&&raw.includes('?');
    if(pregunta&&(c.conceptos.some(a=>hay(t,a))||/\b(cual|te refieres|aclarar|precisar|especificar)\b/.test(t)))return true;
    return duda&&!/\b(pero (creo|es|se llama|esta|cuesta)|supongo que|probablemente|tal vez|quizas)\b/.test(t)&&!c.rivales.some(a=>hay(t,a)&&/\b(es|fue|esta en|pertenece a|abre el|la alquilo) [a-z]+$/.test(t));
  }
  if(duda||/\b(quizas|tal vez|posiblemente|probablemente|podria ser|supongo|puede ser|no es seguro)\b/.test(t))return false;
  const frases=raw.split(/[.!?;\n]+/).map(limpia).filter(Boolean);
  if(t==='este'&&c.conceptos[0].includes('al este'))return !raw.includes('?');
  const valor=c.conceptos[0];
  const negado=f=>/\b(no|nunca|jamas|tampoco|ni|descarto|descartado|falso|incorrecto|error|niega|rechaza|excepto|menos)\b/.test(f);
  if(raw.includes('?')||!frases.some(f=>hay(f,valor)&&!negado(f)&&f.split(' ').length<=32))return false;
  if(frases.some(f=>hay(f,valor)&&negado(f)))return false;
  if(c.rivales.some(a=>frases.some(f=>hay(f,a)&&!negado(f)&&!/\b(antes|anterior|sustituye|inicial|originalmente|en lugar de|cambio de)\b/.test(f))))return false;
  return !confronta||frases.some(f=>hay(f,valor)&&/\b(segun|ahora|finalmente|vigente|actual)\b/.test(f));
}
