// Auditoría de pruebas educativas. El cálculo solo usa los datos enviados
// en el turno y nunca guarda una predicción como si fuera una observación.
const psu='https://online.stat.psu.edu/'
const regresion='https://openstax.org/books/introducci%C3%B3n-estad%C3%ADstica/pages/12-3-la-ecuacion-de-regresion'
const prediccion='https://web.stanford.edu/class/stats202/notes/Course-introduction/Supervised.html'
const prueba=psu+'stat200/Lesson12'
const mostrarFicha=(id,nombre,alias,explicacion,ejemplo,limite,conexiones,fuente)=>({
 id:'est-'+id,area:'ciencias',nombre,alias:alias.split('|'),explicacion,ejemplo,limite,
 conexiones:conexiones.split('|'),fuente
})
export const conceptosEstadistica59=[
 mostrarFicha('aciertos','tasa de aciertos','porcentaje de aciertos|proporción de éxitos|tasa de éxito|tasa global de aciertos',
 'Cuenta los aciertos y divídelos entre todas las pruebas evaluables. Antes de empezar, fija qué cuenta como acierto y cómo registrarás dudas, abstenciones y errores.',
 'Si Franky acierta 18 de 24 preguntas, la tasa es 18/24 = 75 %. Si dos respuestas fueron dudas y cuatro incorrectas, conserva también ese desglose.',
 'Si eliminas preguntas difíciles después de ver el resultado, cambias lo que mide la tasa. Anota también cuántos casos se excluyeron y por qué.',
 'puntos porcentuales|media ponderada|intervalo de Wilson|sesgo de selección',
 'https://openstax.org/books/introductory-statistics-2e/pages/10-3-comparing-two-independent-population-proportions'),
 mostrarFicha('puntos','puntos porcentuales','punto porcentual|diferencia de tasas|diferencia de proporciones|diferencia en puntos porcentuales',
 'Al restar dos tasas expresadas en porcentajes, la diferencia se mide en puntos porcentuales. Para obtener el cambio relativo, divide esa diferencia entre la tasa de partida.',
 'Pasar del 60 % al 75 % supone subir 15 puntos porcentuales. La mejora relativa es 15/60 = 25 %.',
 'Si el porcentaje inicial era cero, el cambio relativo no está definido. La diferencia en puntos sigue siendo interpretable.',
 'porcentaje|tasa de aciertos|comparación pareada',
 'https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Glossary%3APercentage_point'),
 mostrarFicha('ponderada','media ponderada','promedio ponderado|promedio con pesos|tasa ponderada|promedio ponderado de tasas',
 'Multiplica cada valor por su peso, suma los productos y divide por la suma de los pesos. Para la tasa conjunta de aciertos, usa como peso el número de preguntas de cada bloque.',
 'Un bloque obtuvo 9/10 y otro 1/2. Al dar igual peso a cada pregunta, salen 10/12 ≈ 83,33 %. Con igual peso para cada bloque, el promedio es (90 % + 50 %)/2 = 70 %.',
 'Ambas respuestas pueden servir. Define si buscas el desempeño por pregunta o el de un bloque típico. Evita contar una misma prueba dos veces.',
 'media aritmética|tasa de aciertos|paradoja de Simpson',
 'https://www.itl.nist.gov/div898/software/dataplot/refman2/ch2/weigmean.pdf#page=1'),
 mostrarFicha('simpson','paradoja de Simpson','efecto Simpson|inversión de Simpson|paradoja de la agregación',
 'Una comparación puede cambiar de sentido al juntar grupos. Cada tasa global combina tasas de grupos con pesos propios. Una mezcla distinta de preguntas fáciles y difíciles puede invertir el orden.',
 'En fáciles, A obtiene 9/10 y B 80/100. En difíciles, A obtiene 30/100 y B 2/10. A supera a B en ambos bloques, pero al juntar gana B con 82/110 frente a 39/110.',
 'Revisa el reparto de casos y qué pregunta quieres responder. La inversión por sí sola no identifica una causa ni decide si conviene ajustar por ese grupo.',
 'media ponderada|tabla de contingencia|factor de confusión',
 psu+'stat504/data_files/slavfienPistone2009.pdf#page=16'),
 mostrarFicha('pareada','comparación pareada','datos pareados|prueba pareada|pruebas emparejadas|resultados discordantes|pares discordantes|comparación emparejada',
 'Si dos versiones responden las mismas preguntas, empareja las respuestas por pregunta. Cuenta los casos que pasan de fallo a acierto, los que retroceden y los que no cambian.',
 'En 30 preguntas compartidas, la versión nueva recupera 6 y pierde 3. El cambio neto es (6 − 3)/30 = 10 puntos porcentuales. Revisa las tres regresiones aunque el saldo sea positivo.',
 'Los totales aislados ocultan qué preguntas cambiaron de estado. Dos grupos de igual tamaño pueden contener preguntas diferentes y no formar pares.',
 'tabla de contingencia|puntos porcentuales|conjunto de prueba',psu+'stat504/Lesson11'),
 mostrarFicha('wilson','intervalo de Wilson','intervalo de puntuación de Wilson|intervalo de confianza de Wilson|intervalo para una proporción',
 'Resume la incertidumbre de una proporción binomial. El método usa aciertos y número de intentos y mantiene los extremos entre 0 y 1. Al repetir el muestreo, la cobertura buscada se aproxima al nivel elegido.',
 'Con 9 aciertos en 10 intentos, el intervalo de Wilson al 95 % va aproximadamente de 59,6 % a 98,2 %. Un 90 % observado en tan pocos intentos admite bastante incertidumbre.',
 'Supone ensayos independientes con la misma probabilidad de acierto. Repetir una plantilla parecida puede inflar la evidencia. El intervalo no corrige sesgos de selección.',
 'tasa de aciertos|parámetro y estadístico|independencia estadística',
 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm'),
 mostrarFicha('tabla','tabla de contingencia','tabla de doble entrada|tabla cruzada|tabla de frecuencias conjuntas',
 'Cruza dos categorías y cuenta cuántos casos pertenecen a cada combinación. Para calcular una proporción dentro de un grupo, divide por el total de su fila o columna.',
 'En pasado hubo 12 aciertos y 3 fallos. En futuro, 8 aciertos y 2 fallos. Ambas tasas son 80 %, aunque el primer bloque tuvo más aciertos en total.',
 'Una tabla de conteos necesita categorías claras y totales consistentes. Las diferencias observadas pueden cambiar al separar los casos por dificultad.',
 'probabilidad condicional|paradoja de Simpson|comparación pareada',psu+'stat200/Lesson11'),
 mostrarFicha('regresion','regresión lineal simple','regresión lineal|recta de regresión|recta de ajuste|predicción lineal|ajuste lineal',
 'Ajusta una recta ŷ = a + bx a pares de observaciones. La pendiente b describe cuánto cambia la respuesta ajustada por cada unidad adicional de x. La intersección a estima la respuesta en x = 0.',
 'Con (1, 3), (2, 5) y (3, 7), la recta ŷ = 1 + 2x pasa por los tres puntos. En x = 2,5 predice 6.',
 'Una predicción es una estimación. Revisa errores, observaciones extremas y el intervalo de x medido. La pendiente observada no establece una causa.',
 'mínimos cuadrados|pendiente|coeficiente de determinación|extrapolación',prueba),
 mostrarFicha('minimos','mínimos cuadrados','método de mínimos cuadrados|mínimos cuadrados ordinarios|recta de mínimos cuadrados|pendiente por mínimos cuadrados',
 'Elige la recta que minimiza la suma de las diferencias verticales al cuadrado entre cada observación y su predicción. Con intercepto, la recta pasa por el punto de las dos medias.',
 'Para (1, 2), (2, 4) y (3, 5), la recta es ŷ = 2/3 + 1,5x. Los residuos son −1/6, 1/3 y −1/6. Sus cuadrados suman 1/6.',
 'Un error grande pesa mucho al elevarlo al cuadrado. Si todos los valores de x coinciden, no se identifica una pendiente única.',
 'regresión lineal simple|residuo de regresión|covarianza',regresion),
 mostrarFicha('residuo','residuo de regresión','residuo estadístico|residuos de regresión|error residual|análisis de residuos',
 'Resta el valor predicho al observado. Un residuo positivo indica que el ajuste quedó por debajo del dato. Un gráfico de residuos puede mostrar estructura que la recta dejó sin explicar.',
 'Si el modelo predice 7 aciertos y se observan 9, el residuo es 9 − 7 = 2. Si en el siguiente bloque predice 7 y se observan 5, el residuo es −2.',
 'Sumar residuos con signo permite que unos cancelen a otros. Revisa también su magnitud y si se concentran en un tipo de ejercicio.',
 'mínimos cuadrados|error cuadrático medio|regresión lineal simple',regresion),
 mostrarFicha('r2','coeficiente de determinación','r cuadrado|r al cuadrado|r² en estadística|variación explicada',
 'En una regresión lineal simple con intercepto, R² es la fracción de variación observada en y que explica el ajuste respecto a predecir siempre su media. Equivale al cuadrado de la correlación de Pearson.',
 'Si r = −0,8, entonces R² = 0,64. La recta recoge un 64 % de la variación de y en esos datos y su pendiente es negativa.',
 'Con y constante falta variación para definir esa fracción. Un R² alto en los casos usados para ajustar no garantiza aciertos en casos nuevos.',
 'correlación lineal|regresión lineal simple|sobreajuste',prueba),
 mostrarFicha('covarianza','covarianza','covarianza muestral|covarianza poblacional|variación conjunta',
 'Multiplica en cada par los desvíos de x e y respecto de sus medias. Una covarianza positiva indica que tienden a desviarse en el mismo sentido. Para la población finita se promedian esos productos.',
 'Con x = 1, 2, 3 e y = 3, 5, 7, los productos son 2, 0 y 2. La covarianza poblacional es 4/3. Como estimación muestral se obtiene 4/2 = 2.',
 'Su magnitud depende de las unidades. Para comparar asociaciones lineales en distintas escalas sirve estandarizar, siempre que ambas variables tengan variación.',
 'correlación lineal|corrección de Bessel|mínimos cuadrados',psu+'stat505/Lesson01'),
 mostrarFicha('bessel','corrección de Bessel','divisor n menos uno|corrección muestral|por qué dividir entre n menos uno',
 'Al estimar la media con los mismos datos, las desviaciones suman cero y queda una restricción. Con observaciones independientes de una misma distribución, dividir la suma de cuadrados entre n − 1 da una estimación insesgada de la varianza.',
 'Los valores 1, 3 y 5 tienen media 3 y suma de cuadrados 8. Si son toda la población, su varianza es 8/3. Si estiman una varianza poblacional desde una muestra, el estimador habitual da 8/2 = 4.',
 'La versión muestral requiere al menos dos datos. Tomar la raíz cuadrada no conserva en general la propiedad de insesgamiento.',
 'varianza|desviación estándar|parámetro y estadístico',psu+'stat200/Lesson02'),
 mostrarFicha('parametro','parámetro y estadístico','parámetro poblacional|estadístico muestral|estadístico y parámetro|parámetro estadístico',
 'Un parámetro describe la población de interés. Un estadístico se calcula con la muestra y puede utilizarse para estimar el parámetro. Define primero sobre qué conjunto quieres concluir.',
 'Una colección tiene 300 historias. Pruebas 30 y resuelves 24. El 80 % describe las 30 observadas. La proporción entre las 300 se desconoce.',
 'Un censo de un banco de preguntas describe ese banco. Generalizar a historias futuras exige justificar por qué se parecen y cómo se seleccionaron los casos.',
 'población estadística|muestra estadística|corrección de Bessel',psu+'statprogram/reviews/statistical-concepts/terminology'),
 mostrarFicha('reserva','conjunto de prueba','casos reservados|pruebas reservadas|conjunto de evaluación|evaluación fuera de muestra|datos de prueba',
 'Reserva ejemplos que no guíen los cambios de la regla. Úsalos al final para medir el desempeño en casos nuevos. Guarda por separado la respuesta esperada y compárala con la predicción registrada antes de verla.',
 'Con 60 historias distintas puedes usar 40 para construir reglas, 10 para elegir entre versiones y las últimas 10 para una evaluación final.',
 'Si corriges el método mirando los fallos de las últimas 10 historias, pasan a orientar el desarrollo. Para una nueva comprobación independiente reserva otras historias.',
 'sobreajuste|validación cruzada|tasa de aciertos',prediccion),
 mostrarFicha('sobreajuste','sobreajuste','sobreajustar|overfitting|ajuste excesivo',
 'Un modelo puede captar detalles accidentales de los ejemplos vistos. Una pista es que mejora en esos ejemplos mientras empeora en evaluaciones independientes y comparables.',
 'Antes del cambio, Franky acierta 16/20 casos conocidos y 14/20 nuevos. Después acierta 20/20 conocidos y 10/20 nuevos. Revisa qué cambió en los fallos y en la dificultad.',
 'Una brecha también puede aparecer porque las pruebas nuevas son distintas o por variación aleatoria. Repite con casos comparables y conserva los resultados desfavorables.',
 'conjunto de prueba|validación cruzada|coeficiente de determinación',prediccion),
 mostrarFicha('validacion','validación cruzada','validación cruzada por bloques|validación en k pliegues|cross validation',
 'Divide los ejemplos en grupos. Ajusta desde cero usando todos menos uno y evalúa en el grupo excluido. Repite hasta que cada grupo haya servido una vez como evaluación.',
 'Con cinco grupos de diez historias, cada ronda usa cuarenta para el ajuste y diez para la prueba. Al final tienes cincuenta predicciones hechas fuera de su propio ajuste.',
 'Mantén juntas las variantes de una misma historia para evitar pistas compartidas. Si eliges el método comparando esos resultados, conserva una evaluación final independiente.',
 'conjunto de prueba|sobreajuste|media ponderada',
 'https://web.stanford.edu/class/msande226/2025/lectures/lecture4_prediction.pdf#page=6'),
 mostrarFicha('ecm','error cuadrático medio','ecm de predicciones|mse|raíz del error cuadrático medio|rmse|error cuadrático de predicción',
 'Resta cada predicción del dato real, eleva las diferencias al cuadrado y calcula su media. Su raíz cuadrada devuelve el error a la escala original de los datos.',
 'Para valores reales 3, 4 y 7 frente a predicciones 2, 6 y 7, los cuadrados son 1, 4 y 0. El error cuadrático medio es 5/3 y su raíz es aproximadamente 1,291.',
 'Penaliza especialmente los errores grandes. Indica siempre si las predicciones se evaluaron con ejemplos usados para ajustar o con ejemplos reservados.',
 'residuo de regresión|conjunto de prueba|media aritmética',prediccion)
]


const porId=new Map(conceptosEstadistica59.map(f=>[f.id.slice(4),f]))
function salida(id,metodo,datos,respuesta,valor,unidad){
 const {nombre:tema,fuente}=porId.get(id)
 const r={tema,metodo,datos:datos.map(String),respuesta,fuente}
 if(Number.isFinite(valor)&&Math.abs(valor)<=Number.MAX_SAFE_INTEGER)r.valor=valor
 if(unidad)r.unidad=unidad
 return r
}
class FaltanDatos extends Error{}
function pedir(pregunta){throw new FaltanDatos(pregunta)}
const numero=n=>String(Number(n.toPrecision(10))).replace('.',',')
const tasa=p=>numero(p*100)+' %'
const signo=n=>(n>0?'+':'')+numero(n)
const puntos=x=>signo(x*100)+' puntos porcentuales'
const suma=xs=>xs.reduce((a,b)=>a+b,0n)
const cociente=(a,b)=>Number(a)/Number(b)
const maxCasos=64
const unidad=1000000n
const patNumero='[+-]?(?:\\d{1,9}(?:[.,]\\d{1,6})?|[.,]\\d{1,6})'
const decimal=new RegExp('^'+patNumero+'$')
// Escala entera para no perder pequeños cambios al restar cifras cercanas.
// Solo convertimos a coma flotante para cocientes y funciones trascendentes.
function leer(raw){
 const s=raw.trim()
 if(!decimal.test(s))pedir('¿Puedes usar números de hasta nueve cifras enteras y seis decimales? Para listas con coma decimal, separa los datos con punto y coma.')
 const [a,b='']=s.replace(/^[+-]/,'').split(/[.,]/)
 return BigInt((a||'0')+b.padEnd(6,'0'))*(s.startsWith('-')?-1n:1n)
}
function texto(n){
 const m=n<0n?-n:n
 const decimales=(m%unidad).toString().padStart(6,'0').replace(/0+$/,'')
 return (n<0n?'-':'')+(m/unidad).toString()+(decimales?','+decimales:'')
}
function lista(s){
 let raw=s.trim()
 if((raw[0]==='['&&raw.endsWith(']'))||(raw[0]==='('&&raw.endsWith(')')))raw=raw.slice(1,-1).trim()
 if(!raw)pedir('¿Qué datos tiene cada lista? Incluye un valor en cada posición.')
 const sep=raw.includes(';')?';':raw.includes(',')?',':/\s+/
 const xs=raw.split(sep)
 if(xs.length>maxCasos)pedir('Puedo calcular hasta '+maxCasos+' datos por lista. ¿Qué bloque quieres analizar?')
 return xs.map(leer)
}
function emparejar(xs,ys){
 if(xs.length!==ys.length)pedir('Hay '+xs.length+' valores en la primera lista y '+ys.length+' en la segunda. ¿Qué dato falta para completar cada par?')
 if(!xs.length)pedir('¿Cuáles son los pares observados?')
 if(xs.length>maxCasos)pedir('¿Puedes usar hasta '+maxCasos+' pares por análisis?')
 return xs.map((x,i)=>[x,ys[i]])
}
const comunes=new Set('a ahora al ambos analiza analizar ante antes aqui audita aumento ayer baja cada calcula calculame calcular cambio como compara comparame comparar comprueba con contra cual cuales cuando cuanta cuantas cuanto cuantos da dame dato datos de del desde despues determina diferencia diferencias dime donde dos e el en encuentra entre es esa ese esta estan estas este estima estimar esto estos frente fue fueron gana gano ha halla hay hoy la las lista listas lo los mas mayor mayores me mejor mejora mejoro menor menos mi mis misma mismas mismo mismos muestra muy o observadas observados obten obtiene obtuvo otra otras otro otros para peor por primer primera que quien quiero respecto resultado resultados revisa revisame saber se segun segunda segundo si sobre son su sube sus tanto tiene tienen total totales un una unas unos usa usando vale valor valores verifica versus vs y ya yo'.split(' '))
const vocabulario=s=>new Set(s.split(' '))
function permitido(s,vocab){
 return (s.match(/[a-zñ]+/g)??[]).every(p=>comunes.has(p)||vocab.has(p))
}
const limpiar=s=>s.normalize('NFC').toLowerCase()
 .replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0]).replace(/[–−]/g,'-')
 .replace(/[¿?¡!]/g,' ').replace(/\s+/g,' ').trim().replace(/[., ]+$/,'')
 .replace(/^(?:(?:hola|oye|franky|puedes|podrias|me puedes|a ver|por favor|porfa)[ ,]+)+/,'')
 .replace(/[, ]+(?:por favor|porfa|paso a paso)$/,'')
