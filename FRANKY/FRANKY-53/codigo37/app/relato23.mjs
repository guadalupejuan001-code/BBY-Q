import {bajo23} from './intencion23.mjs';
import {cap23,limpio23,clave23,fin23,alternar23} from './hilo23.mjs';

function campos(s){
 const persona=s.match(/\bcon ((?:mi (?:[\p{L}]+)(?: [A-ZÁÉÍÓÚÑ][\p{L}]+)?)|[\p{L}]+)/u);
 const fecha=s.match(/\b(ayer|hoy|anteayer|anoche|ma[ñn]ana|el (?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)|esta (?:ma[ñn]ana|tarde|noche)|la semana pasada)\b/i);
 const lugar=s.match(/(?:^|\s)(?:en|al|hacia|a la) ((?:(?:el|la|mi|los|las) )?[\p{L}]+(?: de [\p{L}]+)?)(?=$|\s|[.,])/iu);
 const causa=s.match(/(?:porque|debido a que|ya que) (.+)/i);
 const cantidad=s.match(/(?:\d+|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) veces?/i);
 return {quien:persona?.[1],cuando:fecha?.[1],donde:lugar?(lugar[0].trim().startsWith('al ')?'el ':lugar[0].trim().startsWith('a la ')?'la ':'')+lugar[1]:undefined,razon:causa?.[1],veces:cantidad?.[0]}
}
export function preguntaRelato23(f,t){
 const k=/^con quien|^quien (?:estaba|vino|fue conmigo|iba|me acompa|me ayudo)/.test(t)?'quien':/^(?:a |en )?donde|^en que lugar/.test(t)?'donde':/^(?:cuando |que dia|a que hora)/.test(t)?'cuando':/^cuantas veces/.test(t)?'veces':/^por que (?:fui|fuimos|lo hice|me fui)/.test(t)?'razon':'';
 if(!k||/^(?:donde (?:esta|queda)|cuando (?:nacio|empieza)|quien fue [a-z]+ [a-z]+)/.test(t))return null;
 const datos=f.datos.filter(x=>campos(x)[k]);
 const tokens=t.split(' ').filter(x=>x.length>3&&!/^(?:quien|cuando|donde|veces|cuantas|estaba|acompaño)$/.test(x));
 const dato=datos.filter(x=>tokens.some(w=>bajo23(x).split(' ').includes(w))).at(-1)||datos.at(-1);
 if(!dato)return {quien:'No me has dicho quién te acompañó.',donde:'No mencionaste el lugar.',cuando:'No tengo la fecha en este relato.',veces:'No mencionaste cuántas veces.',razon:'Me falta el motivo. ¿Por qué lo hiciste?'}[k];
 return fin23(cap23(({quien:'con ',donde:'en ',cuando:'',razon:'porque ',veces:''})[k]+campos(dato)[k].replace(/^mi /i,'tu ')))
}
export function reparar23(f,raw){
 const x=limpio23(raw).replace(/^(?:(?:no|perd[oó]n|correcci[oó]n|en realidad|me equivoqu[eé]|espera|quise decir|dije mal|m[aá]s bien)[, ]+)+/i,'').replace(/^(?:quise decir |quer[ií]a decir |dije |fue |era |me refer[ií]a a |con )/i,'');
 const m=x.match(/^(.+?),?\s+(?:y )?no (?:con )?(.+)$/i);
 const bien=limpio23(m?m[1]:x),mal=m?limpio23(m[2]):'';
 if(!bien||bien.length>80||/^(eso|me|te|era|es|entiendo|yo|quiero|lo|fue|se|gracias)\b/.test(bajo23(bien)))return null;
 const tipo=/^(?:mi |mis )/.test(bajo23(bien))?'quien':/^(?:en |al )/.test(bajo23(bien))?'donde':campos(bien).cuando?'cuando':campos(bien).veces?'veces':/^[A-ZÁÉÍÓÚÑ][\p{L}]+$/u.test(bien)?'quien':null;
 for(let j=f.datos.length-1;j>=0;j--){
  const frase=f.datos[j],frag=mal||(tipo&&campos(frase)[tipo]);
  if(!frag)continue;
  const i=frase.toLowerCase().indexOf(frag.toLowerCase());
  if(i<0)continue;
  const valor=bien.replace(/^(?:en |al )/i,'');
  f.datos[j]=frase.slice(0,i)+valor+frase.slice(i+frag.length);
  if(f.titulo===frase){f.titulo=f.datos[j];f.clave=clave23(f.titulo)}
  return 'Entendido. Ahora lo tengo así, «'+f.datos[j]+'».'
 }
 return null
}
export function reaccion23(h,f,t){
 if(/(?:descompuso|rompio|no (?:funcion|sirv)|salio mal|fallo|perdi|se cayo|se salio|se trabo|se apago|se arruino|no salio)/.test(t)){
  f.tropiezo=true;
  return h.escucha?'Qué coraje, y justo cuando lo estabas intentando.':/veces/.test(t)?'Uf, y encima se repitió. ¿Pasó en el mismo momento cada vez?':'Qué coraje. ¿Alcanzaste a ver qué pasó justo antes?'
 }
 if(/(?:porque|es que) /.test(t)&&f.sentir)return 'Ahora entiendo mejor qué te hizo sentir así.'+(h.escucha?'':' ¿Qué fue lo que más te pesó?');
 if(h.escucha&&/pelee|discuti|nos peleamos/.test(t))return 'Una pelea con alguien que te importa puede dejarte dándole vueltas a todo.';
 if(h.escucha&&/dejo de hablar|no me habla|no responde/.test(t))return 'Y con ese silencio te quedas sin saber qué está pensando la otra persona.';
 if(h.escucha&&t==='no se por que')return 'Esa incertidumbre también pesa.';
 if(h.escucha)return alternar23(h,['Te sigo.','Aquí estoy, te leo.','Tómate tu tiempo.','Adelante, no te interrumpo.']);
 if(/(?:proba(?:mos|ron|ste)|la probe|lo probe|lo estrene|la estrene)/.test(t))return '¿Y qué tal salió la prueba?';
 if(/(?:me dijo|me conto|me escribio)/.test(t))return '¿Cómo te cayó lo que te dijo?';
 if(/(?:arregle|funciono|se resolvio|salio bien)/.test(t))return f.tropiezo?'¡Qué alivio! ¿Qué fue lo que hizo la diferencia?':'¡Qué bien! ¿Quedó como te lo imaginabas?';
 if(/(?:compre|regalaron|consegui)/.test(t))return '¿Qué fue lo que más te gustó?';
 if(/(?:hice|arme|construi|pinte|prepare|escribi|dibuje|fabricamos|terminamos|termine)/.test(t))return campos(f.datos.at(-1)).quien?'¿Cómo se repartieron el trabajo?':'¿Cómo te quedó?';
 if(/(?:fui|viaje|llegue|sali|fuimos|visitamos)/.test(t))return '¿Qué fue lo que más se te quedó de esa salida?';
 if(/(?:mañana|quiero|pienso|voy a)/.test(t))return '¿Qué te gustaría que pasara?';
 return alternar23(h,['¿Y qué pasó después?','Te sigo.','¿Cómo te cayó eso?','¿Y tú qué hiciste?'])
}
export function consejo23(f,a){
 if(!f)return 'Me falta saber de qué situación hablamos. ¿Qué pasó?';
 const k=bajo23(f.datos.join(' '));
 if(a==='razon'&&f.razon)return f.razon;
 if(f.tipo==='decision'){
  const [uno,dos]=f.opciones;
  f.razon='Porque '+(f.motivo?'dijiste que te importa '+f.motivo:'una opción puede gustarte más y la otra ser más fácil de llevar a cabo')+'. Probar algo pequeño te deja cambiar de opinión a tiempo.';
  if(a==='ejemplo')return 'Por ejemplo, dedica un rato a '+uno+' y otro a '+dos+'. Fíjate a cuál volverías mañana sin que nadie te lo pidiera.';
  if(a==='corto')return f.elegida?'Te inclinaste por '+f.elegida+'.':'Prueba ambas opciones a pequeña escala.';
  if(f.elegida)return 'Ya te inclinas por '+f.elegida+'. Yo empezaría con una prueba pequeña antes de comprometerme del todo.';
  return 'Entre '+uno+' y '+dos+', empezaría por la que puedas probar hoy con menos compromiso.'+(f.motivo?' Así puedes comparar las dos con el mismo criterio, '+f.motivo+'.':' ¿Qué te pesa más al elegir?')
 }
 if(f.tipo==='idea'){
  if(/juego/.test(k)&&/juegue|jugar|herman|amig/.test(k)){
   f.razon='Porque puedes descubrir en unos minutos si los dos se divierten antes de dedicar tiempo a los gráficos.';
   return 'Si la idea es jugar juntos, probaría una mecánica en la que uno tenga que ayudar al otro. Por ejemplo, uno ve el mapa y el otro mueve al personaje.'
  }
  f.razon='Porque una idea puede sonar convincente y aun así fallar justo en la situación que te interesa.';
  return 'De tu idea «'+f.titulo+'» me interesa qué cambiaría si funcionara. Yo empezaría por un caso donde tu propuesta y la forma actual den resultados distintos.'
 }
 if(/(?:amig|herman|pareja|novi|primo|prima|mama|papa)/.test(k)&&/(?:pelea|pelee|discut|enoj|molest|mensaje|no me habla|dejo de hablar|ignoro)/.test(k)){
  f.razon='Porque abrir con una acusación puede hacer que la otra persona se defienda antes de entender qué te dolió.';
  return a==='ejemplo'?'Yo diría «Me quedé pensando en lo que pasó. ¿Podemos hablar cuando tengas un rato?».':'Yo empezaría por decir qué te dolió sin dar por hecho lo que la otra persona quiso hacer. Después le daría espacio para explicarse.'
 }
 if(f.tropiezo||/(?:fall|error|no (?:me )?sale|no pude|no funciona)/.test(k)){
  f.razon='Porque si cambias varias cosas al mismo tiempo, luego cuesta saber cuál marcó la diferencia.';
  return 'Primero compararía el último intento que salió bien con el primero que falló. ¿Qué cambió entre los dos?'
 }
 if(/(?:cansad|agotad|desvel|dormi poco)/.test(k)){
  f.razon='Porque con cansancio cuesta más separar lo importante de lo que puede esperar.';
  return 'Hoy bajaría un poco el ritmo. Elegiría solo lo que de verdad tenga que quedar listo y dejaría lo demás para cuando hayas descansado.'
 }
 if(f.sentir){
  f.razon='Porque cuando se mezclan lo que pasó y lo que tememos que signifique, todo puede parecer más difícil de resolver.';
  return 'Yo separaría lo que pasó de lo que temes que pase después. ¿Qué parte de eso te preocupa más ahora?'
 }
 const punto=f.datos.at(-1)||f.titulo;
 f.razon='Porque todavía me falta saber qué resultado esperabas. No quiero poner palabras en tu boca.';
 return a==='opinion'?'Lo que me llama la atención es «'+punto+'». ¿Era eso lo que esperabas que pasara?':'Sobre «'+punto+'», ¿qué te gustaría conseguir ahora?'
}
