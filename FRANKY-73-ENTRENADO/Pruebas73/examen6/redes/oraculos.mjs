// Oráculos sobre enteros sin acceso al motor ni a sus resultados.
import assert from 'node:assert/strict';
export const serie=n=>Array.from({length:n},(_,i)=>i);
const unico=a=>{ assert.equal(a.length,1); return a[0] };
export const itinerarios={
 salto:[1], inverso:[-1], relevo:[1,-2,1], trenza:[-2,1,1,2,-1], espiral:[1,2,-1,2,1,-2,1,1]
};
export function resolver(nombre,{h,e,n}){
  const [x,y]=e;
  const ir=(v,p=0,rev=false)=>h.filter(t=>t[1]===p&&t[rev?2:0]===v).map(t=>t[rev?0:2]);
  const paso=(v,p=0)=>unico(ir(v,p));
  const c=ir(x);
  if(itinerarios[nombre]) return itinerarios[nombre].reduce((v,s)=>unico(ir(v,Math.abs(s)-1,s<0)),x);
  if(nombre==='cruce') return unico(c.filter(v=>ir(v,1).includes(y)));
  if(nombre==='reciproco') return unico(c.filter(v=>ir(v).includes(x)));
  if(nombre==='triangulo') return unico(c.filter(v=>ir(v,1).some(a=>a!==v&&ir(a,1).some(b=>b!==a&&b!==v&&ir(b,1).includes(v)))));
  const grado=v=>ir(v,1).length;
  if(nombre==='maximo') return unico(c.filter(v=>grado(v)===Math.max(...c.map(grado))));
  if(nombre==='vacio') return unico(c.filter(v=>!grado(v)));
  if(nombre==='impar') return unico(c.filter(v=>grado(v)%2));
  if(nombre==='interruptor') return paso(ir(x,1).includes(y)?x:y);
  if(nombre==='terminal'){
    let v=x;
    for(let t=0;t<n;t++){
      if(!ir(v).length) return v;
      v=paso(v);
    }
    throw Error('sin terminal');
  }
  // Enumerar todos los caminos simples entre extremos.
  let rutas=[];
  function extender(camino){
    const v=camino.at(-1);
    if(v===y) rutas.push(camino);
    else for(const z of ir(v)) if(!camino.includes(z)) extender([...camino,z]);
  }
  extender([x]);
  assert(rutas.length);
  const breve=unicoSiMinimo;
  function unicoSiMinimo(){
    const m=Math.min(...rutas.map(r=>r.length));
    return unico(rutas.filter(r=>r.length===m));
  }
  if(nombre==='atajo') return breve()[1];
  if(nombre==='centro'){
    const r=breve(); assert.equal(r.length%2,1);
    return r[(r.length-1)/2];
  }
  if(nombre==='aduana') return unico(rutas[0].slice(1,-1).filter(v=>rutas.every(r=>r.includes(v))));
  throw Error(nombre);
}

// Imagen posible en destino = isomorfismo plantado compuesto con un automorfismo.
// Comprobamos TODAS las imágenes del elemento en cuestión, admitiendo permutar roles.
// No contamos las biyecciones, basta un testigo por imagen.
export function orbita({n,h},f,esRol=false){
  const r=1+Math.max(...h.map(t=>t[1])), V=serie(n), P=serie(r);
  const matriz=V.map(()=>V.map(()=>0)), d=V.map(()=>P.map(()=>[0,0]));
  for(const [a,p,b] of h){
    matriz[a][b]|=1<<p;
    d[a][p][0]++; d[b][p][1]++;
  }
  const resultado=new Set();
  const cantidad=P.map(p=>h.filter(t=>t[1]===p).length);
  function probar(m){
    if(esRol&&resultado.has(m[f])) return;
    const candidatos=V.map(i=>V.filter(j=>P.every(p=>d[i][p][0]===d[j][m[p]][0]&&d[i][p][1]===d[j][m[p]][1])));
    if(candidatos.some(a=>!a.length))return;
    const transformar=serie(1<<r).map(mask=>P.reduce((b,p)=>b|((mask>>p&1)<<m[p]),0));
    const meta=matriz.map(fila=>fila.map(k=>transformar[k]));
    const asignacion=V.map(()=>-1), usados=new Set();
    function buscar(colocados){
      if(colocados.length===n) return true;
      let i, posibles;
      for(const a of V) if(asignacion[a]<0){
        const opts=candidatos[a].filter(b=>!usados.has(b)&&meta[a][a]===matriz[b][b]&&colocados.every(v=>
          meta[v][a]===matriz[asignacion[v]][b]&&meta[a][v]===matriz[b][asignacion[v]]));
        if(!opts.length) return false;
        if(!posibles||posibles.length>opts.length){i=a; posibles=opts}
      }
      for(const b of posibles){
        asignacion[i]=b; usados.add(b);
        const ok=buscar([...colocados,i]);
        asignacion[i]=-1; usados.delete(b);
        if(ok)return true;
      }
      return false;
    }
    if(esRol){
      if(buscar([]))resultado.add(m[f]);
    }else for(const a of candidatos[f]) if(!resultado.has(a)&&meta[f][f]===matriz[a][a]){
      asignacion[f]=a; usados.add(a);
      if(buscar([f]))resultado.add(a);
      asignacion[f]=-1; usados.delete(a);
    }
  }
  function perm(m){
    if(m.length===r)return probar(m);
    for(const p of P) if(cantidad[p]===cantidad[m.length]&&!m.includes(p))perm([...m,p]);
  }
  perm([]);
  assert(resultado.has(f));
  return [...resultado].sort((a,b)=>a-b);
}
