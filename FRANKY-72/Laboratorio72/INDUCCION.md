# Inducción numérica en FRANKY 72

El motor aprende relaciones de una entrada entera y una salida entera. En `codigo37/app/induccion72.mjs` se conserva cada observación distinta, incluidas las discrepancias. El perfil y el diario de investigación los gestiona `agenda72.mjs`. El motor se puede usar por separado, sin abrir perfiles ni consultar la red.

## Recorrido reproducible

Desde la raíz de FRANKY-72, con Node 24, este ejemplo compara un aprendizaje local con la transferencia de una relación aprendida. Dos observaciones del destino ajustan el cambio de escala y una tercera permite refutarlo. La consulta final queda fuera de ambas tablas.

```sh
node --input-type=module <<'JS'
import {inducir72, predecir72, transferir72} from './codigo37/app/induccion72.mjs'
const a = x => 7*x*x - 12*x + 19
const b = x => 73 - 5*a(x)
const origen = inducir72([-2, -1, 0, 1, 2, 3, 4].map(x => [x, a(x)]))
const destino = [2, 4, 7].map(x => [x, b(x)])
const local = inducir72(destino)
const traslado = transferir72(origen, destino)
console.log(predecir72(local, 11))
console.log(traslado.transferencia, traslado.controles, predecir72(traslado, 11))
console.log('Referencia independiente para comprobar la salida', b(11))
JS
```

La predicción local se abstiene. Con el origen disponible, el pronóstico es −3597. La comprobación procede de la función que genera el ejemplo, fuera del código del aprendiz. Si se añade una cuarta ancla incompatible, se revoca la transferencia y se intenta un ajuste local. El origen queda intacto.

## Cómo se usa la evidencia

* `inducir72(pares)` devuelve un modelo JSON inmutable. Dos copias de una misma medición pesan una vez. Dos salidas distintas para una entrada bloquean la generalización hasta aclarar el conflicto.
* `actualizar72(m, x, y)` devuelve otro modelo y mantiene disponible el anterior. Con `{corregir:true}` sustituye las observaciones de esa entrada. La aplicación puede conservar el motivo en su diario.
* `predecir72(m, x)` distingue `conocido`, `hipotesis`, `desconocido`, `ambiguo` y `contradiccion`. Las abstenciones llevan `valor:null`. El campo `evidencia` identifica observaciones o fórmulas, su respaldo, las entradas discordantes y los pronósticos pertinentes.
* `sugerir72(m, candidatos)` selecciona una entrada sin medir. Prioriza el desacuerdo entre hipótesis, los extremos inestables, la frontera de un salto, las clases sin observar y la amplitud de los intervalos vacíos. Sólo necesita las entradas. Devuelve `null` si se agotaron.
* `transferir72(origen, anclas)` propone una transformación afín no constante de las salidas. Exige tres entradas de destino distintas como mínimo, variación de la respuesta de origen y acuerdo en todas las anclas adicionales. El campo `transferencia` distingue `validada`, `refutada`, `insuficiente` y `ninguna`. Una transferencia validada sigue siendo provisional ante nuevas observaciones.
* `componer72(a, b)` aplica primero `a` y después `b`. Conserva la evidencia de ambos pasos y limita la confianza al mínimo de las dos etapas. Se detiene si falta el primer valor o excede el dominio de la segunda entrada.
* `investigar72(consultar, opciones)` registra en `traza` el pronóstico antes de medir, la etiqueta revelada después y el resultado de la comparación. Los resultados posibles son `confirmacion`, `refutacion` y `abstencion`. La función de observación es síncrona y la aporta quien realiza el experimento. Cada llamada consume una medición. Los límites de tiempo, memoria y red del observador corresponden al proceso que lo ejecuta.

La investigación se puede pausar en el siguiente paso y reanudar a partir de datos guardados.

```js
const primera = investigar72(medir, {
  candidatos, presupuesto: 12, detener: ({usadas}) => usadas === 5
})
const siguiente = investigar72(medir, {
  candidatos, datos: primera.modelo.datos, presupuesto: 7
})
```

Para reproducir las decisiones se necesitan las observaciones y la misma lista ordenada de candidatos. Guardar ambas trazas permite distinguir el primer pronóstico equivocado de las rectificaciones posteriores.

