# BBY Q I.5 · Del archivo a una respuesta en español

Partimos de la [PR 119](https://github.com/guadalupejuan001-code/BBY-Q/pull/119) en `67c5e81ebcdc31ceec0f33e5cc6cdeb0148ff004`. Su código y sus pruebas se conservan. La interfaz `bbyq_i5.py` usa el grafo de I.4 con los operadores XI, páginas de modelos, referencias de procedencia y eventos verificables. Permite enseñar, restaurar y consultar, además de operar con archivos temporales. Las operaciones con efectos se solicitan por tipo. El texto observado nunca se interpreta como un comando.

La entrega contiene 125 modelos y 650 eventos en una instantánea de laboratorio. Los 125 modelos incluyen ejemplos de distintas reglas y particiones de entrenamiento. El registro conserva 625 entradas en 20 grupos, con 39 vinculadas a uno o más modelos de alcance limitado. Ninguna entrada se declara dominada. El número de modelos, la cantidad de problemas de examen y la cantidad de habilidades son medidas distintas.

## Reproducir en Linux x86-64

Usar una cuenta sin privilegios, Python 3.12 sin optimizaciones, Node 24, GCC y las dos dependencias indicadas en la [preparación de I.4](GENESIS_SKILLS_I4.md). Se requieren REVERSE-PC `08c363e6c6855c14026c86046af7183a45f45a98` y mundo-X `e2778d962af22f6f1a0794058dd4685fc2573966`. Desde la raíz, elegir un directorio de salida nuevo. Los JSON de diagnóstico van a `build/genesis`. Guardar los de ejecuciones anteriores antes de repetir la prueba.

```bash
set -eu
unset PYTHONOPTIMIZE
bash deps/reverse-pc/scripts/build-xi-session.sh deps/mundo-x deps/reverse-pc/build
p=integration/genesis_skills
python3 "$p/verify_skills_iq.py"
python3 "$p/compare_iq.py"
python3 "$p/verify_observable.py"
node --test integration/genesis/observer.test.mjs integration/genesis/adapters.test.mjs
bash "$p/train_i5.sh" build/prueba-i5
db=build/prueba-i5/BBYQ.sqlite
python3 "$p/bbyq_i5.py" "$db" audit
python3 "$p/bbyq_i5.py" "$db" predict page:joint-law '[[4,9,0,2,0,0,0,0]]'
python3 "$p/bbyq_i5.py" "$db" checkpoint build/copia-i5.sqlite
db=build/copia-i5.sqlite
python3 "$p/bbyq_i5.py" "$db" probe-file lectura 19 27 21
python3 "$p/bbyq_i5.py" "$db" run-cell uno '[3,24,2,6,0,16]' --fault 0
python3 "$p/bbyq_i5.py" "$db" ask hilo '¿Qué pasó primero?' --event run:uno
python3 "$p/bbyq_i5.py" "$db" ask hilo '¿Y después?'
python3 "$p/bbyq_i5.py" "$db" ask hilo '¿Y al final?'
python3 "$p/bbyq_i5.py" "$db" preview extended '[3,24,2,6,0,16]'
```

La composición devuelve −10. En la lectura se piden 21 bytes a partir de la posición 27 de un archivo de 19. Se leen cero bytes. La escritura posterior deja un hueco de ocho y un tamaño de 48. El otro experimento empieza en 3, recibe un rechazo inducido y acaba en 24. Repetir una operación con la misma identidad y argumentos recupera el recibo. La vista previa de una política experimental ejecuta cero acciones.

## Qué se aprendió y qué se verificó

Cada nombre de evidencia se completa con `-evidence.json`. Los datos de enseñanza son propios y acotados. Las cifras corresponden al laboratorio local. Los comparadores y las verificaciones externas al aprendiz se identifican por separado.

| Prueba | Resultado medido | Alcance y evidencia |
|---|---|---|
| Memoria | De 11 a 85 modelos en el control de crecimiento. Se repitieron 7,488 predicciones por pasada y 4,704 casos de transferencia tras la restauración | `consolidation`. Mismo runtime. La reconciliación verifica dependencias, colisiones y cambios de contenido. |
| Decisiones por consecuencias | 10,400 decisiones contrastadas con programación dinámica independiente. Con fallos emparejados, 48/64 → 59/64 y coste 556 → 507. Con parámetros nuevos, 94/128 → 111/128 y 1,219 → 1,177 | `recovery-i5`. Coste del entorno, no milisegundos. El control que repite a ciegas alcanza 59/64 y 110/128. La ventaja frente a él es pequeña. |
| Selección de ejemplos | 100 observaciones más 140 tras reiniciar produjeron el resultado de repetir las 240. Al invertir tasas cambiaron 145 decisiones. En 13 de 16 réplicas la selección activa redujo el error de Brier frente al reparto uniforme | `explore` y `allocation`. Menor Brier es mejor. En la primera comparación ambas políticas lograron 54/64 y la activa gastó más. |
| Lenguaje | 243/243 turnos de 27 episodios, tras reabrir en cada turno. En 125 ocasiones la respuesta estaba fuera del conjunto inicial de informes | `turns`. Referencias a posiciones y generación de informes a partir de hechos de una experiencia. Incluye abstenciones ante ambigüedad. |
| Experiencia visible | 30 fragmentos verificados, 144 filas revisadas, seis programas de aritmética ejecutados en 96 casos reservados y 192 transferencias | `experience`. Adaptadores V1/V2 y transporte local con SDK simulado. Revocar bloquea enseñanzas posteriores en ese puente. Los modelos previos permanecen. |
| Composición | Tres consultas permitieron combinar una diferencia absoluta aprendida de la experiencia y una resta anterior. Pasó 32 casos y 1,024 adicionales disjuntos | `joint`. Se busca dentro de una gramática limitada, con I.3 y modelos ya aprendidos. |
| Banco I.2 | 23 modelos conservados, 704 aciertos de expresiones en transferencia y 64 muestras de probabilidad evaluadas por separado | `curriculum-i5`. Las 20 familias de este examen interno difieren de los 20 grupos del currículo. |
| Archivos | 777 ensayos de lectura y escritura en Linux. Se aprendieron disponibilidad, hueco, tamaño final, discrepancia y lectura. En 512 casos de mayor rango se acertaron las cuatro cantidades | `file-i5`. La regla de lectura necesitó dos consultas. Entradas de entrenamiento hasta 20, prueba hasta 32, archivo resultante hasta 64 bytes. La discrepancia se enseñó con errores inyectados. |
| QNC | Cuatro modelos Q1.2 con 1,024 ejemplos cada uno, 64 de validación y 64 de transferencia por modelo | `qnc-graph`. Simulación y ruta por semillas. La expansión sigue limitada por el banco nativo. |
| Integración | Restaurar en otro proceso, rechazar una dimensión errónea, medir el archivo, repetir un recibo sin actuar, dialogar y verificar el índice completo | `release` e `integrated-registry`. Ningún modelo de ensayo sustituye a la política aprobada. |

## Por qué aparecieron los fallos

**Cinco objetivos pendientes.** La política de recuperación estima las probabilidades por contexto y acción con un prior Beta(1,1). Exige ocho visitas y al menos 75 % de verificaciones. Al excluir una acción poco fiable, cuatro rutas requieren como mínimo 20, 20, 21 y 25 pasos con las acciones permitidas. El examen ofrece 16. En el quinto caso, bajar de 28 a 12 exige 16 aciertos consecutivos. Con probabilidad estimada de 23/26 por paso y el modelo de independencia usado, la probabilidad conjunta ronda el 14 %. El beneficio esperado de 14.06 queda por debajo del coste 14.90. De ahí la abstención. El examen de promoción queda en 19/24. La política aprobada de I.4 sigue activa y conserva 24/24 y 48/48 en sus pruebas limpias. El registro individual de los cinco casos se guarda en `release`.

**Ejemplos aparentemente distintos.** Al final de un archivo dos solicitudes de tamaño distinto pueden devolver exactamente lo mismo. Al quitar el tamaño de las características de un detector, se repetían cinco entradas. Ahora se separan los conjuntos según las variables que recibe cada modelo y se obtienen observaciones nuevas para sustituir los duplicados. La comprobación de conservación contrasta raíz lógica y huella del archivo de origen.

**Precisión.** La ruta original I-Q conserva su resultado negativo a 1e−8 y positivo a 1e−5. Una diferencia de redondeo minúscula se acumula al actualizar parámetros. Para la ruta alternativa se transforma el observable de lectura mediante la identidad de conjugación de Pauli, conservando el circuito de inferencia original. Se probaron 180 circuitos y se invirtió la fase como control. En el conjunto de transferencia de 288 casos, la diferencia máxima de pesos fue cero y la de puntuación 2.22e−16. Se ensayaron además tres permutaciones. Ver `observable`, `iq-audit` e `iq-comparison`. El control clásico optimizado conserva una ventaja de tiempo. No se ha demostrado aceleración cuántica.

**Reinicio.** Una primera prueba intentó seguir consultando objetos de SQLite después de cerrar su conexión. Ahora se abre el grafo otra vez y se restaura el ensayo desde su recibo antes de continuar. La prueba compara la continuación con la repetición desde el comienzo.

## Límites de la integración

El grafo reúne representaciones distintas con procedencia y dependencias. Los operadores diseñados, como paginación, validación de archivos y planificación, son infraestructura. El historial de C1, W4U/QdU, QRL3 y QMemory se conserva. Aún falta demostrar equivalencia para retirar todos sus usos. Esta prueba no acredita importación de los datos de un teléfono, conversación libre, operación física, un SDK real de OpenCode ni una instalación en REVERSE Linux. La siguiente validación externa requiere el entorno autorizado y su versión concreta. El trabajador de archivos usa un descriptor temporal preabierto con restricciones de llamadas al sistema, sin nombres de ruta elegidos por el modelo. El compilador y el coordinador son código de confianza.

## Referencias de método

[Houlsby y colaboradores](https://arxiv.org/abs/1112.5745) estudian la selección informativa de observaciones. Aquí se usa la reducción esperada de varianza de una distribución Beta. [Rolnick y colaboradores](https://proceedings.neurips.cc/paper_files/paper/2019/hash/fa7cdfad1a5aaf8370ebeda47a1ff1c3-Abstract.html) investigan la repetición de experiencias en aprendizaje continuo. Aquí se repiten predicciones anteriores para detectar pérdida. [Guo y colaboradores](https://proceedings.mlr.press/v70/guo17a.html) estudian calibración de confianza. Aquí se mide la calidad de las probabilidades con Brier. Estas técnicas sirven como referencia metodológica y los resultados de BBY Q proceden de las pruebas del repositorio.

## Cambio de entorno entre lotes

Se añadió una prueba para determinar si el grafo permite elegir entre experiencias previas cuando el entorno cambia. El selector compara las probabilidades que XI aprendió en tres perfiles con ocho mediciones por acción y canal en un archivo temporal. Recibe esas 80 observaciones antes de ver las metas. Suma la pérdida logarítmica de cada perfil. Se abstiene si falta cobertura, si la mejor razón de verosimilitudes frente a la segunda es inferior a 20 o si alguna frecuencia observada difiere en más de 0.5 de su estimación. Estos dos umbrales son decisiones de laboratorio. El selector es un operador diseñado y las probabilidades proceden del entrenamiento. El concepto se relaciona con la [reutilización de políticas estudiada por Rosman, Hawasly y Ramamoorthy](https://doi.org/10.1007/s10994-016-5547-y).

La primera tanda de cada condición se eligió de antemano. Se usaron las mismas 48 metas y perturbaciones emparejadas para todos los comparadores de esa condición. Los parámetros de las metas difieren de los de calibración. Las otras 15 tandas por condición miden la estabilidad de la identificación. No cuentan como más metas. En 48 de 48 tandas reconoció el perfil conocido y en otras 16 de 16 rechazó el bloqueo total. Solo se ensayaron estos cuatro entornos.

| Condición | Siempre I.4 | Siempre perfil con fallos | Siempre perfil invertido | Con selección |
|---|---:|---:|---:|---:|
| Estable | 48/48 | 42/48 | 48/48 | 48/48 |
| Con fallos | 39/48 | 42/48 | 21/48 | 42/48 |
| Fallos invertidos | 44/48 | 18/48 | 48/48 | 48/48 |
| Total | 131/144 | 102/144 | 117/144 | 138/144 |

El selector suma 662 llamadas de ejecución y 240 de calibración frente a las 751 de ejecución de I.4 fija. El coste asciende de 1,311 a 1,739 unidades. Con 100 por éxito menos el coste total, la recompensa sube de 11,789 a 12,061. En un lote estable la medición cuesta 192 unidades sin beneficio. En los seis casos restantes, el agente se abstuvo antes de actuar. Una búsqueda independiente requiere 18, 24, 21, 18, 28 y 18 pasos con las acciones admitidas. Se conservan 16 pasos por meta y el límite de tres recuperaciones.

Al repetir el examen estable conocido, la selección reutilizó I.4 y resolvió 24/24. El candidato individual conserva el resultado 19/24. Esta prueba separada no lo promueve. No se han habilitado acciones automáticas con perfiles experimentales. El subcomando `profile` solo compara observaciones. El siguiente ejemplo recrea la selección a partir de los datos de la prueba, sin ejecutar acciones.

```bash
rows=$(python3 -c 'import json; print(json.dumps(json.load(open("build/genesis/context-i5-evidence.json"))["probe_example"]))')
python3 integration/genesis_skills/bbyq_i5.py build/prueba-i5/BBYQ.sqlite profile "$rows" extended perturbed
```

Cada fila contiene estado, parámetros a y b, canal, acción, resultado, precio e indicador de éxito. La procedencia de las observaciones externas al laboratorio requiere revisión propia. El comando no las incorpora al entrenamiento. El archivo `context-i5-evidence.json` conserva los costes, controles, huellas, resultados individuales de identificación, rechazos y mínimos por meta.
