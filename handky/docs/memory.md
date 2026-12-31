# Memoria de FRANKY MX

Cada tarea usa una mano entre 1 y 4. Para mantener la continuidad entre misiones, la interfaz debe enviar `hand` explícitamente. Los cuadernos y los cuatro portapapeles pertenecen al proyecto y a esa mano. Las versiones se comparten entre las manos del mismo proyecto. Los identificadores de las entradas y las versiones son locales al proyecto.

## Qué recibe la interfaz

El resultado de cada operación incluye `ok`, `hand` y `action`. Los eventos de fase de memoria llevan nombres estables. El contenido de una entrada solo debe mostrarse como texto plano. El identificador de la tarea, la misión y el tiempo de ejecución corresponden al evento del motor. `created_ms` es tiempo Unix en milisegundos.

### Cuadernos

| Acción | Solicitud | Resultado |
|---|---|---|
| `append` | `text` de 1 a 16 384 bytes UTF-8. Opcionales `title` hasta 256 bytes y `kind` | `id` y `kind` |
| `list` | Opcionales `query`, `kind`, `limit` y `before` | `entries` en orden descendente y `next_before` si hay más |
| `get` | `id` de la entrada | `entry` con el texto completo de esa mano |

Cada entrada contiene `id`, `mission`, `task`, `created_ms`, `kind`, `title`, `text` y `truncated`. El listado muestra hasta 512 bytes por texto. Si `truncated` está activo, solicitar `get` para leerlo completo. `query` busca una subcadena literal en el título o el cuerpo. Ignora mayúsculas en ASCII. `limit` toma valores de 1 a 100, con 20 por defecto. Para la página siguiente, pasar `next_before` como `before`.

Los tipos que acepta `append` son `knowledge` (por defecto), `progress`, `hypothesis` y `decision`. El tipo `journal` queda reservado a los registros automáticos de actividad. FRANKY conserva la referencia de misión y tarea, la herramienta, el estado y las métricas disponibles. Evita duplicar contenido de archivos, comandos, texto de notas o portapapeles en ese registro. Las lecturas correctas de `notebook.list`, `notebook.get`, `clipboard.peek` y `restore.list` se excluyen del diario automático para que actualizar una burbuja no genere más entradas. Los fallos de esas operaciones sí se registran.

```json
{"tasks":[
  {"tool":"notebook","hand":1,"action":"append","kind":"hypothesis","title":"Latencia de E/S","text":"Comparar las dos corridas con la misma carga."},
  {"tool":"notebook","hand":2,"action":"append","kind":"progress","text":"Se recogió el primer conjunto de medidas."}
]}
```

```json
{"tasks":[{"tool":"notebook","hand":1,"action":"list","query":"Latencia","limit":10}]}
```

Fases disponibles para la interfaz: `notebook_save` y `notebook_read`.

### Portapapeles independiente

| Acción | Solicitud | Efecto |
|---|---|---|
| `copy` | Exactamente uno entre `text` y `source` | Sustituye el contenido de la mano |
| `peek` | Opcional `preview=true` | Lee los metadatos y, para texto directo, una vista previa de 512 bytes si se solicita |
| `paste` | `destination` | Crea un archivo nuevo después de comprobar el contenido guardado |
| `clear` | Sin parámetros extra | Retira el contenido actual de esa mano |

En los textos directos se aplica el límite de 1 MiB al plan JSON completo, incluidas las demás tareas y la codificación. Las copias binarias desde archivos se limitan a 32 MiB. Un portapapeles que contiene cero bytes sigue teniendo un valor. La respuesta con `empty=true` indica que no hay contenido. Una copia devuelve `sha256`, `bytes`, `source` y `created_ms`. No hay acceso al portapapeles del escritorio, a X11 ni a Wayland.

Las siguientes son dos misiones sucesivas del mismo proyecto.

```json
{"tasks":[{"tool":"clipboard","hand":3,"action":"copy","source":"medidas.bin"}]}
```

```json
{"tasks":[{"tool":"clipboard","hand":3,"action":"paste","destination":"muestra.bin"}]}
```

