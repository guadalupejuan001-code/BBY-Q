// Preguntas cualitativas y conteo de partículas. Los datos de otro turno
// solo se retoman si el usuario indica continuidad en la misma pregunta.
import {cantidad56} from './numero56.mjs'
import {resolverQuimica59} from './quimica59.mjs'

const open='https://openstax.org/books/chemistry-2e/pages/'
const atoms='https://openstax.org/books/chemistry-atoms-first-2e/pages/'
const fuenteAtomica=atoms+'2-3-atomic-structure-and-symbolism'
const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[¿?¡!,:;.]/gu,' ').replace(/\s+/gu,' ').trim()
const aclarar=duda=>({duda})
const resultado=(tema,respuesta,metodo,datos,fuente)=>({tema,respuesta,metodo,datos,fuente})

function conteos(t){
 const partes=t.split(' '),datos={}
 for(let i=1;i<partes.length;i++){
  const campo=/^proton(?:es)?$/u.test(partes[i])?'p':/^neutron(?:es)?$/u.test(partes[i])?'n':/^electron(?:es)?$/u.test(partes[i])?'e':null
  if(!campo)continue
  for(let j=Math.max(0,i-8);j<i;j++){
   const cantidad=cantidad56(partes.slice(j,i).join(' '))
   if(cantidad===null)continue
   if(datos[campo]!=null&&datos[campo]!==cantidad)return {conflicto:true}
   datos[campo]=cantidad
   break
  }
 }
 return datos
}

function subatomico(q,t,anterior){
 if(!/\b(?:protones?|proton|neutrones?|neutron|electrones?|electron)\b/u.test(t)||/\b(?:moles?|atomos|iones|mol[eé]culas|valencia|pierde|gana|quita|anade|suma de las cargas|orbitales|diferencia|proporcion|promedio|porcentaje)\b/u.test(t))return null
 const masa=/\b(?:numero (?:de masa|masico)|total de nucleones|cuantos nucleones)\b/u.test(t)
 const carga=/\b(?:que carga|cual (?:es|seria) (?:la |su )?carga|calcula (?:la |su )?carga|carga (?:electrica|total|neta))\b/u.test(t)
 const electrones=/\b(?:cuantos electrones|numero de electrones|calcula los electrones)\b/u.test(t)
 const protones=/\b(?:cuantos protones|numero de protones|numero atomico)\b/u.test(t)
 if(!masa&&!carga&&!electrones&&!protones)return null
 if(/\b(?:culombios?|coulombs?|carga nuclear|carga del nucleo|numero de oxidacion)\b/u.test(t))return null
 if(electrones&&/\b(?:carga|anion|cation)\b|[⁺⁻]|[A-Z][a-z]?\d*[+−-]/u.test(q))return null
 const d=conteos(t)
 if(!Object.keys(d).length)return null
 if(d.conflicto||/\b(?:menos|medio|media|negativ[ao]s?|mas de|menos de)\b/u.test(t)||/[-−]\s*\d|\d\s*[.,/]\s*\d/u.test(q))return aclarar('¿Cuántos protones, neutrones o electrones enteros tiene una sola especie?')
 const conserva=/\b(?:mism[oa]s?|conserva|siguen?|todavia|ahora|sin cambiar)\b/u.test(t)
 const previo=conserva?(anterior?.r?.particulas??(typeof anterior?.q==='string'?conteos(normal(anterior.q)):null)):null
 let p=d.p,n=d.n,e=d.e
 const nombre=t.match(/\b(?:atomo|ion|nucleo|isotopo) (?:neutro )?de ([a-z]+)\b/u)?.[1]
 if(nombre){
  const z=resolverQuimica59('Número atómico de '+nombre)?.valor
  if(z!=null&&p!=null&&p!==z)return aclarar('Ese número de protones no coincide con el elemento. ¿Puedes comprobar el dato?')
  p??=z
 }
 if(previo&&!previo.conflicto){
  if(/\b(?:protones|mismo elemento|mismo atomo|mismo nucleo|mismo ion)\b/u.test(t))p??=previo.p
  if(/\bneutrones\b/u.test(t))n??=previo.n
  if(/\belectrones\b/u.test(t))e??=previo.e
 }
 const neutral=/\b(?:neutr[oa]|sin carga|carga nula)\b/u.test(t)
 if(p===0||p>118||n>999||e>999||neutral&&e!=null&&p!=null&&e!==p)return aclarar('Los datos no son compatibles con la descripción. ¿Puedes revisar la cantidad de partículas y la carga?')
 const datos=[p!=null?p+' protones':null,n!=null?n+' neutrones':null,e!=null?e+' electrones':null,neutral?'carga nula':null].filter(Boolean)
 const dar=(tema,valor,unidad,respuesta,metodo)=>({...resultado(tema,respuesta,metodo,datos,fuenteAtomica),valor,unidad,particulas:{p,n,e}})
 if(masa&&p!=null&&n!=null&&!electrones&&!carga&&!protones)
  return dar('Número másico',p+n,'nucleones','El número de masa cuenta los protones y neutrones del núcleo. A = '+p+' + '+n+' = '+(p+n)+'.','A = Z + N')
 if(carga&&p!=null&&e!=null){
  const v=p-e,signo=v>0?'+'+v:v<0?'−'+(-v):'0'
  const tipo=v===0?'El conjunto es neutro.':v>0?'Hay un exceso de carga positiva.':'Hay un exceso de carga negativa.'
  return dar('Ion',v,'e','Cada protón aporta +e y cada electrón aporta −e. Los neutrones no aportan carga. La carga neta es ('+p+' − '+e+') e = '+signo+' e. '+tipo,'Carga en unidades elementales, q/e = protones − electrones')
 }
 if(electrones&&p!=null&&e==null){
  if(!neutral)return aclarar('¿Es neutro o tiene una carga neta? Para contar electrones necesito ese dato.')
  e=p
  return dar('Átomo',e,'electrones','La neutralidad exige que la carga de los protones se compense con la de los electrones. Hay '+e+' '+(e===1?'electrón':'electrones')+', tantos como protones. Los neutrones carecen de carga.','En un átomo neutro el número de electrones es Z')
 }
 if(protones&&p==null&&e!=null&&neutral){
  p=e
  return dar('Número atómico',p,'protones','La carga neta es cero. Para compensar la carga de los electrones se necesitan '+p+' protones.','En un átomo neutro el número de protones es igual al de electrones')
 }
 return null
}

