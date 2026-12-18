// Los conceptos describen operaciones. Cada contexto aporta magnitudes y restricciones.
const fichas=[
 [/abstracci|abstraer|abstraigo|abstraig/,'abstracción','Abstraer es elegir lo que cambia la respuesta a una pregunta y dejar los demás detalles para después.'],
 [/retroaliment|realiment|feedback/,'retroalimentación','Hay retroalimentación cuando el resultado de una acción influye en el siguiente ajuste.'],
 [/cuello de botella|factor limitante/,'cuello de botella','El cuello de botella es el paso que limita el ritmo del conjunto.'],
 [/paralelismo|paralelizar/,'paralelismo','Trabajar en paralelo es repartir partes independientes de una tarea para que avancen al mismo tiempo.'],
 [/\blatencia\b/,'latencia','La latencia es el tiempo que transcurre entre una entrada y la respuesta que decidimos observar.'],
 [/invariante/,'invariante','Un invariante es una propiedad que debe seguir siendo cierta aunque cambie el estado del sistema.'],
 [/optimiza/,'optimización','Optimizar exige una medida que mejorar y una condición que se debe proteger.'],
 [/\bmodel(?:o|ar|ado)\b/,'modelo','Un modelo representa relaciones que permiten anticipar lo que ocurriría al cambiar una condición.'],
 [/equilibrio/,'equilibrio','Hay equilibrio dinámico cuando efectos opuestos se compensan y la magnitud observada se mantiene estable.'],
 [/algoritmo/,'algoritmo','Un algoritmo convierte entradas en un resultado mediante pasos precisos y una condición de fin.'],
 [/analogi/,'analogía','Una analogía traslada una relación de un caso conocido a otro. Hay que comprobar dónde deja de servir.'],
 [/hipotesis/,'hipótesis','Una hipótesis propone una explicación y anticipa una observación que podría contradecirla.']
];
const tabla=[
 [/\b(bicicletas?|bici|ciclismo|pedalear)\b/,'la bicicleta','prever cuánto tardas en llegar','la distancia y la velocidad media','el color del cuadro','cambiar la marcha','el tiempo del recorrido','la misma ruta','una cuesta cambia la velocidad','la fuerza que puedes sostener','dos ciclistas pueden revisar tramos distintos','una sola persona tiene que recorrer la ruta completa','el empuje y la resistencia al avance'],
 [/\b(codigo|programacion|programar|software|programa|funcion|informatica|computacion|computadora)\b/,'la programación','acelerar una función','el tamaño de la entrada y el trabajo por elemento','el nombre de las variables','cambiar el tamaño de los lotes','el tiempo de ejecución','la salida para cada entrada','los datos pueden dejar de caber en caché','la lectura del disco','dos núcleos pueden procesar lotes separados','un lote puede depender del anterior','las tareas que llegan y las que terminan'],
 [/\b(fisica|movimiento|mecanica|coche|carro|tren|auto)\b/,'el movimiento de un vehículo','predecir la posición','la velocidad y el tiempo transcurrido','el color de la carrocería','variar el empuje','la distancia recorrida','la posición inicial','el vehículo puede acelerar','la adherencia de las ruedas','dos sensores pueden medir las ruedas a la vez','una posición depende del movimiento anterior','la tracción y el rozamiento'],
 [/\b(geometria|rectangulo|figura|plano|poligono|mosaico)\b/,'la geometría de un mosaico','calcular cuántas piezas hacen falta','el área útil y la superficie de cada pieza','el dibujo del centro','variar el tamaño de las piezas','la superficie sin cubrir','el contorno de la figura','los cortes de los bordes producen desperdicio','el corte de las esquinas','dos equipos pueden cubrir regiones separadas','las uniones necesitan una medida común','la superficie que se cubre y la que se destapa'],
 [/\b(huerto|plantas?|jardin|riego|agricultura|biologia)\b/,'el riego de un huerto','evitar que se seque la tierra','la humedad y el caudal','el color de la manguera','ajustar el riego','la humedad del suelo','el área de cultivo','la evaporación cambia con el calor','el caudal de la tubería principal','varias líneas pueden regar bancales distintos','todas comparten el caudal disponible','el agua que entra y la que se pierde'],
 [/\b(musica|banda|orquesta|cancion|ritmo|piano)\b/,'la música','coordinar varias voces','el tempo y el pulso de entrada','la marca del instrumento','ajustar el tempo','el desfase entre voces','el orden de las notas','el tempo puede cambiar en mitad de la pieza','la parte más difícil de sincronizar','cada voz puede ensayar su parte','al tocar juntas necesitan un pulso común','las pulsaciones que se adelantan y las que se retrasan'],
 [/\b(cola|filas?|supermercado|tienda|cajas|trafico|logistica|almacen|pedidos)\b/,'una cola de pedidos','reducir la espera','las llegadas y las entregas por minuto','el color del embalaje','abrir otro puesto','la longitud de la fila','el número total de pedidos recibidos','pueden llegar varios pedidos de golpe','el único punto de despacho','varios puestos pueden preparar pedidos distintos','todos pueden depender de un único reparto','las llegadas y las salidas'],
 [/\b(cocina|comida|receta|panaderia|restaurante)\b/,'una cocina','servir a tiempo','los minutos de preparación y de cocción','el color del delantal','repartir la preparación','el tiempo hasta servir','la cantidad de raciones','el horno puede estar ocupado','el único horno','una persona puede cortar y otra mezclar','la masa debe estar lista antes de hornear','los pedidos recibidos y los platos servidos'],
 [/\b(dron|drones|robot|robotica)\b/,'un dron','mantener una altura','la altura actual y la deseada','el color de la carcasa','ajustar el empuje','el error de altura','la altura objetivo','una ráfaga puede alterar el vuelo','la demora del sensor','distintos sensores pueden tomar lecturas a la vez','las mediciones deben referirse al mismo instante','el peso y el empuje vertical'],
 [/\b(reverse windows|maquina virtual|vm|laplace|windows)\b/,'REVERSE Windows','comparar dos arranques','el tiempo hasta el mismo hito y el estado del huésped','el nombre del archivo de la APK','variar una sola opción de la VM','el tiempo hasta el instalador','la ISO y el estado inicial del disco','la temperatura del teléfono puede alterar el resultado','la espera de entrada y salida','varios trabajadores pueden preparar bloques distintos','el huésped debe observar las escrituras en orden','las operaciones de E/S solicitadas y las completadas'],
 [/\b(fabrica|taller|impresora|produccion)\b/,'un taller','predecir la hora de entrega','el tamaño del lote y la producción por hora','el color de las máquinas','redistribuir las tareas','el tiempo de entrega','la cantidad y calidad del pedido','una máquina puede detenerse','el puesto más lento','dos máquinas pueden fabricar piezas distintas','el montaje requiere todas las piezas','la entrada de pedidos y la producción'],
 [/\b(energia|calor|termodinamica|temperatura|termometro)\b/,'un sistema térmico','mantener la temperatura','el calor que entra y el que se pierde','la etiqueta del equipo','ajustar la potencia','la temperatura','la temperatura objetivo','el aislamiento puede variar','la rapidez de disipación','dos sensores pueden medir zonas distintas','el calor se propaga de una zona a otra','el aporte y la pérdida de calor']
];
const roles=([patron,nombre,meta,datos,ignorar,accion,medida,fijo,riesgo,cuello,partes,limite,balance])=>({patron,nombre,meta,datos,ignorar,accion,medida,fijo,riesgo,cuello,partes,limite,balance});
const contextos=tabla.map(roles);
export function concepto27(q){return fichas.find(a=>a[0].test(q))}
export function dominios27(q,extras=[]){
 return [...extras,...contextos].map(d=>[q.search(d.patron),d]).filter(([i])=>i>=0).sort(([i],[j])=>i-j).map(([,d])=>d)
}
export function contexto27(s){
 const t=s.split('|').map(x=>x.trim());const patron=t[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(t.length!==8||t.some(v=>!v||v.length>90||/[\x00-\x1f]/.test(v))||!/^[a-z0-9 ]{2,32}$/.test(patron))return null;
 return roles([new RegExp('\\b'+patron+'\\b'),...t])
}
function aplicar(c,d,corto){
 const {nombre:n,meta:g,datos:v,ignorar:i,accion:a,medida:m,fijo:f,riesgo:r,cuello:b,partes:u,limite:l,balance:e}=d;
 const inicio='En '+n+', ';
 let base;
 switch(c[1]){
  case 'abstracción':base='para '+g+' importa tener en cuenta '+v+'. Puedes dejar fuera '+i+'.';break;
  case 'retroalimentación':base='observa '+m+', decide si conviene '+a+' y vuelve a medir. La segunda lectura guía la siguiente decisión.';break;
  case 'cuello de botella':base=b?'investigaría primero '+b+'. Mide la espera ahí y comprueba si al reducirla mejora '+m+'.':'necesito saber qué pasos consumen más tiempo para localizar el límite.';break;
  case 'paralelismo':base=u?u+'. El límite es que '+l+'.':'¿Qué dos partes de esa tarea pueden avanzar sin esperar una a la otra?';break;
  case 'latencia':base='para '+g+', marca el instante en que decides '+a+' y el primer cambio observable en '+m+'. La diferencia es una latencia medible.';break;
  case 'invariante':base='al '+a+', exige que se conserve '+f+'. Compruébalo antes y después de cada cambio.';break;
  case 'optimización':base='para '+g+', prueba a '+a+'. Compara '+m+' antes y después manteniendo constante '+f+'.';break;
  case 'equilibrio':base=e?'compara '+e+'. Si se compensan durante el mismo intervalo, busca qué magnitud se mantiene estable.':'¿Qué dos efectos opuestos cambian '+m+'?';break;
  case 'modelo':base='para '+g+', parte de '+v+'. Predice '+m+' antes de medir y calcula la diferencia.';break;
  case 'algoritmo':base='toma como entrada '+v+'. Mide '+m+', prueba a '+a+' y compara. Detente al cumplir el objetivo o tras tres intentos y devuelve la mejor medida válida.';break;
  case 'hipótesis':base='plantea que '+a+' ayuda a '+g+'. Mide '+m+' con y sin el cambio. Si el resultado empeora de forma repetida, revisa la hipótesis.';break;
  default:base='para '+g+', puedes representar '+v+' mediante un esquema y observar cómo cambia '+m+'.'
 }
 return inicio+base+(corto||base.endsWith('?')?'':' Ten en cuenta que '+r+'.')
}
export function explicar27(c,ds,modo='normal'){
 if(!ds.length)return c[2]+(modo==='breve'?'':' ¿Quieres verlo en un caso concreto?');
 const d=ds.at(-1);
 if(modo==='limite')return 'Hay un supuesto que conviene comprobar en '+d.nombre+'. Al intentar '+d.meta+', '+d.riesgo+'. Repite la prueba manteniendo constante '+d.fijo+' y registra '+d.medida+'.';
 const parte=aplicar(c,d,modo==='breve');
 if(ds.length<2||ds.at(-2)===d||modo==='breve')return parte;
 const o=ds.at(-2);
 if(c[1]==='abstracción')return aplicar(c,o,true)+'\n\n'+parte+'\n\nEn ambos casos eliges los datos a partir de la pregunta. Si cambia el objetivo, vuelve a decidir qué puedes omitir.';
 return aplicar(c,o,true)+'\n\n'+parte+'\n\nLa relación común es la '+(c[1]==='algoritmo'?'secuencia de pasos':c[1]==='modelo'?'predicción que puedes comprobar':c[1]==='invariante'?'condición que debe mantenerse':c[1]==='paralelismo'?'división del trabajo':c[1]==='cuello de botella'?'etapa que limita el ritmo':c[1])+'. Cambia lo que mides, de '+o.medida+' a '+d.medida+'.'
}
