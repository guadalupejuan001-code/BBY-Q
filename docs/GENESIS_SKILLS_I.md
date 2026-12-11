# Universal Skill Engine — Grupo I: habilidades cognitivas

Base conservada: Genesis Cognition C0 (1d0052e8f7da16a5760f44c908ae022396832f7b), A0/A1 y QNC Q0/Q1.2. Desarrollo para Linux de REVERSE. No fusionar automáticamente ni reemplazar los checkpoints históricos.

## Criterio de adquisición

Un operador diseñado por ingeniería no equivale a una habilidad adquirida. Una habilidad solo recibe la etiqueta de adquisición experimental si existe una referencia inicial sin entrenamiento, experiencias que modifican su estado, evaluación sobre entradas no utilizadas para entrenar y restauración del estado aprendido. No confundir una prueba sintética con dominio general. El código de aprendizaje siempre incorpora una arquitectura y un sesgo inductivo.

## Cobertura de las 20 familias

| ID | Familia | Cobertura inicial I.1 | Falta |
|---|---|---|---|
| I01 | Razonamiento lógico | Cierre Horn con negación explícita y contradicciones | Aprender reglas lógicas generales |
| I02 | Razonamiento abstracto | Adquisición de conceptos mediante conjunciones de características desconocidas | Abstracción entre dominios y analogías abiertas |
| I03 | Razonamiento causal | Diferencias de intervenciones emparejadas; abstención sin diseño causal | Inferir grafos causales y diseñar intervenciones |
| I04 | Razonamiento probabilístico | Actualización bayesiana con verosimilitudes condicionalmente independientes | Aprender distribuciones y calibración abierta |
| I05 | Razonamiento espacial | Rotación 2D y traslación | Representaciones 3D y navegación aprendida |
| I06 | Razonamiento temporal | Dependencias, tiempos tempranos y ciclos | Aprendizaje de secuencias de eventos reales |
| I07 | Razonamiento matemático | C0: hipótesis aritméticas; I.1: diferencias finitas | Demostraciones y nuevas operaciones |
| I08 | Pensamiento crítico | Contradicciones sin explosión y rechazo de hipótesis | Evaluación abierta de argumentos y fuentes |
| I09 | Pensamiento sistémico | Evolución síncrona de sistemas lineales | Aprender sistemas complejos |
| I10 | Pensamiento estratégico | Plan de menor coste | Aprender estrategias y preferencias del entorno |
| I11 | Pensamiento lateral | Ruta alternativa cuando una arista no está disponible | Reformular objetivos y descubrir alternativas nuevas |
| I12 | Pensamiento creativo | Sin prueba directa de creatividad | Aprender y evaluar síntesis novedosas |
| I13 | Resolución de problemas | C0: selección de hipótesis, experimentación y verificación; I.1: composición | Problemas abiertos y múltiples disciplinas |
| I14 | Reconocimiento de patrones | Inducción de secuencias polinómicas y conceptos | Patrones no restringidos a las familias actuales |
| I15 | Toma de decisiones | Selección combinatoria bajo presupuesto | Decisiones aprendidas con consecuencias reales |
| I16 | Comprensión conceptual | Adquirir conceptos binarios y transferirlos | Semántica general y lenguaje natural |
| I17 | Simulación mental | Predicción de estados según un modelo suministrado | Adquirir modelos del mundo a partir de experiencias |
| I18 | Atención | Asignación óptima de un presupuesto de observación | Atención contextual aprendida |
| I19 | Percepción | Geometría de imágenes binarias de 8x8 | Percepción multimodal aprendida |
| I20 | Memoria | Checkpoints RVPC2, recuperación, controles de integridad y rollback | Consolidación y olvido adaptativos a escala |

Las rutas de I.1 son herramientas nativas exactas en XI, no veinte habilidades adquiridas. La adquisición demostrada se limita al banco de conceptos y al conocimiento de preferencias de C0. La composición de concepto, lógica y planificación utiliza una política de riesgo explícita proporcionada por el usuario.

## Evidencia confirmada I.1