Fases disponibles para la interfaz: `clipboard_copy`, `clipboard_peek`, `clipboard_paste` y `clipboard_clear`.

### Restaurador y versiones

| Acción | Parámetros | Efecto |
|---|---|---|
| `save` | `source` | Almacena la versión actual. Si coincide con la versión seleccionada, reutiliza su identificador |
| `list` | `source` y, opcionalmente, `limit` y `before` | Enumera `versions` con `version`, `sha256`, `bytes`, `created_ms`, `mission`, `hand` y `current_snapshot` |
| `recover` | `source`, `version`, `destination` | Recupera una versión en una copia nueva. Funciona incluso si se eliminó el original |
| `undo` | `source`, `confirm=true` y `expected_sha256` | Vuelve a la versión previa, conservando la edición actual |
| `redo` | Los mismos parámetros de confirmación | Avanza en la secuencia si el contenido vigente sigue intacto |

`current_snapshot` marca la posición del historial guardado. Otra aplicación puede haber editado el archivo desde esa instantánea. Antes de confirmar `undo` o `redo`, la interfaz debe leer el SHA-256 vigente mediante `hash` y solicitar aprobación del usuario. Si el contenido ha cambiado con respecto al valor aprobado, FRANKY rechaza la operación. La respuesta identifica `previous_version`, `version`, `sha256` y `bytes`. Las versiones se numeran en toda la base del proyecto. Usa siempre el identificador de la respuesta, aunque no sea consecutivo.

```json
{"tasks":[{"tool":"restore","hand":4,"action":"save","source":"config.json"}]}
```

```json
{"tasks":[{"tool":"restore","hand":4,"action":"list","source":"config.json"}]}
```

```json
{"tasks":[{"tool":"restore","hand":4,"action":"recover","source":"config.json","version":7,"destination":"config-recuperada.json"}]}
```

Las publicaciones por `Context::publish` registran una instantánea tras crear el archivo. Una edición externa guardada después de deshacer inicia una nueva rama del historial. Las versiones anteriores siguen disponibles mediante `recover`. `undo` sobre una edición externa que aún no se ha guardado exige al menos una instantánea previa.

Fases disponibles: `snapshot`, `list_versions`, `recover_copy`, `verify_current`, `undo` y `redo`. Las nuevas copias atraviesan también las fases de publicación de archivos del motor.

## Límites operativos

- Se usa SQLite 3 en `memory.sqlite3` dentro del directorio privado del proyecto. Se exige propietario local, directorio privado y base sin permisos de grupo ni otros. La memoria persiste en disco sin cifrado adicional. `clear` realiza un borrado lógico. El historial almacena un objeto por SHA-256 y conserva todas las versiones. Planificar espacio para esos datos.
- Al mover o recrear la carpeta del proyecto puede cambiar su identificador de estado. Copiar o respaldar la base de datos de forma consistente con SQLite cuando no se estén ejecutando misiones.
- La restauración en el mismo nombre requiere Linux con `renameat2(RENAME_EXCHANGE)`, un archivo regular propio, escribible, de un solo enlace y sin bits especiales. El intercambio conserva los permisos ordinarios de la versión vigente. La restauración recupera contenido, sin restaurar propietarios, fechas, ACL ni atributos extendidos históricos. En caso de duda usar `recover`.
- El motor comprueba la versión antes del intercambio y verifica los bytes de ambos archivos. Si la operación falla intenta revertir el intercambio. SQLite y el sistema de archivos son recursos separados. Una caída abrupta entre cambios puede dejar el cursor del historial desfasado o un temporal oculto `.franky-restore-*`. Conservar ese temporal, comparar las instantáneas y recuperar la versión elegida en una copia. La ejecución en un directorio con procesos concurrentes hostiles del mismo usuario queda fuera del modelo de protección.
- Las pruebas de `tests/memory.py` abren una nueva instancia para cada misión. Verifican la persistencia, el aislamiento por proyecto y mano, la recuperación, el contenido binario, el historial ramificado y el rechazo de algunas operaciones que provocarían pérdida de datos.
