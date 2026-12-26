import {programables,buscarPrograma,meta} from './traductor15.mjs';
import {readFileSync} from 'node:fs';
import {validar,operaciones,aprenderPrograma,comprobar,evaluar,descripcion,finales} from './motor15.mjs';
import {normal15,predecirOp} from './lexico15.mjs';
import {exigir} from './deduccion14.mjs';
import {emitir,ejemplos,extensiones,conPruebas} from './emitir15.mjs';
const banco15=JSON.parse(readFileSync(new URL('datos/coding15.json',import.meta.url),'utf8'));
export const ejemplo15={ajuste:[[[4,1,-2],20],[[1,3],0],[[-4,6,5],52],[[0,0,8,8],128]],prueba:[[[],0],[[2,2,-5],8],[[5,4,2],20]]};
export const opciones15=[
 'suma los cuadrados de los pares','quita ceros, elimina duplicados, ordena de mayor a menor y toma los primeros 3',
 'calcula las diferencias consecutivas, conserva los positivos y suma',
 'múltiplos de 3, valor absoluto, suma acumulada','racha más larga','máximo común divisor',
 'ordena, elimina los repetidos y calcula el rango','invierte la lista, dobla cada número y cuenta los negativos'
];
function pedir(t){
 let s=t.replace(/^(?:que |me |nos |y |luego |despues |finalmente |entonces )+/,'').replace(/^(?:los|las|el|la) /,'');
 s=s.replace(/ (?:de|en) (?:una |la |mi )?(?:lista|vector|arreglo)(?: de (?:enteros|numeros|datos))?$/,'').replace(/ (?:de )?(?:una |la |mi )?(?:lista|vector|arreglo) de (?:enteros|numeros|datos)$/,'').replace(/^(suma|cuenta) (?:todos )?(?:los )?enteros /,'$1 ');
 const remove=s.match(/^(?:quita|elimina|eliminar|descarta|retira|borra) (?:los )?(?:numeros )?(pares|impares|negativos|positivos)$/);
 if(remove)return [({pares:{op:'impares'},impares:{op:'pares'},negativos:{op:'desde',k:0},positivos:{op:'hasta',k:0}})[remove[1]]];
 s=s.replace(/\b(sume|sumar|sumalos|sumalas|sumale)\b/g,'suma').replace(/\b(cuente|contar|cuentalos|cuentalas)\b/g,'cuenta').replace(/\b(elimine|eliminar)\b/g,'elimina').replace(/\b(filtre|filtrar)\b/g,'filtra').replace(/\b(ordene|ordenar)\b/g,'ordena').replace(/\b(invierta|invertir)\b/g,'invierte').replace(/\b(quite|quitar)\b/g,'quita').replace(/\b(positivas|negativas)\b/g,v=>v.replace('as','os')).replace(/\b(duplicalos|duplicalas)\b/g,'duplica').replace(/\b(ordenalos|ordenalas)\b/g,'ordena').replace(/\b(ponlos|ponlas)\b/g,'ordena').replace(/\bsaltate\b/g,'salta').replace(/\bacumulativ[oa]s?\b/g,v=>v.replace('tiv','d')).replace(/\b(mayor|menor) o igual a\b/g,(_,v)=>v+'es o iguales a');
 exigir(s&&!/\b(?:no|nunca|excepto|pero|ni|sin contar|en vez|salvo)\b/.test(s),'Reformula la regla en pasos afirmativos.');
 exigir(!/\b(?:borra|elimina|quita|descarta|retira|excluye|sin)\b.*\b(?:pares|impares|positivos|negativos|mayores|menores)\b/.test(s),'Indica qué valores se conservan. Por ejemplo, «conserva los impares».');
 if(/^(?:suma|cuenta)(?: solo)? (?:los |las |el |la )?(?:cuadrados?|dobles?|triples?|valores absolutos)(?: de .+)?$/.test(s)){
    const a=s.match(/^(suma|cuenta)(?: solo)? (?:los |las |el |la )?(.+?)(?: de (.+))?$/);
    return [...(a[3]?pedir(a[3]):[]),...pedir(a[2]),...pedir(a[1])]
 }
 const combine=s.match(/^(suma|cuenta|ordena|duplica|triplica)(?: solo)? (?:los |las )?((?:numeros |valores |elementos )?(?:pares|impares|positivos|negativos|ceros|unicos|mayores (?:a|que) -?\d+|menores (?:a|que) -?\d+|multiplos de \d+))$/);
 if(combine)return [...pedir(combine[2]),...pedir(combine[1])];
 const flip=s.match(/^(?:calcula |devuelve |dame |obten )?(?:el |la |los |las )?(suma|maximo|minimo|cuadrado|cuadrados|doble|triple|valor absoluto|valores absolutos|cantidad|rango) de (.+)$/);
 if(flip&&!/^(?:los |las )?(?:valores|datos|numeros|elementos|lista)$/.test(flip[2]))return [...pedir(flip[2]),...pedir(flip[1])];
 exigir(!/^(?:suma|cuenta) .*(?:pares|impares|positivos|negativos|cuadrados|triples|dobles)\b/.test(s),'Separa la selección y el cálculo con una coma.');
 const one=predecirOp(banco15,s);
 exigir(one,'No identifiqué «'+s.slice(0,120)+'». Prueba /operaciones o separa los pasos con comas.');
 if(/\b(consecutivos|seguidos|consecutivas|seguidas)\b/.test(s)&&one.op==='unicos')return [{op:'comprimir'}];
 return [one]
}
export function interpretar(text,profile={}){
 exigir(typeof text==='string'&&text.trim().length>0&&text.length<=600,'Describe el cálculo en una línea de hasta 600 caracteres.');
 const literal=text.trim(),old=literal.match(/^ley\s+([a-zA-Z][a-zA-Z0-9_-]{0,30})$/i);
 const base=literal.match(/^genesis\s+(\S+)$/i);if(base)return validar({genesis:buscarPrograma(base[1])});
 if(old){
   const registro=profile.leyes14?.['ley_'+old[1]];
   exigir(registro?.modelo,'Esa ley no está guardada. Usa /leyes o /entrena.');
   return validar({ley:registro.modelo})
 }
 let s=normal15(literal).replace(/^(?:(?:hazme|crea|escribe|genera|programa|dame|quiero|necesito|implementa) )?(?:un |una )?(?:funcion|codigo|programa|algoritmo) (?:que |para )?/,'').replace(/^que /,'');
 if(s.startsWith('@')){
   const item=profile.codigo15?.['fn_'+literal.slice(1)];
   exigir(item?.programa,'Código personal desconocido. Usa /mis-programas.');return validar(item.programa)
 }
 s=s.replace(/diferencia entre (?:el )?maximo y (?:el )?minimo/g,'rango').replace(/\b(?:y luego|y despues|a continuacion|a continuacion de eso|despues de eso)\b/g,',');
 const blocks=s.split(/\s*(?:[,;|→]|\by\b|\bluego\b|\bdespues\b)\s*/).filter(Boolean);
 exigir(blocks.length<=12,'Usa hasta doce pasos.');
 return validar({ops:blocks.flatMap(pedir)})
}
export function idioma(t){
 const a=normal15(t);return ({python:'python',py:'python',javascript:'js',js:'js',c:'c'})[a]||null
}
export function encargo(text,profile={},defaultLang='python'){
 let lang=defaultLang,clean=text.trim();
 const language=clean.match(/^(python|py|javascript|js|c)\b\s*|(?:^|\s)en\s+(python|py|javascript|js|c)\b/i);
 if(language){lang=idioma(language[1]||language[2]);clean=clean.replace(language[0],' ').replace(/\s+/g,' ').trim()}
 const p=interpretar(clean,profile);
 return {programa:p,lenguaje:lang,descripcion:descripcion(p),codigo:emitir(p,lang),pruebas:ejemplos(p)}
}
export function leerPython(text){
 exigir(typeof text==='string'&&text.length<=300,'Admito una función Python breve.');
 const prefix=text.trim().match(/^def\s+resolver\(datos\)\s*:\s*return\s+(.+)$/);
 exigir(prefix,'Usa def resolver(datos) seguido de return y una expresión de lista.');
 const simple=prefix[1].match(/^(sum|len)\(datos\)$/);
 if(simple)return {ops:[{op:({sum:'suma',len:'cuenta',min:'min',max:'max'})[simple[1]]}]};
 const exp=prefix[1].match(/^sum\(\s*(x|x\s*\*\s*x|x\s*\*\*\s*2|abs\(x\)|2\s*\*\s*x)\s+for x in datos(?: if (x\s*%\s*2\s*==\s*[01]|x\s*[<>]\s*0))?\s*\)$/);
 exigir(exp,'Leo sum(datos), len(datos) o sum con generador de x, x*x, 2*x o abs(x) y filtros sencillos.');
 const op=({'x%2==0':'pares','x%2==1':'impares','x>0':'positivos','x<0':'negativos'})[exp[2]?.replace(/\s/g,'')];
 const trans=({'x*x':'cuadrado','x**2':'cuadrado','2*x':'doble','abs(x)':'absoluto'})[exp[1].replace(/\s/g,'')];
 return validar({ops:[op,trans,'suma'].filter(Boolean).map(op=>({op}))})
}
export const ayuda15=['Programación local · Python, JavaScript y C','/coding · resolver y reparar un ejemplo','/codigo c genesis VI-08 · /programables páginas','/codigo python suma los cuadrados de los pares','/codigo js elimina duplicados, ordena y toma los primeros 3','/codigo c ley escala · convierte una ley de la 14','/operaciones · /ver-codigo · /traducir js · /evaluar [4,1,-2]','/probar · /exportar nombre · /guardar-programa nombre · /mis-programas','/aprende-codigo nombre '+JSON.stringify(ejemplo15),'/reparar '+JSON.stringify({...ejemplo15,fuente:'def resolver(datos): return sum(x for x in datos if x % 2 == 0)'})].join('\n');
function memoria(profile,name,value,save){
 exigir(!profile.topics?.paused,'Aprendizaje en pausa. Usa /reanuda.');
 exigir(/^[A-Za-z][A-Za-z0-9_-]{0,30}$/.test(name),'Usa un nombre breve que empiece por una letra.');
 const b=profile.codigo15??={},k='fn_'+name;exigir(!Object.hasOwn(b,k),'Elige otro nombre para conservar la versión anterior.');exigir(Object.keys(b).length<64,'El perfil admite 64 programas.');
 b[k]={programa:validar(value.programa),tests:value.pruebas.length};
 try{save()}catch(e){delete b[k];throw e}
 return 'Guardé '+name+'. Puedes pedir /codigo js @'+name
}
export function estudio15(){
 let last=null,pending=null;
 const show=()=>last.descripcion+'\n\n'+last.codigo+'\nCasos preparados · '+last.pruebas.length+' · /probar · /exportar nombre';
 function ready(){exigir(last,'Pide una función con /codigo o escribe /coding para probar un ejemplo.');return last}
 function repair(d,prev,lang){
   const r=aprenderPrograma(d,prev);
   pending=null;
   if(r.estado!=='validada')return {r,text:r.motivo+(r.consulta?' Prueba con '+JSON.stringify(r.consulta)+'.':'')+(r.primerFallo?' '+JSON.stringify(r.primerFallo):'')};
   last={programa:r.programa,lenguaje:lang,descripcion:r.explicacion,codigo:emitir(r.programa,lang),pruebas:[...d.ajuste,...d.prueba]};
   const f=r.anterior?.primerFallo;
   return {r,text:(f?'Fallo anterior · '+JSON.stringify(f.entrada)+' daba '+JSON.stringify(f.obtenido)+' y debía dar '+JSON.stringify(f.esperado)+'.\n':'')+'Busqué '+r.explorados+' opciones. La solución pasó '+r.ajuste+' ejemplos de ajuste y '+r.prueba.aciertos+' pruebas separadas en el intérprete.\n'+show()}
 }
 function chat(q,profile,save,ops={}){
   function aprender(name,d){
     const v=repair(d,null,'python');
     if(v.r.estado==='ambigua'&&d.ajuste.length<20){
       pending={name,d,x:v.r.consulta};
       return v.text+' Indica la salida con /aporta seguido de un entero o una lista JSON.'
     }
     return v.text+(v.r.estado==='validada'?'\n'+memoria(profile,name,last,save):'')
   }
   if(q==='/ayuda-codigo'||q==='/codigo'||q==='/código')return ayuda15;
   if(/^\/programables(?: |$)/.test(q)){
      const term=normal15(q.slice(13)),rows=programables.map(meta).filter(m=>normal15([m.key,m.nombre,...m.campos].join(' ')).includes(term));
      return rows.length+' coincidencias de '+programables.length+'. Usa /codigo python genesis VI-08 o busca /programables y un tema.\n'+rows.slice(0,20).map(m=>m.key+' · '+m.nombre+' · '+m.campos.join(', ')).join('\n')
   }
   if(q==='/operaciones')return Object.values(operaciones).join(' · ')+'\nSustituye # por un entero.';
   if(q==='/mis-programas')return Object.entries(profile.codigo15||{}).map(([k,v])=>'@'+k.slice(3)+' · '+descripcion(v.programa)).join('\n')||'Aún no guardaste funciones.';
   if(q==='/coding'||q==='/codigo demo'){
     const d=ejemplo15,x=repair(d,{ops:[{op:'suma'}]},'js');
     return x.text+(ops.test&&x.r.estado==='validada'?'\n'+ops.test(last):'')
   }
   if(q==='/ver-codigo'){ready();return show()}
   if(q==='/probar')return ops.test?ops.test(ready()):'Comprobación en el intérprete local · '+JSON.stringify(comprobar(ready().programa,last.pruebas));
   if(q.startsWith('/exportar '))return ops.export?ops.export(ready(),q.slice(10).trim()):'Usa la descarga en Programar.';
   if(q.startsWith('/guardar-programa '))return memoria(profile,q.slice(18).trim(),ready(),save);
   if(q.startsWith('/evaluar ')){ready();return 'Resultado · '+JSON.stringify(evaluar(last.programa,JSON.parse(q.slice(9))))}
   if(q.startsWith('/traducir ')){
     ready();const lang=idioma(q.slice(10));exigir(lang&&Object.hasOwn(extensiones,lang),'Elige python, js o c.');
     last={...last,lenguaje:lang,codigo:emitir(last.programa,lang)};return show()
   }
   const train=q.match(/^\/aprende-codigo\s+(\S+)\s+(.+)$/);
   if(train){
     exigir(!profile.topics?.paused,'Aprendizaje en pausa. Usa /reanuda.');
     last=null;return aprender(train[1],JSON.parse(train[2]))
   }
   if(q.startsWith('/aporta ')){
     exigir(pending,'No tengo ninguna pregunta de programación pendiente.');
     exigir(!profile.topics?.paused,'Aprendizaje en pausa. Usa /reanuda.');
     const {name,d,x}=pending;
     return aprender(name,{...d,ajuste:[...d.ajuste,[x,JSON.parse(q.slice(8))]]})
   }
   if(q.startsWith('/reparar ')){
      pending=null;
      const d=JSON.parse(q.slice(9));const prev=d.fuente!=null?leerPython(d.fuente):ready().programa;
      exigir(prev.ops,'Para revisar leyes usa /inferir.');
      return repair(d,prev,d.fuente!=null?'python':last.lenguaje).text
   }
   const cmd=q.match(/^\/(?:c[oó]digo|programa|coding)\s+(.+)$/i);
   if(cmd||/^(?:(?:hazme|crea|escribe|genera|programa|dame|quiero|necesito|implementa)\s+)(?:(?:una|un)\s+)?(?:funci[oó]n|c[oó]digo|programa|algoritmo)\s+/i.test(q)){
     pending=null;last=null;last=encargo(cmd?cmd[1]:q,profile);return show()
   }
   if(q==='/nuevo'){last=null;pending=null}
   return null
 }
 return {chat,actual:()=>last}
}
