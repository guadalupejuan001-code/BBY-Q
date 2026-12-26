import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {closeSync,constants,fstatSync,openSync,readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
export const guia21=[
'FRANKY · Módulo 23 · Creatividad y simulación',
'/simular · deduce el desplazamiento de los objetos en el ejemplo o en una escena JSON.',
'/concretar · contrasta la solución con el planificador C++ de la VM y guarda la escena que pase.',
'/crear · /analogia · /imaginar · /sonda · /observar-idea PAR · /predecir-idea ENTRADA · /codigo-idea',
'/probar-idea PARES · conserva la estructura si supera al menos ocho casos nuevos con salidas distintas.',
'/ensayar {"meta":1,"limites":[[-10,10],[-10,10],[-10,10]],"origen":[10,10,10]} · busca sobre la idea activa.',
'/repertorio · /espacio · /3d · /4d · /abstraer · /trayectoria · /gpu',
'Terminal · --simular-lote escenas.json · --simular [archivo.json] · --concretar [archivo.json] · --crear [archivo.json] · --espacio acción archivo.json'
].join('\n');
const guiaGeo=[
 'Espacio · puedes añadir JSON al final o usar los ejemplos.',
 '/rotar [[1,0,0,0],[["XW",90],["YZ",25]]] · /proyectar [[1,2,3,4],2,8]',
 '/seccion [[1,1,1,1],0] · /hipercubo 4 · /vista · /perfil · /comparar',
 '/modelo · /recuperar · /trayectoria · /abstraer · /nube · /gpu',
 '/espacio seguido de la acción y sus datos también funciona.'
].join('\n');
const ejemplos={
 rotar:[[1,2,3,4],[['XW',90],['YZ',90]]],hipercubo:4,proyectar:[[1,2,3,4],2,9],
 vista:[[2,1,3],[1,1,0],[0,0,1],[0,1,0]],seccion:[[1,1,1,1],0],perfil:[[0,0,0],[2,0,1],[1,3,0],[2,0,0]],
 comparar:[[[0,0,0],[1,0,0],[0,2,0],[0,0,3]],[[1,0,0],[3,0,3],[3,0,0],[3,1,0]]],
 modelo:[[[[0,0,0],[1,2,3]],[[1,0,0],[1,3,3]],[[0,1,0],[0,2,3]],[[0,0,1],[1,2,4]]],[5,4,2]],
 recuperar:[[[1,0,0],[0,1,0]],[3,5]],trayectoria:[[[0,[0,2,1]],[1,[1,3,3]],[2,[4,4,5]],[3,[9,5,7]]],6],
 abstraer:[[[[0,0],[1,1],2],[[2,1],[5,5],25],[[3,0],[5,0],4],[[8,4],[8,4],0],[[2,3],[3,5],5]],[[1,1,1,1],[3,4,5,6]]],
 gpu:[[0,0,1,1],[2,0,1,1],[2,1,0,1]],
 nube:[[[[[0,1],[3,0]],1],[[[2,4],[3,5]],1],[[[-4,-5],[-3,1]],0],[[[-1,8],[-9,2]],0],[[[5,-3],[-2,-1]],1],[[[-5,1],[-2,3]],0]],[[-3,3],[1,2]]]
};
function leer(p){
 const fd=openSync(p,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{
  const s=fstatSync(fd);
  if(!s.isFile()||s.size>400000)throw Error('Usa un archivo regular de hasta 400.000 bytes.');
  return readFileSync(fd,'utf8')
 }finally{closeSync(fd)}
}
export function aulaCreativa(app,root,privada){
 let serie=null,escena='';
 const dir=join(root,'ideas21'),planes=join(root,'escenas21');
 const precargada=JSON.parse(leer(join(app,'datos/ideas21.json')));
 const ejemplos21=JSON.parse(leer(join(app,'datos/demostracion21.json')));
 function llamar(script,modo,input){
  if(Buffer.byteLength(input)>490000)throw Error('Entrada demasiado larga.');
  const p=spawnSync('python3',['-I','-B','-S',join(app,script+'.py'),modo],{input,encoding:'utf8',maxBuffer:3000000,timeout:modo==='concretar'?95000:24000});
  if(p.error?.code==='ENOENT')throw Error('Hace falta Python 3.10 o posterior.');
  if(p.error||p.status!==0)throw Error((p.stderr||p.error?.message||'No fue posible resolver.').trim().slice(-380));
  return p.stdout.trimEnd();
 }
 function memoria(){
  if(!existsSync(dir))return precargada;
  privada(dir);
  const propias=readdirSync(dir).filter(n=>/^[a-f0-9]{16}\.json$/.test(n)).sort();
  return precargada.concat(propias.slice(0,48-precargada.length).map(n=>JSON.parse(leer(join(dir,n)))));
 }
 function idea(m,ej='[]',q='null'){
  return llamar('taller21',m,'['+ej+','+q+','+JSON.stringify(memoria())+']')
 }
 function resultado(r){
  if(!r.elegida)return 'Me abstengo. Ningún método de esta búsqueda explica todos los ejemplos.';
  return (r.elegida.recuerdo?'Reutilicé una estructura · ':'Construí una hipótesis · ')+r.elegida.familia+'\n'+r.formula+
    '\n'+r.ejemplos+' observaciones · '+r.opciones+' opciones compatibles · '+r.vistas+' representaciones nuevas.\nPrueba /sonda o /imaginar.';
 }
 function pensar(m,raw,cli){
  const r=JSON.parse(llamar('mente21',m,raw));
  if(r.estado==='comprobada'){
   privada(planes);
   const path=join(planes,r.entrada+'.json');const s=JSON.stringify(r.escena,null,2)+'\n';
   try{writeFileSync(path,s,{mode:0o600,flag:'wx'})}catch(e){if(e.code!=='EEXIST'||leer(path)!==s)throw e}
   r.archivo=path;
  }
  if(cli)return JSON.stringify(r);
  if(r.estado==='refutada')return 'El componente C++ refutó la hipótesis. No guardé una escena.';
  if(!r.viables)return 'No encontré una traslación en el intervalo pedido que conserve todos los triángulos en todos los pasos.';
  return 'Desplazamiento XYZ · '+JSON.stringify(r.desplazamiento)+'\n'+r.viables+' de '+r.candidatas+' desplazamientos conservan todos los triángulos en '+r.pasos+' pasos según el modelo.\n'+
   (r.archivo?'C++ confirmó '+r.medida.llamadas+' pasos. Escena guardada en '+r.archivo:'El modelo examinó '+r.restricciones+' restricciones. Usa /concretar para comprobar el resultado en C++.');
 }
 function espacial(cmd,s){
  if(!Object.hasOwn(ejemplos,cmd))return guiaGeo;
  return llamar('espacio21',cmd,s||JSON.stringify(ejemplos[cmd]));
 }
 function chat(q){
  const palabra=q.split(/\s+/)[0],cmd=palabra.slice(1),s=q.slice(palabra.length).trim();
  if(!palabra.startsWith('/'))return null;
  if(cmd==='nuevo'){serie=null;escena='';return null}
  if(cmd==='mente'||cmd==='creatividad')return guia21;
  if(cmd==='simular'||cmd==='concretar'){
   if(cmd==='simular'||s)escena=s;
   return pensar(cmd,escena,false);
  }
  if(cmd==='espacio'){const k=s.split(/\s+/)[0];return espacial(k,s.slice(k.length).trim())}
  if(cmd==='3d')return espacial('seccion',s||'[[1,1,1],0]');
  if(cmd==='4d')return espacial('seccion',s);
  if(Object.hasOwn(ejemplos,cmd))return espacial(cmd,s);
  if(cmd==='repertorio')return JSON.parse(idea('repertorio')).map(m=>m.clave+' · '+m.nombre+' · '+m.dimension+' entradas').join('\n');
  if(['crear','analogia','analogía'].includes(cmd)){
   serie=null;
   const datos=s||JSON.stringify(ejemplos21[cmd==='crear'?0:1]);
   const r=JSON.parse(idea(cmd==='crear'?'crear':'transferir',datos));serie=datos;
   return resultado(r)
  }
  if(!['ensayar','observar-idea','probar-idea','imaginar','codigo-idea','predecir-idea','sonda'].includes(cmd))return null;
  if(!serie)throw Error('Empieza con /crear o /analogia.');
  if(cmd==='ensayar')return llamar('ensayo21','buscar','['+serie+','+s+','+JSON.stringify(memoria())+']');
  if(cmd==='imaginar'){
   const o=JSON.parse(idea('imaginar',serie));
   return o.ideas.length?'Variantes creativas sin validar\n'+o.ideas.map(t=>t.idea+' · '+t.formula+'\nEn '+JSON.stringify(t.entrada)+' cambia de '+t.orig+' a '+t.variante+'.').join('\n'):'No apareció una variante distinguible en los datos.'
  }
  if(cmd==='codigo-idea')return idea('codigo',serie);
  if(cmd==='predecir-idea')return idea('predecir',serie,s);
  if(cmd==='sonda')return 'Propongo medir · '+idea('sonda',serie);
  if(cmd==='observar-idea'){
   const r=JSON.parse(idea('observar',serie,s));
   if(Buffer.byteLength(r.serie)>400000)throw Error('Demasiados datos.');
   serie=r.serie;
   return (r.revision.primero?'La observación contradice o completa el modelo anterior.':'La observación coincide.')+'\n'+resultado(r)
  }
  const r=JSON.parse(idea('probar',serie,s));
  if(!r.memoria)return r.aciertos+' de '+r.total+' aciertos. Para guardar necesito ocho o más pruebas independientes, salidas variadas y cero errores.';
  const mem=memoria();
  if(mem.some(v=>v.clave===r.memoria.clave))return 'Estructura ya conocida. Superó '+r.total+' controles.';
  if(mem.length>=48)throw Error('La memoria local está llena. Se conservaron las estructuras anteriores.');
  privada(dir);
  writeFileSync(join(dir,r.memoria.clave+'.json'),JSON.stringify(r.memoria),{flag:'wx',mode:0o600});
  return 'Método conservado · '+r.memoria.clave+' · '+r.total+' controles.';
 }
 function cli(args){
  const [cmd,k,v]=args;
  if(cmd==='--mente')return guia21;
  if(cmd==='--simular'||cmd==='--concretar')return pensar(cmd.slice(2),k?leer(k):'',true);
  if(cmd==='--ensayar')return llamar('ensayo21','buscar','['+leer(k)+','+leer(v)+','+JSON.stringify(memoria())+']');
  if(cmd==='--espacio')return espacial(k,v?leer(v):'');
  if(cmd==='--repertorio')return idea('repertorio');
  const m=new Map([['--crear','crear'],['--analogia','transferir'],['--imaginar','imaginar'],['--sonda','sonda'],['--codigo-idea','codigo'],['--predecir-idea','predecir']]);
  if(!m.has(cmd))return null;
  return idea(m.get(cmd),k?leer(k):JSON.stringify(ejemplos21[cmd==='--analogia'?1:0]),v||'null')
 }
 return {chat,cli};
}
