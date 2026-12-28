// Transferencia entre magnitudes. Las fichas y cálculos de 59 siguen siendo
// la autoridad para la primera respuesta. En mensajes posteriores guardamos
// papeles físicos, valores SI y restricciones, nunca el texto del usuario.
import {conceptosFisica59,resolverFisica59,agruparCifras59} from './fisica59.mjs'
import {conceptosMatematica59} from './matematica59.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const fichas=new Map([...conceptosFisica59,...conceptosMatematica59].map(f=>[f.id,f]))
const fmt=n=>Number(n.toPrecision(10)).toString()
const normal=q=>agruparCifras59(q).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .replace(/(?<=\d),(?=\d)/g,'.').replace(/−/g,'-').replace(/(?<!\p{L})MJ\b/gu,'megajulios')
 .replace(/(?<!\p{L})MW\b/gu,'megavatios').replace(/(?<!\p{L})MHz\b/gu,'megahercios')
 .replace(/(?<!\p{L})MPa\b/gu,'megapascales')
 .replace(/\s*\/\s*/g,'/').replace(/\^2|²/g,'2').replace(/\^3|³/g,'3')
 .toLowerCase().replace(/\s+/g,' ').trim()
const sigue=/^(?:(?:pero|entonces|y|ahora|si|luego|con|cambio|cambia|usa|esta vez|en cambio|en vez|mejor|perdon|corrijo|prueba|manteniendo|conservando|bajo|subo|supongamos|con eso|para el mismo)\b)|\b(?:la misma|el mismo|mismas|mismos|es[ae]s? |anterior|tambien|resultado|en su lugar|en vez de|en lugar de|otra vez|su (?:rapidez|energia|momento|potencia|velocidad|masa))\b/
const evitar=/\b(?:olvida\w*|borra\w*|no (?:calcules|resuelvas|digas|contestes|expliques|quiero|te pedi|respondas)|nunca|escribe|dibuja|relato|cuento|historia|cuentame un|personaje|jueg\w*|en mi casa|anota|guarda|memoriza|recuerda que|aprend\w*|conjuga|traduce|traduccion|dosis|pastilla\w*|medicina\w*|privad[oa]|reservad[oa]|precio|cuesta|costaba|costo|cuestan|pesos|compra|compro|descuento|pago|vale la pena|confidencial|cambi\w* de tema|otra cosa|verific\w* si|verdadero o falso|es cierto|es verdad|dimensional\w*|dimensiones|densidad (?:poblacional|demografica|de poblacion)|presion arterial)\b/
const solicita=/[?¿]|\b(?:dime|explic\w*|calcula\w*|como|cual|cuant[ao]s?|que (?:es|pasa|ocurre|sucede|cambia|valor)|define|determina|halla|obten|encuentra|deriva|resuelve)\b/
const magnitudes={
 m:['la masa','kg','masa|peso en kilos'],
 m1:['la primera masa','kg','primera masa|masa (?:uno|1)|una de las masas|una (?:sola )?masa|masa del primer cuerpo'],
 m2:['la segunda masa','kg','segunda masa|masa (?:dos|2)|otra masa|masa del segundo cuerpo'],
 q1:['la primera carga','C','primera carga|carga (?:uno|1)|una de las cargas|una (?:sola )?carga'],
 q2:['la segunda carga','C','segunda carga|carga (?:dos|2)|otra carga'],
 v:['la rapidez','m/s','(?:modulo de la )?velocidad(?: media| de propagacion)?|rapidez(?: media| promedio)?|(?:mas )?(?:rapid[oa]|deprisa|veloz)|celeridad'],
 t:['el tiempo','s','(?:intervalo de )?tiempo(?: transcurrido)?|duracion|tiempo de viaje|trayecto temporal|tarda\\w*|demora\\w*'],
 d:['la distancia','m','distancia(?: recorrida)?|desplazamiento|recorrido|trayecto|camino|longitud|separacion|avance'],
 a:['la aceleración','m/s²','aceleracion'],
 dv:['el cambio de velocidad','m/s','(?:cambio|variacion|aumento|incremento) (?:de la |de )?(?:velocidad|rapidez)'],
 g:['la gravedad','m/s²','(?:aceleracion (?:de la )?)?gravedad|campo gravitatorio'],
 F:['la fuerza','N','fuerza(?: neta| resultante| aplicada| gravitatoria| de gravedad| electrica| electrostatica| centripeta| media| elastica| normal)?|empujon'],
 K:['la energía cinética','J','energia(?: cinetica)?|cinetica'],
 W:['el trabajo','J','trabajo(?: realizado| mecanico)?|energia transferida'],
 U:['la energía potencial','J','energia(?: potencial)?(?: elastica| gravitatoria)?'],
 E:['la energía','J','energia(?: del foton| de cada foton)?'],
 P:['la potencia','W','potencia(?: media| electrica| mecanica)?'],
 p:['la magnitud del momento lineal','kg·m/s','momento(?: lineal)?|cantidad de movimiento|impetu'],
 J:['la magnitud del impulso','N·s','impulso(?: mecanico)?'],
 r:['el radio','m','radio|diametro'],
 A:['el área','m²','area(?: de contacto| del circulo)?|superficie(?: de contacto)?'],
 L:['la longitud','m','longitud(?: de la cuerda| del hilo)?|cuerda|hilo|largo'],
 b:['la base','m','base|ancho|anchura'],
 h:['la altura','m','(?:diferencia de |cambio de |variacion de )?altura|desnivel|elevacion'],
 l:['el lado','m','lado(?:s)?|arista(?:s)?'],
 C:['la circunferencia','m','circunferencia|perimetro'],
 V:['el volumen','m³','volumen'],
 rho:['la densidad','kg/m³','densidad(?: de masa)?'],
 pres:['la presión','Pa','presion(?: media)?'],
 Vt:['el voltaje','V','voltaje|tension|diferencia de potencial'],
 I:['la corriente','A','corriente(?: electrica)?|intensidad(?: de corriente)?|amperaje'],
 R:['la resistencia','Ω','resistencia(?: electrica)?'],
 f:['la frecuencia','Hz','frecuencia(?: de la onda)?'],
 lam:['la longitud de onda','m','longitud de onda|distancia entre (?:dos )?crestas'],
 T:['el periodo','s','periodo|tiempo de (?:una )?oscilacion'],
 k:['la constante elástica','N/m','constante(?: elastica| del resorte| del muelle)?|rigidez'],
 x:['la deformación','m','elongacion|deformacion|estiramiento|alargamiento|compresion|desplazamiento'],
 temp:['la temperatura absoluta','K','temperatura(?: absoluta)?'],
 n:['la cantidad de sustancia','mol','(?:numero de )?moles|cantidad de sustancia']
}
const nombre=x=>magnitudes[x][0]
const unidad=x=>magnitudes[x][1]
const dato=(x,n)=>fmt(n)+' '+unidad(x)
const fichar=(clave,tema,indicio,formula,salida,variables,coef,condicion)=>({
 clave,tema:fichas.get(tema.includes('-')?tema:'fis-'+tema).nombre,
 indicio,formula,salida,potencias:{[salida]:-1,...variables},coef,condicion
})
// En cada relación C * producto(x_i^p_i) = 1 el exponente del resultado
// habitual vale -1. Despejar otra variable o comparar escenarios es la misma
// operación para todas las leyes. Cada papel posee su propia unidad SI.
const clasica='mecánica clásica a velocidades pequeñas frente a la de la luz'
const leyes=[
 fichar('K','cinetica',/\b(?:energia (?:cinetica|de movimiento|del movimiento)|cinetica (?:clasica|de traslacion)|k = mv2)/,'K = mv²/2','K',{m:1,v:2},.5,clasica),
 fichar('p','momento',/\b(?:momento lineal|cantidad de movimiento|impetu)\b/,'|p| = m|v|','p',{m:1,v:1},1,clasica),
 fichar('Fc','centripeta',/\b(?:fuerza centripeta|fuerza radial)\b/,'F = mv²/r','F',{m:1,v:2,r:-1},1,'movimiento circular con radio positivo'),
 fichar('G','gravedad',/\b(?:gravitacion universal|fuerza (?:de (?:atraccion )?gravedad|gravitatoria|gravitacional)|atraccion (?:newtoniana|gravitatoria|gravitacional))\b/,'F = Gm₁m₂/r²','F',{m1:1,m2:1,d:-2},6.67430e-11,'masas puntuales o esferas separadas y distancia entre centros'),
 fichar('Q','coulomb',/\b(?:ley de coulomb|fuerza (?:electrica|electrostatica))\b/,'|F| = k|q₁q₂|/r²','F',{q1:1,q2:1,d:-2},null,'cargas puntuales en un medio sin cambios y separación positiva'),
 fichar('W','trabajo',/\b(?:trabajo (?:mecanico|de una fuerza|en fisica)|cuanto trabajo|trabajo en (?:julios|joules))\b/,'W = Fd cos θ','W',{F:1,d:1},1,'fuerza constante y ángulo fijo respecto al desplazamiento'),
 fichar('J','impulso',/\b(?:impulso mecanico|impulso de (?:una|la) fuerza)\b/,'J = FΔt','J',{F:1,t:1},1,'fuerza constante en la misma dirección'),
 fichar('U','potencial',/\b(?:energia potencial gravitatoria|energia (?:potencial )?gravitacional)\b/,'ΔU = mgΔh','U',{m:1,g:1,h:1},1,'cambio de altura respecto al mismo nivel y gravedad uniforme en cada caso'),
 fichar('peso','peso',/\b(?:peso gravitatorio|peso de (?:una|la) masa|peso en newtons)\b/,'P = mg','F',{m:1,g:1},1,'campo gravitatorio uniforme, sin incluir otras fuerzas'),
 fichar('res','resorte',/\b(?:energia (?:potencial )?elastica|energia (?:almacenada )?(?:en|de) (?:un|el) (?:resorte|muelle))\b/,'U = kx²/2','U',{k:1,x:2},.5,'resorte lineal, deformación medida desde el equilibrio'),
 fichar('hooke','resorte',/\b(?:ley de hooke|fuerza elastica)\b/,'|F| = k|x|','F',{k:1,x:1},1,'régimen elástico lineal'),
 fichar('F','fuerza',/\b(?:segunda ley de newton|ley fundamental de la dinamica|fuerza (?:neta|resultante)|f\s*=\s*m\s*[*·]?\s*a)\b/,'F = ma','F',{m:1,a:1},1,'marco inercial y masa constante en cada movimiento'),
 fichar('acel','aceleracion',/\b(?:aceleracion media|aceleracion promedio)\b/,'a = Δv/Δt','a',{dv:1,t:-1},1,'aceleración media en un eje fijo con tiempo positivo'),
 fichar('v','rapidez',/\b(?:rapidez (?:media|promedio)|velocidad escalar media)\b/,'v = d/t','v',{d:1,t:-1},1,'distancia total y tiempo positivo, incluidas las paradas'),
 fichar('vm','velocidad',/\bvelocidad (?:media|promedio)\b/,'v = Δx/Δt','v',{d:1,t:-1},1,'movimiento rectilíneo en un solo sentido, usando el desplazamiento y el tiempo total'),
 fichar('I','ohm',/\b(?:ley de ohm|corriente (?:electrica|que circula)|intensidad de corriente|circuito ohmico)\b/,'I = V/R','I',{Vt:1,R:-1},1,'elemento óhmico con resistencia positiva'),
 fichar('Pe','electrica',/\bpotencia electrica\b/,'P = VI','P',{Vt:1,I:1},1,'corriente continua y signos de consumo'),
 fichar('P','potencia',/\b(?:potencia (?:mecanica|media)|trabajo por segundo)\b/,'P = W/Δt','P',{W:1,t:-1},1,'trabajo realizado durante un intervalo positivo'),
 fichar('rho','densidad',/\bdensidad(?: de masa)?\b/,'ρ = m/V','rho',{m:1,V:-1},1,'masa total y volumen positivo'),
 fichar('gas','gas',/\b(?:ley de (?:los )?gases ideales|gas ideal)\b/,'p = nRT/V','pres',{n:1,temp:1,V:-1},8.314462618,'gas ideal en equilibrio y temperatura absoluta en kelvin'),
 fichar('pres','presion',/\b(?:presion(?: media| mecanica)?|fuerza por unidad de area)\b/,'p = F/A','pres',{F:1,A:-1},1,'fuerza normal y área de contacto positiva'),
 fichar('pend','pendulo',/\bpendulo(?: simple)?\b/,'T = 2π√(L/g)','T',{L:.5,g:-.5},2*Math.PI,'péndulo ideal con oscilaciones pequeñas'),
 fichar('osc','oscilador',/\b(?:periodo (?:de un|del) (?:sistema masa[ -]resorte|resorte|muelle)|oscilador masa[ -]resorte)\b/,'T = 2π√(m/k)','T',{m:.5,k:-.5},2*Math.PI,'masa puntual y resorte ideal en régimen lineal'),
 fichar('foton','foton',/\b(?:foton(?:es)?|energia de (?:un |cada )?foton)\b/,'E = hf','E',{f:1},6.62607015e-34,'energía por fotón'),
 fichar('fotonL','foton',null,'E = hc/λ','E',{lam:-1},6.62607015e-34*299792458,'longitud de onda en el vacío'),
 fichar('lam','onda',/\b(?:longitud de onda|velocidad de propagacion (?:de una|de la) onda)\b/,'λ = v/f','lam',{v:1,f:-1},1,'onda periódica y rapidez de fase'),
 fichar('freq','frecuencia',/\b(?:frecuencia y periodo|periodo y frecuencia|frecuencia de oscilacion)\b/,'f = 1/T','f',{T:-1},1,'repetición periódica estable'),
 fichar('cir','mat-circulo',/\b(?:circulo|area circular|area del disco)\b/,'A = πr²','A',{r:2},Math.PI,'círculo plano'),
 fichar('circ','mat-circulo',/\bcircunferencia\b/,'C = 2πr','C',{r:1},2*Math.PI,'circunferencia plana'),
 fichar('cuad','mat-area',/\b(?:area (?:de un|del) cuadrado|cuadrado de lado)\b/,'A = l²','A',{l:2},1,'cuadrado plano'),
 fichar('rect','mat-area',/\barea (?:de un|del) rectangulo\b/,'A = bh','A',{b:1,h:1},1,'rectángulo plano'),
 fichar('tri','mat-area',/\barea (?:de un|del) triangulo\b/,'A = bh/2','A',{b:1,h:1},.5,'altura perpendicular a la base elegida'),
 fichar('cubo','mat-volumen',/\bvolumen (?:de un|del) cubo\b/,'V = l³','V',{l:3},1,'aristas de igual longitud'),
 fichar('esf','mat-volumen',/\bvolumen (?:de una|de la) esfera\b/,'V = 4πr³/3','V',{r:3},4*Math.PI/3,'esfera de radio positivo'),
 fichar('cil','mat-volumen',/\bvolumen (?:de un|del) cilindro\b/,'V = πr²h','V',{r:2,h:1},Math.PI,'cilindro circular y altura perpendicular a sus bases')
]
const porClave=new Map(leyes.map(l=>[l.clave,l]))
const llaves=l=>Object.keys(l.potencias)
const entradas=(l,obj)=>llaves(l).filter(x=>x!==obj)
// Dos ecuaciones pueden compartir una magnitud sin que compartan un caso
// físico. Se declaran los pares compatibles, no las respuestas ni los
// exponentes resultantes. Eliminar z de A y B equivale a B × A^(-b_z/a_z).
const composiciones=[]
for(const [familia,condicion] of [
 [['I','Pe'],'el mismo componente óhmico en corriente continua, con resistencia positiva'],
 [['K','p','Fc'],clasica],
 [['v','K','p'],'rapidez constante durante el trayecto y mecánica clásica'],
 [['F','pres'],'la fuerza neta es la fuerza normal repartida sobre el área indicada'],
 [['rho','peso','U'],'masa homogénea o densidad media y gravedad uniforme'],
 [['res','hooke'],'el mismo resorte ideal dentro del rango lineal'],
 [['U','peso'],'campo uniforme en cada caso y misma referencia de altura']
]){
 for(const a of familia.map(k=>porClave.get(k)))for(const b of familia.map(k=>porClave.get(k))){
  if(a===b||Object.hasOwn(a.potencias,b.salida))continue
  for(const z of llaves(a).filter(x=>Object.hasOwn(b.potencias,x))){
   const clave=a.clave+'>'+b.clave+'-'+z
   if(porClave.has(clave))continue
   const e=-b.potencias[z]/a.potencias[z],potencias={...b.potencias}
   for(const [x,p] of Object.entries(a.potencias)){
    potencias[x]=(potencias[x]??0)+p*e
    if(potencias[x]===0)delete potencias[x]
   }
   const formula='Combino '+a.formula+' con '+b.formula+' y elimino '+nombre(z)
   const c={...b,clave,potencias,coef:b.coef*a.coef**e,formula,condicion,origen:a.clave,destino:b.clave,nexo:z}
   porClave.set(clave,c)
   composiciones.push(c)
  }
 }
}
function resp(l,estado,texto,razon=l.formula){return {texto,estado,tema:l.tema,razon}}

