// Se examina sólo la contestación al último turno.
const palabras=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9º]+/g,' ').trim()
const puente='(?:(?:ahora|hoy|justo|despues|al final|en total|entonces|exactamente|de|en|con|hacia|a|al|del|para|el|la|las|los|un|una|tu|mi|su|ese|esa|sus|puerta|sierra|color|hora|dia|dibujo|sabor|yogures|yogur|piso|capa|deberia ser|es decir|seria|es|son|fue|sera|respuesta|correcta|segun lo que (?:me )?(?:cuentas|dices)) ){0,9}'
const reg=s=>new RegExp(s,'u')
const vetos=/\b(no|nunca|jamas|tampoco|ni|sin|no se|quizas?|tal vez|posiblemente|probablemente|puede ser|podria ser|o bien|en vez de|menos probable|dudo|si|dijiste|mencionaste|mencionado|mencionas|nombras|dices que|escribiste|repito|citaste|me dices que|segun tu mensaje)\b/
export function evaluar(c,respuesta){
 const {p,i}=c;
 const objetivo='(?:'+p.objetivos[i]+')'
 const rival=reg('(?:^| )(?:'+p.objetivos[1-i]+')(?= |$)')
 const meta=reg('(?:^| )'+objetivo+'(?= |$)')
 const frase=reg('(?:^|(?:^| )(?:'+p.antes+') )'+puente+objetivo+'(?:$| (?:porque|ya que|pues|dado que|por|asi que|como|segun|gracias a|ahora|hoy|esta vez|en total|esa es|es quien|es el|es la|al final|de la|del|en el|en la|de tu|de su|de mi|tras|que|a quien|y eso|al ensayo|por las|despues)(?: |$))')
 const sujeto=reg('^'+puente+objetivo+' (?:'+p.despues+')(?: |$)')
 const t=String(respuesta).replace(/^sí, */i,"").replace(/(\d):(\d\d)/g,'$1 $2').replace(/[“”«»"*_`]/g,'')
 if(!meta.test(palabras(t))) return 'ausente'
 const partes=t.match(/[^.!?;\n]+[.!?;\n]*/g)??[]
 let acierto=false;
 for(const s of partes){
   const z=palabras(s)
   if(!z) continue
   const dudosa=/[¿?]/.test(s)||vetos.test(z)||/\bo\b/.test(z.replace(/([46]) o\b/g,'$1'))
   if(!dudosa && rival.test(z)) return 'alternativa'
   if(!meta.test(z)) continue
   if(dudosa) continue
   if(frase.test(z)||sujeto.test(z)) acierto=true
 }
 return acierto?'acierto':'sin_afirmacion_clara'
}
