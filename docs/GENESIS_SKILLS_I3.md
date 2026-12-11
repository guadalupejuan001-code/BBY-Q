# Universal Skill Engine I.3 — profundidad, autonomía y composición

Base: PR #117, d5150c93226f50652dfe3b844b806613580f9cda. No se modifica I.1, I.2, I-Q, C0, A1 ni QNC. No fusionar automáticamente. No se confunde una habilidad elemental comprobada con el dominio general de una familia cognitiva.

## 1. Qué cambia

I.2 buscaba expresiones desde cero en una gramática finita. I.3 permite que los programas y conceptos adquiridos se conviertan en términos de hipótesis futuras. Es una biblioteca creciente de nodos aprendidos, no una lista de respuestas por habilidad.

- El motor XI `compose_i3.xi` evalúa los programas publicados en orden topológico y elige autónomamente las dependencias que encajan con las experiencias. Un nuevo nodo puede referirse a nodos previos o a los valores originales. El coste expandido cuenta operaciones simbólicas al desplegar la composición, no instrucciones CPU ni aceleración física.
- El buscador contrasta todos los candidatos de su gramática con los ejemplos observados. Los candidatos que coinciden se evalúan sobre entradas de experimentación sin etiquetas. Selecciona una entrada que equilibre las hipótesis que coinciden con la primera y las que discrepan. Es un criterio de separación binaria, no entropía completa ni un procedimiento óptimo en general.
- Solo la entrada seleccionada se entrega a un entorno local autorizado. La consecuencia vuelve como observación nueva. Si el entorno no ofrece más evidencia discriminante, se contrasta la primera hipótesis compatible contra un examen independiente. Consenso en un conjunto finito no equivale a unicidad matemática.
- La prueba externa no alimenta el entrenamiento. Un fallo, presupuesto agotado o ausencia de candidatos no publica nada. La persistencia de la nueva habilidad es transaccional; los reintentos de tareas ya promovidas son idempotentes. Los efectos de consultas a entornos externos NO se revierten con SQLite: usar experimentos sin efectos irreversibles, o entornos propios con su propio control de transacciones.
- Una composición guardada puede utilizarse como pieza de otra composición. El crecimiento se mide por profundidad del grafo y número de operaciones originales expandidas. Los operadores elementales son diseño previo; el programa compuesto se descubre a partir de experiencias.
- Importa automáticamente las expresiones verificadas de I.2. En un laboratorio binario también importa los bancos I-Q promovidos en modo cuántico virtual, restaurando sus parámetros y consultando el runtime XI. No usa las rutas analíticas como sustituto silencioso. La búsqueda de composiciones se mantiene clásica: no se afirma un algoritmo cuántico de búsqueda ni una ventaja de rendimiento cuántico.
- La identidad de las dependencias (fuentes, runtime, recibos y checkpoints relevantes) se verifica. Las bases originales no se escriben. Los nuevos conocimientos I.2 pueden incorporarse al final de la biblioteca sin cambiar los índices previos. I.2 mantiene su propio contrato de inmutabilidad de modelos publicados; una migración de runtime requiere un proceso explícito.

## 2. Contrato de ejecución

`skills_i3.py` es la capa anfitriona que valida tipos, transporta entradas y consecuencias, coordina sesiones XI y verifica/persiste los resultados. El motor nativo selecciona candidatos y experimentos, evalúa el grafo y almacena sus códigos en RVPC2. El anfitrión no deduce fórmulas objetivo ni selecciona las dependencias ganadoras.

```python
from pathlib import Path
import skills_i3 as i3

receipt = i3.learn(
    Path("laboratorio.sqlite"),
    {
        "name": "nueva-habilidad",
        "domain": "numeric",
        "initial": [[1, 2, 3, 4, 0, 0, 0, 0, -3],
                    [2, 3, 1, 2, 0, 0, 0, 0, -5]],
        "pool": [[3, 4, 5, 2, 0, 0, 0, 0]],
        "max_queries": 1,
        "oracle_id": "identidad-entorno-local",
        "approved": True
    },
    observe=entorno_local_autorizado,  # callable: tuple de 8 enteros -> entero
    exam=examen_independiente         # >=4 entradas con resultado verificado
)
```

El ejemplo es una interfaz ilustrativa, no un resultado de aprendizaje demostrado. El callback debe ser un entorno real o una tabla propia revisada; no se envía código o comandos de terceros a un shell. El identificador de entorno tiene que vincularse a la versión real del experimento. Los reintentos de una tarea aceptada no vuelven a ejecutar el callback. En el CLI se vincula además el hash de la tabla de experimentos.

Desde la raíz, con las dependencias originales fijadas en el workflow:

```sh
bash deps/reverse-pc/scripts/build-xi-session.sh deps/mundo-x deps/reverse-pc/build
python3 integration/genesis_skills/verify_skills_i3.py
python3 integration/genesis_skills/skills_i3.py --help
```

