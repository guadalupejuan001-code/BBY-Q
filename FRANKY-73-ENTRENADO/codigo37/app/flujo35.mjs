import {foco35,ritmo37,ventana42} from './ritmo40.mjs';
export {foco35,ritmo37,ventana42};
// Solo se invoca desde validadores locales. No hay una orden de chat para sumar puntos.
import {huella,entrada37,deFila37} from './registro37.mjs';
export {huella};
import {comprobar,evaluar} from './motor15.mjs';
import {computar29,datos29,arbol29} from './formula29.mjs';
import {azar30} from './ejercicios30.mjs';


const id=/^[0-9a-f]{32}$/;
const tareaOk=t=>typeof t==='string'&&/^(?:codigo\/[0-9a-f]{32}|pares\/[a-z][a-z0-9_-]{0,18}|lote\/[a-z][a-z0-9_-]{1,23}|idea\/[1-9]\d{0,15}|meta\/criterio)$/.test(t);
const simultanea=t=>t.startsWith('codigo/')||t.startsWith('lote/')||t.startsWith('idea/');
const natural=n=>Number.isSafeInteger(n)&&n>=0;
export const minutos35=180;
export function perfilFlujo35(d){
 if(d===undefined)return {minutos:minutos35,tarea:null,racha:0,ultima:0,puntos:0,logros:0,vistos:[],recientes:[],continuidad:0,paralelas:[]};
 const error=()=>{throw Error('Registro de recompensas incompatible. Se conserva el archivo anterior.')};
 if(!d||!Number.isInteger(d.minutos)||d.minutos<1||d.minutos>1440||![d.racha,d.ultima,d.puntos,d.logros].every(natural)
    ||d.ultima>8e15||d.racha>d.logros||d.logros>d.puntos||d.logros>8192||d.puntos>d.logros*(d.logros+1)/2
    ||(d.racha?!tareaOk(d.tarea):d.tarea!==null)||!Array.isArray(d.vistos)||d.vistos.length>8192||d.vistos.length<d.logros
    ||new Set(d.vistos).size!==d.vistos.length||d.vistos.some(x=>typeof x!=='string'||!id.test(x))
    ||!Array.isArray(d.recientes)||d.recientes.length!==Math.min(d.logros,24))error();
 const recientes=d.recientes.map(r=>{
  if(!r||!tareaOk(r.tarea)||!natural(r.hora)||r.hora>d.ultima||!natural(r.valor)||r.valor<1||r.valor>d.logros||
    !Number.isInteger(r.casos)||r.casos<1||r.casos>32)error();
  return {tarea:r.tarea,hora:r.hora,valor:r.valor,casos:r.casos}
 });
 if(!natural(d.continuidad)||d.continuidad>d.logros||Boolean(d.continuidad)!==Boolean(d.racha)||!Array.isArray(d.paralelas)||d.paralelas.length>256)error();
 const ocupadas=new Set();
 const paralelas=d.paralelas.map(r=>{
  if(!r||!tareaOk(r.tarea)||!simultanea(r.tarea)||ocupadas.has(r.tarea)||!natural(r.hora)||r.hora>d.ultima||!natural(r.valor)||!r.valor||r.valor>d.logros)error();
  ocupadas.add(r.tarea);return {tarea:r.tarea,hora:r.hora,valor:r.valor}
 });
 const suma=recientes.reduce((s,r)=>s+r.valor,0);
 if((d.logros<=24&&suma!==d.puntos)||suma>d.puntos||(!d.logros&&d.ultima!==0)||
    (d.logros&&d.ultima!==recientes.at(-1).hora)||
    recientes.some((r,i)=>i>0&&(r.hora<recientes[i-1].hora||
      (r.valor>1&&!simultanea(r.tarea)&&(r.tarea!==recientes[i-1].tarea||r.valor!==recientes[i-1].valor+1)))))error();
 if(d.racha&&(recientes.at(-1).valor!==d.racha||recientes.at(-1).hora!==d.ultima||recientes.at(-1).tarea!==d.tarea))error();
 return {minutos:d.minutos,tarea:d.tarea,racha:d.racha,ultima:d.ultima,puntos:d.puntos,logros:d.logros,vistos:d.vistos.slice(),recientes,continuidad:d.continuidad,paralelas}
}
export function cortar35(d){d.tarea=null;d.racha=0;d.continuidad=0;d.paralelas=[]}
export function focoTarea37(d,tarea,ahora){
 const f=foco35(d,ahora);
 if(!f.tarea||f.tarea===tarea)return f;
 const t=d.paralelas.find(x=>x.tarea===tarea);
 return t?foco35({ultima:t.hora,racha:t.valor,tarea,minutos:d.minutos},ahora):f
}
export function nombre35(t){
 if(t==='meta/criterio')return 'criterio de rendimiento';
 if(t?.startsWith('idea/'))return 'idea '+t.slice(5);
 if(t?.startsWith('lote/'))return t.slice(5);
 if(t?.startsWith('codigo/'))return 'programa '+t.slice(7,15);
 return t?.slice(6)||'ninguna'
}
export function verFlujo35(d,ahora=Date.now()){
 const f=foco35(d,ahora);
 const {intensidad:global,capacidad,exploraciones,refuerzo}=ritmo37(d,ahora);
 const {refuerzoMs}=ventana42(d,ahora);
 const segundos=Math.ceil(refuerzoMs/1000);
 const s=['Recompensa por pruebas · '+d.logros+(d.logros===1?' logro · ':' logros · ')+d.puntos+(d.puntos===1?' punto acumulado.':' puntos acumulados.'),
  'Plazo renovable de '+d.minutos+' min. Cada logro renueva el plazo global. Las ideas conservan su propia racha dentro del plazo.'];
 if(f.tarea)s.push('Continuidad global · '+d.continuidad+(d.continuidad===1?' logro durante la ventana renovable · ':' logros durante la ventana renovable · ')+(global*100).toFixed(1)+' %.'+(refuerzo?' Continuidad alta (flow).':''),'Tarea · '+nombre35(f.tarea)+' · racha de '+f.racha+' · quedan '+Math.ceil(f.restan/1000)+' s · próximo logro +'+(f.racha+1)+'.',
  'Atención a la tarea · '+(100*f.atencion).toFixed(1)+' % del refuerzo máximo.');
 else s.push('Sin racha activa. El próximo logro empieza en +1.');
 s.push('Combinación permanente · también sin racha. Refuerzo alto · '+Math.floor(segundos/60)+' min '+segundos%60+' s restantes sin nuevos logros.');
 s.push('Puedo explorar hasta '+exploraciones+(exploraciones===1?' expresión':' expresiones')+' por turno. En los lotes puedo buscar combinaciones entre '+capacidad+' reglas por bloque inicial. El cuaderno busca pares entre todas las reglas compatibles.');
 if(d.recientes.length)s.push('Últimas pruebas · '+d.recientes.slice(-5).map(e=>nombre35(e.tarea)+' +'+e.valor).join(' · '));
 return s.join('\n')
}
export function cambiarPlazo35(d,n){
 if(!Number.isInteger(n)||n<1||n>1440)throw Error('Usa /ventana con un número entero de 1 a 1440 minutos.');
 if(d.minutos!==n){d.minutos=n;cortar35(d)}
 return verFlujo35(d)
}
// Una tanda cuenta como una ayuda, aunque haya muchos aciertos. Un caso ya contado
// nunca vuelve a puntuar por cambiar su orden, su etiqueta o su lenguaje de emisión.
function acreditar(d,tarea,claves,ahora){
 if(!tareaOk(tarea)||!natural(ahora)||ahora>8e15||ahora<d.ultima)return 'Hora inconsistente. No hay recompensa.';
 const nuevas=[...new Set(claves.map(huella))].filter(id=>!d.vistos.includes(id));
 if(!nuevas.length)return 'Prueba repetida. No suma ni renueva el plazo.';
 if(nuevas.length+d.vistos.length>8192)return 'Registro lleno. No sumé puntos ni retiré evidencias anteriores.';
 const f=foco35(d,ahora);
 let valor=f.tarea===tarea?f.racha+1:1;
 d.continuidad=f.tarea?d.continuidad+1:1;
 if(simultanea(tarea)){
  d.paralelas=d.paralelas.filter(r=>ahora>=r.hora&&ahora-r.hora<d.minutos*60000);
  const previa=d.paralelas.find(r=>r.tarea===tarea);
  if(previa)valor=previa.valor+1;
  d.paralelas=[{tarea,valor,hora:ahora},...d.paralelas.filter(x=>x.tarea!==tarea)].slice(0,256)
 }
 d.vistos.push(...nuevas);d.racha=valor;d.ultima=ahora;d.tarea=tarea;
 d.puntos+=valor;d.logros++;
 d.recientes.push({tarea,hora:ahora,valor,casos:nuevas.length});d.recientes=d.recientes.slice(-24);
 return 'Prueba superada · '+nombre35(tarea)+' · recompensa +'+valor+' · racha '+valor+' · plazo de '+d.minutos+' min.'+(foco35(d,ahora).atencion>=.7?' Flow · mantengo el foco en esta tarea.':'')
}
export function puntosPares35(d,nombre,antes,despues,ahora=Date.now()){
 if(!antes?.model||antes.disputed||!despues||despues.disputed||antes.revisions!==despues.revisions||
    !despues.model||JSON.stringify(antes.model)!==JSON.stringify(despues.model))return '';
 // task() contrastó la respuesta con el modelo congelado ANTES de este turno.
 const nuevas=despues.test.slice(antes.test.length);
 if(!nuevas.length)return '';
 return acreditar(d,'pares/'+nombre,nuevas.map(row=>['par',antes.model.formula,row]),ahora)
}
export function puntosPractica35(d,resultado,casos,ahora=Date.now()){
 if(!resultado?.final||!resultado.superado||resultado.aciertos!==3||resultado.total!==3||casos.length!==3)return '';
 // Las cifras del ejercicio identifican el caso, al margen del orden A/B/C.
 const ids=casos.map(x=>['practica',x.split('Simulación · Caso ').at(-1).split('A) ')[0]]);
 return acreditar(d,'meta/criterio',ids,ahora)
}
export const tareaCodigo35=item=>'codigo/'+huella(item.programa);
const entero=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1e9;
const dato=x=>entero(x)||Array.isArray(x)&&x.length<=64&&x.every(entero);
export function leerControles35(texto){
 const aviso='Usa de 1 a 24 pares distintos con su salida de referencia. Ejemplo para la suma · /probar [[[2,3],5],[[1,4,7],12]]';
 let xs;try{xs=JSON.parse(texto)}catch{throw Error(aviso)}
 if(!Array.isArray(xs)||!xs.length||xs.length>24||xs.some(p=>!Array.isArray(p)||p.length!==2||!p.every(dato))||
  new Set(xs.map(([x])=>JSON.stringify(x))).size!==xs.length)throw Error(aviso);
 return xs
}
// El foco amplía el contraste con el intérprete. Esas pruebas internas jamás pagan.
function adicionales(item,f,controles){
 if(!item.programa.ops)return [];
 const n=f.tarea===tareaCodigo35(item)?Math.max(1,Math.min(16,4*f.racha,Math.ceil(16*f.atencion))):1;
 const rnd=azar30(parseInt(huella(controles).slice(0,8),16));
 const vistos=new Set(controles.map(([x])=>JSON.stringify(x))),otros=[];
 for(let i=0;i<n*3&&otros.length<n;i++){
  const x=Array.from({length:3+rnd(8)},()=>rnd(21)-10),k=JSON.stringify(x);
  if(vistos.has(k))continue;
  try{const y=evaluar(item.programa,x);otros.push([x,y]);vistos.add(k)}catch{}
 }
 return otros
}
export function probarCodigo35(d,item,texto,ops,reloj=Date.now){
 if(!item?.programa?.ops)throw Error('Primero crea una función de listas con /codigo js suma. También admito Python y C.');
 const casos=leerControles35(texto);
 if(casos.some(([x])=>!Array.isArray(x)))throw Error('La entrada debe ser una lista.');
 const r=comprobar(item.programa,casos);
 if(r.primerFallo)return 'La referencia no coincide en '+JSON.stringify(r.primerFallo.entrada)+'. Esperabas '+JSON.stringify(r.primerFallo.esperado)+' y calculé '+JSON.stringify(r.primerFallo.obtenido)+'. Sin recompensa.';
 const extra=adicionales(item,focoTarea37(d,tareaCodigo35(item),reloj()),casos);
 // Este método lanza si fallan la compilación, el proceso o una sola comparación.
 const mensaje=ops.test({...item,pruebas:[...casos,...extra]});
 const externas=casos.filter(([x])=>!item.pruebas.some(([u])=>JSON.stringify(u)===JSON.stringify(x)));
 const pago=externas.length?acreditar(d,tareaCodigo35(item),externas.map(k=>['codigo',item.programa,k]),reloj()):'Solo se repitieron ejemplos incluidos. Sin recompensa.';
 return mensaje+' Controles de X · '+casos.length+'. Internos · '+extra.length+'.\n'+pago
}

