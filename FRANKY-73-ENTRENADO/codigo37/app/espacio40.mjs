// Los índices de esta lista son parte del formato de los programas exportados.
export const nombresGeometricos40=Object.freeze([
 'norma L1','norma euclídea al cuadrado','norma infinito','primero menos último',
 'producto con el eje centrado','producto con el vector invertido','distancia cuadrada al vector invertido',
 'salto máximo entre vecinos','suma de saltos al cuadrado','suma de segundas diferencias absolutas',
 'suma de distancias cuadradas por pares','área doble orientada del perfil'
]);

// Autocontenida para conservar la misma semántica al exportar un programa JavaScript.
export function rasgosGeometricos40(xs){
 if(!Array.isArray(xs)||xs.length>64)throw Error('Usa un vector de hasta 64 enteros entre −512 y 512.');
 const n=xs.length;
 for(let i=0;i<n;i++)if(!Number.isSafeInteger(xs[i])||Math.abs(xs[i])>512)
  throw Error('Usa un vector de hasta 64 enteros entre −512 y 512.');
 let l1=0,l2=0,inf=0,total=0,eje=0,producto=0,distancia=0,salto=0,energia=0,curvatura=0;
 for(let i=0;i<n;i++){
  const v=xs[i],espejo=xs[n-1-i];
  total+=v;l1+=Math.abs(v);l2+=v*v;inf=Math.max(inf,Math.abs(v));
  eje+=(2*i+1-n)*v;producto+=v*espejo;distancia+=(v-espejo)**2;
  if(i){
   const delta=v-xs[i-1];
   salto=Math.max(salto,Math.abs(delta));energia+=delta*delta;
   if(i>=2)curvatura+=Math.abs(delta-(xs[i-1]-xs[i-2]))
  }
 }
 const primero=xs[0]||0,ultimo=xs[n-1]||0;
 // El perfil cierra la trayectoria (i, xs[i]) con una recta del último al primer punto.
 // Las sumas y productos están acotados por el dominio. Incluso n*l2 es como máximo 2^30.
 return [l1,l2,inf,primero-ultimo,eje,producto,distancia,salto,energia,curvatura,
  n*l2-total*total,n*(primero+ultimo)-2*total]
}

const exigir=(ok,m)=>{if(!ok)throw Error(m)};
const cadena=JSON.stringify;
function punto(v,n){
 exigir(Array.isArray(v)&&v.length>=1&&v.length<=64&&(n===undefined||n===v.length),
  n===undefined?'Cada punto necesita entre 1 y 64 coordenadas.':'Espero un punto de '+n+' coordenadas.');
 for(const x of v)exigir(Number.isSafeInteger(x),'Cada coordenada debe ser un entero exacto.');
 return v.map(BigInt)
}
function par(v,n,m){
 exigir(Array.isArray(v)&&v.length===2,'Cada par debe contener un punto de entrada y otro de salida.');
 return [punto(v[0],n),punto(v[1],m)]
}
const absoluto=x=>x<0n?-x:x;
function numero(x){
 return absoluto(x)<=9007199254740991n?Number(x):String(x)
}
function fraccion(a,b){
 if(b<0n){a=-a;b=-b}
 if(a%b===0n)return numero(a/b);
 let m=absoluto(a),n=b;
 while(n)[m,n]=[n,m%n];
 return String(a/m)+'/'+String(b/m)
}
const producto=(u,v)=>u.reduce((s,t,i)=>s+t*v[i],0n);
const restar=(u,v)=>u.map((t,i)=>t-v[i]);
const iguales=(u,v)=>u.length===v.length&&u.every((t,i)=>t===v[i]);
const clave=v=>v.join(',');
function exacta(x,y){
 exigir(y!==0n&&x%y===0n,'Falló la verificación interna de divisibilidad.');
 return x/y
}

