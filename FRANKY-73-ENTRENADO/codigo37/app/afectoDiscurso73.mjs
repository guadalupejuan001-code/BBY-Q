// Las menciones se ordenan antes de formar el conjunto de emociones.
// Una cita, una hipótesis y el segundo término de una comparación no
// equivalen a tres sentimientos afirmados por quien escribe.
import {normal59} from './indice59.mjs'
const vocabulario={
 alegria:'alegria ilusiona entusiasme feliz felicidad felices contento entusiasmado emocionado ilusion ilusionado alegra alegro emociono euforia emocion entusiasma orgulloso orgullo encantado',
 calma:'alivio aliviado alivia serenidad serenado tranquila tranquilo tranquilidad relaje relajado paz calma descanso descanse respiro desahogue',
 pena:'triste aguitado desanimo tristeza tristezas bajon deprimido desanimado bajoneado apagado vacio desolado melancolia duele dolio dolor decaido aguite',
 temor:'miedo pavor temor nerviosismo asusta asusto aterra terror ansiedad nervios nervioso ansioso preocupa preocupado panico inquietud inquieta susto inseguridad angustia angustiado',
 ira:'enojado enfado disgusto fastidio irritado enfadado enoja enojo furioso rabia impotencia coraje molesto enfada indignado indignacion bronca cabreado encabronado frustra frustrado frustracion fastidia',
 culpa:'culpa culpable arrepentido remordimiento arrepiento avergonzado verguenza averguenza',
 fatiga:'agotamiento agotado cansancio cansado abrumado agobiado agota abruma agobia agobian abruman agotan agobiando abrumando harto hartazgo desgastado exhausto saturado fundido desbordado estres estresado',
 ausencia:'nostalgia extraño extrañar extrañare extrañaba extrañando extrañamos añoro añoranza nostalgico',
 duelo:'duelo muerte murio murieron fallecio fallecieron fallecimiento',
 envidia:'envidia envidioso celos celoso',
 soledad:'soledad aislado invisible excluido ignorado',
 llanto:'llorar llore lloraba lloro llorando lagrimas',
 logro:'logre logramos aprobe aprobamos gane ganamos triunfe consegui conseguimos victoria gradue graduamos ascenso admitieron ascendieron',
 valor:'atrevi atrevimos anime animamos arriesgue',
 golpe:'decepcionaron despidieron reprobe fracase rechazaron fracaso suspendi decepcion decepcionado arruine'
}
const diccionario=new Map()
for(const [eje,ws] of Object.entries(vocabulario))for(const w of ws.split(' '))diccionario.set(w,eje)
export const etiquetas={envidia:'envidia',alegria:'alegría',pena:'tristeza',ira:'rabia',temor:'miedo',culpa:'culpa',calma:'alivio',
 fatiga:'cansancio',ausencia:'nostalgia',soledad:'soledad'}