// Nunca se confía en una marca de éxito de un trabajador. El coordinador vuelve a
// medir con ejemplos separados. Cambiar un alias no convierte un control en nuevo.
export function verificarLote35(d,id,ast,ajuste,control,ahora=Date.now(),registro){
 const regla=arbol29(ast);
 datos29(ajuste,3);datos29(control,6);
 const base=new Set(ajuste.map(([x])=>JSON.stringify(x)));
 if(control.some(([x])=>base.has(JSON.stringify(x))))throw Error('Se reutilizó un dato del ajuste.');
 const inicio=d.puntos;
 try{
  if(!ajuste.concat(control).every(([x,y])=>computar29(regla,x)===y))return {ok:false,puntos:0}
 }catch{return {ok:false,puntos:0}}
 const claves=control.map(row=>['lote',row]);
 const reservado=claves.slice(Math.floor(control.length/2));
 const nuevas=reservado.filter(k=>!d.vistos.includes(huella(k))&&!registro?.vista(entrada37(k[1][0])));
 const aviso=nuevas.length>=(registro?3:1)?
   acreditar(d,'lote/'+id,registro?nuevas:claves,ahora):'Prueba reservada repetida o insuficiente. No suma ni renueva el plazo.';
 return {ok:true,puntos:d.puntos-inicio,aviso}
}

