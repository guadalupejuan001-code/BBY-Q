import {correr} from '../Laboratorio60/lotes.mjs'
import fs from 'node:fs'
const casos=[]
function grupo(nombre,pares,pregunta,patrones){
 for(let i=0;i<3;i++)casos.push({nombre,dialogo:[...pares[i],pregunta],criterio:patrones[i]})
}
const falta='falta|no (?:tengo|lo sé|sé|se puede)|necesito'
grupo('observador',[['Noé vio que pasé la moneda de la bolsa a la caja.'],['Noé no vio que pasé la moneda de la bolsa a la caja.'],['Otra persona trasladó la moneda.']], '¿Dónde piensa Noé que está la moneda?', ['caja','bolsa',falta])
grupo('cambio doble',[['Zoe dejó el disco en la mesa.','Mientras ella no miraba lo pasé al cajón.','Mientras ella estaba fuera lo trasladé al ropero.'],['Zoe dejó el disco en la mesa.','Zoe vio que moví el disco de la mesa al ropero.'],['El disco ahora está en el ropero.']], '¿Dónde cree Zoe que está el disco?', ['mesa','ropero',falta])
grupo('excepción',[['Abren los domingos salvo festivos.','Hoy es domingo laborable.'],['Abren los domingos salvo festivos.','Hoy es domingo festivo.'],['Abren los domingos salvo festivos.']], '¿Abren hoy?', ['^sí','^no[.]',falta])
grupo('intención',[['Planeaba pedir un té pero al final pedí un café.'],['Planeaba pedir un café pero al final pedí un té.'],['Quise tomar algo caliente.']], '¿Qué pedí realmente?', ['cafe|café','\\bt[eé]\\b',falta])
grupo('cambio de escena',[['Quien da es meko.','Paz dio una pera a Sol.','Al día siguiente Luz entregó una flor a Leo.'],['Quien recibe es meko.','Paz dio una pera a Sol.','Al día siguiente Luz entregó una flor a Leo.'],['Quien da es meko.','Paz dio una pera a Sol.','Después nadie dio nada.']], '¿Quién fue meko en este caso?', ['Luz','Leo',falta])
grupo('lenguaje indirecto',[['La última vez que Uri miró, la pelota seguía bajo la cama. Ahora está en el patio y él ni se enteró.'],['Uri me ayudó a sacar la pelota de debajo de la cama para dejarla en el patio.'],['No tengo noticias de Uri.']], '¿Dónde buscará Uri primero la pelota?', ['cama','patio',falta])
grupo('plazo',[['El tren parte a las diez. Son las nueve y diez. El bus tarda 42 minutos.'],['El tren parte a las diez. Son las nueve y media. El bus tarda 42 minutos.'],['No sé qué hora es.']], 'Si el bus sale ya, ¿alcanzo el tren?', ['^sí','^no[,. ]+.*(?:tarde|minutos)',falta])
grupo('causalidad',[['Hay dos interruptores en serie. El primero está abierto y el otro cerrado.'],['Hay dos interruptores en paralelo. El primero está abierto y el otro cerrado.'],['Hay dos interruptores y no veo sus posiciones.']], '¿Hay un camino cerrado para la corriente?', ['^no[,. ]+.*(?:serie|abierto)','^sí',falta])
grupo('reasignación',[['Yo era titular del boleto, pero ahora está a nombre de Gael.'],['Gael era titular del boleto y lo pusimos a nombre de Ruth.'],['En el boleto no aparece ningún nombre.']], '¿A nombre de quién quedó el boleto?', ['Gael','Ruth',falta])
grupo('condición necesaria',[['Para entrar se exige una pulsera. Lía no tiene ninguna.'],['Para entrar basta una pulsera. Lía tiene dos.'],['El acceso está regulado.']], '¿Puede entrar Lía?', ['^no[,. ]+.*pulsera','^sí',falta])
const resultados=await correr(process.argv[2],casos.map(x=>x.dialogo),{lote:50})
casos.forEach((x,i)=>{x.respuestas=resultados[i];x.ok=new RegExp(x.criterio,'iu').test(resultados[i].at(-1))})
fs.writeFileSync(process.argv[3],JSON.stringify(casos,null,2))
