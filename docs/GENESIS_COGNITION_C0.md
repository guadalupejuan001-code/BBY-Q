# Genesis C0 — laboratorio cognitivo de Linux
Base: Q1.2 (17266cfd6b6302145f9fdec86db40dc1bdf76c5b).
Se preservan A0, A1, Q0, Q1.1, Q1.2, U02, w4U, QdU y los checkpoints originales. No fusionar automáticamente. El nuevo banco C0 usa RVPC2; no se conecta todavía con las redes QNC ni con las políticas QRL3 originales.

## Primer ciclo integral
Objetivo: inferir una función desconocida de dos enteros a partir de observaciones, elegir experimentos y producir un programa Linux cuya salida pueda verificarse.
- Razonamiento XI: inferencia de escala y sesgo mediante diferencias exactas; comprueba todas las observaciones para cada hipótesis, distingue hipótesis compatibles y familias subdeterminadas. No consulta las etiquetas reservadas.
- Investigación XI: elige una entrada que separa la hipótesis preferida de una rival, recibe la consecuencia y vuelve a inferir. Las entradas disponibles se suministran sin etiquetas al motor; el anfitrión tiene una tabla experimental del laboratorio. No hay acceso a documentación web arbitraria.
- Ingeniería: la hipótesis nativa es un AST tipado; la capa anfitriona lo baja a un programa C de una gramática cerrada, invoca GCC real y ejecuta el binario en un directorio temporal. Las pruebas de salida se realizan fuera del aprendiz. No se ejecutan comandos arbitrarios ni código capturado de OpenCode.
- Metacognición: cuenta predicciones refutadas; solo una hipótesis única puede recibir feedback de la prueba compilada. El contador de éxitos y fallos por familia modifica la prioridad (2*éxitos - fallos); el aprendizaje persiste en RVPC2 y se comprueba comparando una entidad fría con otra entrenada. No se afirma que la búsqueda exhaustiva sea más rápida: se mide la preferencia inicial, no el coste asintótico.
- Lenguaje: C0 conserva el historial y puede explicar un episodio con una plantilla basada en evidencia real. /v1/chat usa el aprendizaje C1/XI de Genesis A1 existente; sigue siendo lenguaje supervisado y limitado.
- Autonomía: ciclo automático dentro de un objetivo tipado y un conjunto finito de experimentos. No se permite ejecutar una shell libre; no es un agente general, ni aprende automáticamente de GPT/Fable.

La gramática acotada permite y = k*f(a,b)+b, con k entero no nulo en [-16,16], sesgo entero [-128,128], y f de una de siete familias: suma, diferencia, producto, distancia absoluta, mínimo, máximo, suma de cuadrados. Las entradas están acotadas a [-20,20]; se admiten hasta 32 observaciones iniciales, 32 experimentos y 64 entradas de examen separadas. Estos son límites explícitos de C0, no el diseño final de BBY Q. La representación del AST y la generación de código no son una red neuronal, ni se atribuye una ventaja cuántica.

## Instalación en un laboratorio Linux
Dependencias originales fijadas en .github/workflows/genesis-cognition.yml.
Desde la raíz del repositorio, con deps/reverse-pc y deps/mundo-x disponibles en los commits fijados:
```sh
bash deps/reverse-pc/scripts/build-xi-session.sh deps/mundo-x deps/reverse-pc/build
python3 integration/sequence2/build.py
mkdir -p build/dialogue
deps/reverse-pc/build/reverse_pc init build/dialogue/seed.rvp
python3 integration/genesis_cognition/verify_cognition.py
```
El artefacto de CI se genera en build/genesis/cognition-evidence.json. El corpus de calificación se genera localmente, sin datos de terceros. Pruebas de desarrollo no equivalen a una validación de capacidades abiertas.

Para experimentar, crear una base separada. No reemplazar una base activa. No cambiar las revisiones del runtime de una base existente: se verifican hashes de los binarios y fuentes; una migración explícita será necesaria ante un cambio.
```sh
umask 077
mkdir -p "$HOME/.local/state/bbyq-genesis"
python3 integration/genesis_cognition/cognition.py --database "$HOME/.local/state/bbyq-genesis/cognitive-lab.sqlite" init
```
Ejemplo de tarea, con observaciones, tabla de experimentos y examen separado:
```json
{
  "id": "ejemplo-max",
  "observations": [[0,0,0],[1,1,1]],
  "experiments": [[2,-3,2],[-4,3,3],[5,2,5],[-3,-2,-2]],
  "holdout": [[-8,5,5],[5,-8,5],[-7,-4,-4],[11,2,11],[0,-6,0],[4,0,4]]
}
```
```sh
python3 integration/genesis_cognition/cognition.py --database "$HOME/.local/state/bbyq-genesis/cognitive-lab.sqlite" solve tarea.json
python3 integration/genesis_cognition/cognition.py --database "$HOME/.local/state/bbyq-genesis/cognitive-lab.sqlite" explain ejemplo-max
```
Una tarea puede terminar verified, rejected o insufficient_evidence. El significado de verified es solo superar las pruebas proporcionadas, no una certificación general. No confiar en exámenes suministrados por una fuente sin revisión independiente. Se conserva el código, las observaciones, los resultados y los contadores en recibos; los datos transitorios del motor se limpian antes del snapshot. Los reintentos por ID son idempotentes, con conflicto de datos rechazado.

## API
Puerto 8766, solo loopback, token explícito, proceso de primer plano y una petición a la vez. No utilizar como servicio público. El token debe guardarse fuera del repositorio y de los proyectos observados. No arrancar el agente con privilegios de root ni credenciales de trabajo. La API acepta tareas tipadas, no scripts. El proceso de prueba ejecuta únicamente C generado por la gramática cerrada; no es un sandbox genérico para programas no confiables.
```sh
openssl rand -hex 32 > "$HOME/.local/state/bbyq-genesis/cognition-token"
python3 integration/genesis_cognition/api.py --database "$HOME/.local/state/bbyq-genesis/cognitive-lab.sqlite" --token-file "$HOME/.local/state/bbyq-genesis/cognition-token"
```
GET /v1/status; POST /v1/tasks; GET /v1/episodes/{id}; GET /v1/explain/{id}; POST /v1/chat con {"text":"..."}. Todos requieren Authorization: Bearer. /v1/chat utiliza A1 y requiere su runtime preparado; aprendizaje A1 mediante el manifiesto autorizado existente. Esta nueva API no sustituye el receptor A0 en 8765.

## Siguientes incrementos y requisitos
1. Catálogo expansible de operaciones, compilación de composiciones más amplias, experimentos sobre código real, diagnóstico de fallos y aprendizaje de estrategias transferibles. Aislamiento real del sistema operativo antes de admitir código externo o herramientas libres.
2. Episodios con objetivos abiertos y contexto extenso, aprendizaje de expresiones compuestas, y supervisión con documentación, ejemplos propios y modelos abiertos o autorizados.
3. Incorporar QNC adaptativo como representación aprendida y compararlo con referencias clásicas optimizadas; integrar Laplace/QRAM originales solo con ventajas medidas. Evitar sustituir el núcleo por un LLM.
4. Observer A0 durable y adaptado a la versión exacta de OpenCode, captar contenido visible y acciones autorizadas, no razonamiento interno privado; comprobar derechos del corpus y condiciones del proveedor antes de entrenamiento. Usar pruebas de transferencia con profesores desconectados. Validar dentro del Linux REVERSE del usuario.