// La sustitución solo afecta al análisis, nunca a la respuesta ni al historial.
function expresiones(n){
 return n.replace(/\bnudo en (?:la panza|el estomago|la garganta)\b/g,'angustia')
  .replace(/\b(?:(?:baj[oa]|bajit[oa]) de animos?|dia (?:tan |muy )?gris|sin animos?)\b/g,'tristeza')
  .replace(/\b(?:de malas|de mal humor)\b/g,'enojado')
  .replace(/\b(da|dio|daba|hace|hizo|que|siento|senti|sentia|fue) (?:un |mucho |tanto |que )?((?:mas |menos )?)gusto\b/g,'$1 $2alegria')
  .replace(/\b(?:me (?:sac[ao]|arranc[ao]|dibujo) una sonris(?:a|ita)|(?:traigo|tengo) una sonrisa|no (?:paro|puedo dejar) de sonreir)\b/g,'me alegra')
  .replace(/\b(?:me quite un peso de encima|(?:vuelvo a|puedo|pude) respirar (?:tranquil[oa]|en paz)|me desahogue|ya lo solte|que respiro)\b/g,'me alivia')
  .replace(/\b(?:me (?:siento|encuentro)|estoy) (?:un poco |mucho |algo )?mejor\b/g,'me alivia')
  .replace(/\b(?:me (?:da|dio|daba|hace|hizo)|siento|senti) (?:tanta |mucha |una )?pena\b/g,'me da tristeza')
  .replace(/\b(?:me (?:siento|sentia|senti)|estoy|ando|sigo) (?:tan |muy |bien |algo |bastante )?sol[oa]\b(?! (?:por|para|de|en|un|una))/g,'me siento soledad')
  .replace(/\bme (?:dejo|dejaron) plantad[oa]\b/g,'me decepcionaron')
  .replace(/\bme (?:calienta|encabrona|irrita|molesta|indigna|revienta)\b(?! (?:el sol|la piel|el agua))/g,'me enoja')
  .replace(/\b(?:no (?:doy|puedo|aguanto) mas|no tengo energia)\b/g,'me siento agotado')
  .replace(/\b(?:sin fuerzas|al limite)\b/g,'agotado')
  .replace(/\b(?:me hace|me hacen) (?:tanta |mucha |muchisima )?falta (?:mi|mis)\b/g,'extraño a mi')
}
const negacion=/(?:^| )(?:no|ni|nunca|sin|tampoco|nada|deje de|dejo de)(?: (?:es|era|fue|fui|siquiera|estoy|estaba|ando|sigo|estuve|estar|ser|tengo|tenia|tuve|sentir|sentirme|me|nos|ha|he|haber|habia|sentido|estado|siento|sentia|senti|da|dio|daba|di|tan|muy|mas|much[oa]|de|un|una|poco|por|para|en|absoluto|realmente|especialmente|precisamente|ningun|ninguna|ya))*$/
const personal=/\b(?:yo|me|nos|estoy|ando|estamos|siento|senti|sentimos|tengo|tenemos|traigo|tuve|vengo|sigo|he|estuve|acabo|llore|lloro|extraño|añoro)\b/
const otro=/\b(?:(?:ella|ellos|ellas|tu|ustedes|mi \w+|mis \w+|se|le|les|te) (?:\w+ ){0,2}|(?:esta|estas|estan|siente|sientes|tiene|tienes|tienen|estuvo|parece|anda|sigue|quedo) (?:muy |tan |mas |menos )?)$/
function ajeno(previo,w){
 const clausula=previo.split(/\b(?:que|y|cuando)\b/).at(-1).trim()
 if(/\b(?:senti|note|crei|vi|parecia) que (?:ya )?estaba$/.test(previo))return true
 if(personal.test(clausula)&&!/\b(?:le|les|se|te) (?:daba|da|dio|siente|sintio)$/.test(clausula))return false
 if(/\b(?:dice|dijo|cuenta|conto|cree|parecia|parece|pense|crei|imagine) que (?:ya )?(?:estaba|sentia|tenia|se sentia)$/.test(previo))return true
 if(/^(?:alegr[ao]|asust[ao]|preocupa|duele|dolio|extraño|enoja|agota|frustra)$/.test(w)&&!/\b(?:le|les|te)\b/.test(clausula))return false
 return otro.test(clausula+' ')||/\b(?:de|por) (?:ella|ellos|ellas|el)$/.test(clausula)
}
const citas=/«[^»]*»|“[^”]*”|"[^"]*"/gu
function menciones(q){
 const lista=[]
 let negado=false,tercero=false
 for(const [parte,texto] of q.replace(citas,' ').split(/[.,;:!¡?¿…]+|\b(?:pero|aunque|sino|también|porque|además|luego)\b/iu).entries()){
  const n=expresiones(normal59(texto))
  const p=n.split(' ')
  let ajena=false
  for(const [i,w] of p.entries()){
   const previo=p.slice(Math.max(0,i-10),i).join(' ')
   const base=w.replace(/([aeiou])\1+$/u,'$1').replace(/isim([ao])s?$/u,'$1')
   let k=diccionario.get(base)||diccionario.get(base.replace(/a$/u,'o'))
   if(!k)continue
   if(k!=='duelo'&&(ajeno(previo,w)||ajena&&/\b(?:que|y|o|como)$/.test(previo))){
    tercero=true
    ajena=true
    continue
   }
   ajena=false
   if(negacion.test(previo)){
    negado=true
    if(k!=='logro')continue
    k='golpe'
   }
   if(/\b(?:ojala|quisiera|hubiera|deseo|esperaba|imaginaba|pense|crei|queria|temia|iba a|quiero|gustaria) (?:que |me |iba |a |dar |sentir |sentirme |tener |estar |estaria |ser |seria |muy |mas |un |poco |de )*$/.test(previo+' '))continue
   // Desambiguar verbos, calificativos y sucesos hipotéticos.
   if(/\b(?:seria|podria|estaria|puedo) (?:ser |estar |sentir |tener |sentirme )?$/.test(previo+' '))continue
   if(/\b(?:si fuera|si estuviera|si tuviera|si sintiera|ojala estuviera)$/.test(previo))continue
   if(['apagado','apagada','vacio','vacia','invisible','tranquilo','tranquila','solo','sola'].includes(w)&&
      !/\b(?:ando|estoy|estaba|siento|senti|sentia|quede|pongo|mas|menos|sigo|muy|medio|algo)\b/.test(previo))continue
   if(k==='calma'&&/\b(?:quiero|necesito|deseo|falta|vendria|gustaria|busco|dame)\b/.test(previo))continue
   if(k==='logro'&&/\b(?:peso|kilos?|enemigos?|problemas?|bronca|multa|dolor)\b/.test(p.slice(i+1,i+4).join(' ')))continue
   if(w==='extraña'||w==='extraño'&&(/(?:es|algo|que|un|siento|estoy|tan|muy)$/.test(previo)||!p[i+1]&&!previo))continue
   if(k==='duelo'&&w==='muerte'&&['a','de'].includes(p[i-1])&&p[i+1]!=='de')continue
   if(k==='duelo'&&/\b(?:miedo|si|casi|pelicula|libro|juego|personaje)\b/.test(p.join(' ')))continue
   if(k==='valor'&&!/^(?:atrevi|atrevimos|arriesgue)$/.test(w)&&!previo.endsWith('me'))continue
   if(w==='terror'&&!/\b(?:da|siento|tengo|dio|senti)\b/.test(previo))continue
   if(w==='consegui'&&p[i+1]==='que'||w==='ascenso'&&p[i-1]!=='un')continue
   if(w==='descanso'&&i&& !/\b(?:que|vaya|fin|gran|merecido|necesitaba)$/.test(previo))continue
   if(w==='paz'&&/\b(?:deja|dejame|dejen|dejenme|dejar)\b/.test(previo))continue
   lista.push({k,w,parte,previo,i,p,n})
  }
 }
 return {lista,negado,tercero}
}

