import {normal26} from './asociar26.mjs';
import {cards,resolveId} from './genesis13.mjs';
const omitidos=new Set(['__proto__','prototype','constructor']);
const palabras=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciseis','diecisiete','dieciocho','diecinueve','veinte'];
export const clave26=s=>normal26(s).replace(/\s+/g,'_');
export const limpiar26=s=>Object.fromEntries(Object.entries(s).filter(([k,v])=>!omitidos.has(k)&&v!==undefined&&v!==null&&v!==''));
export const nombres26={
 interfaz_salida:'formato de salida',interfaz_entrada:'formato de entrada',demanda:'tasa de entrada',capacidad:'capacidad del receptor',
 tarea_A:'duración del primer trabajo',tarea_B:'duración del segundo trabajo',cierre:'duración del cierre',hueco_A:'primer hueco',hueco_B:'segundo hueco',
 capa_privada:'espacio privado por instancia',capa_comun:'espacio compartido',instancias:'número de instancias',espera:'ciclos de espera',
 espera_cpu:'espera de CPU',espera_disco:'espera de disco',tolerancia:'tolerancia',paso:'duración',llegadas:'eventos entrantes por segundo',rendimiento:'rendimiento por trabajador en eventos por segundo',
 segundos:'horizonte en segundos',trabajadores:'trabajadores activos',inicial:'longitud inicial de la cola',meta:'meta de instancias',requerido:'espacio necesario',cupo:'espacio total',
 exito_a:'éxito de A por mil',exito_b:'éxito de B por mil',desplazamiento:'desplazamiento en bytes',tamano:'tamaño de página en bytes',
 horas:'duración en horas',tarifa:'créditos por instancia y hora',almacenamiento:'coste fijo de almacenamiento',espacio:'espacio disponible'
};
export const campo26=k=>nombres26[k]||String(k).replaceAll('_',' ');
const variantes={
 interfaz_salida:'salida|emisor|formato_salida|origen|formato_origen|protocolo_emisor',interfaz_entrada:'entrada|receptor|formato_entrada|destino|formato_destino|protocolo_receptor',
 capacidad:'limite|maximo|capacidad_maxima|limite_receptor|tope',demanda:'carga|flujo|peticiones|tasa_entrada|solicitudes',tarea_a:'duracion_a|primera_tarea|tiempo_a|rama_uno',tarea_b:'duracion_b|segunda_tarea|tiempo_b|rama_dos',
 cierre:'cierre_final|fase_final|union|remate|finalizacion',meta:'objetivo|instancias_objetivo|deseadas',rama_a:'primera_rama|duracion_a',rama_b:'segunda_rama|duracion_b',
 peticion:'solicitud|bloque|requerido',hueco_a:'primer_hueco|hueco_1',hueco_b:'segundo_hueco|hueco_2',seleccionado:'activo|en_cpu',red_destino:'destino|red_final',red_origen:'origen|red_inicial',
 replica_local:'version_local|revision_local',replica_recibida:'version_recibida|revision_remota',version_cliente:'version_del_cliente|cliente',mismo_ensayo:'misma_prueba|mismo_test',
 espera_cpu:'tiempo_cpu|cpu',espera_disco:'tiempo_disco|disco',tolerancia:'umbral|margen',nucleos:'cores|nucleos_por_nodo',memoria_nodo:'ram_nodo|ram_por_nodo',
 reserva_global:'reserva|memoria_reservada',bytes_por_ciclo:'bytes_ciclo|ancho_bus|bytes_por_tick',ciclos:'ciclos_totales|total_ciclos',espera:'ciclos_espera|ociosos',
 tamano:'tamano_pagina|tamano_de_pagina|bytes_pagina',desplazamiento:'offset',exito_a:'fiabilidad_a|probabilidad_a',exito_b:'fiabilidad_b|probabilidad_b',
 revision:'revisado|ultima_revision',capa_comun:'capa_compartida|compartido|comun|base_comun',capa_privada:'privado|privada|espacio_privado',
 instancias:'contenedores|copias|cantidad',sanas:'disponibles|listas',iniciando:'arrancando|en_inicio',espacio:'disco_disponible|espacio_libre',
 tarifa:'precio|precio_hora',almacenamiento:'coste_fijo|costo_fijo',llegadas:'tasa_de_entrada|ingreso',trabajadores:'consumidores|servidores|instancias|trabajador|consumidor',rendimiento:'tasa_por_consumidor|tasa_de_salida',inicial:'cola_inicial',segundos:'horizonte|duracion'
};
export function acepta26(k,a,alias={}){
 const n=clave26(k),v=clave26(a);
 if(Object.hasOwn(alias,v))return n===alias[v];
 return n===v||(variantes[n]||'').split('|').includes(v);
}
export function campos26(id){
 if(id==='cola')return ['llegadas','rendimiento','trabajadores','segundos','inicial'];
 const c=cards[resolveId(id)];
 return c.rep==='binding'?c.run.fields:Object.keys(c.example);
}
export function mapear26(modelo,datos,alias={}){
 const k=Object.keys(datos),v=[];
 if(k.length<2||k.some(x=>omitidos.has(x)||!/^[\p{L}\d_ -]{1,42}$/u.test(x)))return v;
 for(const id of modelo.ids){
  if(id==='otro')continue;
  const campos=campos26(id),x={};let mal=false,hits=0;
  for(const t of k){
   const r=campos.filter(p=>acepta26(p,t,alias));
   if(r.length!==1||Object.hasOwn(x,r[0])){mal=true;break}
   if(clave26(t)===clave26(r[0]))hits++;
   x[r[0]]=datos[t]
  }
  if(!mal)v.push({id,x,resto:campos.length-k.length,hits});
 }
 return v.sort((a,b)=>a.resto-b.resto||b.hits-a.hits);
}
const numero=(s,r)=>{const m=r.exec(s);return m?Number(m[1]):undefined};
const cuando=(ok,no)=>ok?true:no?false:undefined;
function formato(s){
 const t=[...s.matchAll(/\b(jsonl?|csv|xml|yaml|tsv|texto|binario|protobuf|parquet|pdf|html|avro|txt|utf-?8)\b/g)].map(m=>m[1]);
 let [a,b]=t;
 if(!b&&/(ambos|los dos|mismo formato|usan|utilizan|misma interfaz|comparten|hablan|los dos lados)/.test(s))b=a;
 return [a,b];
}
function camposCarga(s){
 const n=re=>numero(s,re);
 const ca=n(/(\d+)\s*(?:gib|gb|mib|mb|tb)\s+(?:de\s+)?(?:privad|propi|exclusiv|por (?:copia|instancia|contenedor)|cada|individual)/)??n(/(?:privad[ao]|por instancia|cada (?:uno|una|contenedor|instancia|trabajador))[^.0-9]{0,30}(\d+)\s*(?:gib|gb|mb|mib|tb)/);
 const co=n(/(?:comun|compartid[ao]|comparten|en comun|base unica)[^.0-9]{0,28}(\d+)\s*(?:gib|gb|mb|mib|tb)/)??n(/(\d+)\s*(?:gib|gb|mb|mib|tb)\s+(?:de\s+)?(?:(?:capa|base)\s+)?(?:comun|compartid|en comun)/);
 return {instancias:n(/(\d+)\s+(?:contenedores|instancias|copias|replicas|trabajadores|consumidores|servidores)\b/),capa_privada:ca,capa_comun:co,
 espacio:n(/(?:tengo|dispongo de|disponibles?|espacio|disco|tope de disco|limite de disco)[^0-9.]{0,16}(\d+)\s*(?:gb|gib|mb|mib|tb)/)??n(/(\d+)\s*(?:gb|gib|mb|mib|tb) (?:libres|disponibles)/),
 sanas:n(/(\d+)\s+(?:estan )?(?:sanas|activas|listas|funcionando|disponibles)/),iniciando:n(/(\d+)\s+(?:estan )?(?:iniciando|arrancando|en (?:arranque|inicio))/),
 horas:n(/(\d+)\s*(?:h|horas?)\b/),tarifa:n(/(\d+)\s*(?:creditos?|unidades?)\s+(?:por|cada|\/)/)??n(/tarifa(?: de)? (\d+)/),
 almacenamiento:n(/(\d+)\s*(?:creditos? )?(?:de |por )?(?:almacenamiento|fijos?)/)??n(/(?:coste fijo|costo fijo|almacenamiento)(?: de)? (\d+)/),
 presupuesto:n(/(?:presupuesto|tope de coste|limite de gasto)[^0-9.]{0,16}(\d+)/)};
}
export function extraer26(id,q){
 const s=normal26(q).replace(/\b[a-z]+(?= (?:contenedores|instancias|consumidores|trabajadores|equipos|servidores|nodos|nucleos|gib|mb|mib|gb|tb|bytes|ciclos|segundos|minutos|horas|ms|vias|bancos|paquetes|eventos|alumnos|copias|creditos|sanas|arrancando|mensajes|operarios|maquinas|obreros|hilos|procesadores|agentes|cajas|puestos|impresoras)\b)/g,x=>palabras.includes(x)?String(palabras.indexOf(x)):x);
 // Un recuento de objetos no representa su duración ni su magnitud.
 const registro=['unit:XII-15','O06','VII-09'].includes(id)?s.replace(/\b\d+ (?=(?:trabajos|tareas|ramas|procesos|huecos|bloques|areas|espacios)\b)/g,''):s;
 const n=re=>numero(s,re),nums=(registro.match(/\d+/g)||[]).map(Number),[a,b,c,d]=nums;
 const carga=camposCarga(s),p={};
 const u=s.replace(/\b(?:el|del|al) segundo\b/g,'ordinal').match(/\b(gib|mib|mb|gb|tb|kib|kb|bytes|segundos?|minutos?|horas?|ms)\b/)?.[1];
 const full=(x,unidad=u)=>({x:limpiar26(x),unidad});
 switch(id){
 case 'XII-15':{
  const [interfaz_salida,interfaz_entrada]=formato(s);
  const demanda=n(/(?:llegan|manda|recibo|recibe|envia|emite|genera|produce|entran|demanda|carga|trafico|entrada de|flujo de|entrega|origen)[^\d.]{0,32}(\d+)/);
  const capacidad=n(/(?:procesa|soporta|admite|atiende|maneja|capacidad|aguanta|limite|acepta|tope|hasta)[^\d.]{0,25}(\d+)/);
  const tasas=[...s.matchAll(/(\d+)\s*(?:\w+ )?(?:por segundo|\/s|cada segundo)/g)].map(x=>+x[1]);
  const primero=/\b(?:capacidad|procesa|soporta|limite)\b/.test(s.split(/\d/)[0]);
  return full({interfaz_salida,interfaz_entrada,demanda:demanda??(tasas.length===2?tasas[primero?1:0]:undefined),capacidad:capacidad??(tasas.length===2?tasas[primero?0:1]:undefined)},'por segundo')
 }
 case 'unit:XII-15':{
  const cierre=n(/(?:cierre|fase final|cerrar|union|ensamblar|barrera|finalizar|al final|terminar ambas|finalizacion|remate)[^\d.]{0,23}(\d+)/)??n(/(\d+)\s*(?:ms|minutos?|segundos?|horas?) de (?:cierre|union|remate|ensamblaje|barrera)/)??c;
  let t=nums.slice();if(cierre!=null)t.splice(t.lastIndexOf(cierre),1);
  return full({tarea_A:t[0],tarea_B:t[1],cierre},u)
 }
 case 'O06':return full({rama_a:a,rama_b:b,barrera:n(/barrera[^\d.]{0,15}(\d+)/),inicio:n(/(?:inicio|empiezan|arrancan|comienzan|inician)[^\d.]{0,20}(\d+)/),plazo:n(/(?:plazo|limite)[^\d.]{0,22}(\d+)/),captura:n(/captura[^\d.]{0,14}(\d+)/),periodo:n(/periodo[^\d.]{0,14}(\d+)/),ciclo_previo:n(/(?:anterior|previo)[^\d.]{0,15}(\d+)/)});
 case 'O07':return full({meta:carga.instancias,...Object.fromEntries(Object.entries(carga).filter(([k])=>k!=='instancias'))},s.match(/\b(?:gib|gb|mb|mib|tb)\b/)?.[0]);
 case 'VII-09':{
  const pet=n(/(?:necesito|reservar|solicitud|pido|pide|pedir|bloque|asignar|asignacion)[^\d.]{0,25}(\d+)/)??c;
  const h=nums.slice();if(pet!=null)h.splice(h.indexOf(pet),1);
  return full({hueco_A:h[0],hueco_B:h[1],petición:pet})
 }
 case 'VII-08':{
  const fin=cuando(!/no (?:ha )?(?:termino|finalizo|acab[o]|terminado)/.test(s)&&/\b(?:termino|finalizo|ha terminado|acabo)\b/.test(s),/no (?:termino|finalizo|ha terminado)|espera|esperando|ejecutando|sigue activo/.test(s));
  const espera=cuando(!/no espera/.test(s)&&/(?:espera|aguarda|pendiente|esperando|bloqueado por)[^.]{0,55}(?:entrada y salida|e\/s|i\/o|disco|lectura)/.test(s),/sin espera|no espera|no esta esperando/.test(s));
  const pr=[...s.matchAll(/\bproceso ([a-z]\w*)/g)].map(x=>x[1]).filter(w=>!['que','se','esta','en','espera'].includes(w));
  return full({finalizo:fin,espera_io:espera,proceso:pr.at(-1),seleccionado:s.match(/(?:ejecuta|corre) (?:el |al )?(?:proceso )?(\w+)/)?.[1]})
 }
 case 'VII-25':{
  const r=[...s.matchAll(/\bred ([a-z0-9]+)/g)].map(m=>m[1]).filter(x=>!['con','de','y','sin','a','origen','destino'].includes(x));
  const igual=/misma red/.test(s),otra=/redes (?:diferentes|distintas)|distintas redes/.test(s);
  return full({red_origen:r[0]??(igual||otra?'a':undefined),red_destino:r[1]??(igual?'a':otra?'b':undefined),enlace:cuando(/(?:enlace|conexion) (?:esta )?(?:funciona|activ|operativ|disponible|arriba|levantado|correcto)|con enlace|hay enlace/.test(s)&&!/sin enlace|no hay enlace/.test(s),/sin enlace|(?:enlace|conexion) (?:esta )?(?:caid|no funciona|inactiv)|no hay enlace/.test(s)),ruta:/\b(?:sin (?:una )?ruta|no (?:hay|existe|tiene) (?:una )?ruta|falta (?:una |la )?ruta)/.test(s)?false:/(?:existe|hay|con|tiene) (?:una )?ruta/.test(s)?true:undefined})
 }
 case 'VI-18':{
  const local=n(/local[^\d.]{0,16}(\d+)/)??a,otra=n(/(?:recibida|remota|entrante)[^\d.]{0,20}(\d+)/)??b??(/(?:misma (?:revision|version)|ambas|las dos|tienen (?:la )?(?:revision|version))/.test(s)?local:undefined);
  return full({replica_local:local,replica_recibida:otra,mismo_objeto:cuando(/mismo (?:objeto|registro|dato|documento)|objeto (?:identico|comun)/.test(s),/otro objeto|objetos distintos/.test(s)),mismo_contenido:cuando(/mismo contenido|contenidos? (?:igual|identic)/.test(s),/contenidos? (?:diferente|distint)|distinto contenido|cambio el contenido/.test(s))})
 }
 case 'XII-16':{
  const vs=s.match(/\bv\d+\b/g)||[],v=vs[0];
  return full({contrato:v,version_cliente:vs[1]??(/cliente y (?:el )?contrato|contrato y (?:el )?cliente|misma version|ambos|coinciden/.test(s)?v:undefined),pruebas:cuando(/pruebas[^.]{0,20}(?:pasaron|superadas|aprobadas|exitosas)/.test(s),/pruebas[^.]{0,20}(?:pendientes|sin ejecutar|faltan)|faltan (?:las )?pruebas|sin pruebas/.test(s)),dependencias:cuando(/dependencias[^.]{0,18}(?:listas|resueltas|instaladas|cumplidas)/.test(s),/faltan (?:las )?dependencias|dependencias[^.]{0,15}pendientes/.test(s))})
 }
 case 'XII-31':return full({fallos_antes:a,fallos_despues:b,mismo_ensayo:cuando(/mism[ao] (?:ensayo|prueba|test|medicion)|identic[ao] (?:prueba|ensayo)/.test(s),/(?:pruebas|ensayos) (?:distint|diferente)|cambio (?:la prueba|el ensayo)/.test(s)),cambio_unico:cuando(/(?:unico|solo un|un solo|un unico) cambio|una (?:sola|unica) modificacion|cambio unico/.test(s),/(?:varios|multiples|dos|tres) cambios/.test(s))})
 case 'VII-26':{
  const rev=s.search(/disco/)>=0&&s.search(/disco/)<s.search(/cpu|procesador/);
  const t=n(/(?:margen|tolerancia|diferencia|umbral)[^\d.]{0,18}(\d+)/)??c;
  const v=[...nums];if(t!=null)v.splice(v.lastIndexOf(t),1);
  return full({espera_cpu:rev?v[1]:v[0],espera_disco:rev?v[0]:v[1],tolerancia:t})
 }
 case 'XII-04':return full({nodos:n(/(\d+) (?:nodos|maquinas|servidores|equipos)/),nucleos:n(/(\d+) (?:nucleos|cores)/),memoria_nodo:n(/(\d+) (?:mib|gib|gb|mb|tb)(?: de (?:ram|memoria))?(?: por| cada| de memoria| de ram| respectivamente)/)??c,reserva_global:n(/reserv\w*[^\d.]{0,18}(\d+)/)??d})
 case 'VII-38':{
  const total=n(/(?:en |hay |durante |de )(\d+) ciclos?\b/)??n(/(\d+) ciclos? (?:totales|en total|en el bus)/);
  return full({bytes_por_ciclo:n(/(\d+) (?:bytes?|b) (?:por|cada|\/) ?ciclo/),ciclos:total??b,espera:n(/(\d+) (?:ciclos? )?(?:(?:fueron|son|estan|se pierden|quedan) )?(?:(?:de|en) )?(?:espera|ocios|perdidos|inactiv|detenidos|parados)/)??n(/(?:espera|pierde|esperas)[^\d.]{0,10}(\d+)/)??c})
 }
 case 'VII-21':return full({pagina:numero(s.replace(/\b(?:tamano|longitud) (?:de (?:la )?)?pagina\b/g,'tamano'),/\bpagina (?:virtual |numero )?(\d+)/),tamano:n(/(?:mide|tamano|longitud de pagina|paginas? de)[^\d.]{0,12}(\d+)/)??n(/(\d+) bytes (?:cada|por pagina)/),desplazamiento:n(/(?:desplazamiento|offset)[^\d.]{0,10}(\d+)/),base:n(/base[^\d.]{0,18}(\d+)/)})
 case 'XII-35':{
  const m=/%|por ciento/.test(s)?10:1;
  return full({exito_a:a!=null?a*m:undefined,exito_b:b!=null?b*m:undefined})
 }
 case 'O13':{
  const igual=/(?:resumenes|huellas)[^.]{0,20}(?:iguales|coinciden|identic)/.test(s)&&!/no coinciden/.test(s),dif=/(?:resumenes|huellas)[^.]{0,20}(?:diferente|distint|no coinciden)/.test(s);
  return full({revision:n(/revision[^\d.]{0,15}(\d+)/),cambio:n(/cambio[^\d.]{0,20}(\d+)/),copia:cuando(/(?:la |una )?(?:copia|respaldo) (?:esta |fue )?(?:verificad|existe|disponible)/.test(s),/sin copia|no hay copia/.test(s)),verificada:cuando(/verificad/.test(s)&&!/no (?:esta )?verificad|sin verificar/.test(s),/sin verificar|no (?:esta )?verificad/.test(s)),resumen:igual||dif?'a':undefined,referencia:igual?'a':dif?'b':undefined,confiable:cuando(/\b(?:fiables?|confiables?)\b/.test(s)&&!/no (?:con)?fiable/.test(s),/no (?:con)?fiable/.test(s)),mismo_metodo:cuando(/mismo (?:metodo|algoritmo)/.test(s),/distinto metodo/.test(s)),cupo:n(/(\d+) (?:gib|gb|mb|mib)(?: (?:hay|en total|de (?:cupo|espacio)|totales))/)??c,usado:n(/(\d+) (?:gb |gib |mib |mb )?(?:ocupados?|usados?)/)??d,requerido:n(/(?:necesito|requiere|pide|se requieren)[^\d.]{0,10}(\d+)/)??nums[4]})
 }
 case 'VII-20':case 'VII-22':case 'VII-23':{
  const x={...carga,deseadas:n(/(?:deseo|necesito|objetivo|quiero|meta)[^\d.]{0,15}(\d+)/)??carga.instancias};
  return full(Object.fromEntries(campos26(id).map(k=>[k,x[k]])))
 }
 case 'VII-40':return full({bancos:n(/(\d+) bancos/),vias:n(/(\d+) vias/),bytes_linea:n(/(\d+) bytes/),conjuntos:n(/(\d+) conjuntos/)})
 case 'VII-30':return full({base:a,cambios:b,tamaño:c})
 case 'XII-14':return full({simbolos:n(/(\d+) simbolos/),bits_simbolo:n(/(\d+) bits? por simbolo/),paquetes:n(/(\d+) (?:paquetes|tramas)/),cabecera:n(/cabecera[^\d.]{0,10}(\d+)/)??n(/(\d+) bits? de cabecera/)})
 case 'cola':{
  const ingreso=n(/(\d+) \w+ por segundo de entrada/)??n(/(?:llegan|entran|arriban|recibo|recibimos|entrada|recibe|genera|produce|entrega|ingresan|ingreso|flujo|cola de)[^\d.]{0,25}(\d+)/)??n(/(\d+) \w+ por segundo de entrada/);
  const tasa=n(/(?:consumidor|trabajador|servidor) (?:de |con capacidad de )(\d+)/)??n(/(?:atiende|procesa|maneja|consume|despacha|absorbe|resuelve|atienden|procesan|rendimiento|atiendo|drena)[^\d.]{0,20}(\d+)/)??n(/(\d+) (?:\w+ )?por segundo (?:por|cada)/);
  const workers=carga.instancias??n(/(\d+) (?:procesador(?:es)?|operarios?|hilos?|obreros?|maquinas?|agentes?|cajas?|puestos?|impresoras?|consumidor(?:es)?|trabajador(?:es)?|servidor(?:es)?)\b/)??(/\b(?:un|una) (?:consumidor|servidor|trabajador|operario|hilo|procesador|maquina|caja|puesto|impresora|agente)\b/.test(s)?1:undefined);
  const seg=n(/(\d+) (?:segundos|seg|s)\b/);
  const ini=n(/(?:inicia con|empieza con|inicial(?:mente)?(?: de| es)?|arranca con)[^\d.]{0,12}(\d+)/)??n(/(\d+) (?:mensajes |tareas |eventos )?(?:pendientes|en cola) (?:al inicio|iniciales)/)??(/vaci[ao]|sin (?:pendientes|cola|atraso)/.test(s)?0:undefined);
  return full({llegadas:ingreso,rendimiento:tasa,trabajadores:workers,inicial:ini,segundos:seg,...Object.fromEntries(['capa_privada','capa_comun','espacio','horas','tarifa','almacenamiento','presupuesto'].map(k=>[k,carga[k]]))},'s')
 }
 default:return full(p);
 }
}