// Una misma medida no determina por sí sola el papel que desempeña.
// El contexto elige entre longitud de onda, radio, distancia, altura, etc.
const escalas=new Map()
function u(simbolo,k,...alias){for(const a of alias)escalas.set(a,{simbolo,k})}
u('kg',1,'kg','kilo','kilos','kilogramo','kilogramos')
u('kg',.001,'g','gramo','gramos')
u('kg',1e-6,'mg','miligramo','miligramos')
u('m',1,'m','metro','metros')
u('m',.001,'mm','milimetro','milimetros')
u('m',.01,'cm','centimetro','centimetros')
u('m',1000,'km','kilometro','kilometros')
u('m²',1,'m2','metro cuadrado','metros cuadrados')
u('m²',1e-4,'cm2','centimetro cuadrado','centimetros cuadrados')
u('m³',1,'m3','metros cubicos','metro cubico')
u('m³',.001,'l','lt','litros','litro')
u('m³',1e-6,'cm3','ml','mililitro','mililitros')
u('kg/m³',1,'kg/m3')
u('kg/m³',1e3,'g/cm3','g/ml')
u('s',1,'s','seg','segundo','segundos')
u('s',60,'min','minuto','minutos')
u('s',3600,'h','hora','horas')
u('m/s',1,'m/s','m/seg','metros por segundo','metro por segundo')
u('m/s',.01,'cm/s','centimetros por segundo')
u('m/s',1/3.6,'km/h','kmh','kilometros por hora')
u('m/s',1e3,'km/s','kilometros por segundo')
u('m/s²',1,'m/s2','m/s/s','metros por segundo al cuadrado','metros por segundo cuadrado')
u('kg·m/s',1,'kg·m/s','kg m/s','kg*m/s')
u('N·s',1,'n·s','n s','n*s')
u('J',1,'j','julio','julios','joule','joules')
u('J',1e3,'kj','kilojulios','kilojoules')
u('J',1e6,'megajulios')
u('N',1,'n','newton','newtons')
u('N',1000,'kn','kilonewtons')
u('N/m',1,'n/m','newtons por metro')
u('W',1,'w','watt','watts','vatio','vatios')
u('W',1e3,'kw','kilovatios','kilowatts')
u('W',1e6,'megavatios')
u('V',1,'v','volt','volts','voltios','voltio')
u('V',.001,'mv','milivoltios')
u('A',1,'a','amperios','amperio','amperes','ampere')
u('A',.001,'ma','miliamperios')
u('Ω',1,'ω','ohm','ohms','ohmio','ohmios')
u('Ω',1e3,'kω','kohm','kohms','kiloohmios')
u('Hz',1,'hz','hertz','hercio','hercios')
u('Hz',1e3,'khz','kilohercios')
u('Hz',1e6,'megahercios')
u('Pa',1,'pa','pascal','pascales')
u('Pa',1e3,'kpa','kilopascales')
u('Pa',1e6,'megapascales')
u('K',1,'k','kelvin')
u('mol',1,'mol','moles')
u('°',1,'°','grado','grados')
const serie=[...escalas.keys()].sort((x,y)=>y.length-x.length).map(k=>k.replace(/\*/g,'\\*')).join('|')
const medida=new RegExp('(?<![\\p{L}\\d.,/])([+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?)\\s*('+serie+')(?![\\p{L}\\d_/^])','gu')
const apto=n=>Number.isFinite(n)&&Math.abs(n)<=1e60
function leer(s,l){
 const cantidades={},repetidos=new Set(),numeros=[]
 let falta=false,angulo=null
 const polar=/\b(?:perpendicular\w*|sentido (?:opuesto|contrario|inverso)|direccion (?:contraria|opuesta)|se opone|mismo sentido|misma direccion|direccion del empujon|paralel[ao]\w*)\b/
 if(l.clave==='W'&&polar.test(s))angulo=/perpendicul/.test(s)?90:/opuest|contrari|inverso|se opone/.test(s)?180:0
 const resto=s.replace(medida,(t,n,a,i)=>{
  const {simbolo,k}=escalas.get(a)
  if(a==='a'&&!Object.hasOwn(l.potencias,'I'))return t
  const valor=Number(n)*k
  if(!apto(valor)){falta=true;return ''}
  if(simbolo==='°'&&l.clave==='W'){
   if(angulo!==null&&angulo!==valor)falta=true
   angulo=valor
   return ''
  }
  const candidatos=llaves(l).filter(x=>unidad(x)===simbolo)
  let x=candidatos[0]
  if(!x){falta=true;return ''}
  if(candidatos.length>1){
   const contexto=s.slice(Math.max(0,i-32),i)
   const seg=candidatos.find(j=>new RegExp('(?:'+magnitudes[j][2]+') (?:es |mide |vale |pasa a |sera |de |a |es de )?$').test(contexto))
   if(seg)x=seg
   else if(l.clave==='G'&&Object.hasOwn(cantidades,'m1'))x='m2'
   else if(l.clave!=='G'){falta=true;return ''}
  }
  const v=x==='r'&&/\bdiametro\b/.test(s)?valor/2:valor
  if(Object.hasOwn(cantidades,x))repetidos.add(x)
  cantidades[x]=v
  numeros.push({x,v})
  return ' '
 })
 return {cantidades,repetidos,numeros,angulo,falta:falta||/\d/.test(resto.replace(/\b(?:m\/s|m|cm|kg\/m|g\/cm)[23]\b/g,' '))}
}

