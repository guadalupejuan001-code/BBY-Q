// Reconstruir un experimento simple a partir de mediciones aportadas por el
// interlocutor. No se importan respuestas anteriores ni se guardan textos.
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {cantidad56} from './numero56.mjs'

const limpio=q=>q.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .replace(/(?<=\d),(?=\d)/g,'.').replace(/−/g,'-').replace(/³|\^3/g,'3')
 .replace(/(?<![a-zA-Z])MW\b/g,'megavatios').replace(/(?<![a-zA-Z])MJ\b/g,'megajulios')
 .toLowerCase().replace(/\s*\/\s*/g,'/').replace(/\s+/g,' ').trim()
const valido=q=>typeof q==='string'&&q.length<=650&&q.trim()&&!q.trimStart().startsWith('/')&&!/[\u0000-\u001f]/.test(q)&&!reservado24(q)&&!sinRegistro45(q)
const bloquear=/\b(?:aprende|apunta (?=que )|recuerda|anota|guarda|olvida|borra|no respondas|no calcules|no quiero|no me digas|traduce|escribe|adivina|historia|cuento|juego|personaje|imagina|compra|precios?|costos?|pago|pague|pesos|medicamento|dosis|privado|clave|aproximadamente|mas de|menos de|entre \d|casi|sin saber|no sabemos|hipotesis|decide si)\b/
// Cambios relativos pertenecen al razonador de dependencias, aunque la
// variable que queda fija vuelva a aparecer como medición explícita.
const factor=/\b(?:duplic\w*|dupliqu\w*|dobl\w*|triplic\w*|tripliqu\w*|cuadruplic\w*|cuadrupliqu\w*|multiplic\w*|divid\w*|mitad|tercio|cuarta parte|triple|cuadruple|veces|por ciento|reduz\w*|reduc\w*|aument\w*|disminu\w*)\b/
const pregunta=/[¿?]|\b(?:calcula|cuant[ao]s?|determina|halla|averigua|dime|quiero (?:saber|el|la)|cual|que ley|que fuerza|que corriente|hacia donde|y con|y en)\b/
const retorno=/\b(?:volvamos|vuelvo|vuelve|volviendo|regreso|regresa|regresemos|regresando|retomo|retoma|retomemos|de vuelta)\b/
const ruptura=/\b(?:otro (?:objeto|caso|problema|circuito|ejercicio|cuerpo|resorte|muelle|foco)|otra (?:pila|pelota|historia|situacion|caja|bateria|pieza)|cambiemos|nuevo tema|cambio de tema)\b/
const n=x=>Number(x.toPrecision(10)).toString()
const seguro=x=>Number.isFinite(x)&&x>=0&&x<1e45
// Conversión a SI para cotejar mediciones. La salida usa la unidad pedida
// o la escala original del enunciado.
const unidades=new Map()
function u(tipo,s,k,lista){
 for(const a of lista.split('|'))unidades.set(a,{tipo,s,k})
}
u('v','km/s',1e3,'km/s|kilometro por segundo|kilometros por segundo')
u('v','m/s',1,'m/s|m/seg|metros por segundo|metro por segundo')
u('v','km/h',1/3.6,'km/h|kmh|kilometros por hora|kilometro por hora')
u('v','cm/s',.01,'cm/s|centimetros por segundo')
u('d','m',1,'m|metro|metros')
u('d','mm',.001,'mm|milimetro|milimetros')
u('d','cm',.01,'cm|centimetro|centimetros')
u('d','km',1000,'km|kilometro|kilometros')
u('t','s',1,'s|seg|segundo|segundos')
u('t','min',60,'min|minuto|minutos')
u('t','h',3600,'h|hora|horas')
u('t','ms',.001,'ms|milisegundo|milisegundos')
u('m','kg',1,'kg|kilogramo|kilogramos|kilo|kilos')
u('m','g',.001,'g|gramos|gramo')
u('V','m³',1,'m3|metro cubico|metros cubicos')
u('V','cm³',.000001,'cm3|centimetro cubico|centimetros cubicos|ml|mililitros|mililitro')
u('V','L',.001,'l|litros|litro')
u('rho','kg/m³',1,'kg/m3|kilogramos por metro cubico|g/l')
u('rho','g/cm³',1000,'g/cm3|gramos por centimetro cubico|g/ml|kg/l')
u('F','N',1,'n|newton|newtons')
u('F','kN',1e3,'kn|kilonewton|kilonewtons')
u('P','W',1,'w|watt|watts|vatio|vatios')
u('P','kW',1e3,'kw|kilowatt|kilowatts|kilovatio|kilovatios')
u('P','mW',.001,'mw|milivatios')
u('P','MW',1e6,'megavatios')
u('U','V',1,'v|volt|volts|voltio|voltios')
u('U','mV',.001,'mv|milivoltios')
u('R','Ω',1,'ω|ohm|ohms|ohmio|ohmios')
u('R','kΩ',1e3,'kω|kohm|kiloohmios')
const numerales='un|una|uno|medio|media|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|veinte|treinta|cuarenta|cincuenta|sesenta|cien'
const medida=new RegExp('(?<![\\p{L}\\d.,/])([+-]?\\d+(?:\\.\\d+)?|(?:'+numerales+')(?= ))\\s*('+[...unidades.keys()].sort((a,b)=>b.length-a.length).join('|')+')(?![\\p{L}\\d_/²³^])','gu')
function leer(s){
 const xs={}
 let error=false
 const resto=s.replace(/\bun cuarto de hora\b/g,'0.25 h').replace(medida,(t,a,b)=>{
  const {tipo,s,k}=unidades.get(b)
  const v=/^medi[oa]$/.test(a)?.5:/\d/.test(a)?Number(a):cantidad56(a)
  if(v===null||!seguro(v*k)||Object.hasOwn(xs,tipo))error=true
  xs[tipo]={valor:v*k,s,k}
  return ' '
 })
 if(error||/\d|%/.test(resto))return null
 return xs
}
const solo=(xs,...tipos)=>xs&&Object.keys(xs).length===tipos.length&&tipos.every(x=>Object.hasOwn(xs,x))
const constante=/\b(?:rapidez|velocidad|ritmo|paso) (?:es |se mantiene |permanece )?(?:igual|constante|uniforme|no cambia|fija|sin cambios)|\b(?:mism[oa]|es[ae]|igual|sin cambiar (?:la|el)|mantiene (?:la|el)|conserva (?:la|el)) (?:rapidez|velocidad|ritmo|paso)|\bmovimiento (?:rectilineo )?uniforme\b/
const relativo=/\b(?:otros?|otras?|adicional\w*|extra\w*|mas|prolong\w*|extiend\w*|agreg\w*)\b/
const total=/\b(?:total(?:es)?|en conjunto|acumulad\w*|desde (?:el inicio|el principio)|en todo el (?:tiempo|trayecto))\b/
const tiempoNuevo=/\b(?:y|si|ahora|mant\w*|conserv\w*|en vez de|en lugar de|despues|otros|otras|mas|durante|otro tramo)\b/
const elastico=/\b(?:muelle|resorte|elastico|hooke)\b/
const deformacion=/\b(?:estir\w*|elong\w*|deform\w*|alarg\w*|comprim\w*|compresion|extension|desplaz\w*)\b/
const recta=/\b(?:linea recta|rectiline\w*|trayectoria recta|en recta)\b/
const curva=/\b(?:curva|curvatur\w*|circular|circunferencia|circulo|rotonda|glorieta)\b/
const neta=/\bfuerza (?:neta|resultante|centripeta)\b/
const circuito=/\b(?:corriente|pila|bateria|circuito|resistencia|resistor|voltaje|tension|ohm|intensidad|amperios)\b/
const viaje=/\b(?:avanza\w*|viaja\w*|se mueve|distancia|recorr\w*|rapidez|velocidad|trayecto|desplaza\w*|camina\w*|vuela\w*|corre|navega|senal|propaga\w*)\b/
const modo=/\b(?:fren\w*|aceler\w*|se detiene|aumenta|disminuye|varia\w*|doble|mitad|triple|cambio de sentido|vuelve al inicio|ida y vuelta)\b/
const direccion=/\b(?:apunta\w*|dirig\w*|hacia|direccion|sentido|donde|cero|nula)\b/
function primera(s,x){
 if(!x||!pregunta.test(s))return null
 if(solo(x,'d','F')&&elastico.test(s)&&deformacion.test(s)&&/\bley\b/.test(s)&&!/energia|rotura|no lineal|plastic|oscila|deja de/.test(s)&&x.d.valor>0&&x.F.valor>0){
  return 'Es la ley de Hooke. En el régimen elástico lineal, la magnitud de la fuerza es F = kx. La rigidez es '+n(x.F.valor)+' N ÷ '+n(x.d.valor)+' m = '+n(x.F.valor/x.d.valor)+' N/m.'
 }
 if(solo(x,'d','t')&&constante.test(s)&&viaje.test(s)&&!modo.test(s)&&/\b(?:recorre|avanza|viaja|se desplaza|camina)\s+(?:por|cada) segundo\b/.test(s)&&x.t.valor>0){
  const d=x.d.valor/x.d.k
  return 'A rapidez constante, v = d/t. '+n(d)+' '+x.d.s+' ÷ '+n(x.t.valor)+' s = '+n(d/x.t.valor)+' '+x.d.s+'/s.'
 }
 if(solo(x)&&recta.test(s)&&constante.test(s)&&neta.test(s)&&!curva.test(s)&&/\b(?:cero|nula)\b/.test(s)&&!/cambia de sentido|cambia de direccion|invierte|acelerad|masa variable/.test(s)){
  return 'Sí, si mantiene también el sentido. Con velocidad constante en línea recta la aceleración es cero. Para masa constante en un marco inercial, F neta = ma = 0 N.'
 }
 return null
}
function distancia(s,y,a,x){
 if(!solo(y,'t')||!solo(x,'v','t')&&!solo(x,'d','t')||x.t.valor<=0||!viaje.test(a)||modo.test(s+' '+a))return null
 if(!constante.test(s)&&!constante.test(a)||!tiempoNuevo.test(s)||!constante.test(s)&&!/\b(?:distancia|metros?|kilometros?|recorr\w*|avanz\w*|trayecto)\b/.test(s))return null
 if(/\b(?:potencia|energia|fuerza|salto|dinero|altura|frecuencia|vueltas|cuando llega|cuanto tarda|que rapidez|que velocidad)\b/.test(s))return null
 const v=x.v?.valor??(x.d.valor/x.t.valor)
 const unidad=s.match(/\b(?:cuantos|en) (km|kilometros|m|metros|cm|centimetros|mm|milimetros)\b/)?.[1]??x.d?.s??x.v.s.split('/')[0]
 const u=unidades.get(unidad)
 if(!u||u.tipo!=='d')return null
 const suma=relativo.test(s)&&total.test(s)
 const duracion=y.t.valor+(suma?x.t.valor:0),z=v*duracion/u.k
 if(!seguro(z))return null
 const t=suma?n(x.t.valor)+' s + '+n(y.t.valor)+' s = '+n(duracion)+' s. ':''
 return t+'Mantengo '+n(v/u.k)+' '+u.s+'/s. Con d = vt, '+n(v/u.k)+' × '+n(duracion)+' = '+n(z)+' '+u.s+(suma?' en total.':relativo.test(s)?' adicionales.':'.')
}
function resorte(s,y,a,x){
 if(!solo(x,'d','F')||!elastico.test(a)||!deformacion.test(a)||!x.d.valor||!x.F.valor)return null
 if(/energia|potencial|velocidad|romp\w*|no lineal|plastic|oscila|fuera del|adicional|mas que|deja de|limite elastico/.test(s+' '+a))return null
 const k=x.F.valor/x.d.valor
 if(solo(y,'d')&&/\b(?:newtons?|fuerza|cuantos n|jalar\w*|tirar\w*)\b/.test(s)&&deformacion.test(s)){
  const kn=/\b(?:kn|kilonewtons)\b/.test(s)
  const z=k*y.d.valor
  if(!seguro(z))return null
  return 'Por la ley de Hooke, k = '+n(x.F.valor)+' ÷ '+n(x.d.valor)+' = '+n(k)+' N/m. En el mismo régimen lineal, la fuerza total es F = kx = '+n(k)+' × '+n(y.d.valor)+' = '+n(z)+' N'+(kn?' = '+n(z/1000)+' kN':'')+'.'
 }
 if(solo(y,'F')&&deformacion.test(s)&&!/\b(?:tiempo|trabajo)\b/.test(s)){
  const u=unidades.get(s.match(/\ben (cm|centimetros|metros|m|mm|milimetros)\b/)?.[1]||x.d.s)
  return 'En el mismo régimen elástico k = '+n(k)+' N/m. La deformación es x = F/k = '+n(y.F.valor)+' ÷ '+n(k)+' = '+n(y.F.valor/k/u.k)+' '+u.s+'.'
 }
 return null
}
function aceleracion(s,y,a,x){
 if(!solo(x,'m','F')||!solo(y,'F')||!x.m.valor||!neta.test(a)||!/\baceleracion\b/.test(a))return null
 if(!/\b(?:igual de cargad\w*|misma (?:masa|carga|caja)|mismo (?:objeto|cuerpo|peso)|(?:masa|carga) (?:igual|constante)|sin cambiar (?:la )?masa|conserv\w* (?:la )?masa|mant\w* (?:la )?masa)\b/.test(s))return null
 if(/\b(?:rozamiento|friccion|suma|adicional|mas|opuest\w*|energia|trabajo|menos|agreg\w*|velocidad|distancia|diferencia|retira\w*|quito|resorte)\b/.test(s))return null
 const z=y.F.valor/x.m.valor
 if(!seguro(z))return null
 return 'Conservo la masa de '+n(x.m.valor)+' kg y sustituyo la fuerza neta. La aceleración es a = F/m = '+n(y.F.valor)+' N ÷ '+n(x.m.valor)+' kg = '+n(z)+' m/s².'
}
function consumo(s,y,a,x){
 if(!solo(x,'P','t')||!solo(y,'t')||!/\b(?:potencia|energia|consume|consumo|julios?|joules?)\b/.test(a))return null
 if(!tiempoNuevo.test(s)||!/\b(?:consum\w*|energia|joules?|julios?|kwh|en j|en kj|kilojulios?)\b/.test(s)||/\b(?:apago|apagado|interrump\w*|precio|costo|ahorro|variable|cambi\w* (?:la )?potencia|menos|doble|mitad|triple|por ciento)\b/.test(s+' '+a))return null
 const suma=relativo.test(s)&&total.test(s)
 if(relativo.test(s)&&!suma&&!/\b(?:adicional\w*|extra|cuanta (?:mas )?energia mas|joules mas|julios mas|solo (?:en )?es[eo]s?)\b/.test(s))return null
 const t=y.t.valor+(suma?x.t.valor:0),z=x.P.valor*t
 if(!seguro(z))return null
 const extra=/\bkwh\b/.test(s)?' = '+n(z/3600000)+' kWh':/\b(?:kj|kilojulios?|kilojoules?)\b/.test(s)?' = '+n(z/1000)+' kJ':/\bwh\b/.test(s)?' = '+n(z/3600)+' Wh':''
 return (suma?'Tiempo total de '+n(x.t.valor)+' s + '+n(y.t.valor)+' s = '+n(t)+' s. ':'')+'A potencia constante, E = P × t = '+n(x.P.valor)+' W × '+n(t)+' s = '+n(z)+' J'+extra+'.'
}
function flotacion(s,y,a,x){
 if(!solo(x,'m','V')||!x.V.valor||!x.m.valor||!/\bdensidad\b/.test(a)||!solo(y,'rho')||!y.rho.valor)return null
 if(!/\b(?:flota\w*|hunde\w*|hundir\w*|a flote|se hund\w*|sumergid\w*)\b/.test(s)||!/\b(?:agua|liquido|fluido|aceite|mar|medio)\b/.test(s))return null
 const cambios=s.replace(/\bno (?:se )?(?:absorb\w*|disuelv\w*|mezcla\w*|deforma\w*|comprim\w*)\b/g,'').replace(/\bni (?:se )?(?:absorb\w*|disuelv\w*|mezcla\w*|deforma\w*|comprim\w*)\b/g,'')
 if(/\b(?:absorb\w*|disuelv\w*|mezcla\w*|deforma\w*|comprim\w*|hielo|atar\w*|sujet\w*|fuerza externa|porcentaje|fraccion)\b/.test(cambios))return null
 const rho=x.m.valor/x.V.valor,fluido=y.rho.valor
 if(!seguro(rho))return null
 const z=Math.abs(rho-fluido)<1e-10*fluido?'Tienen la misma densidad. Hay equilibrio de flotación si está completamente sumergida.':rho<fluido?'Flota. Su densidad media es menor que la del líquido.':'Se hunde. Su densidad media es mayor que la del líquido.'
 return z+' Comparo ρ = m/V = '+n(x.m.valor)+' kg ÷ '+n(x.V.valor)+' m³ = '+n(rho)+' kg/m³ con '+n(fluido)+' kg/m³. Supongo que conserva su masa y volumen y que no hay sujeciones externas.'
}
function giro(s,y,a,x){
 if(!solo(x)||!solo(y)||!recta.test(a)||!constante.test(a)||!curva.test(s)||!constante.test(s)||!neta.test(s)||!direccion.test(s))return null
 if(/\b(?:frena\w*|acelera|aument\w*|disminu\w*|reduce|tangencial|rotante|centrifuga|variable|sin curva|no entra)\b/.test(s))return null
 return 'La fuerza neta es centrípeta y apunta hacia el centro de la curva. Aunque la rapidez sea constante, cambia la dirección de la velocidad. En un marco inercial la aceleración radial es v²/r, así que F = mv²/r.'
}
function corriente(s,y,a,x){
 if(!solo(x,'U','R')||!x.R.valor||!circuito.test(a)||!/\b(?:corriente|intensidad|amperios?|ohm)\b/.test(a))return null
 if(!solo(y,'R')&&!solo(y,'U')||!/\b(?:corriente|amperios?|amperes?|intensidad|cuantos a)\b/.test(s))return null
 if(!/\b(?:sustitu\w*|cambi\w*|reemplaz\w*|conservo|mantengo|misma|mismo|en lugar de|en vez de|ahora|si uso)\b/.test(s))return null
 if(/\b(?:en serie|paralelo|adicional|agrego|agregamos|anado|otra resistencia|segunda resistencia|corriente alterna|no ohmic\w*|suma|combino|cortocircuito|variacion|mas|menos|doble|mitad|triple)\b/.test(s+' '+a))return null
 const U=(y.U??x.U).valor,R=(y.R??x.R).valor
 if(!R||!seguro(U/R))return null
 return 'Conservo '+(y.U?'la resistencia de '+n(R)+' Ω':'la tensión de '+n(U)+' V')+'. Para una resistencia óhmica, I = V/R = '+n(U)+' V ÷ '+n(R)+' Ω = '+n(U/R)+' A'+(/\b(?:miliamperios?|ma)\b/.test(s)?' = '+n(1000*U/R)+' mA':'')+'.'
}
const funciones=[distancia,resorte,aceleracion,consumo,flotacion,giro,corriente]
const temas=[viaje,elastico,neta,/\b(?:foco|consumo|potencia|bombilla|lampara|energia)\b/,/\b(?:pieza|objeto|densidad|fluido|bloque)\b/,curva,circuito]
function concuerda(s,a,i){
 const nombre=s.match(/\b(?:al|a la|a las|a los|el|la) (?:tema de (?:la |el )?)?([a-z]{3,})\b/)?.[1]
 if(nombre&&new RegExp('\\b'+nombre+'\\b').test(a))return true
 return temas[i].test(s)&&temas[i].test(a)
}
export function continuarFis60(q,historia=[]){
 if(!valido(q)||!Array.isArray(historia))return null
 const s=limpio(q)
 if(!pregunta.test(s)||bloquear.test(s)||ruptura.test(s)||factor.test(s))return null
 const y=leer(s)
 if(!y)return null
 const directa=primera(s,y)
 if(directa)return directa
 const regresa=retorno.test(s)
 // Sin petición expresa de volver, sólo se autoriza el antecedente inmediato.
 const pasos=historia.slice(regresa?-8:-1).reverse()
 for(const previo of pasos){
  if(!valido(previo))return null
  const a=limpio(previo)
  if(bloquear.test(a)||factor.test(a))continue
  const x=leer(a)
  if(!x)continue
  for(const [i,calcular] of funciones.entries()){
   if(regresa&&!concuerda(s,a,i))continue
   const r=calcular(s,y,a,x)
   if(r)return r
  }
 }
 return null
}