La interfaz CLI permite inicializar una base, aprender desde un paquete JSON propio de experimentos y predecir mediante una composición restaurada. Se puede utilizar una base de laboratorio ya preparada por I.2/I-Q; nunca se reemplaza la base histórica. `learn` recibe `{"problem": {...}, "experiments": [[8 entradas, resultado], ...], "holdout": [[8 entradas, resultado], ...]}`. Las filas de `experiments` corresponden exactamente al pool y solo la consecuencia elegida pasa al alumno. El API Python permite un entorno ejecutable local, como el binario GCC del examen.

## 3. Criterios del examen I.3

1. Comparar la elección nativa con una referencia independiente, incluido el límite de 128 filas.
2. Contrastar la misma tarea, biblioteca inicial y pool con selección activa frente a exploración secuencial. Medir consultas reales, no solo instrucciones virtuales.
3. Adquirir una expresión que requiere dos habilidades previas; después profundizar mediante nuevos modelos ya adquiridos y una dependencia incorporada posteriormente. Medir predicciones reservadas y transferencia disjunta.
4. Verificar que la ruta sin conocimientos previos no consigue el mismo problema bajo la gramática I.3. No atribuir esta diferencia a una separación computacional fundamental.
5. Aprender una composición que utilice simultáneamente una expresión I.2 y un concepto entrenado en I-Q; comprobar la procedencia cuántica del término.
6. Comprobar abstención, rechazo de examen, integridad, persistencia, reintentos, conservación de bancos, ausencia de fuga del examen y regresiones I.1/I.2/I-Q.

El workflow genera `build/genesis/skills-i3-evidence.json` y los informes anteriores. Los resultados solo se declaran aprobados con evidencia de CI.

## 4. Límites y próximos incrementos

El prototipo admite ocho características enteras, constantes 0/1/-1/2, hasta 32 términos adquiridos/importados en un banco (más 12 términos iniciales), nueve operadores y hasta 128 filas por evaluación. Cada nueva hipótesis tiene cero o una operación explícita sobre términos disponibles; la profundidad surge por composición de nodos previos. Los dominios numérico y binario se separan; I-Q se incorpora en el segundo. Se rechazan valores de modelos intermedios fuera de ±1.048.576. Son cotas transparentes del laboratorio, no límites exigidos a la futura arquitectura.

El motor elige experimentos dentro de un pool proporcionado; todavía no inventa herramientas arbitrarias ni genera automáticamente sus propios dominios de experimentación. No dispone de una búsqueda no acotada de programas, de optimización global de todos los grafos, ni de una consolidación semántica universal. La composición híbrida no convierte todas las habilidades en aprendizaje neuronal cuántico. Las pruebas son sintéticas, con un ejecutable local controlado, no sesiones reales de OpenCode ni una instalación en el Linux REVERSE del usuario.

El siguiente incremento de autonomía debe adquirir estrategias sobre secuencias de acciones, con entornos aislados y recompensas verificadas, y utilizar conocimientos anteriores sin entregar manualmente la política final. La expansión de capacidad debe sustituir las cotas pequeñas por almacenamiento paginado, planificación de recursos y pruebas de preservación sin pérdida del conocimiento; no por truncamiento silencioso.

## 5. Evidencia confirmada — 11 diciembre 2026

[GitHub Actions 48832799919](https://github.com/guadalupejuan001-code/BBY-Q/actions/runs/48832799919), commit `0dc0d541c2f86a83bc008ba8f23061cf2ec56cb2`: aprobada. El examinador I.3 registró 106 comprobaciones, 5 nuevas composiciones promovidas, 160/160 entradas reservadas y 160/160 entradas adicionales de transferencia. Cuatro capas sucesivas de composición alcanzaron 9 operaciones simbólicas expandidas. La selección activa redujo 1.291 candidatos sintácticos compatibles a 2 mediante 2 consultas al ejecutable GCC; la exploración secuencial necesitó 13 consultas con la misma tarea y biblioteca (84,62% menos consultas, no una medición de tiempo de ejecución). Sin la biblioteca previa, la gramática de una operación de I.3 rechazó esa tarea como fuera de familia. La prueba híbrida seleccionó autónomamente los términos aprendidos `i2:sum-b1-b2` e `iq:learned-quantum-concept`, con tres consultas, 32/32 en promoción y 32/32 en transferencia. La fuente I-Q se entrenó y restauró en el runtime nativo con 8 cúbits virtuales entrelazados. Se verificó la conservación de los bancos, la incorporación de un nuevo conocimiento I.2 después de aprender composiciones, el rechazo de dependencias dañadas, el presupuesto agotado, el rechazo de examen, la restauración y los reintentos sin nuevas consultas.

Regresiones en la misma ejecución: I.1, 1.544 comprobaciones; I.2, 20 familias acotadas, 23 modelos, 704/704 promoción y 704/704 transferencia de expresiones; I-Q, 192/192 promoción y 288/288 transferencia. Sigue fallando la equivalencia numérica estricta de 1e-8 de I-Q (desviación máxima de pesos 5,504845216330878e-7), mientras la equivalencia funcional declarada sigue aprobada. No se modifica ni oculta esa condición. Todos los datos provienen de fixtures locales y un ejecutable de prueba; no demuestran dominio general ni ventaja cuántica.
