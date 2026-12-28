import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {closeSync,constants,fstatSync,openSync,readFileSync,writeFileSync} from 'node:fs';
export const guia19=[
 'FRANKY · Módulo 23 · Deducción de algoritmos',
 '1  Patrones · pulso5, pulso7, pulso19, pulso31',
 '2  Fórmulas · reloj',
 '3  Condiciones · hpet, pantalla',
 '4  Bucles · sello',
 '5  Estructuras de datos · capacidad',
 '6  Máquinas de estados · temporizador3, temporizador5, temporizador7, temporizador11, temporizador29, raton',
 '7  Algoritmo completo · unidad',
 '8  Composición · pasos',
 '9  Optimización · rango, paso',
 '10 Síntesis y demostración · doble',
 'Prueba /deducir 10 o /deducir doble [[0,1],9223372036854775807,100]',
 'Prueba /deducir pantalla [1920,1080,7680] o /deducir temporizador7 ["cinco","dos"]',
 '/codigo-ley doble · /aprender-ley JSON · /predecir-ley JSON · /guardar-ley nombre · /usar-ley nombre',
 'En la terminal usa --deducir 10, --deducir-json 10, --codigo-ley doble o --aprender-ley archivo.json'
].join('\n');
function leer19(path){
 const fd=openSync(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{
  const s=fstatSync(fd);
  if(!s.isFile()||s.size>260000)throw Error('Se necesita un archivo JSON regular de hasta 260.000 bytes.');
  return readFileSync(fd,'utf8');
 }finally{closeSync(fd)}
}
export function deduccion19(app,root,privada){
 let leccion=null;
 function invocar(modo,nombre='',input=''){
  if(Buffer.byteLength(input)>260000||Buffer.byteLength(nombre)>16000)throw Error('Entrada demasiado grande.');
  // Python recibe el texto sin redondear los enteros de 64 bits en JavaScript.
  const res=spawnSync('python3',['-I','-B',join(app,'deduccion19.py'),modo,nombre],{input,encoding:'utf8',timeout:18000,maxBuffer:2000000});
  if(res.error?.code==='ENOENT')throw Error('Instala Python 3.10 o posterior. En Termux usa pkg install python.');
  if(res.status!==0||res.error)throw Error((res.stderr||res.error?.message||'No se pudo resolver.').trim().slice(-310));
  return res.stdout.trimEnd()
 }
 const carpeta=join(root,'leyes19');
 function ruta(id){
  if(!/^[A-Za-z][A-Za-z0-9_-]{0,38}$/.test(id))throw Error('Usa un nombre sin rutas ni extensión.');
  privada(carpeta);return join(carpeta,id+'.json');
 }
 function aprender(raw){
  leccion=null;
  const e=JSON.parse(invocar('aprender','',raw));
  leccion={raw,reserva:e.reserva};
  return e.explicacion+'\nAjuste · '+e.ajuste+' · Reserva · '+e.reserva+' · '+e.estado+'\nUsa /predecir-ley seguido de la entrada en JSON.';
 }
 function chat(q){
  const cmd=q.split(/\s+/)[0],s=q.slice(cmd.length).trim();
  if(cmd==='/nuevo'){leccion=null;return null}
  if(cmd==='/deduccion'||cmd==='/deducción'||cmd==='/niveles'||cmd==='/deducir'&&!s)return guia19;
  if(cmd==='/deducir'){
   const id=s.split(/\s+/)[0];
   return invocar('texto',id,s.slice(id.length).trim());
  }
  if(cmd==='/aprender-ley')return aprender(s);
  if(cmd==='/guardar-ley'){
   if(!leccion?.reserva)throw Error('Primero aprende una regla con una prueba de reserva que pase.');
   const p=ruta(s);
   try{writeFileSync(p,leccion.raw,{flag:'wx',mode:0o600})}
   catch(e){if(e.code==='EEXIST')throw Error('Ya existe esa ley. Elige otro nombre.');throw e}
   return 'Ejemplos guardados en '+p+'. Se volverán a comprobar al cargar la ley.';
  }
  if(cmd==='/usar-ley'){leccion=null;return aprender(leer19(ruta(s)))}
  if(cmd==='/codigo-ley'&&s!=='propia')return invocar('cpp',s||'doble');
  if(cmd==='/predecir-ley'||cmd==='/codigo-ley'){
   if(!leccion)throw Error('Usa /aprender-ley o /usar-ley antes de predecir.');
   if(cmd==='/predecir-ley'&&s==='cpp')throw Error('Usa /codigo-ley propia.');
   return invocar('propia',cmd==='/codigo-ley'?'cpp':s,leccion.raw)
  }
  return null;
 }
 function cli(a){
  const [cmd,k,...rest]=a;
  if(cmd==='--deduccion'||cmd==='--deducir'&&!k)return guia19;
  if(cmd==='--deducir'||cmd==='--deducir-json')return invocar(cmd==='--deducir'?'texto':'json',k||'doble',rest.join(' '));
  if(cmd==='--aprender-ley')return invocar('aprender','',leer19(k));
  if(cmd==='--predecir-ley')return invocar('propia',rest.join(' '),leer19(k));
  if(cmd==='--codigo-ley')return k==='propia'?invocar('propia','cpp',leer19(rest[0])):invocar('cpp',k||'doble');
  return null;
 }
 return {cli,chat};
}
