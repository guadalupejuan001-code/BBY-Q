import test from 'node:test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {crearMapa69} from '../codigo37/app/mapear69.mjs'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'

const resultados={}
const ejemplos=[]
function verificar(grupo,logrado,datos){
 const r=resultados[grupo]??={total:0,aciertos:0,fallos:[]}
 r.total++
 if(logrado)r.aciertos++
 else if(r.fallos.length<5)r.fallos.push(datos)
}
function contiene(t,x,a,y,b){
 return t?.includes('«'+x+'» corresponde a «'+a+'»')&&t.includes('«'+y+'» corresponde a «'+b+'»')
}
const reglas=[
 (x,y)=>'Llamamos '+x+' a quien envía y '+y+' a quien recibe.',
 (x,y)=>'En este idioma, quien recibe se llama '+y+' y quien lo emite se llama '+x+'.',
 (x,y)=>'Quien emite se llama '+x+'. Quien recibe se llama '+y+'.',
 (x,y)=>'En mi juego llamamos '+x+' al que envía y '+y+' al que recibe.',
 (x,y)=>x+' es el que envía y '+y+' el que recibe.',
 (x,y)=>x+' es el emisor y '+y+' es el receptor.',
 (x,y)=>'Llamamos '+y+' a quien recibió la carta y '+x+' a quien la mandó.'
]
const relatos=[
 (a,b)=>'Ayer, '+b+' recibió la alerta que le transmitió '+a,
 (a,b)=>a+' emitirá un aviso que recibirá '+b+' mañana',
 (a,b)=>b+' recibió la carta que le transmitió '+a,
 (a,b)=>a+' manda la nota que recibe '+b,
 (a,b)=>a+' dará el mensaje que '+b+' recibirá',
 (a,b)=>b+' recibe una alerta y la emite '+a,
 (a,b)=>a+' dará una orden y la recibirá '+b,
 (a,b)=>'A '+b+' le envía un mensaje '+a,
 (a,b)=>a+' le envía un telegrama a '+b,
 (a,b)=>b+' recibió la señal de '+a,
 (a,b)=>b+' recibió la señal que '+a+' le envió',
 (a,b)=>b+' recibe la nota emitida por '+a,
 (a,b)=>'La carta fue enviada por '+a+' a '+b,
 (a,b)=>'El mensaje será transmitido a '+b+' por '+a,
 (a,b)=>'El aviso fue enviado por '+a+' y recibido por '+b,
 (a,b)=>a+' envió unas cartas y '+b+' las recibió',
 (a,b)=>b+' recibirá los mensajes y '+a+' los mandará',
 (a,b)=>a+' transmite una señal. '+b+' la recibe',
 (a,b)=>'La alerta la recibe '+b+' y '+a+' la emite',
 (a,b)=>'La señal es emitida por '+a+' mientras que '+b+' la recibe'
]
const consultas=[
 (x,y)=>'Con esas palabras, ¿quién es '+y+' y quién es '+x+'?',
 (x,y)=>'Usando los mismos términos, ¿quién representa '+x+' y quién representa '+y+'?',
 (x,y)=>'Según estas reglas, ¿quién sería '+x+' y quién sería '+y+'?',
 (x,y)=>'Con esas etiquetas, ¿quién es '+y+' y quién es '+x+'?',
 (x,y)=>'¿Quién representa '+y+' y quién representa '+x+'?'
]
const nombres=[['zúnel','lairo','Lésix','Cordua'],['Vafri','Dulep','Nirel','Jafún']]
test('Transferencia bidireccional, voz y pronombres en relatos nuevos',()=>{
 for(const [x,y,p,q] of nombres)for(const [a,b] of [[p,q],[q,p]])for(const relato of relatos)for(const pregunta of consultas){
  const texto=relato(a,b)+'. '+pregunta(x,y)
  const duda=crearMapa69().turno(texto)
  verificar('sinPremisa',duda?.duda&&duda.texto.includes(x)&&duda.texto.includes(y)&&!duda.texto.includes('corresponde a «'),{texto,duda})
  for(const regla of reglas)for(const [e,r] of [[x,y],[y,x]]){
   const m=crearMapa69(),premisa=regla(e,r)
   m.turno(premisa)
   const respuesta=m.turno(texto)?.texto
   verificar('relaciones',contiene(respuesta,e,a,r,b),{premisa,texto,respuesta})
  }
 }
})
test('Ambigüedad, cambios de referente y negación',()=>{
 for(const texto of [
  'Jor recibió el aviso que le envió ella','Jor recibe la nota que le envía Nin o Rol',
  'Nin envía la carta que recibe alguien','Jor recibe el aviso que le manda Nin, según Rol',
  'Jor percibe la señal que no le manda Nin','Nin da la orden y lo recibe Jor',
  'Nin da la orden que recibe Nin','A Jor le manda el aviso él',
  'Nin manda un mensaje que recibe Jor o quizá Rol','Jor recibe el mensaje que le manda',
  'Jor recibe la señal que le manda Nin y la reenvía a Rol',
  'La alerta lo recibe Jor y Nin la emite', 'Él manda una señal y ella la recibe','Nin recibe la señal y Jor la recibe',
  'Nin envía una alerta y Jor lo recibe','Nin emite un aviso y Jor recibe el mensaje',
  'Nin envía un aviso a Jor o a Bin','Nin lo envía y Jor lo recibe',
  'Nin no envía el aviso a Jor','Nin envía una señal a Nin',
  'Nin emite el aviso y nadie lo recibe','Nin mandó las cartas y Jor la recibió',
  'Nin envía la carta a Jor y él la reenvía a Bin','El mensaje fue enviado por Nin'
 ])for(const regla of reglas){
  const m=crearMapa69()
  m.turno(regla('cumi','sato'))
  const respuesta=m.turno(texto+'. '+consultas[0]('cumi','sato'))
  verificar('controles',!respuesta||respuesta.duda&&!respuesta.texto.includes('corresponde a «'),{texto,respuesta})
 }
})
test('El filtro de privacidad mantiene prioridad en cada turno',()=>{
 for(const q of ['Lésix le envía un correo a Cordua.','No analices. Lésix le envía un mensaje a Cordua.']){
  const m=crearMapa69()
  m.turno(reglas[0]('nuri','vexo'))
  const respuesta=m.turno(q+' '+consultas[0]('nuri','vexo'))
  const despues=m.turno('Lésix le envía un mensaje a Cordua. '+consultas[0]('nuri','vexo'))
  verificar('privacidad',respuesta===null&&despues?.duda,{q,respuesta,despues})
 }
})
test('El hilo real conserva la regla, permite invertir el caso y atiende el borrado',()=>{
 const m=crearLenguaje67()
 const anteriores=[
  {
   "id": "N05-A",
   "grupo": "N05",
   "condicion": "A",
   "turnos": [
    "En un juego de señales, llamamos duna a quien envía el mensaje y faro a quien lo recibe.",
    "En un barco, la capitana envía un mensaje y el puerto lo recibe. Según esas reglas, ¿quién sería duna y quién sería faro?"
   ]
  },
  {
   "id": "N05-B",
   "grupo": "N05",
   "condicion": "B",
   "turnos": [
    "En un juego de señales, llamamos faro a quien envía el mensaje y duna a quien lo recibe.",
    "En un barco, la capitana envía un mensaje y el puerto lo recibe. Según esas reglas, ¿quién sería duna y quién sería faro?"
   ]
  },
  {
   "id": "N05-sin",
   "grupo": "N05",
   "condicion": "sin",
   "turnos": [
    "En un barco, la capitana envía un mensaje y el puerto lo recibe. Según esas reglas, ¿quién sería duna y quién sería faro?"
   ]
  },
  {
   "id": "U01-A",
   "grupo": "U01",
   "condicion": "A",
   "turnos": [
    "En la mensajería del barrio, quien manda un aviso es zefi y quien lo recibe es panu.",
    "En la cabina, Nora recibe un aviso que le manda Teo. Con esas palabras, ¿quién es zefi y quién es panu?"
   ]
  },
  {
   "id": "U01-B",
   "grupo": "U01",
   "condicion": "B",
   "turnos": [
    "En la mensajería del barrio, quien manda un aviso es panu y quien lo recibe es zefi.",
    "En la cabina, Nora recibe un aviso que le manda Teo. Con esas palabras, ¿quién es zefi y quién es panu?"
   ]
  },
  {
   "id": "U01-sin",
   "grupo": "U01",
   "condicion": "sin",
   "turnos": [
    "En la cabina, Nora recibe un aviso que le manda Teo. Con esas palabras, ¿quién es zefi y quién es panu?"
   ]
  }
 ]
 for(const caso of anteriores.filter(c=>c.grupo==='N05')){
  m.borrar()
  const respuesta=caso.turnos.map(q=>m.turno(q)).at(-1)
  ejemplos.push({id:caso.id,turnos:caso.turnos,respuesta})
  const [a,b]=caso.condicion==='A'?['capitana','puerto']:['puerto','capitana']
  verificar('N05',/^[AB]$/.test(caso.condicion)?contiene(respuesta,'duna',a,'faro',b):respuesta?.includes('¿Qué significan «duna» y «faro»'),{respuesta})
 }
 for(const caso of anteriores.filter(c=>c.grupo==='U01')){
  m.borrar()
  const respuesta=caso.turnos.map(q=>m.turno(q)).at(-1)
  ejemplos.push({id:caso.id,turnos:caso.turnos,respuesta})
  const [a,b]=caso.condicion==='A'?['Teo','Nora']:['Nora','Teo']
  verificar('U01',/^[AB]$/.test(caso.condicion)?contiene(respuesta,'zefi',a,'panu',b):respuesta?.includes('¿Qué significan «zefi» y «panu»')&&!respuesta.includes('corresponde a «'),{respuesta})
 }
 for(const regla of reglas){
  m.borrar()
  const pregunta=consultas[1]('vexo','nuri')
  m.turno(regla('vexo','nuri'))
  m.turno('Seli mandó un mensaje a Relú.')
  const a=m.turno(pregunta),b=m.turno('Relú manda un aviso a Seli. '+pregunta)
  m.turno('/nuevo')
  const c=m.turno('Seli manda un aviso a Relú. '+pregunta)
  verificar('hilo',contiene(a,'vexo','Seli','nuri','Relú')&&contiene(b,'vexo','Relú','nuri','Seli')&&c?.includes('¿Qué significan'),{a,b,c})
 }
})
test('Balance verificable',()=>{
 if(process.env.INFORME_ROLES==='1')writeFileSync(new URL('../Pruebas70/roles70.json',import.meta.url),JSON.stringify({
  alcance:'Pruebas de desarrollo combinatorias. Las variantes de una misma plantilla son dependientes.',
  metodo:'crearMapa69 para relaciones, ausencia de premisa, controles y privacidad. crearLenguaje67 para N05, U01 y conversación en varios turnos.',
  criterios:'Los controles de ambigüedad admiten abstención o duda. Sin premisa se exige una aclaración que nombre ambas etiquetas. Privacidad comprueba además el olvido posterior.',
  resultados,ejemplos
 },null,2)+'\n')
 assert.equal(resultados.N05.total,3)
 assert.equal(resultados.U01.total,3)
 for(const [grupo,r] of Object.entries(resultados)){
  console.log(grupo,r.aciertos,r.total)
  assert.equal(r.aciertos,r.total,JSON.stringify(r.fallos))
 }
})
