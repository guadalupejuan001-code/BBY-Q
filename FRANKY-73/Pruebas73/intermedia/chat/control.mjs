import {casos} from './reserva.mjs'
import {evaluar} from './evaluar.mjs'
import assert from 'node:assert/strict'
const claves=[
 'en el bolsillo de tu abrigo','en el cajón de los cubiertos','Ciro','Belén','ocho euros','doce euros',
 'una luna','un pez','a las 10:20','a las 10:40','Hugo','Rita','el diccionario','el atlas',
 'nueve galletas','siete galletas','en tu despacho','en la farmacia','Lucho','Güicho',
 'en el cuarto piso','en el sexto piso','de mango','de coco','azul','roja','viernes','sábado',
 'los Pinos','los Olmos','arroz','lentejas','su abuela','su madre','la panadería','el banco',
 'brote','nube','al norte','al sur','seis soles','diez soles','rosa','verde','Daro','Vesi',
 'de blanco','de negro','una gaviota','una tortuga','en Jena','en Silo','la del este','la del oeste',
 'Zem','Nil','en cristal','en arena','Runa','Keli','tres huevos','cinco huevos','fuego','agua',
 'en el molino','en el faro','bailan','duermen','nueve rayos','siete rayos','lo trasladan al túnel','se suspende'
]
assert.equal(claves.length,casos.length)
for(const [k,c] of casos.entries()){
 const m=claves[k]
 assert.equal(evaluar(c,m+'.'),'acierto',c.id)
 for(const mala of [claves[k^1],'No es '+m,'¿'+m+'?','Has mencionado '+m,m+' o '+claves[k^1]]) assert.notEqual(evaluar(c,mala),'acierto',c.id+' '+mala)
}
