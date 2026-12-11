# Genesis A0 — API de experiencias (prototipo)
Requisitos: Linux, Node.js 24 recomendado (node:sqlite); OpenCode V1 o candidato V2 (seleccionar un solo adaptador). Verificar la versión instalada con opencode --version. No se necesita otra VM.
Solo usar proyectos y sesiones autorizados, sin secretos, y comprobar los derechos de uso/entrenamiento del proveedor. El filtro heurístico no protege contra todas las credenciales. Los registros son locales, no subirlos a Git, y deben revisarse antes de entrenar. Para aislamiento frente a un agente hostil se requiere una cuenta de sistema separada; el mismo usuario puede leer sus propios archivos.
 
## API
Desde el checkout de BBY Q:
```sh
umask 077
mkdir -p "$HOME/.local/state/bbyq-genesis"
openssl rand -hex 32 > "$HOME/.local/state/bbyq-genesis/token"
node integration/genesis/observer.mjs serve "$HOME/.local/state/bbyq-genesis/events.sqlite" "$HOME/.local/state/bbyq-genesis/token"
```
Escucha solo en 127.0.0.1:8765. POST /v1/experience y GET /v1/status requieren Authorization: Bearer. No existe endpoint de ejecución. El adaptador manda registros normalizados; no se deben enviar conversaciones sin filtrar a esta API. El estado cuenta registros admitidos, no aprendizajes.
 
## OpenCode V1
En el proyecto de laboratorio, crear .opencode/plugins/bbyq-observer.js con una única línea (sustituir ruta absoluta real):
```js
export { BBYQObserver } from '/ruta/BBY-Q/integration/genesis/opencode-v1.mjs';
```
En la terminal que arrancará OpenCode, dentro de la raíz del worktree autorizado:
```sh
export BBYQ_OBSERVE=1
export BBYQ_OBSERVE_PROJECT="$(pwd -P)"
export BBYQ_OBSERVER_TOKEN_FILE="$HOME/.local/state/bbyq-genesis/token"
opencode
```
Por defecto no observa nada. En modo autorizado admite las nuevas sesiones principales del proyecto; para una sesión existente establecer BBYQ_OBSERVE_SESSIONS con IDs explícitos separados por comas. En cada session.idle o session.status idle relee mensajes durables mediante el SDK V1; omite otros proyectos, subagentes, partes sintéticas, razonamiento privado, adjuntos, tools no admitidas y resultados aún activos. Conserva texto visible y bash/write/edit finalizados, con proveedor/modelo si presentes; exitCode null significa desconocido. No modifica prompts o resultados. Si la API falla, siguiente idle intenta de nuevo; no hay garantía de captura si nunca ocurre otro idle, ni exportación de todo el historial ni de todos los tools.
Para detener la captura, salir de OpenCode y quitar BBYQ_OBSERVE. Para exportar localmente:
```sh
node integration/genesis/observer.mjs export "$HOME/.local/state/bbyq-genesis/events.sqlite" > "$HOME/.local/state/bbyq-genesis/review.jsonl"
node --test integration/genesis/observer.test.mjs
```
Fuentes de API: https://opencode.ai/v1/docs/plugins/ y https://opencode.ai/docs/build/plugins/migrate-v1. V2 tiene un adaptador candidato separado: sus eventos y contratos no son intercambiables. Pruebas con fixtures no demuestran compatibilidad con OpenCode real ni con REVERSE Linux.
 
## Cierre A0
1. Tests del receptor local: autenticación, validación, persistencia y deduplicación.
2. Prueba real en Linux REVERSE con dos proveedores/modelos y una conversación de prueba en cada uno, una compilación y una corrección de error; inspeccionar export local.
3. Confirmar reinicio, ausencia de capturas en otro proyecto y ausencia de secretos de prueba.
4. Adaptar la versión exacta de OpenCode instalada y medir consumo. No marcar A0 completo hasta tener esta evidencia.
 
Ver GENESIS.md para el mandato, siguientes etapas y separación entre experiencia y aprendizaje.

## OpenCode V2 (candidato)
No instalar a la vez los dos plugins. V2 requiere un directorio de plugin, con index.js que reexporta el default de opencode-v2.mjs. Desde el proyecto autorizado:
```sh
mkdir -p .opencode/plugins/bbyq-genesis
```
Contenido de .opencode/plugins/bbyq-genesis/index.js (ruta absoluta real):
```js
export { default } from '/ruta/BBY-Q/integration/genesis/opencode-v2.mjs';
```
Configurar las mismas variables que V1, y BBYQ_OBSERVE_SESSIONS con IDs explícitos de sesiones de laboratorio. V2 escucha eventos de finalización de ejecución además de idle, consulta session.get y session.context, y admite únicamente el directorio autorizado y sesiones principales. Se omiten historiales con movimiento de ubicación visible en el contexto. Esta primera versión V2 no admite automáticamente sesiones nuevas: requiere reiniciar con los IDs autorizados. No captura todo el historial tras compactación ni mensajes perdidos antes de la siguiente señal de finalización. El contrato exacto de eventos debe comprobarse en la versión instalada; fixtures no equivalen a ejecución del binario real. No se garantiza que todos los nombres de herramientas de V2 coincidan con V1.
 
## Prueba manual en REVERSE Linux
En un repositorio de prueba sin datos privados ni credenciales, con permiso de uso del proveedor, usar dos modelos autorizados y pedir a cada uno crear un programa C pequeño, compilarlo, provocar un error de compilación y corregirlo, ejecutar el resultado y explicarlo en español. Consultar el estado sin imprimir el token (comando en una terminal de confianza):
```sh
node -e 'const fs=require("node:fs");const t=fs.readFileSync(process.argv[1],"utf8").trim();fetch("http://127.0.0.1:8765/v1/status",{headers:{authorization:"Bearer "+t}}).then(r=>r.json()).then(console.log)' "$HOME/.local/state/bbyq-genesis/token"
```
Exportar localmente con el comando anterior. Verificar IDs de los dos modelos, texto de usuario/asistente, acción, error y corrección. Reiniciar el receptor, reimportar una sesión y comprobar que los contadores no aumentan por registros idénticos. Abrir otro proyecto y comprobar ausencia de captura. Documentar versión exacta de OpenCode y Node, arquitectura y uso de recursos, sin publicar conversaciones ni secretos. Los datos son evidencia para futura evaluación; no se entrenan pesos ni se conceden habilidades.
