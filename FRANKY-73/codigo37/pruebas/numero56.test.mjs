import test from 'node:test'
import assert from 'node:assert/strict'
import {sustantivo56 as nombre,cantidad56 as cantidad} from '../app/numero56.mjs'

// Cada par se fija de antemano para comprobar ambas direcciones por separado.
function comprobar(singular,plural,lema){
 for(const [t,numero] of [[singular,'singular'],[plural,'plural']]){
  const r=nombre(t)
  assert.ok(r,t)
  assert.deepEqual([r.singular,r.plural,r.lema,r.numero,r.correcto],[singular,plural,lema,numero,true],t)
 }
}
test('56 · flexiona palabras con y sin tilde y recupera el lema',()=>{
 const pares={
  paleta:'paletas',chico:'chicos',niño:'niños',uva:'uvas',mano:'manos',luz:'luces',lápiz:'lápices',
  camión:'camiones',pez:'peces',papel:'papeles',voz:'voces',nuez:'nueces',avestruz:'avestruces',
  telón:'telones',botellín:'botellines',capitán:'capitanes',locomotora:'locomotoras',portal:'portales',
  pared:'paredes',jarrón:'jarrones',compás:'compases',tren:'trenes',taller:'talleres',reloj:'relojes',
  pincel:'pinceles',sartén:'sartenes',pastel:'pasteles',botón:'botones',mes:'meses',ley:'leyes',
  clase:'clases',frase:'frases',parque:'parques',dulce:'dulces',pie:'pies',papá:'papás',
  árbol:'árboles',imagen:'imágenes',joven:'jóvenes',examen:'exámenes',raíz:'raíces',país:'países',
  buey:'bueyes',rubí:'rubíes',autobús:'autobuses',flor:'flores',poesía:'poesías',rey:'reyes'
 }
 for(const [s,p] of Object.entries(pares))comprobar(s,p,s)
 assert.equal(nombre('  LOS  CAMIONES  ').singular,'el camión')
 assert.equal(nombre('la\u0301pices').lema,'lápiz')
 assert.equal(nombre('arboles').lema,'árbol')
})
test('56 · conserva determinantes, modificadores y complementos al cambiar de número',()=>{
 for(const c of [
  ['la paleta roja','las paletas rojas','paleta'],['el niño','los niños','niño'],
  ['un pez azul','unos peces azules','pez'],['una mano pequeña','unas manos pequeñas','mano'],
  ['mi lápiz verde','mis lápices verdes','lápiz'],['esta luz tenue','estas luces tenues','luz'],
  ['ese farol amarillo','esos faroles amarillos','farol'],['la voz feliz','las voces felices','voz'],
  ['el agua fría','las aguas frías','agua'],['un águila blanca','unas águilas blancas','águila'],
  ['el primer día','los primeros días','día'],['una gran caja de lápices','unas grandes cajas de lápices','caja'],
  ['la llave del coche','las llaves del coche','llave'],['tu foto antigua','tus fotos antiguas','foto'],
  ['el problema difícil','los problemas difíciles','problema'],['la joven alta','las jóvenes altas','joven']
 ])comprobar(...c)
 assert.equal(nombre('las tres paletas de limón').baseSingular,'paleta de limón')
 assert.equal(nombre('las tres paletas de limón').basePlural,'paletas de limón')
 assert.equal(nombre('una caja').cantidad,1)
 for(const t of ['caja','las cajas','unas cajas','la caja'])assert.equal(nombre(t).cantidad,null,t)
})
test('56 · usa una pista explícita para los nombres invariables',()=>{
 for(const s of ['lunes','miércoles','crisis','tórax','análisis','paraguas','sacapuntas','virus','cumpleaños']){
  const r=nombre(s)
  assert.deepEqual([r.lema,r.singular,r.plural,r.numero,r.cantidad],[s,s,s,'ambiguo',null],s)
  assert.equal(nombre('dos '+s).numero,'plural')
 }
 comprobar('el lunes','los lunes','lunes')
 comprobar('la crisis','las crisis','crisis')
 comprobar('paraguas negro','paraguas negros','paraguas')
})
test('56 · separa cardinal y número gramatical sin convertir desacuerdos en hechos',()=>{
 for(const [t,n] of [['dos paletas',2],['cero uvas',0],['15 niños',15],['1 mano',1],['los tres lápices',3],
  ['veintiún aviones',21],['treinta y una flores',31],['doscientas manos',200],['mil dos peces',1002]]){
  const r=nombre(t)
  assert.deepEqual([r?.cantidad,r?.correcto,r?.numero],[n,true,n===1?'singular':'plural'],t)
 }
 for(const t of ['dos paleta','una paletas','las niño','la mano rojas','los uvas','el crisis','el agua frío',
 'la luz rojos','la agua','una lápiz','unos paletas','cero lápiz','el dos niños','un niño altas',
 'las luces rojo','veintiún paletas','veintiuna lápices','uno niño','doscientos paletas']){
  assert.equal(nombre(t)?.correcto,false,t)
 }
})
test('56 · exige un cardinal completo y rechaza cadenas incompletas o fuera del límite',()=>{
 for(const [t,n] of [['cero',0],['un',1],['una',1],['uno',1],['dos',2],['15',15],['  002 ',2],['dieciséis',16],
  ['Veintidós',22],['veintiún',21],['cuarenta y dos',42],['cien',100],['ciento una',101],['quinientos',500],
  ['setecientas setenta y nueve',779],['mil',1000],['dos mil ciento tres',2103],['novecientos noventa y nueve mil novecientos noventa y nueve',999999]]){
  assert.equal(cantidad(t),n,t)
 }
 for(const t of ['','una caja','dos y tres','1.5','-1','2+4','dos mil mil','mil cero','cien dos','ciento','treinta y cero',
  'tres tres','nueve mil tres mil','9007199254740992','0123456789'.repeat(60),null,{},false])assert.equal(cantidad(t),null,String(t))
})
test('56 · no toma oraciones, artículos aislados ni cardinales sin nombre por grupos nominales',()=>{
 for(const t of [null,{},[],true,12,'','  ','0','dos','un','una','el','los','las dos','la una','mi','ellos','esto',
 'tres cinco manos','las las uvas','¿cuántas uvas?','la niña tiene dos uvas','me dio dos','las uvas y las peras',
 'paleta de','las manos\nrojas','dos cajas.','x'.repeat(250)])assert.equal(nombre(t),null,String(t))
})

test('56 · transfiere la concordancia a combinaciones que no figuran en el vocabulario',()=>{
 // Los pares esperados son independientes de las funciones del analizador.
 for(const [s,p] of [['cometa','cometas'],['avellana','avellanas'],['botella','botellas'],['canica','canicas']]){
  for(const [a,b] of [['redonda','redondas'],['brillante','brillantes'],['azul','azules'],['diminuta','diminutas']]){
   comprobar('la '+s+' '+a,'las '+p+' '+b,s)
   assert.equal(nombre('las '+p+' '+a).correcto,false)
  }
 }
 for(const [s,p] of [['peón','peones'],['collar','collares'],['lebrillo','lebrillos'],['albornoz','albornoces']]){
  for(const [a,b] of [['anaranjado','anaranjados'],['gris','grises'],['pesado','pesados']]){
   comprobar('un '+s+' '+a,'unos '+p+' '+b,s)
  }
 }
})
