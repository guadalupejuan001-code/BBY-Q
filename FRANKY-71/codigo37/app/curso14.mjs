import {readFileSync} from 'node:fs';
import {run,cards} from './genesis13.mjs';
export const {familias,habilidades}=JSON.parse(readFileSync(new URL('datos/curso14.json',import.meta.url),'utf8'));
const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const words=s=>[...new Set(normal(s).split(' ').filter(w=>w.length>1&&!['la','las','los','el','por','en','como','con','para','un','una','de','que','se','mi','al','su','del','es','quiero','archivo','usar','sobre','o','inversa','ingenieria'].includes(w)).map(w=>w.length>5?w.replace(/s$/,''):w))];
const entries=Object.entries(habilidades).map(([key,s])=>{
 const f=familias[s.familia];
 return {key,sets:[words(s.nombre),words(f.nombre+' '+f.terminos),words(s.reto)]}
});
const df={};for(const d of entries)for(const w of new Set(d.sets.flat()))df[w]=(Object.hasOwn(df,w)?df[w]:0)+1;
export function buscarIR(q){
 const k=q.toUpperCase().trim();
 if(Object.hasOwn(familias,k))return familias[k].habilidades;
 if(Object.hasOwn(habilidades,k))return [k];
 const terms=words(q).slice(0,24);
 return entries.map(d=>[d.key,terms.reduce((s,t)=>{
   const i=d.sets.findIndex(a=>a.includes(t));return i<0?s:s+[5,2,1][i]*Math.log(1+440/df[t])
 },0)]).filter(([,w])=>w>0).sort((a,b)=>b[1]-a[1]).map(([k])=>k)
}
export function practicar(id){
 const f=familias[id];if(!f?.caso)throw Error('Elige una familia entre R01 y R48.');
 const s=f.caso,r=run(s.id,s.entrada);
 return {...s,familia:id,nombre:f.nombre,resultado:r.value,estado:r.status}
}
export function consultarIR(q){
 if(q==='/familias'||q==='/inversa'||/^¿?(?:que sabes de |hablame de )?ingenieria inversa$/.test(normal(q)))return ['440 habilidades · 48 familias. Usa /inversa R08, /practica R02 o /inversa SQLite.',...Object.entries(familias).map(([id,f])=>id+' · '+f.nombre+' ('+f.habilidades.length+')')].join('\n');
 const m=q.match(/^(?:\/inversa|\/familia|ingenier[ií]a inversa(?: de)?)\s+(.+)$/i);
 if(!m)return null;
 const ids=buscarIR(m[1]),key=m[1].toUpperCase().trim();
 if(!ids.length)return 'No encontré ese término. Usa /familias o /inversa y otro tema.';
 if(ids.length===1){
   const k=ids[0],s=habilidades[k];return k+' · '+s.nombre+' · '+s.familia+'\nPráctica propuesta · '+s.reto+'\nPara ver los datos de ejemplo usa /ejemplo '+k+'.'
 }
 const group=familias[key];
 return [(group?key+' · '+group.nombre:'Coincidencias')+' · '+ids.length,...ids.slice(0,group?20:8).map(id=>id+' · '+habilidades[id].nombre),'Usa /practica '+habilidades[ids[0]].familia+' o /ejemplo '+ids[0]+'.'].join('\n')
}
