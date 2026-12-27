import test from 'node:test'
import assert from 'node:assert/strict'
import {
 analizarVerbo56, conjugar56, lemas56, participio56, gerundio56
} from '../app/verbos56.mjs'

function seis(lema,tiempo,esperado,modo='simple') {
 const formas=['singular','plural'].flatMap(n=>[1,2,3].map(p=>conjugar56(lema,tiempo,p,n,modo)))
 assert.equal(formas.join(' '),esperado,[lema,tiempo,modo].join(' '))
}

test('Tres conjugaciones regulares en seis personas y tres tiempos',()=>{
 seis('cantar','presente','canto cantas canta cantamos cantáis cantan')
 seis('cantar','pasado','canté cantaste cantó cantamos cantasteis cantaron')
 seis('cantar','futuro','cantaré cantarás cantará cantaremos cantaréis cantarán')
 seis('comer','presente','como comes come comemos coméis comen')
 seis('comer','pasado','comí comiste comió comimos comisteis comieron')
 seis('comer','futuro','comeré comerás comerá comeremos comeréis comerán')
 seis('vivir','presente','vivo vives vive vivimos vivís viven')
 seis('vivir','pasado','viví viviste vivió vivimos vivisteis vivieron')
 seis('vivir','futuro','viviré vivirás vivirá viviremos viviréis vivirán')
})

test('El imperfecto conserva las dos personas posibles de «leía»',()=>{
 seis('estar','pasado','estaba estabas estaba estábamos estabais estaban','imperfecto')
 seis('ser','pasado','era eras era éramos erais eran','imperfecto')
 seis('ir','pasado','iba ibas iba íbamos ibais iban','imperfecto')
 seis('ver','pasado','veía veías veía veíamos veíais veían','imperfecto')
 assert.deepEqual(analizarVerbo56('leía').map(f=>[f.persona,f.tiempo,f.modo]),
  [[1,'pasado','imperfecto'],[3,'pasado','imperfecto']])
})

test('Raíces irregulares, prefijos y cambios ortográficos',()=>{
 seis('ir','presente','voy vas va vamos vais van')
 seis('ser','pasado','fui fuiste fue fuimos fuisteis fueron')
 seis('hacer','pasado','hice hiciste hizo hicimos hicisteis hicieron')
 seis('tener','futuro','tendré tendrás tendrá tendremos tendréis tendrán')
 seis('decir','pasado','dije dijiste dijo dijimos dijisteis dijeron')
 seis('traer','pasado','traje trajiste trajo trajimos trajisteis trajeron')
 seis('conducir','pasado','conduje condujiste condujo condujimos condujisteis condujeron')
 seis('seguir','presente','sigo sigues sigue seguimos seguís siguen')
 seis('dormir','pasado','dormí dormiste durmió dormimos dormisteis durmieron')
 seis('leer','pasado','leí leíste leyó leímos leísteis leyeron')
 seis('obtener','presente','obtengo obtienes obtiene obtenemos obtenéis obtienen')
 seis('prever','presente','preveo prevés prevé prevemos prevéis prevén')
 seis('jugar','presente','juego juegas juega jugamos jugáis juegan')
 for (const [v,f] of Object.entries({
  buscar:'busqué', pagar:'pagué', averiguar:'averigüé', empezar:'empecé',
  poner:'puse', entregar:'entregué', colocar:'coloqué', dar:'di', ver:'vi'
 })) assert.equal(conjugar56(v,'pasado',1,'singular'),f)
 for (const [v,f] of Object.entries({
  decir:'dirán', haber:'habrán', oír:'oirán', reír:'reirán', rehacer:'reharán',
  proponer:'propondrán', salir:'saldrán', poder:'podrán', querer:'querrán'
 })) assert.equal(conjugar56(v,'futuro',3,'plural'),f)
})

test('Conserva ambigüedades exactas y distingue las recuperaciones sin tilde',()=>{
 assert.deepEqual(analizarVerbo56('fue').map(x=>x.lema).sort(),['ir','ser'])
 assert.deepEqual(analizarVerbo56('guardamos').map(x=>x.tiempo).sort(),['pasado','presente'])
 assert.deepEqual(analizarVerbo56('guardo').map(x=>[x.forma,x.tiempo,!!x.sinTilde]),
  [['guardo','presente',false],['guardó','pasado',true]])
 assert.deepEqual(analizarVerbo56('GUARDO\u0301').map(f=>f.forma),['guardó'])
 assert.deepEqual(analizarVerbo56('correra').map(f=>f.forma),['correrá'])
 assert.equal(analizarVerbo56('soñó')[0].lema,'soñar')
 assert.equal(analizarVerbo56('sonó')[0].lema,'sonar')
 assert.equal(analizarVerbo56('hay')[0].impersonal,true)
})

test('Participios y gerundios usados con auxiliares',()=>{
 for (const [v,p,g] of [
  ['estar','estado','estando'],['venir','venido','viniendo'],['oír','oído','oyendo'],
  ['escribir','escrito','escribiendo'],['inscribir','inscrito','inscribiendo'],
  ['poner','puesto','poniendo'],['devolver','devuelto','devolviendo'],
  ['hacer','hecho','haciendo'],['construir','construido','construyendo'],
  ['decir','dicho','diciendo'],['pedir','pedido','pidiendo'],['reunir','reunido','reuniendo'],
  ['seguir','seguido','siguiendo'],['dormir','dormido','durmiendo'],['ir','ido','yendo']
 ]) {
  assert.equal(participio56(v),p)
  assert.equal(gerundio56(v),g)
 }
})

test('No conjuga nombres, entradas inválidas ni condicionales',()=>{
 for (const x of [null,[],3,{},'','ayer','Ana','Luis','Pedro','Eva','X','Franky',
  'cantaria','guardaría','correrían','podríamos','tuviera','hoy canta','a'.repeat(5000)]) {
  assert.deepEqual(analizarVerbo56(x),[])
 }
 for (const x of ['hogar','mujer','ayer','familiar','mar','constructor',null]) {
  assert.equal(conjugar56(x,'pasado',3,'plural'),null)
  assert.equal(gerundio56(x),null)
  assert.equal(participio56(x),null)
 }
 assert.equal(conjugar56('cantar','condicional',3,'plural'),null)
 assert.equal(conjugar56('ser','presente',4,'plural'),null)
 assert.equal(conjugar56('guardar','futuro',2,'dual'),null)
})

test('Cada forma generada vuelve a su lema, tiempo, persona y número sin perder la tilde',()=>{
 for (const v of lemas56()) {
  for (const [t,m] of [['presente','simple'],['pasado','simple'],['pasado','imperfecto'],['futuro','simple']]) {
   for (const n of ['singular','plural']) for (const p of [1,2,3]) {
    const s=conjugar56(v,t,p,n,m)
    assert.match(s,/^[a-záéíóúüñ]+$/u)
    assert.doesNotMatch(s,/[áéíóú].*[áéíóú]/u)
    assert.ok(analizarVerbo56(s).some(f=>!f.sinTilde&&f.lema===v&&
     f.tiempo===t&&f.modo===m&&f.numero===n&&f.persona===p&&f.forma===s),[s,v,t,p,n].join(' '))
   }
  }
 }
 const ficha=analizarVerbo56('cantó')[0]
 ficha.lema='alterado'
 assert.equal(analizarVerbo56('cantó')[0].lema,'cantar')
})
