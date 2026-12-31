# FRANKY Digital Body — Núcleo MX 0.1 (Linux x86-64)

**Prototipo nativo funcional del motor, no aplicación visual terminada.** La estética queda íntegramente para Claude. El código de FRANKY 88 y la ISO RDL no se modificaron. No se publicaron cambios en GitHub.

## Ejecución local inmediata
Distribución Linux x86-64 (Intel/AMD de 64 bits), glibc 2.38 o posterior para el binario incluido (recompilar para una glibc anterior compatible) y OpenSSL 3, con /proc montado; no Android, Wine, QEMU, Node, Python ni JVM al ejecutar. El binario es ELF64 x86-64 PIE. Para otras distribuciones compatibles, recompila desde las fuentes. No es binario i386 de 32 bits ni ARM64.

```sh
cd FRANKY-MX-Nativo-0.1
mkdir -p laboratorio
printf 'Laplace MX Laplace\n' > laboratorio/a.txt
printf 'Laplace MX Reverse\n' > laboratorio/b.txt
printf 'scan\ta.txt\tLaplace\t-\t-\t0\ncompare\ta.txt\tb.txt\t-\t-\t0\nhash\ta.txt\t-\t-\t-\t0\nreplace\ta.txt\tLaplace\tFRANKYX\teditado.txt\t0\nhash\teditado.txt\t-\t-\t-\t8\n' > plan.tsv
./bin/franky-core batch laboratorio plan.tsv | tee mision.jsonl
```

El plan se valida completo antes de ejecutar. Campos separados por tabulador: herramienta, entrada, argumento1, argumento2, salida, máscara de dependencias. Usar `-` para un campo que no aplique. Una fila corresponde a una tarea desde índice cero; una dependencia de la fila 3 es la máscara 8 (1 << 3). Permite hasta 64 tareas y 64 nombres de recurso. Siempre hay un máximo de cuatro hilos de trabajo activos.

| Herramienta | Entrada | Arg1 | Arg2 | Salida | Recibo |
|---|---|---|---|---|---|
| scan | archivo | patrón literal 1–256 bytes | - | - | número de coincidencias solapadas |
| compare | archivo | segundo archivo | - | - | bytes distintos + diferencia de longitud |
| hash | archivo | - | - | - | SHA-256 y cantidad de bytes |
| copy | archivo | - | - | nueva copia | digest y bytes |
| replace | archivo | original 1–256 bytes | reemplazo del mismo tamaño | copia nueva | digest y cantidad de reemplazos no solapados |
| note | - | texto de hasta 1024 bytes | - | nota nueva | digest y bytes |

El piloto solo admite nombres simples, no subdirectorios ni enlaces simbólicos; cada archivo de entrada hasta 32 MiB. Las operaciones no sobrescriben archivos. Se publica una copia verificada, a través de un temporal, de forma atómica sin reemplazo. Si falla la persistencia tras publicar se declara explícitamente el error; no se borra una salida ya publicada. Las lecturas detectan cambios de tamaño y marcas de tiempo durante lectura, no son snapshots inmutables de un sistema de archivos hostil. No se promete aislamiento de malware, protección ante procesos privilegiados o de mismo UID, ni recuperación completa de crashes.

## Compilación
Necesitas GCC/G++ C17/C++17, make, cabeceras y biblioteca de OpenSSL, y Clang o Python3 + libLLVM 19. Python se utiliza para compilar y probar, nunca durante ejecución normal.
```sh
./build.sh --test
```
La copia de referencia de MX se incluye en toolchain. Puedes seleccionar tu revisión compatible con MX_ROOT. El objeto de src/core.mx se genera con el lector y el compilador MX original, no se transpila a C. La versión actual de MX utiliza LLVM para seleccionar instrucciones y emitir x86-64. El adaptador C solo añade servicios del sistema y comprobaciones de referencia: hilos, ficheros, SHA-256, eventos y las interfaces que el lenguaje aún no expone. El objetivo futuro es portar esos servicios a MX cuando su ABI permita syscalls/FFI, estructuras, buffers dinámicos y operaciones atómicas. No es un compilador nuevo ni emisión directa propia x86.

## Evidencias
En evidence están el log de las pruebas reales, el encabezado ELF64 y la misión JSONL (inicio, etapas, tiempos efectivos de cada mano, verificación). No se simula actividad con pausas artificiales. El solapamiento mide intervalos reales de trabajo y no garantiza ejecución física de cuatro instrucciones en el mismo ciclo; depende del CPU, tamaño de tarea y sistema.
