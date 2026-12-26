// Oráculos sintéticos independientes. Este módulo no usa la aplicación.
let semilla=0x6ab1914e
function rnd(n){
  semilla=(Math.imul(semilla,1664525)+1013904223)>>>0
  return Math.floor(semilla*n/4294967296)
}
function mezclar(a){
  for(let k=a.length-1;k>0;k--){
    const j=rnd(k+1)
    ;[a[j],a[k]]=[a[k],a[j]]
  }
  return a
}
const estados=['afirmado','refutado'], ex=['titular','estado','color','en']
const trans=['implica','antes','mayor','parte','es','causa']
const corpus=[]
const C='contradiccion', U='desconocido', A='ambiguo'
function familia(bloque,familia,construir,n=80){
  for(let i=0;i<n;i++){
    // Nombres sin señales de etiqueta. Falsos y verdaderos se intercalan.
    const nombres=new Set()
    function nuevo(){
      let s
      do{s=Array.from({length:7},()=>String.fromCharCode(97+rnd(26))).join('')}while(nombres.has(s))
      nombres.add(s)
      return s
    }
    const [s,o,v,w,p,d,r,z,a,b,x,y]=Array.from({length:12},nuevo)
    const h=[], t=5+rnd(17), k=Math.floor(i/2)
    const F=(s,r,o,pos=true,tiempo=0,perspectiva='',corregir=false)=>h.push([s,r,o,pos,tiempo,perspectiva,corregir])
    const Q=(s,r,o=null,tiempo=null,perspectiva='')=>['q',s,r,o,tiempo,perspectiva]
    const B=(evento,presentes,ausentes,cerrado)=>['p',evento,{presentes,ausentes,cerrado}]
    const M=(muestras,destino,sujeto)=>['m',muestras,destino,sujeto]
    const V=valor=>['valor',valor]
    const pos=i%2===0
    const base={s,o,v,w,p,d,r,z,a,b,x,y,t,k,i,nuevo,F,Q,B,M,V,h,pos,e:ex[k%4],l:trans[k%6],polar:estados[+!pos]}
    const [peticion,esperado]=construir(base)
    corpus.push({bloque,familia,h,peticion,esperado})
  }
}
const N=(f,c,n)=>familia('normal',f,c,n)
const D=(f,c,n)=>familia('dificil',f,c,n)
N('polaridad',({s,o,r,z,v,F,Q,pos,polar})=>{
  F(s,z,o,!pos); F(v,r,o,!pos); F(s,r,o,pos)
  return [Q(s,r,o),polar]
})
N('mundo_abierto',({s,o,r,z,v,F,Q,pos})=>{
  F(s,r,v,pos); F(v,z,o,!pos); F(o,r,s,!pos)
  return [Q(s,r,o),U]
})
N('choque_literal',({s,o,r,v,F,Q,pos,k})=>{
  const signo=k%2===0
  F(s,r,o,signo); F(s,r,v,!signo); F(s,r,o,pos?!signo:signo)
  return [Q(s,r,o),pos?C:estados[+!signo]]
})
N('valor_exclusivo',({s,e,o,v,F,Q,pos,k})=>{
  F(s,e,o); F(s,e,pos?v:o)
  if(k%2) F(v,e,s)
  return [Q(s,e),pos?C:['conocido',o]]
})
N('vistas',({s,o,r,p,d,F,Q,pos,k})=>{
  F(s,r,o,pos,0,p); F(s,r,o,!pos,0,d)
  const signo=k%2===0?pos:!pos
  return [Q(s,r,o,null,k%2===0?p:d),estados[+!signo]]
})
N('correccion',({s,o,r,F,Q,pos,polar,t})=>{
  F(s,r,o,!pos,t); F(s,r,o,pos,t,'',true)
  return [Q(s,r,o),polar]
})
N('cambio_temporal',({s,o,e,v,F,Q,pos,t,k})=>{
  const hechos=[[s,e,o,true,t],[s,e,v,true,t+3]]
  if(k%2) hechos.reverse()
  for(const f of hechos) F(...f)
  return [Q(s,e,null,pos?t:null),['conocido',pos?o:v]]
})
// Cierre por búsqueda en anchura. No se consulta un límite de profundidad de la API.
function alcanza(edges,inicio,fin,bloqueados=[]){
  const cola=[inicio], visto=new Set(bloqueados)
  for(const actual of cola){
    if(visto.has(actual))continue
    if(actual===fin)return true
    visto.add(actual)
    for(const [u,v] of edges)if(u===actual)cola.push(v)
  }
  return false
}
function red({s,o,nuevo,pos,F,Q,l},larga,choque){
  const cadena=[s,...Array.from({length:larga?5+rnd(8):1+rnd(2)},nuevo),o]
  const edges=[]
  for(let j=1;j<cadena.length;j++){
    edges.push([cadena[j-1],cadena[j]])
    if(larga&&rnd(3)===0){
      let aux=nuevo()
      edges.push([cadena[j-1],aux],[aux,cadena[j]])
    }
  }
  if(!pos){
    const puente=cadena[1]
    for(const arista of edges) if(arista[0]===puente) arista[0]=nuevo()
    for(const arista of edges) if(arista[0]===s) arista[1]=nuevo()
  }
  for(const [a,b] of mezclar(edges)) F(a,l,b)
  if(choque)F(s,l,o,false)
  const si=alcanza(edges,s,o)
  return [Q(s,l,o),choque?(si?C:'refutado'):(si?'afirmado':U)]
}
N('cierre',u=>red(u,false,false),96)
N('intervencion',({s,o,F,B,pos})=>{
  F(s,'causa',o)
  return [B(o,pos?[s]:[],pos?[]:[s],true),pos?'si':'no']
})
N('analogia_unica',({a,b,x,y,r,z,F,V,pos,nuevo})=>{
  F(a,r,b); F(x,r,y); F(x,z,nuevo())
  return [['a',a,b,pos?x:nuevo()],pos?V(y):'abstener']
})
function mapa(u,modo){
  const {nuevo,F,M,x,y,V,pos,k}=u
  const pasos=modo==='directo'?1:modo==='triple'?3:2
  const camino=Array.from({length:pasos},nuevo),otro=nuevo()
  const muestras=[], destino=[]
  const invertir=modo==='inverso'
  function ruta(f,inicio,fin,orden=camino){
    let a=inicio
    for(let j=0;j<orden.length;j++){
      const b=j===orden.length-1?fin:nuevo()
      if(invertir&&j===0)f(b,orden[j],a)
      else f(a,orden[j],b)
      a=b
    }
  }
  for(let j=0;j<2+k%4;j++){
    const a=nuevo(), b=nuevo()
    muestras.push([a,b]); ruta(F,a,b)
    if(modo==='negativo')F(a,otro,b)
    else F(a,otro,nuevo())
  }
  if(modo==='negativo'){
    const c=nuevo(),d=nuevo()
    F(c,otro,d); muestras.push([c,d,false])
  }
  const G=(a,b,c)=>destino.push([a,b,c])
  G(x,otro,nuevo())
  if(pos||modo==='bifurcado')ruta(G,x,y)
  if(!pos){
    if(modo==='bifurcado')ruta(G,x,nuevo())
    else if(pasos>1)ruta(G,x,nuevo(),[...camino].reverse())
    else ruta(G,nuevo(),y)
  }
  return [M(mezclar(muestras),mezclar(destino),x),pos?V(y):'abstener']
}
N('transferencia',u=>mapa(u,'directo'))
N('composicion',u=>mapa(u,'doble'))
D('cierre_profundo',u=>red(u,true,false),96)
D('conflicto_deducido',u=>red(u,false,true),96)
D('conflicto_profundo',u=>red(u,true,true),96)
// Tres cronistas, catálogo de varios dueños y una enmienda con fecha.
D('archivo',({F,Q,s,o,v,w,p,d,e,t,k,pos,nuevo})=>{
  F(s,e,w,true,t-1,p); F(s,e,v,true,t,p)
  F(s,e,w,true,t,d); F(s,e,o,true,t,p,true)
  F(s,e,nuevo(),true,t+2,p); F(s,e,v,true,t+2,d)
  if(k%2)F(s,e,nuevo(),true,t+3,nuevo())
  return [Q(s,e,null,t,pos?p:d),['conocido',pos?o:w]]
})
D('conflicto_local',({F,Q,s,o,p,d,r,t,pos,k})=>{
  const primera=k%2===0
  F(s,r,o,primera,t,p); F(s,r,o,!primera,t,d)
  F(s,r,o,!primera,t,p); F(s,r,o,primera,t+1,p,true)
  return [Q(s,r,o,t,pos?p:d),pos?C:estados[+primera]]
})
D('choque_y_enmienda',({F,Q,s,o,v,e,t,p,pos,k})=>{
  F(s,e,o,true,t,p); F(s,e,v,true,t,p)
  const ultimo=k%2?o:v
  F(s,e,ultimo,true,t,p,!pos)
  return [Q(s,e,null,t,p),pos?C:['conocido',ultimo]]
})
D('reglas_por_fuente',({s,o,v,w,p,d,F,Q,t,pos,k})=>{
  F(s,'implica',v,true,t,p); F(v,'implica',w,true,t,pos?p:d)
  F(w,'implica',o,true,t,p); F(s,'implica',o,false,t,p)
  if(k%2)F(v,'implica',w,true,t+2,p)
  return [Q(s,'implica',o,t,p),pos?C:'refutado']
})
D('reglas_por_fecha',({s,o,v,w,p,F,Q,t,pos,k,l})=>{
  F(s,l,v,true,t,p); F(v,l,w,true,t+2,p); F(w,l,o,true,t,p)
  if(k%2)F(w,l,s,false,t,p)
  return [Q(s,l,o,pos?t+2:t,p),pos?'afirmado':U]
},96)
D('orden_estricto',({s,o,v,w,F,Q,pos,k})=>{
  const orden=k%2?'mayor':'antes'
  F(s,orden,v); F(v,orden,o); F(o,orden,w)
  if(pos)F(w,orden,s)
  return [Q(s,orden,v),pos?C:'afirmado']
})
D('dos_rutas',({s,o,v,w,x,F,B,pos,k})=>{
  const edges=[[s,v],[s,w],[w,x],[v,o],[x,o]]
  for(const [a,b] of mezclar(edges)) F(a,'causa',b)
  const corte=pos?[k%2?v:x]:[v,k%2?w:x]
  return [B(o,[s],corte,true),alcanza(edges,s,o,corte)?'si':'no']
})
D('causa_abierta',({s,o,w,F,B,pos})=>{
  F(s,'causa',w); F(w,'causa',o)
  return [B(o,pos?[s]:[],[],false),pos?'si':'abstener']
})
D('analogia_competida',({a,b,x,y,r,z,F,V,pos,nuevo,k})=>{
  F(a,r,b); F(a,z,b)
  const otros=[[x,r,y],[x,z,pos?y:nuevo()]]
  if(k%2)otros.reverse()
  for(const f of otros) F(...f)
  return [['a',a,b,x],pos?V(y):'abstener']
})
for(const modo of ['triple','inverso','negativo','bifurcado'])D('mapa_'+modo,u=>mapa(u,modo))
for(const [i,f] of mezclar(corpus).entries())console.log(JSON.stringify({id:i+1,...f}))
