import {juegos25,metodos25,reglas25} from './fichas25.mjs';
import {memoria25,revisar25,jugar25,repetir25,ranking25,comprobar25,sello25,ciclo25,vacia25} from './ciclo25.mjs';

export const guia25='Fuzzing de fichas · /fuzz · /fuzz 25 · /fuzz auto 3 · /fuzz memoria · /fuzz repetir · /fuzz verificar · /fuzz comparar · /fuzz ayuda';
const ejemplo='/fuzz 25';
const lineas=xs=>xs.join('\n');
const textoFila=a=>'['+a.join(', ')+']';
export function siguiente25(m){
 return m.ultimo?(Math.imul(1664525,m.ultimo.semilla)+1013904223)>>>0:25;
}
export function serie25(mem,n,inicio=siguiente25(mem)){
 if(!Number.isInteger(n)||n<1||n>32)throw Error('Elige de 1 a 32 rondas.');
 const rondas=[];
 for(let i=0;i<n;i++){
  const {ronda,siguiente}=jugar25(mem,i?siguiente25(mem):inicio);
  rondas.push(ronda);mem=siguiente;
 }
 return {rondas,mem};
}
export function resumen25(r){
 const x=r.resumen;
 return 'Semilla '+r.semilla+' · '+x.detectados+'/'+x.retos+' errores de cálculo detectados · '+x.falsas+' falsas alarmas en '+x.controles+' controles · '+x.ensayos+' intentos · '+x.verificaciones+' comprobaciones adicionales.';
}
export function ejemplo25(r){
 const d=r.detalle.find(t=>t.caso&&t.pruebas.at(-1).fila.length>t.caso.fila.length)??r.detalle.find(t=>t.caso);
 if(!d)return 'No observé diferencias en esta ronda. Eso no garantiza que los contadores sean correctos.';
 const t=d.pruebas.at(-1),c=d.caso;
 return lineas([juegos25[d.j]+' de '+d.k+' · '+reglas25[d.j],
  'Método elegido · '+metodos25[t.m]+' · intento '+d.pruebas.length,
  'Fila inicial '+textoFila(t.fila)+' · referencia '+t.esperado+' · contador '+t.observado,
  'Caso reproducido '+textoFila(c.fila)+' · referencia '+c.esperado+' · contador '+c.observado+' · control '+c.control]);
}
export function orden25(texto,perfil,tabla,guardar){
 let q=texto.toLowerCase().trim().replace(/^\/fuzzing(?=\s|$)/,'/fuzz');
 if(/^(?:haz|prueba|inicia|ejecuta)(?: el| un)? fuzzing[.!]?$/.test(q))q='/fuzz';
 if(/^¿?qu[eé] aprendiste (?:del|con el|sobre) fuzzing\??$/.test(q))q='/fuzz memoria';
 if(/^\/(?:inversa|familia)\s+fuzz(?:ing)?$/.test(q))return lineas(['Ingeniería inversa · R03 · Experimentos y validación','IR-022 y VI-43 alimentan seis métodos en cuatro juegos de aritmética. Puedo elegirlos, comparar, reducir un ejemplo, guardarlo y reproducirlo.',guia25]);
 if(!/^\/fuzz(?:\s|$)/.test(q))return null;
 const mem=perfil.fichas25?revisar25(perfil.fichas25):memoria25(tabla);
 const arg=q.slice(5).trim();
 if(arg==='ayuda')return lineas([guia25,'Cuento patrones en juegos de fichas del 0 al 5. Uso seis estrategias con hasta seis intentos por contador. Cada ronda incluye ocho errores simulados y cuatro controles correctos.',
 'La semilla es un entero entre 0 y 4294967295. En auto puedes pedir de 1 a 32 rondas. La selección se actualiza entre rondas. /pausa evita guardar nuevos resultados.',
 'Usa /fuzz repetir para recuperar la última ronda sin entrenar dos veces. Probar dos veces la misma semilla con /fuzz sí actualiza la memoria.']);
 if(arg==='memoria')return lineas(['Fuzzing · 96 rondas de práctica incluidas · '+mem.ciclos+' rondas locales · '+mem.casos.length+' ejemplos distintos guardados.',
 ...mem.tabla.map((x,j)=>{const {m,h,n}=ranking25(x)[0];return juegos25[j]+' · '+metodos25[m]+' · '+h+' diferencias en '+n+' intentos, incluidos controles.'})]);
 if(arg==='verificar')return mem.casos.length?'Reproduje '+comprobar25(mem.casos)+' casos guardados. Los controles coinciden con la referencia.':'Todavía no has guardado ejemplos. Prueba '+ejemplo+'.';
 if(arg==='repetir'){
  const r=repetir25(mem);return lineas(['Repetición idéntica · '+sello25(r),resumen25(r),ejemplo25(r),'La memoria sigue igual.']);
 }
 if(arg==='comparar'){
  const s=mem.ultimo?.semilla??25,base=mem.ultimo?.antes??mem.tabla;
  return lineas(['Mismos ejercicios y límite de seis intentos. La tabla permanece fija.',
   'Pares sin aprendizaje · '+resumen25(ciclo25(vacia25(),s)),
   'Pares con aprendizaje · '+resumen25(ciclo25(base,s))]);
 }
 const auto=/^auto\s+([1-9]|[12][0-9]|3[0-2])$/.exec(arg);
 if(!auto&&arg!==''&&(!/^[0-9]{1,10}$/.test(arg)||Number(arg)>4294967295))return 'Indica una semilla entera o usa /fuzz ayuda. Este laboratorio solo admite sus juegos internos.';
 if(perfil.topics.paused&&auto&&Number(auto[1])>1)return 'El aprendizaje está en pausa. Usa /fuzz para un ensayo temporal o /reanuda para varias rondas.';
 const {rondas,mem:nueva}=serie25(mem,auto?+auto[1]:1,!auto&&arg!==''?Number(arg):siguiente25(mem));
 const pausa=perfil.topics.paused;
 if(!pausa){
  const previa=perfil.fichas25;
  perfil.fichas25=nueva;
  try{guardar()}catch(e){if(previa===undefined)delete perfil.fichas25;else perfil.fichas25=previa;throw e}
 }
 const r=rondas.at(-1);
 return lineas(['FRANKY · Módulo 25 · Fuzzing de fichas · errores simulados',...rondas.map(resumen25),ejemplo25(r),
  'Última ronda · '+sello25(r),pausa?'Aprendizaje en pausa. El ensayo no cambió la memoria.':
  'Guardé la tabla y '+nueva.casos.length+' casos distintos. /fuzz repetir · /fuzz verificar · /fuzz memoria']);
}
