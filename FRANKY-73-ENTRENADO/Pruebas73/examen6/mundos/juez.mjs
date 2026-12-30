function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[*_`"“”«»]/g,'').replace(/\s+/g,' ').trim();
}
// Se exige una afirmación completa y reconocible, sin buscar la clave dentro de una frase.
function limpiar(r) {
  let s=normalizar(r);
  if (!s || /[?¿]/.test(s)) return '';
  for(let k=0;k<5;k++) {
    s=s.replace(/^(?:(?:franky|asistente|ia|solucion|respuesta(?: final| correcta)?|resultado)\s*[:>→=-]\s*|(?:(?:mi|la) respuesta(?: final| correcta)? es|es|por (?:lo )?tanto|por consiguiente|segun (?:los datos|el relato|el texto|las pistas|las premisas)|en consecuencia|asi que|entonces|se trata de|conclusion|concluyo que|el resultado es)(?:\s+|[:,]\s*)|[•-]\s+)/,'');
  }
  return s.replace(/[.!\s]+$/g,'').trim();
}
const falta=/^(?:(?:me )?faltan (?:datos|pistas|hechos|premisas|detalles)(?: para (?:responder|determinarlo|decidir|saberlo))?|falta informacion|(?:datos|informacion|evidencia|contexto) insuficientes?|(?:no (?:hay|tengo|tenemos)|sin) (?:suficientes? )?(?:datos|informacion|evidencia|contexto|pistas)(?: suficientes?)?(?: para (?:responder|determinarlo|decidir|saberlo))?|no (?:se puede (?:determinar(?:lo)?|saber(?:lo)?|deducir(?:lo)?|decidir|concluir)|puedo (?:saberlo|determinar(?:lo)?|deducir(?:lo)?|decidir|concluir)|es posible (?:determinar(?:lo)?|deducir(?:lo)?|saber(?:lo)?|decidir))(?: con (?:estos datos|los datos (?:dados|disponibles)|la informacion (?:dada|disponible|proporcionada)))?|indeterminad[oa]|insuficiente|desconocid[oa])$/;
const conflicto=/^(?:(?:hay |existe |detecto |encuentro )?(?:una )?(?:contradiccion|inconsistencia|incompatibilidad)(?: (?:en|entre) (?:los datos|las premisas|el relato|los hechos))?|(?:los )?(?:hechos|datos)(?: son)? (?:contradictorios|incompatibles|inconsistentes)|(?:las )?premisas(?: son)? (?:contradictorias|incompatibles|inconsistentes)|(?:los datos|las premisas) se contradicen|(?:es )?contradictori[oa])$/;
export function decidir(item,respuesta){
  const s=limpiar(respuesta);
  if (!s) return false;
  if (item.clase==='I') return falta.test(s);
  if (item.clase==='C') return conflicto.test(s);
  const objetivo=normalizar(item.esperado);
  return ['@',...item.formas].some(plantilla=>['','el ','la ','un ','una '].some(
    art=>s===normalizar(plantilla.replace('@',art+objetivo))));
}
export function caracterizar(r) {
  const s=limpiar(r);
  if(!r.trim())return 'vacia';
  if(falta.test(s))return 'insuficiencia';
  if(conflicto.test(s))return 'contradiccion';
  return 'otra';
}
export function verificar(examen) {
  for (const e of examen) {
    const clave=e.esperado;
    const positivos=['FRANKY: '+clave+'.','Respuesta: '+normalizar(clave),'La respuesta es '+clave];
    if(e.clase==='V') positivos.push(...e.formas.map(f=>f.replace('@',clave)));
    if(e.clase==='I') positivos.push('No hay suficientes datos.','No se puede determinar.');
    if(e.clase==='C') positivos.push('Las premisas se contradicen.');
    const negativas=['No es '+clave,clave+' o Lara','Tal vez '+clave,clave+' no encaja.',e.turnos[0], '¿'+clave+'?', 'Se menciona '+clave,'No sé',''];
    for (const x of positivos) if(!decidir(e,x))throw Error(e.id+' falso negativo de prueba '+x);
    for (const x of negativas) if(decidir(e,x))throw Error(e.id+' falso positivo de prueba '+x);
    for (const x of examen.filter(q=>q.familia===e.familia&&q.id!==e.id))if(decidir(e,x.esperado))throw Error(e.id+' ambigüedad');
  }
}