## Búsqueda, incertidumbre y límites

El ajuste compara coeficientes racionales con aritmética entera exacta. Se prueban rectas y parábolas por consenso. El máximo de exclusiones para estas familias es el menor entre tres y una cuarta parte de la muestra redondeada hacia abajo. También se ensayan cambios entre dos rectas, valores absolutos, rampas periódicas y transformaciones por fase. Los periodos considerados van de 2 a 16 según los datos disponibles. Se reutiliza el motor 59 para otras familias exactas, incluidas la proporcionalidad inversa y la exponencial. Cuando las salidas observadas superan el intervalo de 59 se admite interpolación cúbica con una cuarta medición y verificación en las restantes.

El coste se basa en parámetros libres más el doble de los desacuerdos. Las reglas que sólo interpolan unas pocas observaciones pueden aparecer marcadas como provisionales. Las alternativas de coste similar en muestras pequeñas y las fases confundidas con saltos pueden originar una abstención. Se informa como posible anomalía cada discrepancia común a las hipótesis elegidas. Un valor atípico en el extremo puede ser la primera medición de otro régimen. Las funciones con comportamiento arbitrario fuera de lo observado son indeterminables a partir de cualquier muestra finita.

El índice de confianza es heurístico. Utiliza el factor n/(n+1,96²) donde n es el soporte menos el número de parámetros. Se inspira en la cota inferior de Wilson con observaciones favorables y se reduce cuando hay pocos enteros muestreados en el intervalo. Los datos de ajuste no son ensayos independientes. No se interpreta este indicador como un intervalo estadístico. Para una predicción inferida se reduce al alejarse del intervalo observado. El máximo en extrapolación es 0,74 y fuera de una clase muestreada es 0,55. Una observación almacenada recibe 1 como índice de recuperación exacta o 0,5 si se considera atípica. Ese índice carece de calibración probabilística. Pueden quedar hipótesis rivales fuera de la búsqueda y producirse errores incluso en interpolación.

Se admiten hasta 256 pares, entradas con magnitud máxima de 10⁶ y salidas con magnitud máxima de 10¹². Las predicciones fraccionarias o de mayor magnitud se rechazan. Las búsquedas admiten hasta 2048 entradas candidatas y 256 consultas. La profundidad combinada de modelos en esta API es cinco. Al abrir una copia JSON se reconstruye el ajuste desde las observaciones y se ignoran los parámetros guardados. Las fórmulas se presentan como texto.

## Regresiones y piloto de desarrollo

```sh
node --test Laboratorio72/induccion.test.mjs
for familia in generalizacion matematicas transferencia incertidumbre
do
  node Laboratorio72/fuzz.mjs "resultados-desarrollo/$familia" 13000 3112 "$familia"
done
```

Cada ejecución de la segunda parte selecciona una de las trece familias del presupuesto total de 13.000 pruebas. Para medir una modificación debe usarse un directorio nuevo, porque el programa reanuda los archivos existentes. Los 21 ensayos de regresión comprueban los contratos del módulo, incluido el reinicio en otro proceso. En el piloto se inspeccionaron los errores para orientar el desarrollo. Repetir esos casos sirve para detectar regresiones.

| Familia de desarrollo | Aciertos tras revisar el motor | Observaciones |
|---|---:|---|
| Generalización | 996/1.000 | El piloto inicial obtuvo 962. Quedaron tres abstenciones periódicas y una por salto. |
| Matemáticas con una anomalía | 994/1.000 | Seis abstenciones cuando el cambio de fase también explicaba la discrepancia. |
| Transferencia | 1.000/1.000 | La familia emplea un cambio afín de escala. Para medir la ventaja del origen se necesita comparar con el ajuste local. |
| Incertidumbre | 1.000/1.000 | El criterio incluye pedir más observaciones y reducir la confianza al extrapolar. |

La auditoría de la versión de partida se encuentra en `Pruebas72/auditoria/auditoria-numerica.md`. En particular, la prueba histórica de anomalías mezclaba rechazar una regla con acertar el valor de la anomalía. Estas cifras de desarrollo usan criterios distintos y quedan separadas de las evaluaciones inéditas.
