import {relaciones27} from './relaciones27.mjs';
import {normal27,intencion27} from './selector27.mjs';
import {memoriaTurno27,esComparacion27,plan27,medirAB27} from './charlar27.mjs';
import {concepto27,dominios27,explicar27,contexto27} from './explicar27.mjs';
import {puente27} from './puente27.mjs';
import {lab27} from './lab27.mjs';
export const guia27='Edición 27 · /taller27 para abrir las ideas nuevas.\nPrueba «Tengo dos horas», «Gasté media hora» y «¿Cuánto queda?».\n«Explica la abstracción con una bicicleta», «Y en programación», «¿Dónde falla?».\n/puente Panel de 3 m por 4 m a 2 m²/min. ¿Cuánto tarda?\n/medir {"A":[9,11,10],"B":[7,5,6],"ref":[1,2],"a":[1,2],"b":[1,3]}\n/experimento 73 · /ciclos · /codigo-regla 73 python · /estrategias · /aplica-regla 73 4\n/contrasta-regla 73 4 -10 · Un resultado distinto retira la regla. Usa /olvida-regla 73 para quitarla.\n/experimento windows · /sin-contador reuse · /indaga [[0,1],[1,3],[2,5]] · /muestra 4 9\n/contexto para enseñarme un caso durante esta charla. Los ensayos conservan hasta 12 reglas validadas, salvo en pausa.';
const plantilla='Usa ocho campos separados por |, por ejemplo\n/contexto la pecera | mantener el nivel | el volumen y el flujo | el color de la tapa | regular la entrada | la altura del agua | el nivel deseado | puede haber evaporación';
export function mente27(modelo,archivo){
 let h;
 function reset(){h={ultimo:null,tiempo:null,extras:[],concepto:null,ds:[],salto:0}}
 reset();
 function turno(q,p,estado,save){
  q=q.trim();
  if(q==='/nuevo'||q==='/reiniciar-temas confirmar'){reset();return null}
  if(q==='/taller27')return guia27;
  if(q.startsWith('/')&&!/^\/(?:experimento|codigo-regla|sin-contador|ciclos|estrategias|aplica-regla|contrasta-regla|olvida-regla|indaga|muestra|puente|medir|contexto)(?: |$)/.test(q)){if(!/^\/(?:pausa|reanuda|estado|ayuda)$/.test(q))h.ultimo=null;return null}
  if(q.length>600)return 'Usa un máximo de 600 caracteres para este ejercicio.';
  const n=normal27(q);
  if(/^(?:cambiemos de tema|otra cosa|hablemos de otra cosa|olvida este tema|dejemos eso|ya basta|pasemos a otro tema)$/.test(n)){h.ultimo=null;h.ds=[];h.concepto=null;h.puente=null;return null}
  if(!q.startsWith('/')&&(/^(?:si te digo |cuando te diga |no quiero que |no aprendas|no guardes|solo (?:escuchame|quiero que me escuches)|quiero que me escuches|cu[ae]ndo estoy |recuerda que |acuerdate de |en casa le |para mi |olvida mi nombre|llamame |mejor llamame |me llamo |ponme de nombre |guarda |pausa el |reanuda el |aprende que |no hagas )/.test(n)||estado.hilo23?.escucha))return null;
  const intent=intencion27(modelo,q),{clase,margen}=intent;
  const respuesta=lab27(q,n,p,save,h,archivo,intent);
  if(respuesta!==null)return respuesta;
  if(/^\/medir(?: |$)/.test(q))return medirAB27(q.slice(6).trim());
  if(/^\/contexto(?: |$)/.test(q)){
   if(p.topics.paused)return 'El aprendizaje está en pausa.';
   const d=contexto27(q.slice(9).trim());if(!d)return plantilla;
   h.extras=[d,...h.extras.filter(t=>t.nombre!==d.nombre)].slice(0,8);
   h.ultimo='explica';h.ds=[d];h.concepto=concepto27('abstraccion');
   return 'Usaré '+d.nombre+' en este hilo. '+explicar27(h.concepto,h.ds)
  }
  // Da prioridad al cálculo especializado cuando el dato es por ciclo, por banco o por trabajador.
  if(!q.startsWith('/')&&/\d/.test(q)&&/\b(?:ciclos?|por banco|vias|contenedores|capa comun|eventos|trabajadores|consumidores|fallos de pagina|direccion virtual|bits de indice|bloques de cache|paginas virtuales|bits de etiqueta)\b/.test(n)){h.ultimo=null;return null}
  const directo=q.startsWith('/puente'),b=puente27(directo?q.slice(7):q,h.ultimo==='puente'?h.puente:null,directo);
  if(b){h.puente=b.recuerdo||h.puente;h.ultimo='puente';return b.texto}
  if(directo)return 'Prueba /puente 800 x 600 px, 3 B/px y 120 kB/s. ¿Cuánto tarda?';
  if(q.startsWith('/'))return null;
  const r=relaciones27(q,n,h,estado,p.topics.paused);if(r!==null)return r;
  const m=memoriaTurno27(q,n,p,estado,h,intent);
  if(m!==null)return m;
  const modo=/^(?:y |pero )?(?:mas (?:corto|breve|facil|simple)|en (?:corto|pocas palabras|una (?:frase|linea|oracion))|resum\w*|dilo (?:mas |en )?(?:corto|facil|simple)|breve)|(?:muy largo|simplifica)/.test(n)||clase==='sintesis'&&margen>.32&&n.length<36?'breve':
  /^(?:y |pero )?(?:por que|donde falla|como falla|que puede salir mal|que podria salir mal|cuando (?:no |dejaria)|cual es el limite|que limite|y si falla|que lo refuta|como lo (?:pruebo|compruebo|demuestras))/.test(n)||clase==='razon'&&margen>.33?'limite':'normal';
  const c=concepto27(n),ds=dominios27(n,h.extras);
  if(!/^(?:no |evita |sin )/.test(n)&&esComparacion27(n,clase)){
   h.ultimo='comparar';h.tema=n;
   return plan27(n,modo,h.tiempo?.resto)
  }
  if(h.ultimo==='explica'&&h.ds.length&&/^(?:que (?:pasaria|pasa|sucede) si|y si |que cambiaria si)/.test(n)){
   const d=h.ds.at(-1);
   return 'Lo probaría en '+d.nombre+'. Mantén constante '+d.fijo+', cambia solo la condición que propones y observa '+d.medida+'. Es relevante que '+d.riesgo+'. Sin dos mediciones no puedo cuantificar el efecto.'
  }
  if(h.ultimo==='comparar'&&!c&&(modo!=='normal'||clase==='procedimiento'||/\b(?:mide|medir|ambas|prueba|ejemplo|cifras|pasos|concret\w+|plan|protocolo|por separado|hazlo|metodo)\b/.test(n))){
   if(modo==='normal')return 'Un ejemplo de registro para cada entrada sería este.\n\nA · 10, 12 y 9 ms. Mediana de 10 ms y 3 de 3 aciertos.\nB · 7, 6 y 5 ms. Mediana de 6 ms y 2 de 3 aciertos.\n\nB tarda menos. Si necesitas todas las respuestas correctas, elige A. Son cifras ilustrativas. '+plan27(h.tema,'breve')+' Usa /medir con tus datos para calcularlo.';
   return plan27(h.tema,modo,h.tiempo?.resto)
  }
  const pedir=/\b(?:explica\w*|hablame de|describe|que (?:es|significa|entiendes|seria|quiere decir)|define\w*|ensen\w*|ayudame a entender|entiendo|como (?:es|sirve|funciona|se |us\w*|aplic\w*)|aplica\w*|ejemplo|usa|lleva\w*|pasa\w*|conecta\w*|aterriza\w*|entender|imagina|relaciona\w*|traduc\w*|analog\w*)\b/.test(n);
  const seguir=h.ultimo==='explica'&&h.concepto;
  if(seguir&&!c&&!ds.length&&/^(?:y |ahora |pero |prueba |intentemos |hazlo |lo mismo |intentalo )*(?:en|con|para|usando) (?:otra? |otro |un |una |el |la |mi )/.test(n)&&!/(?:otro ejemplo|otra analogia|una frase|una linea|un ejemplo|una oracion|otro caso|otro campo|otras palabras|un caso cotidiano)/.test(n))return 'Me faltan datos sobre ese caso para explicar '+h.concepto[1]+'. ¿Qué resultado te interesa y qué podrías medir? Puedes describírmelo con /contexto.';
  if(c&&(pedir||clase==='concepto'&&margen>.15&&n.length<72||seguir&&/^y /.test(n)||n===normal27(c[1]))||seguir&&(modo!=='normal'||pedir||/^(?:y |ahora )?(?:en|con|para) (?:una? |el |la |mi )/.test(n)||ds.length&&(/^(?:y|ahora|otra|otro|con|en|para|a |desde|cambia|pero|el |la |lo |una? )/.test(n)||clase==='traslado'||n.length<25))){
   const anterior=seguir?h.ds.at(-1):null;
   let idea=c||h.concepto;
   if(seguir&&c?.[1]==='analogía'&&!/que es|define/.test(n))idea=h.concepto;
   const cambio=idea!==h.concepto;
   const traslado=/\b(?:ejemplo|analogia|lleva\w*|pasa\w*|aterriza\w*|aplic\w*|otro (?:campo|caso)|como seria)\b/.test(n);
   const desconocido=seguir&&!c&&modo==='normal'&&!ds.length&&/\b(?:con (?:una? |la |el )?|en (?:una? |la |el )?|de (?:una? |la |el )?|a (?:una? |la |el )?)\w{3,}$/.test(n)&&!/ejemplo|palabras|linea|frase|oracion|otro campo|este caso|vida diaria/.test(n);
   if(desconocido)return 'Me faltan datos sobre ese caso. ¿Qué quieres conseguir y qué podrías medir? Con /contexto puedes darme esos detalles.';
   let casos=ds;
   if(ds.length===1&&anterior&&anterior.nombre!==ds[0].nombre&&!cambio&&/^(?:y |ahora |pasa|lleva|trasla|conecta|que cambia)/.test(n))casos=[anterior,...ds];
   if(!ds.length){
    if(traslado&&(!anterior||/otro|otra|distint/.test(n))){const candidatos=dominios27('bicicleta programa jardin cocina cola musica');casos=[candidatos.filter(d=>d!==anterior)[h.salto++%(anterior&&candidatos.includes(anterior)?5:6)]]}
    else if(anterior)casos=[anterior]
   }
   h.ultimo='explica';h.ds=casos;h.concepto=idea;
   const texto=explicar27(idea,casos,modo);
   return (cambio&&casos.length&&modo==='normal'?idea[2]+'\n\n':'')+texto
  }
  if(h.ultimo==='explica'&&/^(?:de que (?:hablabamos|estabamos hablando)|que tema (?:era|tratamos))$/.test(n))return 'Hablábamos de '+h.concepto[1]+(h.ds.length?' en '+h.ds.at(-1).nombre:'')+'.';
  if(!/^(?:ok|bien|vale|si|gracias|entiendo|ya|ah|perfecto)/.test(n))h.ultimo=null;
  return null
 }
 return {turno,reset}
}
