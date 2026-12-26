# FRANKY IA Genesis · Transferencia cuantitativa y observación activa

El origen correcto aportó **26 aciertos adicionales en 384 consultas** frente a cada control. La mejora se concentró en cuatro de los 48 grupos, todos con cinco ejemplos de destino. El motor se abstuvo en las 192 consultas de las familias inventadas, con y sin transferencia. Al investigar dos reglas inicialmente indistinguibles, eligió el dato que las separaba en 8 de 12 dilemas y acertó después en ambos mundos en 2 de 12.

Evaluación de caja negra con la interfaz pública del motor identificado por el coordinador como `78440c7`. No se inspeccionaron sus fuentes ni pruebas anteriores. El protocolo, el generador, los datos con respuestas y el evaluador quedaron sellados antes de llamar al motor. El SHA-256 de `SELLO.sha256` comunicado antes de la prueba es `6ea4a4da35368be77591183b7f54fd31c0c3c232c4c4fe45480795122ee39bc7`.

## Transferencia

Cada grupo tiene ocho consultas nuevas sobre un mismo destino. El brazo con fuente correcta y el de fuente distractora reciben 24 ejemplos adicionales cada uno. Los tres reciben los mismos 5 u 11 ejemplos de destino. La exactitud incluye abstenciones en el denominador. La precisión solo considera valores emitidos.

| Condición | Exactas de 384 | Cobertura | Precisión | Abstenciones | Errores numéricos | Grupos de 8/8 |
|---|---:|---:|---:|---:|---:|---:|
| Solo destino | 144 (37,50 %) | 144 (37,50 %) | 144/144 | 240 | 0 | 18/48 |
| Fuente correcta | 170 (44,27 %) | 176 (45,83 %) | 170/176 (96,59 %) | 208 | 6 | 20/48 |
| Fuente distractora | 144 (37,50 %) | 144 (37,50 %) | 144/144 | 240 | 0 | 18/48 |

La fuente correcta ganó cuatro grupos por número de aciertos, empató en 44 y perdió en cero frente a cada control. Cumplió el criterio previo de ventaja observada. El aumento fue de 6,77 puntos porcentuales, con seis errores nuevos. La tabla siguiente muestra recuentos exactos. Los cortes se solapan.

| Corte | Fuente correcta | Solo destino | Distractora |
|---|---:|---:|---:|
| Dentro del intervalo de destino | 86/192 | 72/192 | 72/192 |
| Fuera del intervalo de destino | 84/192 | 72/192 | 72/192 |
| Ordinarias | 170/192 | 144/192 | 144/192 |
| Inventadas | 0/192 | 0/192 | 0/192 |
| Cambio de salida | 96/192 | 80/192 | 80/192 |
| Cambio de entrada y salida | 74/192 | 64/192 | 64/192 |
| Cinco ejemplos de destino | 90/192 | 64/192 | 64/192 |
| Once ejemplos de destino | 80/192 | 80/192 | 80/192 |

Las familias recta, cuadrado, cubo y valor absoluto dieron 32/32 cada una con cualquier brazo. Escalón y resto pasaron, cada una, de 8/32 a 21/32. Ambas comparten estructura, pues el resto módulo cinco se expresa mediante el cociente entero. Sus mejoras no representan dos descubrimientos independientes. Con cinco ejemplos y cambio simultáneo de entrada y salida, ambas fallaron en los mismos tres valores de x (19, 79 y −91). Por ejemplo, en escalón para x = 79 el motor dio 830 con confianza 0,227 y correspondía 832.

En las seis familias inventadas, estrías, molino, bisagra, corcho, eco y cremallera, hubo 32 abstenciones por familia y brazo. Los datos no permiten atribuirlas a un mecanismo interno concreto.

### Confianza

No hubo respuestas con confianza ≥ 0,8 en ningún bloque. Por tanto, el conteo de errores de alta confianza es cero y su tasa es indeterminada. En las 176 respuestas con fuente correcta la confianza varió entre 0,100 y 0,537, con media 0,340 frente a una precisión de 0,966. Si se interpreta como probabilidad de acertar, subestima el acierto observado en este conjunto. La puntuación de Brier fue 0,435 con fuente correcta y 0,465 en cada control. Cambia el subconjunto respondido, lo que limita la comparación.