// El orden lingüístico es independiente del orden de los argumentos en la
// fórmula. Los artículos «la» y «el» no bastan para identificar el argumento.
const referencias=new Map([...porClave.values()].map(l=>[l.clave,llaves(l).map(x=>[x,new RegExp('\\b(?:'+magnitudes[x][2]+')\\b','g')])]))
function papeles(s,l){
 const filas=[]
 for(const [x,re] of referencias.get(l.clave))for(const m of s.matchAll(re))filas.push({x,i:m.index,j:m.index+m[0].length})
 return filas.sort((a,b)=>a.i-b.i||b.j-a.j).filter((m,i,t)=>!t.slice(0,i).some(p=>p.i<=m.i&&p.j>=m.j))
}
const factoresVerbales=/\b(?:(?:se )?(?:dupli(?:c\w*|qu\w*)|dobl(?:e|o|a|amos|ar|ara|ase|ando|en|an)|tripli(?:c\w*|qu\w*)|triple|cuadrupli(?:c\w*|qu\w*)|cuadruple|quintupli(?:c\w*|qu\w*)|quintuple|sextuple|decuple)|mitad|terci[oa]|tercera parte|cuarto|cuarta parte|quinta parte|decima parte)\b/
const escritos={dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10}
const escalaNumerica=/(?:\b(?:multiplic\w* por|divid\w* (?:entre|por)|part\w* entre) (?:(?:el|la|su) [a-z]+ )?|\b(?:multiplic\w*|divid\w*) (?:[a-z]+ ){1,8}(?:por|entre) )(\d+(?:\.\d+)?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\b|\b(\d+(?:\.\d+)?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) veces\b/
const fraccionFactor=/\b(?:pasa|cambia|disminuye|se reduce|reduzco|reduje|baja|cae|sube|se queda|aumenta|llevo|va|viaja) (?:el |la |su )?(?:[a-z]+ ){0,3}?(?:a|al|a la) (\d+(?:\.\d+)?)\s*(?:\/(\d+)|(%|por ciento\b))/
const porcentual=/\b(aument\w*|sub\w*|crec\w*|increment\w*|baj\w*|disminu\w*|redu\w*|cae\w*) (?:el |la |su )?(?:\w+ ){0,3}?(\d+(?:\.\d+)?)\s*(?:%|por ciento\b)/
const fijo=/\b(?:constante\w*|mant\w*|conserv\w*|fij[oa]s?|igual\w*|sin (?:cambiar|variar|modificar|tocar|que cambie)|no (?:cambia|cambio|modifico|varia)|mism[oa]s?|invariable\w*)\b/
const dobleClave=/\b(?:ambas|las dos|cada una de las|todas las)\s+(?:masas|cargas)\b/
const razonPositiva=k=>Number.isFinite(k)&&k>0&&k<=1e12
function factor(s){
 let m=s.match(fraccionFactor)
 if(m)return {i:m.index,j:m.index+m[0].split(' ')[0].length,k:Number(m[1])/(m[3]?100:Number(m[2]))}
 m=s.match(porcentual)
 if(m){
  const sube=/^(?:aument|sub|crec|increment)/.test(m[1])
  const k=Number(m[2])/100
  return {i:m.index,j:m.index+m[1].length,k:/\b(?:al|a un) \d/.test(m[0])?k:1+(sube?1:-1)*k}
 }
 m=s.match(escalaNumerica)
 if(m){
  const a=m[1]??m[2],k=escritos[a]??Number(a)
  return {i:m.index,j:m.index+m[0].split(' ')[0].length,k:/^divid|^part/.test(m[0])?1/k:k}
 }
 m=s.match(factoresVerbales)
 if(!m)return null
 const a=m[0].replace(/^se /,'')
 const k=/^tri/.test(a)?3:/^cuadru/.test(a)?4:/^quintuple|^quintupl/.test(a)?5:/^sext/.test(a)?6:/^decup/.test(a)?10:
  /^mitad/.test(a)?.5:/^ter/.test(a)?1/3:/^cuart/.test(a)?.25:/^quinta/.test(a)?.2:/^decima/.test(a)?.1:2
 return {i:m.index,j:m.index+m[0].length,k}
}
function masCerca(roles,op){
 const orden=[...roles].sort((a,b)=>dist(a)-dist(b))
 function dist(p){return p.i>=op.j?p.i-op.j:p.j<=op.i?op.i-p.j:0}
 return orden[0]?.x
}
const pide=/\b(?:(?:cual|que|cuant[oa]s?|como|por cuanto|cuantas veces|en que factor|por que factor)\b|calcula|halla|determina|dime|quiero (?:saber|calcular))\b/
function objetivoExplicito(s,l){
 const partes=s.split(/[?¿,;]|(?:\b(?:si|cuando|con tal de que|al (?:duplicar|triplicar|duplicarse|cambiar|pasar)|sabiendo que)\b)/)
 for(const parte of partes.reverse()){
  const inicio=parte.match(pide)
  if(!inicio||factor(parte))continue
  const roles=papeles(parte.slice(inicio.index),l)
  if(roles.length)return roles[0].x
 }
 return null
}
function leerCambios(s,l,previo){
 const factores={},fijas=new Set(),xTodas=llaves(l)
 let suelto=null,conflicto=false,ajeno=false
 const porPareja=l.clave==='G'?['m1','m2']:l.clave==='Q'?['q1','q2']:null
 const separado=s.replace(/\b((?:que|como) (?:pasa|sucede|ocurre|cambia|se modifica|queda))\b/g,', $1').replace(/\ben (?:vez|lugar) de eso\b/g,'ahora').replace(/\b(mant\w*|conserv\w*|sin cambiar|sin variar|sin modificar|sin tocar|manteniendo fija?) (?=el |la |los |las |su )/g,', $1 ')
 const partes=separado.split(/[,;?¿]|\b(?:y|e|o|si|pero|mientras(?: que)?|a la vez que|en cambio|cuando|aunque)\b/g)
 for(const [indice,parte] of partes.entries()){
  if(!parte.trim())continue
  const op=factor(parte)
  const roles=papeles(parte,l)
  const pareja=porPareja&&dobleClave.test(parte)&&!/\b(?:distancia|separacion|fuerza)\b/.test(parte)
  if(!op){
   if(roles.length===1&&!fijo.test(parte)&&!pide.test(parte)&&!(roles[0].x===previo.objetivo&&/\b(?:se reduce|aumenta|cambia|disminuye|crece)\b/.test(parte)&&s.includes('?'))){
    const [unica]=roles,otros=(parte.slice(0,unica.i)+parte.slice(unica.j)).replace(/\b(?:el|la|su|tambien|ademas|ambas|ambos|un|una|a la vez|juntas|juntos|solo)\b/g,'').trim()
    const antes=partes[indice-1]??'',despues=partes[indice+1]??''
    // Un solo verbo puede gobernar dos argumentos coordinados, en ambos
    // órdenes. Sin un cambio cuantificado, no asumo que se mantiene fijo.
    const comun=!otros&&(factor(antes)||(/\b(?:\w*can|\w*lan|aumentan|disminuyen|suben|bajan|reducen|son|pasan)\b/.test(despues)&&factor(despues)))
    if(comun&&razonPositiva(comun.k)){factores[unica.x]=comun.k;continue}
    if(/\b(?:aument\w*|redu\w*|disminu\w*|cambi\w*|sub\w*|baj\w*|crec\w*|varia\w*)\b/.test(parte)&&!/\d/.test(parte)){conflicto=true;continue}
   }
   if(/\b(?:tambien|igualmente|otro tanto)\b/.test(parte)&&roles.length&&!pide.test(parte)&&!/\b(?:cambi\w*|crec\w*|redu\w*|aument\w*)\b/.test(parte)){
    const mismo=[...new Set(Object.values(factores))]
    if(mismo.length!==1)conflicto=true
    else for(const r of roles)factores[r.x]=mismo[0]
   }else if(fijo.test(parte)){
    for(const x of pareja?porPareja:roles.map(x=>x.x))fijas.add(x)
    if(/\d/.test(parte))for(const {x} of leer(parte,l).numeros)fijas.add(x)
   }
   continue
  }
  if(!razonPositiva(op.k)||/\b(?:no|nunca|sin|en vez de|en lugar de|o bien)\b/.test(parte)){conflicto=true;continue}
  const otra=factor(parte.slice(op.j))
  if(otra&&otra.k!==op.k)conflicto=true
  if(roles.length>1&&/\b(?:(?:cambio|variacion) (?:en|de)|tambien cambia|tambien aumenta|tambien disminuye)\b/.test(parte))conflicto=true
  const x=masCerca(roles,op)
  const ambas=!pareja&&!x&&/\b(?:ambas|ambos|las dos|los dos|las dos variables)\b/.test(parte)&&entradas(l,previo.objetivo).length===2
  const para=pareja?porPareja:ambas?entradas(l,previo.objetivo):x?[x]:[]
  if(!para.length){
   if(/\b(?:tiempo|distancia|masa|radio|volumen|fuerza|velocidad|aceleracion|altura|energia|area|carga|frecuencia|peso|temperatura|potencia|resistencia|corriente|precio|litros|dias|horas|anos)\b/.test(parte))ajeno=true
   if(suelto!==null)conflicto=true
   suelto=op.k
  }else for(const y of para){
   if(Object.hasOwn(factores,y))conflicto=true
   factores[y]=op.k
  }
 }
 if(suelto!==null&&!ajeno){
  const libres=xTodas.filter(x=>x!==previo.objetivo&&!fijas.has(x)&&!Object.hasOwn(factores,x))
  if(libres.length===1){factores[libres[0]]=suelto;suelto=null}
 }
 if(ajeno)return {ajeno:true}
 if(Object.keys(factores).some(x=>fijas.has(x)))conflicto=true
 return {factores,fijas,suelto,conflicto}
}

// Resolver un monomio sin redondear cantidades intermedias. Las incógnitas
// y los factores positivos usan el mismo despeje por potencias.
const exponente=(l,y,x)=>-l.potencias[x]/l.potencias[y]
function resolver(l,y,datos,angulo,relativo=false){
 let coef=relativo?1:l.coef
 if(coef===null)return null
 if(!relativo&&l.clave==='W'){
  if(!Number.isFinite(angulo)||angulo<0||angulo>180)return null
  coef=angulo===90?0:Math.cos(angulo*Math.PI/180)
 }
 let z=coef**(-1/l.potencias[y])
 for(const x of entradas(l,y)){
  const v=datos[x]??(relativo?1:null),p=exponente(l,y,x)
  const orientada=(x==='W'&&y==='P')||(x==='a'&&y==='F'&&l.clave==='F')||(x==='dv'&&y==='a')
  if(v===null||!apto(v)||v<0&&!orientada||v===0&&(p<0||['m','m1','m2','t','T','r','V','rho','A','f','R','g','k','L','temp','n'].includes(x)))return null
  z*=v**p
 }
 if(!relativo&&y==='v'&&Math.abs(z)>=299792458)return null
 if(!apto(z)||Math.abs(z)>0&&Math.abs(z)<1e-80)return null
 if(!relativo&&l.nexo==='v'){
  const ley=porClave.get(l.origen)
  const velocidad=resolver(ley,'v',{...datos,[y]:z},null)
  if(velocidad!==null&&velocidad>=2997924.58)return null
 }
 if(!relativo&&y==='v'&&['K','p','Fc'].includes(l.clave)&&z>=2997924.58)return null
 if(!relativo&&['K','p','Fc'].includes(l.clave)&&datos.v>=2997924.58)return null
 if(!relativo&&['v','vm'].includes(l.clave)&&datos.v>=299792458)return null
 return z
}
function fraseCambio(k){
 const f=fmt(k)
 if(f==='1')return 'se mantiene igual (factor 1)'
 if(f==='0.5')return 'se reduce a la mitad (factor 1/2)'
 if(f==='4')return 'se multiplica por 4, es decir, se cuadruplica'
 if(f==='2')return 'se multiplica por 2, es decir, se duplica'
 if(f==='3')return 'se multiplica por 3, es decir, se triplica'
 if(k<1&&Number.isInteger(Number(fmt(1/k))))return 'pasa a ser 1/'+fmt(1/k)+' del valor anterior'
 return 'se multiplica por '+f
}
const mayus=s=>s.charAt(0).toUpperCase()+s.slice(1)
const listar=xs=>xs.length<=2?xs.join(' y '):xs.slice(0,-1).join(', ')+' y '+xs.at(-1)
function mostrarFormula(l){
 const xs=entradas(l,l.salida)
 const datos=listar(xs.map(x=>nombre(x)+' en '+unidad(x)))
 const detalle=l.clave==='K'?'La masa m se mide en kg y la rapidez v en m/s.':l.clave==='W'?'F es la fuerza en N, d el desplazamiento en m y θ el ángulo entre ambos.':
   'Para calcular '+nombre(l.salida)+' uso '+datos+'.'
 return mayus(l.tema)+' · '+l.formula+'. '+detalle+' El resultado se expresa en '+unidad(l.salida)+'. '+mayus(l.condicion)+'.'
}
function explicar(l,y,factores,k){
 const terminos=[]
 for(const [x,f] of Object.entries(factores)){
  const e=exponente(l,y,x)
  const op=e===1?fmt(f):e===2?fmt(f)+'²':e===3?fmt(f)+'³':e===.5?'√'+fmt(f):fmt(f)+'^('+fmt(e)+')'
  terminos.push(nombre(x)+' × '+fmt(f)+' aporta '+op)
 }
 const fijas=entradas(l,y).filter(x=>!Object.hasOwn(factores,x)).map(nx=>nombre(nx))
 if(terminos.length===1&&exponente(l,y,Object.keys(factores)[0])===2){
  const x=Object.keys(factores)[0],f=fmt(factores[x])
  terminos[0]=nombre(x)+' aparece al cuadrado, así que el factor es '+f+'² = '+fmt(k)
 }
 return mayus(nombre(y))+' '+fraseCambio(k)+'. '+l.formula+'. '+mayus(listar(terminos))+
   (terminos.length>1?'. Multiplico esos factores y obtengo '+fmt(k):'')+'. '+(fijas.length?'Mantengo sin cambios '+listar(fijas)+'. ':'')+mayus(l.condicion)+'.'
}
function detalle(l,y,cantidades,angulo){
 const entradasSI=entradas(l,y).map(x=>nombre(x)+' de '+dato(x,cantidades[x]))
 if(l.clave==='W')entradasSI.push('ángulo de '+fmt(angulo)+'°'+(angulo===0?' (supongo el mismo sentido)':''))
 return mayus(nombre(y))+' vale '+dato(y,cantidades[y])+'. '+(l.nexo?l.formula+'. Tomo ':'Uso '+l.formula+' con ')+entradasSI.join(', ')+'. '+mayus(l.condicion)+'.'
}
function duda(l,e,s,pendiente=null){
 return resp(l,{...e,pendiente},s,'Necesito precisar las variables de '+l.formula+'.')
}
function comparar(s,l,e,cambio=null){
 if(!cambio&&(!factor(s)||/\b(?:en serie|en paralelo|otro foco|otra resistencia|otra pila)\b/.test(s)))return null
 if(!cambio){
  const partes=s.split(/[,¿]/)
  const ultima=partes.at(-1)
  const polar=partes.length>1&&s.includes('?')&&factor(ultima)&&!/\b(?:si|cuando|aunque|pero|al|y|tambien cambia)\b/.test(ultima)&&
    papeles(ultima,l).some(x=>x.x===e.objetivo)&&factor(partes.slice(0,-1).join(' '))
  if(polar)s=partes.slice(0,-1).join(',')+'?'
  cambio=leerCambios(s,l,e)
 }
 if(cambio.ajeno)return null
 const {factores,fijas,conflicto,suelto}=cambio
 const variables=entradas(l,e.objetivo)
 if(conflicto||s.split(/\bo\b/).filter(t=>factor(t)).length>1||/\b(?:o bien|en (?:vez|lugar) de(?! eso)|o si|cambio de tema)\b/.test(s))
  return duda(l,e,'Me falta precisar los cambios. ¿Qué variable cambia y en qué proporción? Si hay dos cambios, dime ambos factores.')
 if(suelto!==null){
  const opciones=variables.filter(x=>!fijas.has(x)&&!Object.hasOwn(factores,x))
  if(!opciones.length)return null
  return duda(l,e,'¿Qué cantidad multiplico por '+fmt(suelto)+', '+opciones.map(nombre).join(' o ')+'?',{tipo:'factor',opciones,suelto,factores,fijas:[...fijas]})
 }
 if(!Object.keys(factores).length)return null
 if(l.clave==='Pe'&&/\b(?:resistencia|ohmic\w*)\b/.test(s))return duda(l,e,'Para ese componente necesito saber si mantienes fijo el voltaje, la corriente o la resistencia.')
 let y=objetivoExplicito(s,l)||e.objetivo
 if(fijas.has(y)||Object.hasOwn(factores,y)){
  const libres=llaves(l).filter(x=>!fijas.has(x)&&!Object.hasOwn(factores,x))
  if(libres.length!==1)return duda(l,e,'Al cambiar '+nombre(y)+' necesito saber qué otra magnitud buscas y cuál conservas. Uso '+l.formula+'.')
  y=libres[0]
 }
 const k=resolver(l,y,factores,null,true)
 if(k===null||k<=0)return duda(l,e,'El cambio supera el intervalo que puedo calcular con esta fórmula. ¿Puedes revisar los factores?')
 const datos={...e.cantidades}
 for(const [x,f] of Object.entries(factores))if(Object.hasOwn(datos,x))datos[x]*=f
 if(Object.values(datos).some(x=>!apto(x)))return duda(l,e,'Los valores superan el intervalo que puedo comprobar. ¿Qué magnitudes deseas usar?')
 const z=resolver(l,y,datos,e.angulo)
 const completo=entradas(l,y).every(x=>Object.hasOwn(datos,x))
 if(z===null&&completo&&l.coef!==null&&!(l.clave==='W'&&e.angulo===null))
  return duda(l,e,'Los nuevos valores salen de las condiciones de '+l.formula+'. ¿Quieres revisar las cantidades o cambiar de modelo?')
 if(z!==null)datos[y]=z
 else delete datos[y]
 let texto=explicar(l,y,factores,k)
 if(/\b(?:porcentaj\w*|por ciento|porcentual\w*)\b|%/.test(s)&&e.cantidades[y]!==0&&!(e.cantidades[y]<0)){
  const incremento=(k-1)*100
  texto+=' Equivale al '+fmt(k*100)+' % del valor inicial'+(Math.abs(incremento)<1e-10?'.':' y representa '+(incremento>0?'un aumento':'una disminución')+' del '+fmt(Math.abs(incremento))+' %.')
 }
 if(z!==null){
  if(e.cantidades[y]===0&&z===0)texto=mayus(nombre(y))+' sigue en cero. El factor algebraico es '+fmt(k)+', pero no puedo dividir dos valores nulos.'
  else texto+=' '+(Number.isFinite(e.cantidades[y])?'Pasa de '+dato(y,e.cantidades[y])+' a ':'Resultado ')+dato(y,z)+'.'
 }
 return resp(l,{...e,cantidades:datos,objetivo:y,pendiente:null,proporcion:{objetivo:y,k,factores}},texto,'Conservo '+l.formula+' y despejo el factor de '+nombre(y)+'.')
}

// Usar una cantidad que viene de otra ley exige compartir el papel físico.
// Por ejemplo, el resultado de un trabajo puede alimentar una potencia
// media. Una energía cinética no se identifica con un trabajo sin hipótesis.
const puente=/\b(?:ese|esa|el|la|este|esta) mism[ao]\b|^(?:(?:entonces|pero|luego|y|ahora|con es[ae]|a es[ae]|para es[ae]|usando es[ae]|a la misma|manteniendo|con la misma|con el mismo)\b)|\b(?:es[ae] (?:fuerza|rapidez|potencia|masa|dato|valor|resultado|energia|trabajo|velocidad|corriente|voltaje|onda)|su (?:energia|potencia|momento|peso|masa|fuerza|cantidad de movimiento)|el mismo (?:cuerpo|objeto)|la misma (?:rapidez|masa|velocidad))\b/
const distinta=/\b(?:otro (?:problema|objeto|cuerpo|caso|ejercicio|ejemplo|coche|sistema|escenario|circuito|foco|movil)|otra (?:persona|pelota|bicicleta|pregunta|nave|pila|cosa|situacion)|nuevo (?:caso|ejercicio)|independiente|sin (?:usar|tomar) el anterior)\b/
function combinar(s,base,nueva,previa){
 if(!previa||!base||base.nexo||!nueva||distinta.test(s))return null
 if(/\b(?:en paralelo|en serie|otra pila|resistencia variable|corriente alterna|viscosidad|acelera\w* durante|fren\w*|vuelve\w*|curvas?|ida y vuelta)\b/.test(s))return null
 // Si piden potencia en un resistor, el enunciado tiene que especificar
 // qué se fija. En general no se pueden conservar simultáneamente I y R.
 const elecciones=composiciones.filter(c=>c.destino===nueva.clave&&(
   c.origen===base.clave||base.clave==='Pe'&&c.origen==='I'&&/\b(?:resistencia|ohmic\w*)\b/.test(s)))
 if(!elecciones.length)return null
 const mencionadas=new Set([base,nueva,...elecciones.map(c=>porClave.get(c.origen))].flatMap(l=>papeles(s,l).map(p=>p.x)))
 // Hacer una composición sólo cuando hace falta una variable que no
 // aparece en la ley de destino o una restricción que la ley no expresa.
 if(![...mencionadas].some(x=>!Object.hasOwn(nueva.potencias,x)))return null
 const todas=elecciones.filter(c=>[...mencionadas].every(x=>Object.hasOwn(c.potencias,x)))
 const firma=c=>JSON.stringify([c.coef,Object.entries(c.potencias).sort()])
 const candidatas=todas.filter((c,i)=>todas.findIndex(v=>firma(c)===firma(v))===i)
 if(candidatas.length!==1){
  if(elecciones.some(c=>c.origen==='I')&&mencionadas.has('R')){
   return duda(base,previa,'Para conectar la ley de Ohm con la potencia necesito saber qué conservas. ¿Es el voltaje, la corriente o la resistencia?')
  }
  return null
 }
 const l=candidatas[0]
 const previas={...previa.cantidades},origen=porClave.get(l.origen)
 const faltantes=llaves(origen).filter(x=>!Number.isFinite(previas[x]))
 if(faltantes.length===1){
  const x=faltantes[0],calculada=resolver(origen,x,previas,null)
  if(calculada!==null)previas[x]=calculada
 }
 const cantidades=Object.fromEntries(llaves(l).filter(x=>Number.isFinite(previas[x])).map(x=>[x,previas[x]]))
 const z=resolver(l,l.salida,cantidades,null)
 if(z!==null)cantidades[l.salida]=z
 return comparar(s,l,{...vacio(l),cantidades})
}
function repetirFactor(s,base,l,e){
 if(!base||!l||base.clave===l.clave||!e?.proporcion||!puente.test(s)||/\d/.test(s)||!solicita.test(s))return null
 if(!/\b(?:mismo (?:cambio|caso|aumento|factor)|esa (?:variacion|situacion|condicion)|ese cambio|en ese caso|tambien|que (?:le )?pasa)\b/.test(s)&&!['cir','circ'].includes(base.clave))return null
 const {factores}=e.proporcion
 if(!Object.keys(factores).every(x=>entradas(l,l.salida).includes(x)))return null
 if(!composiciones.some(x=>x.origen===base.clave&&x.destino===l.clave)&&!(base.clave==='cir'&&l.clave==='circ'||base.clave==='circ'&&l.clave==='cir'))return null
 const cantidades={}
 for(const x of entradas(l,l.salida))if(Number.isFinite(e.cantidades[x]))cantidades[x]=e.cantidades[x]/(factores[x]??1)
 const z=resolver(l,l.salida,cantidades,null)
 if(z!==null)cantidades[l.salida]=z
 const r=comparar('',l,{...vacio(l),cantidades},{factores,fijas:new Set(),suelto:null})
 if(!r?.texto)return null
 return {...r,texto:'Con el mismo cambio, '+r.texto[0].toLowerCase()+r.texto.slice(1)}
}
function traspasar(s,l,e){
 if(!puente.test(s)||distinta.test(s)||/\b(?:convierte|expresa|hasta|entre|diferencia|desde el reposo|se detiene|porcentaje|perdio|gana|pierde|frena|disminu\w*|aument\w*|altur\w* adicional|oscila|ademas|serie|paralelo)\b/.test(s)||factor(s))return null
 const {cantidades,repetidos,falta,angulo}=leer(s,l)
 if(falta||repetidos.size)return null
 const y=objetivoExplicito(s,l)||l.salida
 if(y!==l.salida||Object.hasOwn(cantidades,y))return null
 const heredadas=entradas(l,y).filter(x=>!Object.hasOwn(cantidades,x)&&Number.isFinite(e.cantidades[x]))
 if(!heredadas.length||heredadas.includes('F')&&!/\b(?:esa|misma) fuerza\b/.test(s))return null
 if(heredadas.includes('d')&&['G','Q'].includes(e.ley))return null
 if(heredadas.includes('v')&&[l.clave,e.ley].includes('lam')&&!/\b(?:esa|misma) (?:velocidad|rapidez)\b/.test(s))return null
 const origen=porClave.get(e.ley)
 const declaracion=heredadas.map(x=>nombre(x)+' de '+dato(x,e.cantidades[x])).join(' y ')
 const explicacion='Conservo '+declaracion+' del paso anterior. '
 for(const x of heredadas)cantidades[x]=e.cantidades[x]
 const pendiente=entradas(l,y).filter(x=>!Object.hasOwn(cantidades,x))
 if(pendiente.length>0){
  if(!['acel','v','vm','K','p','F','W','I'].includes(e.ley)||!pide.test(s)||!l.indicio?.test(s))return null
  return duda(l,{...vacio(l),cantidades},explicacion+'Para usar '+l.formula+' me falta '+listar(pendiente.map(nombre))+'. ¿Qué valor tiene, con su unidad?',{tipo:'dato'})
 }
 const alpha=l.clave==='W'?(angulo??0):null
 const z=resolver(l,y,cantidades,alpha)
 if(z===null)return null
 cantidades[y]=z
 const media=heredadas.includes('a')&&e.ley==='acel'&&l.clave==='F'?'Con la aceleración media y masa constante obtengo la fuerza neta media sobre el mismo eje. ':''
 const supuesto=heredadas.includes('v')&&['v','vm'].includes(e.ley)&&['K','Fc','p'].includes(l.clave)?'Supongo que esa rapidez media coincide con la rapidez del instante que quieres analizar. ':''
 const paralelo=l.clave==='W'&&angulo===null?'Supongo que la fuerza y el desplazamiento tienen el mismo sentido. ':''
 return resp(l,{ley:l.clave,objetivo:y,cantidades,angulo:alpha},explicacion+media+supuesto+paralelo+detalle(l,y,cantidades,alpha),origen.formula+' → '+l.formula+'. '+explicacion.trim())
}
const incremento=/\b(?:mas|menos|sum\w*|rest\w*|agreg\w*|anad\w*|adicional\w*|increment\w*|gana\w*|pierde\w*|sobre|por ciento|casi|alrededor|aprox\w*|desde el reposo|hasta|cerca de|desde esa|segundo tramo|otra etapa|cuanto cambia|diferencia|porcentaje|en serie|en paralelo|voltaje total)\b/
function varianteNumerica(s,l,e){
 if(/\b(?:en vez de|en lugar de|no|desde el reposo|antes y despues|recorre\w*|tiempo de viaje|durante|gana\w*|pierde\w*|otra (?:etapa|tramo)|segunda parte|siguiente (?:etapa|tramo))\b/.test(s))return null
 const par=s.match(new RegExp('\\b(?:de|desde) (\\d+(?:\\.\\d+)?)\\s*('+serie+')?\\s+(?:a|hasta) (\\d+(?:\\.\\d+)?)\\s*('+serie+')(?![\\p{L}\\d_/^])','u'))
 if(!par||/\d/.test(s.replace(par[0],'')))return null
 const ua=escalas.get(par[2]??par[4]),ub=escalas.get(par[4])
 // «Una resistencia de 6 Ω a 18 V» da dos entradas distintas.
 // Sólo hay una variación de magnitud cuando comparten dimensión.
 if(ua.simbolo!==ub.simbolo)return null
 const xs=llaves(l).filter(x=>unidad(x)===ua.simbolo)
 if(xs.length!==1)return null
 const x=xs[0],desde=Number(par[1])*ua.k,hasta=Number(par[3])*ub.k
 if(!razonPositiva(hasta/desde))return null
 const calculo=objetivoExplicito(s,l)
 if(x===e.objetivo&&!calculo||x===calculo)return null
 if(Number.isFinite(e.cantidades[x])&&Math.abs(e.cantidades[x]-desde)>1e-9*desde)
  return duda(l,e,'Antes tenía '+dato(x,e.cantidades[x])+' para '+nombre(x)+'. Ahora partes de '+dato(x,desde)+'. ¿Quieres cambiar el valor inicial?')
 const cantidades={...e.cantidades,[x]:desde}
 const r=comparar(s,l,{...e,cantidades},{factores:{[x]:hasta/desde},fijas:new Set(),suelto:null})
 if(!r?.texto)return null
 return {...r,texto:'De '+dato(x,desde)+' a '+dato(x,hasta)+' el factor es '+fmt(hasta/desde)+'. '+r.texto}
}
function combinarCambios(s,l,e){
 if(!/\d/.test(s)||!factoresVerbales.test(s))return null
 const extra=leer(s,l)
 if(extra.falta||extra.repetidos.size||extra.angulo!==null)return null
 const cambio=leerCambios(s,l,e)
 if(cambio.ajeno||cambio.suelto!==null||cambio.conflicto)return null
 for(const {x,v} of extra.numeros){
  if(Object.hasOwn(cambio.factores,x))return null
  if(!Number.isFinite(e.cantidades[x]))return null
  const igual=Math.abs(e.cantidades[x]-v)<=1e-10*Math.max(1e-20,Math.abs(v))
  if(!igual&&cambio.fijas.has(x))return duda(l,e,'Mencionaste '+dato(x,v)+' como valor fijo, pero el anterior era '+dato(x,e.cantidades[x])+'. ¿Cuál conservo?')
  if(igual){cambio.fijas.add(x);continue}
  const k=v/e.cantidades[x]
  if(!razonPositiva(k))return null
  cambio.factores[x]=k
 }
 return comparar(s,l,e,cambio)
}
function completarUnidad(s){
 if(!/\b(?:en (?:vez|lugar) de|cambi\w*|sustitu\w*|reemplaz\w*)\b/.test(s))return s
 const ns=[...s.matchAll(/(?<![\p{L}\d.,/])([+-]?\d+(?:\.\d+)?)/gu)]
 const datos=[...s.matchAll(medida)]
 if(datos.length!==1||ns.length!==2)return s
 const sin=ns.find(m=>m.index!==datos[0].index)
 if(!sin)return s
 const i=sin.index+sin[0].length
 if(!/^(?:$| (?:a |por |en (?:vez|lugar) de |ahora |eran |son |uso |tengo |mejor |pongo |quiero |va |viaja ))/.test(s.slice(i)))return s
 return s.slice(0,i)+' '+datos[0][2]+s.slice(i)
}
function incrementoUnico(s,l,e){
 if(/\b(?:no|nunca|casi|cada|tambien|hasta|en vez de|en lugar de|entre|en total|era de|de \d|mas de|menos de|mayor que|menor que|segunda (?:etapa|parte)|otro tramo|tramo adicional|en serie|en paralelo|hacia|sumo fuerzas)\b/.test(s))return null
 const mas=/\b(?:aument\w*|increment\w*|anad\w*|agreg\w*|sum\w*|gan\w*|sube|subo)(?! (?:a|hasta|de) )\b|\d\s*[\p{L}/²³]+ mas\b/u.test(s)
 const menos=/\b(?:disminu\w*|redu\w*|rest\w*|quit\w*|pierde|perd\w*|baja|bajo)(?! (?:a|hasta|de) )\b|\d\s*[\p{L}/²³]+ menos\b/u.test(s)
 if(mas===menos||/\ba (?:un[ao]? )?\d/.test(s))return null
 const {falta,numeros,angulo}=leer(s,l)
 if(falta||numeros.length!==1||angulo!==null)return null
 const [{x,v}]=numeros
 if(v<0||x===e.objetivo||!Number.isFinite(e.cantidades[x]))return null
 const valor=e.cantidades[x]+(mas?1:-1)*v
 const cantidades={...e.cantidades,[x]:valor},y=e.objetivo
 const z=resolver(l,y,cantidades,e.angulo)
 if(z===null)return duda(l,e,'El cambio saldría de las condiciones de '+l.formula+'. ¿Qué dato quieres corregir?')
 cantidades[y]=z
 const texto=mayus(nombre(x))+' cambia de '+dato(x,e.cantidades[x])+' a '+dato(x,valor)+'. '+detalle(l,y,cantidades,e.angulo)
 return resp(l,{ley:l.clave,objetivo:y,cantidades,angulo:e.angulo},texto,'Aplico el incremento a '+nombre(x)+' y recalculo con '+l.formula+'.')
}
function variar(s,l,e){
 s=completarUnidad(s)
 if(/\b(?:un[ao]?|otr[oa]) (?:paquete|saco|bolsa|caja|objeto|coche|auto|piedra|pelota|manzana|carga|lata|litro) (?:de|con)\b|\b(?:arroz|azucar|cereal|frijoles|harina|comida|masa de pan|hornear|entrega|pueblo|cocina|viajes|cobrar|viejos|edades)\b/.test(s))return null
 const pendiente=e.pendiente
 const enlaza=sigue.test(s)||/^(?:vale|es|eran?|tiene|mide|pasa|tarda|pesa|son|seria|se vuelve|toma|solo|en lugar de|\d)\b/.test(s)||pendiente
 if(enlaza&&/\d/.test(s)&&!distinta.test(s)){
  const delta=incrementoUnico(s,l,e)
  if(delta)return delta
 }
 const anguloNuevo=l.clave==='W'&&/\b(?:angulo|perpendicular\w*|direccion|sentido)\b/.test(s)
 if(!enlaza&&!anguloNuevo||incremento.test(s)||distinta.test(s)||/\b(?:no|nunca|ni|aument\w* en|baja\w* en|disminu\w* en|sube\w* en|entre|desde|cambio de sentido|a favor|en contra)\b/.test(s))return null
 if(pendiente?.tipo==='dato'&&/^[+-]?\d+(?:\.\d+)?$/.test(s)){
  const faltan=entradas(l,e.objetivo).filter(x=>!Object.hasOwn(e.cantidades,x))
  if(faltan.length===1){
   const x=faltan[0],valor=Number(s)
   if(!apto(valor))return null
   const ejemplo=x==='v'?'m/s o km/h':x==='m'?'kg o g':unidad(x)
   return duda(l,e,'¿En qué unidad está '+nombre(x)+' que indicaste como '+fmt(valor)+'? Puedes usar '+ejemplo+'.',{tipo:'unidad',x,valor})
  }
 }
 if(pendiente?.tipo==='unidad'){
  const u=s.replace(/^(?:en |eran |son |quise decir )/,'')
  const cambio=escalas.get(u)
  if(cambio){
   if(cambio.simbolo!==unidad(pendiente.x))return duda(l,e,'Esa unidad no mide '+nombre(pendiente.x)+'. ¿En qué unidad va el dato?',pendiente)
   s=String(pendiente.valor)+' '+u
  }
 }
 if(pendiente?.tipo==='factor'){
  const xs=papeles(s,l)
  if(xs.length===1&&pendiente.opciones.includes(xs[0].x)&&!/\d/.test(s)){
   const factores={...pendiente.factores,[xs[0].x]:pendiente.suelto}
   return comparar('',l,e,{factores,fijas:new Set(pendiente.fijas),suelto:null})
  }
 }
 const extra=leer(s,l)
 const {cantidades,numeros,repetidos,angulo,falta}=extra
 const datos={...e.cantidades}
 if(falta&&pendiente?.tipo==='dato'){
  const faltan=entradas(l,e.objetivo).filter(x=>!Object.hasOwn(e.cantidades,x))
  const nuevas=medidasFisicas(s)
  if(faltan.length===1&&nuevas.length===1&&nuevas[0].simbolo!==unidad(faltan[0]))
   return duda(l,e,'Esa unidad no mide '+nombre(faltan[0])+'. ¿Puedes darla en '+unidad(faltan[0])+'?',pendiente)
 }
 if(falta||(!numeros.length&&angulo===null))return null
 if(repetidos.size){
  if(numeros.length!==2||!/\b(?:en (?:lugar|vez) de|cambi\w*|sustitu\w*|reemplaz\w*|pasa de|de \d+)\b/.test(s))return duda(l,e,'¿Qué cantidad sustituye a la anterior? Dime el nuevo valor y su unidad.')
  const [viejo,nuevo]=s.search(/\ben (?:lugar|vez) de\b/)>s.search(/\d/)?numeros.slice().reverse():numeros
  if(!Number.isFinite(datos[viejo.x])||Math.abs(datos[viejo.x]-viejo.v)>1e-10*Math.max(Math.abs(viejo.v),1e-15))return duda(l,e,'El dato que quieres sustituir no coincide con el anterior. ¿Cuál es el nuevo valor de '+nombre(viejo.x)+'?')
  cantidades[nuevo.x]=nuevo.v
 }
 if(e.proporcion&&e.proporcion.objetivo===numeros[0]?.x&&numeros.length===1&&/\b(?:al principio|original\w*|antes|inicial\w*)\b/.test(s)){
  const {k,objetivo:x}=e.proporcion,valor=numeros[0].v
  if(valor<0||!apto(k*valor))return null
  return resp(l,{...e,cantidades:{[x]:k*valor}},'Aplico el factor anterior al valor inicial. '+dato(x,valor)+' × '+fmt(k)+' = '+dato(x,k*valor)+'.',l.formula+' da un factor de '+fmt(k)+'.')
 }
 const cambios=Object.keys(cantidades)
 const y=objetivoExplicito(s,l)??e.objetivo
 if(cambios.includes(y))return null
 if(l.clave==='G'&&cambios.includes('m1')&&!/\b(?:primera masa|masa uno|masa 1|masa del primer cuerpo)\b/.test(s))
  return duda(l,e,'La atracción depende de dos masas. ¿Es la primera o la segunda la que cambia?')
 const alpha=l.clave==='W'?(angulo??e.angulo):null
 Object.assign(datos,cantidades)
 const faltan=entradas(l,y).filter(x=>!Object.hasOwn(datos,x))
 if(faltan.length){
  if(!cambios.length||!pendiente&&!sigue.test(s))return null
  return duda(l,{...e,cantidades:datos,objetivo:y,angulo:alpha},'Para usar '+l.formula+' me falta '+faltan.map(nombre).join(' y ')+'. ¿Qué valor tiene, con su unidad?',{tipo:'dato'})
 }
 const z=resolver(l,y,datos,alpha)
 if(z===null){
  if(l.coef===null)return null
  if(l.clave==='W'&&alpha===null)return duda(l,{...e,cantidades:datos,objetivo:y},'¿Qué ángulo hay entre la fuerza y el desplazamiento?',{tipo:'dato'})
  return duda(l,e,'El nuevo dato no cumple las condiciones de '+l.formula+'. ¿Puedes revisar las cantidades y sus unidades?')
 }
 datos[y]=z
 return resp(l,{ley:l.clave,cantidades:datos,objetivo:y,angulo:alpha},detalle(l,y,datos,alpha),'Sustituyo solo las magnitudes nuevas en '+l.formula+'.')
}

const especial=(clave,texto,razon,datos={})=>({texto,razon,tema:fichas.get('fis-'+clave).nombre,estado:{ley:clave,...datos}})
function tiempo(s,anterior){
 const previo=anterior?.ley==='dilatacion'&&!distinta.test(s)
 const reloj=/\b(?:reloj(?:es)?|tiempo (?:propio|a bordo)|cronometros?|observador(?:es)?)\b/.test(s)
 const marcha=/\b(?:(?:menos|mas|distinto|diferente) tiempo|(?:mas|menos) (?:lent\w*|despacio|deprisa)|atras\w*|avanza\w* menos|menos (?:segundos|minutos|horas|anos)|envejec\w* menos|transcurr\w*|tic(?:s)?|ritmos? distint\w*)\b/.test(s)
 const relativa=/\b(?:viaja\w*|desplaz\w*|muev\w*|movimien\w*|velocidad\w*|rapidez|rapido|rapida|relatividad especial|movil|nave|cohete|respecto a|observadores inerciales|en reposo)\b/.test(s)
 const beta=s.match(/(?<![\d.,])(\d+(?:\.\d+)?)\s*(c\b|(?:%|por ciento) (?:de )?(?:la (?:velocidad|rapidez) de la luz|c\b))/)
 const identificada=/\b(?:dilatacion (?:temporal|del tiempo)|tiempo propio)\b/.test(s)||reloj&&marcha&&relativa
 if(!previo&&!identificada||/\b(?:simultaneidad|simultane\w*|contraccion|gravit\w*|gravedad|aceleracion|agujero\w*|curvat\w*|relatividad general|energia|momento lineal|masa|foton(?:es)?|llega\w*|emisi\w*|doppler|retraso de la luz)\b/.test(s))return null
 if(beta){
  if(!identificada&&!sigue.test(s)&&!reloj)return null
  const b=Number(beta[1])/(beta[2]==='c'?1:100)
  if(!apto(b)||b>=1)return especial('dilatacion','Para un reloj con masa la rapidez relativa debe ser menor que c. ¿Qué rapidez uso?','Necesito |v| < c.')
  const gamma=1/Math.sqrt(1-b*b)
  const s2=s.replace(beta[0],'')
  const duracion=s2.match(/(?<![\d.,])(\d+(?:\.\d+)?)\s*(s|segundos?|minutos?|horas?|anos?)\b/)
  if(duracion)return null
  if(/\d/.test(s2))return null
  const texto='En la dilatación del tiempo, a '+fmt(b)+'c el factor de Lorentz es '+fmt(gamma)+'. Por cada segundo del reloj en movimiento, el laboratorio mide '+fmt(gamma)+' s entre los mismos dos sucesos. Supongo velocidad relativa uniforme.'
  return especial('dilatacion',texto,'γ = 1/√(1 − v²/c²) y Δt = γΔτ.',{beta:b})
 }
 if(previo&&Number.isFinite(anterior.beta)&&sigue.test(s)){
  const m=s.match(/(\d+(?:\.\d+)?)\s*(s|segundos?|minutos?|horas?|anos?)\b/)
  if(m){
   const origen=s.split('¿')[0]
   const propio=/\b(?:a bordo|nave|reloj (?:en movimiento|movil)|tiempo propio|viajero|cohete)\b/.test(origen)
   const lab=/\b(?:laboratorio|tierra|observador en reposo)\b/.test(origen)
   const razon='Δt = γΔτ para movimiento relativo uniforme.'
   if(propio===lab)return especial('dilatacion','¿Es el tiempo propio del reloj que viaja o la medida del laboratorio?',razon,{beta:anterior.beta})
   const gamma=1/Math.sqrt(1-anterior.beta**2),n=Number(m[1]),z=propio?n*gamma:n/gamma
   if(!apto(z))return null
   return especial('dilatacion',(propio?'En el laboratorio transcurren ':'En el reloj de la nave transcurren ')+fmt(z)+' '+m[2].replace('anos','años')+'. '+fmt(n)+(propio?' × ':' ÷ ')+fmt(gamma)+' = '+fmt(z)+'. '+razon,razon,{beta:anterior.beta})
  }
 }
 if(/\d/.test(s)||!solicita.test(s))return null
 if(identificada||previo&&/\b(?:quien lo nota|quien va (?:mas lento|mas despacio)|se (?:atrasa|detiene)|en la nave|para (?:el|la) (?:observador|viajero)|el propio reloj)\b/.test(s)){
  const describir=reloj&&marcha&&relativa||previo
  return especial('dilatacion',describir?'Es la dilatación del tiempo de la relatividad especial. Entre dos tics del mismo reloj en movimiento transcurre menos tiempo propio que el intervalo que mide el laboratorio. En su propio marco el reloj funciona normalmente. En movimiento relativo uniforme uso Δt = γΔτ, con γ ≥ 1.':null,'Comparo un reloj en movimiento con un marco inercial para los mismos dos sucesos.')
 }
 return null
}
function doppler(s,anterior){
 const previo=anterior?.ley==='doppler'&&!distinta.test(s)
 const fuente=/\b(?:sirena|nota|sonido|ambulancia|bocina|silbato|silbido|tono|claxon|altavoz)\b/.test(s)
 const cerca=/\b(?:acerc\w*|aproxim\w*|viene hacia|se dirige hacia)\b/.test(s)
 const lejos=/\b(?:alej\w*|retira\w*|se va|irse)\b/.test(s)
 const sinCambio=/\b(?:quiet\w*|parad\w*|no se mueve\w*|en reposo|sin movimiento relativo|se detien\w*)\b/.test(s)
 if(/\d|\b(?:eco|luz|supersonic\w*|vacio|volumen|intensidad|velocidad del sonido|amplitud)\b/.test(s))return null
 if(!previo&&(/\bdoppler\b/.test(s)||fuente&&(cerca||lejos)&&/\b(?:agud\w*|grave\w*|frecuenci\w*|tono)\b/.test(s)))return especial('doppler',null,'Movimiento relativo y frecuencia recibida.')
 if(!previo||!sigue.test(s)||!cerca&&!lejos&&!sinCambio||cerca&&lejos||sinCambio&&(cerca||lejos))return null
 const texto=sinCambio?'Si la fuente y el oyente quedan en reposo respecto al aire, desaparece el desplazamiento Doppler. El oyente recibe la frecuencia emitida.':
   cerca?'Si se acercan, el tono es más agudo. Los frentes de onda llegan más seguidos y sube la frecuencia recibida.':
   'Si se alejan, el tono es más grave. Los frentes de onda llegan más espaciados y baja la frecuencia recibida.'
 return especial('doppler',texto+' Supongo movimiento en la línea que los une, aire en reposo y rapidez menor que la del sonido.','Efecto Doppler acústico. Comparo los intervalos de llegada de los frentes de onda.')
}

// Una ausencia en la fórmula no basta para concluir independencia fuera
// del modelo. Sólo responder si conocemos y explicamos la idealización.
function invariante(s,l,e){
 if(!solicita.test(s)||/\b(?:no|nunca|en vez|cambia tambien|al mismo tiempo|agreg\w*|por que no|aumenta y|pero cambia)\b/.test(s))return null
 if(l.clave==='K'&&/\b(?:queda en reposo|esta en reposo|en reposo|se detiene|se detuvo|se para|(?:rapidez|velocidad) (?:es|vale|llega a|baja a|pasa a) cero)\b/.test(s)&&
    !/\b(?:parte|empez\w*|arranc\w*|estaba|estuvo|antes|inicial\w*|despues|luego|desde|hasta|aceler\w*|pierde|trabajo|varia\w*|incremento|diferencia|cambio|otra|otro|respecto|potencial|masa en reposo|energia en reposo)\b|\d/.test(s)&&!factor(s)){
  const cantidades={...e.cantidades,v:0,K:0}
  return resp(l,{...vacio(l),cantidades},'En el marco donde el cuerpo está en reposo, la energía cinética es 0 J. En K = mv²/2 la rapidez es cero, cualquiera que sea la masa.')
 }
 const r=papeles(s,l).filter(p=>p.x!==l.salida)
 const masa=/\bmasa\b/.test(s)&&(!r.length||r.every(({x})=>new RegExp('(?:'+magnitudes[x][2]+') (?:sin cambiar|igual|constant\\w*|fij[ao])').test(s)))
 const direccion=/\b(?:rumbo|sentido|orientacion|direccion)\b/.test(s)&&/\b(?:sin cambiar|misma|conserv\w*|mant\w*) (?:la |su )?(?:rapidez|modulo de la velocidad)\b/.test(s)
 let texto
 if(l.clave==='pend'&&masa&&factor(s))texto='En un péndulo ideal el periodo no cambia al variar solo la masa. El peso y la inercia crecen en la misma proporción. Para ángulos pequeños, T = 2π√(L/g) depende de la longitud y la gravedad.'
 if(l.clave==='K'&&direccion&&!factor(s)&&!/\bmasa\b/.test(s))texto='La energía cinética no cambia al modificar solo el rumbo. K = mv²/2 utiliza la rapidez, que es el módulo de la velocidad. El momento lineal sí cambia de dirección.'
 if(!texto)return null
 const valor=e.cantidades[l.salida]
 if(Number.isFinite(valor))texto+=' Se mantiene en '+dato(l.salida,valor)+'.'
 return resp(l,{...e,objetivo:l.salida,proporcion:null,pendiente:null},texto,'Compruebo qué variables intervienen en '+l.formula+'.')
}
function candidata(s,base){
 const directas=leyes.filter(l=>l.indicio?.test(s))
 if(['foton','fotonL'].includes(base?.clave)&&factor(s)&&!distinta.test(s)&&!/\b(?:sonido|en otro medio|refraccion)\b/.test(s)){
  if(/\blongitud de onda\b/.test(s)&&!/\bfrecuencia\b/.test(s))return porClave.get('fotonL')
  if(/\bfrecuencia\b/.test(s)&&!/\blongitud de onda\b/.test(s))return porClave.get('foton')
 }
 if(base&&factor(s)&&!distinta.test(s)){
  // La palabra que nombra una entrada también puede ser el título de otra
  // ficha. Evitar que «rapidez media» o «presión» borren el problema activo.
  if(base.clave==='gas'&&directas.every(l=>l.clave==='pres')&&!/\b(?:area|fuerza|superficie)\b/.test(s))return base
  if(['K','p','Fc'].includes(base.clave)&&directas.every(l=>l.clave==='v'||l.clave==='vm')&&!/\b(?:recorrido|distancia|tiempo)\b/.test(s))return base
  if(base.clave==='Pe'&&directas.every(l=>l.clave==='I')&&!/\bley de ohm\b/.test(s))return base
 }
 if(base&&directas.some(l=>l.clave===base.clave)&&!distinta.test(s)){
  if(base.clave==='lam'&&/\bfoton(?:es)?\b/.test(s))return porClave.get('fotonL')
  if(base.clave==='gas'&&/\bpresion\b/.test(s))return base
  if(base.clave==='Pe'&&/\b(?:potencia|voltaje|corriente)\b/.test(s))return base
 }
 if(/\bfoton(?:es)?\b/.test(s)&&/\blongitud de onda\b/.test(s)&&!/\bfrecuencia\b/.test(s))return porClave.get('fotonL')
 if(base?.clave==='cir'&&/\b(?:perimetro|circunferencia)\b/.test(s))return porClave.get('circ')
 if(base?.clave==='circ'&&/\barea\b/.test(s))return porClave.get('cir')
 if(base?.clave==='Pe'&&/\b(?:potencia|resistencia)\b/.test(s)&&!/\bley de ohm\b/.test(s))return base
 if(/\bpotencia (?:media|mecanica)\b/.test(s)&&/\b(?:corriente|voltaje|voltios|amperios)\b/.test(s))return porClave.get('Pe')
 if(/\b(?:potencia|watts?|vatios?)\b/.test(s)&&base?.clave==='I'&&!directas.length)return porClave.get('Pe')
 if(/\b(?:potencia|watts?|vatios?)\b/.test(s)&&base?.clave==='W'&&!directas.length)return porClave.get('P')
 if(/\b(?:area|superficie)\b/.test(s)&&/\bcircunferencia\b/.test(s))return null
 if(/\b(?:energia potencial y (?:la )?cinetica|energia cinetica y (?:la )?potencial|energia mecanica|cinetica (?:de )?rotacion|conservacion de la energia)\b/.test(s))return null
 if(directas.length===1)return directas[0]
 if(directas.length>1){
  const pregunta=s.split('¿').at(-1).replace(/\b(?:pasa|ocurre|sucede) con\b/,'cambia').split(/\b(?:si|cuando|con|a partir)\b/)[0]
  const destacada=directas.filter(l=>l.indicio.test(pregunta))
  if(destacada.length===1)return destacada[0]
  if(directas.some(l=>l.clave==='gas'))return porClave.get('gas')
  if(directas.some(l=>l.clave==='Pe'))return porClave.get('Pe')
  if(directas.some(l=>l.clave==='pend'))return porClave.get('pend')
  return null
 }
 return null
}
function vacio(l){return {ley:l.clave,objetivo:l.salida,cantidades:{},angulo:null}}
function registrar(s,l,r){
 const {cantidades,repetidos,falta,angulo}=leer(s,l)
 if(falta||repetidos.size||!Object.keys(cantidades).length)return null
 if(['U','peso','pend'].includes(l.clave)&&!Object.hasOwn(cantidades,'g')&&r?.respuesta?.includes('9,8 m/s²'))cantidades.g=9.8
 const alpha=l.clave==='W'?angulo??0:null
 const faltan=llaves(l).filter(x=>!Object.hasOwn(cantidades,x))
 if(!faltan.length)return null
 if(faltan.length!==1){
  if(!r?.duda||!faltan.includes(l.salida))return null
  return resp(l,{...vacio(l),cantidades,angulo,pendiente:{tipo:'dato'}},null)
 }
 const y=faltan[0],z=resolver(l,y,cantidades,alpha)
 if(z===null)return null
 if(r?.respuesta){
  const u=escalas.get(normal(r.unidad||''))
  const si=u&&u.simbolo===unidad(y)?r.valor*u.k:r.valor
  if(!Number.isFinite(si)||Math.abs(z-si)>1e-7*Math.max(Math.abs(si),1e-30))return null
 }else if(!['cir','cuad','esf','cubo','tri','rect','cil','circ'].includes(l.clave))return null
 cantidades[y]=z
 return resp(l,{ley:l.clave,objetivo:y,cantidades,angulo:alpha},null,r?.respuesta||l.formula)
}
// Si el motor anterior resolvió la ecuación compuesta, verificar también
// su valor antes de conservarlo. Para una combinación nueva exigir una
// interpretación única, todas las entradas y un objetivo expreso.
function compuesta(s,destino,r){
 if(!destino||destino.nexo||/\b(?:total|serie|paralelo|inicial|final|cambio|varia\w*|mayor|menor|apenas|aproximad\w*|al menos|no|despues|luego|ademas|parte del reposo|friccion|frena\w*|mueve en curva|velocidad variable|dos cuerpos|dos (?:autos|vehiculos|masas)|otra (?:masa|resistencia)|otro objeto)\b/.test(s))return null
 const opciones=composiciones.filter(l=>l.destino===destino.clave&&l.clave!==destino.clave)
 const soluciones=[]
 for(const l of opciones){
  if(r?.respuesta){
   const ctx=registrar(s,l,r)
   if(ctx)soluciones.push(ctx)
   continue
  }
  if(!l.indicio?.test(s)||!solicita.test(s)||!pide.test(s))continue
  if(l.origen==='v'&&!/\b(?:constant\w*|uniforme|mantiene)\b/.test(s))continue
  const objetivo=objetivoExplicito(s,l)
  if(objetivo!==l.salida)continue
  const {cantidades,repetidos,angulo,falta}=leer(s,l)
  if(falta||repetidos.size||angulo!==null||Object.hasOwn(cantidades,l.salida))continue
  if(!entradas(l,l.salida).every(x=>Object.hasOwn(cantidades,x)))continue
  const fueraSI=s.match(new RegExp('(?:\\ben |\\bexpresad[ao] en )('+serie+')(?![\\p{L}\\d_/^])','u'))
  if(fueraSI&&escalas.get(fueraSI[1])?.k!==1)continue
  const z=resolver(l,l.salida,cantidades,null)
  if(z===null)continue
  cantidades[l.salida]=z
  soluciones.push(resp(l,{...vacio(l),cantidades},detalle(l,l.salida,cantidades,null)))
 }
 return soluciones.length===1?soluciones[0]:null
}
function cambiarUnidad(s,l,e){
 const y=e.objetivo,z=e.cantidades[y]
 if(!Number.isFinite(z))return null
 const m=s.match(/^(?:(?:y|pero|ahora|eso|cuanto|cuantos|cuantas|serian?|son|med[ií]a|vale|seria|equivale|equivalen|dimelo|dame|es|expresalo|pasalo|conviertelo|cuanto da|da|me da|que da|cuanto queda) )*(?:en |a )(.+)$/)
 if(!m)return null
 const u=escalas.get(m[1])
 if(!u)return null
 if(u.simbolo!==unidad(y))return duda(l,e,'El resultado anterior mide '+nombre(y)+'. Esa unidad corresponde a otra magnitud. ¿En qué unidad compatible lo quieres?')
 const grafia=({kj:'kJ',megajulios:'MJ',j:'J',n:'N',kn:'kN',a:'A',ma:'mA',mv:'mV',v:'V',w:'W',kw:'kW',hz:'Hz',khz:'kHz',pa:'Pa',kpa:'kPa','ω':'Ω','kω':'kΩ',k:'K',l:'L',ml:'mL'})[m[1]]??m[1]
 return resp(l,e,dato(y,z)+' = '+fmt(z/u.k)+' '+grafia+'.','Convierto el resultado conservado en '+unidad(y)+'.')
}
function seguimiento(s,l,e){
 const corto=s.replace(/^(?:y |ahora |entonces )*/,'')
 if(e.proporcion&&/^(?:por que|porque|por que (?:pasa|eso|tanto|asi)|de donde (?:sale|salio)(?: (?:ese|el) factor)?|como (?:lo )?(?:dedujiste|sabes|calculaste)|explicamelo|que (?:mantuviste|dejaste) (?:igual|fijo)|como llegaste a eso)$/.test(corto)){
  const {objetivo:y,factores,k}=e.proporcion
  return resp(l,e,explicar(l,y,factores,k),'Cada factor de entrada se eleva al exponente que le corresponde en la ecuación despejada.')
 }
 if(/^(?:que datos (?:conservaste|usaste|tienes)|cuales (?:son|eran) (?:los )?datos|como lo calculaste|que valores (?:usaste|tienes))$/.test(corto)&&entradas(l,e.objetivo).every(x=>Number.isFinite(e.cantidades[x]))&&Number.isFinite(e.cantidades[e.objetivo]))
  return resp(l,e,detalle(l,e.objetivo,e.cantidades,e.angulo))
 return cambiarUnidad(s,l,e)??variar(s,l,e)
}
function resolverTurno(q,previo){
 if(typeof q!=='string'||q.length>650||!q.trim()||q.trimStart().startsWith('/')||/[\u0000-\u001f]/.test(q))return null
 const reservado=q.replace(/\bdirecci[oó]n (?:del (?:avance|movimiento|desplazamiento|empuj[oó]n|empuje)|de la (?:velocidad|aceleraci[oó]n|fuerza))\b/giu,'sentido del movimiento')
 if(reservado24(reservado)||sinRegistro45(q))return null
 const s=normal(q).replace(/^[¿¡! ]+/,'')
 if(evitar.test(s)||/^(?:registra|aprende|guarda) /.test(s))return null
 const reloj=tiempo(s,previo)
 if(reloj)return reloj
 const onda=doppler(s,previo)
 if(onda)return onda
 const t=s.replace(/[¿?!]/g,' ').replace(/[.]+$/,'').replace(/\s+/g,' ').trim()
 const base=porClave.get(previo?.ley)
 const rr=base&&!distinta.test(t)&&previo.cantidades&&typeof previo.cantidades==='object'?previo:null
 if(/\b(?:relativista\w*|relatividad|factor de lorentz|velocidad de la luz|agujero negro|rapidez de la luz|cerca de c|proxim[oa] a c|cercan[oa] a c|cuantic\w*|aceleracion (?:inicial|final)|gira sobre si|rodando|rodadura)\b|\d\s*c\b|\b(?:celsius|fahrenheit)\b|°[cf]/.test(t))return null
 const explicita=candidata(s,base)
 const variacion=factor(s)
 if((rr||explicita)&&/\b(?:masa|rumbo|sentido|direccion|orientacion|reposo|detiene|detuvo|para|cero)\b/.test(s)){
  const l=explicita||base
  const constante=invariante(s,l,rr&&l===base?rr:vacio(l))
  if(constante)return constante
 }
 if(previo?.ley==='datos'&&!variacion&&solicita.test(s)&&!distinta.test(t)){
  const modelo=explicita||modeloCompatible(t,previo)
  const incorporado=modelo&&desdeMediciones(t,modelo,previo)
  if(incorporado){
   if(!explicita&&!incorporado.estado?.pendiente){
    const criterio=modelo.clave==='v'?'Supongo que mantiene esa rapidez durante todo el trayecto. ':'Uso la relación que encaja con las mediciones disponibles. '
    incorporado.texto=criterio+incorporado.texto
   }
   return incorporado
  }
 }
 if(variacion){
  if(/\b(?:no (?!cambi\w*|varia|modific\w*)|porcentaje de error|mapa|escala de|mas lent\w*|mas despacio|reduce en la mitad|cuanto mas)\b/.test(t))return null
  if(!rr&&!explicita||!rr&&!solicita.test(s))return null
  const l=base?.nexo&&explicita?.clave===base.destino&&rr?base:explicita||base
  if(!l||l.clave==='cir'&&/\bcircunferencia\b/.test(t))return null
  if(/\d/.test(s.replace(medida,' '))&&!escalaNumerica.test(s)&&!porcentual.test(s)&&!fraccionFactor.test(s)&&!/\b(?:masa|carga) [12]\b/.test(t))return null
  if([...s.matchAll(medida)].length)return rr&&base===l?combinarCambios(s,l,rr):null
  const combinada=combinar(s,base,l,rr)
  if(combinada)return combinada
  const e=rr&&base===l?rr:vacio(l)
  return comparar(s,l,e)
 }
 const numerica=/\d/.test(t)
 if(numerica&&(rr||explicita)&&/\b(?:pasa\w*|vari\w*|cambi\w*|sub\w*|baj\w*|aument\w*|redu\w*|disminu\w*|factor|multiplica\w*|al ir|en lugar de)\b/.test(s)){
  const l=explicita||base
  const r=varianteNumerica(s,l,rr&&base===l?rr:vacio(l))
  if(r)return r
 }
 if(numerica&&solicita.test(s)&&(explicita||s.search(medida)>=0)){
  // No extrapolar a voluntad la rapidez de la luz del enunciado anterior.
  if(/\bluz\b/.test(s)&&!/\bfoton(?:es)?\b/.test(s))return null
  const r=resolverFisica59(q)
  if(r?.respuesta){
   const movimiento=estadoDeAceleracion(r)
   if(movimiento)return movimiento
   const l=explicita?.tema===r.tema?explicita:leyes.find(x=>x.tema===r.tema)??explicita
   if(!l)return null
   const ctx=registrar(t,l,r)??compuesta(t,l,r)
   if(ctx&&l.clave==='W'&&/\bdireccion del empuj(?:on|e)\b/.test(t))return {...ctx,texto:r.respuesta}
   if(ctx&&rr&&l!==base&&puente.test(t)&&!distinta.test(t)&&!explicita)return null
   if(ctx)return ctx
   return null
  }
  const encadenada=compuesta(s,explicita,r)
  if(encadenada)return encadenada
  if(explicita&&!rr&&r?.duda)return registrar(t,explicita,r)
 }
 if(rr&&explicita&&base!==explicita){
  const usa=repetirFactor(s,base,explicita,rr)??traspasar(t,explicita,rr)
  if(usa)return usa
 }
 if(rr&&(!explicita||base===explicita)){
  const resultado=seguimiento(t,base,rr)
  if(resultado)return resultado
 }
 if(numerica&&!solicita.test(s)&&!rr){
  const primera=mediciones(t,previo)
  if(primera)return primera
 }
 if(!explicita||!solicita.test(s)&&!/^(?:y|ahora|hablemos de|veamos|formula|vamos con|explica\w*)\b/.test(t))return null
 if(numerica){
  // El número de cuerpos en una descripción teórica no es un valor SI.
  const descripcion=['G','Q'].includes(explicita.clave)&&/\b(?:depende|formula|como se calcula|explic\w*)\b/.test(s)&&
    /\b2 (?:cuerpos|objetos|masas|particulas|esferas|cargas|planetas|iones)\b/.test(t)&&!/\d/.test(t.replace(/\b2 (?=(?:cuerpos|objetos|masas|particulas|esferas|cargas|planetas|iones)\b)/,''))
  if(!descripcion)return registrar(t,explicita,null)
 }
 if(/\b(?:conecta|compara|comparamos|comparte|relaciona|diferencia|versus|resume|similar|conexiones|asocia\w*|por que|opinion|friccion)\b/.test(t))return null
 if(/\bentre\b/.test(t)&&!['G','Q'].includes(explicita.clave)&&!/\b(?:depende|calcula\w*|formula)\b/.test(t))return null
 const pideFormula=/\b(?:formula|ecuacion|como (?:se )?calcul\w*|como (?:se )?obt\w*)\b/.test(t)
 const texto=pideFormula&&explicita.clave!=='foton'&&explicita.clave!=='fotonL'?mostrarFormula(explicita):null
 return resp(explicita,vacio(explicita),texto)
}

// El identificador del objeto se elige en un léxico cerrado. No se emplean
// nombres propios, direcciones ni fragmentos arbitrarios como claves del hilo.
const objetos=/\b(?:objeto|cuerpo|movil|esfera|pelota|bola|balon|canica|carrito|carro|bicicleta|ciclista|auto|automovil|coche|vehiculo|camion|camioneta|autobus|tren|vagon|barco|lancha|nave|moto|motocicleta|bloque|caja|piedra|pieza|ladrillo|disco|proyectil|patineta|patinete|pendulo|muelle|resorte|resistencia|resistor|circuito|foco|bombilla|pila|bateria|rueda|cilindro|planeta|satelite|asteroide|reloj|foton|onda)s?\b/g
function etiquetas(s){
 return [...new Set([...s.matchAll(objetos)].map(m=>m[0]))].slice(0,3)
}
function medidasFisicas(s){
 const filas=[]
 for(const m of s.matchAll(medida)){
  const {simbolo,k}=escalas.get(m[2])
  const valor=Number(m[1])*k
  if(!apto(valor))return []
  filas.push({valor,simbolo})
 }
 return filas
}
function estadoDeAceleracion(r){
 if(r.tema!=='aceleración'||r.unidad!=='m/s²'||!apto(r.valor)||!Array.isArray(r.datos)||!/^a media =/.test(r.metodo))return null
 // La edición 59 ya distinguió velocidad inicial y final, así como
 // reposo y unidades compartidas. Conservar además las entradas auxiliares.
 const filas=medidasFisicas(r.datos.map(x=>normal(x.split(' = ').at(-1))).join(' , '))
 const masa=filas.filter(x=>x.simbolo==='kg')
 const tiempo=filas.filter(x=>x.simbolo==='s')
 if(masa.length>1||tiempo.length!==1||tiempo[0].valor<=0)return null
 const a=r.valor,t=tiempo[0].valor
 const cantidades={a,t,dv:a*t}
 if(!apto(cantidades.dv))return null
 if(masa.length===1&&masa[0].valor>0)cantidades.m=masa[0].valor
 const l=porClave.get('acel')
 return resp(l,{...vacio(l),cantidades},null,r.respuesta)
}
const papelSI=new Map(['m','v','a','F','t','Vt','I','R','V','rho','A','pres','k','f','n','temp'].map(x=>[unidad(x),x]))
const porPapel={m:'masa',v:'rapidez',a:'aceleracion',F:'fuerza',t:'rapidez',Vt:'ohm',R:'ohm',I:'corriente',V:'densidad',rho:'densidad',A:'presion',pres:'presion',k:'resorte',f:'frecuencia',n:'gas',temp:'temperatura'}
function mediciones(s,previo){
 // Una afirmación con unidades no contiene una petición de cálculo.
 // Esperar una pregunta que elija un modelo y comprobar entonces qué falta.
 if(s.length>220||/\b(?:mi|yo|tengo|tuve|me|nos|ayer|hoy|compre|recibi|llevo|pesaba|vendi|recorri|en total|desde|entre|hasta|otra|otro|cuento|segun|supon\w*|si|no|nunca|tal vez|antes|posible|podria|quizas|aproximadamente|casi|mayor que|menor que|aument\w*|rest\w*|disminu\w*|aceler\w* hasta|suma|gano|perdio|de arroz|de agua|de harina|de comida|de azucar|litros de)\b/.test(s))return null
 const ids=etiquetas(s)
 const continuacion=previo?.ley==='datos'&&/^(?:ademas|tambien|y|su|ese|esa|ahora)\b/.test(s)
 const electrico=ids.length>1&&ids.every(x=>/^(?:bateria|pila|resistencia|circuito|foco|resistor|bombilla)$/.test(x))
 if(ids.length>1&&!electrico||/\b(?:dos|varios|ambos|otra|otro|segunda|segundo|primera|primer|distintos|distintas) (?:masas?|cuerpos?|moviles?|pelotas?|objetos?|cajas?)\b/.test(s))return null
 if(!continuacion&&!ids.length&&!/\b(?:masa|rapidez|velocidad|aceleracion|fuerza neta|voltaje|corriente electrica|resistencia electrica)\b/.test(s))return null
 if(!/\b(?:tiene|tienen|masa|rapidez|velocidad|aceleracion|fuerza|mueve|pesa|viaja|lleva|circula|vale|es de|es igual a|resistencia|voltaje|de)\b/.test(s))return null
 if(/\d/.test(s.replace(medida,' ')))return null
 const datos=medidasFisicas(s)
 if(!datos.length||datos.length>5||electrico&&datos.some(d=>!['V','A','Ω'].includes(d.simbolo)))return null
 if(continuacion&&ids.length&&previo.etiquetas?.length&&!ids.some(x=>previo.etiquetas.includes(x)))return null
 const cantidades=continuacion?{...previo.cantidades}:{}
 for(const {simbolo,valor} of datos){
  const x=papelSI.get(simbolo)
  if(!x||Object.hasOwn(cantidades,x)||valor<0||valor===0&&['m','R','t'].includes(x))return null
  if(x==='m'&&!/\b(?:masa|pesa|de|kg|kilogramos?|kilos?)\b/.test(s))return null
  if(x==='I'&&!/\b(?:corriente|circuito|resist\w*|foco|pila|amper\w*|volt\w*)\b/.test(s))return null
  if(x==='t'&&!/\b(?:tiempo|duracion|tarda\w*|durante|transcurr\w*)\b/.test(s))return null
  cantidades[x]=valor
 }
 const xs=Object.keys(cantidades),f=fichas.get('fis-'+porPapel[xs[0]])
 if(!f||xs.length===1&&xs[0]==='t')return null
 const texto='Tengo '+listar(xs.map(x=>nombre(x)+' de '+dato(x,cantidades[x])))+' para este problema. ¿Qué quieres calcular?'
 return {texto,estado:{ley:'datos',cantidades},tema:f.nombre,razon:'Distinguí los valores y sus unidades. La magnitud buscada determina el método.'}
}
// Cuando sólo se nombra la incógnita, exigir una ley única que utilice
// todos los datos observados. Nunca completar una segunda entrada por intuición.
function modeloCompatible(s,e){
 if(!pide.test(s)||/\b(?:hasta|al final|inicial|ademas|cambia|fren\w*|acelera|gira|radio|curv\w*|velocidad variable|deja de|masa restante|mas|menos|porcentaje|diferencia|otro|otra|nada)\b/.test(s))return null
 const opciones=[]
 for(const l of leyes){
  if(['vm','G','Q','peso','hooke'].includes(l.clave))continue
  const y=objetivoExplicito(s,l)
  if(!y||!Object.hasOwn(l.potencias,y)||Object.hasOwn(e.cantidades,y))continue
  const xs=entradas(l,y)
  if(!Object.keys(e.cantidades).every(x=>xs.includes(x)))continue
  const nuevos=leer(s,l)
  if(nuevos.falta||nuevos.repetidos.size||Object.hasOwn(nuevos.cantidades,y))continue
  const valores={...e.cantidades,...nuevos.cantidades}
  if(xs.every(x=>Object.hasOwn(valores,x)))opciones.push(l)
 }
 return opciones.length===1?opciones[0]:null
}
function desdeMediciones(s,l,e){
 if(/\b(?:define|que es|que significa|cual es la formula|formula|ejemplo|diferencia|relacion|fuente|limite|compara|termino|depende)\b/.test(s))return null
 const ids=etiquetas(s)
 if(ids.length&&e.etiquetas?.length&&!ids.some(v=>e.etiquetas.includes(v))&&!ids.every(x=>/^(?:resistencia|circuito|pila|foco|resistor)$/.test(x)))return null
 const nuevos=leer(s,l)
 if(nuevos.falta||nuevos.repetidos.size)return null
 const y=objetivoExplicito(s,l)??l.salida
 const xs=entradas(l,y)
 const cantidades=Object.fromEntries(xs.filter(x=>Object.hasOwn(e.cantidades,x)).map(x=>[x,e.cantidades[x]]))
 if(!Object.keys(cantidades).length||Object.hasOwn(nuevos.cantidades,y))return null
 if(Object.keys(nuevos.cantidades).some(x=>Object.hasOwn(cantidades,x)&&cantidades[x]!==nuevos.cantidades[x])&&!/\b(?:ahora|cambio|cambia|sustitu\w*|en lugar de|nuevo|nueva|si)\b/.test(s))
  return duda(l,{...vacio(l),cantidades},'Veo dos valores distintos del mismo dato. ¿Cuál debo conservar?')
 Object.assign(cantidades,nuevos.cantidades)
 const faltan=xs.filter(x=>!Object.hasOwn(cantidades,x))
 const estado={...vacio(l),objetivo:y,cantidades,angulo:nuevos.angulo}
 if(faltan.length){
  const peticion=faltan.length===1?'¿Cuánto vale y en qué unidad?':'¿Cuáles son sus valores y unidades?'
  const presentes=xs.filter(x=>Object.hasOwn(cantidades,x)).map(x=>nombre(x)+' de '+dato(x,cantidades[x]))
  return duda(l,estado,'Tengo '+listar(presentes)+'. Para usar '+l.formula+' me falta '+listar(faltan.map(nombre))+'. '+peticion,{tipo:'dato'})
 }
 if(l.clave==='W'&&estado.angulo===null)return duda(l,estado,'¿Qué ángulo hay entre la fuerza y el desplazamiento?',{tipo:'dato'})
 const z=resolver(l,y,cantidades,estado.angulo)
 if(z===null)return null
 cantidades[y]=z
 return resp(l,estado,detalle(l,y,cantidades,estado.angulo))
}
export function dependencias60(q,previo=null){
 const r=resolverTurno(q,previo)
 if(!r?.estado)return r
 const s=normal(q).replace(/^[¿¡! ]+/,'')
 const nombres=etiquetas(s)
 const hereda=!distinta.test(s)&&(sigue.test(s)||puente.test(s)||previo?.pendiente||previo?.ley==='datos')
 const ids=nombres.length?nombres:hereda?previo?.etiquetas:null
 if(ids?.length)r.estado={...r.estado,etiquetas:[...ids]}
 const {objetivo,cantidades,pendiente}=r.estado
 if(r.texto&&objetivo&&!pendiente&&!r.texto.includes('?')&&Number.isFinite(cantidades?.[objetivo])){
  r.valor=cantidades[objetivo]
  r.unidad=unidad(objetivo)
 }
 return r
}
