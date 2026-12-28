import {constancia33,cambios33} from './constancia33.mjs';
import {decidir33,revisar33} from './apoyo33.mjs';
import {ley33} from './apoyo33.mjs';
import {ampliar33,reto33} from './salto33.mjs';
import {nombres33} from './series33.mjs';
import {permutar33,numeros33,mezclar33} from './numeros33.mjs';
import {final33,nombresFinal33} from './final33.mjs';
const media=v=>{const t=v.slice().sort((a,b)=>a-b);return (t[Math.floor((t.length-1)/2)]+t[Math.floor(t.length/2)])/2};
const redondear=x=>+x.toFixed(2);
export function medir33(m,d,seed=33){
 const {r}=numeros33(seed);
 const tablas=d.tablas.map(t=>{
  // Se permutan los campos completos y se omite toda etiqueta antes de elegir.
  const p=mezclar33(t.columnas.map((_,i)=>i),r);
  const matriz=permutar33(t.datos,p);
  const plan=decidir33(m,matriz),extras=constancia33(matriz);
  const diferencias=cambios33(extras,matriz);
  const simple=revisar33(plan,matriz),preciso=revisar33(plan,matriz,true);
  return {nombre:t.nombre,n:matriz.length,p,extras,diferencias,columnas:p.map(i=>t.columnas[i]),reglas:plan.elegidas.map(e=>({i:e.i,nombre:nombres33[e.i],ley:ley33(e)})),simple,preciso}
 });
 const huellas=Object.entries(d.huellas).map(([semilla,original])=>{
  const convertido=String(BigInt(JSON.parse(original))),copia=JSON.parse(JSON.stringify(original));
  return {semilla,original,convertido,diferencia:String(BigInt(convertido)-BigInt(original)),copia}
 });
 // Cálculo descriptivo separado de las decisiones del selector.
 const tiempos=[];
 for(const s of d.series){
  const filas=d.tablas[s.tabla].datos.map(f=>f.map(Number));
  const pares=new Map();
  for(const [g,k,n,cpu,pared]of filas){
   if(!pares.has(g))pares.set(g,[null,null]);
   if(![0,1].includes(k)||n<=0||pares.get(g)[k])throw Error('Par no válido.');
   pares.get(g)[k]=[cpu/n,pared/n]
  }
  if([...pares.values()].some(t=>!t[0]||!t[1]))throw Error('Falta una medición.');
  for(const [k,reloj]of ['cpu_ns','wall_ns'].entries()){
   const a=[...pares.values()].map(t=>t[0][k]),b=[...pares.values()].map(t=>t[1][k]);
   const datos={base:redondear(media(a)),variante:redondear(media(b)),cambio_pct:redondear((media(b)/media(a)-1)*100),pares_mas_rapidos:a.filter((v,i)=>b[i]<v).length};
   tiempos.push({fase:s.fase,perfil:s.perfil,reloj,n:a.length,...datos,coincide:Object.entries(datos).every(([k,v])=>v===s.publicado[reloj][k])})
  }
 }
 const resumen=d.medidas.Deduccion.map(([bus,carga,a,b,p,g,n])=>({bus,carga,antes:a/1000,despues:b/1000,cambio:p/100,ganados:g,n})).sort((a,b)=>b.cambio-a.cambio);
 return {seed,tablas,huellas,tiempos,resumen,conteo:d.tablas.reduce((s,t)=>s+t.datos.length,0)}
}
export function ronda33(m,seed){
 const {r}=numeros33(seed);
 return mezclar33(nombresFinal33.map((_,j)=>j),r).map(j=>{
  const valor=r(4294967296),t=reto33(j,valor),plan=ampliar33(m,t);
  const sana=revisar33(plan,t.sana);
  const pruebas=t.observadas.map(f=>revisar33(plan,f));
  const halladas=pruebas.filter((p,k)=>p.resultados.some(x=>x.i===t.espera[k]&&x.errores.length)).length;
  const acierta=t.espera.length===plan.elegidas.length&&plan.elegidas.every(x=>t.espera.includes(x.i));
  return {j,semilla:valor,nombre:j===11?'distancia circular':nombresFinal33[j],metodos:plan.elegidas.map(z=>nombres33[z.i]),plan,sana,pruebas,halladas,acierta}
 })
}
export function taller33(m,d,b,salto,alcance){
 let ultima=null;
 const reset=()=>{ultima=null};
 function turno(q){
  const n=q.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[¿?¡!]/g,'').replace(/\s+/g,' ');
  if(n==='/nuevo'||n==='/reiniciar-temas confirmar')reset();
  if(n==='/defensa alcance'){
   const s=alcance.resumen,actual=medir33(m,d),reglas=actual.tablas.reduce((v,t)=>v+t.extras.length,0);
   return 'Consistencia de informes · '+reglas+' regularidades adicionales en las tablas incluidas.\nEn copias con un cambio de una unidad por celda se señalaron '+s.detectadas+' de '+s.n+' con las reglas iniciales y '+s.conApoyo+' tras contrastar constantes y grupos. '+(s.n-s.conApoyo)+' cambios quedaron sin señalar, incluidos los tiempos que pueden variar normalmente. Una coincidencia solo vale para ese lote.'
  }
  if(n==='/defensa deduccion'){
   const s=salto.resumen;
   return 'Ampliación posterior al examen · '+s.retenidas+' de '+s.ensayos+' ejemplos con relaciones de orden o ciclos. En '+s.faltaban+' casos pedí más filas y recuperé '+s.recuperadas+'. Ante tablas sin relación construida me abstuve en '+s.rechazos+' de 128. Las etiquetas y el periodo no se entregan al selector.'
  }
  if(n==='/defensa examen'||n==='/familias progreso'){
   const t=b.final.resumen;
   return 'Examen anterior a la ampliación · '+t.eleccion+' decisiones de '+t.n+' incluidas '+t.abstenciones+' abstenciones previstas. '+t.firmes+' cambios confirmados y '+t.alertas+' para revisión entre '+t.alteraciones+' alteraciones de laboratorio. '+t.alarmas+' falsas alarmas en '+t.controles+' controles evaluables. En el mismo lote el criterio sin pesos consiguió '+b.final.directo.correctos+' rondas correctas. Son familias de tablas numéricas.'
  }
  const v=n.match(/^\/(?:defensa familias|familias|defensa transferencia)(?: (\d{1,10}))?$/);
  if(v||/^(?:prueba familias nuevas|prueba familias desconocidas|haz una prueba sin pistas)$/.test(n)){
   const seed=+(v?.[1]??33);
   if(seed>4294967295)return 'Usa una semilla de 0 a 4294967295.';
   const xs=ronda33(m,seed);ultima=xs;
   const resultados=xs.flatMap(x=>x.pruebas);
   return ['Familias · '+seed+' · simulación de tablas sin encabezados','Seleccioné antes de comparar las copias. Las familias se revelan al corregir.',
    ...xs.map((x,i)=>(i+1)+'. '+x.nombre+' · '+(x.metodos.join(' y ')||'sin evidencia suficiente')+(x.pruebas.length?' · '+x.halladas+'/'+x.pruebas.length:'')),
    'Cambios confirmados · '+resultados.filter(z=>z.firmes).length+'. Para revisar · '+resultados.filter(z=>!z.firmes&&z.revisar).length+'. Falsas alarmas · '+xs.filter(x=>x.sana.errores).length+'. Consulta /familias caso 1.'].join('\n')
  }
  const caso=n.match(/^\/familias caso (\d+)$/);
  if(caso){
   const x=ultima?.[+caso[1]-1];if(!x)return 'Inicia /familias 33 y elige un caso del 1 al 12.';
   return [x.nombre+' · muestra '+x.semilla+' · '+x.plan.n+' filas',...x.plan.elegidas.map(q=>nombres33[q.i]+' · '+ley33(q)),
   ...x.pruebas.map(t=>{const e=t.resultados.flatMap(q=>q.errores)[0];return e?(e.revision?'Revisar':'Confirmada')+' · '+(e.fila?'fila '+e.fila:'grupo '+e.clave)+' · esperado '+e.esperado+' · observado '+e.obtenido+(e.motivo?' · '+e.motivo:''):'Cambio omitido.'}),
   x.plan.elegidas.length?'Control · '+x.sana.estado:'No encontré una relación que pueda contrastar. No puedo certificar la tabla.'].join('\n')
  }
  if(/^\/familias\b/.test(n))return guia33;
  if(n==='/defensa windows'||n==='/defensa huellas'||n==='/defensa tiempos'||/^(?:revisa reverse windows|que tipo de fuzzing usarias en (?:reverse windows|windows reverse)|analiza las mediciones de reverse windows)$/.test(n)){
   const r=medir33(m,d);
   if(n==='/defensa huellas')return ['GPU, QRAM y QSSD · El informe conserva los enteros originales. Al convertirlos a Number se pierde precisión.',...r.huellas.map(h=>'Semilla '+h.semilla+' · '+h.original+' → '+h.convertido+' · diferencia '+h.diferencia),'La copia en texto decimal conserva las cuatro huellas. No se observó daño en la máquina por este ensayo.'].join('\n');
   if(n==='/defensa tiempos')return ['Deducción 132.15 · transferencias en laboratorio. El porcentaje positivo indica más tiempo por trabajo.',
    ...r.resumen.map(x=>x.bus.toUpperCase()+' '+x.carga+' · '+x.antes+' → '+x.despues+' µs · '+x.cambio+' % · '+x.ganados+'/'+x.n+' a favor'),
    'Las '+r.tiempos.filter(x=>x.coincide).length+' de '+r.tiempos.length+' series de la extensión coinciden con sus resúmenes. Esto no mide el arranque de Windows.'].join('\n');
   return ['REVERSE Windows 132.15 · '+r.tablas.length+' tablas archivadas · '+r.conteo+' filas. Solo se leen números incluidos.',
    ...r.tablas.slice(0,7).map(t=>t.nombre+' · '+t.reglas.map(q=>q.nombre).join(', ')),
    'Tiempos · verifiqué '+r.tiempos.filter(x=>x.coincide).length+' resúmenes de pares. La mayor subida en Deducción fue '+r.resumen[0].bus.toUpperCase()+' '+r.resumen[0].carga+' con '+r.resumen[0].cambio+' %.',
    'Encontré '+r.huellas.filter(h=>h.original!==h.convertido).length+' huellas que pierden precisión al convertirlas a Number. Revisa /defensa huellas, /defensa tiempos o /defensa alcance.'].join('\n')
  }
  return null
 }
 return {turno,reset}
}
export const guia33=['FRANKY · Módulo 33 · Selección sin encabezados','/defensa windows · Analizar registros archivados de REVERSE Windows 132.15.','/defensa alcance · Consultar variaciones de una unidad por celda.','/defensa huellas · Contrastar enteros grandes con la copia exacta.','/defensa tiempos · Comparar medidas y resúmenes.','/familias 33 · Ensayar doce familias a partir de números.','/familias caso 1 · Revisar una decisión.','/defensa deduccion · Consultar el ensayo ampliado.','/defensa examen · Consultar la evaluación reservada.'].join('\n')