const consulta=/\b(?:hay|afirmar|atribuye|demuestra|concluir|es significativo|calcula(?:me|r)?|compara(?:me|r)?|analiza(?:r)?|halla|encuentra|dame|dime|obten|determina|estima(?:r)?|revisa(?:me)?|verifica|comprueba|audita|cuant[ao]s?|cual(?:es)?|quien|que|mejoro|gano|cambio|mejora|diferencia|mayor|mejor|peor|vs|versus|frente a)\b/

// Un par por punto o dos columnas completas. Los números sueltos ajenos
// a los pares no se descartan para hacer que el análisis encaje.
const marcada='(?:\\[[\\d+.,; -]*\\]|\\([\\d+.,; -]*\\))'
const columna='(?:'+marcada+'|[+\\d.-][\\d .,;+-]*)'
const separador='[ ,;:.|]*(?:(?:y|e|con|contra|vs|frente a) +)?'
function columnas(s,nombreX,nombreY){
 const ms=s.match(new RegExp('\\b(?:'+nombreX+')\\b *(?:[:=] *)?('+columna+')'+separador+'(?:'+nombreY+')\\b *(?:[:=] *)?('+columna+')'))
 if(!ms)return null
 const limpiarLista=z=>z.trim().replace(/[;,]$/,'').trim()
 const resto=s.replace(ms[0],' ')
 if(/\d|[()[\]=]/.test(resto))return null
 return emparejar(lista(limpiarLista(ms[1])),lista(limpiarLista(ms[2])))
}
function pares(s){
 const xy=columnas(s,'x','y')
 if(xy)return xy
 const p=[]
 const resto=s.replace(/\(([\d.,; +\-]+)\)/g,(_,grupo)=>{
  const items=grupo.split(grupo.includes(';')?';':',')
  if(items.length!==2)pedir('¿Puedes dar cada punto como (x, y)? Usa punto decimal o separa las coordenadas con punto y coma.')
  p.push(items.map(leer))
  return ' '
 })
 if(p.length&&!/[\d()[\]=]/.test(resto))return p
 if(!p.length){
  const m=s.match(new RegExp('('+marcada+')'+separador+'('+marcada+')'))
  if(m&&!/\d|[()[\]=]/.test(s.replace(m[0],' ')))return emparejar(lista(m[1]),lista(m[2]))
 }
 return null
}
function momentos(pares){
 const n=BigInt(pares.length),xs=pares.map(p=>p[0]),ys=pares.map(p=>p[1])
 const x=suma(xs),y=suma(ys)
 const xx=n*suma(xs.map(v=>v*v))-x*x
 const yy=n*suma(ys.map(v=>v*v))-y*y
 const xy=n*suma(pares.map(([a,b])=>a*b))-x*y
 return {x,y,xx,yy,xy,n}
}
const describirPares=ps=>ps.map(([x,y])=>'('+texto(x)+'; '+texto(y)+')')
const paresVocab=vocabulario('ajusta ajustada ajustado ajustame ajustar ajuste asociacion calcular causa causal causalidad causan causaria coeficiente concluir confiabilidad confiable confianza confiar conjunta coordenadas correlacion correspondientes covarianza cuadrado cuadrados cuadratico dado dados demuestra determinacion ecm ecuacion emparejadas emparejados entre error esperada esperados espero estadistica estadistico estimacion estimaciones estimada estimado evalua evaluada existe explica extrapolacion fiabilidad fiable funcion identifica implica implicaria intercepto interpreta interpretar interseccion limitacion limitaciones limites linea lineal linealmente medio metodo minimos modelo mse muestral observaciones ordenada origen pares partir patron pearson pendiente poblacion poblacional podemos predecir prediccion predicciones predice predicha predichas predicho predichos pronostica pronosticos prueba puede puntos que r raiz reales recta regresion relacion resultado riesgo rmse segura seguro sera seria significa siguiente siguientes tabla tamano tambien tendencia tiene valdra valdria variable variables x y')
const calcularX=new RegExp('\\b(?:para|en|cuando|si|dado|con) +x *(?:=|vale |es |de )? *('+patNumero+')(?!\\d|[.,] *\\d)')

