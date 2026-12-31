# FRANKY · Terminal y depurador

La herramienta `terminal` valida módulos MX Sistemas, prueba sus funciones y compila y ejecuta programas de C17 o C++17. La herramienta `debug` prepara una compilación de C o C++ con símbolos y dos detectores de errores durante la ejecución, AddressSanitizer y UndefinedBehaviorSanitizer. Ambas herramientas utilizan el plan del coordinador FRANKY, el cronómetro de la mano asignada y los eventos NDJSON de la interfaz.

## Permiso de ejecución y alcance

**Usar solo con código local de confianza.** El usuario debe autorizar expresamente la compilación y ejecución con `--allow-exec`. El archivo de plan no puede habilitar ese permiso. Esta versión admite una unidad de compilación de 1 byte a 4 MiB con extensión `.c`, `.cpp`, `.cc` o `.cxx` y bibliotecas estándar del sistema. Se requiere GCC/G++ con las opciones empleadas y, para depurar, las bibliotecas ASan y UBSan de GCC. Probado con GCC 14.2 en Linux x86-64.

FRANKY prepara la copia en un directorio temporal por tarea, elige las opciones de compilación y captura por separado stdout y stderr. El usuario no introduce órdenes de shell. El código se ejecuta con los permisos disponibles para FRANKY. Los límites de ejecución y el directorio privado no aíslan código hostil. Para inspeccionar programas desconocidos se requeriría aislamiento adicional del sistema. Los diagnósticos instrumentados cubren las rutas que las pruebas efectivamente ejecutan. El depurador de esta versión ofrece diagnóstico tras la ejecución. Quedan fuera de su alcance el control interactivo de otros procesos, los puntos de interrupción y la inspección manual paso a paso.

## Validar y probar MX Sistemas

FRANKY busca el compilador `mxc` junto a su propio ejecutable. Para comprobar una función de Mundo X, guarda este ejemplo como `sumar.mx` en el directorio de trabajo.

```text
backend system;
fn suma(a: u64, b: u64) -> u64 { return a + b; }
```

El plan JSON correspondiente puede comprobar el módulo y evaluar una función.

```json
{"tasks":[
  {"tool":"terminal","action":"check","source":"sumar.mx"},
  {"tool":"terminal","action":"test","source":"sumar.mx","entry":"suma","args":[40,2],"expected_value":"42"}
]}
```

Para `.mx` se acepta un archivo de texto de hasta 1 MiB. La acción predeterminada `check` comprueba el módulo con el compilador incluido. La acción `test` ejecuta también la función `entry` a través del intérprete MXIR, con 64 KiB de memoria lógica y un presupuesto de 10 millones de pasos. Se admiten hasta 16 argumentos enteros en el intervalo de 0 a 2⁶³−1. Para preservar el rango completo de salida u64, tanto el valor opcional `expected_value` como el resultado `value` se expresan como cadenas decimales canónicas. Por ejemplo, el máximo es `"18446744073709551615"`. Las fases son `mx_check` y `mx_test`. El resultado incluye `check`, `test` si procede, `value` y `value_matches` cuando se compara una respuesta. Un desacuerdo produce el fallo `assert_value`. Esta ruta no genera un archivo ELF en el proyecto.

## Ejemplo de misión en C

Guarda un programa de prueba en `laboratorio/suma.c`.

```c
#include <stdio.h>
int main(void) {
    printf("%d\n", 6 * 7);
    return 0;
}
```

Usa un plan con dos tareas independientes.

```json
{
  "tasks": [
    {"tool":"terminal","action":"test","source":"suma.c","destination":"suma.elf","expected_stdout":"42\n","timeout_ms":15000},
    {"tool":"debug","source":"suma.c","expected_stdout":"42\n"}
  ]
}
```

Con la autorización del cuerpo de FRANKY ya configurada, ejecuta `bin/franky-mx run laboratorio plan.json --allow-exec`.

| Campo | Comportamiento |
|---|---|
| `tool` | `terminal` o `debug`. |
| `source` | Nombre de archivo regular del directorio del proyecto. El motor usa una copia privada de los bytes leídos. |
| `action` | En terminal, `build` compila y enlaza por defecto. `test` también ejecuta el programa sin argumentos. En debug se usa siempre `test`. |
| `destination` | Opcional para terminal. Publica el ELF64 verificado solo después de pasar las comprobaciones, en un archivo nuevo y sin permisos de ejecución. El programa de prueba se ejecuta desde el temporal. |
| `expected_stdout` | Opcional durante `test`. Comparación exacta de la salida, incluidos saltos de línea, hasta 32 KiB. La verificación falla ante una salida truncada. |
| `timeout_ms` | De 100 a 60 000 ms en total para compilar y ejecutar. Valor predeterminado de 15 000 ms. |

## Integración visual

Usar los eventos de fase para cambiar el indicador de la burbuja. Las fases posibles son `read_source`, `compile` o `compile_instrumented`, `run_tests` o `instrumented_test`, `analyze_diagnostics` y `publish_elf`.

En los eventos finales revisa también `result` cuando la tarea falla. Los campos `compile` y `test`, cuando existen, incluyen `code`, `signal`, `timed_out`, `truncated`, `wall_us`, `cpu_us`, `max_rss_kib`, `stdout` y `stderr`. Las dos salidas se recortan a 32 KiB cada una antes del saneamiento UTF-8. Preséntalas como texto plano. El proyecto puede conservar la huella `source_sha256` para detectar si el código cambió desde el diagnóstico y la huella `elf_sha256` para verificar el artefacto.

Cada elemento de `diagnostics` identifica el origen en `origin` (compiler, asan o ubsan), gravedad en `severity` y explicación en `message`. Cuando el compilador puede ubicar el error, aparecen `file`, `line` y opcionalmente `column`. Estas posiciones empiezan en uno y las columnas del compilador cuentan bytes. Los elementos de `frames` incluyen el índice de pila, el texto de la traza y su ubicación en el fuente cuando la simbolización está disponible. Si `diagnostic_limit` es verdadero, la interfaz debe advertir que los detalles estructurados están recortados. Se muestran hasta 48 diagnósticos y 24 marcos. Si no se puede simbolizar, conservar el mensaje original de stderr.

Una salida distinta de cero, un fallo de señal, un error del compilador, un tiempo agotado o el incumplimiento de la salida esperada bloquean las tareas dependientes. `failed_stage` identifica `compile`, `test` o `assert_stdout` cuando se dispone de ese detalle.

La ejecución normal utiliza un límite de espacio de direcciones de 512 MiB y la compilación de 1024 MiB. ASan requiere un espacio virtual grande para su mapa de memoria. En esa modalidad se desactiva el límite de espacio de direcciones y se configura el umbral de RSS de ASan de 512 MiB. Es una comprobación periódica del detector, sin garantía de tope instantáneo. Se desactiva la detección de fugas de memoria en esta configuración.

Pruebas de integración disponibles en `tests/devtools.py`.
