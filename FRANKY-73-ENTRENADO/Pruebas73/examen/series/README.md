# Examen ciego de transferencia entre series enteras

A corresponde a `54a7ee3` y B a `026515a`. Las dos ediciones recibieron el mismo banco determinista de 48 series. Las leyes y los umbrales se fijaron antes de consultar el motor. El SHA-256 de `SELLO.sha256` es `b3a2cdd3bebfcdc048bbf9bb74ce57341012d29851d89c58cd17b6b8fb61e09e`. El sello cubre los cuatro archivos de código.

## Reproducción

Desde este directorio, con Bash, Node 24 y GNU sha256sum, ubique el árbol B tres niveles por encima y el árbol A a su lado. La variable `RAIZ_A` permite indicar otra ubicación del árbol A. Se regeneran los archivos locales de datos y resultados.

```bash
set -e
RAIZ_A="${RAIZ_A:-../../../../FRANKY-73}"
sha256sum --check SELLO.sha256
node generador.mjs
node ejecutar.mjs B
node ejecutar.mjs A "$(cd "$RAIZ_A" && pwd)/codigo37/app/induccion72.mjs"
node comparar.mjs
sha256sum --check RESULTADOS.sha256
```

## Diseño

Cada una de las doce familias tiene cuatro variantes. En ese orden, se entregan 40, 44, 48 y 52 observaciones de origen y 9, 11, 12 y 10 de destino. Ambos dominios arrancan en el índice 0. En cada serie se evalúan los seis índices consecutivos siguientes de destino y seis índices separados de 57 a 257, fuera del intervalo observado en ambos dominios. Los doce valores se consultan sin entregar correcciones entre predicciones. Cada condición suma 288 observaciones por tramo y 576 en total.

| Familia | Transformación del destino respecto de la fuente f |
|---|---|
| Rampa modular | Cambio de escala y desplazamiento |
| Escalera | Suma de una recta |
| Triángulo | Escala y suma de una recta |
| Cuadráticas alternas | Suma de un término cuadrático y una constante |
| Tres carriles | Desplazamiento del índice y de la salida |
| Bits a uno | Escala y desplazamiento |
| Orden binario | Cuadrado de la salida y desplazamiento |
| Ondas superpuestas | Suma de una recta |
| Resto cuadrático | Desplazamiento del índice, inversión del signo y traslación |
| Cúbica | Escala y adición de términos cuadrático y lineal |
| Raíz entera | Muestreo en 2x + 1 y traslación |
| Recurrencia modular | Escala y desplazamiento |

`oraculos.mjs` contiene las expresiones y parámetros exactos. `reserva.json` contiene los pares y el emparejamiento de control. El motor solo recibe matrices de pares de entrenamiento, el modelo que acaba de inducir y los índices de consulta. Para cada variante se induce desde cero en destino (`solo`), se adapta desde su fuente correcta (`real`) y se adapta desde una fuente equivocada (`control`). El control desplaza la familia cinco posiciones en el orden de la tabla, con retorno al inicio y sin cambiar la variante. Así usa una vez cada fuente y mantiene el número de observaciones.

## Revisión de las medidas

Los archivos `A.jsonl` y `B.jsonl` contienen una línea por predicción. Los archivos `fallos-*.jsonl` reúnen las abstenciones y errores. Un valor nulo cuenta como abstención. Un número cuenta como acierto solo si coincide exactamente con el entero esperado. Los demás números cuentan como errores. La confianza alta requiere respuesta numérica y confianza de al menos 0,80. Una serie completa exige 12 aciertos y una familia completa 48. En los subtotales por tramo se exigen todos los puntos de ese tramo, seis y 24 respectivamente.

`comparacion.json` recoge resultados globales, resultados por distancia y familia y contrastes emparejados. Cada diferencia resta el segundo recuento al primero. Las ternas de victorias, empates y derrotas comparan el número de aciertos en cada punto, serie o familia. Una victoria en una serie no exige acertar los doce puntos.

## Resultados y alcance

Los archivos de predicciones de A y B coinciden byte por byte. En las dos ediciones, la fuente equivocada produjo los mismos valores y abstenciones que el aprendizaje en destino solo.

| Condición en A y B | Aciertos de 576 | Cerca de 288 | Lejos de 288 | Abstenciones | Errores | Series de 48 | Familias de 12 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Solo destino | 227 | 125 | 102 | 227 | 122 | 17 | 4 |
| Fuente correcta | 309 | 183 | 126 | 145 | 122 | 20 | 4 |
| Fuente equivocada | 227 | 125 | 102 | 227 | 122 | 17 | 4 |

La fuente correcta convirtió 82 abstenciones en aciertos, una ganancia de 14,24 puntos porcentuales sobre el total. No cambió ningún otro valor. Mejoraron 11 series en cuatro familias. La rampa modular aportó 13 aciertos adicionales, las ondas superpuestas 24, el resto cuadrático 30 y la recurrencia modular 15. Ninguna serie perdió aciertos. Las cuatro familias resueltas por completo en todas las condiciones fueron las cuadráticas alternas, los tres carriles, los bits y la cúbica. Ninguna respuesta alcanzó el umbral de confianza alta. El máximo fue 0,646, por lo que no se puede estimar la precisión de las respuestas de alta confianza.

La ganancia cercana fue de 58 aciertos. En ese tramo los índices de consulta también figuran en la fuente, lo que permite reutilizar ejemplos. La ganancia lejana fue de 24 en índices inéditos para ambos dominios. Ninguno de estos resultados identifica por sí solo el mecanismo de adaptación. Los puntos de una serie comparten ley y ejemplos, por lo que los recuentos no representan ensayos estadísticamente independientes. El control ensaya una única permutación. Se trata de una reserva sintética definida para este examen, sin cotejar su posible solapamiento con materiales anteriores. El empate solo describe estas tareas.
