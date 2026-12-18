import {readFileSync} from 'node:fs';
export const fases17=JSON.parse(readFileSync(new URL('datos/fases17.json',import.meta.url),'utf8'));
export function senales17(d){
 return {salida:d.uefi_boot?.exited_boot_services,despachador:d.windows_user_exceptions?.dispatcher_resolved,
   cpl3:Array.isArray(d.processor_boot_samples)&&d.processor_boot_samples.some(v=>v?.cpl===3)};
}
export function estimar17(x){
 const {salida,despachador,cpl3}=x;
 const falta=typeof salida!=='boolean'||typeof despachador!=='boolean';
 if(falta)return {fase:null,razon:'Faltan indicadores de firmware o del despachador de excepciones. No infiero una etapa por el consumo de RAM.'};
 if(!salida&&(despachador||cpl3))return {fase:null,razon:'Hay signos de usuario antes de la salida de UEFI. Revisa si se mezclaron sesiones.'};
 if(cpl3&&!despachador)return {fase:null,razon:'Ya hay una muestra de CPL3 pero aún no se resolvió el despachador. Hace falta el registro de Windows.'};
 let node=fases17.arbol;
 while(node.campo)node=(+x[node.campo]<=node.corte)?node.a:node.b;
 return {fase:node.fase,razon:!salida?'UEFI aún conserva los servicios de arranque.':despachador?'Después de UEFI se resolvió el despachador de excepciones de usuario. Es un indicio y puede adelantarse a la detección oficial.':'Se registró la salida de UEFI. El despachador de usuario todavía no está resuelto.'};
}
export function cronologia17(rows){
 const p=fases17.secuencia;let mark=-1,post=false,last=null;
 return rows.map((x,i)=>{
  if(!['usb','nvme','fw_writes','nvme_sectors','ram','started'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0))return null;
  if(last&&['usb','nvme','fw_writes','nvme_sectors'].some(k=>x[k]<last[k])){mark=-1;post=false}
  last=x;
  if(x.usb>0&&x.nvme>0&&mark<0)mark=i;
  if(mark>=0||x.ram>p.ram||x.started>1)post=true;
  return mark>=0&&i-mark>=p.desdeIO?'windows_userspace':post?'post_uefi':'firmware';
 });
}
export function lectura17(x,observado){
 const etapa=typeof observado==='string'&&/^[a-z_0-9]{1,52}$/i.test(observado)?observado:null;
 const guess=estimar17(x);
 const out=['Fase declarada · '+(etapa||'sin dato'),'Estimación independiente de la etiqueta · '+(guess.fase||'sin concluir'),guess.razon];
 if(etapa&&guess.fase&&etapa!==guess.fase)out.push('DISCREPA · Se conserva la fase declarada. Comprueba si los indicadores cambiaron entre muestras.');
 if(etapa==='windows_userspace')out.push('Haber alcanzado modo usuario no implica que el instalador esté visible o haya terminado.');
 return out.join('\n');
}
export function foto17(v,i){
 const [salida,despachador,cpl3]=fases17.datos[v]?.[i]||[];
 return {salida,despachador,cpl3};
}
