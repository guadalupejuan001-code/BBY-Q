import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {datos,grabar,evaluar} from './evaluar.mjs';
const dir=fileURLToPath(new URL('./',import.meta.url));
execFileSync('sha256sum',['-c','SELLO.sha256'],{cwd:dir,stdio:'inherit'});
process.chdir(fileURLToPath(new URL('../../../',import.meta.url)));
const {correr}=await import('../../../Laboratorio60/lotes.mjs');
for(const v of process.argv.includes('--comparar')?['72','71']:['72']){
 const ruta=(v==='71'?'../FRANKY-71/':'')+'codigo37/app/reverse.mjs';
 const r=await correr(ruta,datos.map(t=>t.turnos),{lote:40,paralelo:1});
 grabar('salidas'+v+'.json',r);
 evaluar(v);
}
