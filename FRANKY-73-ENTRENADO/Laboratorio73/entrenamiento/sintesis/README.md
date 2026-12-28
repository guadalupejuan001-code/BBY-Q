# Síntesis de programas a partir de tablas numéricas

El entrenamiento usa **20.000 tablas sintéticas de una a tres entradas**, con 16 observaciones distintas por tabla. Se reserva la aridad cuatro completa para evaluar. La estimación y la búsqueda se ejecutan localmente con Node.js. El chat carga [200 recuentos agregados](../../../codigo37/app/datos/sintesis73.json) la primera vez que necesita ampliar la búsqueda. Las filas, las funciones generadoras y los ejemplos de evaluación quedan fuera de esos parámetros.

## Qué se aprende

[ejercicios.mjs](ejercicios.mjs) genera operaciones con distintas frecuencias en balances, geometría, envolventes, repartos y magnitudes. Son entornos aritméticos simulados. El generador calcula las etiquetas por separado del intérprete. Cada ejercicio combina dos ramas mediante una operación binaria. Cada rama opera sobre una o dos columnas. Puede compartir columnas con la otra rama. Se usan todas las columnas y se descartan entradas cuyo resultado queda fuera del dominio.

[entrenar.mjs](entrenar.mjs) recibe las tablas y busca todas las familias de tres operaciones que coinciden en las 16 filas, probando sus asignaciones de columnas. Se excluyen 669 tablas con salida constante. Cada una de las 19.331 restantes aporta un voto. Si varias familias explican la tabla, se reparten el voto. El ajuste cuenta la operación raíz y la frecuencia de cada operación hija condicionada a la raíz y al lado. Las raíces simétricas comparten ambas distribuciones de hijos.

La [gramática](../../../codigo37/app/gramaticaSintesis73.mjs) suma uno a cada recuento antes de normalizar. Multiplica las probabilidades de raíz e hijos, considera los dos órdenes de los hijos distintos de una raíz simétrica y divide por el número de asignaciones de columnas. Así da prioridad a las familias con mayor masa estimada por programa. El orden de búsqueda influye en la cobertura porque el presupuesto admite sólo una parte de la gramática. La hipótesis de independencia entre ramas es una aproximación.

## Uso en FRANKY

[programas73.mjs](../../../codigo37/app/programas73.mjs) conserva la búsqueda corta y las derivaciones de fuentes personales validadas. Cuando ambas fallan y hay tres o más entradas distintas con salida variable, [el modelo](../../../codigo37/app/modeloSintesis73.mjs) prueba las familias priorizadas. Cada familia entra con todas sus permutaciones o se omite. Los repertorios se reutilizan por aridad.

| Columnas | Programas disponibles en la ampliación | Presupuesto adicional |
|---:|---:|---:|
| 1 | 98 | 40 |
| 2 | 1.837 | 512 |
| 3 | 5.445 | 1.152 |
| 4 | 3.993 | 1.152 |

Se respeta el límite previo de 24.000 revisiones por tarea. Si falta presupuesto para ampliar, se comunica el agotamiento. Cada programa propuesto debe reproducir todas las filas de ajuste. Se conservan las alternativas compatibles. Un desacuerdo en la consulta causa abstención y permite elegir una medición que las separe. La confianza de una extrapolación de esta vía tiene un techo heurístico de 0,25. Los datos ya observados mantienen su tratamiento previo.

La biblioteca incorpora una regla única con al menos tres aciertos de control, resultados de control variados y ningún fallo. Los controles permanecen fuera del ajuste. Revocar la fuente elimina sus derivaciones al reconstruir el perfil. Las cadenas largas siguen requiriendo una fuente apropiada. Las pruebas existentes de transferencia y revocación siguen siendo aplicables.

## Evaluación reproducible

La semilla de entrenamiento es 44913563. El conjunto de evaluación usa 60732743. Para una a tres columnas, se separan las ternas de operadores por aridad mediante una función determinista de la raíz y los dos operadores hijos, normalizando el orden para raíces simétricas. Todas las permutaciones de columnas de una terna y aridad van al mismo lado. Se pueden repetir funciones matemáticamente equivalentes bajo sintaxis distintas. Cada tabla se cuenta como un ejercicio, no como una ley distinta. El registro desglosa también las ternas distintas.

Se cotejaron las 5.400 tablas de evaluación con el módulo inicial de FRANKY 73. Los modelos y predicciones del control desactivado reprodujeron la misma huella. Otro control mezcla las familias con una semilla fija y usa idénticos límites de búsqueda. Este control separa el efecto del entrenamiento del efecto de ampliar la gramática. Es una sola mezcla de familias y puede favorecer o perjudicar operaciones concretas.

Cada condición siguiente usa 600 tablas por aridad, con cuatro consultas finales por tabla. Las tres primeras observaciones tienen entradas de magnitud hasta 12. Las nueve candidatas llegan a 45. Las cuatro consultas llegan a 130. El modo pasivo añade las tres primeras candidatas y el activo elige tres sucesivamente con `sondear73`. El selector sólo ve entradas sin etiqueta. Los tres protocolos comparten consultas. Cada fila de la tabla representa 9.600 consultas y las abstenciones cuentan en el denominador.

