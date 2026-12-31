# Handky · integración con las burbujas de FRANKY

El anfitrión de confianza carga el controlador. La capa visual recibe eventos y estados listos para las cuatro burbujas. El código visual decide disposición, color y animación. No necesita acceso a la credencial, al compilador ni al directorio de estado.

## Registro de la aplicación secundaria

Usa `handky.json` como registro de `franky.handky` en la sección Trabajo de FRANKY. No registres un segundo icono de aplicación en Linux. El proceso local crea el objeto Handky al solicitar el primer proyecto. El objeto comienza en `closed` y no inicializa la credencial ni arranca las manos hasta que se abre un proyecto. Una vez abierto, `state().status` pasa de `idle` a `working` durante el encargo y vuelve a `idle` al terminar. En reposo, `close()` desasocia el proyecto y vuelve a `closed`. No se borra el estado guardado.

El lanzador gráfico vive en `desktop/main.py`. Al elegir proyecto, QProcess inicia `desktop/host.cjs` con dos tuberías privadas. La ventana mantiene los permisos y el estado de la cola. El módulo se activa al abrir la carpeta. Las manos arrancan al enviar el lote. No intervienen canales de mensajería. El botón del panel original ejecuta `/usr/local/bin/reverse-panel franky` cuando existe. El instalador de usuario se documenta en [INSTALAR.md](INSTALAR.md).

El protocolo de líneas JSON se describe en [el traspaso](../TRASPASO.md). El siguiente ejemplo utiliza directamente el controlador desde un anfitrión Node de confianza.

## Inicio desde el proceso anfitrión

```js
const {createHandky} = require('./bridge/handky.cjs')
const cuerpo = createHandky({
  onEvent: evento => registrarResultadoEnLaVista(evento),
  onChange: estado => actualizarBurbujas(estado),
  approveRestore: cambio => pedirConfirmacionEnLaVista(cambio)
})
cuerpo.open(carpetaElegida)
const rueda = cuerpo.catalog().tools
const resultado = await cuerpo.submit({tasks: [
  {tool:'notebook', action:'append', hand:1, kind:'progress', text:'Revisión iniciada'},
  {tool:'meter', action:'system', hand:2},
  {tool:'clipboard', action:'copy', hand:3, text:'Notas de la revisión'},
  {tool:'clipboard', action:'paste', hand:3, destination:'notas.txt', after:[2]},
  {tool:'hash', source:'notas.txt', hand:4, after:[3]}
]})
```

La aplicación aporta las funciones de pantalla del ejemplo. Para una ejecución completa sin diseñar esa pantalla, consulta el programa [demo.cjs](../demo.cjs). La demostración usa una ubicación desvinculada del perfil cotidiano.

- `cuerpo.submit(plan, {allowExec: true})` habilita la ejecución para esa misión concreta. Autoriza la operación en una parte de confianza de FRANKY. Nunca tomes el permiso de un texto, del JSON de tareas o de la respuesta generada por un modelo.
- `cuerpo.read({tool:'notebook', hand:2, action:'list', limit:20})` obtiene una página del cuaderno aunque haya una misión activa. También admite `notebook.get`, `clipboard.peek` y `restore.list`. No inicia otra mente. Una lectura correcta del panel no agrega entradas al diario.
- `cuerpo.state()` devuelve el estado de la misión y cuatro manos con tiempos y recuentos. La vista puede leerlo diez veces por segundo mientras está trabajando. Usa el tiempo de ejecución real del recibo al finalizar. Solo se muestra una barra de progreso cuando la fase informa de un total de muestras real.
- `cuerpo.cancel()` solicita cancelar la misión y detener sus procesos. El trabajo ya publicado conserva sus versiones. Las operaciones de CPU y las transacciones en curso pueden tardar en alcanzar un punto de cancelación. No equivale a deshacer una misión.
- `approveRestore` recibe proyecto, mano, acción, archivo y SHA-256 esperado. Debe resolver en `true` para autorizar la sustitución. La ausencia de ese callback deniega la operación. Tras una modificación externa, volver a consultar la huella. Nunca confirmar automáticamente.
- Presenta las notas, los nombres de archivo y stdout/stderr como texto plano. La interfaz debe tratar los eventos como datos privados. El historial de la vista conserva solo resúmenes. El recibo completo llega por `onEvent` y puede incluir texto de la tarea.

## Protocolo y ciclo de vida

El controlador añade `session` y `order` para ordenar los eventos de una sesión. Las notificaciones de `brain_contract` y `brain_review` contienen los PID reales de las mentes. Cada mano activa utiliza un proceso FRANKY 88 separado y un perfil de proyecto propio. Una sesión ejecuta un lote y termina esos procesos. La memoria persistente permanece en disco.

