# Transferencia entre familias

Ensayo de caja negra de las versiones congeladas B (73, `e420a1b`) y A (72, `730acc3`). Se usó exclusivamente la interfaz pública de inducción, transferencia, predicción, sugerencia y actualización. El diseño no se basó en inspeccionar las implementaciones ni en conocer su rendimiento. La huella SHA-256 del manifiesto previo `SELLO.sha256` se comunicó antes de la primera ejecución.

```text
884552bc5586bc7a0442215177ade7272736a6316186b2cd7b71437f0b7b4c2b
```

## Reproducción

Desde este directorio con Node.js 24 (ejecución de referencia 24.22.3), Bash y sha256sum. Se presupone la disposición de directorios de FRANKY-73 y FRANKY-72 como hermanos. Para otro árbol se puede sustituir la ruta de A por la del módulo correspondiente. Los comandos vuelven a crear los archivos de datos y salidas. Conviene usar una copia si se desea conservar una ejecución independiente.

```bash
set -e
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node generar.mjs
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A ../../../../FRANKY-72/codigo37/app/induccion72.mjs
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

En `CRITERIOS.md` se fijan de antemano la puntuación y los controles. `generar.mjs` contiene las fórmulas y la semilla. `datos.json` conserva pares, oráculos y menús. `B.json` y `A.json` guardan las respuestas de cada brazo en el orden del oráculo, las dos ramas de los casos ambiguos y las excepciones. `fallos.json` reúne las respuestas principales sin acierto, incluidas abstenciones, con versión, grupo, brazo, entrada y valor esperado. `resumen.json` presenta el desglose por familia, recodificación y distancia, además del total. `RESULTADOS.sha256` incluye la huella del sello previo y de los cuatro archivos de salida.

## Alcance

- Hay 48 grupos. Cada abscisa de las 576 consultas principales es distinta. Ninguna de ellas figura entre los ejemplos del mismo grupo. Se utilizan las mismas consultas para los seis pares de versión y brazo.
- Cada grupo tiene cuatro consultas en cada una de las bandas de valor absoluto de la abscisa, 1–115, 150–345 y 371–897. En el corte `interior` la banda se define por distancia al cero. De sus 192 consultas, 180 están entre el menor y el mayor ejemplo de destino. Las otras 12 caen fuera de ese intervalo. Las dos bandas más alejadas extrapolan tanto en origen como en destino.
- Las dos recodificaciones tienen muestras distintas. Cada familia se prueba dos veces y las consultas de un mismo grupo se relacionan entre sí. Las tasas son descriptivas y las 576 consultas no representan ensayos estadísticos independientes. Las 16 composiciones se diseñaron para esta reserva, sin garantía de que sus componentes sean desconocidos para los modelos.
- Las familias compuestas aportan dos tercios de la muestra. El distractor es una fórmula distinta con los mismos puntos de origen y puede compartir estructura parcial. La exactitud absoluta mezcla capacidad de inducción y utilidad del origen. Para conocer la contribución observada de la transferencia conviene comparar los tres brazos.
- En los casos ambiguos se evalúa una pregunta por menú. Las dos continuaciones se puntúan con el mismo peso, incluso si la etiqueta de una pregunta es idéntica en ambas. El azar de un tercio se refiere a elegir uniformemente una de las seis opciones. Esta prueba se limita a una ambigüedad entre recta y valor absoluto.

## Resultados observados

| Versión y condición | Aciertos / 576 | Cobertura / 576 | Grupos completos / 48 | Errores con confianza ≥ 0,8 |
|---|---:|---:|---:|---:|
| B con origen relacionado | 417 | 417 | 32 | 0 |
| A con origen relacionado | 417 | 417 | 32 | 0 |
| B con solo destino | 220 | 226 | 17 | 0 |
| A con solo destino | 220 | 226 | 17 | 0 |
| B con distractor | 220 | 226 | 17 | 0 |
| A con distractor | 220 | 226 | 17 | 0 |

En ambos modelos, la exactitud pasó del 38,19 % en cada control al 72,40 % con el origen relacionado. Hubo 197 mejoras y cero regresiones frente a cada control, una ventaja de 34,20 puntos porcentuales calculada sin redondeos intermedios. Mejoraron 18 grupos. Las 159 consultas restantes con el origen relacionado quedaron sin respuesta numérica. Se registraron cero excepciones.

| Corte | Aciertos con transferencia en A y en B | Aciertos por control en A y en B |
|---|---:|---:|
| Ordinarias | 187/192 | 132/192 |
| Compuestas | 230/384 | 88/384 |
| Recodificación de salida | 213/288 | 120/288 |
| Recodificación de entrada y salida | 204/288 | 100/288 |

Entre versiones hubo cero mejoras y cero regresiones en las tres condiciones. Al contrastar los registros completos, las diferencias se limitaron a 7 campos de confianza y 24 campos de pregunta de la transferencia en los grupos 36 y 40. Las dos versiones se abstuvieron en todas las consultas de seis familias compuestas bajo ambas recodificaciones (`doble_borde`, `carga_decimal`, `flecha_truncada`, `pendiente_dentada`, `marea` y `sombra_de_cifras`).

En el ejercicio separado de preguntas, cada versión eligió 8 de 8 opciones válidas, ninguna capaz de distinguir las dos continuaciones planteadas. Cada una acertó 40 de las 64 consultas tras la actualización. La reserva muestra una ventaja del origen relacionado en ambas versiones. No detecta una mejora de la exactitud de B frente a A.
