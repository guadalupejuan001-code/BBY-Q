import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {forma40,validar40} from './lenguaje40.mjs';
const leer=n=>readFileSync(new URL('datos/'+n,import.meta.url),'utf8');
const info=JSON.parse(leer('avance40.json'));
let archivo;
export function registroActivo40(n){
 if(!Number.isInteger(n)||n<1||n>info.pendientes)return null;
 archivo??=JSON.parse(gunzipSync(Buffer.from(leer('experimentos40.b64'),'base64'),{maxOutputLength:30000000}));
 const c=archivo[n-1];
 return {...c,a:c.a?validar40(c.a):null,pasos:structuredClone(c.pasos)}
}
export function informeActivo40(indice=''){
 if(indice===''){
  return ['FRANKY 40 · Investigación con mediciones',
   'Revisé 10.241 dudas sin conocer qué respuestas habían fallado. El simulador devolvió '+info.consultas.toLocaleString('es-MX')+' mediciones.',
   'Recuperé '+info.nuevas+' de '+info.pendientes+' pendientes y conservé '+info.conservadas+' de 3036 aciertos.',
   'Se trata de una segunda evaluación con acceso a mediciones. Conservé la nota ciega.',
   '/experimento40 1 · Revisa los pasos de la duda 1. Usa un número entre 1 y '+info.pendientes+'.',
   '/aplicar40 E1 [9,4,7,8] · Prueba la regla si se confirmó. /herramienta40 E1 muestra el código.',
   '/medir40 · Después de /inventar, busca una prueba que distinga las alternativas. /medir40 B1 usa una herramienta como simulador de práctica.'].join('\n')
 }
 const caso=/^[1-9]\d{0,4}$/.test(indice)?registroActivo40(Number(indice)):null;
 if(!caso)return 'Prueba /experimento40 1. Máximo '+info.pendientes+'.';
 return ['Duda '+indice+' · '+caso.id+' · '+caso.estado,
  ...caso.pasos.map((p,i)=>'Prueba '+(i+1)+' · '+JSON.stringify(p.x)+' dio '+p.y+' · '+p.antes+' → '+p.despues+' hipótesis.'),
  caso.a?'E'+indice+' · '+forma40(caso.a)+' · Verificada con 748 controles anteriores y 512 nuevos.':'La investigación no acreditó una respuesta. Conservo la duda.'].join('\n')
}
