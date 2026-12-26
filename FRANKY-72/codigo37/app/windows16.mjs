import {ordenReconstruir17,ejercicios17} from './reconstruir17.mjs';
import {lectura17,senales17,foto17} from './fases17.mjs';
import {orden17,maquinas17 as equipos17,alu17} from './maquinas17.mjs';
import {readFileSync} from 'node:fs';
import {ajustar16,emitir16,cabecera16} from './inducir16.mjs';
export const win16=JSON.parse(readFileSync(new URL('datos/windows16.json',import.meta.url),'utf8'));
const D=win16,stop=new Set(D.parada),especial=new Set(D.tecnicos17);
const simple=q=>q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const terms=q=>[...new Set(simple(q).split(' ').filter(t=>t.length>1&&!stop.has(t)))];
const find=id=>D.lecciones.find(l=>l.id===id);
function atoms(word){
 const a=[word];
 if(word.length>=5)a.push('~'+word.replace(/(es|[oa]s|[osa])$/,''));
 if(word.length>=5)for(let i=0;i<=word.length-3;i++)a.push('#'+word.slice(i,i+3));
 return a;
}
export function buscar16(q,extra=[]){
 const s=simple(q),cpu=s.match(/\bcpu ?(0?[1-9]|1[0-4])\b/),t=terms(s);
 const id=cpu?'cpu-'+cpu[1].padStart(2,'0'):extra.find(x=>x[0]===s)?.[1]||s;
 const exact=find(id)||D.lecciones.find(l=>simple(l.titulo)===s);
 if(exact)return [exact];
 if(!t.length)return ['','windows','reverse windows','que es reverse windows','vm','pc','la vm','como funciona reverse windows'].includes(s)||/\b(reverse windows|windows reverse|pc|vm)\b/.test(s)?[find('inicio')]:[];
 const words=s.split(' ').filter(x=>x.length>1&&!stop.has(x));
 const features=[...new Set([...t.flatMap(atoms),...words.slice(1).map((b,i)=>words[i]+'+'+b)])];
 // Un fragmento de tres letras nunca es evidencia suficiente por sí mismo.
 const anclada=t.some(w=>especial.has(w));
 const apoyo=t.filter(w=>D.idf[w]&&D.idf[w]>2.0);
 if(!anclada&&t.length>=2&&apoyo.length<2)return [];
 const ranked=D.lecciones.map(l=>{
   let score=0,n=0,hit=0,apoyos=0;
   for(const f of features){
     const w=l.pesos[f];if(typeof w!=='number')continue;
     const z=D.idf[f]*w;score+=z;
     if(!/^[~#]/.test(f)&&!f.includes('+')&&D.idf[f]>2&&w>0.25)apoyos++;
     if(!f.startsWith('#')){n++;hit=Math.max(hit,z*(f.startsWith('~')?2:1))}
   }
   return {l,n,hit,apoyos,score:score/(1+0.07*Math.log(Object.keys(l.pesos).length))};
 }).filter(x=>x.n>0&&x.hit>3.1&&(anclada||t.length===1&&x.hit>=4||x.apoyos>=2)).sort((a,b)=>b.score-a.score);
 if(!ranked.length&&/^(como funciona|que es|que sabes de|que entiendes de)( la| el)?( reverse)?( windows| pc| vm)?( reverse)?$/.test(s))return [find('inicio')];
 return ranked.slice(0,4).map(r=>r.l)
}
export function explicar16(l,code=false){
 if(!l)return 'No tengo evidencia de ese tema en la 129. Dame el nombre del componente o usa /mapa-vm.';
 const ref=l.ruta+' · línea '+l.linea;
 return [l.titulo+'  ·  129',l.idea,'Cómo comprobarlo\n'+l.prueba,'Límite\n'+l.limite,ref+(code?'\n'+l.codigo+'\nSHA-256 del archivo '+l.huella:'\n/codigo-vm '+l.id)].join('\n\n');
}
const entero=n=>Number.isSafeInteger(n)&&n>=0;
export function diagnostico16(raw){
 const d=typeof raw==='string'?JSON.parse(raw):raw;
 if(!d||typeof d!=='object'||Array.isArray(d)||!d.cpu_topology||!d.windows_boot||!d.laplace?.steps)throw Error('Necesito un estado JSON de Prime con cpu_topology, windows_boot y laplace.steps.');
 const top=d.cpu_topology,c=top.laplace_codec||{},s=d.laplace.steps,r=d.ram_profile||{},fw=d.uefi_boot||{},disk=d.disk||{},m=d.installer_media||{};
 const lines=['FRANKY · Módulo 17 · Lectura de sesión',lectura17(senales17(d),d.windows_boot.stage)],errors=[],pending=[];
 const check=(name,vs,test)=>{if(!vs.every(entero))pending.push(name);else if(!test(...vs.map(n=>BigInt(n))))errors.push(name);else lines.push('Coherente · '+name)};
 const show=(n,u='')=>entero(n)?n+u:'sin dato';
 lines.push('QRAM · '+show(r.ram_bus_width_bits,' bits')+' por bus · '+show(r.resident_bytes,' B residentes')+' · '+show(top.started)+' de '+show(top.logical_processors)+' vCPU iniciadas.');
 if(typeof fw.exited_boot_services==='boolean')lines.push('Salida de UEFI · '+(fw.exited_boot_services?'registrada':'aún sin registrar'));
 check('balance de seis rutas',[s.phase,s.law,s.cycle_closed_form,s.reuse,s.codec_fresh,s.translated,s.interpreted],(a,...other)=>a===other.reduce((p,n)=>p+n,0n));
 check('códecs y retiros',[c.takeovers,s.reuse,s.codec_fresh],(a,b,f)=>a===b+f);
 check('discrepancias de códec iguales a cero',[c.mismatches],v=>v===0n);
 if('wim_blocks' in c){
  lines.push('WIM · '+show(c.wim_blocks)+' respuestas de '+show(c.wim_entries)+' candidatas, incluidas '+show(c.wim_reused)+' reutilizaciones. '+show(c.wim_observed)+' observadas y '+show(c.wim_declined)+' cedidas.');
  check('reparto de entradas WIM',[c.wim_entries,c.wim_blocks,c.wim_observed,c.wim_declined],(n,b,o,d)=>n>=b+o+d);
  if([c.wim_entries,c.wim_blocks,c.wim_observed,c.wim_declined].every(entero)&&c.wim_entries>c.wim_blocks+c.wim_observed+c.wim_declined)lines.push('Hay candidatas sin clasificar en la foto. Comprueba si siguen pendientes en la próxima.');
  check('bloques y bytes parciales WIM',[c.wim_bytes,c.wim_blocks,c.wim_partial_blocks,c.wim_partial_bytes],(total,n,p,b)=>p<=n&&b<=32767n*p&&total===(n-p)*32768n+b);
  check('subconjunto reutilizado',[c.wim_reused,c.wim_blocks,c.takeovers],(a,b,t)=>a<=b&&b<=t);
  if(entero(c.wim_invalidated)&&c.wim_invalidated>0)lines.push('Hubo invalidaciones WIM. Revisa el instante y la referencia antes de confiar en la salida.');
 }else lines.push('El estado no expone el desglose WIM. Ausencia de campo no significa cero.');
 if(entero(m.xhci_errors)&&m.xhci_errors)lines.push('xHCI registra '+m.xhci_errors+(m.xhci_errors===1?' incidencia':' incidencias')+'. El contador de eventos y el código de problema PnP son señales distintas.');
 if(entero(d.windows_halt?.bugcheck_code)&&d.windows_halt.bugcheck_code!==0)errors.push('bugcheck registrado '+d.windows_halt.bugcheck_code);
 lines.push('Disco · '+show(fw.qssd_block_writes)+(fw.qssd_block_writes===1?' escritura':' escrituras')+' de firmware y '+show(disk.write_sectors)+(disk.write_sectors===1?' sector escrito':' sectores escritos')+' mediante la interfaz de disco ('+(disk.transport==='nvme'?'NVMe':'transporte por confirmar')+').');
 if(disk.write_sectors===0)lines.push('Sin escrituras de sectores en ese contador. Una escritura del firmware pertenece a otra ruta.');
 lines.push('Instalación sin demostrar. Verifica persistencia y arranque desde el destino sin depender del instalador.');
 if(pending.length)lines.push('Datos ausentes o inválidos · '+pending.join(', '));
 if(errors.length)lines.unshift('REVISAR · '+errors.join(', '));
 return {estado:errors.length?'revisar':pending.length?'parcial':'coherente',errores:errors,faltan:pending,texto:lines.join('\n')};
}
export function instante16(v='129',i){
 const data=D.recorridos[v],r=data?.frames[i??data.hitos.setup];
 if(!r)throw Error('Elige 128 o 129 y un índice de captura válido.');
 const p=data.frames[data.frames.indexOf(r)-1],first=data.frames[data.hitos.ebs],u=data.frames[data.hitos.user],f=data.frames[data.hitos.setup];
 const out=['Registro '+v+' · '+r.id+' · '+r.ms+' ms',lectura17(foto17(v,data.frames.indexOf(r)),r.stage),'Pasos '+r.steps+' · WIM '+r.wim+' · USB '+r.usb+' B · NVMe '+r.nvme+' B leídos · '+r.nvme_sectors+' sectores escritos'];
 if(p)out.push('Desde la foto anterior · '+(r.steps-p.steps)+' pasos, '+(r.wim-p.wim)+' respuestas WIM y '+(r.usb-p.usb)+' B de USB.');
 if(r.ms>=first.ms&&v==='129')out.push('Después de UEFI se añadieron '+(r.wim-first.wim)+' respuestas WIM.');
 if(r.ms>=u.ms)out.push('Primer modo usuario registrado a '+u.ms+' ms.');
 if(r.ms>=f.ms)out.push('Selector de idioma documentado a '+f.ms+' ms. No se pulsó Siguiente en este ensayo.');
 return out.join('\n')
}
export function replica16(id,args=[]){
 if(!Number.isInteger(id)||id<1||id>10)throw Error('Elige una función del 1 al 10.');
 const p=D.programas[id-1],model=ajustar16(p.filas);
 if(model.compatibles!==1)throw Error('Sin hipótesis única para esta muestra.');
 const nums=args.length?args.map(Number):p.demo;
 if(nums.length!==p.demo.length||!nums.every(n=>Number.isSafeInteger(n)&&n>=(id>=9?-32767:0)&&n<=(id===1?255:id>=9?32767:4294967295))||(id>=9&&nums[2]!==1))throw Error('Usa '+p.titulo+' · ejemplo /replica '+id+' '+p.demo.join(' '));
 const y=model.calcular(...nums);
 const cpp=cabecera16+emitir16('modulo_'+(id-1),model.expr);
 const text=[p.titulo,nums.join(', ')+' → '+y,'Probé '+model.candidatos+' fórmulas con '+p.ajuste+' ejemplos. Quedó una. En el examen compilado de esta edición hubo '+p.fallos+' diferencias en '+p.reserva+' casos reservados.',cpp,'Contrato · '+(id===1?'dos bytes de 0 a 255.':id>8?'un solo evento en modo de flujo, sin escalado, deltas en ±32767 y botón 1.':'entradas enteras sin signo de 32 bits. Se usa el estado inicial del dispositivo.')+' Rellena con cero los argumentos sin usar.'].join('\n');
 return {texto:text,cpp,y,model};
}
function tramo17(v,a,b){
 const frames=D.recorridos[v]?.frames;
 if(!frames||!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>=b||b>=frames.length)throw Error('Indica sesión e índices crecientes, por ejemplo /tramo 129 25 96.');
 const x=frames[a],y=frames[b],r=['Sesión '+v+' · '+x.id+' a '+y.id+' · '+(y.ms-x.ms)+' ms',x.stage+' → '+y.stage];
 for(const [field,name] of [['steps','pasos'],['wim','respuestas WIM'],['usb','bytes USB'],['nvme','bytes NVMe leídos'],['nvme_sectors','sectores escritos']]){
  const seq=frames.slice(a,b+1).map(f=>f[field]);
  const ok=seq.every((n,i)=>entero(n)&&(!i||n>=seq[i-1]));
  r.push(name+' · '+(ok?y[field]-x[field]:'sin diferencia fiable'));
 }
 if(y.steps>x.steps&&entero(x.wim)&&frames.slice(a,b+1).every(f=>f.wim===x.wim))r.push('La CPU siguió avanzando sin nuevas respuestas WIM en esas capturas.');
 return r.join('\n');
}
export const ayuda16='REVERSE Windows 129 · experimento de REVERSE IA 17\n/clase-vm · /fin-vm · /windows TEMA · /mapa-vm · /familias-vm · /codigo-vm TEMA\n/replica · /replica 8 1920 1080 7680 · /captura 129 25 · /examen-vm\n/deduce-vm [[0,0,0,0],[1,0,0,1],[0,1,0,256]]\n/tramo 129 25 96 · /maquinas-vm · /simula-vm msix pedir1 activar abrir1 entregar\n/errores-vm msix · /contraste-vm msix 0 entregar · /cpp-vm teclado\n/reconstruye-vm 1 · /reconstruye-vm 2 · /programa-vm 1\n/alu ADD 8 127 1 · /alu SBB 16 0 1 1 · /deduce-alu · /cpp-vm alu\n/opcion-vm 2 · /corrige-vm TEMA · /llama-vm apodo = tema · /olvida-vm apodo';
export function dialogo16(question,profile={},save=()=>{}){
 const q=question.trim();
 const [cmd,...rest]=q.split(/\s+/),arg=rest.join(' '),tags=Array.isArray(profile.aliasWindows16)?profile.aliasWindows16.filter(t=>Array.isArray(t)&&t.length===2&&typeof t[0]==='string'&&find(t[1])):[];
 const r17=ordenReconstruir17(cmd,rest);if(r17!==null)return r17;
 const y17=orden17(cmd,rest);if(y17!==null)return y17;
 if(cmd==='/tramo')return tramo17(rest[0],Number(rest[1]),Number(rest[2]));
 if(cmd==='/mapa-vm'||cmd==='/familias-vm')return D.lecciones.filter(l=>cmd==='/mapa-vm'||l.id.startsWith('cpu-')).map(t=>t.id+' · '+t.titulo).join('\n');
 if(cmd==='/llama-vm'||cmd==='/olvida-vm'){
   if(profile.topics?.paused)return 'El aprendizaje está en pausa.';
   const [word,target,...junk]=arg.split('=').map(s=>s.trim());
   const key=simple(word),l=find(target);
   if(junk.length||key.length<3||key.length>(cmd==='/olvida-vm'?400:60)||!terms(key).length||find(key)||cmd==='/llama-vm'&&!l)return 'Usa /llama-vm mi expresión = identificador de /mapa-vm, o /olvida-vm mi expresión.';
   const newTags=tags.filter(t=>t[0]!==key);
   if(cmd==='/llama-vm')newTags.push([key,l.id]);
   if(newTags.length>128)return 'Hay 128 apodos. Libera uno con /olvida-vm.';
   profile.aliasWindows16=newTags;save();
   return cmd==='/llama-vm'?'Asocié «'+key+'» con '+l.titulo+'.':'Quité la asociación de «'+key+'».';
 }
 if(cmd==='/replica')return arg?replica16(Number(rest[0]),rest.slice(1)).texto:win16.programas.map((p,i)=>'/replica '+(i+1)+' · '+p.titulo).join('\n');
 if(cmd==='/captura')return instante16(rest[0],rest[1]===undefined?undefined:Number(rest[1]));
 if(cmd==='/examen-vm'){
   const a=D.examen,j=Object.values(equipos17),sum=k=>j.reduce((p,m)=>p+m.prueba[k],0);
   return ['Diez funciones · '+a.total+' casos reservados y '+a.fallos+' diferencias.',
    'Cinco modelos con estado · '+sum('estados')+' estados y '+sum('secuencias')+' secuencias. '+sum('acciones')+' acciones nuevas y '+sum('fallos')+' diferencias en la primera serie.',
    'Cinco operaciones de CPU · '+alu17.stats.muestras+' ejemplos y '+alu17.stats.casos+' casos nuevos. Diferencias '+alu17.stats.fallos+'.',
    'Secuencias de AL · '+ejercicios17.stats.programas+' programas. '+ejercicios17.stats.unicos+' únicos y '+ejercicios17.stats.equivalentes+' con soluciones equivalentes. '+ejercicios17.stats.reserva+' verificaciones reservadas.',
    'Fases · 99 capturas de ajuste de la 128. Aciertos 98/98 en la 129 revisada y 81/81 adicionales de la misma familia. El estimador anterior obtuvo 82/98 en la 129.',
    'Son pruebas locales de componentes. No acreditan una instalación de Windows.'].join('\n')
 }
 const direct=['/windows','/vm','/codigo-vm'].includes(cmd);
 if(direct&&!arg)return ayuda16+'\n\n'+explicar16(find('inicio'));
 if(!direct&&(q.startsWith('/')||!(/\b(reverse windows|windows reverse|windows|jni|laplace|mundo x|qssd|qram|xhci|nvme|uefi|boot wim|winpe|wim|vcpu|ecam|exitbootservices|pcie|cpu ?0?[1-9]|cpu ?1[0-4]|androidbootsession|c06|vmworker|msix|winload|ether arm64|jit arm64|c08)\b/.test(simple(q))||tags.some(x=>x[0]===simple(q)))))return null;
 const matches=buscar16(direct?arg:q,tags);
 return explicar16(matches[0],cmd==='/codigo-vm')+(matches.length>1?'\n\nTambién puedes elegir con /opcion-vm N\n'+matches.map((l,i)=>(i+1)+' · '+l.id+' · '+l.titulo).join('\n'):'');
}

// Dos fotos de una misma ejecución. No se deduce causalidad de una correlación.
export function intervalo16(a,b){
 const ra=diagnostico16(a),rb=diagnostico16(b);
 if(ra.estado==='revisar'||rb.estado==='revisar')throw Error('Los contadores de una captura no cuadran. Revisa cada archivo por separado.');
 for(const key of ['iso_file_bytes','source','schema','session_id'])if(a[key]!=null&&b[key]!=null&&a[key]!==b[key])throw Error('Han cambiado los datos de origen. No puedo sumar las sesiones.');
 function delta(x,y,label){
   if(!entero(x)||!entero(y))return null;
   if(y<x)throw Error('El contador '+label+' retrocedió. Comprueba el orden y si hubo un reinicio.');
   return y-x
 }
 const pairs={'pasos':d=>d.laplace.steps.phase,'ley':d=>d.laplace.steps.law,'traducidos':d=>d.laplace.steps.translated,'interpretados':d=>d.laplace.steps.interpreted,'respuestas WIM':d=>d.cpu_topology.laplace_codec?.wim_blocks,'USB en bytes':d=>d.installer_media?.usb_bytes,'NVMe leído en bytes':d=>d.qssd_nvme?.nvme_io_read_bytes,'sectores escritos':d=>d.disk?.write_sectors};
 const dif=Object.fromEntries(Object.entries(pairs).map(([k,fun])=>[k,delta(fun(a),fun(b),k)]));
 const info=['Cambios entre capturas · se presupone una sola sesión',...Object.entries(dif).map(([k,v])=>k+' · '+(v===null?'sin dato':v))];
 if(dif.pasos>0&&dif['respuestas WIM']===0)info.push('La CPU siguió retirando pasos sin respuestas WIM nuevas.');
 if(dif.pasos>0&&['USB en bytes','NVMe leído en bytes','sectores escritos'].every(f=>dif[f]===0))info.push('Hubo trabajo de CPU sin cambios en esos tres contadores de E/S. Compara los puntos de ejecución antes de atribuir una espera al disco.');
 if(dif.pasos===0)info.push('Sin nuevos retiros en la fase medida. Verifica pausa, eventos y tiempo de ejecución activo.');
 return {deltas:dif,texto:info.join('\n')+'\n\n'+rb.texto};
}

// El estado del diálogo dura un hilo. Los alias aprobados se guardan aparte.
export function taller16(){
 let topic=null,mode=false,ultima='',opciones=[];
 return function turno(input,profile={},save=()=>{}){
  const q=input.trim(),s=simple(q);
  if(q==='/nuevo'){mode=false;topic=null;ultima='';opciones=[];return null}
  if(q==='/clase-vm'){
    mode=true;ultima='';opciones=[];topic=find('inicio');
    return 'Clase de la 129. Pregunta en tus palabras. Puedes seguir con «¿y el código?», «¿cómo lo compruebo?» o «¿qué límite tiene?». Usa /fin-vm para volver.\n\n'+explicar16(topic)
  }
  if(q==='/fin-vm'){mode=false;topic=null;ultima='';opciones=[];return 'Clase cerrada. Sigo en la conversación general.'}
  if(q==='/opcion-vm'||q.startsWith('/opcion-vm ')){
   const i=Number(q.split(/\s+/)[1]);
   if(!Number.isInteger(i)||i<1||!opciones[i-1])return 'Elige un número de la última lista de temas. Usa /windows y tu pregunta para obtener otra lista.';
   topic=opciones[i-1];
   return explicar16(topic)+'\n\nPara guardar esta expresión usa /corrige-vm '+topic.id+'.';
  }
  if(q==='/corrige-vm'||q.startsWith('/corrige-vm ')){
   if(profile.topics?.paused)return 'El aprendizaje está en pausa.';
   const l=find(q.split(/\s+/)[1]);
   if(!l||!ultima||!terms(ultima).length||ultima.length<3||ultima.length>400||find(ultima)||/\bcpu ?(0?[1-9]|1[0-4])\b/.test(ultima))return 'Haz una pregunta sobre la máquina y luego usa /corrige-vm con un identificador de /mapa-vm. Se guardará solo esa expresión, hasta 400 caracteres.';
   const tags=(Array.isArray(profile.aliasWindows16)?profile.aliasWindows16:[]).filter(x=>Array.isArray(x)&&x[0]!==ultima);
   if(tags.length>=128)return 'Hay 128 expresiones. Libera una con /olvida-vm.';
   profile.aliasWindows16=[...tags,[ultima,l.id]];save();topic=l;opciones=[l];
   return 'Guardé «'+ultima+'» para '+l.titulo+'. Puedes quitarla con /olvida-vm '+ultima+'.\n\n'+explicar16(l)
  }
  if(topic&&!q.startsWith('/')){
   if(/^(otra opcion|la segunda|la segunda opcion|la otra|el segundo tema)$/.test(s)&&opciones.length>=2){topic=opciones[1];return explicar16(topic)+'\n\nPara recordar la expresión usa /corrige-vm '+topic.id+'.'}
   if(/^(y |dame |muestra |muestrame |ensename )?(el |su )?(codigo|fuente|fragmento|archivo|codigo fuente)( de eso)?$/.test(s))return explicar16(topic,true);
   if(/^(y |como |y como )?(lo )?(compruebo|verifico|mido|pruebo|la prueba|que prueba hago)$/.test(s))return topic.titulo+'\n'+topic.prueba;
   if(/^(y |que )?(el |su |los |sus )?(limite|limites|limitaciones|limitacion)( tiene)?$/.test(s))return topic.titulo+'\n'+topic.limite;
  }
  if(q.startsWith('/deduce-vm ')){
   let examples;try{examples=JSON.parse(q.slice('/deduce-vm '.length))}catch{throw Error('Usa /deduce-vm [[0,0,0,0],[1,0,0,1],[0,1,0,256]]')}
   if(!Array.isArray(examples)||examples.some(row=>!Array.isArray(row)||row.some(v=>v<0)))throw Error('Aquí se usan entradas y salidas sin signo de 32 bits.');
   const hypothesis=ajustar16(examples);
   return hypothesis.compatibles===1?'Una hipótesis con '+examples.length+' ejemplos. Verifícala con datos que no usaste para ajustar.\n'+cabecera16+emitir16('modulo_0',hypothesis.expr):'Resultado '+hypothesis.estado+' · '+hypothesis.compatibles+' fórmulas compatibles. Añade ejemplos discriminantes o revisa las medidas.'
  }
  const ask=mode&&!q.startsWith('/')?'/windows '+q:q;
  const result=dialogo16(ask,profile,save);
  if(result!==null&&(!ask.startsWith('/')||/^\/(vm|windows|codigo-vm)( |$)/.test(ask))){
   ultima=simple(ask.replace(/^\/(vm|windows|codigo-vm)( |$)/,''));
   opciones=ultima?buscar16(ultima,Array.isArray(profile.aliasWindows16)?profile.aliasWindows16.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&find(x[1])):[]):[];
   topic=D.lecciones.find(l=>result.startsWith(l.titulo+'  ·'))||((ask==='/windows'||ask==='/vm')?find('inicio'):null)
  }
  return result
 }
}
