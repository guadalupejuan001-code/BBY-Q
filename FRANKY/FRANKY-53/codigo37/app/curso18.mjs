import {generarPruebas18,notaPruebas18} from './pruebas18.mjs';
import {encargo18,programa18} from './emitir18.mjs';
import {resolverDatos18} from './registros18.mjs';
import {win16} from './windows16.mjs';
export const ayuda18=[
 'FRANKY · Módulo 23 · Programación y depuración',
 '/datos python suma [importe] por [tienda] donde [estado] = "pagado"',
 '/datos js avance de [steps] por [stage] en orden de [ms]',
 '/probar-datos ventas · /probar-datos 129 · /probar-datos JSON',
 '/pruebas-datos · /caso-datos [entrada,resultado] · /traducir-datos js · /guardar-datos nombre',
 '/sintetizar-py · /sintetizar-py JSON · formas entero, lista y suma',
 '/reparar-py · /reparar-py ambiguo · /reparar-py JSON · /responder-py JSON',
 '/parche-py · /guardar-parche nombre · /lecciones-coding',
 'También puedes pedir /codigo python o /codigo js con esos campos entre corchetes. Para listas sigue disponible /coding.'
].join('\n');
export const demoVentas18=[
 {tienda:'Norte',importe:80,estado:'pagado'},{tienda:'Sur',importe:40,estado:'pagado'},
 {tienda:'Norte',importe:70,estado:'pendiente'},{tienda:'Norte',importe:15,estado:'pagado'}];
