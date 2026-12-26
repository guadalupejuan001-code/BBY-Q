// Identificación activa de máquinas de Mealy deterministas.
// Cada consulta usa una instancia nueva. Ni las clases ni los tamaños de estado
// ni el código de las referencias son entrada del algoritmo.
export function simular17(m,word,start=0){
 let q=start;const out=[],trace=[];
 for(const a of word){
  const i=m.alfabeto.indexOf(a);
  if(i<0)throw Error('Acción desconocida. Usa '+m.alfabeto.join(' '));
  const [dest,y]=m.tabla[q][i];out.push(y);trace.push([q,a,y,dest]);q=dest
 }
 return {estado:q,salidas:out,traza:trace};
}
export function azar17(seed){
 let v=seed>>>0;
 return n=>{v^=v<<13;v^=v>>>17;v^=v<<5;return Math.floor((v>>>0)/4294967296*n)};
}
export function ajustarMaquina17(alfabeto,oracle,semilla=13297){
 if(!/^[A-Z]{2,16}$/.test(alfabeto)||new Set(alfabeto).size!==alfabeto.length)throw Error('Alfabeto no válido.');
 const A=[...alfabeto],suffix=new Set(A),cache=new Map(),lecciones=[],random=azar17(semilla);
 let symbols=0,maxima=0;
 const ask=batch=>{
  const words=[...new Set(batch)].filter(w=>w&&!cache.has(w));
  if(!words.length)return;
  if(words.length+cache.size>180000)throw Error('Se agotó el presupuesto de consultas.');
  const results=oracle(words);
  if(results.length!==words.length)throw Error('Faltan respuestas.');
  results.forEach((y,i)=>{
   const w=words[i];
   if(y.length!==w.length||!y.every(Number.isSafeInteger))throw Error('Se requiere una salida entera por acción.');
   for(let j=w.length-1;j>0;j--){
    const known=cache.get(w.slice(0,j));
    if(known&&known.some((v,k)=>v!==y[k]))throw Error('Referencia incoherente en un prefijo.');
   }
   cache.set(w,y);symbols+=w.length;maxima=Math.max(maxima,w.length);
  });
 };
 for(let round=1;round<=30;round++){
  const states=[''],classes=new Map(),tab=[],E=[...suffix];
  function sig(w){return E.map(e=>cache.get(w+e).slice(w.length).join(',')).join('|')}
  ask(E);classes.set(sig(''),0);
  let k=0;
  while(k<states.length){
   const next=states.length;
   ask(states.slice(k,next).flatMap(w=>A.flatMap(a=>E.map(e=>w+a+e))));
   for(;k<next;k++){
    const row=[];
    for(const a of A){
      const w=states[k]+a,key=sig(w);
      if(!classes.has(key)){
       if(states.length>=160)throw Error('Más estados que el límite de este laboratorio.');
       classes.set(key,states.length);states.push(w);
      }
      row.push([classes.get(key),cache.get(w).at(-1)]);
    }
    tab.push(row)
   }
  }
  const m={alfabeto:A,tabla:tab,representantes:states};
  // Contrastes reproducibles, con recorridos desde cada prefijo representativo.
  const words=[];
  for(const p of states)for(const a of A)for(const b of A)words.push(p+a+b+A[random(A.length)]);
  for(let t=0;t<700;t++){
   let w=states[random(states.length)];
   for(let i=0,n=4+random(20);i<n;i++)w+=A[random(A.length)];
   words.push(w);
  }
  ask(words);
  let bad=null;
  for(const w of words){
   const obs=cache.get(w),r=simular17(m,w),j=r.salidas.findIndex((y,i)=>y!==obs[i]);
   if(j>=0&&(!bad||j<bad.j))bad={j,w:w.slice(0,j+1),temprana:r.salidas[j],medida:obs[j]};
  }
  if(!bad){
   // La reserva independiente es posterior y nunca se utiliza para elegir una tabla.
   return {...m,ajuste:{rondas:round,preguntas:cache.size,acciones:symbols,longitudMaxima:maxima,distintivos:E,correcciones:lecciones}}
  }
  const w=bad.w,r=simular17(m,w);
  const pieces=r.traza.map(([q,a,v,t],i)=>[states[q]+a,states[t],w.slice(i+1)]).slice(0,-1);
  ask(pieces.flatMap(([u,v,e])=>[u+e,v+e]));
  const mismatch=pieces.reverse().find(([u,v,e])=>cache.get(u+e).at(-1)!==cache.get(v+e).at(-1));
  if(!mismatch||suffix.has(mismatch[2]))throw Error('La referencia no se pudo separar de forma determinista.');
  const [u,v,e]=mismatch;
  for(let i=0;i<e.length;i++)suffix.add(e.slice(i));
  lecciones.push({ronda:round,estados:states.length,secuencia:w,predicho:bad.temprana,observado:bad.medida,antes:u,otro:v,prueba:e});
 }
 throw Error('Sin convergencia dentro del presupuesto. No se publica una tabla parcial.');
}
export function generar17(m,id){
 if(!/^[a-z]{2,17}$/.test(id)||m.tabla.some(r=>r.length!==m.alfabeto.length||r.some(([to,y])=>!Number.isInteger(to)||to<0||to>=m.tabla.length||!Number.isSafeInteger(y))))throw Error('Tabla incompleta.');
 return ['#pragma once','#include <cstdint>','#include <stdexcept>','namespace reverse17 {','struct '+id+' {',
 '  struct Paso { unsigned destino; std::int64_t valor; };',
 '  static constexpr Paso tabla['+m.tabla.length+']['+m.alfabeto.length+'] = {',
 m.tabla.map(row=>'    {'+row.map(([n,y])=>'{'+n+','+y+'LL}').join(',')+'}').join(',\n'),
 '  };','  unsigned estado = 0;','  void reset() { estado = 0; }','  std::int64_t paso(unsigned simbolo) {',
 '    if(simbolo >= '+m.alfabeto.length+') throw std::invalid_argument("accion fuera del alfabeto");',
 '    auto p = tabla[estado][simbolo];','    estado = p.destino;','    return p.valor;','  }','};','}',''].join('\n')
}
// Búsqueda en anchura por el producto de dos máquinas. Contraste exacto entre
// tablas del mismo alfabeto. Nunca se confunde con una prueba sobre el dispositivo.
export function separar17(a,b){
 if(a.alfabeto.join()!==b.alfabeto.join())throw Error('Los alfabetos no coinciden.');
 const todo=[[0,0,'']],seen=new Set(['0/0']);
 for(let j=0;j<todo.length;j++){
  const [x,y,w]=todo[j];
  for(const [k,c] of a.alfabeto.entries()){
   const [p,u]=a.tabla[x][k],[q,v]=b.tabla[y][k];
   if(u!==v)return {palabra:w+c,primera:u,segunda:v};
   const key=p+'/'+q;
   if(!seen.has(key)){seen.add(key);todo.push([p,q,w+c])}
  }
 }
 return null
}
