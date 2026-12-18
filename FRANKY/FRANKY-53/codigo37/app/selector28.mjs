import {entrenar27,intencion27} from './selector27.mjs';
export function texto28(s){
 return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(?:oye|bro|xd+|porfa|por favor|pz|pues)\b/g,' ').replace(/\b(?:q|k)\b/g,'que').replace(/[\s¿?¡!;:,.]+/g,' ').trim()
}
export function ajustar28(datos){
 // Datos por clase entrelazados con aumentos deterministas. El vocabulario se ajusta sólo a las lecciones.
 const entrada={};
 for(const [i,[k,frases]]of Object.entries(datos).entries()){
  const pref=i<11?['necesito que','código para','escribe una función que','programa algo que']:['explícame','quiero saber','ahora','por favor'];
  entrada[k]=frases.flatMap((t,j)=>[t,pref[j%pref.length]+' '+t])
 }
 return entrenar27(entrada)
}
export function seleccionar28(m,q){
 const r=intencion27(m,q);
 const top=r.margen>=.13&&r.puntos>.18?r.clase:null;
 return {top,clase:r.clase,margen:+r.margen.toFixed(4),puntos:+r.puntos.toFixed(4)}
}

// El modelo estadístico sirve de apoyo. Detectar el alcance de una exclusión
// o la relación entre dos extremos requiere respetar el orden de los argumentos.
export function sentido28(m,q){
 const n=texto28(q),r=seleccionar28(m,n);
 const quitar=/\b(?:descart\w*|suprim\w*|elimin\w*|quit\w*|omit\w*|exclu\w*|ignor\w*|rechaz\w*|salvo|excepto|sin|evit\w*|no (?:quiero|inclu\w*|conserv\w*|sean?))\b/;
 const eleccion=(top,origen)=>({...r,top,origen,modelo:r.top});
 if(/\b(?:resto|residuo|remanente)\b/.test(n)&&/\b(?:2|dos)\b/.test(n)){
  const m=n.match(/(?:resto|residuo|remanente) (?:de |es |sea |igual a )*(0|1|cero|uno)\b/);
  if(m)return eleccion((/1|uno/.test(m[1])!==quitar.test(n))?'impares':'pares','residuo')
 }
 const p=[...n.matchAll(/\b(im)?par(?:es)?\b/g)];
 if(p.length===1&&!/\b(?:de|pares de) (?:datos|muestras|pares|entradas|observaciones)\b/.test(n)&&!/\b(?:parametros|coordenadas|puntos|de entrada)\b/.test(n)){
  const hayNo=quitar.test(n.slice(0,p[0].index)),impar=!!p[0][1];return eleccion(impar!==hayNo?'impares':'pares','paridad')
 }
 if(/\b(?:duplicados?|duplicadas?|repetid[oa]s?|copias?|repeticiones)\b/.test(n)&&quitar.test(n)||/\b(?:deduplica\w*|unicos|unicas)\b/.test(n))return eleccion('unicos','repetición');
 if(/(?:super\w*|arriba de|encima de|mayores? (?:a|que)) (?:el )?(?:cero|0)\b/.test(n)&&!quitar.test(n))return eleccion('positivos','comparación');
 if(/(?:inferiores? a|debajo de|menores? (?:de|que)) (?:el )?(?:cero|0)\b/.test(n)&&!quitar.test(n))return eleccion('negativos','comparación');
 if(quitar.test(n)&&/(?:desde (?:el )?(?:0|cero)|de (?:0|cero) (?:para|hacia) arriba|no negativos|mayores o iguales a (?:0|cero))/.test(n))return eleccion('negativos','complemento');
 if(quitar.test(n)&&/(?:no positivos|menores o iguales a (?:0|cero)|de (?:0|cero) (?:para|hacia) abajo)/.test(n))return eleccion('positivos','complemento');
 const extremos=[...n.matchAll(/\b(menor\w*|mayor\w*|minim\w*|maxim\w*|mas (?:alto\w*|grande\w*|pequeno\w*|chico\w*|bajo\w*))\b/g)];
 if(extremos.length&&!/\d|\bcero\b/.test(n)){
  const pequeno=x=>/menor|minim|pequen|bajo|chico/.test(x[0]);
  const ultimo=/\b(?:al final|ultimo\w*|atras|termina\w*|finaliza\w*)\b/.test(n);
  if(extremos.length>1&&pequeno(extremos[0])!==pequeno(extremos[1]))return eleccion(pequeno(extremos[0])?'asc':'desc','dirección');
  if(ultimo||/\b(?:primero\w*|al (?:principio|inicio)|empieza|comienza)\b/.test(n))return eleccion(pequeno(extremos[0])!==ultimo?'asc':'desc','posición')
 }
 if(/(?:ultimo\w*.*(?:principio|primero|inicio)|(?:atras|derecha).*(?:adelante|izquierda))/.test(n))return eleccion('invertir','posición');
 return eleccion(r.top,'clasificador')
}
