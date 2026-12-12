# I.4 · Aprender estrategias de las consecuencias

BBY Q puede aprender qué hace cada acción, cuánto cuesta y en qué contexto conviene usarla. En un archivo de laboratorio, con estado inicial 3 y meta 24, predijo 11 al primer intento. El archivo siguió en 3. El motor descartó esa acción, redujo el estado hasta 0 y desde allí alcanzó 12 y 24. El detalle de cada observación, coste y frase se guarda en `demo-evidence.json`.

La base es la [PR 118](https://github.com/guadalupejuan001-code/BBY-Q/pull/118) en `80b750e5128d0a6349a1823788ce2ad9b8d1a6f7`. Se conservan sus archivos y los programas XI originales. La [primera calificación de I.4](https://github.com/guadalupejuan001-code/BBY-Q/actions/runs/48937283248) corresponde a `6bfdf5d`. La [ejecución con la interfaz de terminal](https://github.com/guadalupejuan001-code/BBY-Q/actions/runs/48937457058) corresponde a `60a47e3`. Las cifras de este documento proceden de pruebas propias en un host Linux x86-64, con Python 3.12, GCC 14.2 y los dos repositorios fijados. El teléfono, REVERSE Linux y OpenCode quedan fuera del ensayo.

## Uso desde un checkout nuevo de esta rama

Ejecutar como usuario sin privilegios, desde la raíz de BBY-Q, con Git autorizado. Los comandos de preparación usan destinos nuevos. Si ya existen dependencias, comprobar sus revisiones y conservarlas.

```bash
set -eu
mkdir -p deps
for item in 'REVERSE-PC reverse-pc 08c363e6c6855c14026c86046af7183a45f45a98' 'mundo-X mundo-x e2778d962af22f6f1a0794058dd4685fc2573966'; do
    read -r repo dir pin <<< "$item"
    test ! -e "deps/$dir"
    git init -q "deps/$dir"
    git -C "deps/$dir" fetch --depth=1 "https://github.com/guadalupejuan001-code/$repo.git" "$pin"
    git -C "deps/$dir" checkout --detach "$pin"
    test "$(git -C "deps/$dir" rev-parse HEAD)" = "$pin"
done
bash deps/reverse-pc/scripts/build-xi-session.sh deps/mundo-x deps/reverse-pc/build
P=integration/genesis_skills
for check in verify_skills_i verify_skills_i2 verify_skills_iq verify_skills_i3 audit_iq compare_iq verify_graph; do
    python3 "$P/$check.py"
done
python3 "$P/verify_language_i4.py" --lab build/lab-i4
DB=build/lab-i4/policy.sqlite
python3 "$P/engine.py" "$DB" inspect policy:cell
python3 "$P/engine.py" "$DB" run-cell ejemplo '[3,24,2,6,0,16]' --fault 0
python3 "$P/engine.py" "$DB" report run:ejemplo 0
python3 "$P/engine.py" "$DB" index > build/genesis/index-local.json
```

El examen lingüístico ejecuta primero el de estrategia. Sin `--lab` trabaja en un directorio efímero. Con esa opción exige una carpeta nueva. La base guarda modelos de prueba y datos sintéticos. Está ligada a los binarios y fuentes efectivos. Si cambian, crear otra base con la receta anterior o hacer una migración explícita y comprobar equivalencia. No reemplazar una base personal.

`run-cell` recibe el estado, la meta, dos parámetros, el canal y el horizonte. El estado y la meta admiten 0 a 31, los parámetros 1 a 6 y el horizonte 1 a 32. Los canales estudiados son 0 y 1. El parámetro opcional `--fault` indica un intento sin efecto contando desde cero. Reusar el ID devuelve el recibo. Otro objetivo con el mismo ID produce un error. Cada episodio nuevo usa un archivo temporal nuevo.

## Conocimiento anterior y transición

| Entrada y consumidor | Lectura y escritura | Tratamiento |
|---|---|---|
| `bbyq`, U02 y U03 Android | C1 recibe texto, VQC3 observaciones y QRL3 tareas cerradas. QMemory conserva asociaciones. E02 coordina y QChat produce una lectura. SQLite guarda bancos, tareas y solicitudes. | Se conserva el acceso existente. Se volvieron a probar C1, U02, percepción, rollback y migración U01. |
| W4U y QdU | W4U contrasta objetivos de ventana, precondiciones y resultados en hasta dos pasos. QdU consume autorización de una operación tipada. | Quedan disponibles para sus consumidores originales. I.4 utiliza un actuador de archivo de alcance mucho menor. |
| A0 y A1 | A0 admite eventos visibles en SQLite. A1 entrena asociaciones y recupera una respuesta supervisada C1 con corpus revisado. | Las fixtures originales siguen pasando. El grafo I.4 acepta exclusivamente eventos de laboratorio autorizados. Falta la migración durable de A0. |
| C0 | De observaciones numéricas a hipótesis, C generado, verificación GCC y recibos. | Se conserva su verificador y sus preferencias. Sin importación de episodios C0 en esta versión. |
| I.1, I.2, I-Q e I.3 | De características tipadas a conceptos, expresiones, probabilidades y composiciones en RVPC2. | El grafo importa modelos publicados y sus recibos en modo de solo lectura. Usa los predictores XI originales. |
| Q0 y Q1 | Oráculo de paridad, proyección por semilla, residuales y control analítico. | Se repitieron Q0, Q1.1 y Q1.2. La integración neuronal experimental en el grafo pasa por I-Q. |

El inventario del árbol de la PR 118 reúne 100 archivos con extensión RVPC2, incluidos fragmentos, base64 y gzip. Tras reensamblarlos hay 48 cargas lógicas y 47 hashes diferentes. El texto de `integration/sequence2/seed` coincide con el de `integration/sequence2/release`. Se conservan ambos. La igualdad de nombres de otros bancos no implica igualdad de parámetros. La comprobación abarca los archivos versionados con sufijo `.rvp` y sus formas empaquetadas. No inspecciona datos personales en otros dispositivos.

## Cómo aprende el mismo grafo

`skill_graph.Graph` ofrece `learn`, `predict`, `import_bank`, `inspect`, `transfer` y un diario de eventos. Cada identidad es inmutable y tiene versión, tipo, firma, dominio, dependencias, procedencia, coste, incertidumbre, recibo y estado. Para una revisión se usa una nueva identidad. La tabla de cargas deduplica RVPC2 por SHA-256. La memoria se unifica de forma lógica. Los formatos físicos y regiones de XI continúan separados. La ruta conserva los modelos anteriores al añadir otros. No hay sustitución automática de una versión por otra.

`engine.py` permite crear una base de grafo vacía con `init`, importar desde una **copia** revisada con `import-bank COPIA ORIGEN --rights owned`, consultar una habilidad o un evento y efectuar predicciones paginadas. Solo confirmar derechos que correspondan realmente al corpus. Se comprueban identidades, hashes, recibos y dependencia de fuentes. Los hashes detectan corrupción, sin autenticar a un escritor malicioso capaz de reemplazar a la vez datos y hashes.

- El currículo conserva los 625 códigos y las 20 familias en `data/catalog.json`, SHA-256 `46fb7a95eb99c4bba0990b5c5aa4ed17fe5181830b74d8857e605e08d1eae952`. El índice añade relaciones a modelos ensayados. Ninguna relación concede dominio. La base del ejemplo contiene cuatro expresiones, cinco efectos, una política y un modelo lingüístico. Los otros laboratorios usan bases independientes.
- La importación comprobada restauró un concepto I.1, una expresión I.2, un concepto I-Q y una composición híbrida I.3, con 64 entradas por modelo. Se rechazaron dependencias dañadas, recibos alterados y presupuestos insuficientes. La fuente de importación quedó intacta. La prueba de probabilidades sigue en I.2.
- `paged_i3.py` usa el selector, la búsqueda y el almacenamiento originales de `compose_i3.xi`. Cada pareja de páginas cabe en una ventana XI. Toda expresión binaria aparece en alguna ventana. El anfitrión compara propuestas y detecta desacuerdos entre ventanas. No calcula la expresión ganadora a partir de las etiquetas. La búsqueda exige consenso en las entradas ofrecidas y 100 % del examen independiente, con mejora sobre la salida cero. Es posible que varias expresiones coincidan en una muestra finita.
- Con 36 expresiones y páginas de 15, el motor inspeccionó tres pares y eligió suma y diferencia de páginas distintas después de dos consultas. Publicó el modelo 37, conservó 1.152 predicciones y evaluó 513 filas por lotes. El límite de 32 sigue vigente en cada banco I.3 antiguo. El coste de explorar todos los pares es cuadrático. Por defecto se admiten hasta 64 pares y 4.096 filas por petición de predicción. Los presupuestos son configurables y un exceso devuelve un error. El entrenamiento individual mantiene las restricciones de I.3.

## Estrategias adquiridas y controles

La política usa aprendizaje basado en un modelo del entorno. Los operadores de búsqueda, las copias de seguridad, el control de presupuesto y la recurrencia de Bellman están programados. Las transiciones, las tarifas efectivas y las probabilidades de éxito provienen de experiencias. El modelo no recibe trayectorias óptimas ni el significado de sus cinco identificadores de acción. La correspondencia entre ID y experimento autorizado la suministra el entorno. Los parámetros del entorno y la lista de acciones disponibles son finitos.

1. Con cuatro expresiones candidatas y distractores, I.3 seleccionó siete consultas activas en total, además de dos observaciones iniciales por efecto. Descubrió cinco transiciones. Tres usan una suma o producto previamente adquiridos. Los exámenes de un paso se mantienen separados de los ensayos de política.
2. XI conserva por acción y canal intentos, aciertos y coste pagado. El coste efectivo es el techo del coste total dividido por los éxitos. La predicción de fiabilidad usa Beta(1,1). Se exige un mínimo de ocho intentos y un 75 % de efectos verificados. La exploración para obtener esas 120 consecuencias está estratificada por el examinador. La selección activa corresponde a las transiciones.
3. XI evalúa el coste futuro hasta la meta sobre las transiciones restauradas. Ante una acción explícitamente fallida sin cambio, puede recalcular excluyéndola. Se autorizan hasta tres replanteamientos dentro del horizonte. Una mutación imprevista interrumpe el episodio. Los exámenes dejan los parámetros congelados.
4. Las parejas de parámetros de las 24 metas de promoción y las 48 de transferencia son disjuntas de las de entrenamiento y entre sí. Se usan datos sintéticos propios. Las consecuencias de prueba llegan después de elegir la acción. No hay acceso a un profesor remoto.

| Control de transferencia | Metas de 48 | Llamadas | Coste | Recompensa |
|---|---:|---:|---:|---:|
| Frío, abstención | 0 | 0 | 0 | 0 |
| Aleatorio | 16 | 655 | 1.388 | 212 |
| Secuencial | 4 | 720 | 1.574 | −1.174 |
| Menor distancia inmediata | 48 | 182 | 364 | 4.436 |
| Política aprendida | 48 | 185 | 315 | 4.485 |
| Referencia exacta con el mismo modelo | 48 | 184 | 315 | 4.485 |

La recompensa es 100 por éxito menos coste pagado. Las unidades de coste son tarifas del experimento. Las llamadas del control exacto son la longitud de los planes calculados por una búsqueda independiente con cola de prioridad. Los otros controles, salvo el frío, actuaron sobre el archivo. El ahorro frente a minimizar distancia fue de 49 unidades con tres acciones adicionales. No se midió una aceleración sobre ese control.

- En 45 de las 48 metas hubo más de un paso, con máximo de siete. En 11 de 24 pares de metas cambió la secuencia al cambiar de canal. Al invertir solo las tarifas de entrenamiento cambiaron 22 de 48 secuencias y el coste aumentó de 315 a 458.
- Se recuperaron 24 de 24 casos que fallaban en el primer intento. El motor se abstuvo en 24 de 24 contextos desconocidos. La política rechazada por un examen adverso no dejó un modelo publicado.
- Con fallos aleatorios por acción, 240 observaciones de calibración y 320 de examen, el Brier pasó de 0,25 a 0,114904. Se resolvieron 22 de 32 metas. En este conjunto la ampliación del presupuesto no añadió éxitos. En otras 64 metas emparejadas, con idénticas perturbaciones por caso, paso y acción, se pasó de 43 a 48 éxitos, de 280 a 306 llamadas y de 517 a 556 unidades. Permanecen 16 sin resolver. No hay optimización general de riesgo.

## Lenguaje y procedencia

El generador lee el evento, verifica su origen, identifica el efecto de la política y vuelve a consultar la predicción aprendida. Usa canal, acción y cambio real. XI aprende en cada posición qué variables aún permiten predecir sin contradicción la palabra siguiente dado el token anterior. Combina votos compatibles. Si falta evidencia, hay desacuerdo o se agota el presupuesto, se abstiene sin emitir un fragmento como respuesta completa. El programa de inferencia desconoce las frases de evaluación. Su vocabulario se forma exclusivamente con las 12 anotaciones de entrenamiento.

El corpus propio contiene 20 combinaciones de dos canales, cinco acciones y dos resultados. Frío 0/4, promoción 4/4 y transferencia tras restauración 4/4. El bigrama ciego al contexto acertó 0/4 en transferencia. Las cuatro frases de transferencia eran inéditas y se generaron desde pasos elegidos por la política. Hay 22 tokens léxicos y una sintaxis muy restringida. No se evaluaron conversación abierta, razonamiento verbal general, semántica fuera del laboratorio ni generalización a un vocabulario nuevo.

## I-Q y QNC

`audit_iq.py` recompone la secuencia de los tres casos, 1.536 actualizaciones potenciales por caso. Comprueba igualdad de los pesos y puntuaciones finales contra los de la prueba original. A igual ángulo la diferencia máxima de los observables fue 2,22 × 10⁻¹⁶. Con realimentación, el segundo concepto mostró una primera diferencia de peso de 1,11 × 10⁻¹⁶ en el paso 21 y alcanzó 10⁻⁸ en el 321. El tercer concepto cruzó el límite en el paso 409. Las decisiones de clasificación y de actualización coincidieron paso a paso.

El control mantuvo la puntuación GHZ y usó el coseno analítico únicamente en el gradiente. Con esa intervención desaparecieron todas las diferencias de pesos frente al control analítico. Esto aísla la amplificación numérica del gradiente en estos ensayos. La ejecución original continúa con error máximo de pesos 5,504845216330878 × 10⁻⁷ y de puntuaciones 3,8755137010682006 × 10⁻⁷. **Falla el criterio estricto de 10⁻⁸. Pasa el funcional de 10⁻⁵** junto con decisiones y promociones idénticas. No se cambiaron los criterios ni los checkpoints originales.

| Medianas de tres conceptos | Entrenar y publicar, ms | Ciclo hasta la transferencia, ms | Checkpoint, bytes | Pico del proceso hijo, KiB |
|---|---:|---:|---:|---:|
| C++ optimizado | 2,07 | 5,28 | 112 | 12.032 |
| XI analítico | 311,78 | 346,50 | 7.888 | 13.568 |
| XI GHZ virtual | 344,42 | 385,97 | 8.402 | 13.568 |

Una medición por concepto en el host local. Las tres rutas lograron 192/192 y 288/288 en transferencia. C++ reprodujo exactamente los pesos y las puntuaciones analíticas de XI en este host. La comparación incluye transporte y restauración. Excluye compilación y generación de fixtures. C++ guarda parámetros en bruto y XI además examina, verifica, guarda recibos en SQLite y restaura RVPC2. Los picos RSS por proceso incluyen el arranque y no deben sumarse. Los tiempos no estiman el coste aislado del circuito.

La repetición de Q1.2 confirmó expansión en el paso 256 en datos no estructurados. La mediana de error cuadrático fue 0,032645 para la semilla fija, 3,12 × 10⁻⁷ para la adaptativa y 5,60 × 10⁻⁹ para la densa. Sin ventaja cuántica acreditada.

## Alcance, garantías y riesgos

- El hijo Linux se compila desde un archivo C propio, sin ejecutar comandos observados. Usa una cuenta sin privilegios, entorno vacío, un archivo temporal preabierto y una lista de llamadas permitidas con seccomp. Antes de aceptar entradas comprueba que abrir rutas y crear sockets devuelve EPERM. Presupuestos de 5 segundos de CPU, 64 MiB de espacio de direcciones y 4 KiB de archivo. El transporte comprueba el cambio mediante una lectura independiente. Estas restricciones pertenecen al hijo. Ni GCC ni el anfitrión Python constituyen una caja de aislamiento general.
- El traspaso es lógico. Persisten las rutas históricas y los límites por banco. La predicción por páginas, la separación de roles y el diario transaccional no resuelven la captura durable completa de A0, el crecimiento de Q1.2 a múltiples expansiones ni el aprendizaje continuo sin olvido. Una transacción SQLite no revierte efectos externos.
- La aprobación en CI confirma los criterios acotados. El artefacto [BBYQ-I4-evidence](https://github.com/guadalupejuan001-code/BBY-Q/actions/runs/48937457058/artifacts/16600428023) tiene SHA-256 `d5851ba4d0d95c2f8c441fce7c8d276bf7ca324a03dd8ab03d11ef90df7e744d`. Incluye las regresiones, el registro, la prueba de terminal, los controles y las trazas. La comparación local y de Actions coincide en episodios de promoción y transferencia, resultados de ruido, coste, ejemplos lingüísticos, regresiones principales y desviación I-Q.
- Quedan pendientes un laboratorio de repositorios reales con permisos explícitos, OpenCode en REVERSE Linux, migración de otros bancos, más dominios e inferencia lingüística abierta. Las familias II, III y IV empiezan aquí con pruebas parciales. Las demás siguen en el currículo.
