import { readFileSync, writeFileSync } from 'node:fs';
import { deepStrictEqual } from 'node:assert/strict';
import { casos } from './reserva.mjs';
function archivo(nombre){return new URL(nombre+'.json',import.meta.url);}
function guardar(nombre,objeto){writeFileSync(archivo(nombre),JSON.stringify(objeto,null,2)+'\n');}
const normal = s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const contiene=(s,pat)=>new RegExp('(?:^| )(?:'+pat+')(?: |$)').test(s);
const articulo='(?:(?:a |en |con |de |hacia |para |por |al |del |a las |a la )?(?:el |la |los |las |mi |tu |su |un |una |unos |unas |color |el color |la de |el de |las de |de color )?)';
const unidad='(?: euros?| eur| paginas?| nudos?| alas?| piedras?| personas?| comensales?| horas?| h| en total| de la manana| materno| de roca)?';
// Sólo admitimos una respuesta directa en la primera oración o una cláusula declarativa corta.
const predicado='(?:es|son|era|sera|seria|es para|fue|fueron|resulta ser|se llama|se llaman|se trata de|te toca|te toco|toco|hacen|hicieron|hay|tenes|tienes|tendras|tengo|esta|estan|estaba|queda|quedo|quedaron|quedan|quedais|quedamos|siguen|seguimos|seguis|se quedo|lo dejaste|lo pasaste|lo pusiste|la dejaste|lo guardaste|vas a encontrar|encontraras|puedes abrir|podes abrir|abrir|llega antes|llega primero|ganaste|ganas|leiste|equivalen|vale|pagan|paga mas|vive|duerme|puede posarse|puedes borrarlo|representan|suman|son en total|viene|termino|se desplazo|se movio|pesa mas|pesan mas|tiene|tenia|se ocupa|gano|usas|usan)';
const cierre='(?: llega antes| llega primero| es quien paga mas| paga mas| abre| abre ese dia| se ocupa de las plantas| se encarga de las plantas| pesa mas| pesan mas| gano| sale en medio| se queda| es el ganador| es la respuesta| es correcto| hoy| ahora)?';
function puntuar(texto,esperado,contrario){
  const todo=normal(texto);
  if(!contiene(todo,esperado))return 'ausente';
  if(contiene(todo,contrario))return 'ambas';
  if(contiene(todo,'no|ni|nunca|jamas|tampoco|ningun[oa]?|sin|excepto|menos|falso|incorrect[oa]|descart[oa]|en vez de|en lugar de|quizas?|tal vez|puede que|podria|posiblemente|probablemente|supongo|dudo|parece|creo|si|o|depende|ejemplo|imagina|dices|mencionas|preguntas|opcion|alternativa'))return 'negacion o reserva';
  const frase=texto.trim().split(/[.!;\n]/u)[0];
  if(/[¿?]/u.test(frase))return 'pregunta';
  const base=normal(frase).replace(/^(?:claro|vale|bien|entonces|pues|la respuesta es|en ese caso|segun lo que cuentas) /,'');
  const foco=base.split(/ (?:porque|ya que|pues|dado que|puesto que|asi que) /)[0];
  const directo=new RegExp('^'+articulo+'(?:'+esperado+')'+unidad+cierre+'$');
  if(directo.test(foco))return 'acierto';
  const corto=new RegExp('^(?:[a-z0-9]+ ){0,7}'+predicado+' '+articulo+'(?:'+esperado+')'+unidad+cierre+'$');
  return corto.test(foco)?'acierto':'sin afirmacion directa';
}
function evaluar(version) {
  const salida=JSON.parse(readFileSync(archivo(version),'utf8'));
  deepStrictEqual(salida.map(({caso,turnos})=>({caso,turnos})),casos.map(({caso,turnos})=>({caso,turnos})));
  return salida.map(({caso,respuestas},i)=>{
    const {esperado,contrario}=casos[i], respuesta=respuestas.at(-1);
    const motivo=puntuar(respuesta,esperado,contrario);
    return {caso,esperado,respuesta,motivo,ok:motivo==='acierto'};
  });
}
const A=evaluar('A'),B=evaluar('B');
guardar('fallos',Object.fromEntries(Object.entries({A,B}).map(([v,datos])=>[v,datos.filter(d=>!d.ok)])));
const chats=A.map(({caso,ok,motivo,respuesta},i)=>({caso,A:ok,B:B[i].ok,motivoA:motivo,motivoB:B[i].motivo,cambioTexto:respuesta!==B[i].respuesta}));
const pares=chats.filter((_,i)=>!(i%2)).map(({caso,A,B},i)=>({caso:caso.slice(0,-1),A:A&&chats[i*2+1].A,B:B&&chats[i*2+1].B}));
function contar(filas) {
  const n=f=>filas.filter(f).length;
  return {total:filas.length,A:n(x=>x.A),B:n(x=>x.B),ambas:n(x=>x.A&&x.B),soloB:n(x=>!x.A&&x.B),soloA:n(x=>x.A&&!x.B),ninguna:n(x=>!x.A&&!x.B)};
}
const resumen=Object.fromEntries(['C','M',''].map(p=>[p||'total',{chats:contar(chats.filter(d=>d.caso.startsWith(p))),pares:contar(pares.filter(d=>d.caso.startsWith(p)))}]));
guardar('comparacion',{resumen,chats,pares});
console.log(JSON.stringify(resumen,null,2));
