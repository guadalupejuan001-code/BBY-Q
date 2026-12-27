import fs from 'node:fs';
import {historias,calificar} from './evaluar.mjs';
const [, ,antes='A',despues='B',destino='comparacion.md']=process.argv;
const abrir=n=>JSON.parse(fs.readFileSync(new URL(n+'.json',import.meta.url))).map((r,i)=>calificar(historias[i],r.at(-1))==='acierto');
const a=abrir(antes), b=abrir(despues);
const duplas=x=>x.filter((_,i)=>i%2).map((z,i)=>z&&x[2*i]);
const sumar=x=>x.filter(Boolean).length;
let s='# Comparación\n\n| Grupo | Total | '+antes+' | '+despues+' | Solo '+antes+' | Solo '+despues+' | Ambos | Ninguno |\n|---|---:|---:|---:|---:|---:|---:|---:|\n';
for (const [tipo,i,j] of [['Cotidianas',0,36],['Inventadas',36,72],['Todas',0,72]]) {
 for (const modo of ['historias','pares']) {
 const tomar=x=>modo==='pares'?duplas(x.slice(i,j)):x.slice(i,j);
 const u=tomar(a),v=tomar(b),ambos=sumar(u.map((z,k)=>z&&v[k]));
 s+='| '+[tipo+' · '+modo,u.length,sumar(u),sumar(v),sumar(u)-ambos,sumar(v)-ambos,ambos,u.length+ambos-sumar(u)-sumar(v)].join(' | ')+' |\n';
 }}
s+='\nCada pareja se puntúa solo si se aciertan las dos ramas. Un 1 significa acierto y un 0 significa fallo. Las dos ramas aparecen en el orden a y b.\n\n| N.º | Pareja | '+antes+' a | '+antes+' b | '+despues+' a | '+despues+' b |\n|---|---|---|---|---|---|\n';
for(let i=0;i<72;i+=2)s+='| '+[i/2+1,historias[i].id,+a[i],+a[i+1],+b[i],+b[i+1]].join(' | ')+' |\n';
fs.writeFileSync(new URL(destino,import.meta.url),s);
console.log(s);
