import {caja27,contarArchivo27,desafiar27} from './ensayos27.mjs';
import {explorar27,compilarLey27,calcular27,validaLey27,formula27,proponer27,reserva27} from './hipotesis27.mjs';
export function validarPerfil27(a){
 if(!Array.isArray(a)||a.length>12||new Set(a.map(r=>r?.id)).size!==a.length||!a.every(r=>r&&Object.keys(r).length===2&&Number.isInteger(r.id)&&r.id>=1&&r.id<=999999&&validaLey27(r.ley)&&Array.from({length:49},(_,i)=>i-24).every(x=>calcular27(r.ley,x)===caja27(r.id)(x))))throw Error('No reconozco la memoria de ensayos. Conservé el perfil anterior.')
}
function cambiar(p,save,nueva){
 const antes=p.estrategias27;
 try{validarPerfil27(nueva);p.estrategias27=nueva;save();return true}
 catch{p.estrategias27=antes;return false}
}
function ejecutar(archivo,p,save,h,arg){
 if(arg==='windows'||arg==='vm'){h.ultimo='archivo';return contarArchivo27(archivo)}
 const a=p.estrategias27||[];
 const id=arg?Number(arg):((h.semilla??a.at(-1)?.id??72)%999999+1);
 if(!Number.isInteger(id)||id<1||id>999999)return 'Elige un número del 1 al 999999 o escribe /experimento windows.';
 const fn=caja27(id),anterior=a.find(m=>m.id===id)?.ley;
 h.ultimo='laboratorio';h.semilla=id;
 if(anterior){
  const coincide=Array.from({length:49},(_,i)=>i-24).every(x=>calcular27(anterior,x)===fn(x));
  if(coincide){
   h.ensayo={apta:true,ley:anterior,repetida:true,prueba:Array.from({length:49},(_,i)=>i-24).map(x=>({x,previsto:calcular27(anterior,x),real:fn(x)}))};
   return 'Reutilicé la regla '+id+' tras comprobar las 49 entradas del dominio. y = '+formula27(anterior)+'. Es una repetición del mismo simulador.'}
 }
 const e=explorar27(fn,anterior);
 h.ensayo=e;
 const resumen='Ensayo '+id+' · '+e.pares.length+' mediciones de búsqueda. '+(e.ciclos.length?'Al inicio quedaban '+e.ciclos[0].n+' hipótesis. Elegí '+e.ciclos.length+(e.ciclos.length===1?' entrada para separarlas. ':' entradas para separarlas. '):'');
 if(!e.apta)return resumen+'No conservo una regla por '+e.motivo+'.';
 const persist=p.topics.paused?'El aprendizaje está en pausa. No la guardé.':cambiar(p,save,[...a.filter(r=>r.id!==id).slice(-11),{id,ley:e.ley}])?'La añadí a la memoria de ensayos.':'No pude actualizar la memoria.';
 return resumen+'\n\nObtuve y = '+e.formula+'. Acerté '+e.aciertos+'/'+e.prueba.length+' valores reservados. Verifiqué las 49 entradas posibles. '+persist+'\n\nSolo la comprobé con enteros de −24 a 24 en esta simulación. Escribe /ciclos para revisar las predicciones.'
}
function indagar(pares,h){
 const r=proponer27(pares);
 h.muestras=pares;h.ultimo='indagar';
 if(!r.n)return 'Ninguna de mis combinaciones explica esos datos. Necesito otra familia de funciones o revisar las mediciones. No guardé una regla.';
 if(r.n===1)return 'La candidata más sencilla es y = '+formula27(r.mejor)+'. Coincide en '+pares.length+' puntos. Aún faltan mediciones independientes. No la guardé.';
 const x=r.proxima.x;
 return 'Tengo '+r.n+' explicaciones distintas en el intervalo. Por ejemplo, y = '+formula27(r.mejor)+' e y = '+formula27(r.segunda)+'.\n\nMediría x = '+x+'. Incluso en el peor caso quedarán '+r.proxima.peor+' posibilidades. Pásame el resultado con /muestra '+x+' seguido del valor observado.'
}
export function lab27(q,n,p,save,h,archivo,intencion){
 const a=p.estrategias27??[],[cmd,...args]=q.split(/\s+/),s=args.join(' ');
 if(cmd==='/sin-contador'||h.ultimo==='archivo'&&/\b(?:si quit|si falt|sin |elimina|quita|esconde|oculta|retira|tapas|prescind|borra un contador|compruebalo|ponla a prueba|si no (?:tuvi|tiene|hay))/.test(n)){
  h.ultimo='archivo';
  const k=cmd==='/sin-contador'?s.trim().toLowerCase():archivo.nombres.find(k=>n.split(' ').includes(k));
  return desafiar27(archivo,k)
 }
 if(h.ultimo==='archivo'&&/^(?:y )?(?:por que|como lo sabes|como llegaste a eso|como lo (?:comprobaste|hiciste)|como lo (?:verifico|pruebo)|es mas rapida|fue mas rapida|que (?:significa|demuestra))/.test(n))return 'Ajusté sumas en cuatro de cada cinco filas de la 129, comprobé el resto y congelé la fórmula antes de compararla con la 130. Son contadores de una misma ejecución. Para comparar velocidad necesitaría tiempos hasta el mismo hito con condiciones comparables.';
 if(cmd==='/experimento')return ejecutar(archivo,p,save,h,s.toLowerCase());
 if(!q.startsWith('/')&&!/\b(?:no|evita|sin guardar|cancel\w*|quieres|que es|como se|para que|si tu|ayer|cuando)\b/.test(n)&&/\b(?:haz|realiza|busca|averigua|experimenta|pon|lanza|deduce|descubre|descubrir|deducir|investiga|aprende|prueba|inventa|intenta|simula|demuestra|corre)\b/.test(n)&&(/\b(?:por tu cuenta|sola|sin (?:pistas|ayuda)|autonom[oa]|por ti misma)\b/.test(n)&&/\b(?:experimento|ensayo|patron|regla|formula|ley|hipotesis|funcion|experimenta)\b/.test(n)||intencion.clase==='experimento'&&/\b(?:funcion secreta|ley oculta|patron oculto|regla oculta|experimento numerico)\b/.test(n)))return ejecutar(archivo,p,save,h,/windows/.test(n)?'windows':'');
 if(cmd==='/estrategias')return a.length?a.map(r=>r.id+' · y = '+formula27(r.ley)).join('\n'):'Aún no tengo reglas de estos ensayos.';
 if(cmd==='/ciclos'||h.ultimo==='laboratorio'&&/^(?:por que|como lo hiciste|como llegaste a eso|como lo sabes|que probaste|muestrame los pasos|que descartaste)$/.test(n)){
  const e=h.ensayo;if(!e)return 'No hay una búsqueda nueva en este hilo. Usa /experimento con una semilla nueva.';
  if(e.repetida)return 'En esta repetición usé la regla almacenada. Verifiqué las 49 entradas del dominio (predicción/observación).\n\n'+e.prueba.map(v=>v.x+' → '+v.previsto+'/'+v.real).join(', ')+'. Para iniciar otra búsqueda escribe /experimento.';
  return ['Arranqué con '+e.pares.slice(0,3).map(([x,y])=>x+' → '+y).join(', ')+'.',...e.ciclos.map((c,i)=>(i+1)+'. Entre '+c.n+' opciones, probé y = '+c.hipotesis+'. Para x = '+c.x+' predije '+c.pronostico+' y observé '+c.observado+'. '+(c.refutada?'Descarté esa hipótesis.':'Siguió siendo posible.')),'Control independiente de la selección · '+(e.prueba.map(v=>v.x+' → '+v.previsto+'/'+v.real).join(', ')||'pendiente')+' (predicción/observación).'].join('\n')
 }
 if(cmd==='/codigo-regla'||h.ultimo==='laboratorio'&&/\b(?:escribe|dame|genera|muestra\w*|pasala|conviert\w*|codifica\w*)\b/.test(n)&&/\b(?:codigo|python|javascript)\b/.test(n)){
  const id=cmd==='/codigo-regla'?Number(args[0]):h.semilla,ley=a.find(r=>r.id===id)?.ley||(h.semilla===id&&h.ensayo?.apta?h.ensayo.ley:null);
  if(!ley)return 'Indica un ensayo validado con /codigo-regla 73 python o /codigo-regla 73 js.';
  return compilarLey27(ley,/\b(js|javascript)\b/.test(n)?'js':'python')
 }
 if(cmd==='/aplica-regla'||cmd==='/contrasta-regla'||cmd==='/olvida-regla'){
  const r=a.find(i=>i.id===Number(args[0]));if(!r)return 'No tengo ese ensayo. Consulta /estrategias.';
  if(cmd==='/olvida-regla'){
   if(!cambiar(p,save,a.filter(i=>i!==r)))return 'No pude guardar el cambio.';
   if(h.semilla===r.id)h.ensayo=null;
   return 'Quité la regla '+r.id+'.'
  }
  const x=Number(args[1]),y=Number(args[2]);
  if(!Number.isInteger(x)||Math.abs(x)>24)return 'Necesito una entrada entera de −24 a 24.';
  const v=calcular27(r.ley,x);
  if(cmd==='/aplica-regla')return 'Para x = '+x+' predigo '+v+' con la regla del ensayo '+r.id+'.';
  if(!Number.isSafeInteger(y))return 'Indica semilla, entrada y resultado observado.';
  if(v===y)return 'Coincide con la predicción '+v+'.';
  if(p.topics.paused)return 'El dato contradice mi predicción de '+v+'. El aprendizaje está en pausa, así que no cambié el perfil.';
  if(!cambiar(p,save,a.filter(i=>i!==r)))return 'No pude retirar la regla.';
  if(h.semilla===r.id)h.ensayo=null;
  return 'Predije '+v+' y reportaste '+y+'. Retiré la regla '+r.id+' de la memoria.'
 }
 if(cmd==='/indaga'||cmd==='/muestra'){
  try{
   if(cmd==='/indaga')return indagar(JSON.parse(s),h);
   if(!h.muestras)return 'Primero usa /indaga con al menos tres pares de datos.';
   if(args.length!==2)throw Error('dos');
   return indagar([...h.muestras,args.map(Number)],h)
  }catch{return 'Usa /indaga [[0,1],[1,3],[2,5]] y luego /muestra 4 9. Necesito entradas enteras distintas de −24 a 24 y salidas enteras de −100000 a 100000.'}
 }
 return null
}
