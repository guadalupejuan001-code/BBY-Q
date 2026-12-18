import {spawnSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {openSync,closeSync,fstatSync,readFileSync,constants} from 'node:fs';
import {dialogo16,diagnostico16,intervalo16,replica16} from './windows16.mjs';
export function orden16(args,app){
 const [cmd,first,...rest]=args;
 if(['--reconstruye-vm','--programa-vm','--alu','--simula-vm','--errores-vm','--tramo','--contraste-vm','--cpp-vm','--deduce-alu','--maquinas-vm'].includes(cmd))return dialogo16('/'+cmd.slice(2)+' '+args.slice(1).join(' '));
 if(cmd==='--windows')return dialogo16('/windows '+args.slice(1).join(' '));
 if(cmd==='--replica')return dialogo16('/replica '+args.slice(1).join(' '));
 if(cmd==='--emitir-vm')return replica16(Number(first)).cpp;
 if(cmd==='--diagnosticar-vm'){
  if(!first||rest.length>1)throw Error('Usa --diagnosticar-vm ARCHIVO.json [DESPUES.json]');
  const leer=nombre=>{
  const fd=openSync(nombre,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  try{
   const stat=fstatSync(fd);
   if(!stat.isFile()||stat.size>33554432)throw Error('Usa un archivo JSON regular de hasta 32 MiB.');
   return JSON.parse(readFileSync(fd,'utf8'));
   }finally{closeSync(fd)}
  };
  const a=leer(first);
  return (rest.length?intervalo16(a,leer(rest[0])):diagnostico16(a)).texto;
 }
 if(cmd==='--copiar-vm'||cmd==='--verificar-vm'){
  if(!first||rest.length!==1)throw Error('Indica la ruta de REVERSE-24.zip o Experimento16 y la carpeta de destino.');
  const r=spawnSync('python3',['-I',join(app,'replicar16.py'),'--origen',resolve(first),...(cmd==='--verificar-vm'?['--verificar']:[]),resolve(rest[0])],{encoding:'utf8',timeout:240000});
  if(r.error)throw Error('La restauración necesita Python 3 y Git locales. '+r.error.message);
  if(r.status!==0)throw Error('No se pudo completar el cotejo. '+r.stderr.trim().split('\n').at(-1).slice(0,230));
  return r.stdout.trim();
 }
 return null;
}
