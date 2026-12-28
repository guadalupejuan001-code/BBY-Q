import {readFileSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
execFileSync('sha256sum',['--check','SELLO.sha256']);
const leer = f=>JSON.parse(readFileSync(f,'utf8'));
const guardar = (f,o)=>writeFileSync(f, JSON.stringify(o,null,2)+'\n');
const banco = leer('problemas.json');
const ids = banco.map(([id])=>id);
const oraculos = leer('oraculos.json');
const salidas = leer('salidas-B.json');
assert.equal(ids.length,50);
assert.equal(new Set(ids).size,50);
assert.deepEqual(ids,Object.keys(oraculos));
assert.deepEqual(ids,salidas.map(r=>r.id));
const norm = v=>String(v??'').trim().normalize('NFKC').toLowerCase().replaceAll('^','').replaceAll(' ','');
const alias = {
  'm²':['metros cuadrados'],'m':['metros','metro'],'cm²':['centímetros cuadrados'],
  'cm':['centímetros'],'m³':['metros cúbicos'],'V':['voltios','volt'],'A':['amperios','amp'],
  'W':['vatios','watts'],'Ω':['ohmios','ohm','ohms'],'J':['julios','joules'],'N':['newtons'],
  'm/s':['metros por segundo'],'m/s²':['metros por segundo al cuadrado'],
  'euros':['€','euro','eur'],'bytes':['byte','octetos','B'],'min':['minutos','minuto'],
  'índice':['','indice'],'átomos':['atomos'],'líneas':['lineas'],'iteraciones':['veces'],
  'ciervos/km²':['ciervos por km²']
};
function alta(v) {
  return typeof v==='number' ? v>=0.8 : ['alta','muyalta','high','muy_alta'].includes(norm(v));
}
function unidadCoincide(base,u) {
  if(base==='bytes' && u==='b') return false;
  return [base,...(alias[base]??[])].map(norm).includes(norm(u));
}
const filas = salidas.map((r,i)=>{
  const {id,valor,unidad,confianza} = r;
  const [esperado,unidadEsperada,razon] = oraculos[id];
  assert(esperado===null ? id.startsWith('X') : Number.isSafeInteger(esperado) && !id.startsWith('X'));
  const valida = Number.isFinite(valor) || valor===null;
  const acierto = valida && valor===esperado;
  const clase = !valida ? 'invalida' :
    esperado===null ? (acierto ? 'abstencionValida':'respuestaIndebida') :
    acierto ? 'correcta' : valor===null ? 'omision' : 'numeroErroneo';
  const unidadOK = esperado!==null && Number.isFinite(valor) ? unidadCoincide(unidadEsperada,unidad) : null;
  return {id,texto:banco[i][1],esperado,unidadEsperada,razon,...r,acierto,clase,alta:alta(confianza),unidadOK};
});
function resumen(f) {
  const contar = p=>f.filter(p).length;
  const errores = f.filter(x=>!x.acierto);
  const respuestasErroneas = errores.filter(x=>Number.isFinite(x.valor));
  const cl = c=>contar(x=>x.clase===c);
  return {n:f.length,aciertos:contar(x=>x.acierto),correctas:cl('correcta'),abstencionesValidas:cl('abstencionValida'),
    omisiones:cl('omision'),numerosErroneos:cl('numeroErroneo'),respuestasIndebidas:cl('respuestaIndebida'),
    invalidas:cl('invalida'),errores:errores.length,erroresAlta:errores.filter(x=>x.alta).length,
    erroresSinAlta:errores.filter(x=>!x.alta).length,respuestasAlta:contar(x=>x.alta&&Number.isFinite(x.valor)),
    respuestasErroneasAlta:respuestasErroneas.filter(x=>x.alta).length,
    respuestasErroneasSinAlta:respuestasErroneas.filter(x=>!x.alta).length,
    unidadesEvaluadas:contar(x=>x.unidadOK!==null),discrepanciasUnidad:contar(x=>x.unidadOK===false),
    discrepanciasUnidadConValorExacto:contar(x=>x.acierto&&x.unidadOK===false)};
}
const comparacion={version:'B',total:resumen(filas),determinados:resumen(filas.filter(x=>x.esperado!==null)),
  bloques:Object.fromEntries([...new Set(ids.map(id=>id[0]))].map(b=>[b,resumen(filas.filter(x=>x.id[0]===b))]))};
guardar('comparacion.json',comparacion);
guardar('fallos.json',filas.filter(x=>!x.acierto));
guardar('unidades.json',filas.filter(x=>x.unidadOK===false));
guardar('evaluacion.json',filas);
console.log(JSON.stringify(comparacion.total,null,2));
