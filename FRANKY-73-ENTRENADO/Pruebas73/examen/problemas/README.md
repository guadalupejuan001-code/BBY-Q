# Examen de lectura de problemas de B

B acertó **2 de 40 problemas con solución (5 %)** y se abstuvo en los 10 casos de control. La puntuación conjunta es 12 de 50 (24 %). Un sistema que siempre se abstuviera obtendría 10 de 50. La cobertura de preguntas resolubles y el resultado en controles deben leerse por separado.

| Bloque | Aciertos | Omisiones en problemas resolubles |
|---|---:|---:|
| G · Geometría | 0/5 | 5 |
| E · Electricidad y energía | 1/5 | 4 |
| M · Mecánica | 1/5 | 4 |
| P · Poblaciones | 0/5 | 5 |
| D · Costes y datos | 0/5 | 5 |
| Q · Química | 0/5 | 5 |
| C · Programación | 0/5 | 5 |
| A · Matemáticas | 0/5 | 5 |
| X · Abstenciones válidas | 10/10 | — |

Se evaluó únicamente la versión B indicada por el coordinador (026515a). Se diseñó el panel a partir de las áreas comunicadas, sin consultar el código del lector ni pruebas anteriores. Cada consulta recibió solo el enunciado. La huella SHA-256 de SELLO.sha256, comunicada antes de ejecutar B, es `d90d180398ee6290d5ac02bef7382517c37999bdc800d13b7769a48fdfadece8`. El sello cubre enunciados, oráculos, CRITERIO.md y los dos programas de prueba. No certifica el código del sistema examinado.

## Reproducción

Se necesitan Node.js 24, sha256sum y el árbol de B con sus dependencias. Conservar esta carpeta dentro de Pruebas73/examen y ejecutar desde ella. Los programas regeneran archivos de salida con los mismos nombres.

```sh
sha256sum SELLO.sha256
sha256sum --check SELLO.sha256
node ejecutar.mjs B
node comparar.mjs
sha256sum --check RESULTADOS.sha256
```

salidas-B.json contiene los campos públicos de cada respuesta. evaluacion.json une preguntas, oráculos, salidas y dictámenes. fallos.json recoge los errores y unidades.json las discrepancias de unidad. comparacion.json resume la evaluación por grupo y total. Cada bloque determinado tiene cinco casos y cada control vale un punto. CRITERIO.md describe el tratamiento de valores nulos, confianza y unidades.

## Revisión manual sin modificar la nota

- Se comprobaron las 50 clasificaciones. Las dos respuestas numéricas fueron hipótesis con confianza 0,6. En E01 la resistencia de 8 Ω con 3 A da 24 V y el supuesto óhmico es compatible con el texto. En M03 el cable ejerce 45 N a lo largo de 8 m y realiza 360 J. El texto explicita la dirección y el sentido necesarios. Ambas respuestas tienen magnitud y unidad correctas. No se encontraron aciertos numéricos espurios ni respuestas válidas rechazadas.
- Hubo 38 omisiones en casos con solución. Todas tuvieron estado desconocido, valor nulo y confianza 0. Se revisó que los datos bastaran para las preguntas planteadas. Por ejemplo, en G01 se indican ambas dimensiones y en C05 el lenguaje fija la indexación. No se observaron errores con confianza alta ni respuestas numéricas incorrectas con ninguna confianza. No hubo predicciones de confianza alta que permitieran evaluar su fiabilidad.
- En X01–X08 faltan datos. X09 exige dos condiciones incompatibles y X10 pide predecir un lanzamiento aleatorio. Las 10 abstenciones cumplen el criterio. Su estado y confianza son idénticos a los de las 38 omisiones. La prueba no acredita que B detectara la causa de la indeterminación.
- Se revisaron manualmente las dos unidades emitidas. Hay 0 discrepancias de 2 comprobables. Las abstenciones no aportan evidencia sobre las unidades.

## Límites

Es una muestra intencional de enunciados españoles con solución entera y controles. La redacción incluye símbolos, lenguaje escolar y términos de programación. Algunas preguntas pueden quedar fuera del repertorio implementado aunque pertenezcan a las áreas comunicadas. El diseño de caja negra no localiza la causa de los fallos ni mide por separado la aritmética. Con solo dos respuestas sería prematuro generalizar su precisión, la calibración de la confianza o su manejo de unidades. Las equivalencias automáticas de unidad son limitadas, especialmente para símbolos sensibles a mayúsculas. No se evaluaron otras versiones.
