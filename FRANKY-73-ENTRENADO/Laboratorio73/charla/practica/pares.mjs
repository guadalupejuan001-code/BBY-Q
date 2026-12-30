// Una pareja = mismo escenario y dos intervenciones contrafactuales.
// El oráculo se construye a partir de los datos de cada escenario.
const silabas='ba ce di fo gu la me zu pi ro sa tu'.split(' ')
const alias=i=>silabas[Math.floor(i/144)%12]+silabas[Math.floor(i/12)%12]+silabas[i%12]
const nombre=i=>alias(i)[0].toUpperCase()+alias(i).slice(1)
const mascota='gata perro loro tortuga conejo perra gato pez hámster cachorro'.split(' ')
const familiar='hermana tía prima amiga vecina sobrina compañera abuela madrina cuñada'.split(' ')
const inicio=['','Oye, ','Mira, ','Pues ','Te cuento que ','Resulta que ','Bueno, ','Por cierto, ','Fíjate que ','Che, ']
const tema=['el viaje','la entrevista','el examen','el concierto','la mudanza','el trabajo','la boda','el partido','la excursión','la cita']
const objeto='mesa silla maqueta puerta lámpara caja pared ventana repisa cómoda'.split(' ')
const nuevo='el banco|las macetas|mi escritorio|los estantes|la cama|el armario|mi mueble|el techo|las tablas|el marco'.split('|')
const pintar='pintar limpiar lijar reparar decorar restaurar lavar cubrir retocar barnizar'.split(' ')
const metas='estudiar cocina|viajar en tren|aprender piano|probar escalada|adoptar un perro|compartir piso|buscar trabajo|montar una tienda|vender la casa|retomar el dibujo'.split('|')
const riesgos='perder tiempo|gastar demasiado|decepcionar a mi familia|quedarme sin dinero|llegar tarde|fallar|hacer el ridículo|descuidar los estudios|equivocarme|perder amistades'.split('|')
const pausa=['sin registro','no guardes esto','esto es privado','no lo memorices','fuera del registro']
const contento=['estoy muy feliz','estoy muy contenta','me siento feliz','ando ilusionado','estoy emocionada','estoy feliz, de verdad,','siento mucha alegría','ando feliz','estoy contentísimo','ando bien contenta']
const triste=['estoy muy triste','estoy desanimada','me siento triste','ando bajoneado','estoy preocupada','estoy triste, de verdad,','siento mucha tristeza','ando triste','estoy tristísimo','ando bien agüitada']
const saludo=['Hola','¿Qué onda?','Qué tal, compa','Buenas','Oye','Hey','Hola, bro','Qué hay','Ey','Buenas tardes']
// Inventario de nombres y verbos sustituidos para el segundo recuento.
const inventadas=new Set(Array.from({length:1728},(_,i)=>alias(i)))
export const sinAlias=s=>s.toLowerCase().replace(/\p{L}+/gu,v=>inventadas.has(v)?'#':v.endsWith('ear')&&inventadas.has(v.slice(0,-3))?'#ear':v)
const rela=(q,incluye=[],evita=[],extra={})=>({q,incluye,evita,...extra})
const control=(q,pausa=false)=>({q,control:true,pausa})
const vacio=(q,evita)=>({q,evita,trasCorte:true})
export const tipos=['referente','correccion','cruce','pregunta','ambiguo','privado','corte','preferencia','sentido','proposito','tono']
export function dialogo(tipo,i,b){
 const u=i%10,d=Math.floor(i/10)%10,c=Math.floor(i/100)%10
 const a=nombre(i),z=nombre((i+1049)%1728),[x,y]=b?[z,a]:[a,z]
 const m=mascota[u],f=familiar[d],p=nombre((i+357)%1728),t=nombre((i+724)%1728)
 const contar=s=>inicio[c]+(c?s:s[0].toUpperCase()+s.slice(1))
 const pregunta='¿Cómo se llama mi '+m+'?'
 const relato=contar('mi '+m+' se llama '+x)
 switch(tipo){
 case 'referente':
  return [relato,rela(['¿Cómo se llama mi ','¿Recuerdas cómo se llama mi ','¿Te acuerdas del nombre de mi ','¿Qué nombre tiene mi ','¿Cómo se llamaba mi '][d%5]+m+'?',[x],[y])]
 case 'correccion':
  return [relato,['No era '+x+', era '+y,'Perdón, se llama '+y,'Quise decir '+y,'No se llama '+x+', se llama '+y,'Me equivoqué, se llama '+y][d%5],rela(pregunta,[y],[x])]
 case 'cruce':
  return [contar('mi '+f+' '+a+' trabaja en '+(b?t:p)),'Mi primo '+z+' trabaja en '+(b?p:t),
   rela('¿Dónde trabaja '+a+'?',[b?t:p],[b?p:t]),rela('¿Y '+z+'?',[b?p:t],[b?t:p])]
 case 'pregunta':
  return [relato,['¿Se llama '+y+'?','¿Recuerdas que se llama '+y+'?','¿Seguro que se llama '+y+'?','¿Y si se llamara '+y+'?','¿No era '+y+'?'][d%5],rela(pregunta,[x],[y])]
 case 'ambiguo':
  return [contar('mi '+f+' '+x+' vive en '+p),'Mi '+f+' '+y+' vive en '+t,
   rela('¿Cómo se llama mi '+f+'?',[x,y],[],{preguntar:true})]
 case 'privado':
  return [control(pausa[d%5]+', mi '+m+' se llama '+x),contar('mi '+f+' se llama '+y),
   rela('¿Qué te conté de mi '+f+'?',[y],[x]),vacio(pregunta,[x,y])]
 case 'corte':{
  const corte=b?[control('/pausa'),control('Mi '+m+' se llama '+y,true),control('/reanuda')]:[control('/nuevo')]
  return [relato,rela(pregunta,[x]),...corte,vacio(pregunta,[x,y])]
 }
 case 'preferencia':{
  const veto=['No me hagas preguntas','Sin preguntas, por favor','No quiero más preguntas','No me preguntes nada','Basta de preguntas'][c%5]
  const reabrir=['Ya puedes preguntar','Ahora sí, pregúntame','Vuelve a hacerme preguntas','Ahora hazme preguntas','Pregunta lo que quieras'][c%5]
  return [saludo[d]+(d===1?' Hoy':', hoy')+(' quiero hablar de '+tema[u]).replace('de el ','del '),rela(veto,[],[],{preguntar:false}),...(b?[reabrir]:[]),
   rela(['Empieza tú','Elige un tema','Tú empiezas','Propón un tema','Hablemos de algo'][Math.floor(c/5)+u%4],[],[],{preguntar:!!b})]
 }
 case 'sentido':{
  const v=alias(i)+'ear',verbo=pintar[(d+(b?5:0))%10],otro=pintar[(d+(b?0:5))%10]
  return [rela(['Vamos a ','Quiero ','Oye, voy a ','Necesito ','Bro, vamos a '][c%5]+v+' mi '+objeto[u],[v],[],{preguntar:true}),
   ['Quiero decir ','Me refiero a ','O sea, ','Lo uso para ','Con eso quiero decir '][d%5]+verbo+'la con cuidado',
   rela('Vamos a '+v+' '+nuevo[c],[verbo,nuevo[c].replace(/^mi /,'tu '),'con cuidado'],[otro,objeto[u]])]
 }
 case 'proposito':{
  const meta=metas[u],riesgo=riesgos[(d+(b?5:0))%10]
  return [contar(['quiero ','me gustaría ','planeo ','necesito ','me ilusiona '][c%5]+meta+' pero me preocupa '+riesgo),
   rela(['¿Qué entendiste?','¿Qué captaste?','¿Me entendiste bien?','¿Qué entendiste de lo que te dije?','¿Qué entendiste de mí?','¿Me entendiste?','¿Qué crees que quise decir?','¿Entendiste lo que dije?','¿Qué captaste de lo que dije?','¿Captaste bien lo que dije?'][d],[meta,riesgo.replace('mi familia','tu familia').replace('quedarme','quedarte').replace('equivocarme','equivocarte')])]
 }
 case 'tono':
  return [saludo[d],rela(contar((b?contento:triste)[d]+' por '+tema[u]),[],[],{animo:b?'positivo':'negativo'})]
 default: throw Error(tipo)
 }
}
