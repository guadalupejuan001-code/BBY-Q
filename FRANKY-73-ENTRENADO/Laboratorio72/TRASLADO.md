# Transferir una regla entre dos sistemas de coordenadas

El origen y el destino pueden medir la misma relación con ejes invertidos, escalas y ceros distintos. La API de [inducción](INDUCCION.md) conserva el recorrido de [calibración de salidas](TRANSFERENCIAS.md). Ahora también busca una entrada de origen de la forma `u = (k·x + h)/q` y una salida afín de `f(u)`. Los pares son la única información disponible sobre las unidades.

## Un ejemplo

Desde la raíz de FRANKY-72, con Node 24, se puede comprobar el caso siguiente.

```sh
node --input-type=module <<'JS'
import {inducir72,transferir72,predecir72,actualizar72} from './codigo37/app/induccion72.mjs'
const medir = (xs,f) => xs.map(x => [x,f(x)])
const f = x => 2*x**3 + 5*x + 7*(x - 6*Math.floor(x/6))
const g = x => 12 - 5*f(-x-21)
const xs = [-73,-68,-55,-40,-38,-19,-11,-5,-1,1,4,7,9,12,13,25,29,34,58,69,78,94]
const origen = inducir72(medir(xs,f))
const datos = medir([-27,-9,-6,4,18],g)
const m = transferir72(origen,datos)
console.log(predecir72(inducir72(datos),12).valor)
console.log(m.controles,m.reglas[0].formula,predecir72(m,12))
const [x,y] = m.controles[0]
console.log(actualizar72(m,x,y+1,{corregir:true}).transferencia)
JS
```

La tabla de destino sola se abstiene. Con la regla de origen, la entrada 12 corresponde a −33. El resultado es 360102. Los controles son las entradas −27 y 18. Sustituir la salida del primero por su sucesor refuta el traslado. El modelo anterior permanece disponible.

## Evidencia y límites

* Si las familias anteriores dejan la lista vacía, con diez observaciones o más se pueden explorar [curvas de operaciones anidadas](../codigo37/app/curvas72.mjs). La regla debe superar controles propios en origen. Se limita su confianza a 0,45, también al reutilizarla.
* Para cambiar la entrada se pide un origen sin anomalías y al menos dos observaciones adicionales a los parámetros de cada regla elegida. Se necesitan cinco entradas distintas en destino para desplazar o invertir. Con seis o más también se prueban fracciones reducidas con numerador absoluto y denominador de 1 a 4. Tienen prioridad las escalas de magnitud uno.
* Se dejan fuera los extremos del destino. Dos filas interiores con distintas salidas fijan la recta de calibración de cada propuesta. Las otras filas interiores deben coincidir por aritmética exacta. Se exigen dos aciertos en los extremos, registrados en `controles`. Son controles internos de cada transformación. La búsqueda puede probar varias y otras familias ya han visto la tabla completa.
* Los desplazamientos enteros se buscan entre −64 y 64 y en una ventana de radio 16 alrededor de la diferencia entre los centros de los intervalos transformados. Si la entrada se divide por un denominador, se añade la fracción que hace enteras las coordenadas. En las reglas con período conocido de hasta 128 y deriva constante basta con ensayar un representante por fase. Una fase sin observar puede ocultar otro desplazamiento aun cuando la calibración directa encaje.
* Si varias transformaciones de igual coste discrepan en una consulta, la respuesta queda en `ambiguo`. Si aparecen más de 32 cambios de entrada compatibles, se vuelve al análisis local. La elección de un nuevo dato favorece coordenadas evaluables que separen las alternativas. Con seis entradas, una combinación de una sola columna todavía provisional también puede orientar la pregunta, sin autorizar pronósticos.
* El cambio de entrada tiene un tope de confianza de 0,35. La distancia a los intervalos de ambas tablas puede reducirla. Estos índices son heurísticos. Una coordenada fraccionaria o de magnitud superior a un millón no se entrega al origen. La búsqueda acotada puede omitir escalas, desplazamientos, operaciones y alternativas genuinas.

## Comprobación de desarrollo

```sh
node --test Laboratorio72/{induccion,transferencias,estructuras,integracion,traslado}.test.mjs
```

En el [tercer corte retirado](../Pruebas72/corte3/transferencia/README.md) faltaba una regla de origen para las seis familias inventadas. En dos familias ordinarias había cambios de fase compatibles con todas las anclas que daban continuaciones distintas. El nuevo recorrido conserva ese desacuerdo. Se repitió el evaluador sobre una copia aislada del corte con el motor actualizado.

| Condición | Aciertos ordinarios | Aciertos en inventadas | Total | Abstenciones | Errores numéricos |
|---|---:|---:|---:|---:|---:|
| Origen correcto, motor del corte original | 170/192 | 0/192 | 170/384 | 208 | 6 |
| Origen correcto, desarrollo actual | 182/192 | 171/192 | 353/384 | 31 | 0 |
| Solo destino, desarrollo actual | 156/192 | 8/192 | 164/384 | 220 | 0 |
| Origen distractor, desarrollo actual | 156/192 | 8/192 | 164/384 | 220 | 0 |

De las 31 abstenciones con origen correcto, diez corresponden a las dos familias ordinarias periódicas y 21 a dos familias inventadas con varias reglas o desplazamientos compatibles. Entre las primeras hay cuatro consultas que el motor anterior acertaba. La elección activa distinguió 9 de 12 pares de mundos y acertó después en ambos mundos de 3 pares. Antes eran 8 y 2. Las familias, sus fallos y su diseño ya orientaron el trabajo. Estas repeticiones sirven para detectar regresiones y no miden rendimiento en familias inéditas.
