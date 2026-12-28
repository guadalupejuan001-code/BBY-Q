# Transformaciones enteras anidadas

`codigo37/app/curvas72.mjs` amplía la inducción numérica cuando las familias anteriores, incluidas las [combinaciones](ESTRUCTURAS.md), dejan la lista vacía. Recibe las filas limpias ordenadas que prepara `inducir72`. Sólo accede a los pares de entrada y salida. No interpreta texto ni conserva datos entre ajustes.

## Ejemplo

Desde la raíz de FRANKY-72 se puede inducir una parábola con una corrección periódica aplicada al cociente de una distancia.

```sh
node --input-type=module <<'JS'
import {inducir72,predecir72} from './codigo37/app/induccion72.mjs'
const f=x=>5*x*x+11*(Math.floor(Math.abs(x+9)/6)%4)-24
const datos=Array.from({length:73},(_,i)=>[i-36,f(i-36)])
const m=inducir72(datos)
console.log(m.reglas[0]?.formula)
console.log(predecir72(m,101),f(101))
JS
```

El modelo devuelve la expresión aprendida y los controles reservados. Los parámetros racionales quedan almacenados como cadenas enteras. Al recuperar un modelo desde JSON, la interfaz reconstruye la regla desde las mediciones.

## Cómo se generan los términos

El modelo es una recta más uno o dos términos con pesos racionales. Las operaciones son discretas, con división hacia abajo y residuos positivos o nulos incluso para entradas negativas. Los divisores van de 2 a 16, acotados también por la amplitud de la muestra interior.

- A partir de diez entradas distintas se consideran el cuadrado, el cubo y las distancias a enteros entre −16 y 16. Sobre la entrada, su cuadrado y las distancias se ensayan cocientes, residuos, cuadrados de residuos y productos con fases de la entrada. También se pueden centrar las fases mediante `2r−(m−1)`.
- A partir de once entradas se añaden residuos de cocientes de la entrada y sus productos con fases, con la posibilidad de centrar y elevar al cuadrado antes del producto. Otra rama combina la entrada con su cuadrado, magnitud o cociente antes de tomar un residuo. Cada multiplicador entero tiene magnitud de 1 a 4, omitiendo repeticiones módulo el divisor. Para multiplicar además por otra fase se limita a cuatro la suma de magnitudes más una unidad cuando se eligió un divisor interior.
- Con doce o más entradas se prueban también residuos de cocientes de las demás bases. Los productos de fases y las mezclas enteras previas a un residuo se prueban como término único. Las operaciones de menor coste admiten emparejamientos.

Se cuentan dos parámetros de tendencia, uno por peso, uno por operación y un coste adicional para el desplazamiento de una distancia o la mezcla de dos columnas. Se necesitan al menos dos observaciones más que el coste. Los empates mínimos se conservan y las predicciones incompatibles provocan una pregunta. El límite heurístico de confianza es 0,45. La transferencia puede aprovechar un período conocido de la corrección y conserva la cautela de la regla de origen.

## Cómo se evita combinar cada término con todos los demás

1. Se reservan las dos observaciones extremas antes de elegir los pivotes. Se toman hasta doce filas interiores espaciadas. Se sustituye una por un pivote interior independiente si es necesario.
2. Se elimina la tendencia de cada columna restando la recta definida por dos anclas y multiplicando por el denominador común. Si el residuo de un término es proporcional al de la salida, se propone un ajuste de un término.
3. Para emparejar términos se elimina además la componente de la salida y se normaliza por el primer valor distinto de cero. Dos términos cuya combinación explica la salida tienen entonces vectores proporcionales antes de normalizar. Se indexan sus huellas y sólo se cruzan las coincidencias con componentes independientes. En productos que se prueban solos, una ecuación de cuatro puntos permite descartar candidatos antes de construir el árbol.
4. Las huellas operan módulo 6 700 417. La coincidencia sólo propone un ajuste. Se vuelven a calcular los coeficientes mediante determinantes enteros con `BigInt` y se exige acuerdo exacto en todas las filas, incluidos los dos extremos. En predicción se rechazan fracciones y resultados de magnitud superior a 10¹².

Hay como máximo 11 060 columnas indexables, 16 384 comparaciones dentro de grupos y 128 intentos de reconstrucción. Si se supera un presupuesto o quedan más de 16 soluciones de coste mínimo, se abandona esta búsqueda. El índice y sus vectores son locales a una invocación. La pérdida de rango al reducir módulo el primo o al elegir una submuestra puede ocultar una solución. La gramática tampoco cubre cualquier orden de operaciones. Los controles sirven para descartar fórmulas y participan por ello en la selección. La extrapolación sigue siendo una hipótesis.

## Pruebas de desarrollo

```sh
node --test Laboratorio72/{curvas,induccion,transferencias,estructuras,integracion}.test.mjs
```

En una comprobación con las 40 entradas y las 19 consultas de `curvas.test.mjs`, las nueve funciones del primer bloque dieron 171 coincidencias exactas. Se añadieron tres funciones, utilizando la misma notación de residuos del archivo.

| Función | Aciertos | Abstenciones | Errores |
|---|---:|---:|---:|
| `x*x*r(x,6)-7*x+1` | 19 | 0 | 0 |
| `mezcla(x)` | 16 | 3 | 0 |
| `1-2*x+9*Math.floor(r(x*x,15)/2)` | 0 | 19 | 0 |

En la primera de estas tres funciones actuó el motor previo de ciclos. En la segunda quedaron dos explicaciones compatibles. En la tercera faltaba la operación de dividir un residuo. Son ejemplos públicos elegidos durante el desarrollo, sin estimación de rendimiento sobre datos nuevos.
