import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const local=s=>new URL(s,import.meta.url), leer=s=>JSON.parse(readFileSync(local(s+'.json')));
const {casos,ambiguos}=leer('datos'), filas=[], fallos=[], resumen={};
const brazos=['transferencia','solo','distractor'];
for(const v of ['B','A']){
 const datos=leer(v);
 assert.equal(datos.principal.length,casos.length);
 for(const c of casos){
   const {id,nombre,bloque,modo,oraculo}=c;
   const out=datos.principal[id-1];assert.equal(id,out.id);
   for(const k of brazos)assert.equal(out[k].length,12);
   oraculo.forEach(([x,y],j)=>{
    const fila={v,id,nombre,bloque,modo,x,y,zona:j<4?'interior':j<8?'media':'lejana'};
    for(const k of brazos){
      const p=out[k][j],acierto=p.valor===y,cubierta=Number.isFinite(p.valor);
      fila[k]={acierto,cubierta,grave:cubierta&&!acierto&&Number.isFinite(p.confianza)&&p.confianza>=0.8};
      if(!acierto)fallos.push({v,id,k,x,y,...p});
    }
    filas.push(fila);
   });
 }
 let validas=0,discriminantes=0,exactas=0;
 assert.equal(datos.preguntas.length,ambiguos.length);
 for(const c of ambiguos){
  const p=datos.preguntas[c.id-1];
  validas+=+p.valida;discriminantes+=+p.discrimina;
  p.ramas.forEach((rama,i)=>rama.forEach((r,j)=>{exactas+=+(r.valor===c.oraculo[j][i+1])}));
 }
 resumen[v]={errores:datos.errores.length,ambiguos:{n:ambiguos.length,validas,discriminantes,exactas,total:64,azar_discriminante:1/3}};
}
function puntos(F,k){
 const ids=[...new Set(F.map(f=>f.id))];
 const aciertos=F.filter(f=>f[k].acierto).length, cubiertas=F.filter(f=>f[k].cubierta).length;
 return {n:F.length,aciertos,exactitud:aciertos/F.length,cubiertas,cobertura:cubiertas/F.length,
 erroresAlta:F.filter(f=>f[k].grave).length,grupos:ids.length,completos:ids.filter(id=>F.every(f=>f.id!==id||f[k].acierto)).length};
}
function parear(F,G,k,j){
 let mejoras=0,regresiones=0;
 const deltas=new Map();
 assert.equal(F.length,G.length);
 F.forEach((f,i)=>{
  const g=G[i];assert(f.id===g.id&&f.x===g.x);
  const d=Number(f[k].acierto)-Number(g[j].acierto);
  mejoras+=+(d>0);regresiones+=+(d<0);deltas.set(f.id,(deltas.get(f.id)??0)+d);
 });
 const ds=[...deltas.values()];
 return {mejoras,regresiones,neto:mejoras-regresiones,gruposMejores:ds.filter(d=>d>0).length,gruposPeores:ds.filter(d=>d<0).length};
}
const cortes={total:()=>true};
for(const cat of ['bloque','modo','zona','nombre'])for(const v of new Set(filas.map(f=>f[cat])))cortes[v]=f=>f[cat]===v;
resumen.cortes={};
for(const [nombre,criterio] of Object.entries(cortes)){
 const s=resumen.cortes[nombre]={};
 const [b,a]=['B','A'].map(v=>{
   const F=filas.filter(f=>f.v===v&&criterio(f));
   s[v]=Object.fromEntries(brazos.map(k=>[k,puntos(F,k)]));
   for(const k of brazos.slice(1))s[v]['frente_'+k]=parear(F,F,'transferencia',k);
   return F;
 });
 s.B_frente_A=Object.fromEntries(brazos.map(k=>[k,parear(b,a,k,k)]));
 s.cambio_ventaja_solo=s.B.frente_solo.neto-s.A.frente_solo.neto;
 s.cambio_ventaja_distractor=s.B.frente_distractor.neto-s.A.frente_distractor.neto;
}
for(const [s,d] of [['resumen',resumen],['fallos',fallos]])writeFileSync(local(s+'.json'),JSON.stringify(d,null,2)+'\n');
console.log(JSON.stringify({B:resumen.B,A:resumen.A,total:resumen.cortes.total},null,2));
