# Vigencia de los testimonios

El módulo decide dentro del historial visible. Recibe la pregunta y una lista de cláusulas con su turno y posición. No conserva el texto entre llamadas. Usa el analizador léxico del relato y devuelve la evidencia con el formato de las creencias. La respuesta nula deja la pregunta a los demás lectores. Una retirada sin valor nuevo puede devolver `desconocido` de forma decisiva para impedir que vuelva el dato antiguo.

## Procedimiento

1. `lecturaVigencia73.mjs` separa emisor, acción, negación, perspectiva temporal y marcas de revisión. Extrae propiedades comparables mediante vocabulario funcional, pares de opuestos y coincidencia literal. El tema y los valores se toman del relato.
2. `razonarVigencia73.mjs` identifica la variable pedida. Restringe los testimonios por fuente y contrasta las versiones que comparten atributo, sujeto e intervalo compatibles. La atribución inversa recupera el emisor a partir de lo afirmado. Al revisar una versión, comprueba si el cambio mantiene el referente y si el dato sirve para la pregunta.
3. Cada evidencia conserva turno y cláusula originales. Las respuestas atribuidas tienen estado de hipótesis. La confianza se hereda del lector de creencias y es orientativa. Estos dos archivos contienen reglas y aprovechan recursos léxicos locales. No se ajustaron nuevos pesos ni se usaron servicios externos.

## Reproducción

Ejecutar desde la raíz de FRANKY-73-ENTRENADO con Node 24.22.3 y GNU coreutils. Las comprobaciones comparan la salida con los registros guardados sin sobrescribirlos.

```bash
sha256sum -c Pruebas73/profundizacion/vigencia/motor.sha256
node Laboratorio73/profundizacion/vigencia/diagnostico.mjs | diff -u Pruebas73/profundizacion/vigencia/diagnostico.json -
node Laboratorio73/profundizacion/vigencia/validar.mjs | diff -u Pruebas73/profundizacion/vigencia/desarrollo.json -
node Laboratorio73/profundizacion/vigencia/variaciones.mjs | diff -u Pruebas73/profundizacion/vigencia/variaciones.json -
```

## Alcance de los resultados

Son verificaciones locales de `vigencia73` aislado. No miden la selección final de respuesta del chat. Tanto las reglas como los controles los preparó el mismo autor.

| Serie | Resultado | Interpretación |
|---|---:|---|
| Diagnóstico retirado de revisión | 42/56 | 14/14 en fuente, cambio y desacuerdo por separado. Cede los 14 de información insuficiente. Se consultó durante el desarrollo. |
| Diagnóstico retirado de diálogo | 0/72 intervenciones | Se verifica que este lector no se adelante al encargado del diálogo cotidiano. |
| Desarrollo | 66/66 | Casos utilizados para depurar, incluidos 20 en que se debe ceder y 6 retiradas o fuentes ausentes. |
| Permutaciones con huellas fijas | 96/96 | Cuatro escenarios de igual estructura. Cambian nombres, objetos, orden, asignaciones y pregunta. Las filas están relacionadas. |
| Retos con huellas fijas | 19/24 | Se conservaron los cinco fallos. Tres abstenciones, una extracción demasiado extensa y una confusión entre el origen y el destino. |

Las dos últimas series se escribieron después de calcular las huellas de los dos módulos. El programa comprueba esas huellas antes de ejecutarse. La comparación exige el valor exacto o el estado previsto y comprueba que cada referencia proceda del historial. Los resultados con texto de entrada y salida se encuentran en `Pruebas73/profundizacion/vigencia`.

La identificación de opuestos depende del vocabulario y del análisis morfológico. Las voces elípticas y los cambios de un solo extremo de un recorrido pueden inducir a error. El análisis tampoco ordena intervalos complejos ni decide qué testigo dice la verdad.
