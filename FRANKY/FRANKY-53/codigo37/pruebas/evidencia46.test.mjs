import test from 'node:test'
import assert from 'node:assert/strict'
import {evidencia46} from '../app/evidencia46.mjs'

function verificar(s,tipo,observacion='',hipotesis='',fuente=''){
 const r=evidencia46(s)
 assert(r?.motivo,s)
 const {motivo,...notas}=r
 assert.deepEqual(notas,{tipo,observacion,hipotesis,fuente},s)
}

test('Evidencia · separar acciones y propósitos en tres posiciones y con marcas de percepción',()=>{
 const actores=['El conductor','Rocío','Mi compañera','La maestra de Luis']
 const acciones=['subió el precio','cambió el horario','no respondió','cerró la puerta','eligió otra mesa','bajó la voz']
 const fines=['para incomodarme','para que no llegara','con la intención de protegerme','a fin de que yo saliera','por celos']
 let casos=0
 for(const sujeto of actores)for(const accion of acciones)for(const proposito of fines){
  const acto=sujeto+' '+accion
  verificar(acto+' '+proposito,'separada',acto,proposito)
  verificar(proposito+', '+acto,'separada',acto,proposito)
  verificar(sujeto+', '+proposito+', '+accion,'separada',acto,proposito)
  verificar('Observé que '+acto+' '+proposito,'separada',acto,proposito)
  casos+=4
 }
 assert.equal(casos,480)
})
test('Evidencia · opinión y negación mantienen su alcance',()=>{
 verificar('Vi que Nora no llamó porque no quería despertar al bebé.','separada','Nora no llamó','no quería despertar al bebé')
 verificar('El cajero se equivocó porque tenía miedo','incierta')
 verificar('Mi vecina tomó la llave a propósito','separada','Mi vecina tomó la llave','a propósito')
 verificar('Mi vecina deliberadamente no contestó','separada','Mi vecina no contestó','deliberadamente')
 verificar('El guardia llevó un sobre para Claudia','observacion','El guardia llevó un sobre para Claudia')
 verificar('La maestra cambió la cita para el martes','observacion','La maestra cambió la cita para el martes')
 verificar('Mi hermano cerró la puerta, pero creo que no quería hablar','separada','Mi hermano cerró la puerta','no quería hablar')
 verificar('Creo que Inés no llamó porque estaba cansada','hipotesis','','Inés no llamó porque estaba cansada')
 verificar('Mi tía bajó la voz no para ocultarlo','separada','Mi tía bajó la voz','no para ocultarlo')
})
test('Evidencia · una emoción atribuida o un propósito supuesto no se ven directamente',()=>{
 for(const frase of ['Eva buscaba humillarme','la niña estaba celosa de mis viajes','mi amiga no quiere ir','el director quiso evitarme','los editores intentaban excluirnos','los alumnos prefirieron esperar','mi socio se olvidó de mí a propósito','la autora esperaba ganar','Sara estaba muy nerviosa','la maestra pretendía asustar al grupo','Nora y Eva estaban celosas']){
  for(const pref of ['Vi que ','Observé que ','Siento que ','Noté que '])verificar(pref+frase,'hipotesis','',frase)
 }
 verificar('Ana buscaba una llave','observacion','Ana buscaba una llave')
 verificar('Los vecinos eligieron la hora para fastidiarme','separada','Los vecinos eligieron la hora','para fastidiarme')
 verificar('los vecinos cambiaron de mesa porque querían ayudarme','separada','los vecinos cambiaron de mesa','querían ayudarme')
 verificar('Vi que los vecinos se habían enojado','hipotesis','','los vecinos se habían enojado')
 verificar('La encargada subio el precio porque queria vender mas','separada','La encargada subio el precio','queria vender mas')
})
test('Evidencia · separar fuente del contenido y abstenerse sin fuente afirmativa',()=>{
 verificar('Según Ana, Clara no llegó.','fuente','','Clara no llegó','Ana')
 verificar('Mi prima me contó que el banco cerró temprano.','fuente','','el banco cerró temprano','Mi prima')
 verificar('De acuerdo con la directora, no hubo retraso','fuente','','no hubo retraso','la directora')
 verificar('Él escribió «quiero cambiar de trabajo»','fuente','','quiero cambiar de trabajo','Él')
 verificar('Ayer mi compañero dijo que no era por envidia','fuente','','no era por envidia','mi compañero')
 verificar('Los demás dijeron que no lo vieron','fuente','','no lo vieron','Los demás')
 for(const s of ['No me dijeron que volvió','La directora no dijo que hubiera retraso','Dicen que me odia','El foco cambió porque','El software falló porque me detesta'])verificar(s,'incierta')
})
test('Evidencia · fuera de alcance, privacidad y delegación de otros campos',()=>{
 const ignorar=['/loto','¿Quién llamó?','hola','hola, vi que cambió la hora','qué quiere Luis','¿Por qué no contestó?',
  'Quiero entender qué pasó','Siento miedo','Se me hizo un nudo en la garganta','Se me aceleró el pulso','Me da pena insistir','Estaba cansada',
  'Ayer no quería hablar','Yo bajé el volumen porque tenía sueño','Si pienso que me odia, no digo nada','Elena cambió de lugar y siento miedo',
  'No anotes esto, Luis quiso salirse','Solo escucha, Pedro quería hablar','No registres que mi tía me llamó',
  'function f(){return true}','x = 1','Ana sumó 4 + 2','La báscula indica 750 gramos','El cronómetro indica 41 segundos','El sensor muestra 10 °C',
  'Nora dijo que\fyo llamé','a'.repeat(1201),null,{},42]
 for(const s of ignorar)assert.equal(evidencia46(s),null,String(s))
})
