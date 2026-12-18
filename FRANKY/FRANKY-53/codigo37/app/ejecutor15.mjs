import {spawnSync} from 'node:child_process';
import {writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {extensiones} from './emitir15.mjs';
import {archivo15} from './programas15.mjs';
import {exigir} from './deduccion14.mjs';
import {comprobar} from './motor15.mjs';
function command(file,args,dir){
 const env={PATH:process.env.PATH,HOME:dir,TMPDIR:dir,LANG:'C.UTF-8'};
 for(const k of ['PREFIX','ANDROID_ROOT','ANDROID_DATA','LD_LIBRARY_PATH','LD_PRELOAD','SYSTEMROOT'])if(process.env[k])env[k]=process.env[k];
 const r=spawnSync(file,args,{cwd:dir,env,encoding:'utf8',timeout:12000,maxBuffer:65536,stdio:['ignore','pipe','pipe']});
 if(r.error?.code==='ENOENT')throw Error('Falta '+file+'. Puedes traducir a js con /traducir js. En Termux usa '+(file==='python3'?'pkg install python':'pkg install clang')+'.');
 if(r.error||r.status!==0)throw Error('No se completó la prueba local. '+(r.error?.message||r.stderr||'Revise el resultado.').slice(0,350));
 return r.stdout.trim()
}
export function operacionesLocales(root,privateDir){
 return {
   test(item){
     const work=mkdtempSync(join(root,'.prueba-'));
     try{
       const {programa,lenguaje,pruebas}=item;
       const r=comprobar(programa,pruebas);
       exigir(!r.primerFallo&&r.total>0,'Falló el contraste previo del programa.');
       const f=join(work,'resolver.'+extensiones[lenguaje]);
       writeFileSync(f,archivo15(item),{mode:0o600,flag:'wx'});
       let out;
       if(lenguaje==='c'){
         const executable=join(work,'medir');
         command('cc',['-std=c11','-Wall','-Wextra','-Werror','-DREVERSE_PRUEBAS',f,'-o',executable],work);
         out=command(executable,[],work)
       }else out=lenguaje==='js'?command(process.execPath,[f],work):command('python3',['-B','-I',f],work);
       exigir(out==='OK '+r.total,'Faltó confirmar el resultado del proceso.');
       return 'Ejecución real · '+({python:'Python',js:'JavaScript',c:'C11'})[lenguaje]+' · '+r.total+'/'+r.total+' casos superados.'
     }finally{rmSync(work,{recursive:true,force:true})}
   },
   export(item,name){
     exigir(/^[a-zA-Z][0-9a-zA-Z_-]{0,47}$/.test(name),'Elige un nombre breve sin extensión, espacios ni rutas.');
     const dir=join(root,'programas');privateDir(dir);
     const dest=join(dir,name+'.'+extensiones[item.lenguaje]);
     try{writeFileSync(dest,archivo15(item),{mode:0o600,flag:'wx'})}
     catch(err){throw Error(err.code==='EEXIST'?'Ese archivo ya existe. Elige otro nombre.':'No pude escribir el programa.')}
     const file='"$HOME/REVERSE/programas/'+name+'.'+extensiones[item.lenguaje]+'"';
     return 'Guardado en '+dest+'\nPara repetir las pruebas en la terminal, después de /salir usa\n'+(item.lenguaje==='c'?'cc -std=c11 -DREVERSE_PRUEBAS '+file+' -o "$HOME/REVERSE/programas/'+name+'" && "$HOME/REVERSE/programas/'+name+'"':(item.lenguaje==='js'?'node ':'python3 ')+file)
   }
 }
}
