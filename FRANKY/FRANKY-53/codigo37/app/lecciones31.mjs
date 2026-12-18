import {juegos31} from './juegos31.mjs';
import {elegir30,leccion30,fichas30} from './lecciones30.mjs';
export const fichas31={
 semantico:['Semántica','Respeto relaciones entre valores al generar repartos y pruebo también repartos sin esa garantía. Puede faltar un reparto inválido muy cercano al válido.',0],
 simbolico:['Restricciones simbólicas','Para cada tramo resuelvo roja + 2 × azul = T con cantidades enteras. Pruebo el borde y sus vecinos. Esta ecuación es fija.',1],
 concolico:['Ejecución concreta y simbólica','Observo las comparaciones de una escalera de puntos. Invierto una condición respetando el prefijo de la ruta y calculo otro par de fichas. Solo conozco esta escalera.',1],
 hibrido:['Estrategia híbrida','Combino la técnica de una mesa con los ejemplos que descubrieron nuevas marcas. En el jardín también combino aciertos de distintos individuos. Las marcas describen el juego.',10],
 temporal:['Tiempo','Varío pausas entre campanas, incluso justo en el límite de la racha. Los pulsos son virtuales.',2],
 concurrencia:['Concurrencia y sincronización','Intercalo dos voces, acumulo notas pendientes y compruebo cuántos acordes se completan. La simulación recorre órdenes de eventos en un solo hilo.',3],
 recursos:['Rendimiento y recursos','Comparo el trabajo contado en el collage con un presupuesto según su longitud y los cambios de color. No mide la CPU ni la RAM del teléfono.',4],
 distribuido:['Consistencia distribuida','Varío el reparto de estampas y las repeticiones. Al final ambos álbumes deben contener su unión. Son dos conjuntos locales.',5],
 interfaz:['Interacción con una interfaz','Simulo elegir, confirmar y cancelar un color. Compruebo el valor guardado y la vista previa en una maqueta de estados.',6],
 recuperacion:['Recuperación ante fallos','En un mural simulo ediciones, copias e interrupciones. Comparo el resultado de dos espacios de guardado con un historial de referencia.',7],
 ia:['Consistencia de un clasificador','Ajusto dos centroides en una cuadrícula simétrica. Intercambiar dos medidas equivalentes debe conservar la etiqueta. Una respuesta estable también puede ser errónea.',8],
 precision:['Precisión numérica','Pruebo redondeos de milésimas y comparo el cálculo decimal con enteros exactos. El convenio del ejercicio redondea los empates positivos hacia arriba.',9],
 genetico:['Evolución de una población','En el jardín mantengo hasta seis candidatos. Uso un torneo para elegir padres, cruzo colores, introduzco una mutación y retengo a los más aptos. Puedo perder diversidad.',10],
 refuerzo:['Selección por recompensa','Durante la práctica pruebo métodos poco usados y premio los que encuentran diferencias con menos intentos. Cada juego tiene su propia tabla. Es una decisión por ensayo, sin planificación a largo plazo.',-1]
};
export function explicar31(k){
 if(!Object.hasOwn(fichas31,k))return leccion30(k);
 const [nombre,texto,j]=fichas31[k];
 return nombre+'\n'+texto+'\nPráctica · '+(j===-1?'/defensa31 progreso':'/defensa ensayo '+juegos31[j].id+' '+k+' 31')
}
export function recomendar31(m,q){
 if(/\b(?:equipo|servidor|direcciones ip|aplicaciones reales|ejecutable|apk|windows|pagina web|red externa)\b/i.test(q))return 'Mis ejemplos se limitan a juegos locales. Describe la regla que debería cumplirse y buscaré un ejercicio equivalente.';
 if(!q||/^(?:no se|ayuda|que uso|hazlo|todo|algo|como empiezo)\b/i.test(q))return 'Me falta contexto. ¿Qué cambia en el ejemplo y qué debería permanecer igual?';
 const r=elegir30(m,q);
 if(!r.top)return 'Me falta contexto. ¿Qué cambia en el ejemplo y qué debería permanecer igual?';
 return 'Mi sugerencia según tu descripción es la siguiente.\n'+explicar31(r.top)
}
export function mapa31(){
 return ['31 fichas de estudio. Incluyen técnicas de generación, comprobación, diagnóstico y selección. No equivalen a 31 herramientas distintas.',
 'Ejercicios anteriores\n'+Object.keys(fichas30).map(k=>k+' · '+fichas30[k][0]).join('\n'),
 'Nuevas lecciones\n'+Object.keys(fichas31).map(k=>k+' · '+fichas31[k][0]).join('\n'),
 'Para ver una práctica usa /fuzz explica concolico o /defensa juegos. Todo se limita a los ejercicios internos.'].join('\n\n')
}
export const guia31=[
 'Curso clásico · usa /defensa31 para reproducir los ejercicios de la edición 31',
 'Puedo elegir, probar, reducir y repetir ejemplos. Mis resultados son de ejercicios incluidos. No vigilo ni controlo equipos.',
 '/defensa 31 · Ronda de once ejercicios. Tres son controles.',
 '/defensa caso rescate · Ver evidencia, cambio de una condición y prioridad.',
 '/defensa criterio · Por qué elegí la técnica.',
 '/defensa segunda · Segunda prueba en los casos sin señal, incluidos los controles.',
 '/defensa repite · Rehacer el último reto sin aprender.',
 '/defensa incidente copia · Ver cómo decido cuándo pedir revisión.',
 '/defensa anterior 1700073 · Comparar las ocho mesas previas con la edición 30.',
 '/defensa juegos · /defensa ensayo escalera concolico 31',
 '/defensa progreso · /defensa practica 16 · /defensa compara 31',
 '/fuzz tipos · /fuzz explica recuperacion · /fuzz elige Si reinicio se pierde el mural'
].join('\n');

