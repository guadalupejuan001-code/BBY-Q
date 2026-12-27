import {cards,resolveId,run} from './genesis13.mjs';
import {buscar26,normal26,puntuar26} from './asociar26.mjs';
import {campo26,campos26,extraer26} from './leer26.mjs';
import {futuro26,decirFuturo26} from './escenarios26.mjs';

const alarmas={
 'VII-38':x=>x.espera>x.ciclos?'Los ciclos de espera superan los ciclos totales. ¿Cuál de las dos cifras hay que corregir?':x.bytes_por_ciclo===0?'El ancho del bus debe ser positivo.':'',
 'VII-21':x=>x.tamano===0||x.desplazamiento>=x.tamano?'El desplazamiento debe ser menor que el tamaño de página. Comprueba ambos valores.':'',
 'XII-04':x=>x.nodos===0||x.nucleos===0?'Necesito al menos un nodo con un núcleo.':x.reserva_global>x.nodos*x.memoria_nodo?'La reserva supera la memoria física indicada.':'',
 'VII-20':x=>x.instancias===0?'El número de instancias debe ser positivo.':'',
 'O13':x=>x.usado>x.cupo?'El espacio ocupado supera el total declarado. Revisa las dos cifras.':'',
 'XII-35':x=>x.exito_a>1000||x.exito_b>1000?'Las probabilidades por mil deben estar entre 0 y 1000.':'',
 'unit:XII-15':x=>Object.values(x).some(n=>n>32)?'La operación original admite de 0 a 32 por duración.':''
};
const tipos={
 'O07':{liberar_espacio:'falta espacio',revisar_coste:'el coste supera el presupuesto',completar_instancias:'faltan instancias',capacidad_prevista:'la previsión cumple los tres límites'},
 'O06':{ampliar_periodo:'ampliaría el periodo',reprogramar_entrega:'hay que reprogramar la entrega',conservar_ciclo:'conservaría el ciclo anterior',adoptar_ciclo:'conviene el nuevo ciclo'},
 'VII-08':{bloqueado:'Bloqueado. El proceso debe esperar a que termine la E/S.',listo:'Listo. Podría ejecutarse cuando reciba la CPU.',terminado:'El proceso ya terminó.',ejecutando:'El proceso está en ejecución.'},
 'VII-25':{sin_ruta:'El enlace funciona, pero falta una ruta entre ambas redes.',local:'El destino está en la misma red.',sin_enlace:'El enlace no está disponible.',enrutada:'Hay enlace y ruta al destino.'},
 'VI-18':{conflicto:'Hay un conflicto. La revisión coincide y el contenido difiere.',duplicada:'Es un duplicado con la misma revisión y el mismo contenido.',actualizar:'La revisión entrante es más reciente.',obsoleta:'La revisión entrante es anterior a la local.',otro_objeto:'Se trata de objetos distintos.'},
 'XII-16':{resolver_dependencias:'Primero resuelve las dependencias.',adaptar_cliente:'La versión del cliente y el contrato no coinciden.',ejecutar_pruebas:'Falta ejecutar las pruebas antes de integrar el módulo.',integrar:'Se cumplen los requisitos de este ejercicio para integrar el módulo.'},
 'XII-31':{regresion:'Hay indicios de regresión.',sin_empeorar:'El recuento de fallos no aumentó.',incomparable:'Los ensayos no son comparables.',aislar_cambio:'Hay que aislar una modificación antes de atribuirle el efecto.'},
 'O13':{renovar_verificacion:'Hace falta comprobar una copia actualizada.',revisar_integridad:'Primero hay que revisar la integridad de la copia.',reservar_espacio:'Antes del ensayo falta reservar espacio.',proponer_ensayo_de_restauracion:'Con estos datos propondría un ensayo de restauración.'}
};
export const nombre26=id=>id==='cola'?'Capacidad y evolución de una cola':cards[resolveId(id)]?.name||id;
function respuesta(id,x,r,u){
 const v=r.value,un=u?' '+u:'',l=tipos[id]?.[v],extra=i=>r.steps[i].value;
 switch(id){
  case 'XII-15':{
   const diferencia=x.demanda-x.capacidad;
   if(v==='adaptar_interfaz')return 'Hay que adaptar la interfaz. La salida usa '+x.interfaz_salida+' y la entrada espera '+x.interfaz_entrada+'.'+(diferencia>0?' Además, la demanda supera la capacidad en '+diferencia+'.':'');
   return diferencia>0?'Capacidad insuficiente. Llegan '+x.demanda+' y caben '+x.capacidad+'. El déficit es de '+diferencia+un+'.':'Son compatibles según el formato declarado. '+(diferencia===0?'Operan justo al límite, sin margen.':'Queda un margen de '+(-diferencia)+un+'.');
  }
  case 'unit:XII-15':return 'En total son '+v+un+'. Las dos tareas se solapan. La más lenta tarda '+Math.max(x.tarea_A,x.tarea_B)+' y el cierre añade '+x.cierre+'.';
  case 'O06':return 'El ciclo tarda '+extra(0)+un+' y termina en '+(x.inicio+extra(0))+'. El plazo es '+x.plazo+', así que '+l+'.';
  case 'O07':{
   const d=extra(1).ocupado,h=extra(2).total,f=extra(0).deficit_previsto;
   return 'Para '+x.meta+' instancias hacen falta '+d+un+' y '+h+' créditos. '+(d>x.espacio?'Faltan '+(d-x.espacio)+un+'. ':'')+(h>x.presupuesto?'El gasto excede el límite en '+(h-x.presupuesto)+' créditos. ':'')+(f>0?'Aun tras el arranque faltarían '+f+' instancias. ':'')+'Conclusión según estas condiciones, '+l+'.';
  }
  case 'VII-09':return (v?'1 · No cabe.':'0 · Sí cabe.')+' El mayor hueco continuo mide '+Math.max(x.hueco_A,x.hueco_B)+un+' y pides '+x.petición+un+'.';
  case 'VII-26':return (v==='mixta'?'La espera es mixta.':v==='cpu'?'Predomina la CPU.':'Predomina el disco.')+' La diferencia es de '+Math.abs(x.espera_cpu-x.espera_disco)+un+' y la tolerancia es '+x.tolerancia+un+'.';
  case 'XII-31':return l+(x.mismo_ensayo?' Los fallos pasaron de '+x.fallos_antes+' a '+x.fallos_despues+'.':'');
  case 'XII-04':return 'Quedan '+v.nucleos_totales+' núcleos y '+v.memoria_disponible+un+' de memoria disponible tras la reserva global.';
  case 'VII-38':return 'El bus transfiere '+v.util+' bytes útiles y pierde capacidad para '+v.perdido+' bytes durante la espera.';
  case 'VII-21':return 'Dirección lógica '+v.direccion_logica+'. Con la base de '+x.base+' la dirección mapeada es '+v.direccion_mapeada+' bytes.';
  case 'XII-35':return 'Con independencia entre componentes, el éxito es de '+v.serie_por_millon+' por millón en serie y '+v.paralelo_por_millon+' por millón en paralelo.';
  case 'O13':return l+(x.cupo!=null&&x.usado!=null?' Hay '+(x.cupo-x.usado)+un+' libres y el ensayo requiere '+x.requerido+un+'.':'');
  case 'VII-20':return 'Ocupan '+v.ocupado+un+' en total. Compartir la capa ahorra '+v.ahorro_frente_a_copias+un+' frente a '+x.instancias+' copias completas.';
  case 'VII-23':return 'El cómputo cuesta '+v.computo+' créditos y el total con almacenamiento es '+v.total+' créditos.';
  case 'VII-22':return 'Ahora faltan '+Math.max(0,v.deficit_actual)+' instancias. Cuando arranquen las previstas faltarán '+Math.max(0,v.deficit_previsto)+'.';
  case 'VII-40':return 'Cada banco tiene '+v.bytes_banco+' bytes. En conjunto hay '+v.conjuntos_globales+' conjuntos.';
  case 'VII-30':return 'La copia completa y los '+x.cambios+' incrementos ocupan '+v+un+'.';
  case 'XII-14':return 'Se envían '+v.datos+' bits útiles y '+v.total+' bits contando las cabeceras.';
  case 'cola':return decirFuturo26(x,r,u||'unidades');
  default:return l||String(v).replaceAll('_',' ')+'.'
 }
}
// Mantiene las fórmulas de Genesis. Solo amplía el dominio numérico de las
// tarjetas de cálculo compatibles, con vigilantes independientes para las unidades.
function magnitud(id,x){
 const cfg=cards[resolveId(id)]?.run;
 if(!['VII-21','VII-38','VII-40','VII-20','VII-22','VII-23','XII-04','XII-14'].includes(id)||
    cfg?.mode!=='calculo'||!cfg.keys.some(k=>x[k]>1000))return run(id,x);
 const faltan=cfg.keys.filter(k=>x[k]==null);
 if(cfg.keys.some(k=>x[k]!=null&&(!Number.isSafeInteger(x[k])||x[k]<0)))throw Error('Se requieren enteros no negativos con precisión exacta.');
 if(faltan.length)return {status:'ask',missing:faltan};
 function elegir(a,n){
  let v=1n;
  for(let j=0;j<n;j++)v=(v*(BigInt(a)-BigInt(j)))/BigInt(j+1);
  return v;
 }
 const terminos=cfg.indices.map(p=>p.reduce((y,n,i)=>y*elegir(x[cfg.keys[i]],n),1n));
 const value={};
 for(const [i,w] of cfg.weights.entries()){
  const v=w.reduce((z,c,k)=>z+BigInt(c)*terminos[k],0n);
  if(!Number.isSafeInteger(Number(v)))throw Error('El resultado excede la precisión que admite la salida. Reduce la escala de las cantidades.');
  value[cfg.names[i]]=Number(v);
 }
 return {status:'answer',value,extension:true,steps:[{operacion:'Genesis con enteros exactos · '+id,entradas:x,salidas:value}]};
}
export function resolver26(id,x,unidad='',origen='campos'){
 const etiqueta=nombre26(id),base={id,x,unidad,origen,etiqueta};
 try{
  if(id!=='cola'&&Object.keys(x).some(k=>!campos26(id).includes(k)))throw Error('Hay campos ajenos a esta operación. Revisa los datos.');
  const error=alarmas[id]?.(x);
  if(error&&id==='unit:XII-15'&&['tarea_A','tarea_B','cierre'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0&&x[k]<=1000000)){
   // Mantener la operación original acotada. La extensión es aritmética explícita.
   const value=Math.max(x.tarea_A,x.tarea_B)+x.cierre;
   return {...base,status:'answer',value,extension:true,steps:[{operacion:'Comparar duraciones y sumar el cierre',entradas:x,salidas:{value}}],texto:respuesta(id,x,{value},unidad)+' Usé la extensión aritmética para duraciones mayores que 32.'};
  }
  if(error)throw Error(error);
  const r=id==='cola'?futuro26(x):magnitud(id,x);
  if(r.status==='ask'){
   const falta=r.missing;
   return {...base,status:'ask',missing:falta,texto:(falta.length===1?'¿Puedes indicar el dato que falta («'+campo26(falta[0])+'»)?':'Faltan estos datos para calcularlo. '+falta.map(campo26).join(', ')+'. ¿Qué valor corresponde a «'+campo26(falta[0])+'»?')};
  }
  if(r.status!=='answer')throw Error(r.why||'No he podido contrastar el resultado.');
  return {...base,...r,texto:respuesta(id,x,r,unidad)+(r.extension?' Usé el cálculo ampliado con enteros exactos.':'')}
 }catch(e){return {...base,status:'invalid',texto:e.message||'Revisa los datos.'}}
}
const tecnico=/\b(?:procesos?|cpu|espera de disco|contenedores|instancias|emisor|receptor|json|csv|xml|tarifa|enlace|redes|replica|replicas|versiones|contrato|dependencias|regresion|ensayo|memoria|nucleos|nodos|ram|bus|bytes|offset|cache|pagina|paralelo|simultane[ao]s|barrera|concurrentes|respaldo|restauracion|tareas|latencia|cola|trabajadores|consumidores|creditos|incrementales|cabecera|huecos|fiabilidad|ms|gib|mib|gb|kb|trabajos|capacidad|segundo|por mil|fallos)\b/;
export function interpretar26(q,m,forzar=false,modo='completo'){
 const s=normal26(q);
 if(!forzar&&(!tecnico.test(s)||/^(?:hola|escribe un poema|que es |como funciona |explicame (?:que|como)|olvida|recuerda|voy a contarte|aprende |ejemplos |traduce |haz un cuento)/.test(s)))return null;
 if(/\b(?:trabajos?|tareas?|ramas?)\b/.test(s)&&/\b(?:en serie|una tras otra|una despues de la otra|no (?:van |son )?en paralelo)\b/.test(s)&&!/\b(?:probabilidad|fiabilidad)\b/.test(s)){
  return {id:'unit:XII-15',x:{},etiqueta:nombre26('unit:XII-15'),status:'invalid',texto:'El enunciado describe tareas sucesivas. La regla de tareas paralelas no se aplica. En serie habría que sumar las duraciones y el cierre.'};
 }
 const orden=puntuar26(m,q),asociaciones=buscar26(q,9);
 const mas=id=>asociaciones.find(x=>x.id===id.replace('unit:',''))?.peso||0;
 const candidatos=orden.map(h=>({...h,valor:(modo==='catalogo'?0:h.valor)+Math.min(0.16,mas(h.id)*0.038)})).sort((a,b)=>b.valor-a.valor);
 const primero=candidatos[0];
 if(primero.id==='otro'||(modo!=='catalogo'&&primero.valor<.19))return null;
 const elegibles=candidatos.slice(0,6).filter(t=>t.id!=='otro'&&(modo==='catalogo'?t.valor>0:t.valor>=.19));
 const intentos=elegibles.map(t=>{
  const {x,unidad}=extraer26(t.id,q),num=Object.keys(x).length;
  const proporcion=Math.min(1,num/campos26(t.id).length);
  let score=t.valor+0.28*proporcion;
  if(t.id==='cola'&&x.llegadas!=null&&x.rendimiento!=null&&x.segundos!=null)score+=0.5;
  if(t.id==='O07'&&x.sanas!=null&&x.presupuesto!=null)score+=.26;
  return {id:t.id,x,unidad,score,num};
 }).sort((a,b)=>b.score-a.score);
 const t=intentos[0];if(!t||!t.num||(!forzar&&t.num<2&&primero.valor<.48))return null;
 const {id,x}=t;
 if(!forzar&&!/\d/.test(s)&&!['XII-15','VII-25','VII-08','VI-18','XII-16','XII-31','O13'].includes(id))return null;
 const info={id,origen:'lenguaje',x,unidad:t.unidad,etiqueta:nombre26(id),asociaciones:asociaciones.slice(0,4),candidatos:intentos.map(z=>z.id)};
 const duda=texto=>({...info,status:'invalid',texto});
 if(/\d[.,]\d|(?:^| )-\s*\d/.test(s))return duda('Necesito cantidades enteras no negativas sin separador de miles. ¿Puedes confirmar las cifras?');
 if(/\b(?:dias?|horas?|minutos?)\b/.test(s)&&id==='cola'&&!/\d+ (?:segundos|seg|s)\b/.test(s))return duda('Para comparar tasas necesito el horizonte de la cola en segundos.');
 if(new Set(s.match(/\b(?:mb|gb|tb|kib|mib|gib|kb)\b/g)||[]).size>1)return duda('Veo unidades de almacenamiento distintas. Expresa todas las cantidades en una sola unidad.');
 if(['unit:XII-15','O06','VII-26'].includes(id)){
  const dur=new Set((s.replace(/\b(?:el|del|al) segundo\b/g,'ordinal').match(/\b(?:milisegundos?|segundos?|minutos?|horas?|ms)\b/g)||[]).map(p=>p==='ms'?'milisegundo':p.replace(/s$/,'')));
  if(dur.size>1)return duda('Las duraciones usan distintas unidades. ¿Puedes darlas en la misma unidad?');
 }
 if(id==='unit:XII-15'&&/\b(?:secuencial|en serie|una tras otra|una despues de la otra|no (?:van |son )?en paralelo)\b/.test(s))return duda('Para aplicar esta regla las dos primeras tareas deben ser paralelas. ¿Son sucesivas o simultáneas?');
 if(id==='XII-35'&&!/\b(?:independientes?|independencia)\b/.test(s))return duda('La cuenta en paralelo depende de la independencia. ¿Puedes confirmarla?');
 if(id==='cola')info.unidad=s.match(/\b(?:gib|gb|mib|mb|tb)\b/)?.[0]?.toUpperCase()||'';
 if(info.unidad&&/^(?:gb|mb|tb|gib|mib|kb|kib)$/.test(info.unidad))info.unidad=info.unidad.toUpperCase().replace('IB','iB');
 if(id==='VII-38'||id==='VII-21')info.unidad='';
 if((id==='XII-15'||id==='cola')&&/por (?:minuto|hora)|\/min\b/.test(s))return duda('Usa tasas por segundo en ambos lados antes de compararlas.');
 if(intentos[1]?.score>=t.score-.025&&intentos[1].num>=2&&t.num>=2&&id!=='cola')return duda('¿Quieres resolver '+nombre26(id).toLowerCase()+' o '+nombre26(intentos[1].id).toLowerCase()+'?');
 return {...info,...resolver26(id,x,info.unidad,'lenguaje')};
}

// Compartir los límites del diálogo con el planificador sin reformatear valores.
export function limite72(id,x){
 return Object.hasOwn(alarmas,id)?alarmas[id](x):''
}
