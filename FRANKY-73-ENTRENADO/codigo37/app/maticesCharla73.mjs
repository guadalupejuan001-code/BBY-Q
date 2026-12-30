// Lenguaje personal. Los campos describen tensiones y consecuencias que se
// pueden combinar. Ningún ejemplo del usuario es una clave de respuesta.
import {analizarVerbo56,conjugar56} from './verbos56.mjs'
import {normal59,terminos59} from './indice59.mjs'
import {grupo} from './semlexico72.mjs'
import {limpio23} from './hilo23.mjs'
const familias=[
 ['duelo','fallecio murio perdi muerte duelo fallecimiento despedirme enterrar murieron'],
 ['ausencia','extrano extraño echo añoro nostalgia ausente lejos distancia despedida mudanza'],
 ['aislamiento','soledad solo sola nadie invisible aislado aislada fuera ignoran ignorado ignoro visto extraña'],
 ['ruptura','rompimos cortamos corto termino dejamos ruptura divorcio separacion bloqueo'],
 ['carga','agota cansancio cansada cansado agotada agotado agobio agotamiento insomnio satura exhausto fundido saturada harto harta estres estresado estresada abrumada abrumado sobrepasada sobrepasado desvelo hartazgo quemado quemada'],
 ['injusticia','enojo chocan choca rabia coraje molesta enoja indignante injusto enojada enojado molesto harto frustra frustrado frustrada enfada encabrona enfadado'],
 ['juicio','averguenza vergüenza verguenza pena ridiculo ridicula criticaron critica burlo juzgan burlaron minimiza exageraba juzgar culpa arrepiento arrepentido culpable decepcione'],
 ['golpe','fracase fracaso reprobe suspendi suspendieron rechazaron despidieron fatal horrible pesimo terrible desastre arruine arruino salio mal salieron decepcion cancelaron cancele plantaron error falle fregada equivoque meti cagada lesion lastime'],
 ['incertidumbre','ansiedad miedo asusta temor panico nervios preocupa preocupada preocupado nerviosa nervioso aterra insegura inseguro duda dudas inquieta aterrado aterrada ansioso ansiosa agobia incertidumbre'],
 ['bajon','triste pena tristeza bajon bajoneado bajoneada aguite depre deprimido deprimida llore llorar lloro desanimado mal duele malisimo vacio peor raro rara apatico decepcionado apagado perdido desanimada bajito pésimo fatal horrible'],
 ['logro','logre consegui pude gane ganamos aprobe pase termine admitieron eligieron aceptaron ascendieron salio quedo graduacion gradue acabe alcance victoria orgullo orgullosa orgulloso cumpli cumplo'],
 ['gusto','feliz felicidad contento contenta emocion emocionado emocionada genial alegria encante encanto encanta amo adorar alegro alegra precioso emociono increible chido fascina ilusion entusiasmo felizazo disfruto ilusionado ilusionada gustaria'],
 ['alivio','alivio tranquilidad tranquila tranquilo descanso paz resuelto recupere solucione calma descanse'],
 ['tedio','aburro aburrido aburrida aburrimiento aburridos'],
]
const lex=new Map()
for(const [k,ws] of familias)for(const w of new Set(normal59(ws).split(' ')))lex.set(w,k)
const negar=grupo('no nunca ni nada tampoco sin')
const alegria=grupo('gusto logro alivio')
const ligas=grupo('pero aunque sino embargo excepto igual pese aun')
const trato=grupo('me nos conmigo nadie mi mis soy estoy siento ando quede tengo da tenia acabo ayer hoy')
const verbos=grupo('he soy quiero voy puedo fui estoy queria hable deje gusta doy espero logro consigo')
export const uno=(ws,lista)=>lista.split(' ').some(k=>ws.has(k))
export function leerAfecto73(texto){
 const n=normal59(texto),p=n.split(' '),ws=new Set(p),hay=s=>uno(ws,s)
 const a=[],marcas=[]
 for(const [i,w] of p.entries()){
  let k=lex.get(w)
  // Superlativos, concordancia y variantes que alargan la vocal final.
  if(!k){
   const base=w.replace(/([aeiou])\1+$/u,'$1').replace(/isim([oa])s?$/u,'$1')
   k=lex.get(base)||lex.get(base.replace(/([aeiou])s$/u,'$1'))||lex.get(base.replace(/a$/u,'o'))
  }
  if(!k)continue
  if(w==='solo'&&(i===0||!['estado','estoy','siento','muy','quedo','quedarme','ando','bien','siempre','estaba','sentia'].includes(p[i-1])))continue
  if(w==='sola'&&p[i-1]==='dejar'||w==='extraña'&&!hay('nadie alguien')||w==='visto'&&!hay('dejaron deja dejo dejada'))continue
  if(w==='nadie'&&p.length>1&&!hay('me conmigo entiende escucha oye tengo habla llama busca'))continue
  if(w==='echo'&&!hay('menos')||w==='fuera'&&!hay('quede quedarme dejaron'))continue
  if(w==='perdi'&&p[i+1]!=='a')k='golpe'
  if(w==='muerte'&&['a','de'].includes(p[i-1])&&p[i+1]!=='de')continue
  if(w==='termine'&&p[i+1]==='con'&&hay('relacion novio novia pareja ex'))k='ruptura'
  if(['corto','termino'].includes(w)&&!hay('relacion pareja novio novia conmigo'))continue
  if(w==='mal'&&p[i-1]==='nada')continue
  if(k!=='ruptura'&&['meti','pase','termine','salio','quedo','pude','salieron'].includes(w)){
   if(hay('mal fatal horrible desastre pata error perdiste'))k='golpe'
   else if(hay('bien genial examen materia carrera tesis exito primer perfecto curso proyecto fin'))k='logro'
   else continue
  }
  if(w==='gusta'||w==='gustaria')continue
  if(w==='raro'||w==='rara')if(!hay('siento ando estado estoy'))continue
  if(w==='descanso'&&!hay('fin merecido necesitaba'))continue
  const prev=p.slice(Math.max(0,i-3),i)
  if(prev.some(x=>negar.has(x))&&!prev.some(x=>ligas.has(x))&&
    !prev.includes('solo')&&!['nadie','nada','nunca'].includes(w)&&!prev.includes('que')){
   if(alegria.has(k))k=k==='logro'?'golpe':'bajon'
   else if(!prev.includes('deja')&&!prev.includes('puedo')&&!prev.includes('podria'))continue
  }
  a.push(k);marcas.push(w)
 }
 if(hay('dormir duermo conciliar dormido dormida')&&hay('no poco nada sin mal menos'))a.push('carga')
 if(hay('ganas')&&hay('nada ninguna no')&&!hay('noches fiesta salir'))a.push('bajon')
 if(/😢|😭|🥺|😞|💔|😔|:\(/u.test(texto))a.push('bajon')
 if(/🥳|🎉|😁|😊/u.test(texto))a.push('gusto')
 if(hay('bien feliz')&&hay('no')&&p.some((w,i)=>w==='bien'&&p.slice(Math.max(0,i-3),i).includes('no')))a.push('bajon')
 const risa=/\b(?:j[aei]){2,}|[🤣😂]|\bx+d+\b|:\)|\b(?:js|aj){2,}/iu.test(texto)
 const malo=a.filter(k=>!alegria.has(k)),bueno=a.filter(k=>alegria.has(k))
 const ironia=/🙃|😒|😑|🤡/u.test(texto)||hay('sarcasmo ironia')||
   (!!malo.length&&hay('maravilla perfecto genial fenomenal increible fabuloso suerte fantastico estupendo excelente'))
 const eje=malo.find(x=>x==='duelo')||malo.at(-1)||bueno.at(-1)
 const eco=hay('siempre nuevamente igual otra siguen sigue volvieron volvi tampoco mas')&&hay('siempre otra vez nuevamente siguen sigue volvieron volvi tampoco')
 return {p,n,ws,hay,eje,malo:malo.length>0,bueno:bueno.length>0,mixto:!!(bueno.length&&malo.length&&!ironia),
  ironia,risa,eco,marcas,personal:p.some(x=>trato.has(x)||verbos.has(x)),contraste:p.some(x=>ligas.has(x))}
}