// Eliminación de Bareiss en [1, x | y]. Los pivotes dependen solo de las entradas.
// El rango de [1, x] debe ser n+1 para que la transformación afín esté determinada.
function reducir(filas,ancho){
 const pivotes=[];
 let anterior=1n;
 for(let col=0;col<ancho;col++){
  const k=pivotes.length;
  let fila=k;
  while(fila<filas.length&&filas[fila][col]===0n)fila++;
  if(fila===filas.length)continue;
  [filas[k],filas[fila]]=[filas[fila],filas[k]];
  const base=filas[k],pivote=base[col];
  for(let i=k+1;i<filas.length;i++){
   const r=filas[i],factor=r[col];
   for(let j=col+1;j<r.length;j++)
    r[j]=exacta(pivote*r[j]-factor*base[j],anterior);
   r[col]=0n
  }
  anterior=pivote;pivotes.push(col)
 }
 return {pivotes,denominador:anterior}
}

// Se conserva el determinante como denominador común. La solución exacta se
// verifica por sustitución en todos los pares, incluso en las filas redundantes.
export function determinarTransformacion40(pares){
 try{
  exigir(Array.isArray(pares)&&pares.length<=128,'Usa hasta 128 pares de puntos.');
  if(!pares.length)return {estado:'ambigua',rango:0,motivo:'Necesito pares que relacionen entradas con salidas.'};
  const [x,y]=par(pares[0]),n=x.length,m=y.length,ancho=n+1;
  const ejemplos=Array.from(pares,r=>par(r,n,m));
  const filas=ejemplos.map(([u,v])=>[1n,...u,...v]);
  const {pivotes,denominador:d}=reducir(filas,ancho),rango=pivotes.length;
  if(filas.slice(rango).some(r=>r.slice(ancho).some(v=>v!==0n)))
   return {estado:'incompatible',rango,motivo:'Ninguna transformación afín satisface todos los pares.'};
  if(rango<ancho){
   const libre=Array.from({length:n},(_,i)=>i+1).find(i=>!pivotes.includes(i));
   const prueba=x.map((v,i)=>Number(i+1===libre?v+(v>=0n?-1n:1n):v));
   return {estado:'ambigua',rango,necesario:ancho,prueba,
    motivo:'Hay varias transformaciones afines posibles. El rango es '+rango+' de '+ancho+'. ¿Qué salida corresponde a '+cadena(prueba)+'?'}
  }
  const coeficientes=Array.from({length:m},(_,j)=>{
   const a=Array(ancho).fill(0n);
   for(let i=n;i>=0;i--){
    const r=filas[i];
    let pendiente=d*r[ancho+j];
    for(let k=i+1;k<ancho;k++)pendiente-=r[k]*a[k];
    a[i]=exacta(pendiente,r[i])
   }
   return a
  });
  const lineal=coeficientes.map(r=>r.slice(1));
  const numeradores=u=>coeficientes.map((r,j)=>r[0]+producto(lineal[j],u));
  exigir(ejemplos.every(([u,v])=>iguales(numeradores(u),v.map(t=>t*d))),
   'La sustitución directa contradice la solución.');
  function aplicar(v){
   return numeradores(punto(v,n)).map(t=>fraccion(t,d))
  }
  // Al cambiar el origen de ambos sistemas, la parte lineal se conserva.
  // Si el nuevo punto de referencia es o → z, la imagen de v es z + A(v−o).
  function transferir(v,origen,destino){
   const delta=restar(punto(v,n),punto(origen,n)),z=punto(destino,m);
   return lineal.map((r,j)=>fraccion(producto(r,delta)+z[j]*d,d))
  }
  return {estado:'determinada',entrada:n,salida:m,rango,
   matriz:lineal.map(r=>r.map(v=>fraccion(v,d))),
   desplazamiento:coeficientes.map(r=>fraccion(r[0],d)),
   comprobados:ejemplos.length,aplicar,transferir}
 }catch(e){return {estado:'invalida',motivo:e.message}}
}

