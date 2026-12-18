// Entradas anónimas de longitud variable. La política de la 33 sigue eligiendo el método.
import {readFileSync} from 'node:fs';
import {decidir33, revisar33} from './apoyo33.mjs';
const modelo = JSON.parse(readFileSync(new URL('./datos/eleccion33.json',import.meta.url)));
const tablas = JSON.parse(readFileSync(0,'utf8'));
function inferir(xs) {
  const a = [...new Set(xs)];
  const lote = a.slice(0,Math.min(48,Math.max(4,Math.floor(a.length/3))));
  const plan = decidir33(modelo,lote.map(s=>[s]));
  const metodo = plan.elegidas[0]?.metodo;
  const grave = xs.reduce((z,s)=>z+Number(BigInt(JSON.parse(s))!==BigInt(s)),0);
  // Una columna constante no permite inducir una relación. La pérdida de lectura
  // se puede medir directamente sobre los registros completos, sin extrapolar.
  if(grave && a.length<4) {
    const after=xs.filter(s=>BigInt(JSON.parse(JSON.stringify(s)))!==BigInt(s)).length;
    return {metodo:'contraste_directo',operador:after?null:'decimal',diferencias:grave,
            observados:xs.length,despues:after,solo_lectura:true};
  }
  if(metodo!=='vuelta') return {metodo:metodo??null,diferencias:grave,operador:null};
  const opciones = [false,true].map(exacto=>({
      decimal:exacto, fallos:revisar33(plan,lote.map(s=>[s]),exacto).errores
  })).sort((a,b)=>a.fallos-b.fallos);
  const mejor=opciones[0];
  if (mejor.fallos || !mejor.decimal || !grave)
    return {metodo,opciones,diferencias:grave,operador:null};
  const errores=xs.filter(s=>BigInt(JSON.parse(JSON.stringify(s)))!==BigInt(s)).length;
  return {metodo,opciones,operador:errores?null:'decimal',diferencias:grave,
          observados:lote.length,reservados:a.length-lote.length,despues:errores};
}
console.log(JSON.stringify(tablas.map(inferir)));

