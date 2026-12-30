# Redes de FRANKY 73

Evaluación externa de la revisión `4e5d4c4ed7b057b10a4b28ce21d1bedbba3cec91`. Solo se mide B. La revisión previa carece de estas interfaces, por lo que no hay porcentaje de mejora calculable. Se prepararon generador, oráculos, ejecutor y comparación sin consultar el código del motor. Su manifiesto `SELLO.sha256` se registró antes de invocar la API. Se usó Node 24.22.3.

```sh
sha256sum -c SELLO.sha256
node ejecutar.mjs B
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

## Diseño y puntuación

Hay 19 leyes con ocho juegos de demostraciones independientes por ley. Cada juego aporta dos consultas con las mismas etiquetas y la misma entrada. El segundo grafo cambia hechos relevantes y tiene otra respuesta. En transferencia se reutiliza el juego, pero se renombran todas las entidades y todos los roles de la consulta. Un puente adicional sin salidas etiquetadas permite inferir la permutación. No se proporcionan nombres de leyes, índices de los casos, órdenes de recorrido ni criterios de respuesta al motor.

Cada par cuenta una sola vez. El acierto exige resolver sus dos miembros. Una respuesta falsa prima sobre una abstención si coinciden en un par. En controles ambiguos solo acierta un valor nulo explícito con estado válido. Las excepciones y estados de error se penalizan. Los controles de foco fijo tienen respuesta única pese a existir simetrías. Se informan por separado tareas y controles ambiguos. No se suman réplicas entre tareas ni se interpreta cada par de una misma ley como una nueva ley independiente. La distribución de estados es por consulta y sirve para diagnóstico. Las cifras por familia están en `comparacion.json` y cada respuesta se conserva en orden en `B.json`.

## Auditoría de los datos

Los nombres opacos alfanuméricos de siete caracteres no se repiten entre vocabularios del mismo juego. Los hechos se barajan tras codificarlos. El generador comprueba nodos de entrada y salida, unicidad de las ternas y topes del contrato. Cada uno de los 176 modelos recibe 12 demostraciones distintas, con aridad constante de una o dos entidades. El tamaño de los grafos de las parejas ordinarias crece de 7–9 nodos en las demostraciones a 10–11 en prueba. Solo los controles de salidas gemelas bajan a 7.

| Tipo | Grafos | Nodos | Roles | Ternas |
|---|---:|---:|---:|---:|
| Demostraciones | 2112 | 7–9 | 5 | 31–80 |
| Puentes, ambos lados | 352 | 15–17 | 5 | 14–16 |
| Analogía, ambos lados | 192 | 6–22 | 1–2 | 5–66 |
| Consultas de inducción y transferencia | 648 | 7–11 | 5 | 6–80 |

Los generadores y oráculos usan índices latentes internos. Las relaciones se traducen a etiquetas después de calcular cada salida desde las ternas. Los pares se seleccionan exigiendo dos salidas determinadas, diferentes y distintas de las entradas. Las condiciones no dependen de respuestas del sistema. Los casos se regeneran con `casos()` de `generar.mjs`, sin motor.

## Leyes y controles

- Ocho recorridos sobre permutaciones dirigidas cubren el paso directo, el inverso, dos saltos, retorno inverso, zigzag, repetición, trenza y recorrido de seis pasos. Los signos de los índices en `oraculos.mjs` indican orientación.
- Cinco reglas binarias seleccionan la intersección única, el predecesor común, la diferencia de conjuntos, la intersección tras un paso inverso y el intermediario de una ruta dirigida.
- Dos reglas de grado seleccionan al candidato con más sucesores o al único con exactamente dos.
- Una compuerta elige el rol de salida según exista una arista de otro rol entre las entradas. La primera marca se busca después del origen en un ciclo. Dos leyes de árboles exigen el ancestro común más profundo o el primer paso en el camino entre dos vértices.
- Los puentes ordinarios constan de cinco brazos dirigidos desde una raíz común, con distinta longitud para cada rol. Cada frecuencia identifica un rol. Dos brazos iguales pueden intercambiarse si sus roles también se permutan. En `rolesGemelos` eso cambia la salida y se exige abstención. En `ajenosGemelos` el intercambio preserva el rol consultado. En `salidasGemelas` se intercambian dos candidatos idénticos conservando entrada y roles.
- Para analogía se conoce una biyección por construcción. En camino, orden total, escalera bipartita y dos caminos de longitudes distintas, la posición queda fijada por grados o distancias a los extremos. En ciclo anclado y ciclo con cuerda, un vértice distinguido fija la orientación del recorrido. En roles equipotentes se distingue una estrella de un camino por la incidencia, aunque ambos tengan igual número de aristas. Un ciclo libre permite rotaciones. Las hojas de una estrella se permutan, al igual que dos brazos si se intercambian sus roles. Los respectivos centros permanecen fijos.

## Ejemplos reproducibles

- En `compuerta-2` se mantiene la entrada `[ky2ohu2,k8xopup]` y la respuesta correcta cambia de `klct1ab` a `k1j5zrm`. En el segundo dominio la entrada es `[kz48xbd,ka5hfn9]` y se esperan `k8aizl7` y `ky9vyg5`.
- En `rolesGemelos-1` la entrada `kikyebw` admite dos destinos distintos según la traducción válida del primer rol. El oráculo devuelve nulo.
- En `cuerdas-1` la cuerda rompe la simetría de rotación. La imagen única es `kej7wdv`.

El alcance es sintético. Las demostraciones finitas no identifican una función única entre todas las funciones posibles. Se mide generalización a nuevas instancias de las leyes declaradas. Las ambigüedades puntuadas como tales tienen testigos explícitos de simetría. Las leyes de recorrido comparten estructura y los puentes ordinarios permiten reconocer roles por frecuencia, lo que limita la extrapolación a otras distribuciones.

## Resultado observado en B

| Tarea | Casos determinados | Aciertos | Errores | Abstenciones | Controles ambiguos correctos |
|---|---:|---:|---:|---:|---:|
| Inducción | 152 pares | 112 | 0 | 40 | 8 de 8 |
| Transferencia | 160 pares | 120 | 0 | 40 | 16 de 16 |
| Analogía | 72 focos | 72 | 0 | 0 | 24 de 24 |

En las 19 leyes comunes ambas tareas acertaron 112 de 152 pares (73,68 %). Las ocho parejas adicionales de transferencia con simetrías ajenas a la respuesta fueron correctas. Las dos tareas acertaron en los ocho juegos de cada una de 14 leyes. Las otras cinco quedaron sin resolver en todos sus juegos. El estado fue `presupuesto` en cada consulta de `diferencia`, `exactamenteDos`, `compuerta`, `primeraMarca` y `ancestro`. En todos los controles ambiguos el estado fue `ambiguo`. El ensayo no permite establecer qué ocurriría con un presupuesto distinto.