export function sintesis18(d){
 if(!d)return {forma:'entero',ajuste:[[[0],0],[[1],1],[[7],1],[[8],1],[[9],2],[[16],2],[[17],3],[[41],6]],prueba:[[[15],2],[[34],5],[[64],8],[[101],13]]};
 if(!['entero','lista','suma'].includes(d.forma))throw Error('Indica una forma válida. Usa entero, lista o suma.');
 return {forma:d.forma,ajuste:d.ajuste,prueba:d.prueba};
}
export function demoPy18(modo=''){
 if(modo==='ambiguo')return {
  fuente:'def resolver(datos):\n    if not datos:\n        return False\n    return datos[0] != datos[-1]\n',
  ajuste:[[[[]],false],[[[2]],true],[[[1,2]],false],[[[1,2,1]],true],[[[-1,3,0]],false]],
  prueba:[[[[5,0,1]],false],[[[8,0,8]],true],[[[1,1]],true]]};
 return {
  fuente:'def resolver(ventas):\n    total = 0\n    for fila in ventas:\n        if fila.get("pagado", False):\n            total -= fila.get("importe", 0)\n    return total\n',
  ajuste:[[[[]],0],[[[{importe:5,pagado:true}]],5],[[[{importe:7,pagado:false}]],0],[[[{importe:4,pagado:true},{importe:3,pagado:true}]],7]],
  prueba:[[[[{importe:-1,pagado:true}]],-1],[[[{importe:80,pagado:true},{importe:12,pagado:false},{importe:15,pagado:true}]],95],[[[{}]],0]]};
}
export const clases18=[
 '1 · Comparar condiciones y localizar el primer fallo de una función.',
 '2 · Distinguir constantes, límites, textos y valores vacíos.',
 '3 · Seguir el estado de un bucle y buscar dos cambios compatibles.',
 '4 · Preguntar cuando dos soluciones producen respuestas distintas.',
 '5 · Aplicar una corrección aprendida a código con otros nombres y constantes.',
 '6 · Leer encargos con campos, generar Python o JavaScript y comprobar datos reales.',
 '7 · Editar una expresión dentro de una línea y deducir qué caracteres se deben quitar de los extremos.',
 '8 · Escribir pruebas, comprobar el resultado en otro lenguaje y contrastarlo con un ejemplo independiente.',
 '9 · Construir una función de enteros, una transformación de lista o una suma a partir de ejemplos.',
 'Los archivos recibidos se revisan en el intérprete restringido de Python. El HTML solo ofrece la práctica de datos. La memoria de la edición anterior se conserva en Termux.'
].join('\n');
const json=s=>{try{return JSON.parse(s)}catch{throw Error('Revisa la sintaxis del JSON. Los textos llevan comillas dobles.')}};
export function material18(input){
 if(input==='ventas')return demoVentas18;
 if(['128','129'].includes(input))return win16.recorridos[input].frames;
 return json(input);
}
export function igual18(a,b){
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const ks=Object.keys(a);return ks.length===Object.keys(b).length&&ks.every(k=>Object.hasOwn(b,k)&&igual18(a[k],b[k]));
}
export function mostrarPy18(r){
 const s=['Revisión de Python · '+r.estado];
 if(r.forma){
   s.push('Síntesis · '+r.forma+' · '+(r.expresionesProbadas||0)+' expresiones exploradas.');
   if(r.codigo)s.push(r.codigo.trimEnd());
 }
 if(!r.forma&&r.primerFallo){
   const f=r.primerFallo;s.push('Primer fallo · '+JSON.stringify(f.argumentos)+' dio '+JSON.stringify(f.obtenido)+'. Se esperaba '+JSON.stringify(f.esperado)+'.');
   s.push('Líneas recorridas · '+f.lineas.join(', '));
 }
 if(r.intentos!=null)s.push(r.intentos+' intentos · '+r.compatibles+' propuestas compatibles con los ejemplos.');
 if(r.motivo)s.push(r.motivo);
 if(r.estado==='ambiguo')s.push('Argumentos · '+JSON.stringify(r.pregunta)+'\nRespuestas candidatas · '+JSON.stringify(r.alternativas)+'\nIndica la salida con /responder-py seguido de un valor JSON.');
 if(r.reserva)s.push('Casos de reserva · '+(r.reserva.total-r.reserva.fallos)+' de '+r.reserva.total+' superados.'+(r.reserva.ejemplo?'\n'+JSON.stringify(r.reserva.ejemplo):''));
 if(!r.forma&&r.cambios&&r.parche)s.push(r.cambios.map(x=>'Línea '+x.linea+' · '+x.familia).join('\n'),r.parche);
 if(r.estado==='propuesta')s.push('Sin pruebas de reserva. No marco la corrección como verificada.');
 if(r.estado==='verificada')s.push('Comprobado en el intérprete de este curso. /guardar-parche nombre guarda una propuesta separada.');
 if(r.estado==='sin_cambio')s.push('Los ejemplos no piden cambiar la función.');
 return s.join('\n');
}
export function curso18(local={}){
 let ultimo=null,trabajo=null,revision=null,casos=[];
 const ready=()=>{if(!ultimo)throw Error('Crea primero una función con /datos.');return ultimo};
 const ficha=()=>ultimo.descripcion+'\n'+ultimo.codigo+'\nUsa /probar-datos con tu lista JSON o /caso-datos [entrada,resultado].';
 function revisar(d){
  if(!local.reparar)return 'La reparación de módulos Python se realiza en la versión de Termux. Prueba /datos en este laboratorio.';
  revision=null;trabajo=null;
  const r=local.reparar(d);trabajo=d;revision=r;return mostrarPy18(r);
 }
 function chat(q){
  const [cmd]=q.split(/\s+/),arg=q.slice(cmd.length).trim();
  if(cmd==='/nuevo'){ultimo=null;revision=null;trabajo=null;casos=[];return null}
  if(cmd==='/curso'||cmd==='/curso-coding')return ayuda18;
  if(cmd==='/lecciones-coding')return clases18;
  if(cmd==='/datos'&&!arg)return ayuda18;
  if(cmd==='/datos'||['/codigo','/código','/programa','/coding'].includes(cmd)&&/\[[a-z_]/i.test(arg)){
   ultimo=null;casos=[];ultimo=encargo18(arg);return ficha();
  }
  if(cmd==='/traducir-datos'){
    const lang=({py:'python',python:'python',js:'js',javascript:'js'})[arg];ultimo=programa18(ready().plan,lang);return ficha();
  }
  if(cmd==='/probar-datos'||cmd==='/caso-datos'){
    const item=ready(),contrato=cmd==='/caso-datos';
    const row=contrato?json(arg):[material18(arg)];
    if(!Array.isArray(row)||row.length!==(contrato?2:1))throw Error('Usa /caso-datos [entrada,resultado].');
    const x=row[0],y=resolverDatos18(item.plan,x);
    if(contrato&&!igual18(y,row[1]))return 'Prueba fallida. Obtuve '+JSON.stringify(y)+' y se esperaba '+JSON.stringify(row[1])+'. No guardé el caso.';
    const resultado=local.ejecutar?local.ejecutar(item,x):y;
    if(!igual18(resultado,y))throw Error('El programa generado difiere del intérprete.');
    if(contrato&&casos.length<16&&!casos.some(([a])=>igual18(a,x)))casos.push(row);
    return (local.ejecutar?'Ejecución real · '+item.lang+' e intérprete coinciden.':'Intérprete del navegador.')+'\nResultado · '+JSON.stringify(y)+(contrato?'\nCasos de aceptación de esta sesión · '+casos.length:'');
  }
  if(cmd==='/pruebas-datos'){
   const suite=generarPruebas18(ready().plan);
   return notaPruebas18(suite)+'\n'+JSON.stringify(suite,null,2);
  }
  if(cmd==='/guardar-datos')return local.exportar?local.exportar(ready(),arg,casos):'En la pestaña Programar puedes descargar el código generado.';
  if(cmd==='/sintetizar-py'){
   revision=null;trabajo=null;return revisar(sintesis18(arg?json(arg):undefined))
  }
  if(cmd==='/reparar-py'){
   revision=null;trabajo=null;return revisar(!arg||arg==='ambiguo'?demoPy18(arg):json(arg))
  }
  if(cmd==='/responder-py'){
   if(revision?.estado!=='ambiguo')throw Error('No hay una revisión pendiente de aclaración.');
   const d={...trabajo,ajuste:[...trabajo.ajuste,[revision.pregunta,json(arg)]]};return revisar(d)
  }
  if(cmd==='/parche-py')return revision?.parche||'No hay un parche disponible.';
  if(cmd==='/guardar-parche'){
   if(revision?.estado!=='verificada'||!local.guardarParche)throw Error('Necesito una propuesta que supere pruebas de reserva.');
   return local.guardarParche(revision,arg)
  }
  return null;
 }
 return {chat};
}
