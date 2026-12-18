import{readFileSync,writeFileSync}from'node:fs';
import{createHash}from'node:crypto';
import{entrenar36,clasificar36,temas36,normal36}from'../app/criterio36.mjs';
const file=s=>new URL(s,import.meta.url),hash=x=>createHash('sha256').update(x).digest('hex');
const texto=readFileSync(file('curso36.json'),'utf8'),curso=JSON.parse(texto);
const casos=Object.entries(curso).flatMap(([t,lista])=>lista.map(s=>[t,s]));
const etapas=[4,9,100].map(cantidad=>{
 const m=entrenar36(Object.fromEntries(temas36.map(k=>[k,curso[k].slice(0,cantidad)])));
 const estimaciones=[];
 for(let i=0;i<5;i++){
  const f=entrenar36(Object.fromEntries(temas36.map(k=>[k,curso[k].slice(0,cantidad).filter((_,j)=>j%5!==i)])));
  for(const t of temas36)curso[t].forEach((s,j)=>{if(j%5===i)estimaciones.push([t,clasificar36(f,s).tema])});
 }
 return {ejemplos:m.ejemplos.length,evaluadas:estimaciones.length,coinciden:estimaciones.filter(([a,b])=>a===b).length,abstenciones:estimaciones.filter(([a,b])=>b==='abierta').length}
});
const m=entrenar36(curso),datos=JSON.stringify(m);
const salida={etapas,corpus:hash(texto),modelo:hash(datos)};
if(process.argv.includes('--evaluar')){
 if(hash(readFileSync(file('../app/datos/criterio36.json')))!==salida.modelo)throw Error('El modelo no coincide con el entrenado.');
 const test=readFileSync(file('reserva36.json'),'utf8'),destino=JSON.parse(test);
 if(hash(test)!=='4e33c44e05a37b9d95927a4ce456add272c6b9e173800001c5080e8abd682eba')throw Error('Cambió la reserva');
 const usados=new Set(casos.map(([,s])=>normal36(s)));
 const resultados=Object.entries(destino).flatMap(([correcto,lista])=>lista.map(s=>{
  if(usados.has(normal36(s)))throw Error('Repetición');
  usados.add(normal36(s));
  return {consulta:s,correcto,elegido:clasificar36(m,s).tema}
 }));
 const total=resultados.length,aciertos=resultados.filter(r=>r.correcto===r.elegido).length,abiertas=resultados.filter(r=>r.elegido==='abierta'&&r.correcto!=='abierta').length;
 const resumen={total,aciertos,abiertas,errores:total-aciertos-abiertas,fueraDeTema:resultados.filter(r=>r.correcto==='abierta'&&r.elegido==='abierta').length};
 Object.assign(salida,{reserva:hash(test),resumen,resultados});
 writeFileSync(file('../../Pruebas36/entrenamiento.json'),JSON.stringify(salida,null,2));
 console.log(resumen)
}else writeFileSync(file('../app/datos/criterio36.json'),datos);
console.log(etapas)

