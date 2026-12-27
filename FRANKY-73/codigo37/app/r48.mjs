import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
export const demo48={tipo:'estado',medidas:{X:[750,250],Y:[500,500],Z:[250,750]}};
export function execute48(data){
 const input=JSON.stringify(data);
 if(input.length>128000)throw Error('Reduce el tamaño de la consulta a R48.');
 const result=spawnSync('python3',['-I','-B',fileURLToPath(new URL('tomo13.py',import.meta.url)),process.execPath],
    {input,encoding:'utf8',maxBuffer:8*1024*1024,timeout:30000});
 if(result.error?.code==='ENOENT')throw Error('Solo la especialidad R48 requiere Python 3.10 o posterior. En Termux puedes usar pkg install python.');
 if(result.status!==0)throw Error('No se completó R48. Comprueba Python 3.10 o posterior con python3 --version.');
 const value=JSON.parse(result.stdout);
 if(value.error)throw Error(String(value.error));
 return value
}
export function chat48(q){
 const match=q.match(/^\/(?:ejemplo R48|usa (?:specialty:)?R48|tomografia)(?:\s+(.+))?$/i);
 if(!match)return null;
 const result=execute48(match[1]?JSON.parse(match[1]):demo48);
 if(Array.isArray(result))return JSON.stringify(result);
 const r=result,desc=r.status==='ask'?'Necesito otra medición':r.status==='abstain'?'Me abstengo':'Reconstrucción calculada';
 const title='R48 · '+desc+' · '+r.tipo+' · '+r.tiros+' tiros.';
 const preview=Object.fromEntries(Object.entries(r).filter(([k])=>['bloch','pureza','bell','matriz','motivo','siguiente','indeterminados','usadas','fidelidad_media','confianza'].includes(k)));
 return title+'\n'+JSON.stringify(preview,null,2)+'\nPuedes usar /tomografia seguido del objeto JSON de tus mediciones.'
}