import {datos37,prueba37,reglaWindows37,delArchivo,loteClave,formato37} from './evidencia37.mjs';
// El perfil conserva las huellas aunque se elimine la nota o se cambie de proyecto.
const claveTraza=(r,tipo)=>[tipo==='archivo'?'formato':'trazas',...r.huellas];
export function registrarAnterior37(d,tipo){
 const t=reglaWindows37();
 if(!t)return;
 const k=huella(claveTraza(t.r,tipo));
 if(!d.vistos.includes(k)&&d.vistos.length<8192)d.vistos.push(k)
}
export function premioEnsayo37(d,id,ahora,tipo){
 const t=reglaWindows37();
 if(!t||tipo==='archivo'&&!formato37())return 'No hay una revisión contrastada.';
 return acreditar(d,'idea/'+id,[claveTraza(t.r,tipo)],ahora)
}
export function premioEstudio37(d,id,e,ahora,registro){
 const {ajuste,control}=datos37(e);
 if(!e.regla||prueba37(e.regla,ajuste).fallo||prueba37(e.regla,control).fallo)return 'Sin recompensa.';
 const claves=control.filter(r=>!delArchivo(r)&&!registro?.vista(deFila37(r))).map(loteClave);
 if(claves.filter(k=>!d.vistos.includes(huella(k))).length<3)return 'Faltan tres controles nuevos. No suma ni renueva el plazo.';
 return acreditar(d,'idea/'+id,claves,ahora)
}