// Conjugación de FRANKY 56. Si no se conoce la persona, conservar el
// fragmento como cita resulta más fiel que inventar un sujeto.
const correcciones=new Map(Object.entries({mi:'tu',mis:'tus',me:'te',yo:'tú',conmigo:'contigo',mio:'tuyo',mia:'tuya',mí:'ti',nuestro:'su',nuestra:'su'}))
const desconocidas=new Map(Object.entries({estoy:'estás',ando:'andas',siento:'sientes',estaba:'estabas',tenia:'tenías',queria:'querías',iba:'ibas',podria:'podrías',podía:'podías',quiero:'quieres',soy:'eres',se:'sabes',he:'has'}))
export function perspectiva73(s){
 const ws=s.split(/\s+/u),destino=[]
 let giro=false
 for(const [i,w] of ws.entries()){
  const k=normal59(w),pre=normal59(ws[i-1])
  const una=analizarVerbo56(w).find(v=>v.persona===1&&v.numero==='singular'&&!v.sinTilde)
  let y=correcciones.get(k)
  if(w==='mí')y='ti'
  if(!y&&!giro&&!['mi','mis','que','le','me','nos','la','lo','el','un','una'].includes(pre)&&
      (i===0||['hoy','ayer','tambien','ahora','yo','no','si','ya','porque','solo','mañana','siempre','cuando','apenas'].includes(pre))){
   if(k!=='se'||w==='sé')y=desconocidas.get(k)
   if(!y&&una)y=conjugar56(una.lema,una.tiempo,2,'singular',una.modo)
   if(y)giro=true
  }
  if(!y&&/^(?:[\p{L}]{0,}(?:ar|er|ir))me$/u.test(w))y=w.slice(0,-2)+'te'
  destino.push(y??w)
 }
 return destino.join(' ')
}
const inicios=grupo('pues si bueno entonces neta verdad que dia hoy ayer oye hola ademas eso igual y pero porque aunque la cuando antes luego tema')
export function literal73(s,limite=98){
 const c=limpio23(String(s||'')).replace(/\s+(?:x+d+|(?:ja)+|j[sa]+|we[y]?)$/iu,'').trim()
 if(c.length<=limite)return c
 const f=c.slice(0,limite).split(' ')
 f.pop()
 return f.join(' ')+'…'
}
export function acento73(q,memoria){
 const a=leerAfecto73(q),partes=q.split(/(?:[.!?,;]|(?:^| )(?:porque|y encima|pero|aunque|sino|la verdad es que|lo que pasa es que)\s+)/iu)
 const frec=new Map()
 for(const h of memoria)for(const w of h.u.w)frec.set(w,(frec.get(w)||0)+1)
 const lista=partes.map(valor=>{
  const s=literal73(valor)
  const xx=terminos59(s).filter(x=>!inicios.has(x))
  const foco=xx.filter(x=>!frec.has(x))
  const valoracion=leerAfecto73(s)
  const peso=foco.length+Number(valoracion.malo||valoracion.bueno)*2+Math.min(2,xx.length)*.5
  return {s,peso}
 }).filter(c=>!!c.s).sort((x,y)=>y.peso-x.peso)
 return {...a,frase:lista[0]?.s||literal73(q)}
}
export function extraerMeta73(q){
 const s=literal73(q,172)
 const w=s.split(/\s+/u)
 const z=w.map(normal59)
 let meta='',costo='',evita=''
 for(let i=0;i<w.length-1;i++){
  const deseo=['quiero','gustaria','deseo','necesito','prefiero','planeo','queria','pienso','espero','ilusiona','encantaria','intento','gustaba'].includes(z[i])||z[i]==='pensando'&&z[i+1]==='en'&&['estoy','ando','sigo'].includes(z[i-1])&&/(ar|er|ir)(me|te|se)?$/u.test(z[i+2]||'')
  const duda=['miedo','preocupa','asusta','cuesta','averguenza','inquieta','agobia','duele','molesta','frustra','pesa','riesgo','daño'].includes(z[i])
  if(!deseo&&!duda)continue
  let j=i+(z[i]==='pensando'?2:1)
  while(j<w.length&&['mucho','muchisimo','es','de','a','mas'].includes(z[j])&&!['el','la'].includes(z[j]))j++
  let k=j
  while(k<w.length&&!['pero','aunque','sino','porque','ademas'].includes(z[k])&&!/[?!;,]$/.test(w[k-1]??''))k++
  if(!w[j]||k<=j)continue
  let t=perspectiva73(limpio23(w.slice(j,k).join(' ')))
  if(!t||t.length>96)continue
  const negado=z.slice(Math.max(0,i-3),i).some(x=>negar.has(x))&&z[i-1]!=='que'
  if(deseo&&negado)evita=t
  else if(duda&&!negado)costo=t
  else if(deseo)meta=t
 }
 return {meta,costo,evita}
}