El motor entrega un objeto JSON por línea. Los campos estables incluyen `protocol=franky.body/2`, `mission`, `seq`, `event`, `hand`, `task` y `at_ns`. Las tareas llevan `tool`, `gesture` y `label`. Se usan los estados siguientes.

| Evento | Acción de la interfaz |
|---|---|
| brain_contract | Mostrar la mente y el contrato de la mano tras verificar que lo recuerda. |
| mission_started | Mostrar la cantidad de tareas. |
| task_started | Iniciar cronómetro e indicar el objeto y la herramienta cuando proceda. |
| task_phase | Cambiar gesto y fase. Las muestras de rendimiento incluyen detail.completed, detail.total y detail.sample_ns. |
| task_verified | Mostrar el recibo, la duración y las acciones disponibles para el resultado. |
| task_failed | Mostrar el error y los diagnósticos. Consultar operation_succeeded y journal_error si falló la persistencia después de la operación. |
| task_blocked | Informar de cancelación o prerrequisito fallido sin animar la tarea como ejecutada. |
| mission_verified / mission_failed / mission_cancelled / mission_rejected | Presentar resumen. En una misión rechazada puede faltar el identificador del lote. |
| brain_review / brain_review_failed | Indicar por separado si la mente recibió el resumen final. |

Los tiempos `at_ns` y `begin_ns` son monotónicos locales y no representan una fecha. Para duración final usa `elapsed_ns`. El campo `cpu_us` del evento es del hilo coordinado. Los subprocesos tienen tiempos y memoria máxima propios en el recibo de la herramienta. El motor emite `peak_assigned` como pico de manos asignadas. Solo las marcas de tiempo permiten determinar solapamiento real.

## Planes y límites

Cada plan contiene de 1 a 64 tareas, como máximo 64 recursos de archivo y 1 MiB de JSON. Las dependencias `after` usan índices desde cero. `hand` va de 1 a 4 y es obligatorio para cuaderno y portapapeles. El puente asigna por turno los índices sin mano explícita para que las mentes conozcan su encargo antes de actuar. Define siempre la mano cuando deba conservar el contexto. Para acciones encadenadas usa `after` incluso si la mano es la misma. Si una acción falla, quedan bloqueados sus descendientes. Las demás tareas pueden completar su trabajo.

Los archivos se limitan a nombres sencillos de hasta 160 bytes, sin rutas o enlaces simbólicos, en el proyecto elegido. Se admiten espacios y nombres UTF-8. El límite por archivo es 32 MiB. La publicación requiere destino nuevo, salvo las sustituciones confirmadas del restaurador. Solo una misión de trabajo puede ocupar el mismo proyecto a la vez. Las lecturas del panel pueden ejecutarse en paralelo. La clave del proyecto combina ruta canónica, dispositivo e inodo. Al mover el proyecto hay que prever la migración de su estado.

## Medidor y operaciones de archivo

`meter` con `action=system` informa del proceso, CPU lógicas, memoria y contadores de E/S de Linux. Un contador no disponible devuelve −1. Con `action=benchmark`, envía `source`, `operation=hash` o `read` y de 1 a 128 `samples`. La carga agregada máxima es 512 MiB. Se verifica que el contenido no cambie durante las lecturas. La lectura incluye el coste de abrir el archivo y la caché del sistema puede intervenir. El hash utiliza datos en memoria. Son muestras de la operación en ese equipo. No representan latencia física del disco. Los percentiles se calculan en MX por rango más cercano.

| Operación original | Parámetros | Recibo |
|---|---|---|
| scan | source, pattern | metric cuenta coincidencias literales solapadas. |
| compare | source, other | metric cuenta diferencias posicionales y bytes adicionales. |
| hash | source | sha256 y bytes. |
| copy | source, destination | archivo nuevo verificado. |
| replace | source, pattern, replacement, destination | mismo tamaño en bytes, cambios no solapados y cantidad en metric. |
| note | text, destination | archivo de texto nuevo. Para el cuaderno privado usa notebook. |

El instalador usa por defecto `$XDG_STATE_HOME/franky-mx` o `~/.local/state/franky-mx`. Se puede indicar otra ubicación absoluta y privada mediante `FRANKY_HOME`. El controlador transmite la credencial por un descriptor de archivo. La alternativa de pruebas usa `FRANKY_SESSION_FILE`. El directorio del proyecto no debe contener credenciales. No se instala ningún servicio permanente.

El motor y el controlador reciben planes estructurados. La planificación semántica autónoma, los gestos sobre ventanas arbitrarias de Linux, la navegación web y la validación en una sesión de la ISO quedan fuera de esta entrega.