function lineal(s){
 const corr=/\b(?:correlacion|pearson)\b/.test(s)
 const r2=/\bcoeficiente de determinacion\b|\br(?:²| al cuadrado|\^2|2)/.test(s)
 const cov=/\bcovarianza\b/.test(s)
 const reg=/\b(?:regresion|ajuste lineal|minimos cuadrados|recta de ajuste|prediccion lineal|ajusta (?:una |la )?recta)\b/.test(s)
 const error=/\b(?:ecm|mse|rmse|error cuadratico medio)\b/.test(s)
 const estimar=/\b(?:predice|predecir|prediccion|pronostica|estima y|cuanto (?:vale|valdra|seria) y)\b/.test(s)
 if(!corr&&!reg&&!cov&&!r2&&!error&&!estimar)return null
 // Un seguimiento de una regla aprendida pertenece al módulo de inducción.
 if(!corr&&!reg&&!cov&&!r2&&!error&&(!estimar||!/\bx\b/.test(s)||!/[([]/.test(s)))return null
 if(!permitido(s,paresVocab)||/[/%]/.test(s))return null
 s=s.replace(/\br(?:²| al cuadrado|\^2|2)/g,'r')
 if(!/\d/.test(s))return null
 const objetivo=estimar||reg?s.match(calcularX):null
 if(objetivo)s=s.replace(objetivo[0],' ')
 const p=error?columnas(s,'reales|observados|esperados|observaciones','predichos|predichas|predicciones|estimaciones|pronosticos'):pares(s)
 if(!p){
  if(error)return {duda:'¿Cuáles eran los valores reales y las predicciones en el mismo orden? Escribe reales [3,4] y predicciones [2,6].'}
  return {duda:'¿Cuáles son los pares de datos completos? Puedes escribir (1, 3), (2, 5), (3, 6) o x=[1,2,3] e y=[3,5,6].'}
 }
 if(p.length>maxCasos)pedir('¿Puedes usar hasta '+maxCasos+' pares por análisis?')
 const datos=describirPares(p)
 if(error){
  const raiz=/\b(?:raiz|rmse)\b/.test(s)
  const cuadrados=suma(p.map(([x,y])=>(x-y)**2n))
  const total=cociente(cuadrados,unidad**2n),ecm=total/p.length
  return salida('ecm','Promediar los errores al cuadrado',datos,
   'El error cuadrático medio es '+numero(total)+' / '+p.length+' ≈ '+numero(ecm)+'. La raíz del error cuadrático medio es ≈ '+numero(Math.sqrt(ecm))+'. Evalúa con ejemplos reservados y conserva el orden de los pares.',
   raiz?Math.sqrt(ecm):ecm)
 }
 if(p.length<2)return {duda:'¿Qué otro par observaste? Se necesitan al menos dos puntos.'}
 const {x,y,xx,yy,xy,n}=momentos(p)
 const muestra='Con '+n+' pares'
 const nCorto=n===2n?' Con dos puntos distintos en x, una recta siempre encaja. Necesito más pares para evaluar el patrón.':''
 const advertir=' Una asociación lineal no demuestra causalidad.'+nCorto
 if(cov){
  const pop=/\b(?:poblacional|poblacion)\b/.test(s)
  const m=/\bmuestr(?:al|a)\b/.test(s)
  if(!pop&&!m)return {duda:'¿Quieres la covarianza de toda la población o la estimación muestral?'}
  const sumaProductos=cociente(xy,n*unidad**2n)
  const pob=cociente(xy,n*n*unidad**2n),mu=cociente(xy,n*(n-1n)*unidad**2n)
  return salida('covarianza','Promediar productos de desviaciones',datos,
   muestra+', la suma de productos centrados es ≈ '+numero(sumaProductos)+'.'+(pop?' Covarianza poblacional ≈ '+numero(pob)+' al dividir por '+n+'.':'')+(m?' Covarianza muestral ≈ '+numero(mu)+' al dividir por '+(n-1n)+'.':'')+' La escala depende de las unidades.',
   pop&&m?undefined:pop?pob:mu)
 }
 const calcularRecta=reg||estimar||!!objetivo
 if(!xx)return salida('minimos','Comprobar la variación en x',datos,
  'Todos los valores de x coinciden. La pendiente no es identificable y la correlación de Pearson no está definida. Necesito distintos valores de x.')
 if(!yy&&!calcularRecta)return salida('r2','Comprobar la variación en y',datos,
  'Todos los valores de y coinciden. La correlación de Pearson y R² no están definidos porque y carece de variación.')
 const r=yy?Number(xy)/Math.sqrt(Number(xx*yy)):null
 const R2=yy?cociente(xy*xy,xx*yy):null
 const asociacion=yy?'r de Pearson ≈ '+numero(r)+' y R² ≈ '+numero(R2)+'.':'Como y es constante, r y R² no están definidos.'
 if(!calcularRecta){
  const sentido=!xy?'No hay asociación lineal. Podría existir una relación no lineal.':'La asociación lineal observada es '+(xy>0n?'positiva':'negativa')+'.'
  return salida('r2','Pearson con variables centradas y R² de la recta con intercepto',datos,
   muestra+', '+asociacion+' '+sentido+advertir,r2?R2:r)
 }
 if(estimar&&!objetivo)return {duda:'¿Para qué valor de x quieres la predicción? Indica, por ejemplo, «para x = 4».'}
 const b=cociente(xy,xx)
 const numeradorA=y*xx-x*xy,den=n*xx*unidad
 const a=cociente(numeradorA,den)
 const formula='ŷ ≈ '+numero(a)+(b<0?' − ':' + ')+numero(Math.abs(b))+'x'
 const recta='Por mínimos cuadrados obtengo '+formula+'. La pendiente es ≈ '+numero(b)+'. '+asociacion
 let valor=/\b(?:intercepto|ordenada|interseccion)\b/.test(s)&&!s.includes('pendiente')?a:r2?R2:corr&&!s.includes('pendiente')?r:b,prevision=''
 if(objetivo){
  const x0=leer(objetivo[1])
  const fuera=p.every(([x])=>x<x0)||p.every(([x])=>x>x0)
  valor=cociente(numeradorA+n*x0*xy,den)
  datos.push('x a estimar = '+texto(x0))
  prevision='Para x = '+texto(x0)+', predigo ŷ ≈ '+numero(valor)+'. '+(fuera?'Es una extrapolación fuera del rango observado. Compruébala con datos nuevos. ':'Es una estimación dentro del rango observado. ')
 }
 return salida('regresion','Ajuste lineal con intercepto y verificación de rango',datos,prevision+recta+advertir,valor)
}


// Tasas por grupo. Se conservan numeradores y denominadores para comprobar
// empates e inversiones con multiplicación cruzada, sin redondear porcentajes.
const conteoVocab=vocabulario('acertaba acertabamos acertada acertadas acertados acertamos acertando acertaron acerte acerto acierta acierto aciertos afirmar agregada agregadas agregado agregar al ambos anterior antes antigua aparece aprobadas asegura atribuir atribuirlo aumento avance azar b bajaron bajo basado base beta bien bloque bloques c calidad cambiaron cambio casos causa causalidad causaron causo cierta cierto combinada combinado combinar combinarse comparacion comparadas comparar completadas completas completos comprobacion concluir concluyente concluyo confiable confianza conjugaciones conjunta conjunto conocidas conocidos control controlados controles correctas correctos corregidas corregidos corrigio cuantos cuenta datos deberian deberse decir demuestra demuestran despues diferencia diferencias dificil dificiles dirias disminucion disminuyo efectividad efectivo efecto eficacia ejemplos ejercicios emparejadas en entrenada entrenado entrenados entrenamiento entrenar errores eso estadisticamente estrato estratos evaluacion evidencia exactitud existe exito exitos experimental experimento facil faciles fallo fallos fiable final finales fracaso fracasos franky fue funciona funciono futuro gana ganadas ganados ganaron gane gano garantia garantiza general generales global globales grupo grupos ha hace hay hicieron historias hizo hubo igual incidencia independientes inicial intentos intervalo inversion invierte items juntar juntos locales logrado logre logro logros matematicas media medias medios mejora mejorada mejoraron mejoria metodo metodos misma mismas modelo modificada motivo neta neto nivel nueva nuevas nuevo nuevos observada observado obtuvieron obtuvo original palabras paradoja pareada pareadas pares pasa pasado pasamos pasaron pase paso perdi perdidas perdido perdidos perdio permitido peso plural ponderada ponderadas ponderado ponderados ponderar por porcentaje porcentajes porcentual porcentuales posicion preguntas presenta presente previas previos promedio promedios proporcion proporciones prueba pruebas puede puedo puntaje puntos puntuacion real realmente recuperadas recuperados recupere recupero redujo relacionados relativa relativo rendimiento representativo reserva reservadas resolvio respecto respondidas respondio respuestas resueltas retrocedio retrocesos se separado significativa significativo siguen simple simples simpson singular sirvio sistema solo subio suficiente supera supero tan tareas tasa tasas tengo tenia tiempos tiene tienen total tuve tuvo valen validacion ventaja verbos verdaderamente version versiones vieja wilson')
const cuentaRE=/(\d+) *(?:(?:aciertos?|exitos?|correct[oa]s?|respuestas correctas|preguntas acertadas|casos correctos) +)?(?:\/|de un total de |de |sobre |entre |en |del total de ) *(\d+)/g
function fraccion(aciertos,total){
 if(!Number.isSafeInteger(total)||!Number.isSafeInteger(aciertos)||total>999999999||aciertos<0||total<=0||aciertos>total)pedir('¿Cuántos aciertos y cuántos intentos hubo en cada grupo? El total debe ser positivo y cubrir los aciertos.')
 return {a:aciertos,n:total,p:aciertos/total}
}
const literal=c=>c.a+'/'+c.n
const resumen=c=>literal(c)+' = '+tasa(c.p)
const comp=(a,b)=>Number(BigInt(a.a)*BigInt(b.n)-BigInt(b.a)*BigInt(a.n))
const juntar=cs=>fraccion(cs.reduce((a,c)=>a+c.a,0),cs.reduce((a,c)=>a+c.n,0))
const signos=valores=>valores.every(x=>x>0)?1:valores.every(x=>x<0)?-1:0
function etiqueta(pre){
 const m=pre.match(/\b(?:grupo |version |metodo )?(control|controles|prueba|experimental|antes|ahora|despues|nueva|anterior|base|entrenamiento|validacion|reserva|a|b|c)\b/g)
 if(!m)return ''
 const n=m.at(-1).split(' ').at(-1)
 return n==='despues'?'después':n==='validacion'?'validación':n.length===1?n.toUpperCase():n
}
function simpson(cs){
 if(cs.length<4||cs.length%2!==0)return {duda:'¿Cuántos aciertos e intentos tuvo cada versión dentro de cada bloque? Por ejemplo, fáciles A 8/10 B 7/10 y difíciles A 4/10 B 2/10.'}
 const estratos=[]
 for(let i=0;i<cs.length;i+=2){
  const par=cs.slice(i,i+2)
  const a=par.find(x=>x.nombre==='A'),b=par.find(x=>x.nombre==='B')
  if(!a||!b)return {duda:'¿Puedes marcar A y B dentro de cada bloque? Necesito comparar las mismas versiones en cada estrato.'}
  estratos.push({a,b})
 }
 const a=juntar(estratos.map(e=>e.a)),b=juntar(estratos.map(e=>e.b))
 const dentro=signos(estratos.map(e=>comp(e.a,e.b))),global=Math.sign(comp(a,b))
 const inversion=dentro*global===-1
 const detalle=estratos.map(({a,b},i)=>'Bloque '+(i+1)+' · A '+tasa(a.p)+' y B '+tasa(b.p)+'.').join(' ')
 const conjunto=' Al reunirlos, A obtiene '+resumen(a)+' y B '+resumen(b)+'.'
 const explicacion=inversion?
  'Sí, hay una inversión de Simpson. '+(dentro>0?'A':'B')+' supera a '+(dentro>0?'B':'A')+' en cada bloque y pierde al agrupar.':
  'No hay una inversión estricta de Simpson. El orden global no contradice un mismo ganador en todos los bloques.'
 return salida('simpson','Contrastar comparaciones por bloque y conjuntas',
  estratos.map(({a,b})=>'A '+literal(a)+' y B '+literal(b)),explicacion+' '+detalle+conjunto+
  ' Cada tasa global pondera por el número de intentos. Revisa la mezcla de dificultades antes de atribuir el cambio a una causa.')
}
function wilson(c){
 const z=1.959963984540054,k=z*z
 const centro=(c.a+k/2)/(c.n+k)
 const radio=z*Math.sqrt(c.n*c.p*(1-c.p)+k/4)/(c.n+k)
 const inferior=c.a?Math.max(0,centro-radio):0
 const superior=c.a===c.n?1:Math.min(1,centro+radio)
 return salida('wilson','Intervalo binomial de Wilson al 95 %',[literal(c),'z ≈ 1,96'],
  'Para '+resumen(c)+', el intervalo de Wilson al 95 % va aproximadamente de '+tasa(inferior)+' a '+tasa(superior)+'. Supongo intentos independientes con la misma probabilidad de acierto. Repetir una plantilla o seleccionar solo éxitos distorsiona la evidencia.')
}
function pareada(s){
 const total=s.match(/\b(?:en|de|sobre|con|total) (?:las mismas |los mismos )?(\d+) (?:casos|preguntas|pruebas|historias|ejercicios|pares)\b/)
 const gana=s.match(/\b(?:recupero|recupere|gano|gane|corrigio) (\d+)\b/)
 const pierde=s.match(/\b(?:perdio|perdi|retrocedio) (\d+)\b/)
 if(!gana&&!pierde)return null
 if(!total||!gana||!pierde||s.match(/\d+/g).length!==3||/[-+%/]|\d[.,]\d/.test(s))return {duda:'¿Cuántas preguntas compartieron las versiones, cuántas pasaron de fallo a acierto y cuántas de acierto a fallo?'}
 const n=+total[1],g=+gana[1],p=+pierde[1]
 fraccion(g+p,n)
 const delta=(g-p)/n
 return salida('pareada','Contar cambios por pregunta',[n+' pares',g+' recuperaciones',p+' retrocesos'],
  'El cambio neto es ('+g+' − '+p+') / '+n+' = '+puntos(delta)+'. Cambiaron '+(g+p)+' respuestas y '+(n-g-p)+' conservaron su estado. Revisa los '+p+' retrocesos aunque el saldo sea positivo. El cambio observado no demuestra una causa.',
  delta*100,'puntos porcentuales')
}
function tasas(s){
 const sim=/\bsimpson\b/.test(s),ic=/\b(?:wilson|intervalo de confianza)\b/.test(s)
 const tasaExp=/\b(?:tasas?|porcentajes?|proporcion|promedios?|ponderad[oa]|media|puntos porcentuales|cambio relativo)\b/.test(s)
 const etiquetas=/\ba *[=:]? *\d+ *\/\d+/.test(s)&&/\bb *[=:]? *\d+ *\/\d+/.test(s)
 const aciertos=etiquetas||/\b(?:aciert[oa]s?|acert\w*|pruebas?|controles?|control|intentos?|correct[oa]s?|respuestas|exitos?|franky|grupo[s]?|version(?:es)?|antes|despues|entrenamiento|validacion|recupero|recupere|gan[eoa]|perdio|perdi|pareada)\b/.test(s)
 if(!ic&&!sim&&!aciertos&&(!tasaExp||!/\b(?:tasas?|ponderad[ao]s?|puntos porcentuales)\b/.test(s)))return null
 if(!ic&&!sim&&!consulta.test(s)&&!tasaExp)return null
 if(!permitido(s,conteoVocab))return null
 if(ic){
  if(/\b(?:\d+ *%)/.test(s)&&!/\b95 *%/.test(s))return {duda:'Puedo calcular el intervalo de Wilson al 95 %. ¿Te sirve ese nivel?'}
  s=s.replace(/\b95 *%/,'')
 }
 if(s.includes('%'))return null
 if(aciertos&&/\b(?:recupero|recupere|perdio|perdi|retrocedio|corrigio)\b/.test(s)){
  const par=pareada(s)
  if(par)return par
 }
 const cs=[]
 let inicio=0
 const resto=s.replace(cuentaRE,(trozo,a,n,i)=>{
  const pre=s.slice(inicio,i)
  inicio=i+trozo.length
  cs.push({...fraccion(+a,+n),nombre:etiqueta(pre)})
  return ' '
 })
 if(!cs.length){
  if(ic||sim||aciertos&&/\b(?:compara|tasas?|aciertos|franky)\b/.test(s)&&/\d/.test(s))return {duda:'¿Cuántos aciertos hubo sobre cuántas preguntas en cada grupo? Escribe, por ejemplo, control 12/20 y prueba 17/20.'}
  return null
 }
 if(cs.length>12)return {duda:'¿Puedes enviar hasta doce conteos por comparación?'}
 if(/[\d/+\-=()[\]]/.test(resto.replace(/(?:grupo |version )?[abc] *=/g,'')))return {duda:'¿Puedes dar solo un conteo de aciertos/total por grupo, sin cifras sueltas ni signos?'}
 if(sim)return simpson(cs)
 if(ic){
  if(cs.length!==1)return {duda:'¿Para cuál de los grupos quieres estimar el intervalo de una proporción?'}
  return wilson(cs[0])
 }
 if(cs.length===1){
  if(/\b(?:compara|comparar|grupos|mayor|mejor|antes|despues|diferencia|cambio|frente a|vs|ponderada|ponderado)\b/.test(s))return {duda:'¿Qué tasa quieres comparar con '+literal(cs[0])+'? Necesito los aciertos y el total del otro bloque.'}
  if(!aciertos&&!/\btasa\b/.test(s))return null
  const c=cs[0]
  return salida('aciertos','Dividir aciertos entre intentos',[literal(c)],
   'La tasa de aciertos es '+resumen(c)+'. Casos sin acierto · '+(c.n-c.a)+'. Esta cifra describe ese conjunto de pruebas. Para comprobar si generaliza, reserva preguntas nuevas.',100*c.p,'%')
 }
 const datos=cs.map(c=>literal(c))
 if(/\b(?:ponderad[oa]s?|global(?:es)?|combinad[ao]|conjunt[ao]|promedios?|media|juntar|agregada)\b/.test(s)){
  const total=juntar(cs),simple=cs.reduce((a,c)=>a+c.p,0)/cs.length
  const soloSimple=(!/ponderad|global|combinad|conjunt|juntar/.test(s)&&/\bsimple\b/.test(s))
  return salida('ponderada','Distinguir peso por pregunta y peso por bloque',datos,
   'Por pregunta, la tasa ponderada es '+resumen(total)+'. Sumo los aciertos y divido por todos los intentos. Por bloque, el promedio simple es '+tasa(simple)+' al promediar '+cs.map(c=>tasa(c.p)).join(', ')+'. Elige según qué unidad quieras comparar y evita duplicados.',
   100*(soloSimple?simple:total.p),'%')
 }
 if(!aciertos&&!tasaExp)return null
 if(cs.length!==2)return {duda:'¿Qué dos grupos quieres comparar? Si te interesa el conjunto, pide la tasa global.'}
 const [a,b]=cs
 let [A,B]=cs.map(c=>c.nombre)
 if(!A||!B||A===B){A='Grupo 1';B='Grupo 2'}
 const par=/\b(?:mismas|mismos|pareadas?|emparejadas?)\b/.test(s)
 if(par&&a.n!==b.n)return {duda:'Si son las mismas preguntas, ¿por qué difieren los totales? Indica qué casos tienen respuesta de ambas versiones.'}
 const delta=cociente(BigInt(b.a)*BigInt(a.n)-BigInt(a.a)*BigInt(b.n),BigInt(a.n)*BigInt(b.n))
 const rotulo=t=>t[0].toUpperCase()+t.slice(1)
 const detalle=rotulo(A)+' · '+resumen(a)+'. '+rotulo(B)+' · '+resumen(b)+'.'
 const cambio=' La diferencia ('+B+' − '+A+') es '+puntos(delta)+'.'
 const ganador=delta?' La tasa observada más alta corresponde a '+(delta>0?B:A)+'.':' Las tasas empatan.'
 const relativo=/\b(?:relativ[ao]|porcentual)\b/.test(s)
 const extra=relativo?(a.a?' El cambio relativo es '+signo(delta/a.p*100)+' %.':' Con una tasa inicial de cero, el cambio relativo no está definido.'):''
 const aviso=par?' Al ser las mismas preguntas, cuenta las recuperaciones y los retrocesos por separado.':
  ' Revisa si la dificultad es comparable. Si fueron las mismas preguntas, empareja los resultados.'
 return salida(par?'pareada':'puntos','Comparar proporciones y revisar el diseño',datos,
  detalle+cambio+ganador+extra+' Estas tasas por sí solas no demuestran causalidad ni significación estadística.'+aviso,
  relativo?(a.a?delta/a.p*100:undefined):delta*100,relativo?'%':'puntos porcentuales')
}


function ponderar(s){
 if(!/\b(?:media|promedio) ponderad[oa]\b/.test(s)||!/\bpesos?\b/.test(s))return null
 if(/\bpeso\b/.test(s)){
  const vs=[],ws=[]
  const resto=s.replace(/([+-]?[\d.,]+) con peso (?:de )?([+-]?[\d.,]+)/g,(_,a,b)=>{
   vs.push(a);ws.push(b.replace(/,$/,''))
   return ' '
  })
  if(!vs.length||!permitido(resto,vocabulario('media promedio ponderado ponderada'))||/[\d%=/*+-]/.test(resto))return null
  s='media ponderada de valores ['+vs.join(';')+'] con pesos ['+ws.join(';')+']'
 }
 s=s.replace(/\b(ponderad[oa]) (?:de |para )?(?:los )?(?:valores |datos |notas )?/,'$1 ').replace(/\bpesos de /,'pesos ')
  .replace(/(\d) y (?=[+-]?\d)/g,'$1,')
 if(!permitido(s,vocabulario('media promedio ponderado ponderada pesos notas calificaciones correspondientes respectivos frecuencias'))||s.includes('%'))return null
 const p=columnas(s,'valores|calificaciones|notas|ponderado|ponderada','pesos')
 if(!p)return {duda:'¿Qué peso corresponde a cada dato? Escribe valores [8,6] con pesos [3,1].'}
 const total=suma(p.map(([,w])=>w))
 if(!total||p.some(([,w])=>w<0n))return {duda:'¿Qué pesos no negativos quieres usar? Al menos uno debe ser positivo.'}
 const productos=suma(p.map(([x,w])=>x*w))
 const media=cociente(productos,total*unidad),simple=cociente(suma(p.map(([x])=>x)),BigInt(p.length)*unidad)
 return salida('ponderada','Multiplicar cada valor por su peso y normalizar',describirPares(p),
  'La media ponderada es ≈ '+numero(media)+'. Divido la suma de productos, '+numero(cociente(productos,unidad**2n))+', por la suma de pesos, '+texto(total)+'. La media simple sería ≈ '+numero(simple)+'.',media)
}
function poblacion(s){
 const pop=/\bpoblacion(?:al)?\b/.test(s)
 const mues=/\bmuestr(?:a|al)\b/.test(s)
 if(!pop&&!mues)return null
 const ambos=pop&&mues
 if(ambos&&/\b(?:varianzas?|desviacion(?:es)? (?:tipica|estandar))\b/.test(s)){
  if(!permitido(s,vocabulario('poblacion poblacional muestral varianza varianzas desviacion desviaciones tipica estandar tipicas estandar para toda ambas diferencia estadistica dispersión n'))||/[/%]/.test(s))return null
  const raw=s.match(/[\d+-][\d.+,; -]*/g)
  if(!raw||raw.length!==1)return {duda:'¿Qué lista de valores quieres usar para comparar las dos fórmulas?'}
  const xs=lista(raw[0].trim().replace(/[.,;]$/,''))
  if(xs.length<2)return {duda:'¿Qué otro dato hay? Para la varianza muestral se necesitan al menos dos.'}
  const n=BigInt(xs.length)
  const cuadrados=n*suma(xs.map(x=>x*x))-suma(xs)**2n
  const z=cociente(cuadrados,n*unidad**2n)
  const desv=/\bdesviacion/.test(s)
  const extra=desv?' Las desviaciones estándar son las raíces, ≈ '+numero(Math.sqrt(z/xs.length))+' y ≈ '+numero(Math.sqrt(z/(xs.length-1)))+', respectivamente.':''
  return salida('bessel','Distinguir la población completa de la estimación con una muestra',xs.map(texto),
   'La suma de las desviaciones al cuadrado es ≈ '+numero(z)+'. Varianza poblacional ≈ '+numero(z/xs.length)+' al dividir entre '+n+'. Varianza muestral ≈ '+numero(z/(xs.length-1))+' al dividir entre '+(n-1n)+'.'+extra+' La primera describe el conjunto completo. La segunda estima la varianza de una población desde una muestra independiente.')
 }
 if(!/\b(?:poblacion|muestra)\b/.test(s)||!/\b(?:es|son|tengo|cual|cuantos|cuantas|distingue|identifica|compara|comparar)\b/.test(s))return null
 if(!permitido(s,vocabulario('poblacion muestra historias preguntas casos pruebas ejercicios banco coleccion elegi elegimos probe pruebo examine evalúo evaluo evalue evaluamos examinamos probamos selecciono seleccione evaluadas evaluados probadas probados resueltas revise tome todas todos tamano representa forman censo identifica distingue franky al azar aleatoria conjunto mis completas completos interes seleccionadas seleccionados'))||/[+%/=-]|\d[.,]\d/.test(s))return null
 const m=s.match(/\b(\d+) (?:historias |preguntas |pruebas |casos |ejercicios )?(?:de|entre) (?:las |los |mis |un total de )?(\d+)\b/)
 const cifras=s.match(/\d+/g)
 if(!m||cifras.length!==2)return null
 const n=+m[1],N=+m[2]
 if(!n||!N||n>N||N>999999999)return {duda:'¿Cuántos casos distintos tiene el conjunto de interés y cuántos seleccionaste de él?'}
 const detalle=n===N?'Si cada caso aparece una sola vez, cubriste la población completa. Es un censo de ese conjunto.':
  'Si el conjunto de interés son los '+N+' casos, esa es la población. Los '+n+' seleccionados son la muestra y cubren '+tasa(n/N)+' del conjunto.'
 return salida('parametro','Delimitar la población de interés',[n+' casos examinados',N+' en total'],detalle+' La cobertura por sí sola no garantiza representatividad para preguntas futuras.')
}
export function resolverEstadistica59(entrada){
 if(typeof entrada!=='string'||entrada.length>860||!/\d/.test(entrada)||/[\r\n]/.test(entrada)||entrada.trimStart().startsWith('/'))return null
 const s=limpiar(entrada)
 if(/[^a-zñ0-9²°^.,:; \[\]()|+/%=\-]/.test(s)||/\b(?:no|nunca|excepto|ignora|excluye|elimina|borra|guarda|aprende|recuerda|olvida|define|explica|significa|cuenta una|escribe|imagina|inventa|traduce|conjuga|repite|sin|que es la|que es el)\b/.test(s))return null
 try{
  return lineal(s)??ponderar(s)??poblacion(s)??tasas(s)
 }catch(error){
  if(error instanceof FaltanDatos)return {duda:error.message}
  throw error
 }
}

