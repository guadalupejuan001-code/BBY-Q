// El observador mantiene su última localización conocida, separada de la real.
export function contexto71(h,t){
 let m
 const lugares=/^(?:vi que )?([a-zñ]+) (?:guardo|dejo|puso|escondio) (?:el|la|un|una) ([a-zñ]+) en (?:el|la|un|una) ([a-zñ]+)$/
 function mover(persona,obj,origen,fin,vio){
  h.vision={persona,obj,cree:vio?fin:origen,real:fin}
  h.razon=vio?'Presenció el cambio.':'Su última observación fue en '+origen+'.'
  return 'Separé la ubicación actual de la que conoce '+persona+'.'
 }
 const inicio=t.match(/^(.*?) (?:sin que (?:el|ella) (?:se enterara|lo viera)|mientras (?:el|ella) (?:estaba fuera|no miraba)) (?:lo|la) (?:movi|pase|cambie|traslade) (?:al|a la) (\w+)$/)
 if(inicio&&(m=inicio[1].match(lugares)))return mover(m[1],m[2],m[3],inicio[2],false)
 if((m=t.match(lugares)))return mover(m[1],m[2],m[3],m[3],true)
 if(h.vision&&(m=t.match(/^(?:sin que (?:el|ella) (?:se enterara|lo viera)|mientras (?:el|ella) (?:estaba fuera|no miraba)) (?:lo|la) (?:movi|pase|cambie|traslade) (?:al|a la) (\w+)$/)))return mover(h.vision.persona,h.vision.obj,h.vision.cree,m[1],false)
 if((m=t.match(/^([a-zñ]+) (vio|no vio) (?:como|que) (?:cambie|movi|pase|traslade) (?:el|la) (\w+) (?:del|de la) (\w+) (?:al|a la) (\w+)$/)))return mover(m[1],m[3],m[4],m[5],m[2]==='vio')
 if(h.vision&&(m=t.match(/^donde (?:cree|piensa) (\w+) que esta (?:el|la) (\w+)$/)))return m[1]===h.vision.persona&&m[2]===h.vision.obj?'En '+h.vision.cree+'.':'Falta saber qué vio esa persona.'
 if(h.vision&&(m=t.match(/^donde esta (?:ahora |realmente )?(?:el|la) (\w+)(?: ahora| de verdad)?$/))&&m[1]===h.vision.obj)return 'En '+h.vision.real+'.'
 if((m=t.match(/^(?:pense en|queria|planeaba|pensaba) (comprar|pedir|elegir|llevar) (?:un|una|el|la) (\w+) pero (?:termine |al final )?(?:comprando|compre|pidiendo|pedi|elegi|eligiendo|lleve|llevando) (?:un|una|el|la) (\w+)$/))){
  h.decision={plan:m[2],real:m[3]};return 'El plan era '+m[2]+' y el resultado fue '+m[3]+'.'
 }
 if(h.decision&&(m=t.match(/^(?:(?:me equivoque|corrijo) )?(lo que pense (?:comprar|pedir|elegir|llevar)|mi plan|la idea original|la compra real|rectifico la compra real|lo que compre) (?:era|fue|me lleve) (?:un|una|el|la) (\w+)$/))){
  h.decision[/real|compre/.test(m[1])?'real':'plan']=m[2]
  return 'Corregí ese dato.'
 }
 if(h.decision&&/^(?:al final )?que (?:\w+ )?(?:compre|pedi|elegi|lleve)(?: al final| realmente)?$/.test(t))return 'El resultado fue '+h.decision.real+'.'
 if(h.decision&&/^(?:que queria comprar|cual era mi plan|que planeaba pedir)$/.test(t))return 'El plan era '+h.decision.plan+'.'
 if((m=t.match(/^(?:solo )?abren (?:todos )?los (lunes|martes|miercoles|jueves|viernes|sabados?|domingos?) (?:excepto|salvo) (?:los )?(?:feriados|festivos)(?: (.*))?$/))){
  h.horario=m[1].replace(/(sabado|domingo)s$/,'$1');h.dia=null
  if(!m[2])return 'Tendré en cuenta la excepción.'
  t=m[2]
 }
 if(h.horario&&(m=t.match(/^(?:hoy )?es (\w+)(?: y (?:ademas )?)? ?(feriado|festivo|laborable)$/))){
  h.dia=[m[1],m[2]];return 'Anoté el día y su condición.'
 }
 if(h.horario&&/^(?:hoy abre|abre hoy|abren hoy|hoy abren)(?: (?:el|la) \w+)?$/.test(t)){
  if(!h.dia)return 'Falta la condición del día.'
  if(h.dia[1]!=='laborable')return 'No. Es '+h.dia[1]+' y aplica la excepción.'
  return h.dia[0]===h.horario?'Sí. Es '+h.horario+' laborable.':'No se informó apertura para ese día.'
 }
 return null
}
