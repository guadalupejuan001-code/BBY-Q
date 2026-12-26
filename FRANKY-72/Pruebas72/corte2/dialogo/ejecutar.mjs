import {correr} from '../../../Laboratorio60/lotes.mjs';
import {casos} from './casos.mjs';
import {puntuar} from './evaluar.mjs';
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
execFileSync('sha256sum',['-c','SELLO.sha256'],{cwd:new URL('./',import.meta.url),stdio:'inherit'});
process.chdir(new URL('../../../',import.meta.url).pathname);
for(const v of process.argv.length>2?process.argv.slice(2):['72']){
  if(!['71','72'].includes(v))throw Error(v);
  const bruto=await correr((v==='71'?'../FRANKY-71/':'')+'codigo37/app/reverse.mjs',casos.map(c=>[...c.turnos]),{lote:40,paralelo:1});
  writeFileSync(new URL('crudo'+v+'.json',import.meta.url),JSON.stringify(bruto,null,2)+'\n');
  puntuar(v,bruto);
}
