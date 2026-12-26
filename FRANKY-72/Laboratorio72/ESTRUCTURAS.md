# Cómo se aprende una combinación numérica

En una serie puede haber una tendencia y, a la vez, varios efectos que se repiten a ritmos diferentes. El motor intenta separarlos cuando las familias anteriores de `induccion72.mjs` dejan la lista de hipótesis vacía. Una explicación previa que admite anomalías también conserva la prioridad. Esta decisión limita el coste y puede ocultar una estructura genuina.

## Un ejemplo reproducible

Desde la raíz de FRANKY-72, con Node 24, se puede comprobar cómo dos muestras pequeñas aportan información complementaria.

```sh
node --input-type=module <<'JS'
import {inducir72, transferir72, predecir72} from './codigo37/app/induccion72.mjs'
const fase = (x,m) => x - m*Math.floor(x/m)
const f = x => 5*x + 2*fase(x,7) + 6*fase(x,4) - 8
const medir = xs => xs.map(x => [x,f(x)])
const a = inducir72(medir([-28,-14,-9,-2,6,12]))
const b = medir([-30,-21,-11,-5,1,7])
console.log(a.estado, inducir72(b).estado)
const m = transferir72(a,b)
console.log(m.transferencia,m.controles,m.reglas[0].formula)
console.log(predecir72(m,43),f(43))
JS
```

Cada muestra por separado deja el estado en `insuficiente`. Al reunirlas se reservan las dos entradas extremas nuevas del destino, −30 y 7. Con las diez restantes se identifica una tendencia de pendiente 5 y dos ciclos de periodos 4 y 7. Los dos controles coinciden. Para la entrada 43, ausente de ambas tablas, se predice 227.

## Búsqueda y refutación

El auxiliar `codigo37/app/estructuras72.mjs` ajusta una recta más una o dos funciones de la entrada. Su banco contiene 66 transformaciones. Incluye potencias de grados 2 a 4, valor absoluto, producto de la entrada por su magnitud, raíz entera de la magnitud y suma de dígitos de la magnitud en bases 2, 3 y 10. Para periodos de 2 a 16 considera residuos, su producto con la entrada, cuadrados de residuos y distancia al múltiplo más próximo, omitiendo duplicados elementales.

1. Se requieren siete entradas distintas para un término añadido y ocho para dos. Se apartan ambos extremos. En el interior se resta a cada columna la recta que une sus dos primeros puntos, multiplicando por el mismo denominador para conservar enteros.
2. Se busca proporcionalidad de una columna transformada con la salida residual. Cuando ninguna propuesta supera los controles se ensayan pares de columnas. El máximo es 2.145 pares. Se descartan sistemas sin rango completo. Los productos y cocientes del ajuste emplean `BigInt`.
3. Se reconstruye la recta y se reducen los coeficientes racionales. Cada propuesta debe predecir exactamente la muestra completa, incluidos los extremos. Los parámetros de coste cuentan dos por la recta y dos por término añadido, uno por su elección y otro por su peso.
4. Se conservan los empates. Un desacuerdo sobre la consulta da lugar a una pregunta. Más de dieciséis candidatos de igual tamaño descartan esta búsqueda completa. El motor rechaza resultados fraccionarios o de magnitud superior a 10¹².

Los extremos sirven para refutar cada ajuste. Al emplearlos también para seleccionar propuestas, la tasa de aciertos en esos puntos sobrestima la fiabilidad futura. Una coincidencia entre varios periodos en un intervalo corto puede desaparecer en otra región. El índice heurístico de confianza queda limitado a 0,55 para estas reglas y sus transferencias.

## Transferencia

Se mantienen la calibración afín y el aprendizaje de la diferencia entre destino y origen descritos en [TRANSFERENCIAS.md](TRANSFERENCIAS.md). La diferencia también puede ser una combinación. En ese caso los extremos de la corrección y los de la transferencia se reservan por separado.

Si origen y destino son insuficientes por separado, se puede ensayar la hipótesis de identidad entre ambos. El origen debe ser directo y tener al menos cuatro observaciones. El destino debe aportar al menos cuatro entradas nuevas. Se exige acuerdo en las coordenadas compartidas y un máximo de 256 entradas distintas en total. Los extremos de las entradas nuevas se excluyen del ajuste conjunto y se exigen después como controles. La regla común debe tener variación, ajuste exacto y al menos dos observaciones de margen sobre el número de parámetros. Esta hipótesis aparece como `identidad conjunta` y la confianza se limita a 0,30. Una medición posterior puede invalidarla. La interfaz desconoce las unidades de las dos magnitudes.

## Pruebas públicas de desarrollo

```sh
node --test Laboratorio72/{induccion,transferencias,integracion,estructuras}.test.mjs
```

Los siete casos de `estructuras.test.mjs` incluyen cambios de signo, fases, controles alterados, empates que se pueden resolver mediante una pregunta, recuperación desde JSON y transferencias sucesivas. Sirven para detectar regresiones. Para medir generalización se necesitan datos independientes.