## Observación activa

En cada dilema, dos reglas coincidían en las seis observaciones iniciales. Solo una de cuatro opciones daba respuestas distintas según el mundo. El selector recibió las opciones sin la clave. Se repitió la actualización por separado para cada mundo y se puntuó otra consulta reservada. Las 24 ramas corresponden a 12 pares.

El motor propuso una opción válida 12 veces y distinguió los mundos 8 veces. Elegir la opción más alejada de los datos iniciales lo habría logrado 6 veces. El azar uniforme daría 3 en esperanza.

| Escenario | Exactas | Respuestas | Errores numéricos | Ambos mundos correctos |
|---|---:|---:|---:|---:|
| Antes de observar | 7/24 | 16/24 | 9 | 0/12 |
| Tras su elección | 13/24 | 20/24 | 7 | 2/12 |
| Al darle siempre la opción discriminante | 15/24 | 19/24 | 4 | 3/12 |

En los ocho dilemas donde eligió el dato discriminante, acertó 10 de las 16 ramas. Resolvió las dos ramas en «signo» y «vuelta». En «signo» la opción −29 separó la identidad del valor absoluto y, tras ver la observación, predijo correctamente −14 y 14 en la consulta x = −14. En «diente» eligió 4, cuya salida era 40 en ambos mundos. Al darle en cambio la observación de −11, acertó 214 y 208 para x = 23. Este control permite distinguir una oportunidad perdida al elegir de las dificultades de generalizar tras observar.

## Alcance

Se usó una semilla y una realización por combinación. Se compartieron abscisas y coeficientes entre familias dentro de cada diseño. Los tamaños de muestra y las codificaciones tienen realizaciones distintas, así que sus diferencias no estiman efectos causales aislados. El cambio de vocabulario es numérico porque la interfaz solo admite enteros. Se comprobó que las doce familias se distinguen entre sí bajo cambios afines de salida en las coordenadas latentes muestreadas. Cualquier tabla finita admite otras reglas. El motor no conocía el catálogo ni las dos reglas elegidas por dilema. Las conclusiones se limitan a este examen.

## Reproducción

Se usó Node.js 24.22.3 sin dependencias adicionales. Conservar esta carpeta en `Pruebas72/inedita/transferencia` y el motor correspondiente en `codigo37/app/induccion72.mjs`, ambos relativos a la raíz de FRANKY-72. Ejecutar en una copia de esta carpeta, pues los programas regeneran los JSON. Desde esta carpeta se pueden usar los siguientes comandos.

```sh
sha256sum -c SELLO.sha256
node generar.mjs
sha256sum -c SELLO.sha256
node evaluar.mjs
sha256sum -c RESULTADOS.sha256
```

En macOS se puede sustituir `sha256sum -c` por `shasum -a 256 -c`. Los scripts de Node funcionan sin utilidades de sistema. Dos ejecuciones con la misma versión produjeron los mismos archivos, byte por byte, sin excepciones. La segunda ejecución verifica reproducibilidad y no incrementa la muestra. El SHA-256 de `RESULTADOS.sha256` es `94dd601c1e239c513614ca7c82487915668c80f9fabd056532de613bbeea9db4`.

| Archivo | Contenido |
|---|---|
| [CRITERIOS.md](CRITERIOS.md) | Diseño, controles, criterio de ventaja, métricas y tratamiento de abstenciones |
| [generar.mjs](generar.mjs) y [datos.json](datos.json) | Reglas, semilla, ejemplos, opciones y respuestas de referencia |
| [evaluar.mjs](evaluar.mjs) | Evaluador sellado |
| [predicciones.json](predicciones.json) | Las 1.152 predicciones de los tres brazos, con respuesta original y referencia |
| [observaciones.json](observaciones.json) | Cada opción sugerida y las dos ramas de cada escenario |
| [fallos.json](fallos.json) | Errores, abstenciones y elecciones que no distinguieron |
| [resultados.json](resultados.json) | Totales, tramos de confianza, cortes y comparaciones por grupo |
| [SELLO.sha256](SELLO.sha256) y [RESULTADOS.sha256](RESULTADOS.sha256) | Huellas previas y posteriores |
