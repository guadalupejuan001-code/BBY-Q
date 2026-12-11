# BBY Q — QNC Q1.1: red neuronal generativa con lectura cuántica virtual

Base Q0: 9c659a0a6720f6d8995bd4c662fc7a62b9467a59. No sustituye Genesis, U02, C1, QMemory, VQC3 o QRL3. No fusionar automáticamente. El destino es Linux de REVERSE; esta campaña se ejecuta en Linux x86-64 de CI.

## Modelo experimental
Dos unidades ocultas no lineales, cada una con 32 entradas, y salida lineal fija de peso 1/2. La referencia densa aprende 64 pesos float64. La red generativa aprende 8 parámetros float64 y conserva una semilla de 64 bits. La regla de generación fija un signo mediante un LCG reproducible y un grupo por cada conexión. En cada muestra, XI proyecta directamente las entradas a 8 agregados: no materializa un vector de 64 pesos. SGD modifica los 8 parámetros generativos; modificar uno cambia 8 conexiones lógicas.

Para cada unidad se calcula phi = sum(x_i * sign_i * theta_grupo). La ruta cuántica prepara un registro GHZ de ocho cúbits virtuales conectados, aplica RY(phi) en el primer cúbit y mide los observables globales -Z_0 X_1 ... X_7 y X_0 ... X_7. Bajo la convención estándar de RY producen sin(phi) y cos(phi), respectivamente: salida y derivada exactas. Se verifica esta equivalencia antes de entrenar. Los dos registros se reutilizan secuencialmente; no son 16 cúbits simultáneos ni 1024. El circuito es eficientemente simulable de forma clásica. Los observables son expectativas ideales del simulador, no disparos de hardware.

## Controles y métricas
- XI densa, XI por semillas analítica, XI cuántica virtual por semillas.
- Dos controles C++ -O3 -march=native con la misma arquitectura y el mismo SGD. El comparador clásico puede precalcular signos; la medición del tiempo de C++ excluye E/S y construcción. La medición nativa informa ejecución de lotes, tiempo de staging de datos, CPU y RAM del runtime; no son mediciones equivalentes de extremo a extremo.
- 3 semillas, 2 familias de problemas: objetivos de la familia generativa conocida y objetivos con pesos densos independientes. No extrapolar un beneficio de la primera familia a datos arbitrarios.
- 1024 ejemplos de entrenamiento y 128 reservados por caso; reportes en 64, 256 y 1024 actualizaciones. Las entradas reservadas no intervienen en SGD. Los pasos de aprendizaje son prefijados (.8 semillas y 6.4 densa para compensar agrupamiento de 8 conexiones); no se afirma optimización universal de hiperparámetros.
- Comparación independiente de los pesos y error reservado entre XI y C++, y de ruta cuántica con su equivalente analítico. Recuperación de checkpoint en proceso nuevo después de limpiar los datos del conjunto.
- Verificación de los ocho estabilizadores independientes de GHZ; composición de 32 rotaciones del mismo eje en una, conservando los observables. Esta composición es una identidad matemática implementada en la nueva ruta, **no** la integración del módulo Laplace de Prime.
- Medir parámetros, semilla y archivo RVPC2 completo por separado; no atribuir el ahorro teórico de pesos a toda la memoria del proceso.

## Reproducir
Las dependencias exactas están fijadas en .github/workflows/genesis-qnc-q1.yml. Desde la raíz del repositorio BBY-Q, con deps/reverse-pc y deps/mundo-x disponibles en las revisiones fijadas:

```sh
bash deps/reverse-pc/scripts/build-xi-session.sh deps/mundo-x deps/reverse-pc/build
python3 integration/genesis_qnc/verify_q1.py
```

Resultado esperado como artefacto de CI: build/genesis-qnc/q1-evidence.json. Una CI verde establece ejecución, consistencia y persistencia para este problema sintético; no exige ni prueba una mejora sobre el control clásico optimizado. Q1.1 es una primera prueba neuronal, no IA conversacional. No se han integrado aún Laplace original, QRAM de Prime, excepciones de pesos, Observer ni datos reales de OpenCode. La compacidad generativa no constituye ventaja cuántica. La siguiente fase debe someter una representación con excepciones entrenables a pruebas de transferencia y costes de Linux real.
