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
