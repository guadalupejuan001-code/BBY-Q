import {generarPruebas18,notaPruebas18} from './pruebas18.mjs';
import {encargo18} from './emitir18.mjs';
import {curso18,igual18,material18,mostrarPy18,demoPy18,sintesis18} from './curso18.mjs';
import {resolverDatos18} from './registros18.mjs';
import {openSync,readFileSync,writeFileSync,closeSync,constants,fstatSync,mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
function leer(nombre,limite){
 const f=openSync(resolve(nombre),constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{const a=fstatSync(f);if(!a.isFile()||a.size>limite)throw Error('El archivo debe ser regular y tener como máximo '+limite+' bytes.');
 return readFileSync(f,'utf8')}finally{closeSync(f)}
}
function lanzar(file,args,input,dir){
 const env={PATH:process.env.PATH,HOME:dir,TMPDIR:dir,LANG:'C.UTF-8'};
 for(const k of ['ANDROID_ROOT','ANDROID_DATA','LD_LIBRARY_PATH','LD_PRELOAD','PREFIX','SYSTEMROOT'])if(process.env[k])env[k]=process.env[k];
 const r=spawnSync(file,args,{cwd:dir,env,input,encoding:'utf8',maxBuffer:4000000,timeout:14000});
 if(r.error?.code==='ENOENT')throw Error('Se necesita Python 3.10 o posterior para esta práctica. En Termux puedes instalarlo con pkg install python.');
 if(r.error||r.status!==0)throw Error('No se completó el proceso. '+(r.error?.message||r.stderr||'').slice(-220));
 return JSON.parse(r.stdout);
}
const extension=it=>it.lang==='python'?'py':'mjs';
function enTemporal(fun){
 const work=mkdtempSync(join(tmpdir(),'reverse18-'));
 try{return fun(work)}finally{rmSync(work,{recursive:true,force:true})}
}
export function caso18(lang){
 return lang==='python'?
 'import json\nfrom pathlib import Path\nfrom solucion import resolver\n\ndef coincide(x, y):\n    if type(x) in (int, float) and type(y) in (int, float):\n        return x == y\n    if type(x) is not type(y):\n        return False\n    if isinstance(x, list):\n        return len(x) == len(y) and all(coincide(a,b) for a,b in zip(x,y))\n    if isinstance(x, dict):\n        return x.keys() == y.keys() and all(coincide(x[k],y[k]) for k in x)\n    return x == y\n\npruebas = json.loads(Path(__file__).with_name("casos.json").read_text(encoding="utf8"))\nfor i, (datos, esperado) in enumerate(pruebas, 1):\n    obtenido = resolver(datos)\n    if not coincide(obtenido, esperado):\n        raise AssertionError((i, datos, esperado, obtenido))\nrechazos = json.loads(Path(__file__).with_name("rechazos.json").read_text(encoding="utf8"))\nfor entrada in rechazos:\n    try:\n        resolver(entrada)\n    except ValueError:\n        continue\n    raise AssertionError("Se aceptó un contador en retroceso")\nprint("OK",len(pruebas)+len(rechazos))\n':
 'import {readFileSync} from "node:fs";\nimport assert from "node:assert/strict";\nimport {resolver} from "./solucion.mjs";\nconst pruebas = JSON.parse(readFileSync(new URL("casos.json",import.meta.url),"utf8"));\nfor (const [x,y] of pruebas) assert.deepEqual(resolver(x),y);\nconst rechazos = JSON.parse(readFileSync(new URL("rechazos.json",import.meta.url),"utf8"));\nfor (const row of rechazos) assert.throws(() => resolver(row), /retrocedió/);\nconsole.log("OK",pruebas.length+rechazos.length);\n';
}
export function nativo18(app,root,privada){
 const save=(id,files)=>{
  if(!/^[A-Za-z][A-Za-z0-9_-]{0,38}$/.test(id))throw Error('Usa un nombre breve sin rutas ni extensión.');
  const dir=join(root,'programas');privada(dir);const to=join(dir,id);
  try{mkdirSync(to,{mode:0o700})}catch(e){if(e.code==='EEXIST')throw Error('Ya hay una carpeta con ese nombre. La conservo intacta.');throw e}
  for(const [k,text]of Object.entries(files))writeFileSync(join(to,k),text,{flag:'wx',mode:0o600});
  return 'Guardado en '+to+' · '+Object.keys(files).join(', ');
 };
 const ops={
  reparar(d){
   const raw=JSON.stringify(d);
   if(Buffer.byteLength(raw)>160000)throw Error('El encargo de reparación supera 160 000 bytes.');
   return enTemporal(home=>lanzar('python3',['-I','-B',join(app,'tutor18.py')],raw,home));
  },
  ejecutar(it,rows){
   const raw=JSON.stringify(rows);if(Buffer.byteLength(raw)>3000000)throw Error('Usa hasta 3 MB de datos para la ejecución local.');
   return enTemporal(home=>{
    // Solo se ejecuta el resultado del generador cerrado. La fuente del usuario nunca entra aquí.
    const f=join(home,'solucion.'+extension(it));
    writeFileSync(f,it.codigo,{flag:'wx',mode:0o600});
    return it.lang==='python'?lanzar('python3',['-I','-B',f],raw,home):lanzar(process.execPath,[f],raw,home);
   });
  },
  exportar(it,id,casos){
   const ext=extension(it),files={['solucion.'+ext]:it.codigo};
   const suite=generarPruebas18(it.plan);
   files['rechazos.json']=JSON.stringify(suite.rechazos,null,2)+'\n';
   files['cobertura.json']=JSON.stringify({automaticos:suite.casos.length,aportados:casos.length,fallosEsperados:suite.rechazos.length,evidencia:suite.evidencia,pendientes:suite.pendientes},null,2)+'\n';
   casos=[...suite.casos,...casos];
   if(casos.length){
    for(const [x,y]of casos)if(!igual18(ops.ejecutar(it,x),y))throw Error('Hay un caso de aceptación fallido.');
    files['casos.json']=JSON.stringify(casos,null,2)+'\n';files['pruebas.'+ext]=caso18(it.lang);
   }
   return save(id,files)+'\n'+notaPruebas18(suite)+(casos.length?'\nPruebas · '+(it.lang==='python'?'python3':'node')+' "$HOME/REVERSE/programas/'+id+'/pruebas.'+ext+'"':'\nSin pruebas de aceptación aportadas.');
  },
  guardarParche(r,id){return save(id,{'propuesta.diff':r.parche,'propuesta.py':r.codigo,'informe.json':JSON.stringify({...r,parche:undefined,codigo:undefined},null,2)+'\n'})}
 };
 function cli(args){
  const [cmd,one,two,...more]=args;
  if(cmd==='--sintetizar-py'){
    if(two)throw Error('Usa --sintetizar-py con un archivo JSON de ejemplos.');
    return JSON.stringify(ops.reparar(sintesis18(one?JSON.parse(leer(one,140000)):undefined)));
  }
  if(['--reparar-py','--parche-py','--revisar-py'].includes(cmd)){
    if(more.length||one&&!two&&one!=='ambiguo')throw Error('Usa --reparar-py modulo.py casos.json o solo --reparar-py para el ejemplo.');
    const d=two?{...JSON.parse(leer(two,140000)),fuente:leer(one,12000)}:demoPy18(one);
    const r=ops.reparar(d);
    if(cmd==='--parche-py'){
     if(r.estado!=='verificada')throw Error('Sin parche verificado. '+(r.motivo||r.estado));
     return r.parche
    }
    return cmd==='--revisar-py'?mostrarPy18(r):JSON.stringify(r);
  }
  if(cmd==='--datos'||cmd==='--programar'&&args.slice(1).some(s=>s.includes('['))){
   const it=encargo18(args.slice(1).join(' '));return cmd==='--datos'?it.codigo:JSON.stringify({...it,archivo:it.codigo});
  }
  if(cmd==='--probar-datos'){
   if(!two)throw Error('Usa --probar-datos archivo.json "python suma [importe]".');
   const datos=['ventas','128','129'].includes(one)?material18(one):JSON.parse(leer(one,3000000));
   const it=encargo18(args.slice(2).join(' ')),a=resolverDatos18(it.plan,datos),b=ops.ejecutar(it,datos);
   if(!igual18(a,b))throw Error('El programa y el intérprete discrepan.');
   return JSON.stringify({lenguaje:it.lang,descripcion:it.descripcion,resultado:b});
  }
  return null
 }
 return {cli,...curso18(ops)};
}
