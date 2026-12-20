// Proyecciones de I.24 e I.25. El veredicto se calcula con el árbol de cada registro.
import {check,record,integer,ask,abstain,foundation} from './nucleo13.mjs';
function original(id,x,r){
 switch(id){
 case 'O01':return {directa:r.directa,desvio:r.desvio,riesgo:!!r.riesgo,disponible:x.presupuesto};
 case 'O02':return {incompleta:r.faltan>0,diferencia:r.brecha,limite:x.brecha_maxima,mejora:r.ganancia>0};
 case 'O03':return {casos:r.vigentes,minimo:x.minimo,reserva:r.ensayo==='reservar_prueba',repaso:r.ensayo==='repasar',explorar:r.ensayo==='explorar'};
 case 'O04':return {turno_abierto:['silencio','continua'].includes(r.turno),duda:r.vocal==='incierta',pregunta:r.turno==='pregunta',duracion:r.respuesta.milisegundos,ventana:x.ventana_ms};
 case 'O05':return {valor_correcto:r.horner.valor===x.valor_declarado,pendiente:r.derivada.pendiente,pendiente_max:x.pendiente_maxima,area6:r.integral.seis_integral,area6_max:x.seis_area_maxima};
 case 'O06':return {tarde:!!r.tarde,saturacion:!!r.saturacion,ciclo:r.union,previo:x.ciclo_previo};
 case 'O07':return {faltan:r.prevision.deficit_previsto>0,ocupado:r.disco.ocupado,espacio:x.espacio,coste:r.turno.total,presupuesto:x.presupuesto};
 case 'O08':return {parametros:r.red.parametros,tope:x.tope_parametros,perdida:r.error.perdida,tolerancia:x.tope_perdida,lista:r.practica==='combinar'};
 case 'O09':return {norma:r.norma,intensidad:r.intensidad,z_positiva:r.z>0};
 case 'O10':return {comparable:r.comparacion==='integrables',discrepancia:Math.abs(r.balance.valor_final-r.recta.proyeccion),error:Math.abs(x.observado-r.balance.valor_final),tolerancia:x.tolerancia};
 case 'O11':return {estable:r.presion==='estable',negativa:r.libre.energia_libre<0,error:Math.abs(r.libre.energia_libre-x.declarada),tolerancia:x.tolerancia};
 case 'O12':return {cabe:r.marco.ancho_interno>=x.pieza_ancho&&r.marco.alto_interno>=r.pieza.altura,duracion:r.pieza.minutos,disponible:x.minutos,bloqueo:['pausa','revisar_lote'].includes(r.lote),cerrado:r.lote==='cerrar'};
 case 'O13':return {vigente:r.respaldo==='al_dia',coincide:r.integridad==='coinciden',espacio:r.libre,necesario:x.requerido};
 case 'O14':return {deficit:r.flujo.variacion_existencias<0,insuficiente:r.reserva.libres<x.consumido+x.exportado+x.peticion,prevision:r.entregas.prevision,pedido:x.peticion};
 case 'O15':return {completo:r.argumento==='estructura_completa',contradiccion:r.escenarios==='inconsistente',contraejemplo:r.testimonios==='solo_conducta'||r.escenarios!=='en_ambos',muestra:x.casos,minimo:x.minimo};
 case 'O16':return {separados:r.solicitud.split(' ')[0].toLowerCase()!==r.relevo.split(' ').at(-3).toLowerCase(),recibido:x.recibido,ventana:r.ventana,requerido:x.duracion};
 case 'O17':return {ancho:r.rejilla.ancho,lienzo:x.lienzo,fin_con_margen:r.trazo.x2+x.margen,borde:r.rejilla.ancho,boton:r.boton==='cabe',icono:r.boton==='nombre_accesible'};
 case 'O18':return {apoyo:r.equilibrio==='sobre_apoyo',sin_lectura:r.entorno==='sin_lectura',bloqueo:r.entorno==='proximo'||['esperar','recalcular'].includes(r.ruta),en_meta:r.ruta==='detener',energia:x.energia,coste:x.coste};
 case 'O19':return {compatible:r.intercambio==='pasar_a_b',disponible:r.agente==='asignable',completo:r.contexto==='agregar',resumen:r.contexto==='recuperar_resumen',tiempo:x.minutos,plazo:x.plazo};
 case 'O20':return {comparable:['metodo_a','metodo_b','equivalentes'].includes(r.comparacion),listo:r.avance==='avanzar',reformular:r.avance==='reformular',deuda:r.penalizacion,tope:x.tope}
 }
}
function validate(id,x){
 switch(id){
 case 'O03':{const u=x.banco_a+x.banco_b-x.comunes;check(x.comunes<=Math.min(x.banco_a,x.banco_b)&&u<=32&&x.bajas<=u+x.altas);break}
 case 'O06':check(Math.max(x.rama_a,x.rama_b)+x.barrera<=32,'El ciclo del ejercicio admite hasta 32 unidades.');break;
 case 'O07':check(x.meta>0);break;
 case 'O08':check(Math.min(x.entradas,x.ocultas,x.salidas,x.peso)>0);break;
 case 'O09':check(x.alfa||x.beta,'Las dos amplitudes no pueden ser nulas.');break;
 case 'O11':integer(x.energia+x.calor-x.trabajo,0,1000);break;
 case 'O12':check(Math.min(x.pieza_ancho,x.capas,x.altura_capa,x.objetivo)>0);break;
 case 'O14':check(x.producido+x.importado<=1000);break;
 case 'O17':check(x.columnas>0&&x.ancho_columna>0);break;
 }
}
function projection(key,v,final){
 if(final){
   const out=key==='value'?v:key==='last'?v.at(-1):key==='at0'?v[0]:key==='at1'?v[1]:key==='len'?v.length:key.startsWith('abs:')?Math.abs(v[key.slice(4)]):v[key];
   return integer(out)
 }
 switch(key){
 case 'some':return v.length>0;case 'single':return v.length===1;case 'empty':return !v.length;
 case 'balanced':return v.length>0&&Math.min(...v)>=0&&v.at(-1)===0;
 case 'zero':return v===0;case 'one':return v===1;case 'minus1':return v===-1;
 default:return key.startsWith('!')?v!==key.slice(1):key.split('|').includes(v)
 }
}
function pick(arg,x,r){
 if(typeof arg!=='string')return arg;
 if(arg==='@solicitud')return 'proyecto '+x.proyecto+' depende de '+x.insumo+' responsable '+x.prepara;
 if(arg==='@relevo')return x.verifica+' verifica '+x.proyecto+' que prepara '+x.prepara;
 return arg.startsWith('$')?arg.slice(1).split('.').reduce((v,k)=>v[k],r):x[arg]
}
export function specialty(card,x,bank,run){
 const {run:m,code:id,example}=card,steps=[],r={};let signals={};
 if(card.rep==='original_specialty'){
   const keys=Object.keys(example);record(x,keys);
   for(const [k,v]of Object.entries(x))if(v!=null){
     check(typeof v===typeof example[k],'Tipo incorrecto en '+k+'.');
     if(typeof v==='string')check(/^[\p{L}\p{N}_.-]{1,48}$/u.test(v),'Usa un nombre breve en '+k+'.');
     if(typeof v==='number')integer(v,id==='O09'?-32:0,['O01','O02','O06','O09','O16'].includes(id)?32:1e6)
   }
   const missing=keys.filter(k=>x[k]==null);if(missing.length)return ask(missing);
   validate(id,x);
   for(const [label,key,args]of m.steps){
      const cfg=bank[key].run,a=args.map(v=>pick(v,x,r));
      const input=key.startsWith('base:')?Object.fromEntries(cfg.keys.map((k,i)=>[k,a[i]])):cfg.kind==='text'?a[0]:a.map(v=>typeof v==='boolean'?+v:v);
      const result=run(key,input);
      if(result.status!=='answer')return abstain('Falta un resultado de '+key+'.');
      r[label]=result.value;steps.push({label,key,value:result.value})
   }
   signals=original(id,x,r)
 }else{
   record(x,[...m.parameters,...m.steps.map(s=>s.name)]);
   const missing=[];
   for(const s of m.steps){
     const q=x[s.name];if(q==null){missing.push(s.name);continue}
     record(q,s.fields);for(const k of s.fields)if(q[k]==null)missing.push(s.name+'.'+k)
   }
   for(const k of m.parameters)if(x[k]==null)missing.push(k);else signals[k]=integer(x[k]);
   if(missing.length)return ask(missing);
   for(const s of m.steps){
     const q=x[s.name],key='ir:'+s.id;
     if(s.id==='IR-279')check(q.ancho>0&&q.longitud%q.ancho===0,'Hay bytes sobrantes.');
     if(s.id==='IR-206')check(q.espera+q.otras_pausas<=q.duracion,'Las pausas superan la duración.');
     if(s.id==='IR-353')check(Object.values(q).some(v=>v>0));
     if(s.id==='IR-354')check(q.muestreo>0);
     const result=run(key,q);if(result.status!=='answer')return abstain('No reconozco el caso de '+s.id+'.');
     signals[s.name]=projection(s.projection,result.value,s===m.steps.at(-1));
     steps.push({label:s.name,key,value:result.value})
   }
 }
 return {...foundation(m.policy,signals),steps,signals}
}