function opciones(o,claves){
 exigir(o&&typeof o==='object'&&!Array.isArray(o),'Necesito un objeto de datos.');
 exigir(Object.keys(o).every(k=>claves.includes(k)),'Usa solo estos campos · '+claves.join(', ')+'.')
}
function lista(v,limite,nombre,min=0){
 exigir(Array.isArray(v)&&v.length>=min&&v.length<=limite,'En '+nombre+' usa entre '+min+' y '+limite+' elementos.');
 return v
}
function contrastar(modelo,control,vistas,aplicar){
 let aciertos=0;
 for(const fila of lista(control,128,'control')){
  const [x]=par(fila,modelo.entrada,modelo.salida);
  exigir(!vistas.has(clave(x)),'Reserva para el control entradas distintas de las usadas y no las repitas.');
  vistas.add(clave(x));
  const observado=aplicar(fila[0]);
  if(!iguales(observado,fila[1]))return {fallo:'El control '+(aciertos+1)+' contradice la transformación. Esperaba '+
   cadena(fila[1])+' y obtuve '+cadena(observado)+'. No hice predicciones ni reajusté la regla.'};
  aciertos++
 }
 return {texto:aciertos?'Controles independientes · '+aciertos+'/'+aciertos+' coincidieron.':'Sin controles independientes. Las predicciones son provisionales.'}
}
function transformar(o){
 opciones(o,['pares','ajuste','control','puntos','transferencia']);
 exigir(!(Object.hasOwn(o,'pares')&&Object.hasOwn(o,'ajuste')),'Indica un solo conjunto de ajuste.');
 const pares=Object.hasOwn(o,'pares')?o.pares:o.ajuste;
 const modelo=determinarTransformacion40(pares);
 if(modelo.estado!=='determinada')return modelo.motivo;
 const {entrada:n,salida:m,matriz,desplazamiento,comprobados,aplicar,transferir}=modelo;
 const vistas=new Set(pares.map(([x])=>clave(x)));
 const c=contrastar(modelo,o.control===undefined?[]:o.control,vistas,aplicar);
 if(c.fallo)return c.fallo;
 const detalle='A = '+cadena(matriz)+' · b = '+cadena(desplazamiento)+'.';
 const salida=['Transformación afín de '+n+'D a '+m+'D · y = A·x + b.',
  detalle.length<=900?detalle:'Matriz de '+m+' filas y '+n+' columnas.',
  'Comprobé '+comprobados+'/'+comprobados+' pares de ajuste por sustitución. '+c.texto];
 function mostrar(v,fn){
  const puntos=lista(v,32,'puntos',1);
  const predicciones=puntos.map(x=>[x,fn(x)]);
  const primeras=predicciones.slice(0,6).map(([x,y])=>cadena(x)+' → '+cadena(y));
  for(const linea of primeras){
   exigir(linea.length<=1800,'La salida exacta es demasiado larga para mostrarla aquí.');
   salida.push(linea)
  }
  if(puntos.length>6)salida.push('Muestro las primeras 6 de '+puntos.length+' predicciones.')
 }
 if(o.puntos!==undefined)mostrar(o.puntos,aplicar);
 if(o.transferencia!==undefined){
  const t=o.transferencia;
  opciones(t,['origen','destino','control','puntos']);
  const origen=punto(t.origen,n);punto(t.destino,m);
  const proyectar=v=>transferir(v,t.origen,t.destino);
  const d=contrastar(modelo,t.control===undefined?[]:t.control,new Set([clave(origen)]),proyectar);
  if(d.fallo)return 'En el segundo sistema, '+d.fallo[0].toLowerCase()+d.fallo.slice(1);
  salida.push('Segundo sistema · conservo A y fijo '+cadena(t.origen)+' → '+cadena(t.destino)+'. '+d.texto);
  mostrar(t.puntos,proyectar)
 }
 return salida.join('\n')
}

