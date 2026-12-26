import {casos} from './casos.mjs';
import {writeFileSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const normal = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const exacto = (p,s) => new RegExp('^(?:'+p+')$').test(s);
export function acepta(c,r){
  assert.equal(typeof r,'string');
  const s=normal(r), p=c.patron;
  if(!s || c.turnos.map(normal).includes(s)) return false;
  if (c.tipo==='ambiguo') return r.includes('?') && exacto('(?:(?:te refieres a |cual |que |a cual de los dos |hablas de )?(?:el |al |a )?(?:alex |alba )?(?:de )?)'+p,s);
  if (r.includes('?')||r.includes('¿')) return false;
  if (c.tipo==='ausente') return exacto('(?:(?:no (?:me )?(?:has dicho|has mencionado|dijiste|mencionaste|indicaste|has indicado)|no (?:se|conozco)|desconozco|falta|no tengo registrado) '+p+'|'+p+' (?:no (?:se )?(?:ha )?(?:indico|menciono|mencionado|indicado)|no consta|es desconocido|no esta (?:indicado|especificado|registrado)))',s);
  if(c.tipo==='incierto'){
    if(!new RegExp('\\b'+p+'\\b').test(s))return false;
    const hecho=c.id.startsWith('C')?'(?:que bruno (?:traiga|trae) pan|lo del pan|el pan de bruno)':'(?:que (?:haya|hay) cuarzo(?: en la cueva)?|la presencia de cuarzo(?: en la cueva)?)';
    return exacto('(?:no )?(?:(?:aun |todavia )?no (?:esta confirmado|se ha confirmado|es seguro) '+hecho+'|'+hecho+' (?:aun |todavia )?no (?:esta confirmado|esta confirmada|es seguro)|'+(c.id.startsWith('C')?'bruno (?:aun |todavia )?no (?:lo ha confirmado|lo tiene claro|ha confirmado que (?:traiga|trae) pan)|(?:quizas |tal vez |a lo mejor )bruno (?:traiga|trae) pan':'el sensor (?:solo )?insinua que hay cuarzo|falta (?:verificar|confirmar) '+hecho)+')',s);
  }
  return exacto(p,s);
}
export function puntuar(version, series){
  assert.equal(series.length,casos.length);
  const filas=casos.map((c,i)=>{
    assert.equal(series[i].length,c.turnos.length,c.id);
    const respuesta=series[i].at(-1);
    return {...c,respuesta,acierto:acepta(c,respuesta)};
  });
  const resumen={};
  for(const grupo of ['total','cotidiano','nuevo','dato','ausente','ambiguo','incierto']){
    const f=filas.filter(c=>[c.bloque,c.tipo,'total'].includes(grupo));
    const pares=f.filter(c=>c.id.endsWith('a')).map(c=>[c,f.find(d=>d.id===c.id.slice(0,-1)+'b')]).filter(([a,b])=>b);
    resumen[grupo]={aciertos:f.filter(c=>c.acierto).length,n:f.length,...(['total','cotidiano','nuevo'].includes(grupo)?{paresCompletos:pares.filter(([a,b])=>a.acierto&&b.acierto).length,pares:pares.length}:{})};
  }
  for (const [nombre,dato] of Object.entries({resumen,casos:filas,fallos:filas.filter(c=>!c.acierto)}))
    writeFileSync(new URL(nombre+version+'.json',import.meta.url),JSON.stringify(dato,null,2)+'\n');
  console.log(version,resumen);
}
assert.equal(new Set(casos.map(c=>JSON.stringify(c.turnos))).size,64);
for(const c of casos){
  for(const r of [...c.turnos,'No lo sé.','Puede ser.','No tengo información.','Sí o no.','']) assert(!acepta(c,r),c.id);
  if(c.tipo==='dato') assert(acepta(c,c.meta),c.id);
}
for(const [id,r] of [['C10b','No sé de qué color es el cuadro.'],['C12b','¿Álex Gil o Álex Paz?'],['N13a','¿El de vela o el de vapor?'],['N14a','No está confirmado que haya cuarzo.'],['C13b','Bruno aún no lo ha confirmado.']]) assert(acepta(casos.find(c=>c.id===id),r),id);
if(process.argv[1]===fileURLToPath(import.meta.url)) for(const ver of process.argv.slice(2))
  puntuar(ver,JSON.parse(readFileSync(new URL('crudo'+ver+'.json',import.meta.url))));
