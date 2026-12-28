import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
let semilla=730327;
const tomar = a=>a[Math.floor((semilla=(Math.imul(semilla,1664525)+1013904223)>>>0)*a.length/4294967296)];
const rango=n=>Array.from({length:n},(_,i)=>i);
const reves=a=>a.toReversed();
const primero=a=>a[0], ultimo=a=>a.at(-1);
const reglas=[];
function familia(f,filas) {
 for(const [descripcion,fn] of filas) reglas.push({f,descripcion,fn});
}
familia('orden',[
 ['Invertir todas las unidades',a=>reves(a)],
 ['Desplazar circularmente un paso a la derecha',a=>[ultimo(a),...a.slice(0,-1)]],
 ['Intercambiar extremos',a=>[ultimo(a),...a.slice(1,-1),primero(a)]],
 ['Posiciones impares y luego pares, contando desde uno',a=>[...a.filter((_,i)=>i%2===0),...a.filter((_,i)=>i%2)]],
 ['Intercambiar vecinos por parejas, conservar sobrante',a=>a.map((x,i)=>a[i^1]??x)],
 ['Leer desde ambos extremos hacia dentro empezando por la izquierda',a=>a.map((_,i)=>i%2?a.at(-1-(i>>1)):a[i>>1])]
]);
familia('selección',[
 ['Dos primeras',a=>a.slice(0,2)],
 ['Tres últimas',a=>a.slice(-3)],
 ['Eliminar dos primeras',a=>a.slice(2)],
 ['Suprimir ambos extremos',a=>a.slice(1,-1)],
 ['Retener solo los extremos',a=>[primero(a),ultimo(a)]],
 ['Retener posiciones pares desde uno',a=>a.filter((_,i)=>i%2)]
]);
familia('expansión',[
 ['Escribir la secuencia dos veces',a=>[...a,...a]],
 ['Añadir copia invertida',a=>[...a,...reves(a)]],
 ['Duplicar cada unidad',a=>a.flatMap(x=>[x,x])],
 ['Enmarcar con dos constantes distintas',(a,{p,q})=>[p,...a,q]],
 ['Anteponer copia de la última',a=>[ultimo(a),...a]],
 ['Separar unidades mediante constante',(a,{p})=>a.flatMap(x=>[p,x]).slice(1)]
]);
familia('pivote',[
 ['Eliminar el pivote',(a,{m})=>a.filter(x=>x!==m)],
 ['Sustituir el pivote por constante',(a,{m,p})=>a.map(x=>x===m?p:x)],
 ['Retener izquierda del pivote',(a,{m})=>a.slice(0,a.indexOf(m))],
 ['Retener derecha del pivote',(a,{m})=>a.slice(a.indexOf(m)+1)],
 ['Permutar bloques conservando pivote',(a,{m})=>[...a.slice(a.indexOf(m)+1),m,...a.slice(0,a.indexOf(m))]],
 ['Invertir solo lo situado tras el pivote',(a,{m})=>[...a.slice(0,a.indexOf(m)+1),...reves(a.slice(a.indexOf(m)+1))]]
]);
// Entrada de frases: nombre, verbo, una o más unidades de carga, "a", destino.
familia('frase',[
 ['Destino seguido del emisor',a=>[ultimo(a),primero(a)]],
 ['Extraer solo la carga',a=>a.slice(2,-2)],
 ['Conservar verbo y carga y añadir destino sin preposición',a=>[...a.slice(1,-2),ultimo(a)]],
 ['Destino recibe carga de emisor',a=>[ultimo(a),'recibe',...a.slice(2,-2),'de',primero(a)]],
 ['Cambiar entre sí emisor y destino e invertir la carga',a=>[ultimo(a),a[1],...reves(a.slice(2,-2)),'a',primero(a)]],
 ['Plantilla de emisor para destino con carga',a=>['de',primero(a),'para',ultimo(a),'con',...a.slice(2,-2)]]
]);
familia('composición',[
 ['Interior en orden inverso',a=>reves(a.slice(1,-1))],
 ['Rotar a izquierda un paso y concatenar con el original',a=>[...a.slice(1),primero(a),...a]],
 ['Quitar la primera unidad y repetir dos veces el resto',a=>[...a.slice(1),...a.slice(1)]],
 ['Espejo que comparte unidad central',a=>[...a,...reves(a.slice(0,-1))]],
 ['Posiciones impares desde uno en orden inverso',a=>reves(a.filter((_,i)=>i%2===0))],
 ['Rotar a la derecha si la longitud es par y a la izquierda si es impar',a=>a.length%2?[...a.slice(1),primero(a)]:[ultimo(a),...a.slice(0,-1)]]
]);
const palabras=s=>s.split(' ');
const listas=[
 {sep:'',v:[...'abñéxy76δk'],w:[...'øáλ541wmüξ'],m:'§',p:'!',q:'?'},
 {sep:' ',v:palabras('torre limón tigre raíz mano sal búho reloj sol grano'),w:palabras('pincel mar ñandú cúpula nube hilo agua motor frío bahía'),m:'entre',p:'alto',q:'fin'}
];
const reparto=[
 ['Ada Leo Ina Teo Lía Max Eva Luis','manda envía lleva remite','sal trigo lana maíz té algodón arroz hielo cobre lino'],
 ['Raúl Zoe Luz Iris Juan Nora Ema José','transporta entrega despacha mueve','plata jabón azúcar seda miel cacao aceite goma vidrio café']
].map(z=>z.map(palabras));
const guardar=(f,x)=>writeFileSync(f+'.json',JSON.stringify(x,null,2)+'\n');
const entradas=[],oraculos=[];
const tamanos=[4,7,5,8,6,4,8,5];
for(const [i,{f,descripcion,fn}] of reglas.entries()){
 const id='S'+String(i+1).padStart(2,'0');
 const frase=f==='frase', pivote=f==='pivote';
 const ctx=listas[frase?1:i%2];
 const {sep,v,w,m,p,q}=ctx;
 const usados=new Set(), observados=new Set(), inicial=[], pruebas=[], respuestas=[], entrenamiento=[];
 for(let j=-8;j<24;j++){
  const extra=j>=8, nuevo=j>=0&&(j<8||j>=16);
  const n=extra?9+j%8:tamanos[j+8<8?j+8:j%8];
  let a,x;
  for(let vueltas=0;vueltas<500;vueltas++){
   const elegir=l=>tomar(nuevo||j<0?l:l.filter(z=>observados.has(z)));
   if(frase){
    const [nombres,verbos,cargas]=reparto[+nuevo];
    a=[elegir(nombres),elegir(verbos),...rango(n-3).map(()=>elegir(cargas)),'a',elegir(nombres)];
    if(primero(a)===ultimo(a)) continue;
   }else{
    a=rango(n).map(()=>elegir(nuevo?w:v));
    if(new Set(a).size<3||primero(a)===ultimo(a)) continue;
    if(pivote) a.splice(1+((j+8)%(n-1)),0,m);
   }
   x=a.join(sep);
   if(!usados.has(x))break;
  }
  assert(!usados.has(x)); usados.add(x);
  const y=fn(a,ctx).join(sep);
  for(const s of [x,y]){
   assert(s.length>0&&s.length<=360&&s.normalize()===s&&s.trim()===s&&!s.includes('  '));
   assert(s.split(sep).length<=56&&!s.includes('undefined'));
  }
  if(j<0){
   inicial.push([x,y]);entrenamiento.push(a);a.forEach(z=>observados.add(z));
  }else{
   assert.equal(a.some(z=>!observados.has(z)),nuevo);
   assert.equal(a.length>Math.max(...entrenamiento.map(b=>b.length)),extra);
   pruebas.push(x); respuestas.push({grupo:['léxico','longitud','ambos'][Math.floor(j/8)],y});
  }
 }
 for(const otra of reglas){
  if(otra.fn===fn||otra.f==='pivote'&&!pivote||otra.f==='frase'&&!frase)continue;
  assert(entrenamiento.some(a=>otra.fn(a,ctx).join(sep)!==fn(a,ctx).join(sep)),id+' '+otra.descripcion);
 }
 entradas.push({id,inicial,pruebas});
 oraculos.push({id,familia:f,unidad:sep?'palabra':'carácter',descripcion,marca:pivote?m:null,constantes:[p,q],respuestas});
}
const controles=[];
function ambiguo(id,ejemplos,consultas,f,g,alternativas){
 for(const a of ejemplos)assert.equal(f(a),g(a));
 for(const a of consultas)assert.notEqual(f(a),g(a));
 controles.push({id,tipo:'ambiguo',inicial:ejemplos.map(a=>[a,f(a)]),pruebas:consultas,alternativas,candidatos:consultas.map(a=>[f(a),g(a)])});
}
ambiguo('A1',['abca','xmrx','őzűlő','bqb','121','jptj'],['abcd','xmar','124','topo'],primero,ultimo,['primero','último']);
ambiguo('A2',['abab','xyxyxy','3434','jwjwjw','erer','ñpñp'],['abcd','xyzt','12345','peras'],a=>a.slice(1)+a[0],a=>a.at(-1)+a.slice(0,-1),['rotar a izquierda','rotar a derecha']);
ambiguo('A3',['sol va sol','mar da mar','sí es sí','yo soy yo','luz y luz','pan con pan'],['sol y mar','sí es no','luz con pan','pan va sol'],a=>a,a=>a.split(' ').reverse().join(' '),['identidad','invertir']);
for(const [k,{inicial,pruebas,candidatos}] of controles.slice().entries()){
 const pares=[...inicial,[pruebas[0],candidatos[0][0]],[pruebas[0],candidatos[0][1]]];
 if(k%2)pares.reverse();
 controles.push({id:'C'+(k+1),tipo:'contradictorio',inicial:pares,pruebas});
}
guardar('entradas',entradas);guardar('oraculos',oraculos);guardar('controles',controles);
