const letras=['cero','un','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciseis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidos','veintitres','veinticuatro','veinticinco','veintiseis','veintisiete','veintiocho','veintinueve'];
const numeros={...Object.fromEntries(letras.map((n,i)=>[n,i])),una:1,uno:1,media:.5,medio:.5,treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90,cien:100};
const valor=v=>Object.hasOwn(numeros,v)?numeros[v]:Number(v.replace(",","."));
const exp='(?:\\d+(?:[.,]\\d+)?|'+Object.keys(numeros).join('|')+')';
const duracion=new RegExp('\\b('+exp+')\\s*(horas?|hrs?|h|minutos?|mins?|m|segundos?|segs?|s)\\b(?: y (media|medio|cuarto|tres cuartos)\\b)?','g');
function cantidad(n){
 n=n.replace(/(?:un |1 )?cuarto de hora/g,'15 min').replace(/tres cuartos de hora/g,'45 min').replace(/(\b(?:treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)) y (\w+)/g,(m,a,b)=>valor(b)<10?String(valor(a)+valor(b)):m).replace(/(\d)h(\d{1,2})\b/g,'$1 h $2 min');
 const a=[...n.matchAll(duracion)];
 if(!a.length)return null;
 let y=0,tipos=new Set();
 for(const r of a){
  const k=r[2][0],escala=k==='h'?3600:k==='m'?60:1;
  if(tipos.has(k))return {otro:true};
  tipos.add(k);
  y+=escala*(valor(r[1])+(r[3]?r[3]==='cuarto'?.25:r[3]==='tres cuartos'?.75:.5:0))
 }
 return Number.isFinite(y)&&y<=31536000?{y}:null
}
export function tiempo27(x){
 x=Math.round(x);
 const h=Math.floor(x/3600),m=Math.floor(x%3600/60),s=x%60;
 return [h===1?'una hora':h?h+' horas':'',m===1?'un minuto':m?m+' minutos':'',s===1?'un segundo':s?s+' segundos':''].filter(Boolean).join(' y ')||'0 minutos'
}
function nombreActual(p,estado){return estado.nick||p.dialogo23?.find(a=>a.tipo==='nombre')?.v}
export function memoriaTurno27(q,n,p,estado,h,intencion){
 const {clase,margen}=intencion;
 if(/^(?:y |entonces |dime |ahora )*como (?:te (?:vas a |piensas |quieres |debes )?(?:referir(?:as)?|dirigir(?:as)?) a mi|(?:piensas |vas a |quieres |debes |puedes )?(?:dirigirte|referirte) a mi|me (?:vas a |piensas |quieres |debes |puedes )?(?:llamar|nombrar|llamaras|nombraras))(?: ahora| en adelante| de ahora en adelante| aqui)?$/.test(n)){
  const v=nombreActual(p,estado);return v?'Te llamaré '+v+'.':'¿Qué nombre prefieres que use?'
 }
 const nombre=/\b(?:como (?:me (?:dices|llamas|nombras|dec[ií]as|llamabas)|(?:vas a |debes |quieres |puedes |te pedi que )?(?:llamarme|me llamaras|me dijeras|dirigirte a mi))|(?:mi |que |cual |con que )(?:nombre|alias|apodo|sobrenombre)|nombre (?:elegi|me diste|te di))\b/.test(n);
 if(/^como me (?:dices|llamas|nombras)\b/.test(n)&&/\b(?:no (?:me |te )?|sin )/.test(n)&&!nombreActual(p,estado))return 'Aún no sé cómo llamarte. ¿Qué nombre prefieres?';
 if(nombre&&!/\b(?:olvida|olvidate|quita|cambia|guarda|borra|no |prefiero|aprende|es mi nombre real)\b/.test(n)&&(/^(como me dices|como me llamas|y como me dices|como me nombras)/.test(n)||/\b(?:como|que|cual|cual era|con que|dime|recuerdas|sabes|repite)\b/.test(n)&&clase==='nombre')){
  const a=nombreActual(p,estado);return a?'Te llamo '+a+'.':'Todavía no sé cómo llamarte. ¿Qué nombre prefieres?'
 }
 if(n==='olvida mi tiempo'||n==='olvida el plazo'||n==='borra mi tiempo'){h.tiempo=null;return 'Olvidé el tiempo disponible.'}
 const reemplazo=q.match(/^(?:no (?:me |nos )?(?:queda[n]?|tengo|son|eran|ten[ií]a)|no dispongo de)[^,;.]+[,;.] *(?:(?:me |nos )?quedan?|(?:tengo|son|eran|dispongo de)|sino(?: que)?(?: me quedan?)?) +(.+)$/i);
 if(reemplazo&&cantidad(reemplazo[1].toLowerCase())){q='Tengo '+reemplazo[1];n='tengo'}
 const raw=q.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
 const t=cantidad(raw);
 if(t&&/\bsi (?:ahora |yo )?(?:gastara|gastase|gasto|usara|uso|dedicara|dedico|invirtiera|invierto|descontara|descuento|consumiera|consumo|pasaran|pasan|empleara|empleo|perdiera|pierdo|tardara|tardo|ganara|sumara|agregara)\b/.test(n)){
  if(!h.tiempo)return '¿Cuánto tiempo tienes antes de ese supuesto?';
  const previo=h.tiempo.resto,saldo=previo+(/ganara|sumara|agregara/.test(n)?t.y:-t.y);
  return 'En ese supuesto '+(saldo<0?'faltarían '+tiempo27(-saldo):'quedarían '+tiempo27(saldo)) + ' ('+(saldo/60)+' min). Mantengo el saldo real de '+tiempo27(previo)+'.'
 }
 const gastar=/\b(?:gaste|gastamos|pasaron|paso|ha pasado|han pasado|he gastado|consumi|dedique|descuenta|resta|quita|emplee|tarde|se (?:me |nos )?fueron|he usado|use|llevo|perdi|transcurrieron)\b/.test(n);
 const sumar=/\b(?:suma|agrega|anade|gan[ea]|regalaron|dan|dieron|ampliaron|extiende)\b/.test(n)&&/\b(?:mas|extra|plazo|tiempo|agrega|suma|anade|extiende)\b/.test(n);
 const esLimite=/\b(?:tengo|tenia|tenemos|cuento con|dispon[eg]|dispongo|disponemos|me qued[aan]+|nos qued[aan]+|me sobran?|puedo dedicarle|mi limite|el plazo|solo hay|nomas hay|tiempo disponible|me dieron|traigo|me quedan|tendre|me das)\b/.test(n);
 const corregir=/^(?:perdon|me equivoque|corrijo|correccion|en realidad|no eran|eran|mejor|quise decir|rectifico|ahora son|no son|son )/.test(n);
 const saldo=/\b(?:tiempo|rato|plazo|duracion|minutos?|horas?|margen|limite|disponia|reloj)\b/.test(n);
 const pregunta=/\b(?:cuant[oa]s?|cual|que|dime|recuerdas|recuerdame|quedaba|me queda|disponia)\b/.test(n);
 const tiene=!!h.tiempo;
 if(t&&(gastar||sumar||esLimite||tiene&&corregir||clase==='disponible'&&margen>.19&&/\b(libres?|disponibles?|dedicar|apenas|nomas|solo)\b/.test(n))&&!/\b(?:hace|si tuviera|si tengo|y si |no tengo|no guardes|no quiero|no me quedan?|no te dije|le quedan|tarda|dura|demora|dormi|por (?:hora|minuto)|cada|reunion|clase de)\b/.test(n)&&!/\d\s*m\b/.test(raw.replace(/\d+\s*h\s*\d+\s*m/g,''))){
  if(t.otro||/\b(?:\d+|una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) (?:o|a) (?:\d+|una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\b/.test(n))return 'Mencionaste más de una duración. ¿Cuánto tiempo tomo como disponible?';
  if(gastar||sumar){
   if(!tiene)return '¿De cuánto tiempo partimos?';
   const resto=h.tiempo.resto+(sumar?t.y:-t.y);
   h.tiempo.resto=resto;h.ultimo='tiempo';
   return resto<0?'Superaste el plazo por '+tiempo27(-resto)+'.':resto===0?'Agotaste el plazo. Te quedan 0 minutos.':(tiempo27(resto).startsWith('un')?'Te queda ':'Te quedan ')+tiempo27(resto)+'.'
  }
  h.tiempo={inicial:t.y,resto:t.y};h.ultimo='tiempo';
  return (corregir?'Corrijo el plazo a ':'Cuentas con ')+tiempo27(t.y)+'. ¿Qué quieres terminar en ese tiempo?'
 }
 if(!t&&pregunta&&(saldo&&(/(?:dije|habia|te di|te mencione|me qued|tenia|tengo|puedo dedicarle|dispongo|disponia|sobr|recuerda|mi plazo|mi limite|mi margen)/.test(n)||clase==='saldo'&&tiene)||tiene&&h.ultimo==='tiempo'&&/^(?:dime |y )?(?:cuanto (?:queda|falta|me queda|me sobra|puedo dedicarle|dije al principio|dije que tenia(?: inicialmente| al inicio| antes)?|quedaba|era al principio)|cuanto era|recuerdas cuanto)(?: ahora)?$/.test(n))){
  if(!tiene)return 'No tengo un plazo en este hilo. ¿Con cuánto tiempo cuentas?';
  const {inicial,resto}=h.tiempo;
  if(/cuantos minutos/.test(n)&&resto>=0&&!/al inicio|al principio|tenia|dije/.test(n))return 'Dispones de '+(+(resto/60).toFixed(3))+' minutos.';
  return /(?:al inicio|al principio|original|inicialmente|tenia|dije|partimos)/.test(n)?'Dijiste que tenías '+tiempo27(inicial)+'.'+(inicial===resto?'':resto>=0?' Ahora quedan '+tiempo27(resto)+'.':' Ya venció el plazo.'):resto<0?'Te pasaste por '+tiempo27(-resto)+'.':'Tu margen actual es de '+tiempo27(resto)+'.'
 }
 return null
}
export function esComparacion27(n,clase){
 const rap=/\b(?:tarda|tardan|tiempo|demora|latencia|duracion|rapidez|velocidad|rapido|rapida|veloz|rendimiento|deprisa|lento|agil|acelera|rinde)\b/.test(n);
 const ac=/\b(?:precision|exactitud|aciertos?|correct[oa]s?|calidad|fall[ao]s?|errores?|acierta|equivoca|fiabilidad|fiable|precis[ao]|resultado|fidelidad|equivocarse)\b/.test(n);
 return rap&&ac&&(/\b(?:compar\w*|medir|mide|mediria|probar|verific\w*|contrasta\w*|cotej\w*|version\w*|distingu\w*|impl\w*|evalu\w*|entre|pero|dos|mas)\b/.test(n)||clase==='evaluar')||clase==='evaluar'&&/\bdos (?:versiones|implementaciones|metodos|rutinas|programas|algoritmos|modelos|ediciones)\b/.test(n)
}
export function plan27(tema,fase,tiempo){
 const vm=/windows|arranque|apk/.test(tema),imagen=/imagen|foto|vision|clasifica/.test(tema);
 const conjunto=vm?'la misma ISO, una copia idéntica del disco inicial y el mismo teléfono':imagen?'el mismo conjunto de imágenes con etiquetas revisadas':'las mismas entradas, incluyendo un caso pequeño, uno grande y uno límite';
 const referencia=vm?'verifica el mismo hito de arranque y el estado esperado del disco':imagen?'cuenta los aciertos frente a las etiquetas, también por clase':'compara cada salida con la referencia conocida y cuenta los aciertos sobre el total';
 if(fase==='breve')return 'Usa '+conjunto+'. Compara la mediana del tiempo por separado de la exactitud. Para esta última, '+referencia+'.';
 if(fase==='limite')return 'Si A corre primero siempre, la caché o el calentamiento del equipo pueden favorecer a B. Alterna el orden y revisa los casos que fallan. Una mediana menor no compensa una salida incorrecta si exiges exactitud total.';
 return 'Prueba A y B con '+conjunto+'.'+(tiempo!=null?' Tu presupuesto es de '+tiempo27(Math.max(tiempo,0))+'.':'')+'\n\n1. Tiempo. '+(vm?'Restaura el disco antes de cada corrida. ':'Calienta ambas versiones. ')+'Alterna A/B y B/A, repite al menos cinco veces si cabe en el plazo y calcula la mediana en '+(vm?'segundos hasta el mismo hito':'milisegundos')+'.\n2. Exactitud. En otra columna, '+referencia+'. Anota qué casos fallaron.\n\nFija antes el máximo de errores aceptable. Si las dos versiones lo cumplen, elige la más rápida. Si no tienes una referencia, la coincidencia entre A y B por sí sola no demuestra que sean correctas.'
}
export function medirAB27(literal){
 let d;
 try{d=JSON.parse(literal)}catch{}
 const modelo='Ejemplo para /medir {"A":[9,11,10],"B":[7,5,6],"ref":[1,2],"a":[1,2],"b":[1,3]}';
 const vector=(x,n)=>Array.isArray(x)&&x.length>=n&&x.length<=60&&x.every(v=>Number.isFinite(v)&&Math.abs(v)<1e12);
 if(!d||![d.A,d.B].every(x=>vector(x,3)&&x.every(v=>v>0))||d.A.length!==d.B.length||![d.ref,d.a,d.b].every(x=>vector(x,1)&&x.length===d.ref?.length)||d.tolerancia!==undefined&&(!Number.isFinite(d.tolerancia)||d.tolerancia<0))return modelo;
 const med=x=>{const a=[...x].sort((u,v)=>u-v),k=Math.floor(x.length/2);return(a[k]+a[a.length-1-k])/2};
 const aciertos=x=>x.filter((v,i)=>Math.abs(v-d.ref[i])<=(d.tolerancia??0)).length;
 const A=med(d.A),B=med(d.B),a=aciertos(d.a),b=aciertos(d.b),n=d.ref.length;
 const rot=(k,v,r)=>k+' · mediana '+v+' ms · '+r+'/'+n+' aciertos.';
 const clave=a<n&&b<n?'Ninguna cumple la exactitud exigida.':a===b&&A===B?'Empate en las dos medidas.':'Elijo '+(a>b||a===b&&A<B?'A':'B')+' exigiendo acertar todos los casos.';
 return rot('A',A,a)+'\n'+rot('B',B,b)+'\n'+clave+' Tolerancia absoluta '+(d.tolerancia??0)+'.'
}