// La dirección depende del lugar que ocupa «que». En «más que A, B»
// predomina B. En «más A que B» predomina A. Un cambio temporal exige
// una señal entre las dos menciones, no basta la conjunción «pero».
export function emociones73(q){
 const {lista,negado,tercero}=menciones(q)
 const tiene=new Set(lista.map(m=>m.k))
 const candidatas=lista.filter(m=>etiquetas[m.k]||m.w.startsWith('decepcion')&&m.w!=='decepcionaron')
 let relacion,principal,otra
 for(let i=1;i<candidatas.length;i++){
  const a=candidatas[i-1],b=candidatas[i]
  if(a.k===b.k)continue
  const entre=a.parte===b.parte?b.p.slice(a.i+1,b.i).join(' '):b.previo
  const grado=a.previo.match(/\b(mas|menos)(?: (?:bien|de|un|poco|la|el|mucha|mucho))*$/)?.[1]
  if(grado&&a.parte===b.parte&&/^que(?: (?:de|un|poco|la|el|por|me|da|siento|con|estoy))*$/.test(entre)){
   relacion='grado'
   principal=grado==='mas'?a:b
  }else if(/\bmas que$/.test(a.previo)&&b.parte-a.parte<=1&&entre.split(' ').length<=4||
    /\bno tanto$/.test(a.previo)&&/^como\b/.test(entre)){
   relacion='grado'
   principal=b
  }else if(/\b(?:ahora|hoy|despues|al final|ya estoy|ya me siento|en cambio|se convirtio en|paso a|dejo paso a)\b/.test(entre)||
    /\b(?:antes|ayer|al principio|primero)\b/.test(a.previo)&&/\b(?:estoy|me siento|siento|tengo|ando)\b/.test(entre)){
   relacion='cambio'
   principal=b
  }else continue
  otra=principal===a?b:a
  tiene.delete(otra.k)
  tiene.add(principal.k)
 }
 return {tiene,principal,otra,relacion,negado,tercero,lista}
}

// Una petición breve de asentimiento al final de un relato no convierte
// automáticamente toda la intervención en una consulta de información.
export function coletilla73(q){
 const i=q.lastIndexOf('¿')
 return i>10&&!/[?¿]/.test(q.slice(0,i))&&['verdad','sabes','me entiendes','ves','a poco','no','me explico','si me explico'].includes(normal59(q.slice(i)))
}
export function matiz73(q){
 const n=normal59(q.replace(citas,' '))
 if(/[¿?]/.test(q)&&!coletilla73(q)||/^si\s/i.test(q.trim())||/^(?:dime |explica|define |escribe |analiza |haz |que significa |como |por que |en (?:el|la) (?:cuento|historia|pelicula|libro) )/.test(n)||
  /\b(?:conjuga|traduce|traduccion|sinonimo|calcula|significa|frase|oracion|ejemplo|consejos?|recomiendas|opinas|tema|prefiero no|despedida|hasta mañana|buenas noches)\b/.test(n))return false
 if(/\b(?:duele|dolor|dolio)\b/.test(n)&&/\b(?:cabeza|brazo|pierna|costado|garganta|espalda|estomago|rodilla|cuello|pecho|muela)\b/.test(n))return false
 const {tiene,relacion,lista,negado}=emociones73(q)
 if(!tiene.size)return false
 if(relacion||negado&&/\b(?:sino|era|es|fue)\b/.test(n)||tiene.has('logro')||tiene.has('valor'))return true
 return lista.some(m=>personal.test(m.n)||/\b(?:que|vaya) (?:paz|alegria|emocion|ilusion|alivio|rabia|coraje|tristeza|disgusto)\b/.test(m.n)||m.k==='duelo'&&/\b(?:mi|mis)\b/.test(n))
}