GitHub Actions 48804192474, commit bc7a814bd1f47fa3b4075d36ddee07e56b02aba6: 1.544 comprobaciones; 6 conceptos adquiridos con 384 entradas reservadas de promoción; otras 192 entradas de transferencia disjuntas; 16 composiciones; regresiones C0 y A1 aprobadas. Ver los registros y artefactos de dicha ejecución.

## I-Q: aprendizaje variacional por semillas

Nuevo módulo experimental `quantum_i.xi`: ocho características, cuatro parámetros generativos compartidos y sesgo, con hasta ocho residuales habilitados por errores del entrenamiento. La semilla genera los signos de las conexiones. Parte de parámetros en cero y aplica actualización por gradiente de margen.

La ruta cuántica obtiene la activación y su derivada a partir de observables globales de un registro GHZ virtual de ocho cúbits y una rotación dependiente de los parámetros. La ruta analítica calcula exactamente la misma función. Esto no aporta una separación matemática respecto del control clásico; se mide la ejecución y el aprendizaje real, no se presupone ventaja cuántica.

`skills_iq.py` usa el mismo archivo SQLite del laboratorio y bancos experimentales RVPC2 independientes por concepto, con hash de fuentes, recuperación, reintentos y promoción solo si mejora respecto de su estado frío y supera los exámenes reservados. La composición llama a los operadores nativos de I.1. No sustituye la inteligencia de U02 ni integra de forma automática todos los bancos. `verify_skills_iq.py` compara ambas rutas desde cero en tres conceptos sintéticos, mide transferencia, expansión y rechazo de un problema XOR fuera de su capacidad. Los resultados efectivos deben consultarse en CI.

## Reproducción

Dependencias fijadas por los workflows de I.1 e I-Q. Desde la raíz de BBY-Q con las dependencias disponibles:

```sh
bash deps/reverse-pc/scripts/build-xi-session.sh deps/mundo-x deps/reverse-pc/build
python3 integration/genesis_skills/verify_skills_i.py
python3 integration/genesis_skills/verify_skills_iq.py
```

La interfaz CLI de ambos módulos se documenta mediante --help. Utilizar una base de laboratorio independiente. Los datos de entrenamiento de esta entrega son sintéticos propios, sin salidas de proveedores externos. Todavía no está validada la integración en el Linux REVERSE de X, no hay aprendizaje automático de OpenCode, no hay integración del Laplace ni QRAM de Prime y no se demuestra ventaja cuántica. Los límites pequeños son del laboratorio; no deben convertirse en límites permanentes de la arquitectura.

## I-Q: segunda calificación numérica (11 diciembre 2026)

Ejecución 48807577987, commit e7e432474539e90ee0ca03fc02c135f0b22339cd: 59/192 antes de entrenar, 192/192 en la promoción, 288/288 en una transferencia adicional. Tres conceptos, 288 ejemplos únicos y 4.608 presentaciones por ruta. Dos conceptos necesitaron residuales. Seis composiciones con lógica y planificación; XOR no representable rechazado. Se recuperaron los bancos tras reinicio.

La prueba estricta original de igualdad numérica con tolerancia 1e-8 **sigue sin superarse**: desviación máxima de pesos 5.504845216330878e-7; desviación de scores 3.8755137010682006e-7. Auditoría directa de 129 ángulos: error absoluto máximo 2.220446049250313e-16 en los observables auditados. La causa de la divergencia acumulada no se ha aislado. Se añadió un criterio distinto de equivalencia funcional (tolerancia absoluta 1e-5, trayectoria discreta y predicciones idénticas); está aprobado, no equivale a corregir el error ni a probar una ventaja cuántica. Los datos y la arquitectura de entrenamiento no se cambiaron para ocultar la discrepancia.

## I.2: adquisición de modelos ejecutables por experiencia

`induce_i2.xi` busca expresiones dentro de una gramática común de 42.056 candidatos (cuatro características, cuatro constantes, nueve operadores y hasta dos operaciones binarias asociadas a la izquierda). El aprendiz no recibe una fórmula específica para cada familia: recibe observaciones y consecuencias. XI busca la primera expresión consistente en orden de complejidad. Solo se publica si mejora frente al estado frío y supera un examen reservado. No se afirma unicidad de la hipótesis ni síntesis de programas arbitrarios.

