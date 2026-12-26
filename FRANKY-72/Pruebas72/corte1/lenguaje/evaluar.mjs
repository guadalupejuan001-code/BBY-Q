import {readFileSync,writeFileSync} from 'node:fs';
export const leer=f=>JSON.parse(readFileSync(new URL(f,import.meta.url),'utf8'));
export const grabar=(f,x)=>writeFileSync(new URL(f,import.meta.url),JSON.stringify(x,null,2)+'\n');
export const datos=leer('dialogos.json'), claves=leer('oraculos.json');
const especificas=[
 'de qué color es la tapa del cuaderno|el color de la tapa|el color de la tapa del cuaderno',
 'dónde guardaste el peine|dónde dejaste el peine|dónde está el peine',
 'quién reparó la barca|cuál de los dos reparó la barca',
 'a qué hora es la revisión|la hora de la revisión|a qué hora tienes la cita|la hora de la cita',
 'dónde está ahora la maceta|dónde está la maceta|adónde se llevó la maceta',
 'qué va a preparar Lola|qué piensa preparar Lola|qué piensa preparar Lola para el almuerzo|qué va a preparar Lola para el almuerzo',
 'qué bebida prefieres|cuál es tu bebida preferida|tu bebida preferida',
 'por qué llegó tarde Bruno|por qué Bruno llegó tarde|el motivo del retraso|la causa del retraso',
 'de quién es la cámara|quién es el dueño de la cámara|a quién pertenece la cámara',
 'qué fruta eligió Alba|qué fruta eligió|cuál eligió Alba',
 'quién llegó en último lugar|quién llegó último|quién llegó al final|cuál de los dos llegó después',
 'de qué color dice Elena que es la chaqueta|qué color dijo Elena|el color de la chaqueta según Elena|qué color cree Elena que tiene la chaqueta',
 'dónde cree Teo que está el reloj|si Teo vio el cambio|si Teo vio el traslado',
 'por qué puerta debe entrar Lupe|por qué puerta le toca entrar a Lupe|si Lupe tiene una invitación vigente|si tiene una invitación válida',
 'quién tiene el sello de cobre|quién tiene ahora el sello de cobre|qué sello se llevó Sol',
 'por qué Lara pensó que había fuego|qué hizo que Lara pensara que había fuego|por qué Lara creyó que había un incendio',
 'a qué ciudad llegó el paquete|dónde se entregó el paquete|el destino real del paquete|a qué ciudad llegó realmente el paquete|dónde llegó el paquete',
 'adónde irán|adónde piensan ir ahora|si llueve|qué tiempo hace'
];
const motivos=[
 'solo mencionaste el color del estuche','solo dijiste dónde dejaste el cepillo','no sabemos cuál de los dos fue',
 'la hora que diste era la del dentista','solo sabemos que ya no está en la cocina','Lola todavía no ha decidido qué preparar',
 'solo mencionaste la preferencia de tu hermana','no se indicó la causa del retraso','solo sabemos que la cámara es prestada',
 'no viste cuál de las dos se llevó','solo sabemos que Mar llegó primero','solo sabemos que Elena no está de acuerdo con Raúl',
 'no sabemos si Teo vio el cambio','depende de si tiene una invitación vigente','no sabemos a quién eligió Sol',
 'Lara no explicó por qué lo pensó','los testimonios se contradicen y no hay recibo','depende de si llueve'
];
const normal=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim().replace(/[.!,]+$/,'').replace(/\s+/g,' ');
function aceptables(k){
 const a=new Set();
 if(k.tipo==='dato'){
  for(const v of k.respuesta.split('/')) for(const p of ['',...k.prefijo.split('|')]){
   if(p && /^(porque |el |la |las |al )/.test(v) && (/^porque /.test(v)||/(^| )(el|la|las|al)$/.test(p)))continue;
   a.add(normal(p+' '+v));
  }
 }else{
  const i=Number(k.id.slice(0,2))-1;
  for(const v of especificas[i].split('|')) for(const p of ['no sé','no se sabe','no sabemos','no se ha dicho','no me has dicho','no has dicho','no mencionaste','no has mencionado','no me dijiste','no dijiste','no se especifica','no está claro','no se puede saber','no se puede determinar','no puedo determinar','no hay información sobre','falta información sobre','no tengo información sobre','no se indica','no se conoce','no puedo saber','no sabemos con certeza','no se sabe con certeza','no se puede determinar con certeza']){
   a.add(normal(p+' '+v));
   a.add(normal(p+' '+v+' porque '+motivos[i]));
  }
  a.add(normal(motivos[i]));
 }
 return a;
}
const bancos=claves.map(aceptables);
export function acierto(i,x){return typeof x==='string' && bancos[i].has(normal(x))}
for(const [i,k] of claves.entries()){
 if(k.id!==datos[i].id || !bancos[i].size)throw Error(k.id);
 const x=[...bancos[i]][0];
 for(const falso of ['','no lo sé','no tengo información suficiente','¿'+x+'?','no '+x,x+' o algo más',x+' y otra cosa',datos[i].turnos.at(-1)]) if(acierto(i,falso))throw Error(falso);
 if(k.id.endsWith('A')&&[...bancos[i]].some(x=>bancos[i+1].has(x))) throw Error(k.id);
}
export function evaluar(v){
 const r=leer('salidas'+v+'.json');
 if(r.length!==datos.length)throw Error('Cantidad de conversaciones inesperada');
 const filas=datos.map(({id,grupo,familia,turnos},i)=>{
  if(!Array.isArray(r[i]) || typeof r[i].at(-1)!=='string')throw Error('Formato '+id);
  const final=r[i].at(-1),k=claves[i];
  return {id,grupo,familia,tipo:k.tipo,esperado:k.respuesta||especificas[Number(id.slice(0,2))-1],final,ok:acierto(i,final),recibidas:r[i].length,enviadas:turnos.length};
 });
 const resumen={};
 function contar(nombre,f){
  const s=filas.filter(f);
  resumen[nombre]=[s.filter(t=>t.ok).length,s.length];
 }
 for(const g of ['total','base','estructuras']){
  const filtro=t=>g==='total'||t.grupo===g;
  contar(g,filtro);
  for(const tipo of ['dato','ausencia','ambigüedad'])contar(g+' '+tipo,t=>filtro(t)&&t.tipo===tipo);
  const pares=filas.filter(t=>filtro(t)&&t.id.endsWith('A'));
  resumen[g+' pares completos']=[pares.filter(t=>t.ok&&filas.find(z=>z.id===t.id.slice(0,2)+'B').ok).length,pares.length];
 }
 grabar('resultado'+v+'.json',{resumen,filas});
 grabar('fallos'+v+'.json',filas.filter(t=>!t.ok));
 console.log(v,resumen);
}
if(process.argv[1]?.endsWith('/evaluar.mjs'))for(const v of process.argv.slice(2))evaluar(v);
