// Genera las formas de cada infinitivo ya citado por X. Una palabra aislada
// que se parezca al verbo no basta para cambiar un plan.
const normal=s=>s.normalize('NFC').toLocaleLowerCase('es')
 .replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)]).trim().replace(/\s+/gu,' ')
const pron=/^(?:me|te|nos|os|se|le|les|lo|la|los|las)$/
const directo=/^(?:lo|la|los|las)$/
const articulos=new Map([['el','lo'],['un','lo'],['la','la'],['una','la'],['los','los'],['unos','los'],['las','las'],['unas','las']])
const particula=/^(?:a|al|en|para|por|de|del|hasta|desde|con|sin|sobre|entre|contra|hacia|tras)$/
const irregulares=new Map(Object.entries({
 ir:'fui',ser:'fui',dar:'di',ver:'vi',prever:'previ',estar:'estuve',andar:'anduve',
 desandar:'desanduve',saber:'supe',caber:'cupe',querer:'quise',poder:'pude',
 haber:'hube',satisfacer:'satisfice',hacer:'hice',decir:'dije',traer:'traje',
 poner:'puse',tener:'tuve',venir:'vine'
}))
const participios=new Map(Object.entries({
 abrir:'abierto',decir:'dicho',hacer:'hecho',poner:'puesto',romper:'roto',
 cubrir:'cubierto',morir:'muerto',volver:'vuelto',ver:'visto',prever:'previsto',
 resolver:'resuelto',escribir:'escrito',satisfacer:'satisfecho',absolver:'absuelto',
 disolver:'disuelto',imprimir:'impreso',freir:'frito',proveer:'provisto'
}))
function preterito(v){
 if(irregulares.has(v))return irregulares.get(v)
 if(v.endsWith('ducir'))return v.slice(0,-3)+'je'
 const m=v.match(/(hacer|decir|traer|poner|tener|venir)$/)
 if(m)return v.slice(0,-m[1].length)+irregulares.get(m[1])
 if(!v.endsWith('ar'))return v.slice(0,-2)+'i'
 return v.slice(0,-2).replace(/c$/,'qu').replace(/g$/,'gu').replace(/z$/,'c')+'e'
}
function participio(v,forma){
 const m=v.match(/(abrir|decir|hacer|poner|cubrir|volver|escribir|resolver)$/)
 const irregular=participios.get(v)??(m&&v.slice(0,-m[1].length)+participios.get(m[1]))
 if(forma===irregular)return true
 if(irregular&&!['imprimir','freir','proveer'].includes(v))return false
 return forma===v.slice(0,-2)+(v.endsWith('ar')?'ado':'ido')
}
function infinitivo(t){
 const partes=t.split(' '),verbo=partes.shift()
 // El primer pronombre puede ser indirecto o reflexivo. El segundo,
 // si existe, es el objeto directo. La separación conserva «irse» y «ver».
 const m=verbo.match(/^(ir|[a-zñ]+(?:ar|er|ir))(me|te|se|le|les|nos|os)?(lo|la|los|las)?$/)
 if(!m)return null
 return {forma:m[1],modo:'infinitivo',cliticos:[m[2],m[3]].filter(Boolean),partes}
}
function pasado(t){
 if(!/^(?:yo )?ya\b/.test(t))return null
 let frase=t.replace(/^(?:yo )?ya[, ]+/, '').replace(/^(?:yo |por fin )/,'')
 if(/\b(?:no|si|tampoco|nunca|aun|todavia|apenas|casi|quizas?|creo|parece|pero|aunque|ni)\b/.test(frase))return null
 const partes=frase.split(' '),cliticos=[]
 while(cliticos.length<2&&pron.test(partes[0]))cliticos.push(partes.shift())
 const perfecto=partes[0]==='he'
 if(perfecto)partes.shift()
 if(!partes.length)return null
 if((perfecto?/^(?:terminado|acabado)$/:/^(?:termine|acabe|acabo)$/).test(partes[0])&&partes[1]==='de'){
  const v=infinitivo(partes.slice(2).join(' '))
  if(!v)return null
  v.cliticos.unshift(...cliticos)
  return v
 }
 return {modo:perfecto?'participio':'pasado',forma:partes.shift(),cliticos,partes}
}
function objeto(partes){
 return partes.filter(p=>!articulos.has(p)).map(p=>p==='al'?'a':p==='del'?'de':p).join(' ')
}
function comparar(x,y){
 const mismo=y.modo==='infinitivo'?x.forma===y.forma:
  y.modo==='participio'?participio(x.forma,y.forma):preterito(x.forma)===y.forma
 if(!mismo)return 0
 const a=x.cliticos.find(c=>!directo.test(c)),b=y.cliticos.find(c=>!directo.test(c))
 const c=x.cliticos.find(t=>directo.test(t)),d=y.cliticos.find(t=>directo.test(t))
 const yo=t=>t==='se'?'me':t
 if(yo(a)!==yo(b)&&!(a==='le'&&b==='se'&&d))return 0
 if(c&&d&&c!==d)return 0
 const complemento=objeto(x.partes),mencion=objeto(y.partes)
 if(complemento===mencion&&c===d)return 2
 // «Lo preparé con cuidado» conserva los complementos de
 // «preparar el material con cuidado». El género ayuda solo si se declaró.
 if(!c&&d&&x.partes.length&&!particula.test(x.partes[0])){
  const articulo=articulos.get(x.partes[0])
  if(articulo&&articulo!==d)return 0
  const i=x.partes.findIndex(t=>particula.test(t))
  if(mencion===objeto(i<0?[]:x.partes.slice(i)))return 2
 }
 if(!d&&!mencion)return 1
 if(!d&&mencion&&(' '+complemento+' ').includes(' '+mencion+' '))return 1
 return 0
}
function resolver(entrada,acciones){
 if(!entrada||!Array.isArray(acciones)||acciones.length>32)return null
 let unico=null
 for(let i=0;i<acciones.length;i++){
  if(typeof acciones[i]!=='string'||acciones[i].length>240)continue
  const x=infinitivo(normal(acciones[i]))
  if(!x)continue
  const coincidencia=comparar(x,entrada)
  if(coincidencia===0)continue
  if(unico!==null)return -1
  // Una mención parcial pide precisión incluso si solo hay una opción.
  unico=coincidencia===1?-1:i
 }
 return unico
}
// Las dos funciones devuelven índice de base cero, -1 si falta precisión
// o null si la frase es ajena. Nunca modifican la lista.
export function referencia52(t,acciones){
 if(typeof t!=='string'||t.length>240)return null
 return resolver(infinitivo(normal(t)),acciones)
}
export function completada52(t,acciones){
 if(typeof t!=='string'||t.length>1200||/[?¿;\r\n]/u.test(t))return null
 const n=normal(t).replace(/^¡/,'').replace(/[.!…]+$/,'').trim()
 if(/[.!…]|,(?! )/u.test(n))return null
 return resolver(pasado(n),acciones)
}
