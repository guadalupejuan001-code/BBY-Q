# BBY Q — QNC-Q0: semilla neuronal y separación de consultas
Base preservada: Genesis A1, commit 42e62b3e7667291886dee628528dc3bc77b00faf.
Este experimento es una neurona de paridad con n parámetros binarios aprendidos, no una red neuronal general, no un nuevo modelo de lenguaje y no una reivindicación de primacía histórica.
 
## Contrato matemático
El profesor elige una semilla s de n bits. Su regla promete f_s(x)=s·x mod 2. La semilla aprendida es exactamente el vector de parámetros w=s, empaquetado en n/8 bytes; permite calcular 2^n entradas posibles de esta familia sin almacenar una tabla. No permite representar funciones arbitrarias de 2^n bits con n bits.
La ruta clásica recibe un bit por llamada a f_s, incluso si adapta cada consulta a las anteriores. Un árbol de decisiones de q consultas distingue a lo sumo 2^q de las 2^n semillas. Para acertar siempre requiere n consultas; para una semilla uniforme independiente la probabilidad media de recuperación exacta con q<n es como máximo 2^(q-n). La ruta clásica de referencia alcanza el límite usando vectores unitarios; el oráculo acepta vectores dispersos para que esa ruta no pague un escaneo artificial de n bits por consulta.
La ruta coherente usa H^n U_s H^n |0^n>, con U_s|x>=(-1)^(s·x)|x>. El resultado exacto es |s>. Es la separación de consultas de Bernstein–Vazirani, conocida previamente (https://quantum.cloud.ibm.com/learning/en/courses/fundamentals-of-quantum-algorithms/quantum-query-algorithms/deutsch-jozsa-algorithm). Una invocación coherente ejecuta internamente tantas Z como bits activos del profesor. No equivale a una llamada gratuita, ni a una consulta ordinaria a una API de OpenCode. Este circuito no requiere entrelazamiento.
 
## Implementación
- ai/xi/genesis_qnc/teacher.xi: oráculo de fase y oráculo de valor con contadores separados. El secreto reside en memoria del profesor; el código fijo del estudiante no lo lee directamente. La separación es un contrato lógico, no una frontera de seguridad del intérprete.
- ai/xi/genesis_qnc/seed_neuron.xi: puertas H reales del runtime, llamada al oráculo de fase, lectura ideal de estados base mediante fexpect con verificación de |Z|=1 y empaquetado nativo del parámetro aprendido; ruta clásica óptima y evaluación nativa de la semilla. No se mide un dispositivo físico ni se utilizan los valores de expectativas de estados indeterminados como si fueran una medición de un disparo.
- integration/genesis_qnc/verify_q0.py: genera semillas de evaluación reproducibles, sin suministrarlas al código del aprendiz; verifica 16, 64, 256 y 1024 bits con tres casos por ancho; 32 entradas reservadas por caso para ambas rutas, control sin oráculo, restauración RVPC2 después de borrar la semilla original del profesor. Guarda CPU, wall, RSS, qubits virtuales activos, tamaño del payload, del checkpoint y de la semilla; la preparación del profesor no se cronometra, pero sí las puertas que materializan su oráculo dentro del aprendizaje.
 
## Ejecutar en Linux
Revisiones de dependencias fijadas por .github/workflows/genesis-qnc.yml. Desde la raíz, con deps/reverse-pc y deps/mundo-x ya recuperados:
```sh
bash deps/reverse-pc/scripts/build-xi-session.sh deps/mundo-x deps/reverse-pc/build
python3 integration/genesis_qnc/verify_q0.py
```
Evidencia: build/genesis-qnc/q0-evidence.json.
 
## Qué se puede demostrar
Si CI confirma recuperación, contadores y entradas nuevas, se demuestra la separación de consultas del modelo de oráculo en la ejecución simulada de XI. El tiempo de pared y CPU son métricas separadas: el simulador clásico puede ser más lento y el oráculo es construible con conocimiento del secreto. Un método clásico de caja blanca que conoce esa implementación puede recuperar el secreto directamente. No se demuestra ventaja computacional cuántica física, una ventaja sobre todos los métodos clásicos, aceleración de aprendizaje con datos clásicos ordinarios ni que BBY Q ya sea una IA cuántica general. Una semilla determinista corta conocida por el aprendiz tampoco tendría el mismo límite de información.
 
## Siguiente hipótesis neuronal
Extender la regla generativa a pesos reales entrenables con circuitos parametrizados; contrastar la mejora en ejemplos y tiempo de pared contra una red clásica con igual parametrización y contra la simulación analítica equivalente. Usar los mismos datos permitidos, separaciones reservadas y semillas, incluir coste de carga/representación, medir memoria total. No promover Q0 a Genesis A1 de producción: OpenCode no proporciona un oráculo coherente.
