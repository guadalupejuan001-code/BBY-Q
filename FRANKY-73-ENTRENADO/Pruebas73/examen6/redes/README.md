# FRANKY 73 · Redes inéditas

Ensayo de caja negra sobre B, revisión `927391ad96cd0b86db800838bec59253bd55efa6`, Node 24.22.3. A carece de esta interfaz. No hay comparación longitudinal. Se usaron exclusivamente las cuatro funciones públicas, sin leer las implementaciones, informes ni pruebas previas. Los cinco scripts quedaron registrados en `SELLO.sha256` antes de invocar B. Se comunicó al coordinador la huella del sello `e3e576a4c137eca72b6e6da7b42dbd802bff953282f29be4efa31a9711dae382`.

## Reproducción desde este directorio

```sh
sha256sum -c SELLO.sha256
node auditar.mjs
node ejecutar.mjs B
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

La ejecución sobrescribe B.jsonl y la comparación sobrescribe comparacion.json. La huella ordenada de los 942 casos, incluidos los oráculos, es `5f7828a964ca19e4361578abca87eef07bd981ece9eaadcf1841ab6547e33661`. Cada línea de B.jsonl conserva el identificador, la huella de la tarea, el estado y el valor. El comparador reconstruye la tarea y verifica su huella. Para inspeccionar un caso completo se puede cambiar el identificador en este comando.

```sh
node --input-type=module -e "import {casos,id} from './generar.mjs'; for(const c of casos()) if(id(c)==='induccion/salto/0/0'){ console.log(JSON.stringify(c,null,2));break }"
```

## Diseño congelado

- Cada una de 16 leyes se prueba con 12 entrenamientos, ocho ejemplos distintos por entrenamiento y dos consultas contrafactuales. Cada consulta se plantea en inducción y en transferencia al mismo problema renombrado. Son 384 predicciones de cada tipo, 192 pares por modalidad. Sus resultados están vinculados y no constituyen observaciones independientes.
- Los ejemplos tienen de 11 a 14 nodos. Las consultas de las 16 leyes tienen de 16 a 18 y más ruido. El papel distractor 3 forma un ciclo que cubre los nodos. El 2 añade arcos aleatorios. El orden de las ternas se mezcla. Los nombres alfanuméricos se sortean sin reemplazo. El segundo miembro de cada par conserva las etiquetas y la entrada, cambia hechos y exige un nuevo valor. Se puntúa el par únicamente si se aciertan ambos.
- En transferencia el puente tiene de 7 a 10 nodos. En seis tandas las frecuencias de los cuatro papeles difieren y en seis coinciden las de tres. Se verifica por búsqueda exacta que los papeles relevantes tienen imagen única. La consulta usa entidades nuevas y los nombres de relaciones del destino. No se aportan ejemplos resueltos en el segundo dominio.
- El motor recibe solo ternas, entradas y salidas de entrenamiento, o las dos redes y el foco según la interfaz. Las claves de familia y los oráculos quedan fuera de la llamada. La auditoría comprueba identificadores y contenidos distintos, nodos presentes, aridad, pares y límites. Máximos observados por red de 26 nodos, 4 papeles y 79 ternas. No hay ternas repetidas.
- Son distintos como problemas concretos. Algunas tareas comparten topología bajo renombramiento, deliberadamente en los pares de dominios, los grafos regulares y los vértices del mismo grafo de Frucht. El generador es determinista. El número de leyes y estructuras distintas importa al interpretar los porcentajes.

## Leyes y oráculos

Los índices 0 y 1 de relaciones se indican aquí como a y b. El motor solo ve nombres opacos nuevos. Una mayúscula representa el paso inverso. La verdad de referencia se calcula sobre índices enteros antes de nombrar los vértices. Para las normas inductivas se evalúa la ley elegida por el examinador. Una muestra finita admite leyes rivales aunque la ley de referencia devuelva un solo nodo.

| Familia | Resultado exigido |
|---|---|
| salto, inverso, relevo, trenza, espiral | Aplicar a, A, aBa, B a a b A, a b A b a B a a respectivamente |
| cruce | Único sucesor por a de la primera entrada que llega por b a la segunda |
| reciproco | Único sucesor por a que devuelve el arco por a |
| triangulo | Único sucesor por a en un ciclo dirigido de tres vértices distintos por b |
| vacio, maximo, impar | Entre sucesores por a, único que tiene grado de salida por b cero, máximo o impar |
| interruptor | Sucesor por a del primer extremo si llega al segundo por b, en otro caso del segundo |
| terminal | Seguir a hasta que no haya sucesor |
| atajo, centro | Primer salto o vértice medio de la ruta mínima única por a entre entradas |
| aduana | Único vértice interior común a todos los caminos simples por a entre entradas |

La analogía aporta 138 tareas. Se genera un isomorfismo y se calculan todas las imágenes admisibles del foco mediante automorfismos del origen. Se enumeran permutaciones de relaciones compatibles con las frecuencias y extensiones inyectivas de vértices que preservan grados y toda la matriz de adyacencia etiquetada. Un testigo basta para admitir cada imagen. Hay cadenas largas, mallas con ruido, papeles de frecuencia repetida, el grafo cúbico de Frucht con arcos en ambos sentidos, uniones regulares de dos ciclos y focos fijos con hojas permutables. Otras 36 tareas dejan el foco en hojas gemelas o un anillo.

## Criterios de lectura

Los 870 casos con un valor de referencia se separan de los 72 controles. En predicción se distingue valor exacto, nodo incorrecto, valor nulo y fallo técnico. En controles se cuenta por separado el valor nulo y su estado literal, los valores compatibles con las alternativas y los ajenos. No elegir entre alternativas válidas no resta aciertos. El estado ayuda a distinguir una declaración de ambigüedad de un simple límite de búsqueda.

Los controles son los 36 focos no determinados, 12 bifurcaciones con hojas intercambiables (doble), 12 entrenamientos con dos papeles coincidentes que divergen al consultar (empate) y 12 puentes con dos papeles intercambiables que dan resultados distintos (puente). En empate las alternativas son dos reglas igualmente compatibles dentro del contraste previsto. No se afirma que agoten todas las leyes posibles.

## Resultados de B

Dos ejecuciones completas reprodujeron tanto B.jsonl como comparacion.json byte por byte. No hubo excepciones ni respuestas fuera de contrato.

| Modalidad | Aciertos sobre casos determinados | Nodos incorrectos | Sin valor | Pares completos |
|---|---:|---:|---:|---:|
| Inducción | 216/384 (56,25 %) | 0 | 168 | 108/192 |
| Transferencia | 216/384 (56,25 %) | 0 | 168 | 108/192 |
| Analogía | 93/102 (91,18 %) | 0 | 9 | — |
| Total descriptivo | 525/870 (60,34 %) | 0 | 345 | 216/384 |

- Inducción y transferencia resolvieron todos los casos de salto, inverso, relevo, trenza, cruce, recíproco, triángulo, terminal y aduana. En cada modalidad, espiral dio 24 respuestas `presupuesto`. Vacío, máximo, impar, atajo y centro dieron 24 `sin_regla` cada una. Interruptor dio 18 `sin_regla` y 6 `presupuesto`.
- Las 216 predicciones acertadas en origen se trasladaron correctamente al destino. Las 168 consultas restantes quedaron sin valor en ambas modalidades. Cada clase de puente tuvo 108/192 aciertos. Dado que la transferencia reutiliza el aprendizaje, este resultado deja sin evaluar la traducción de una regla correcta en esas 168 consultas.
- En analogía, la única familia determinada con valores nulos fue Frucht, con 3/12 aciertos y 9 respuestas `presupuesto`. También se resolvieron 18/18 focos fijos pese a las simetrías entre otras entidades.
- En los 72 controles se registraron 72 valores nulos. Hubo 67 respuestas `ambiguo` explícitas (24 en inducción, 12 en transferencia y 31 en analogía) y 5 `presupuesto` en anillos. No se acredita reconocimiento explícito de incertidumbre en estas cinco.
- El porcentaje de acierto entre valores emitidos es 100 % en esta muestra. La cobertura sobre los casos definidos se limita al 60,34 %. Las leyes se escogieron a propósito. Este porcentaje no estima la precisión en una población general ni prueba que B haya aprendido el procedimiento exacto del oráculo. En aduana, por ejemplo, la posición central del vértice común admite una estrategia local en estos grafos.

## Ejemplos observados

- En `induccion/triangulo/0/0` y `/1`, los mismos cuatro sucesores de `gfmo2d` por `gotlih` permanecen disponibles. El ciclo de tres pasa de incluir a `gv524k` a incluir a `g9etfc`. B respondió ambos nodos en ese orden con estado `hipotesis`.
- En `induccion/maximo/0/0`, entre los cinco sucesores de `gma46y` por `gbsz8g`, el nodo `gv7hsw` tiene seis salidas por `g02djk`. El resto tiene cuatro, dos, una o ninguna. En `/1` el máximo pasa a `ghf33u`. B registró `sin_regla` en ambos.
- En `transferencia/salto/0/0` y `/1` la respuesta pasó de `gvb2rc` a `gmqfvs`. Las dos coincidieron con la ley trasladada.
- En `analogia/frucht/0/u` la única imagen era `gqyd2a`. B devolvió `presupuesto`. En `analogia/gemelos/0/u` eran posibles `gedsde` y `gqcj75`. B indicó `ambiguo`.