Se añade aprendizaje empírico de probabilidades condicionales (cuatro contextos y conteos Bernoulli, suavizado Beta(1,1)), sin suministrar al alumno una tabla de probabilidades objetivo. Se conserva un banco RVPC2 compartido con hasta 64 modelos, diccionario, procedencia, recibos idempotentes e identidad de fuentes/runtime. Los casos de transferencia se evalúan después de publicar y no actualizan el banco. Las observaciones incompletas o una regla fuera de la gramática deben rechazarse sin borrar modelos previos.

`verify_skills_i2.py` incluye una microtarea aprendida diferente para cada familia:

| Familia | Microtarea operativa de adquisición |
|---|---|
| I01 Lógica | Función de implicación aprendida; aplicación como premisa |
| I02 Abstracción | Distancia invariante a traslación |
| I03 Causalidad | Predicción de intervenciones en un entorno sintético controlado |
| I04 Probabilidad | Probabilidades estimadas desde resultados observados |
| I05 Espacio | Aprendizaje de dos coordenadas de una transformación |
| I06 Tiempo | Duraciones inferidas y planificación temporal |
| I07 Matemáticas | Expresión aritmética de dos operaciones |
| I08 Pensamiento crítico | Detección aprendida de desacuerdos y manejo de contradicciones |
| I09 Sistemas | Modelo de transición de dos variables y evolución conjunta |
| I10 Estrategia | Costes aprendidos y planificación |
| I11 Pensamiento lateral | Modelo alternativo de costes y replanteamiento ante obstáculo |
| I12 Creatividad | Síntesis de una composición de operaciones no entregada como fórmula |
| I13 Resolución | Composición de modelos de riesgo/coste y planificación |
| I14 Patrones | Recurrencia aprendida y predicción |
| I15 Decisiones | Utilidad aprendida y selección bajo restricción |
| I16 Conceptos | Concepto lógico compuesto adquirido |
| I17 Simulación | Aprendizaje de dinámica y predicción multietapa |
| I18 Atención | Relevancia aprendida, asignación de presupuesto |
| I19 Percepción | Clasificación aprendida sobre características de imágenes binarias |
| I20 Memoria | Distancia de recuperación aprendida y conservación de modelos previos |

Las tareas son sintéticas y supervisadas, con políticas de composición suministradas explícitamente. I.2 utiliza inducción simbólica clásica nativa en XI; I-Q es una ruta neuronal cuántica virtual complementaria, no una implementación neuronal cuántica de las 20 habilidades. No demuestra creatividad general, causalidad fuera del experimento, percepción multimodal, dominio general ni aprendizaje autónomo continuo. Una función aprendida que pasa su examen no equivale a dominar toda la familia.

Reproducción: `python3 integration/genesis_skills/verify_skills_i2.py`, con el mismo runtime fijado. El workflow `genesis-skills-i2.yml` genera evidencia estructurada en `build/genesis/skills-i2-evidence.json`. La aceptación debe basarse en los resultados reales de CI, no en el número de filas de esta tabla.

## Evidencia confirmada I.2

[CI 48808896671](https://github.com/guadalupejuan001-code/BBY-Q/actions/runs/48808896671), commit `c13a0dab1bd120f6bd4bbc90483f9703f09e176e`: aprobada. Veinte microtareas cognitivas examinadas, 23 modelos adquiridos (22 expresiones y un modelo de probabilidades), 1.184 ejemplos de entrenamiento de modelos promovidos, 704/704 predicciones reservadas de expresiones, 704/704 en transferencia adicional y 88 comprobaciones de aplicación. El modelo probabilístico obtuvo Brier 0,1623053633 en promoción y 0,1255406574 en transferencia (referencia fría 0,25); no se contabiliza como clasificación exacta. Se verificó recuperación con nueva evidencia tras rechazar una hipótesis, rechazo fuera de la gramática, preservación de los modelos anteriores y restauración RVPC2. La primera ejecución 48808589218 falló en el examinador por un argumento omitido; el commit de corrección solo modifica el valor predeterminado del generador de casos, no el motor ni las condiciones de aprobación. Los resultados no significan dominio general de las veinte habilidades.
