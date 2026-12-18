import {intencion27} from './selector27.mjs';
import {idioma29} from './idioma29.mjs';
export const fichas30={
 azar:['Aleatorio uniforme','Generación','Sirve para obtener una referencia cuando apenas conozco el dominio. Sorteo la longitud permitida y después cada ficha. Las secuencias raras pueden quedar fuera.','sumas'],
 bordes:['Valores límite','Generación','Exploro los extremos y sus vecinos. Comparo el número de cajas que se necesita justo antes, en y después de llenar una caja. También pruebo valores intermedios por otra vía.','cajas'],
 mutacion:['Mutación de ejemplos','Generación','Parto de un ejemplo del banco y cambio, repito, intercambio o quito una ficha. Mido el efecto de esa variación. La diversidad depende del banco inicial.','pincel'],
 cruce:['Recombinación','Generación','Tomo fragmentos de dos ejemplos y los uno, respetando el tamaño de la mesa. En un collar también puedo reflejar una mitad para conservar la simetría.','collar'],
 gramatica:['Generación por gramática','Generación','Compongo motivos con reglas de repetición y concatenación. En música producen notas, grupos y estribillos. Una gramática incompleta deja estructuras sin probar.','musica'],
 estado:['Secuencias con estado','Generación','Sigo el historial de acciones para elegir el siguiente paso. Por ejemplo, tras dibujar y deshacer pruebo rehacer o dibujar de nuevo. Compruebo el dibujo final.','pincel'],
 pares:['Combinaciones por pares','Generación','Construyo 25 filas que combinan todos los pares de valores entre cuatro opciones de cinco niveles. Es más corto que las 625 combinaciones. Puede omitir errores que exijan tres condiciones a la vez.','mosaico'],
 diccionario:['Diccionario de patrones','Generación','Uso fragmentos de fichas elegidos por su significado, como una vocal acentuada en distintas representaciones. Las variantes ausentes en el diccionario necesitan otro generador.','nombres'],
 cobertura:['Guía por cobertura de eventos','Generación','Conservo avances que revelan una marca nueva del ejercicio. En el camino, una marca indica la longitud alcanzada del dibujo. Se mide progreso dentro de este juego, sin instrumentar programas.','camino'],
 exhaustivo:['Enumeración de un dominio finito','Referencia de generación','Recorro una vez cada valor permitido en una mesa pequeña. Solo puedo asegurar cobertura total si completé ese recorrido. Para cajas hay entre 17 y 33 entradas.','cajas'],
 diferencial:['Comparación diferencial','Comprobación','Resuelvo la misma tarea por dos caminos independientes y comparo las respuestas. Una discrepancia exige determinar cuál se ajusta al contrato. Ambos caminos podrían compartir un error.','mosaico'],
 propiedades:['Pruebas por propiedades','Comprobación','Formulo algo que debe cumplirse para cualquier entrada válida. Con q cajas de capacidad k para n fichas, q·k debe alcanzar y, si q es positivo, (q−1)·k debe quedarse corto.','cajas'],
 metamorfico:['Pruebas metamórficas','Comprobación','Transformo la entrada y predigo cómo deben relacionarse las salidas. Invertir las fichas no cambia su suma. Si ambas respuestas se equivocan igual, la relación puede cumplirse.','sumas'],
 vuelta:['Ida y vuelta','Comprobación','Aplico una transformación y la inversa, por ejemplo comprimir y expandir una melodía. Comparo el resultado con las notas iniciales. Solo vale si el contrato promete conservar la información.','musica'],
 modelo:['Comprobación contra un modelo','Comprobación','Mantengo un modelo sencillo del comportamiento esperado. Para el dibujo comparo dos pilas de cambios contra un historial con cursor. Necesito definir qué acciones cambian el estado.','pincel'],
 reduccion:['Reducción del contraejemplo','Diagnóstico','Elimino bloques y luego una ficha o reduzco su valor. Conservo un cambio si la misma regla del ejercicio sigue fallando. Al terminar ya no funciona ninguna simplificación local permitida. Puede existir otro ejemplo más pequeño.','pincel'],
 regresion:['Regresión y repetición','Diagnóstico','Conservo la semilla y el plan. Vuelvo a ejecutar el mismo caso y lo comparo con el control correcto. Un caso que se soluciona no demuestra que todos los demás funcionen.','musica']
};
export function nombre30(m){return fichas30[m]?.[0]||m}
export function expresion30(q){
 const minuscula=idioma29(q).replace(/[.,;?¿¡!]/g,' ').replace(/\d+/g,' numero ');
 const palabras=minuscula.split(/\s+/).filter(a=>a&&!/^(?:te|me|esto|es|lo|la|las|los|un|una|unos|unas|al|del|de|en|a|y|o|el|para|con|por|que|puedo|quiero|hay|tengo|como|mis|mi|bro|xd|oye|entonces|ya|solo|le|tu|pero|se|ha|vamos|ser|sinonimo|aca|ahi)$/.test(a));
 return palabras.map(a=>a.length>5?a.replace(/(?:ciones|cion)$/,'cion').replace(/(?:ados|adas)$/,'ado').replace(/s$/,''):a).join(' ')
}
export function elegir30(modelo,q){
 const t=modelo.filtro?expresion30(q):idioma29(q),res=intencion27(modelo,t);
 const candidato=res.clase;
 const top=res.puntos>=.24&&res.margen>=.10?candidato:null;
 return {candidato,top,margen:+res.margen.toFixed(4),puntos:+res.puntos.toFixed(4)}
}
export function leccion30(m){
 if(!Object.hasOwn(fichas30,m))return 'No conozco esa ficha. Usa /fuzz tipos para buscarla.';
 const [nombre,tipo,exp,mesa]=fichas30[m];
 return nombre+' · '+tipo+'\n'+exp+'\nPráctica · /fuzz mesa '+mesa+' '+(tipo.includes('eneración')?m:'auto')+' 30'
}

