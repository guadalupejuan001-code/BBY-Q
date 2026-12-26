import {estadoBanco40} from './banco40.mjs';
// El banco del laboratorio es de solo lectura. Los puntos del laboratorio nunca
// pasan al perfil personal. Se descomprime una página de expresiones a la vez.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {arbol29,computar29,entrada29,forma29,rasgos29,complejidad29} from './formula29.mjs';
import {idioma29} from './idioma29.mjs';
const leer=nombre=>readFileSync(new URL('datos/'+nombre,import.meta.url),'utf8');
const info=JSON.parse(leer('entrenamiento38.json'));
const idValido=id=>typeof id==='string'&&/^r[a-z0-9]{6}$/.test(id);
const numero=n=>n.toLocaleString('es-MX');
const practica=info.practicas.map(({a,id,ganada})=>{
 if(!idValido(id))throw Error('Identificador de la biblioteca inválido.');
 return {id,a:arbol29(a),ganada:!!ganada}
});
let paginas;
function hojas(){return paginas??=leer('banco38.b64').trimEnd().split('\n')}
function hoja(k){
 const pagina=hojas()[k];
 if(!pagina)return [];
 const filas=JSON.parse(gunzipSync(Buffer.from(pagina,'base64'),{maxOutputLength:4_194_304}));
 if(!Array.isArray(filas)||filas.length>4096)throw Error('Página de entrenamiento incompatible.');
 return filas.map(([id,a,metodo])=>{if(!idValido(id)||Math.floor(parseInt(id.slice(1),36)/4096)!==k)throw Error('Página de reglas incoherente.');return {id,a:arbol29(a),metodo}})
}
export function obtener38(id){
 if(!idValido(id))return null;
 return hoja(Math.floor(parseInt(id.slice(1),36)/4096)).find(t=>t.id===id)??null
}
// Un barrido por lote. Para filtrar el catálogo se usan solo las entradas de
// ajuste. La selección por complejidad y el examen se hacen en el coordinador.
export function buscarEnBanco38(lote,detener=()=>false){
 const consultas=lote.map(({id,ajuste})=>({id,entradas:ajuste.map(([x,y])=>[x,y,rasgos29(x)]),coincidencias:[]}));
 for(let k=0;k<hojas().length;k++){
  if(detener())return new Map();
  for(const fila of hoja(k)){
   for(const {entradas,coincidencias} of consultas){
    let acierto=true;
    try{
     for(const [x,y,rasgos] of entradas)if(computar29(fila.a,x,rasgos)!==y){acierto=false;break}
    }catch{acierto=false}
    if(acierto){
     coincidencias.push(fila);
     if(coincidencias.length>64){
      coincidencias.sort((a,b)=>complejidad29(a.a)-complejidad29(b.a)||a.id.localeCompare(b.id));
      coincidencias.length=64
     }
    }
   }
  }
 }
 return new Map(consultas.map(c=>[c.id,c.coincidencias]))
}
export function instalarBanco38(p){
 Object.defineProperty(p,'banco38',{value:practica,configurable:true,enumerable:false});
 return p
}
const mostrar=t=>t.id+' · '+forma29(t.a);
export const ayuda38=[
 'FRANKY 70 · /entrenamiento muestra los resultados del laboratorio.',
 '/aprendidas filtra el catálogo. Prueba /aprendidas cuadrados pares o /aprendidas r00001j.',
 '/aplicar r00001j [4,1,3] evalúa una fórmula sin modificar el perfil.',
 'Con el chat cerrado, bash ~/REVERSE/iniciar --lote8 tareas.json pide hasta ocho tareas a la vez.',
 'Usa --lote-total en lugar de --lote8 para buscar también en todo el catálogo. Puede tardar más.'
].join('\n');
export function informe38(){
 const c=info.control;
 return [
  estadoBanco40(),
  'Histórico de la edición 38',
  info.piloto?'Informe de calibración · parcial':'Entrenamiento de tres horas · problemas numéricos generados',
  numero(info.iniciales)+' de '+numero(info.tareas)+' tareas superaron los controles y las 64 comprobaciones adicionales.',
  'Tras 160 pruebas nuevas por solución quedaron '+numero(info.resueltas)+' tareas confirmadas.',
  'Pico de '+info.pico+' tareas distintas que luego aprobaron. Media de '+info.media.toFixed(2)+' tareas durante el trabajo de los hilos.',
  'En el examen final sobre los mismos '+numero(c.tareas)+' casos, con búsqueda ampliada resolví '+numero(c.con)+' y con seis reglas, '+numero(c.sin)+'.',
  'Catálogo · '+numero(info.reglas)+' fórmulas distinguibles por sus predicciones superaron otras 160 pruebas cada una. Descarté '+numero(info.descartadas)+'.',
  'Entre ellas, '+numero(info.transferidas)+' se obtuvieron por transferencia. Uso una selección de '+practica.length+' en lotes. Con --lote-total consulto el catálogo completo.',
  'Las cifras describen este laboratorio. Tu racha y tus puntos siguen separados.',
  'Prueba /aprendidas o /aplicar r00001j [4,1,3].'
 ].join('\n')
}
export function entrenadas38(q){
 const n=idioma29(q);
 if(n==='/entrenamiento'||['que aprendiste en las tres horas','que aprendiste con el flow','como te fue en el entrenamiento'].includes(n))return informe38();
 if(n==='/aprendidas'||n.startsWith('/aprendidas ')){
  const filtro=n.slice(11).trim();
  if(idValido(filtro)){
   const t=obtener38(filtro);
   return t?mostrar(t)+' · '+t.metodo+' · 160/160 pruebas finales.\n/aplicar '+t.id+' [4,1,3]':'No hay una regla aprobada con ese identificador.'
  }
  const halladas=[];
  if(!filtro)halladas.push(...practica.slice(0,8));
  else{
   const partes=filtro.split(/\s+/).slice(0,6);
   for(let k=0;k<hojas().length&&halladas.length<8;k++){
    for(const t of hoja(k)){
     const nombre=idioma29(forma29(t.a));
     if(partes.every(x=>nombre.includes(x)))halladas.push(t);
     if(halladas.length===8)break
    }
   }
  }
  return halladas.length?['Selección del catálogo · '+numero(info.reglas)+' reglas disponibles.',...halladas.map(mostrar),'Prueba /aplicar '+halladas[0].id+' [4,1,3].'].join('\n'):'No encontré coincidencias. Prueba /aprendidas suma o /aprendidas máximo.'
 }
 if(n==='/aplicar'||n.startsWith('/aplicar ')){
  const m=q.match(/^\/aplicar\s+(r[0-9a-z]{6})\s+(\[.*\])$/i);
  if(!m)return 'Escribe /aplicar r00001j [4,1,3].';
  const t=obtener38(m[1].toLowerCase());if(!t)return 'Usa /aprendidas para ver las fórmulas disponibles.';
  let x;try{x=JSON.parse(m[2])}catch{return 'Necesito una lista de enteros. Prueba con [4,1,3].'}
  return mostrar(t)+'\nResultado · '+computar29(t.a,entrada29(x))+'. Es una predicción de la regla y no genera puntos.'
 }
 return null
}

// Lectura acotada para cotejar un problema sin etiquetas en la conversación.
// Cada página conserva sus comprobaciones originales y se libera al avanzar.
export function* paginas60(){
 for(let k=0;k<hojas().length;k++)yield hoja(k)
}
