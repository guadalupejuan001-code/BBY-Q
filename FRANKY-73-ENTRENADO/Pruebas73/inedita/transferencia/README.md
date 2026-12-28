# Transferencia y selección de observaciones

Evaluación externa con la interfaz pública de inducción. Se fijaron las reglas de puntuación, programas y oráculos en `SELLO.sha256` antes de cargar los motores. Su SHA-256 es `13f0b1a8209dbd572de00dc8d2b7dabc561f6b874322ac08f18035b308e87ef2`. El sello acredita integridad frente a esa huella. Por sí solo no certifica la fecha. El alcance y las definiciones están en [CRITERIOS.md](CRITERIOS.md).

## Reproducción

Desde esta carpeta, con Node.js 24 (ejecución original en 24.22.3) y GNU sha256sum. Mantén intacta la posición de esta carpeta dentro de FRANKY-73. Se usó B de la revisión bb58abe y A de 730acc3, según las versiones designadas. Si FRANKY-72 se encuentra en otro lugar, cambia el argumento de A. La repetición reemplaza los registros locales.

```sh
sha256sum -c SELLO.sha256
node generar.mjs
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A ../../../../FRANKY-72/codigo37/app/induccion72.mjs
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

## Datos y lectura

- `generar.mjs` define las leyes. `reserva.json` conserva los ejemplos, valores correctos, distractores, condiciones y dos mundos posibles para cada experimento. Todo se genera sin números aleatorios.
- `B.jsonl` y `A.jsonl` contienen una fila por problema. Las predicciones siguen el orden de las consultas o candidatos de la reserva. En las ramas de actualización se deja un nulo en la posición del ejemplo mostrado.
- `comparacion.json` contiene el desglose por brazo, familia, tipo, cambio de codificación y distancia. Las filas de cada experimento permiten distinguir ausencia de propuesta, propuesta no informativa y otros fallos. `fallos.jsonl` registra cada desacierto de transferencia y de los controles, incluidas las abstenciones.
- Los archivos de salida omiten tiempos y rutas de instalación. El segundo manifiesto verifica la reproducción de las salidas y del protocolo.

## Límites

Se miden estas leyes y estas codificaciones enteras concretas. Las composiciones se diseñaron para esta evaluación sin inspeccionar implementaciones. No se conoce si coinciden con alguna operación interna. Las traslaciones reutilizan el patrón de entrada latente y las condiciones comparten los orígenes. La comparación se hace sobre problemas emparejados, sin inferir significación estadística. En parentesco, muchas variantes admiten explicaciones incompatibles con los pocos datos disponibles. No hay una única extrapolación lógicamente obligatoria. La confianza se registra tal como la informa el motor y el umbral no demuestra calibración. En los duelos pueden existir otras leyes compatibles. La cautela se juzga frente a las dos elegidas. El aprendizaje posterior queda condicionado a la selección de una pregunta informativa.

## Resultados de la reserva

| Motor y brazo | Aciertos / 792 | Números / 792 | Completos / 66 | Errores con confianza ≥ 0,8 |
|---|---:|---:|---:|---:|
| B con transferencia | 564 | 579 | 38 | 0 |
| A con transferencia | 504 | 519 | 38 | 0 |
| B solo | 372 | 390 | 27 | 0 |
| B con distractor | 372 | 390 | 27 | 0 |
| A solo | 370 | 388 | 25 | 0 |
| A con distractor | 370 | 388 | 25 | 0 |

Al comparar transferencia con transferencia, B suma 60 aciertos en 10 bloques sin perder ninguno. Todos los aciertos añadidos proceden de seis consultas interiores por bloque de fuelle, dientes, espejos, cizalla y bisagra, con salida recodificada o con traslación. Esas seis entradas latentes ya aparecían en el origen. No se puede atribuir la diferencia a extrapolación a entradas nuevas. En los 396 puntos exteriores, ambos motores aciertan 243. Ambos aciertan 122 de 264 consultas al cambiar la ley en parentesco. Frente a sus propios controles, B mejora en 192 consultas y A en 134, sin pérdidas.

Ambos motores separan las dos leyes en 11 de 16 retos (esperanza con elección uniforme de 8,67) y muestran cautela en los 52 candidatos divergentes. Ambos mejoran en cinco retos y resuelven completamente dos. En los dos mundos de los retos que cada motor separó, B pasa de 14 a 30 aciertos sobre 54 y A de 14 a 31 sobre 54. Los conjuntos puntuados difieren aunque los totales coincidan. B separa E01 y deja de separar E15 respecto a A. En E03 ambos separan, pero la observación elegida por B no mejora su puntuación.
