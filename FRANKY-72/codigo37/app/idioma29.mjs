import {texto28,sentido28} from './selector28.mjs';
import {intencion27} from './selector27.mjs';
export function idioma29(q){
 return String(q).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¡!¿?«»"“”]/g,'').replace(/\s+/g,' ').replace(/^(?:(?:bro|oye|porfa|pz|pues|entonces|por favor|xd)[, ]+)+/,'').replace(/[.,; ]+$/,'').trim()
}
export function intencion29(m,q){
 const n=idioma29(q),r=intencion27(m,n);
 const top=r.puntos>=.22&&r.margen>=.12?r.clase:null;
 return {top,candidato:r.clase,margen:+r.margen.toFixed(4)}
}
export function sentido29(m,q){
 const r=sentido28(m,q);
 if(/\b(?:llamamos|llamo|denomino|denominamos|uso|usamos|utilizo|utilizamos|decimos)\b.*\b(?:palabra|termino|expresion|nombre|etiqueta|abreviatura)\b.*\b(?:para|como|a|por)\b/.test(texto28(q)))return {...r,origen:'definición por uso',top:'definicion'};
 return r
}
export const acciones29=['síntesis','memoria','consecuencias','causa','corrección','hipótesis','referencia','método','programa','medición','cálculo','ninguna'];
export function traducir29(q){
 const n=idioma29(q);
 if(!/^(?:please |can you |could you |now |and )*(?:write|build|create|make|generate|find|learn|test|run|use|apply|try|what|where|if|explain)\b/.test(n))return null;
 const forma=n.replace(/^(?:(?:please|can you|could you|now|and) )+/,'');
 if(/^(?:test|run|try) (?:it )?(?:with |on )?\[/.test(forma))return forma.replace(/^.*?\[/,'Prueba con [');
 if(/^(use|apply|run) [a-z][a-z0-9_-]* (?:on|to|with) \[/.test(forma))return forma.replace(/^(use|apply|run) /,'Usa ').replace(/ (on|to|with) /,' con ');
 if(/^(?:make|turn|convert) (?:that|it|this) (?:a |into a )?(?:python|javascript) (?:script|project)/.test(forma))return 'Conviértelo en un proyecto en '+(n.includes('javascript')?'JavaScript':'Python');
 const p=forma.match(/^(?:write|build|create|make|generate)(?: me)? (?:a |an )?(python|javascript|js) (?:function|script|program|project)(?: (?:named|called) ([a-z_]\w*))? (?:that |to |for )?(.+)$/);
 if(p){
  const partes=p[3].replace(/, (?:and )?/g,' and ').replace(/and then|followed by/g,'and').split(/ (?:and|then) /);let ops=[];
  const equivalencias=[
   [/^(?:keep|select|retain|preserve|filter for|extract)s? (?:just |only |the )*(even|odd|positive|negative)(?: numbers| values| integers| elements)?$/,k=>'conserve los '+({even:'pares',odd:'impares',positive:'positivos',negative:'negativos'})[k]],
   [/^(?:drop|discard|remove|exclude)s? (?:all |the )?(even|odd|positive|negative)(?: numbers| values| integers| elements)?$/,k=>'descarte los '+({even:'pares',odd:'impares',positive:'positivos',negative:'negativos'})[k]],
   [/^(?:(?:drop|remove|delete|discard)s? (?:all )?(?:duplicates|repeated values)|deduplicate\w*)(?: (?:preserving order|without sorting))?$/,()=>'elimine duplicados'],
   [/^(?:sum|add)s?(?: up)?(?: them| all| the result| the numbers| the remaining values| everything)?$/,()=>'sume'],
   [/^count\w*(?: them| the results?| the elements)?$/,()=>'cuente los elementos'],
   [/^(?:square|double|triple)s?(?: them| each| every value| each value| the results?)?$/,(_,t)=>t.startsWith('square')?'eleve al cuadrado':t.startsWith('double')?'duplique cada valor':'triplique cada valor'],
   [/^sorts?(?: them)?(?: in)? (ascending|descending)(?: order)?$/,k=>'ordene '+(k==='descending'?'de mayor a menor':'de menor a mayor')],
   [/^reverse\w*(?: them| the result| the order)?$/,()=>'invierta el orden']
  ];
  for(const t of partes){
   let pieza;for(const [re,g]of equivalencias){const z=t.match(re);if(z){pieza=g(z[1],t);break}}
   if(!pieza)throw Error('Me falta interpretar el paso «'+t+'». ¿Qué entrada y salida esperas ahí?');
   ops.push(pieza)
  }
  return 'Escribe en '+p[1]+' una función '+(p[2]||'resolver')+' que '+ops.join(' y ')
 }
 return null
}