const familias=[
 [1,'litio sodio potasio rubidio cesio francio','un electrón','perderlo y formar cationes de carga +1'],
 [2,'berilio magnesio calcio estroncio bario radio','dos electrones','perderlos y formar cationes de carga +2'],
 [17,'fluor cloro bromo yodo','siete electrones','ganar un electrón y formar aniones de carga −1']
]
function valencia(t){
 if(!/\b(?:valencia|capa externa|capa exterior|electrones externos|comportamiento quimico|propiedades quimicas)\b/u.test(t))return null
 const palabras=new Set(t.split(' '))
 const datos=[]
 for(const [grupo,nombres,cuantos,tendencia] of familias){
  const ejemplos=nombres.split(' ').filter(x=>palabras.has(x))
  if(!ejemplos.length)continue
  datos.push({grupo,ejemplos,cuantos,tendencia})
 }
 if(!datos.length||datos.reduce((s,x)=>s+x.ejemplos.length,0)<2)return null
 const lineas=datos.map(({grupo,ejemplos,cuantos,tendencia})=>{
  const nombres=ejemplos.map(x=>x==='fluor'?'flúor':x).join(' y ')
  return 'En el grupo '+grupo+' ('+nombres+'), cada átomo neutro tiene '+cuantos+' de valencia y tiende a '+tendencia+'.'
 })
 const texto=datos.length===1?'Esa configuración externa común ayuda a explicar sus propiedades químicas parecidas.':'La distinta ocupación de la capa externa ayuda a explicar sus diferencias químicas.'
 return resultado('Configuración electrónica',lineas.join(' ')+' '+texto,'Comparar la capa de valencia de elementos representativos',datos.flatMap(x=>x.ejemplos),open+'6-4-electronic-structure-of-atoms-electron-configurations')
}

export function resolverAdicionalQui59(q,anterior=null){
 if(typeof q!=='string'||!q.trim()||q.length>600||q.trim().startsWith('/')||/[\r\n\0]/u.test(q))return null
 const t=normal(q)
 if(/\b(?:recuerda|aprende|guarda|borra|olvida|en mi (?:historia|juego|cuento)|corrijo|clave|privado|laboratorio|procedimiento|receta|fabricar|preparar|sintetizar|pasos para|dosis|experimento|mezclar|obtener|protocolo)\b/u.test(t))return null
 const calculo=subatomico(q,t,anterior)
 if(calculo)return calculo
 if(/\d/u.test(t))return null
 if(/\b(?:hierro|acero)\b/u.test(t)&&/\b(?:oxida|oxidacion|corrosion|herrumbre|rojiz[ao]s?|herrumbros[ao]|oxidad[ao]s?)\b/u.test(t)&&/\b(?:por que|explica|como se llama|a que se debe|que ocurre|que pasa)\b/u.test(t)&&!/\b(?:inoxidable|sin oxigeno|sin humedad|evitar|prevenir|acelerar|limpiar)\b/u.test(t))
  return resultado('Oxidación','Una causa probable es la corrosión. En contacto con el oxígeno y la humedad, el hierro se oxida y forma óxidos e hidróxidos de hierro. La mezcla rojiza se conoce como herrumbre. El color por sí solo no confirma su composición.','Relacionar la señal visible con una oxidación ambiental',['hierro','humedad','oxígeno'],atoms+'16-6-corrosion')
 if(/\b(?:agua salada|agua de mar|agua con sal|salmuera|sal disuelta)\b/u.test(t)&&/\b(?:seca|seco|evapora|evaporo|evaporacion|cristales|residuo|queda la sal)\b/u.test(t)&&/\b(?:por que|que ocurre|que pasa|como se explica|explica)\b/u.test(t))
  return resultado('Solubilidad','El agua se evapora y pasa al aire como vapor. La sal disuelta es muy poco volátil a temperatura ambiente, por eso se concentra en el líquido restante. Cuando la cantidad disuelta supera la que el agua puede mantener en solución, el exceso cristaliza.','Distinguir volatilidad del disolvente y solubilidad del soluto',['agua','sal disuelta'],'https://www.usgs.gov/media/images/salt-produced-often-letting-saline-water-evaporate-ponds')
 if(/\b(?:balancear|balanceo|balancea|ajustar|ajuste|coeficientes|equilibrar)\b/u.test(t)&&/\b(?:ecuacion(?:es)? quimic[ao]s?|reaccion(?:es)? quimicas?|reactivos|productos)\b/u.test(t)&&/\b(?:conservacion|conservar|masa|por que|para que|relacion|necesario)\b/u.test(t))
  return resultado('Estequiometría','En una reacción química los átomos se reorganizan. Como cada elemento se conserva, debe haber el mismo número de átomos de cada elemento en reactivos y productos. En un sistema cerrado esto refleja la conservación de la masa. El balanceo cambia los coeficientes delante de las fórmulas. Cambiar un subíndice alteraría la identidad de la sustancia.','Conservación de átomos en una reacción química',['reactivos','productos','masa total'],open+'4-1-writing-and-balancing-chemical-equations')
 return valencia(t)
}
