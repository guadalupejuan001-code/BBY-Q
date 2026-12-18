// Presupuestos de información y energía. Cantidades en millonésimas de byte o Wh.
import {normal36} from './criterio36.mjs';
const factores={kb:1000n,mb:1000000n,gb:1000000000n,tb:1000000000000n,kib:1024n,mib:1048576n,gib:1073741824n,tib:1099511627776n,wh:1n,kwh:1000n,mwh:1000000n};
const escala=1000000n;
const unidad={kb:'kB',mb:'MB',gb:'GB',tb:'TB',kib:'KiB',mib:'MiB',gib:'GiB',tib:'TiB',wh:'Wh',kwh:'kWh',mwh:'MWh'};
const keys={archivo:['espacio','ritmo'],energia:['reserva','gasto']};
const nombres={dias:'duración',personas:'personas',espacio:'espacio disponible',ritmo:'datos por día',reserva:'energía disponible',gasto:'consumo diario'};
const preguntas={
 dias:'¿Cuántos días quieres cubrir?',
 personas:'¿Cuántas personas producirían esa cantidad cada día?',
 espacio:'¿Cuánto espacio libre puedes dedicarle al archivo?',
 ritmo:'¿Cuántos MB o GB se generan por día en total o por persona?',
 reserva:'¿Qué presupuesto total de energía tienes en Wh o kWh?',
 gasto:'¿Cuántos Wh o kWh consume el conjunto en un día?'
};
function cantidad(s){
 const [entero,fraccion='']=s.replace(',','.').split('.');
 return BigInt(entero)*escala+BigInt(fraccion.padEnd(6,'0'))
}
function decimal(v,u){
 const d=escala*factores[u],neg=v<0n?'-':'',x=v<0n?-v:v;
 if(x%d===0n)return neg+String(x/d)+' '+unidad[u];
 const redondeo=x*escala%d!==0n,scaled=(x*escala+d/2n)/d;
 if(scaled===0n)return neg+String(x)+' millonésimas de '+(u.endsWith('b')?'byte':'Wh');
 return (redondeo?'≈ ':'')+neg+String(scaled/escala)+((scaled%escala)?','+String(scaled%escala).padStart(6,'0').replace(/0+$/,''):'')+' '+unidad[u]
}
export function mediciones36(texto){
 const s=normal36(texto).replace(/\ben un dia\b/g,'al dia').replace(/(\d),(\d)/g,'$1.$2').replace(/\b(?:un|una)\s+(dia|persona|tripulante)\b/g,'1 $1');
 const out=[];
 if(/(?:\d\s*(?:M|T|G|K|k)b\b|\bmWh\b)/.test(texto))throw Error('Aclara la unidad. Uso GB o GiB para bytes y Wh o kWh para energía.');
 if(/(?:[-−]\s*\d|\d[.]\d{7,}|\d\s+\d{3}\s*(?:gib|gb|mb|kwh)\b|\d[.,]\d{3}[.,]\d+)/.test(s))throw Error('Usa números no negativos sin separadores de miles y con hasta seis decimales.');
 const patron=/\b(\d+(?:\.\d+)?)\s*(personas?|tripulantes?|miembros?|integrantes?|dias?|[kmgt]i?b|k?wh)\b/g;
 for(const m of s.matchAll(patron)){
  const [,raw,u]=m;
  if(u.startsWith('dia')||/^(?:persona|tripulante|miembro|integrante)/.test(u)){
   if(raw.includes('.')||+raw<1||+raw>1000000)throw Error('Indica días o personas como un entero entre 1 y 1000000.');
   if(u.startsWith('dia')&&/\b(?:por|cada|al)\s*$/.test(s.slice(0,m.index)))continue;
   out.push({k:u.startsWith('dia')?'dias':'personas',v:BigInt(raw)});continue
  }
  let antes=s.slice(0,m.index).split(/[,;]| y | con |\d\s*(?:[kmgt]i?b|k?wh)\b/).at(-1).trim();
  let fin=s.slice(m.index+m[0].length).split(/[,;]|\b(?:y|pero|para|con|durante)\b|\d/)[0].trim();
  const ctx=antes+' '+fin;
  if(/(?:\/\s*(?:s|h|seg|min|mes|semana)\b|\b(?:por|cada|al) (?:hora|semana|mes|minuto|segundo)\b|mensual|semanal)/.test(ctx)||/^\s*(?:cada|por)\s+\d/.test(s.slice(m.index+m[0].length)))throw Error('Necesito el total o una cantidad por día. Convierte antes las tasas de otra duración.');
  const diario=/(?:\/\s*(?:d|dia)\b|\b(?:por|cada|al|en un) dia\b|\bdiari[oa]s?\b|\bdiariamente\b)/.test(ctx);
  const personal=/\b(?:(?:cada|por) (?:tripulante|persona|miembro)|(?:por|cada) (?:uno|una)|individual(?:es)?)\b|\/\s*persona/.test(ctx);
  if(personal&&!diario)throw Error('Falta la duración de esa cantidad por persona. Por ejemplo, «2 GB por persona al día».');
  if(!diario&&/\b(?:usados?|ocupados?|ocupadas?|gastados?|reservados?|utilizados?)\b/.test(ctx))throw Error('Indica la cantidad que queda disponible, excluyendo lo que ya está ocupado.');
  const v=cantidad(raw)*factores[u];
  out.push({k:keys[u.endsWith('b')?'archivo':'energia'][Number(diario)],v,u,personal})
 }
 const grupo=s.match(/\b(?:somos|seremos|iremos|vamos a ser)\s+(\d{1,6})\b(?!\s*(?:[kmgt]i?b|k?wh|dias?|[.,]\d))/);
 if(grupo&&!out.some(x=>x.k==='personas')){
  if(+grupo[1]<1)throw Error('La cantidad de personas debe ser positiva.');
  out.push({k:'personas',v:BigInt(grupo[1])})
 }
 return out
}
export function vigentes36(f){
 const excluidas=new Set();
 return [...f.notas].reverse().filter(n=>{
  if(excluidas.has(n.id))return false;
  if(n.sustituye)excluidas.add(n.sustituye);
  return true
 }).reverse()
}
export function valores36(f){
 const campos={};
 for(const n of vigentes36(f)){
  if(!['dato','supuesto','meta'].includes(n.tipo))continue;
  const seen=new Set();
  for(const m of mediciones36(n.texto)){
   if(seen.has(m.k))throw Error('Veo dos valores de '+nombres[m.k]+' en la misma anotación. Separa las alternativas.');
   seen.add(m.k);
   const actual=campos[m.k];
   // Cada corrección de campo reemplaza solo ese valor. Las otras medidas del turno se mantienen.
   campos[m.k]={...m,id:n.id,supuesto:n.tipo==='supuesto',conflicto:!n.corrige&&actual&&(actual.conflicto||actual.v!==m.v||!!actual.personal!==!!m.personal)?actual.id:0}
  }
 }
 return campos
}
export function presupuesto36(f,tema,cambio=''){
 const [a,b]=keys[tema]??[];
 if(!a)return null;
 const campos=valores36(f),claves=[a,b,'dias','personas'];
 if(cambio){
  const xs=mediciones36(cambio);
  if(!xs.length||new Set(xs.map(z=>z.k)).size!==xs.length||xs.some(z=>!claves.includes(z.k)))return {tipo:'incompleta',texto:'No pude aislar la variación. Prueba con una duración o una cantidad compatible con el objetivo.'};
  for(const x of xs)campos[x.k]={...x,id:'simulación',supuesto:true};
 }
 const total=campos[a],ritmo=campos[b],dias=campos.dias,personas=campos.personas;
 const necesarias=['dias',a,b,...(ritmo?.personal?['personas']:[])];
 for(const k of necesarias)if(campos[k]?.conflicto){
  const x=campos[k];
  return {tipo:'contradicción',texto:'Las notas '+x.conflicto+' y '+x.id+' discrepan sobre '+nombres[k]+'. ¿Cuál es el valor correcto? Dime «corrijo» con el valor y su unidad.'}
 }
 const falta=necesarias.find(k=>!campos[k]);
 if(falta)return {tipo:'incompleta',falta,texto:preguntas[falta]};
 const p=ritmo.personal?personas.v:1n,porDia=p*ritmo.v,necesario=porDia*dias.v,sobra=total.v-necesario;
 const unidadUso=ritmo.u,unidadTotal=total.u;
 const magnitud=tema==='archivo'?'espacio':'energía';
 const op=decimal(ritmo.v,unidadUso)+(ritmo.personal?' × '+p+' personas':'')+' × '+dias.v+' días = '+decimal(necesario,unidadUso)+'.';
 const desc=decimal(total.v,unidadTotal)+' disponibles. '+(sobra===0n?'El cálculo queda justo, sin margen.':sobra<0n?'Faltarían '+decimal(-sobra,unidadUso)+'.':'Quedarían '+decimal(sobra,unidadUso)+'.');
 const sup=necesarias.filter(k=>campos[k].supuesto).map(k=>nombres[k]);
 const ids=[...new Set(necesarias.map(k=>campos[k].id).filter(v=>v!=='simulación'))];
 return {tipo:'estimación',porDia:String(porDia),unidadUso,necesario:String(necesario),resto:String(sobra),suficiente:sobra>=0n,notas:ids,
  texto:['Estimación de '+magnitud+' con ritmo constante. '+op,desc,
   sup.length?'Depende de supuestos sobre '+sup.join(', ')+'.':'Parto de las cantidades que indicaste.',
   'La cuenta excluye pérdidas, reposición, variaciones y reservas adicionales.',
   'Para ponerla a prueba, mide un día representativo y contrástalo con '+decimal(porDia,unidadUso)+' en total.'].join('\n')}
}


// Se recalcula siempre con el prefijo anterior al control. Una corrección posterior
// no puede transformar retrospectivamente un error en acierto.
export function controlDia36(f,tipo,observado){
 const base=presupuesto36(f,tipo);
 if(base?.tipo!=='estimación')throw Error('Primero completa una estimación diaria de almacenamiento o energía.');
 const m=mediciones36(observado);
 const esperado=keys[tipo][0];
 if(m.length!==1||m[0].k!==esperado)throw Error('Indica únicamente el total observado en una jornada, por ejemplo /control-dia 18 GB.');
 const y=m[0].v,previo=BigInt(base.porDia),error=y-previo,real=decimal(y,base.unidadUso);
 return {encaja:!error,texto:'Control declarado · Antes de ver el dato esperaba '+decimal(previo,base.unidadUso)+'. Registraste '+real+'. '+
  (error?'La previsión falló por '+decimal(error<0n?-error:error,base.unidadUso)+'. Conservé la discrepancia. Comprueba si la jornada es comparable antes de corregir la tasa.':'Coincide en este día. Falta comprobarlo en otras jornadas.')};
}