// Distancias y proyecciones ortogonales independientes de la deducción de reglas.
function escena(o){
 opciones(o,['punto','eje','vecinos']);
 const x=punto(o.punto),n=x.length,resultado=[];
 if(o.eje!==undefined){
  const eje=punto(o.eje,n),den=producto(eje,eje),num=producto(x,eje);
  exigir(den!==0n,'Un eje nulo no define una dirección.');
  const escalada=eje.map(t=>t*num),residuo=x.map((v,i)=>v*den-escalada[i]);
  exigir(producto(residuo,eje)===0n,'La proyección no superó la prueba de perpendicularidad.');
  resultado.push('Proyección sobre el eje por el origen · '+cadena(escalada.map(v=>fraccion(v,den)))+'. El residuo es perpendicular al eje.')
 }
 if(o.vecinos!==undefined){
  const vecinos=lista(o.vecinos,128,'vecinos',1);
  const d2=vecinos.map(r=>{
   const v=punto(r,n),delta=restar(x,v),dist=producto(delta,delta);
   exigir(dist===producto(x,x)+producto(v,v)-2n*producto(x,v),'No se pudo confirmar la distancia.');
   return dist
  });
  const menor=d2.reduce((a,b)=>a<b?a:b);
  const empates=d2.flatMap((v,i)=>v===menor?[i+1]:[]);
  resultado.push((empates.length===1?'Vecino más cercano · ':'Empate entre los vecinos · ')+empates.join(', ')+'. Distancia al cuadrado · '+menor+'. Verifiqué las '+d2.length+' distancias mediante productos escalares.')
 }
 exigir(resultado.length,'Añade un eje o una lista de vecinos.');
 return resultado.join('\n')
}
const ejemplo={
 pares:[[[0,0],[3,2]],[[1,0],[3,3]],[[0,1],[2,2]]],
 control:[[[1,1],[2,3]]],puntos:[[4,2]],
 transferencia:{origen:[10,20],destino:[100,200],control:[[[11,20],[100,201]]],puntos:[[14,22]]}
};
const ayuda=[
 'Uso de /espacio · puntos de 1 a 64 dimensiones con coordenadas enteras.',
 '/espacio [3,-4,2] muestra los rasgos del vector.',
 '/espacio {"punto":[2,1],"eje":[1,1],"vecinos":[[1,1],[4,2]]} calcula la proyección y busca el punto más cercano.',
 'Para deducir y trasladar una transformación afín se necesitan al menos n + 1 entradas afínmente independientes en n dimensiones. La transferencia conserva la parte lineal y fija otra referencia.',
 '/espacio '+cadena(ejemplo),
 'Usa /espacio ejemplo para probarlo. Las fracciones se muestran sin redondear.'
].join('\n');
export function espacio40(q){
 if(typeof q!=='string'||!/^\s*\/espacio(?:\s|$)/i.test(q))return null;
 const argumento=q.trim().replace(/^\/espacio\s*/i,'');
 if(!argumento||/^ayuda$/i.test(argumento))return ayuda;
 try{
  exigir(argumento.length<=131072,'Reduce la entrada espacial.');
  const o=/^ejemplo$/i.test(argumento)?ejemplo:JSON.parse(argumento);
  if(Array.isArray(o)){
   const r=rasgosGeometricos40(o);
   exigir(r.every(Number.isSafeInteger)&&r[1]===o.reduce((a,v)=>a+v*v,0),'No se pudo confirmar el vector.');
   return r.map((v,i)=>nombresGeometricos40[i]+' = '+v).join(' · ')+'. Comprobé la norma cuadrada por producto escalar.'
  }
  opciones(o,['pares','ajuste','control','puntos','transferencia','punto','eje','vecinos']);
  return Object.hasOwn(o,'punto')?escena(o):transformar(o)
 }catch(e){return e instanceof SyntaxError?'Datos incompletos. Usa /espacio ayuda para ver el formato JSON.':e.message}
}
