# Inducción y transferencia numérica en FRANKY 73

La interfaz pública sigue en [induccion72.mjs](../codigo37/app/induccion72.mjs). Los cambios actúan sobre pares de enteros sin etiquetas de familia. Se mantienen las correcciones, las contradicciones, los límites de dominio y la reconstrucción de perfiles desde las mediciones.

## Ejemplo de transferencia sin fórmula de origen

```js
import {inducir72,transferir72,predecir72,sugerir72,actualizar72} from './codigo37/app/induccion72.mjs'
const ys=[11,74,-14,13,53,90,81,90,11,74,-14,13,53,55,81,16,231]
const o=inducir72(ys.map((y,x)=>[x,y]))
const m=transferir72(o,ys.slice(0,5).map((y,x)=>[x,2*y+7]))
console.log(predecir72(m,5))
console.log(sugerir72(m,[6,5]))
console.log(predecir72(actualizar72(m,5,117),7))
```

El primer bloque de cinco valores se repite ocho posiciones después. La entrada 6 produce el mismo resultado en ambas alineaciones. La entrada 5 las separa, con pronósticos 187 y 117. Al registrar 117 queda la correspondencia con el segundo bloque. Para la entrada 7 se usa el valor 16 de la posición 15 y se obtiene 39.

Esta vía se prueba si las dos tablas carecen de regla respaldada y falla el ajuste conjunto anterior. El origen debe tener más filas que el destino, que necesita cinco o más entradas distintas y tres salidas diferentes en su interior. Se prueban las dos orientaciones y los desplazamientos que hacen coincidir la primera entrada interior con una observación de origen. Dos anclas fijan la escala y el desplazamiento de salida. El resto de las filas, incluidos los dos extremos, debe coincidir. Con más de doce alineaciones se rechaza el traslado. Si una consulta requiere una medición ausente, la respuesta se abstiene. La evidencia incluye la entrada y el valor de origen, con una confianza heurística máxima de 0,25.

## Cómo se obtiene una abstracción

[abstraccion73.mjs](../codigo37/app/abstraccion73.mjs) se activa a partir de 14 entradas diferentes cuando las búsquedas anteriores de tendencias, curvas y composiciones discretas no producen candidatos. La vía de índices 72 permanece disponible si esta búsqueda tampoco encuentra una regla.

1. Se apartan los extremos y se escogen doce filas interiores espaciadas. Se proyecta cada columna eliminando la constante y la pendiente. Una columna proporcional a la salida proyectada permite un ajuste simple.
2. Para encontrar una pareja complementaria se elimina además la dirección de la salida. Los vectores proporcionales comparten una firma entera reducida. Así sólo se cruzan columnas de una misma clase. Las firmas y los coeficientes se calculan con `BigInt`.
3. Las columnas incluyen fases desplazadas, sumas de dígitos de magnitudes desplazadas y operaciones de producto, distancia o lógica binaria entre la entrada, un cociente y un resto. El radio y los divisores se limitan a 16.
4. Si faltan soluciones, se comprueban periodos de hasta 64 con al menos tres fases repetidas y deriva compatible. Se prueban transformaciones afines de la fase, pliegues y operaciones modulares entre cocientes y restos. El filtro de pendientes sólo sirve para descartar candidatos.
5. La reconstrucción exige concordancia exacta en **todas** las observaciones. El coste cuenta los términos activos y los parámetros de las transformaciones. Se exige un margen de tres filas interiores sobre el coste y se conservan los empates mínimos. La confianza máxima es 0,35. Los controles participan en la selección y no constituyen una prueba independiente.

El límite global de la búsqueda nueva es de 8192 columnas, 1024 cruces y 96 reconstrucciones. Se retienen hasta doce reglas mínimas. El límite de columnas puede truncar los periodos explorados. Si se exceden los límites de cruces, reconstrucciones o empates se descarta esta búsqueda. Otras expresiones, fases ausentes y coincidencias fortuitas pueden producir errores. El modelo conserva las fórmulas como datos y sólo acepta resultados enteros en el intervalo de la API.

La calibración de señales discretas aprovecha una vuelta común para identificar desplazamientos equivalentes. Si las alineaciones de curvas con un vértice nunca observado exceden el presupuesto, se intenta una abstracción de coste igual o inferior y se vuelven a exigir ambos controles. Las alternativas que predicen valores distintos requieren otra medición.

## Comprobación

Desde la carpeta FRANKY-73 con Node 24 y Bash se ejecutan los ensayos de desarrollo y regresión.

```sh
node --test Laboratorio72/{induccion,curvas,estructuras,discretas,indices,traslado,transferencias}.test.mjs Laboratorio73/induccion.test.mjs
```

Los ensayos nuevos generan sus propias observaciones. Cubren ocho relaciones, cambios de orientación, escala, controles alterados, restauración, límites, ruido y una ambigüedad que se resuelve de dos formas.

## Paneles retirados de FRANKY 72

Se usaron durante el desarrollo. Estos resultados describen las consultas conocidas. Las condiciones de 24 y 64 observaciones comparten consultas y se presentan por separado.

| Panel y tamaño de origen | Aciertos 72 | Aciertos 73 | Respuestas numéricas 73 | Grupos completos 73 | Aciertos de cada control 73 |
|---|---:|---:|---:|---:|---:|
| Transferencia, 48 | 716/1080 | 981/1080 | 987 | 39/54 | 420/1080 |
| Réplica, 24 | 963/1248 | 1097/1248 | 1097 | 34/48 | 360/1248 |
| Réplica, 64 | 990/1248 | 1146/1248 | 1146 | 38/48 | 360/1248 |

En transferencia, los dos brazos históricos de 72 coincidían. En F04, F10, F13, F17 y F18 el origen no producía ninguna regla. Los índices añadidos en 72 tenían un repertorio limitado de direcciones y un máximo de 16 celdas. El destino por sí solo acertaba 7 de esas 300 consultas. Con la nueva búsqueda y el origen correcto se obtuvieron respectivamente 55, 37, 60, 60 y 60 aciertos sobre 60 por familia. Frente a 72 hubo 266 mejoras y una regresión por abstención en F10-1, entrada 299. Dos calibraciones compatibles discrepan allí. Persisten seis errores en F11-2. En réplica hubo 134 y 156 mejoras sin regresiones frente a 72. Frente al destino solo se perdieron dos aciertos en transferencia y 28 en cada tamaño de réplica. No se registraron excepciones ni errores con confianza de 0,8 o superior.

Para reproducir la comparación desde la raíz del repositorio se pueden ejecutar copias temporales de los evaluadores retirados. Aquí A designa la versión 73 y B conserva las predicciones archivadas de 72. Los informes originales usan otra asignación de letras.

```sh
directorio=$(mktemp -d)
modulo="$PWD/FRANKY-73/codigo37/app/induccion72.mjs"
for panel in transferencia replica
do
  cp -R "FRANKY-72/Pruebas72/inedita/$panel" "$directorio/"
  (cd "$directorio/$panel" && node ejecutar.mjs A "$modulo" && node comparar.mjs)
done
echo "$directorio"
```