// Solo la fuente local reproducida por este verificador puede acreditar
// el hallazgo de la edición 42. Una reejecución no produce otro logro.
import {reservar42} from './observador42.mjs'
import {tabla42,recorrer42} from './primitiva42.mjs'
export function premioOperacion42(d,tabla,ahora){
 const a=tabla42(tabla),control=reservar42()
 if(control.some(([x,y])=>recorrer42(a,x)!==y))throw Error('La verificación local de la operación falló.')
 const marca=huella(['UTF-16LE',control])
 return acreditar(d,'codigo/'+marca,[['operacion42',marca]],ahora)
}

// Acreditación de una tanda local ya contrastada por el investigador.
// Cambiar el nombre o el orden de los datos no vuelve a conceder puntos.
export function premiarControles72(d,pruebas,ahora=Date.now()){
 if(pruebas.length!==3||pruebas.some(e=>e.tipo!=='prueba'||e.antes!==e.y||e.resultado!=='confirmacion'
  ||e.nombre!==pruebas[0].nombre||e.fuente!==pruebas[0].fuente)||new Set(pruebas.map(e=>e.y)).size!==3)return ''
 const claves=pruebas.map(e=>['medicion72',e.x,e.y])
 if(claves.some(k=>d.vistos.includes(huella(k))))return ''
 return acreditar(d,'pares/genesis72',claves,ahora)
}

// La recompensa depende sólo del ensayo elegido antes de conocer las etiquetas.
export function premioExperimento73(d,estudio,ahora=Date.now()){
 const {elegido,control}=estudio
 if(control.length!==3||elegido.errores||elegido.aciertos!==3||new Set(elegido.predicciones).size!==3||
    control.some((f,i)=>f.at(-1)!==elegido.predicciones[i]))return ''
 const claves=control.map(f=>['medicion73',...f])
 if(claves.some(x=>d.vistos.includes(huella(x))))return ''
 return acreditar(d,'pares/genesis73',claves,ahora)
}
