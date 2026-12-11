# Genesis A1 — primer incremento lingüístico nativo
A1.1 amplía el observador A0. Es un experimento acotado de asociaciones léxicas supervisadas y generación C1; no es conversación general ni aprendizaje autónomo del lenguaje.
 
## Datos y autorización
1. Exportar A0 a JSONL mediante observer.mjs export. Revisar localmente los registros y verificar derechos para usar el contenido como entrenamiento. No enviar secretos ni conversaciones privadas al corpus.
2. Crear un manifiesto JSON con los identificadores SHA-256 de los pares revisados de usuario/respuesta de una misma sesión, una etiqueta semántica corta en ASCII y exámenes reservados escritos independientemente. Ejemplo de forma (reemplazar los identificadores):
```json
{
  "schema": "genesis-a1-review-v1",
  "approved": true,
  "training_rights_confirmed": true,
  "examples": [
    {"label": "compile", "prompt_id": "ID_REAL_1", "answer_id": "ID_REAL_2"},
    {"label": "compile", "prompt_id": "ID_REAL_3", "answer_id": "ID_REAL_4"}
  ],
  "holdout": [
    {"prompt": "compilar este código", "label": "compile"},
    {"prompt": "hola mundo", "label": null}
  ]
}
```
Cada clase necesita evidencia de al menos dos expresiones diferentes con dos palabras discriminativas compartidas, y una respuesta aprobada consistente. El valor true debe corresponder a una revisión real. A1.1 no extrae automáticamente etiquetas, no mezcla respuestas distintas para una misma clase y no entrena con cada turno sin revisión.
 
## Linux: preparar el runtime y usar el laboratorio
Reutilizar BBY Q y el runtime original de REVERSE-PC, con las revisiones fijadas en .github/workflows/genesis-language.yml. Los comandos se ejecutan desde la raíz del repositorio.
```sh
bash deps/reverse-pc/scripts/build-xi-session.sh deps/mundo-x deps/reverse-pc/build
python3 integration/sequence2/build.py
mkdir -p build/dialogue
deps/reverse-pc/build/reverse_pc init build/dialogue/seed.rvp
```
Para la primera prueba utilizar una base de laboratorio nueva, explícita, sin reemplazar una base personal existente:
```sh
umask 077
mkdir -p "$HOME/.local/state/bbyq-genesis"
python3 -c 'import sqlite3,sys;sqlite3.connect(sys.argv[1]).close()' "$HOME/.local/state/bbyq-genesis/language-lab.sqlite"
python3 integration/genesis/language.py --database "$HOME/.local/state/bbyq-genesis/language-lab.sqlite" learn --export /ruta/review.jsonl --review /ruta/approved.json --batch primera
python3 integration/genesis/language.py --database "$HOME/.local/state/bbyq-genesis/language-lab.sqlite" chat "compilar este código"
```
La interfaz CLI también puede recibir una copia de la base personal U02 para estudiar coexistencia. No desplegar sobre la base personal activa hasta verificar las regresiones originales y la integración. No se añade todavía el nuevo banco a la ruta normal de chat de Android/U02.
 
## Qué aprende realmente
- El código XI associations.xi conserva frecuencias de documento por clase y token dentro de un snapshot RVPC2. Aprende contando ejemplos distintos; los votos se calculan en XI. Una palabra cuenta solamente si aparece en al menos dos ejemplos de una única clase. Se exigen dos señales y ninguna señal de una clase rival; se abstiene ante evidencia insuficiente o ambigua.
- El lector C1 nativo de la PR #111 entrena la respuesta de la clase con c1_train y la reconstruye con c1_next. Se conserva su vocabulario y hash exacto. La salida es una expresión supervisada aprendida; no es prosa libre ni razonamiento general. No usar la coincidencia de una respuesta como prueba de comprensión.
- Python solo prepara tokens, coordina sesiones, revisiones, hashes, exámenes y persistencia. No decide la clase ni escoge la secuencia de salida. SQLite publica el snapshot, diccionario, procedencia, readouts y recibo en una transacción. Una consulta usa una copia; ningún parámetro se modifica. Una lección nueva debe preservar todos los exámenes anteriores. No reescribir los checkpoints históricos.
- Cada nuevo banco tiene identidad de código vinculada a sus fuentes. Las clases se agregan hasta los límites explícitos (32 clases, 4096 palabras). No se reemplaza una clase ya aprendida por otra respuesta incompatible.
 
## Validación
El workflow Genesis A1 compila el runtime real fijado, prepara el lector original y ejecuta language_test.py con conversaciones de fixture de dos profesores ficticios. Los resultados se guardan como JSON. Distinguir fixtures de sesiones reales, entrenamiento de transferencia y capacidades de generación supervisada de conversación abierta.
 
Cierre pendiente de A1: validar datos A0 reales, cobertura de variantes independientes y regresiones U02; aprender expresiones diferentes dentro de la misma intención, contexto multivuelta, composición de respuestas nuevas y adquisición de reglas condición/acción/consecuencia. La extracción automática de esas reglas no está implementada. No hay entrenamiento en segundo plano ni conexión física con el dispositivo.
