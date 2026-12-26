// Las pruebas externas importan sólo el buscador, no este productor de datos.
export function caja27(semilla){
 if(!Number.isInteger(semilla)||semilla<1||semilla>999999)throw Error('Usa una semilla de 1 a 999999.');
 let z=semilla;
 function tomar(n){z=(Math.imul(z,1664525)+1013904223)>>>0;return Math.floor(z/4294967296*n)}
 const a=(tomar(6)+1)*(tomar(2)?1:-1),b=(tomar(6)+1)*(tomar(2)?1:-1),d=tomar(6)+2,k=tomar(13)-6,c=tomar(97)-48;
 const u=tomar(7);
 return x=>{
  const escalon=Math.floor(x/d),resto=x-escalon*d,codo=Math.max(x-k,0);
  return c+[a*x+b*codo,a*escalon+b*Math.abs(x),a*x*x+b*resto,a*resto+b*codo,a*x+b*escalon,a*escalon+b*codo,a*Math.abs(x)+b*x*x][u]
 }
}
function estimar(m,x){return m.indices.reduce((s,i)=>s+x[i],m.sesgo)}
export function ajustarArchivo27(nombres,datos){
 const indices=nombres.map((k,i)=>i).filter(i=>datos.some(f=>f.x[i]!==datos[0].x[i]));
 if(!indices.length||indices.length>14)return null;
 let mejor=null,variantes=0;
 const grupos=[...new Set(datos.map(f=>f.fase))].map(fase=>({fase,filas:datos.filter(f=>f.fase===fase)}));
 for(let mask=1;mask<1<<indices.length;mask++){
  const v={indices:indices.filter((k,j)=>mask&(1<<j)),sesgo:0},candidatas=new Map();
  variantes++;
  for(const {fase,filas} of grupos){
   if(filas.length<4)continue;
   const ds=filas.map(f=>f.y-estimar(v,f.x));
   if(!ds.every(d=>d===ds[0]))continue;
   const reg=candidatas.get(ds[0])||{indices:v.indices,sesgo:ds[0],fases:[],soporte:0};
   reg.soporte+=filas.length;reg.fases.push(fase);candidatas.set(ds[0],reg)
  }
  for(const r of candidatas.values())if(!mejor||r.soporte>mejor.soporte||r.soporte===mejor.soporte&&r.indices.length<mejor.indices.length)mejor=r
 }
 return mejor?{...mejor,variantes,formula:mejor.indices.map(i=>nombres[i]).join(' + ')+(mejor.sesgo?' + '+mejor.sesgo:'')}:null
}
export function revisarArchivo27(modelo,filas){
 const congeladas=filas.map(({fase,x,id})=>({id,fase,previsto:modelo?.fases.includes(fase)?estimar(modelo,x):null}));
 const lecturas=congeladas.map((f,i)=>({...f,real:filas[i].y}));
 const omitidas=lecturas.filter(r=>r.previsto==null),fallos=lecturas.filter(r=>r.previsto!=null&&r.previsto!==r.real);
 return {n:filas.length,aciertos:filas.length-omitidas.length-fallos.length,abstenciones:omitidas.length,omitidas:[...new Set(omitidas.map(f=>f.fase))],fallos,lecturas}
}
export function archivo27(datos){
 const base=datos.entrenar.filter((f,i)=>i%5!==4),control=datos.entrenar.filter((f,i)=>i%5===4);
 const m=ajustarArchivo27(datos.nombres,base),v=revisarArchivo27(m,control);
 const valida=!!m&&!v.fallos.length&&m.fases.every(f=>control.some(r=>r.fase===f));
 const examen=revisarArchivo27(valida?m:null,datos.evaluar);
 return {ajuste:base.length,m,control:v,examen,apta:valida&&!examen.fallos.length&&examen.aciertos>0}
}
export function sinContador27(datos,nombre){
 const i=datos.nombres.indexOf(nombre);
 if(i===-1)return null;
 const quitar=filas=>filas.map(f=>({...f,x:f.x.map((v,j)=>j===i?0:v)}));
 return archivo27({nombres:datos.nombres,entrenar:quitar(datos.entrenar),evaluar:quitar(datos.evaluar)})
}
export function desafiar27(datos,nombre){
 if(!nombre){
  const resultados=datos.nombres.map(k=>[k,sinContador27(datos,k)]),grupos=new Map();
  for(const [k,r]of resultados){
   const tipo=r.apta?r.examen.aciertos+'/'+r.examen.n+' reconstrucciones exactas, con '+r.examen.abstenciones+' abstenciones':'ninguna regla aceptada';
   grupos.set(tipo,[...(grupos.get(tipo)||[]),k])
  }
  return 'Retiré un contador por vez de ambas trazas y repetí la selección desde cero. Al quitar cada uno obtuve lo siguiente.\n\n'+[...grupos.entries()].map(([k,v])=>v.join(', ')+' → '+k+'.').join('\n')+'\n\nPrueba /sin-contador reuse para ver la alternativa.'
 }
 const r=sinContador27(datos,nombre);
 if(!r)return 'Contadores disponibles · '+datos.nombres.join(', ')+'.';
 if(!r.apta)return 'Al ocultar '+nombre+' no encontré una suma estable que superara los controles. Dejé sin estimar las '+r.examen.n+' muestras de la 130.';
 return 'Al ocultar '+nombre+' y volver a ajustar desde cero, obtuve pasos = '+r.m.formula+'.\n\nEn la 130 acerté '+r.examen.aciertos+' de '+r.examen.n+'. '+(r.examen.abstenciones?'Me abstuve en '+r.examen.abstenciones+' filas de '+r.examen.omitidas.join(', ')+'. El término constante solo se sostuvo en '+r.m.fases.join(' y ')+'.':'La cobertura se mantuvo en estas trazas.')
}
export function contarArchivo27(datos){
 const a=archivo27(datos),e=a.examen,m=a.m;
 if(!a.apta)return 'Retiré la hipótesis. Alguna comprobación falló o faltan datos.';
 const nota=e.abstenciones?' Dejé sin estimar '+e.abstenciones+' filas de '+e.omitidas.join(', ')+'.':' La relación se mantuvo incluso durante el firmware.';
 return 'Probé '+m.variantes+' sumas de contadores de REVERSE Windows en la traza 129. En '+m.fases.join(' y ')+' encontré esta relación.\n\nPasos = '+m.formula+'.\n\nEn el control de la 129 acerté '+a.control.aciertos+' de '+a.control.n+' filas. En la 130 acerté '+e.aciertos+' de '+e.n+'.'+nota+'\n\nEs una relación entre contadores archivados. No mide una aceleración ni explica la causa. Con /sin-contador puedes volver a probar quitando una variable cada vez.'
}
