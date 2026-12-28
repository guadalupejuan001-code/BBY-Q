# Recomendar una herramienta de Genesis

En el chat, escribe una línea por consulta.

```text
/recomienda73 derivada del polinomio
/recomienda73 mi registro escalado y suma un desplazamiento [2,3,4]
/recomienda73 redacción científica
/recomienda73 [1,2,3]
```

Las dos primeras son consultas de desarrollo. Las dos últimas tienen varias interpretaciones. La salida contiene hasta cinco registros con su título, ID público, otros nombres del mismo registro y una puntuación que ordena esa consulta. La puntuación carece de interpretación probabilística. Solo `recomendado` incluye un ID elegido. `ambiguo` e `insuficiente` dejan la decisión pendiente aunque haya candidatos. `invalido` indica un problema de formato y `restringido` corresponde a expresiones de privacidad. Si quieres probar un candidato, consulta su ficha y emplea la orden histórica `/usa` con sus argumentos.

La función `recomendar73(texto)` solo compara indicios. Acepta hasta 2.048 caracteres y 96 palabras informativas distintas. Un JSON opcional al final aporta claves y tipos superficiales, longitud de vectores o palabras de texto. Se aceptan objetos, listas y cadenas JSON. La forma compatible no garantiza que los valores estén en el dominio. La selección no invoca el intérprete, no guarda consultas y no modifica las funciones del banco. El modelo de 494.474 bytes se lee al primer uso.

## Qué aprendió

Las [1.065 etiquetas](../../../Pruebas73/entrenamiento/selector/inventario.csv) remiten a 1.050 registros y 1.045 descriptores ejecutables según la [auditoría](../../../Pruebas73/auditoria/habilidades.md). Ocho registros comparten 23 etiquetas. El selector conserva un candidato por registro. Los títulos de las fichas tampoco certifican dominio de una disciplina.

1. El ajuste asocia cada etiqueta con palabras, raíces y prefijos del título, la descripción, nombres de campos y preguntas. Extrae formas de entrada y palabras compartidas por las entradas textuales de 8.445 pares de registro y entrada con estado de respuesta en `referencia.json`. Excluye cada reserva del ajuste de todos los registros, incluso al reordenar las claves. Los valores de salida de las referencias quedan fuera del modelo. Los 103 ejemplos adicionales en `preguntas.txt` dan vocabulario a 102 etiquetas.
2. Con fragmentos de estas fuentes, títulos, formas y preguntas se formaron 6.423 consultas, al menos cuatro por etiqueta. Algunas son muy parecidas. Las comparaciones de la etiqueta correcta con hasta cuatro rivales generaron 21.797 diferencias de rasgos. Una regresión logística por pares aprendió once pesos globales para ordenar coincidencias, canales de texto y compatibilidad de forma. La pérdida de ajuste bajó de 0,693 a 0,074 en 160 pasos.
3. La segunda regresión estima si conviene elegir al primero a partir de su puntuación, margen, cobertura de términos y forma. Usó 6.943 ejemplos positivos y 3.201 negativos, con empates, combinaciones de dos peticiones, ruido y 30 consultas de `negativos.txt`. La pérdida descendió de 0,693 a 0,196 en 320 pasos. La puntuación lineal debe llegar a 0,55. Un empate, un título duplicado sin datos o una forma incompatible impiden elegir. Ambas pérdidas proceden del ajuste y no miden generalización.

## Resultados

El primer puesto se cuenta aunque el sistema prefiera abstenerse. La referencia anterior usa `buscar26` limitada a las habilidades. El control simple usa los mismos términos, importancia por frecuencia inversa, normalización por longitud y coincidencia de forma, sin ajustar los once pesos. Otra comparación vuelve a entrenar sin las 103 peticiones manuales.

| Serie | Casos | Primero anterior | Primero simple | Primero sin preguntas | Primero entrenado | En cinco | Elige bien | Elige mal | Se abstiene |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Títulos conocidos | 1.065 | 1.043 | 977 | 1.063 | 1.063 | 1.065 | 1.061 | 0 | 4 |
| Preguntas de ajuste | 103 | 34 | 103 | 52 | 103 | 103 | 103 | 0 | 0 |
| Expresiones de rutas60 | 13 | 3 | 5 | 8 | 8 | 12 | 5 | 2 | 6 |
| Preguntas nuevas | 90 | 60 | 81 | 75 | 83 | 85 | 51 | 0 | 39 |
| Las mismas con entrada reservada | 90 | 63 | 88 | 85 | 85 | 89 | 75 | 1 | 14 |
| Solo entrada reservada | 1.050 | 183 | 831 | 831 | 831 | 877 | 791 | 0 | 259 |

Los 90 casos nuevos son una muestra de conveniencia redactada por el mismo autor con los contratos a la vista tras congelar los pesos. En 68 etiquetas que tenían una pregunta manual previa se colocaron 64 primeras. En las otras 22 se colocaron 19. Solo diez son IR. El resultado representa esta muestra y no se extrapola a las 1.065 etiquetas. Los ejemplos con JSON reutilizan las 90 peticiones. La reserva de 1.050 pares comprende 1.047 entradas distintas. El intérprete confirmó su estado de respuesta, sin verificar independientemente la corrección de sus cálculos. La forma puede repetirse aunque cambien los datos. En 298 registros era compartida y en 35 resultó desconocida.

El modelo ganó dos primeros puestos frente al método simple en texto y perdió tres al añadir JSON. Confundió dos fichas de coordenadas 3D con los mismos campos. Entre las expresiones históricas, «integrar» y «derivación» llevaron a ingeniería de software y administración de servidores. El control anterior compara el buscador, no la tabla explícita de alias de rutas60 que define las 13 respuestas esperadas.

Se abstuvo en las 30 solicitudes ajenas y 20 ambiguas de la primera prueba. Las ambiguas incluyen títulos repetidos conocidos. En un desafío posterior con vocabulario próximo se abstuvo en 21 de 24. Confundió tomar una foto, buscar precios actuales de la nube y solicitar una beca con ejercicios afines. Incluso al abstenerse puede sugerir candidatos irrelevantes.

Durante la primera evaluación la palabra «privada» de la clave JSON `capa_privada` activó el filtro de privacidad. Se limitó la comprobación al texto conversacional y se repitió la evaluación. Se conservan las huellas en `primer-corte.sha256` y `congelado.sha256`. Los pesos y umbrales permanecieron iguales. Las pruebas de perfil comparan la función directa en tres procesos y verifican que el perfil de prueba queda intacto.

## Repetir desde la raíz de la edición

```bash
node Laboratorio73/entrenamiento/selector/entrenar.mjs --verificar
node Laboratorio73/entrenamiento/selector/evaluar.mjs
node --test Laboratorio73/entrenamiento/selector/selector.test.mjs
```

Se usó Node 24.22.3 en Linux. Para reconstruir los pesos y su registro se omite `--verificar`. La evaluación verifica las huellas del modelo, sus fuentes y los casos de prueba antes de regenerar el [resumen](../../../Pruebas73/entrenamiento/selector/evaluacion.json), el [inventario](../../../Pruebas73/entrenamiento/selector/inventario.csv) y las [decisiones](../../../Pruebas73/entrenamiento/selector/decisiones.jsonl). En el CSV las columnas vacías de paráfrasis indican ausencia de ensayo. Las filas con alias comparten la misma prueba de entrada. El [ajuste](../../../Pruebas73/entrenamiento/selector/ajuste.json) incluye los pesos y las pérdidas. El [registro de pruebas](../../../Pruebas73/entrenamiento/selector/pruebas.tap) contiene tiempos dependientes del equipo.
