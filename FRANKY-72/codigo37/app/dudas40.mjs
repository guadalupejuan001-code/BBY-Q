// Solo lectura en la interfaz de revisión. Los programas de búsqueda
// no importan este módulo ni reciben las preguntas del histórico.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
let dudas;
export function pregunta40(arg){
 dudas??=gunzipSync(Buffer.from(readFileSync(new URL('./datos/dudas40.b64',import.meta.url),'utf8'),'base64'),
   {maxOutputLength:12*1024*1024}).toString().trimEnd().split('\n');
 if(!/^[1-9]\d{0,5}$/.test(arg)||Number(arg)>dudas.length)
  return 'Elige una duda entre 1 y '+dudas.length+'. Prueba /duda40 1.';
 const r=JSON.parse(dudas[Number(arg)-1]);
 return ['Duda '+arg+' de '+dudas.length+' · '+r.id,
  'Antes del examen quedaron '+r.opciones+' comportamientos distintos compatibles con los ejemplos.',
  'Para distinguir dos de ellos propuse esta entrada de prueba.',JSON.stringify(r.entrada),
  'Elegí '+r.propuesta+' y predije '+r.predicciones[0]+'.',
  'La alternativa '+r.alternativa+' predijo '+r.predicciones[1]+'.',
  'La regla elegida falló en el examen. La medición posterior está en /experimento40 '+arg+'.'].join('\n')
}
