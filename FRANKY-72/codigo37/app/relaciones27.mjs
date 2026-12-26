import {reservado24} from './aprender24.mjs';
import {normal27} from './selector27.mjs';
// Sólo se usa en el hilo activo. El almacén de conocimientos persistentes no recibe frases.
const sinonimos=[['entradas','boletos','tiques','tickets','pases'],['llaves de repuesto','duplicado','copia de las llaves','llaves extra'],['celular','telefono movil','movil','celu'],['gafas','lentes','anteojos'],['ordenador','computadora','compu','pc'],['audifonos','auriculares','cascos'],['mochila','morral'],['libreta','cuaderno'],['pluma','boligrafo','lapicero'],['coche','carro','auto','automovil'],['chamarra','chaqueta','campera'],['mando','control remoto','control de la tele']];
const meses='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const valor=s=>['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce'].indexOf(s);
const indice=s=>/^\d+$/.test(s)?Number(s):valor(s);
const contiene=(s,k)=>(' '+s+' ').includes(' '+k+' ');
const grupos=[
 [/(?:mundo (?:a cuestas|sobre (?:mi|mis|los) hombros)|llevo (?:una|mucha) carga|me pesa (?:mucho|todo|la vida))/, 'una sensación de agobio, como si tuvieras demasiadas responsabilidades a la vez'],
 [/(?:balde|cubo|jarro) de agua fria|como un golpe|me (?:dejo|quede) (?:helad[oa]|de piedra)/,'la sorpresa o el impacto de una noticia inesperada'],
 [/mariposas en (?:el|mi) estomago/,'una mezcla de nervios e ilusión'],
 [/nudo en (?:la|mi) garganta/,'una emoción fuerte que dificulta hablar'],
 [/mil cosas en (?:la|mi) cabeza|cabeza (?:a mil|hecha un lio)/,'la sensación de tener demasiadas ideas o asuntos a la vez'],
 [/se me (?:fue|paso) el tiempo volando/,'la impresión de que el tiempo pasó muy deprisa']
];
function oracion(q,n){
 if(!/\b(?:frase|oracion|linea|verso)\b/.test(n)||!/\bpalabras\b/.test(n))return null;
 const m=n.match(/\b(\w+) palabras\b/),N=indice(m?.[1]||'');
 const a=q.match(/(?:empiece|empieza|comience|comienza|inicie|inicia|iniciando) (?:por|con) [«"“]?(\p{L}+)/iu)?.[1],b=q.match(/(?:termine|termina|acabe|acaba|finalice|finaliza) (?:por|con|en) [«"“]?(\p{L}+)/iu)?.[1],vetada=q.match(/sin (?:usar )?(?:la )?(?:letra )?[«"“]?(\p{L})\b/iu)?.[1];
 const tema=q.match(/(?:acerca de|sobre|tema|de tema) (?:el |la |un |una )?(\p{L}+)/iu)?.[1]||q.match(/acerca del (\p{L}+)/iu)?.[1];
 if(N<3||N>12)return 'Puedo intentar una frase de 3 a 12 palabras.';
 const excluida=v=>vetada&&normal27(v).includes(normal27(vetada));
 // También se admiten estructuras con sujeto pospuesto y verbos intransitivos.
 if(!a&&(b||tema)&&(!b||!tema||normal27(b)===normal27(tema))){
  const x=b||tema,art=/(a|ión)$/i.test(x)?'una':'un',acciones=/sol|luna|luz|faro|estrella/i.test(x)?['brilla','asoma','surge','resplandece']:/ave|pájaro|colibrí|canario|águila/i.test(x)?['vuela','canta','aparece']:['aparece','asoma','surge'];
  for(const ad of ['','Hoy','Ahora','Allí','Por fin','Esta mañana','Al caer la tarde','Al salir la luna','Al final de la tarde'])for(const v of acciones){
   const t=[ad,v,art,x].filter(Boolean).join(' ');
   if(t.split(' ').length===N&&!excluida(t))return t[0].toUpperCase()+t.slice(1)+'.'
  }
 }
 const verbo=['ilumina','dibuja','cruza','roza','pinta','visita','busca','mira','contempla','baña','alumbra'];
 const sujeto=['la luna','el sol','la brisa','la luz','la lluvia','el viento','la tarde','un pájaro'];
 const lugar=['el mar','la ciudad','la costa','el valle','la playa','el campo','la orilla','el río','un jardín'];
 const marco=/^tal$/i.test(a||'')?['Tal vez']:a?[a]:['','Hoy','Allí','A veces','Quizá','Al amanecer','Al caer la tarde'];
 const articulo=t=>/(a|ión)$/i.test(t)&&!/dia|mapa|planeta/i.test(t)?'la ':'el ';
 const destinos=b?[articulo(b)+b]:lugar;
 const sujetos=tema?[articulo(tema)+tema]:sujeto;
 for(const pre of marco)for(const s of sujetos)for(const v of verbo)for(const adv of ['','hoy','sin prisa','con su luz','al salir el sol','al subir la marea','cada día al amanecer'])for(const o of destinos){
  const r=[pre,s,v,adv,o].filter(Boolean).join(' '),w=r.split(' ');
  if(w.length===N&&!excluida(r)&&(!a||normal27(w[0])===normal27(a))&&(!b||normal27(w.at(-1))===normal27(b))&&!/hoy.*hoy/i.test(r))return r[0].toUpperCase()+r.slice(1)+'.'
 }
 return 'No logré una frase natural con todas esas restricciones. ¿Puedo cambiar la cantidad de palabras?'
}
export function relaciones27(q,n,h,estado,pausa){
 if(reservado24(q)||estado.sesion24?.escucha||estado.sesion24?.privado||/^(?:sin recordar|no quiero|no aprendas|no me digas|no anotes|no le digas)/.test(n))return null;
 const frase=oracion(q,n);if(frase)return frase;
 if(/^(?:donde|en que (?:parte|sitio|lugar)|sabes donde|recuerdas donde)/.test(n)){
  const xs=estado.sesion24?.datos?.filter(d=>d.tipo==='lugar')||[];
  const g=sinonimos.find(a=>a.some(v=>contiene(n,v)));
  if(g){
   const aspirantes=xs.filter(x=>g.some(k=>contiene(normal27(x.tema),k)));
   if(aspirantes.length===1&&!contiene(n,aspirantes[0].k))return 'Si te refieres a '+aspirantes[0].tema+', la última ubicación que mencionaste fue '+aspirantes[0].v+'.';
   if(aspirantes.length>1&&!aspirantes.some(x=>contiene(n,x.k)))return '¿Te refieres a '+aspirantes.map(x=>x.tema).join(' o ')+'?'
  }
 }
 if(/(?:todos?|todas?|cada) /.test(n)&&/\b(?:contraejemplo|ejemplo contrario|refuta|contradiccion|desmiente|invalida)\b/.test(n)&&/\b(?:no|sin|excepto|nunca)\b/.test(n)){
  return 'Una afirmación universal queda refutada con un solo contraejemplo. Primero comprueba que el caso pertenece al grupo y que incumple justo la propiedad afirmada. Si se cumplen ambas condiciones, sí la refuta.'
 }
 if(/^(?:olvida|borra) (?:esa frase|lo que me ayudo|mis gustos|mis preferencias|esa expresion|lo anterior|ese recuerdo|el mes|esa fecha)/.test(n)){h.rec={};return 'Quité esas referencias de este hilo.'}
 const r=h.rec??={};
 const g=grupos.find(v=>v[0].test(n));
 if(g&&(/(?:digo|dije|quise decir|cuando hablo|me siento|me cayo|es una expresion)/.test(n)||/que significa/.test(n))){
  if(!pausa)r.metafora=g[1];
  return 'Lo interpretaría como '+g[1]+'. ¿Es ese el sentido que querías darle?'
 }
 if(r.metafora&&/\b(?:sensacion|metafora|expresion|sentido|literal|forma de decir|que (?:quise|intento) (?:decir|expresar))\b/.test(n))return 'La expresión puede transmitir '+r.metafora+'. Tú puedes precisar el matiz.';
 const mes=meses.findIndex(m=>contiene(n,m));
 if(mes>=0&&!/[?¿]/.test(q)&&/\b(?:en |durante |desde |el mes de )/.test(n)&&!pausa){r.mes=mes;r.paso=null}
 const rel=n.match(/\b(?:(?:al|el|un) mes (siguiente|posterior|antes|anterior|despues)|(\w+) meses (despues|mas tarde|antes))\b/);
 if(rel&&r.mes!=null){
  const delta=(rel[2]?indice(rel[2]):1),sgn=/antes|anterior/.test(rel[0])?-1:1;
  if(delta<0||delta>1200)return '¿Cuántos meses separan los dos hechos?';
  const nuevo=meses[(r.mes+sgn*delta%12+12)%12];
  if(!pausa)r.paso=nuevo;
  return 'Partiendo de '+meses[r.mes]+', eso cae en '+nuevo+'.'
 }
 if(r.mes!=null&&/^(?:y |entonces )?(?:en que mes|que mes|cuando (?:fue|la |lo )|a que mes)/.test(n))return 'En '+(r.paso||meses[r.mes])+'.';
 const bien=q.match(/^([\p{L} ]{2,65}) (?:me (?:levanto|levantó|subió|subio|mejoró|mejoro) el [áa]nimo|me (?:ayudó|ayudo|hizo bien|animó|animo|sirvió|sirvio))[.!]?$/iu);
 if(!pausa&&bien&&!/^no /.test(n)){r.bien=bien[1];return 'Me alegra que eso te haya hecho bien.'}
 if(r.bien&&/\bque (?:me (?:ayudo|animo|sirvio|hizo bien|levanto el animo)|hice para sentirme mejor)/.test(n))return 'Me contaste que te sirvió '+r.bien.replace(/\bmi\b/gi,'tu').replace(/\bmis\b/gi,'tus').toLowerCase()+'.';
 const gusto=q.match(/^(?:a m[ií] )?me (?:encanta|gusta|agrada) ([\p{L} ]{2,65}) cuando ([\p{L} ]{2,40})[.!]?$/iu);
 if(!pausa&&gusto){
  r.gusto={accion:gusto[1],cuando:gusto[2]};
  return 'Entonces te gusta '+gusto[1]+' cuando '+gusto[2]+'.'
 }
 if(r.gusto&&/que (?:me gusta|me encanta|suelo hacer|prefiero)/.test(n))return 'Dijiste que te gusta '+r.gusto.accion+' cuando '+r.gusto.cuando+'.';
 return null
}