| Distribución y observaciones | Inicial | Ampliada sin pesos | Entrenada | Cobertura entrenada | Errores iniciales → entrenados | Abstenciones entrenadas |
|---|---:|---:|---:|---:|---:|---:|
| Cinco dominios, 3 | 2.300 | 4.063 | 6.838 | 7.499 | 644 → 661 | 2.101 |
| Cinco dominios, 6 pasivas | 1.966 | 4.024 | 8.324 | 8.454 | 130 → 130 | 1.146 |
| Cinco dominios, 3 + 3 activas | 1.939 | 4.000 | 8.540 | 8.612 | 72 → 72 | 988 |
| Operadores uniformes, 3 | 2.513 | 3.780 | 4.584 | 5.590 | 885 → 1.006 | 4.010 |
| Operadores uniformes, 6 pasivas | 2.279 | 4.013 | 5.206 | 5.463 | 235 → 257 | 4.137 |
| Operadores uniformes, 3 + 3 activas | 2.213 | 3.993 | 5.254 | 5.452 | 181 → 198 | 4.148 |

En el protocolo activo de los cinco dominios, por cada 2.400 consultas de tres y cuatro columnas se pasa de 220 a 2.242 y de 36 a 2.356 aciertos, respectivamente. Con operadores uniformes se pasa de 396 a 1.265 y de 181 a 1.196. Frente al control inicial no se perdió ningún acierto en esas dos series activas. Sí aparecieron 17 errores nuevos en la uniforme. Frente a la búsqueda ampliada sin pesos se perdieron 126 y 893 aciertos, respectivamente, y se ganaron 4.666 y 2.154.

**Transferencia explícita.** Otras 600 tablas de cuatro entradas miden una transformación concreta, el cambio de signo. La fuente dispone de ocho filas de ajuste y cuatro de control. El destino usa seis filas de ajuste y cuatro consultas, todas distintas de las de la fuente. Se incluyen las 600 tareas aunque la fuente carezca de regla apta. Fueron transferibles 466 fuentes con entrenamiento, 137 con búsqueda ampliada sin pesos y ninguna en la inicial. Con entrenamiento se pasó de 801/2.400 aciertos sin fuente a 2.109/2.400 con fuente. Hubo 1.323 mejoras y 15 pérdidas por abstención. Los errores bajaron de 26 a 16.

**Regresión histórica.** Tras el ajuste, se repitió una copia del panel público retirado de 30 leyes. Los manifiestos de casos y resultados iniciales se verificaron. La modalidad activa pasó de 68 a 100 aciertos sobre 240 consultas, con 76 bajo búsqueda ampliada sin pesos. Quedaron cuatro errores y 136 abstenciones. La elección activa empató con el orden aleatorio del panel. Este resultado histórico no es una evaluación a ciegas.

**Alcance.** Los dominios simulados favorecen composiciones de dos ramas. El descenso con operadores uniformes refleja el sesgo de la distribución aprendida. Una hipótesis corta equivocada puede impedir la búsqueda más profunda. También pueden faltar familias válidas por el límite de búsqueda. Con pocos ejemplos aumenta el riesgo de que coincida una regla accidental. Los resultados miden inducción aritmética dentro de estos entornos, sin acreditar rendimiento general en otras materias.

## Repetir desde la raíz de la entrega

Con Node.js 24, Bash y GNU sha256sum se puede reproducir en una carpeta temporal sin cambiar los pesos distribuidos.

```bash
lab=Laboratorio73/entrenamiento/sintesis
tmp=$(mktemp -d)
node "$lab/entrenar.mjs" "$tmp/pesos.json" > "$tmp/ajuste.json"
cmp "$tmp/pesos.json" codigo37/app/datos/sintesis73.json
node --test Laboratorio73/aprendiz.test.mjs "$lab/sintesis.test.mjs"
node "$lab/validar.mjs" > "$tmp/validacion.json"
node "$lab/regresion.mjs" > "$tmp/regresion.json"
node "$lab/rendimiento.mjs" > "$tmp/rendimiento.json"
```

Para incluir en el registro el cotejo adicional del original de la revisión `54a7ee3`, proporciona su ruta como argumento de `validar.mjs`. El programa comprueba su SHA-256 antes de cargarlo. Sin ese argumento se ejecutan las tres condiciones y `cotejo` queda vacío.

```bash
node "$lab/validar.mjs" ../FRANKY-73/codigo37/app/programas73.mjs > "$tmp/validacion.json"
```

Las variables `FRANKY_SIN_SINTESIS=1` y `FRANKY_SINTESIS_UNIFORME=1` seleccionan respectivamente el comportamiento anterior y el control sin pesos al arrancar un proceso. La primera tiene prioridad.

Los registros incluyen [ajuste](../../../Pruebas73/entrenamiento/sintesis/ajuste.json), [validación por aridad y protocolo](../../../Pruebas73/entrenamiento/sintesis/validacion.json), [regresión](../../../Pruebas73/entrenamiento/sintesis/regresion.json) y [coste](../../../Pruebas73/entrenamiento/sintesis/rendimiento.json). Las repeticiones de rendimiento quedan fuera del cálculo de aciertos. Un millón de inducciones de sumas mantuvo 21 millones de revisiones sin activar la ampliación. En 5.000 tablas de cuatro entradas sin ajuste se pasó de 4.022 a 5.174 revisiones por tarea. Los tiempos de una ejecución dependen de la máquina y de la carga.
