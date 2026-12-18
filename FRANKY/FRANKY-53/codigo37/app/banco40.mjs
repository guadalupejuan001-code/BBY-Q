// Catálogo de laboratorio. No contiene ejemplos de examen ni suma recompensas.
import {readFileSync} from 'node:fs';
import {validar40,forma40} from './lenguaje40.mjs';
const banco=JSON.parse(readFileSync(new URL('./datos/inventos40.json',import.meta.url),'utf8'));
export function buscarBanco40(id){
 if(typeof id!=='string'||!/^B[1-9][0-9]{0,6}$/i.test(id))return null;
 const fila=banco.programas[Number(id.slice(1))-1];
 return fila?validar40(fila[0]):null;
}
export function memoriaBanco40(){return banco.programas.slice(0,24).map(([a])=>validar40(a))}
const n=v=>v.toLocaleString('es-MX');
export function estadoBanco40(){
 const {total,resueltas,fallos,abstenciones,estructuras,programas,porTarea}=banco;
 if(!total)return 'El examen de FRANKY 40 sigue pendiente.';
 return ['FRANKY 40 · Examen ciego de las tareas pendientes de la edición 38.',
  n(resueltas)+' de '+n(total)+' resueltas con '+porTarea+' controles externos por acierto. '+n(fallos)+' fallos y '+n(abstenciones)+' abstenciones.',
  n(programas.length)+' programas superaron al menos una tarea completa. Comparten '+n(estructuras)+' estructura de cálculo.',
  'Sumé un rasgo de la lista al resto de dividir otro rasgo por una constante. Por ejemplo, B1 calcula '+forma40(programas[0][0])+'.',
  'En /duda40 1 puedes ver dos hipótesis que diferían antes del examen.',
  'El mismo programa puede resolver varias tareas y fallar en otras. El laboratorio no suma puntos personales.',
  'Prueba /aplicar40 B1 [2,4,6] o /herramienta40 B1.'].join('\n')
}

let pruebas;
export function evidencia40(a){
 pruebas??=new Map(banco.programas.map(([t,aciertos,tareas])=>[JSON.stringify(t),{aciertos,tareas}]));
 const e=pruebas.get(JSON.stringify(a));
 return e?{...e}:null;
}
export function balance40(){
 const c=banco.conteo;
 if(!c)return estadoBanco40();
 return 'En la edición 40 resolví '+n(banco.resueltas)+' de '+n(banco.total)+' pendientes. Antes del examen marqué '+
  n(c.ambiguas.n)+' tareas con distintas predicciones compatibles. Acerté '+n(c.ambiguas.aciertos)+' de ellas. '+
  'Entre las '+n(c.sinDiscrepancia.n)+' restantes fallé '+n(c.sinDiscrepancia.fallos)+'. Una sola regla observada no garantiza certeza. Usa /duda40 1 para ver un desacuerdo.'
}
