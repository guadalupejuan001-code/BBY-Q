// Infiere invariantes de un solo lote numérico. No extrapola la frecuencia de otro ensayo.
export function constancia33(filas){
 const separada=i=>i%4===Math.floor(i/4)%4,a=filas.filter((_,i)=>!separada(i)),v=filas.filter((_,i)=>separada(i));
 const indices=filas[0].map((_,i)=>i),reglas=[];
 if(filas.length<4)return reglas;
 for(const c of indices){
  const unicos=new Set(a.map(f=>f[c]));
  if(unicos.size===1){
   if(v.every(f=>f[c]===a[0][c]))reglas.push({c,valor:a[0][c]});
   continue
  }
  // Solo aprende una dependencia cuando tiene grupos repetidos de apoyo.
  if(unicos.size*3>filas.length)continue;
  for(const k of indices){
   if(k===c)continue;
   const mapa=new Map();
   for(const f of a){
    if(!mapa.has(f[k]))mapa.set(f[k],new Set());
    mapa.get(f[k]).add(f[c])
   }
   if(mapa.size<2||mapa.size>8||![...mapa.values()].every(x=>x.size===1))continue;
   if(![...mapa.keys()].every(z=>a.filter(f=>f[k]===z).length>=2))continue;
   if(!v.every(f=>!mapa.has(f[k])||mapa.get(f[k]).has(f[c])))continue;
   if(![...mapa.keys()].every(z=>v.some(f=>f[k]===z)))continue;
   reglas.push({c,k,pares:[...mapa.entries()].map(([llave,valor])=>[llave,[...valor][0]])});
  }
 }
 return reglas
}
export function cambios33(reglas,filas){
 const diferencias=[];
 for(const {c,k,pares,valor}of reglas)for(const [i,f]of filas.entries()){
  const esperado=pares?pares.find(t=>t[0]===f[k])?.[1]:valor;
  if(esperado!==undefined&&esperado!==f[c])diferencias.push({i,c,k,esperado,obtenido:f[c]})
 }
 return diferencias
}
