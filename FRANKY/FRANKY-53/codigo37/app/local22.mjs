import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {readFileSync} from 'node:fs';

export const guia22=[
 'FRANKY · Módulo 23 · Simuladores aprendidos',
 '/mundos · ver los seis bancos de la VM.',
 '/resolver-mundo 1 · explorar, planear y comprobar en C++ desde cero.',
 '/descubrir 1 · construir un simulador con acciones numéricas.',
 '/futuro [0,1,2] · /adelantar {"bloque":[0,1],"veces":1000}',
 '/rumbo · buscar el plan de ejemplo. O escribe /rumbo {"desde":[0,1,2],"meta":[1,0],"con":[2,2],"evitar":[-1],"hasta":16}',
 '/aplicar · comprobar el plan en una instancia nueva y guardar solo el resultado confirmado.',
 '/codigo-mundo · ver Python. /recuperar-mundo CLAVE · abrir un ensayo guardado.',
 'Terminal · --resolver-mundo N [OBJETIVO_JSON] · --descubrir N · --codigo-mundo N · --aprender-mundo (JSON por líneas)'
].join('\n');
const json=JSON.stringify;
function caso(n){
 if(!/^[1-6]$/.test(n))throw Error('Elige un caso de 1 a 6.');
 return Number(n)
}
function datos(s){
 try{return JSON.parse(s)}catch{throw Error('Se necesita JSON válido en una sola línea. Usa /mundos para ver ejemplos.')}
}
export function aulaMundos(app){
 const lista=JSON.parse(readFileSync(join(app,'datos/mundos22.json'),'utf8'));
 let actual=null,objetivo=null,propuesta=null;
 function pedir(m,d,raw=false){
  const r=spawnSync('python3',['-ISB',join(app,'puente22.py'),m],{input:json(d),encoding:'utf8',timeout:125000,maxBuffer:2000000});
  if(r.error?.code==='ENOENT')throw Error('Hace falta Python 3.10 o posterior.');
  if(r.error||r.status!==0)throw Error((r.stderr||r.error?.message||'No pude terminar el ensayo.').trim().slice(-390));
  return raw?r.stdout.trimEnd():JSON.parse(r.stdout)
 }
 function ficha(){
  const m=actual.modelo,f=lista[actual.caso-1];
  return [f.nombre+' · '+m.tabla.length+' estados · '+['salida directa','cambios acumulados','segunda diferencia'][m.orden],
   actual.consultas?'Consultas realizadas · '+actual.consultas+' · Contraejemplos que separaron estados · '+actual.divisiones.length:'Modelo recuperado.',
   f.acciones.map((a,i)=>i+' '+a).join(' · '),f.salida].join('\n')
 }
 function narrar(p){
  if(p.estado!=='propuesta')return p.estado==='presupuesto agotado'?'Se agotó el presupuesto. Quedan rutas sin evaluar.':'Sin ruta hasta '+p.hasta+' pasos según este modelo.';
  const dict=lista[actual.caso-1].acciones;
  const corta=a=>a.length<18?json(a):json(a.slice(0,6))+' … '+json(a.slice(-6));
  const grupos=[];
  for(const a of p.acciones){
   if(grupos.at(-1)?.[0]===a)grupos.at(-1)[1]++;
   else grupos.push([a,1])
  }
  return 'Plan de '+p.longitud+' pasos · '+corta(p.acciones)+'\n'+
    grupos.slice(0,22).map(([a,n])=>dict[a]+(n===1?'':' × '+n)).join(' → ')+(grupos.length>22?' …':'')+
    '\nPredicción desde el reinicio · '+corta(p.prediccion)+'\n'+p.transiciones+' transiciones exploradas.'
 }
 function aplicar(){
  const r=pedir('aplicar',[actual,objetivo]);
  propuesta=null;
  if(r.estado!=='confirmada'){
   if(r.fallos?.length)actual=null;
   return 'Sin guardar · '+r.estado+'.'
  }
  if(r.revision)actual={caso:actual.caso,referencia:actual.referencia,...r.revision};
  return (r.fallos.length?'Corregí el modelo tras '+r.fallos.length+' intentos refutados.\n':'')+narrar(r.plan)+
   '\nC++ confirmó las '+r.medida.length+' salidas en una instancia nueva. Guardé el ensayo.\n/recuperar-mundo '+r.clave
 }
 function chat(q){
  const cmd=q.split(/\s+/)[0],s=q.slice(cmd.length).trim();
  if(cmd==='/nuevo'){actual=objetivo=propuesta=null;return null}
  if(cmd==='/mundos')return lista.map((f,i)=>(i+1)+' · '+f.nombre).join('\n')+'\n'+guia22;
  if(cmd==='/resolver-mundo'||cmd==='/descubrir'||cmd==='/recuperar-mundo'){
   actual=objetivo=propuesta=null;
   const k=s.split(/\s+/)[0],sol=s.slice(k.length).trim();
   if(sol&&cmd!=='/resolver-mundo')throw Error('Usa solo un número o una clave.');
   const op=sol?datos(sol):undefined;
   actual=cmd==='/recuperar-mundo'?pedir('recuperar',k):pedir('construir',caso(k||'1'));
   objetivo=sol?op:(actual.solicitud||lista[actual.caso-1].solicitud);
   const intro=ficha();
   if(cmd==='/resolver-mundo')return intro+'\n'+aplicar();
   return intro+'\nPrueba /futuro, /adelantar o /rumbo '+json(objetivo)
  }
  if(!['/futuro','/adelantar','/rumbo','/aplicar','/codigo-mundo'].includes(cmd))return null;
  if(!actual)throw Error('Empieza con /descubrir 1 o /recuperar-mundo CLAVE.');
  if(cmd==='/codigo-mundo')return pedir('emitir',[actual],true);
  if(cmd==='/futuro')return 'Predicción · '+json(pedir('futuro',[actual,datos(s)]));
  if(cmd==='/adelantar'){
   const r=pedir('adelantar',[actual,datos(s)]);
   return 'Predicción final · '+r.valor+'\n'+r.pasos+' pasos del bloque · '+r.calculados+' por iteración · '+r.omitidos+' por ciclos. Prefijo de '+r.prefijo+' pasos.'
  }
  if(cmd==='/rumbo'){
   propuesta=null;
   if(s)objetivo=datos(s);
   propuesta=pedir('rumbo',[actual,objetivo]);
   return narrar(propuesta)+(propuesta.estado==='propuesta'?'\nUsa /aplicar para comprobarlo.':'')
  }
  if(s||propuesta?.estado!=='propuesta')throw Error('Primero usa /rumbo. Luego escribe /aplicar sin parámetros.');
  return aplicar()
 }
 function cli(args){
  const [cmd,k,s]=args;
  if(cmd==='--mundos')return chat('/mundos');
  if(cmd==='--descubrir')return pedir('construir',caso(k||'1'),true);
  if(cmd==='--resolver-mundo')return pedir('resolver',[caso(k||'1'),...(s?[datos(s)]:[])],true);
  if(cmd==='--codigo-mundo')return pedir('codigo',[caso(k||'1')],true);
  return null
 }
 return {chat,cli};
}
