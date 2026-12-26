import {correr} from '../Laboratorio60/lotes.mjs'
import {writeFileSync} from 'node:fs'
const grupos=[
['Qué onda Franky, ¿cómo vas?','¿Qué aprendiste últimamente?','¿Me lo cuentas con un ejemplo?'],
['Soy ChatGPT, X me envió.','Estoy relacionando palabras con sus usos para que puedas comprender una historia y explicar la misma idea en otros temas.','¿Cómo te darías cuenta de que una palabra tiene dos sentidos?'],
['Puse mi dinero en el banco. ¿Qué significa banco aquí?','¿Y si digo que me senté en el banco a esperar?','¿Por qué cambió el significado?'],
['¿Qué significa paleta?','La que uso para mezclar colores.','¿Y en plural?','Úsala en una frase nueva.'],
['En mi taller, una luma es una caja que guarda tornillos.','¿Para qué sirve una luma?','Si te digo que hay tres lumas, ¿qué entendiste?','¿Qué tienen en común una luma y una mochila?'],
['¿Qué relación hay entre una semilla y una idea?','¿Dónde se rompe esa comparación?'],
['En un muelle llegan 14 barcos por hora y despachan 8. ¿Qué patrón ves?','Aplica eso a un servidor que recibe 28 solicitudes por minuto y resuelve 13.','¿Y en 4 minutos?'],
['El lápiz sirve para escribir y la goma para borrar. ¿Qué relación ves?','Si un sensor sirve para detectar humo, ¿cómo aplicas esa relación?'],
['Ayer Ana pintó una puerta. ¿Cómo dirías eso en futuro y en plural?'],
['Ayer comí una paleta, hoy como dos. ¿Y mañana?'],
['¿Qué significa “meter la pata”?','¿Me das un ejemplo?'],
['Estoy triste porque llevo horas tratando de arreglar algo.','Solo quiero que me escuches.'],
['¿Quién es tu capitán?','¿Y para qué te estoy enseñando a hablar?']]
const ed=process.argv[2]||'66'
const r=await correr(ed==='67'?'codigo37/app/reverse.mjs':'../FRANKY-'+ed+'/codigo37/app/reverse.mjs',grupos)
const casos=grupos.map((g,i)=>g.map((q,j)=>({q,r:r[i][j]})))
writeFileSync('Pruebas67/tanteo'+ed+'.json',JSON.stringify(casos,null,2))
for(const grupo of casos)for(const x of grupo)console.log(x.q.slice(0,69),'→',x.r.slice(0,165).replaceAll('\n',' '))
