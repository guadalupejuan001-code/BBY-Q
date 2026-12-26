// Pruebas generativas de gramática. Los pares y paradigmas esperados son
// anotaciones humanas. Nunca se consulta el motor para fabricar la solución.
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
const filas=s=>s.trim().split('\n').map(x=>x.trim().split(' '))
const nombres=filas(`
m timón timones
m capitán capitanes
m peón peones
m carril carriles
m cargador cargadores
m salón salones
m molde moldes
m baile bailes
m viaje viajes
m coche coches
m puente puentes
m pez peces
m juez jueces
m maíz maíces
m acorde acordes
m perfume perfumes
m traje trajes
m bosque bosques
m análisis análisis
m martes martes
m paraguas paraguas
m mensaje mensajes
m héroe héroes
m corazón corazones
m campeón campeones
m país países
m cable cables
m peine peines
m ombligo ombligos
m balcón balcones
m interés intereses
m álbum álbumes
m limón limones
m caracol caracoles
m compás compases
m régimen regímenes
m tren trenes
m menú menús
m obstáculo obstáculos
m bastón bastones
m dragón dragones
m mantel manteles
m jardín jardines
m juego juegos
m túnel túneles
m lápiz lápices
m orden órdenes
m andén andenes
m camión camiones
m imán imanes
m motor motores
m prólogo prólogos
m tapiz tapices
m reloj relojes
m avión aviones
m ratón ratones
f canción canciones
f voz voces
f raíz raíces
f luz luces
f paleta paletas
f opción opciones
f señal señales
f flor flores
f nube nubes
f mujer mujeres
f piedra piedras
f casa casas
f niña niñas
f nariz narices
f decisión decisiones
f unión uniones
f caja cajas
f imagen imágenes
f mano manos
f pared paredes
f calle calles
f duna dunas
f noche noches
f red redes
f acción acciones
f dimensión dimensiones
f región regiones
f emoción emociones
f reunión reuniones
f imaginación imaginaciones
f población poblaciones
f embarcación embarcaciones
f bicicleta bicicletas
f ilusión ilusiones
f mesa mesas
f sede sedes
f ley leyes
f fase fases
f dosis dosis
f crisis crisis
f tarjeta tarjetas
f carretera carreteras
a ave aves
a águila águilas
a alma almas
a aula aulas
a área áreas
a arma armas
a hacha hachas
a ancla anclas
a ala alas
`)
const adjetivos=filas(`
grande grandes grande grandes
pequeño pequeños pequeña pequeñas
amarillo amarillos amarilla amarillas
enorme enormes enorme enormes
azul azules azul azules
verde verdes verde verdes
gris grises gris grises
nuevo nuevos nueva nuevas
viejo viejos vieja viejas
rojo rojos roja rojas
brillante brillantes brillante brillantes
diferente diferentes diferente diferentes
interesante interesantes interesante interesantes
`)
const verbos=filas(`
comprar compró compraron compra compran comprará comprarán comprando comprado
leer leyó leyeron lee leen leerá leerán leyendo leído
escribir escribió escribieron escribe escriben escribirá escribirán escribiendo escrito
decir dijo dijeron dice dicen dirá dirán diciendo dicho
recibir recibió recibieron recibe reciben recibirá recibirán recibiendo recibido
vender vendió vendieron vende venden venderá venderán vendiendo vendido
pedir pidió pidieron pide piden pedirá pedirán pidiendo pedido
servir sirvió sirvieron sirve sirven servirá servirán sirviendo servido
seguir siguió siguieron sigue siguen seguirá seguirán siguiendo seguido
conseguir consiguió consiguieron consigue consiguen conseguirá conseguirán consiguiendo conseguido
construir construyó construyeron construye construyen construirá construirán construyendo construido
distribuir distribuyó distribuyeron distribuye distribuyen distribuirá distribuirán distribuyendo distribuido
poner puso pusieron pone ponen pondrá pondrán poniendo puesto
proponer propuso propusieron propone proponen propondrá propondrán proponiendo propuesto
producir produjo produjeron produce producen producirá producirán produciendo producido
abrir abrió abrieron abre abren abrirá abrirán abriendo abierto
devolver devolvió devolvieron devuelve devuelven devolverá devolverán devolviendo devuelto
traer trajo trajeron trae traen traerá traerán trayendo traído
preparar preparó prepararon prepara preparan preparará prepararán preparando preparado
presentar presentó presentaron presenta presentan presentará presentarán presentando presentado
hacer hizo hicieron hace hacen hará harán haciendo hecho
rehacer rehizo rehicieron rehace rehacen rehará reharán rehaciendo rehecho
detener detuvo detuvieron detiene detienen detendrá detendrán deteniendo detenido
obtener obtuvo obtuvieron obtiene obtienen obtendrá obtendrán obteniendo obtenido
romper rompió rompieron rompe rompen romperá romperán rompiendo roto
ver vio vieron ve ven verá verán viendo visto
traducir tradujo tradujeron traduce traducen traducirá traducirán traduciendo traducido
elegir eligió eligieron elige eligen elegirá elegirán eligiendo elegido
`)
const sujetos=[['ella','ellas'],['él','ellos'],['usted','ustedes'],['la niña','las niñas'],['mi colega','mis colegas'],['este joven','estos jóvenes'],['esta artista','estas artistas'],['esta capitana','estas capitanas'],['esa alumna','esas alumnas'],['tu compañera','tus compañeras']]
const otros=filas(`
tomar tomamos 
correr corremos
leer leemos
abrir abrimos
salir salimos
dibujar dibujamos
hablar hablamos
vivir vivimos
pensar pensamos
escribir escribimos
vender vendemos
comer comemos
bailar bailamos
`)
const capital=s=>s[0].toUpperCase()+s.slice(1)
const tiempos=['pasado','presente','futuro']
const nums=['singular','plural']
const marcas=['ayer','hoy','mañana']
const sha=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
function generar(semilla){
 let x=semilla>>>0
 const azar=m=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(m*x/4294967296)}
 const elegir=a=>a[azar(a.length)]
 const pruebas=new Map()
 const agrega=(area,texto,resultado)=>{
  const id=area+'|'+texto.normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ')
  if(pruebas.has(id))assert.deepEqual(pruebas.get(id).resultado,resultado)
  else pruebas.set(id,{area,texto,resultado})
 }
 // Sustantivo, artículo, adjetivo. Un mutante negativo cambia solo el
 // número del modificador. Una misma combinación no se puntúa dos veces.
 for(const [g,s,p] of nombres){
  const f=g!=='m'
  const det=[g==='f'?'la':'el',f?'las':'los']
  for(let k=0;k<6;k++){
   const a=elegir(adjetivos).slice(f?2:0,f?4:2)
   const n=[s,p].map((w,i)=>[det[i],w,a[i]].join(' '))
   for(let i=0;i<2;i++){
    agrega('grupo',n[i],[...n,nums[i],true])
    agrega('desacuerdo',[det[i],[s,p][i],a[1-i]].join(' '),false)
   }
  }
 }
 // Tercera persona gramatical, con cortesía y tres tiempos en frases.
 // La forma del objeto no varía cuando cambia el número del sujeto.
 for(const [verbo,...formas] of verbos)for(let i=0;i<2;i++){
  for(let t=0;t<3;t++){
   for(const par of sujetos){
    const prefijo=azar(3)===1?'no ':''
    const complemento=elegir(['un mensaje','las cartas','el documento','el aviso','dos notas'])
    const frase=[par[i],prefijo+formas[2*t+i],complemento].join(' ')
    const salida=[par[1-i],prefijo+formas[2*t+1-i],complemento].join(' ')
    agrega('tiempo',capital(marcas[t]+' '+frase)+'.',[verbo,tiempos[t],nums[i],3])
    agrega('cambio', 'Pasa '+frase+' al '+nums[1-i],capital(salida)+'.')
   }
  }
  for(const [zona,aux,b] of [['compuesto',['ha','han'],formas[7]],['curso',['está','están'],formas[6]],['intencion',['va a','van a'],verbo]]){
   for(const par of sujetos.slice(0,5)){
    const obj=elegir(['el aviso','la carta','un mensaje'])
    const entrada=[par[i],aux[i],b,obj].join(' ')
    const salida=[par[1-i],aux[1-i],b,obj].join(' ')
    agrega(zona,'Pasa '+entrada+' al '+nums[1-i],capital(salida)+'.')
   }
  }
 }
 for(const [v,w] of otros)for(const adverbio of ['mañana','la próxima semana','el próximo año','hoy','ahora']){
  agrega('calendario',capital(adverbio)+' nosotros '+w+'.',[v,['hoy','ahora'].includes(adverbio)?'presente':'futuro','plural',1])
 }
 for (const [s,p] of [['yo me lavaré','nosotros nos lavaremos'],['tú te sientas','vosotros os sentáis'],['yo me bañaré','nosotros nos bañaremos'],['yo me vestiré','nosotros nos vestiremos'],['yo me levantaré','nosotros nos levantaremos']]){
  agrega('reflexivo','Pasa '+s+' al plural',capital(p)+'.')
  agrega('reflexivo','Pasa '+p+' al singular',capital(s)+'.')
 }
 return [...pruebas.values()]
}
function evaluar(motor,caso){
 const {area,texto}=caso
 try{
  if(area==='grupo'||area==='desacuerdo'){
   const z=motor.sustantivo56(texto)
   return area==='desacuerdo'?z?.correcto??null:z?[z.singular,z.plural,z.numero,z.correcto]:null
  }
  if(area==='tiempo'||area==='calendario'){
   const z=motor.analizarFrase56(texto,null,true)
   return z?.error??(z?[z.lema,z.tiempo,z.numero,z.persona]:null)
  }
  return motor.consulta56(texto,null)
 }catch(e){return {error:e.name,detalle:e.message}}
}
export async function fuzzLengua(raiz,semilla=63056,excluir=null){
 const carpeta=pathToFileURL(resolve(raiz,'codigo37/app')+'/')
 const escuela=Object.assign({},...await Promise.all(['numero56','lengua56'].map(f=>import(new URL(f+'.mjs',carpeta)))))
 const clave=c=>c.texto.normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ')
 const previas=new Set(excluir===null?[]:generar(excluir).map(clave))
 const casos=generar(semilla).filter(c=>!previas.has(clave(c)))
 const fallos=[],porArea={}
 for(const c of casos){
  const salida=evaluar(escuela,c)
  const r=porArea[c.area]??={total:0,aciertos:0}
  r.total++
  if(JSON.stringify(c.resultado)===JSON.stringify(salida))r.aciertos++
  else fallos.push({...c,salida})
 }
 return {semilla,excluir,huella:sha(casos),total:casos.length,aciertos:casos.length-fallos.length,porArea,fallos}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const r=await fuzzLengua(process.argv[2]||'.',Number(process.argv[4]||63056),process.argv[5]?Number(process.argv[5]):null)
 if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(r)+'\n')
 const {fallos,...estado}=r
 console.log(estado,'fallos',fallos.length)
}
