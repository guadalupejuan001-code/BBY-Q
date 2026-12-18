import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {closeSync,constants,fstatSync,openSync,readFileSync,writeFileSync} from 'node:fs';
export const guia20=[
 'FRANKY · Módulo 23 · Elegir el método a partir de observaciones',
 '/auto · practica con datos sin etiquetas. Para tus datos escribe /auto [[[1],3],[[2],5],[[3],7],[[4],9]]',
 '/siguiente-auto · propón una entrada que distinga hipótesis',
 '/observar-auto [[5],11] · contrasta el resultado anterior y aprende de nuevo',
 '/predecir-auto [6] · /codigo-auto · /guardar-auto nombre · /usar-auto nombre',
 'En la terminal usa --auto archivo.json, --siguiente-auto archivo.json, --predecir-auto archivo.json "[6]" o --codigo-auto archivo.json'
].join('\n');
function leer(path){
 const fd=openSync(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{
  const s=fstatSync(fd);
  if(!s.isFile()||s.size>260000)throw Error('Se requiere un archivo JSON regular de hasta 260.000 bytes.');
  return readFileSync(fd,'utf8')
 }finally{closeSync(fd)}
}
export function auto20(app,root,privada){
 let actual=null;
 const carpeta=join(root,'ejemplos20');
 const demo=()=>leer(join(app,'datos','ejemplo20.json'));
 function ruta(k){
  if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,38}$/.test(k))throw Error('Usa un nombre sin ruta ni extensión.');
  privada(carpeta);return join(carpeta,k+'.json');
 }
 function ejecutar(modo,input,op=''){
  if(Buffer.byteLength(input)>260000||Buffer.byteLength(op)>16000)throw Error('Entrada demasiado grande.');
  const res=spawnSync('python3',['-I','-S','-B',join(app,'revision20.py'),modo,op],{input,encoding:'utf8',timeout:20000,maxBuffer:2000000});
  if(res.error?.code==='ENOENT')throw Error('Falta Python 3.10 o posterior. En Termux usa pkg install python.');
  if(res.status!==0||res.error)throw Error((res.stderr||res.error?.message||'La prueba excedió el límite.').trim().slice(-350));
  return res.stdout.trimEnd()
 }
 function resumen(r){
  return r.explicacion+'\n'+r.estado+' · '+r.filas+' ejemplos · '+r.candidatos+' reglas compatibles'+(r.metodos.length?' · '+r.metodos.join(', '):'')+'\nUsa /siguiente-auto para decidir qué medir.';
 }
 function iniciar(raw){
  actual=null;
  const r=JSON.parse(ejecutar('auto',raw));actual=raw;
  return resumen(r);
 }
 function chat(q){
  const cmd=q.split(/\s+/)[0],s=q.slice(cmd.length).trim();
  if(cmd==='/nuevo'){actual=null;return null}
  if(cmd==='/metodos'||cmd==='/métodos')return guia20;
  if(cmd==='/auto')return iniciar(s||demo());
  if(cmd==='/usar-auto')return iniciar(leer(ruta(s)));
  if(!['/siguiente-auto','/observar-auto','/predecir-auto','/codigo-auto','/guardar-auto'].includes(cmd))return null;
  if(!actual)throw Error('Primero usa /auto o /usar-auto.');
  if(cmd==='/siguiente-auto'){
   const txt=ejecutar('revisar',actual),r=JSON.parse(txt);
   if(r.consulta===null)return r.motivo+' Añade una observación independiente.';
   return 'Propongo medir '+txt+'\nDespués usa /observar-auto con el par de entrada y resultado real.';
  }
  if(cmd==='/observar-auto'){
   const raw=ejecutar('comprobar',actual,s),r=JSON.parse(raw);
   if(Buffer.byteLength(r.serie)>260000)throw Error('La serie es demasiado grande.');
   actual=r.serie;
   return (r.coincide===false?'La nueva observación refutó mi predicción.':r.coincide===true?'Coincide con mi predicción.':'Aprendí con el nuevo ejemplo.')+'\n'+resumen(r);
  }
  if(cmd==='/guardar-auto'){
   const p=ruta(s);
   try{writeFileSync(p,actual,{flag:'wx',mode:0o600})}catch(e){if(e.code==='EEXIST')throw Error('Ya existe. Usa otro nombre.');throw e}
   return 'Observaciones guardadas en '+p;
  }
  if(cmd==='/predecir-auto')return 'Hipótesis · '+ejecutar('prediccion',actual,s);
  return ejecutar('codigo',actual)
 }
 function cli(a){
  const [cmd,k,...rest]=a;
  if(cmd==='--metodos')return guia20;
  const modos=new Map([['--auto','auto'],['--predecir-auto','prediccion'],['--codigo-auto','codigo'],['--siguiente-auto','revisar'],['--observar-auto','comprobar']]);
  if(!modos.has(cmd))return null;
  return ejecutar(modos.get(cmd),k?leer(k):demo(),rest.join(' '));
 }
 return {chat,cli};
}
