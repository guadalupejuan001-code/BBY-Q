# Sesiones locales y separación de versiones

## Qué se conserva

La base de esta transición es la [PR 120](https://github.com/guadalupejuan001-code/BBY-Q/pull/120) en `251851db7d404c586a37a71eb7ad7495eb55adaa`. Se conservaron los cambios de Genesis del 11 y 12 de diciembre. La selección de la distribución es explícita. No depende de la fecha de modificación del sistema de archivos.

| Área | Qué usa la versión de Linux |
|---|---|
| Ejecución | XI, RVPC2, REVERSE-PC y mundo-X en las revisiones de I.5. |
| Experiencia | A0, sus adaptadores y las observaciones numéricas revisadas de C0. Los comandos capturados nunca se ejecutan. |
| Aprendizaje | I.1, I.2, I.3, políticas I.4 e I.5, inferencia por semillas, I-Q y QNC adaptativo. |
| Lenguaje | El generador I.4 y la referencia contextual I.5 trabajan sobre resultados verificados. El operador XI de asociación de A1 se conserva. El antiguo enlace de A1 con C1 queda fuera de la distribución. |
| Memoria | Eventos de sesión, notas, pasos, resultados, recibos y habilidades en el grafo SQLite de Genesis. |
| Historial | U02, X09, X10, C1, W4U, QdU, QRL3, QMemory y los otros proyectos antiguos quedan fuera de las dos entradas activas. Las pruebas de archivo usan sus referencias históricas en ejecutores desechables. |

La preparación del árbol activo separa las funciones XI de C0 de su antiguo comando de chat. La inferencia y la formación del paquete se prueban sin las carpetas de los agentes históricos. La selección no borra ni convierte datos guardados por antiguos programas. Las funciones que solo ofrecían éstos, como sus antiguos comandos `quantum` y `language`, no se reinstalan como alternativas ni se consideran migradas. No se toca ninguna instalación Android. Las pruebas de archivo y las del nuevo producto se identifican por separado.

## Usar la memoria

Desde el paquete se puede sustituir `./bbyq` por `python3 BBYQ.pyz`. Usa las opciones de ruta antes del comando. El episodio por defecto es una experiencia de archivo verificada. Para elegir otro, usa `--event` al abrir un nombre nuevo. Los pasos visibles empiezan en 1. En el JSON interno, el índice del primer paso es 0 y el valor inicial es nulo.

```bash
./bbyq abrir X --event run:demo
./bbyq preguntar X '¿Qué pasó primero?' --id uno
./bbyq nota X objetivo 'revisar el coste' --id dos
node bbyq.mjs preguntar X '¿Y después?' --id tres
./bbyq estado X
./bbyq notas X
./bbyq historial X --limit 20
./bbyq abrir Segunda --event cell:0
./bbyq sesiones
./bbyq auditar
./bbyq respaldo mi-respaldo.sqlite
./bbyq --db mi-respaldo.sqlite estado X
```

El comando `dialogo X` admite `/nota clave texto`, `/ver clave`, `/notas`, `/estado`, `/historial`, `/ayuda` y `/salir`. Un número después de `/historial` recupera la página anterior. Las notas son datos literales. Las preguntas se interpretan con el modelo de referencias sobre el episodio. La capacidad de recordar no implica comprensión general de una conversación.

## Integridad y límites

El nombre normalizado identifica la sesión. Cada evento incluye el resumen del anterior y la referencia al resultado del motor. La respuesta, su posición y la pregunta se confirman en una misma transacción. Una abstención conserva el paso. Corregir una nota añade una versión. Una petición con el mismo `--id` y los mismos argumentos devuelve el resultado anterior. Reutilizar ese identificador con datos distintos produce un error.

Las pruebas cierran el proceso por la fuerza tras la primera respuesta, abren otro proceso, alternan dos episodios y lanzan seis solicitudes simultáneas con el mismo identificador. También inducen una interrupción en la segunda escritura, restauran la copia en una ruta nueva y detectan una entrada intermedia eliminada. La verificación de integridad detecta cambios accidentales y discrepancias con una huella externa conocida. No constituye una firma criptográfica del propietario.

El archivo de trabajo nace con permisos 0600. La conservación se limita al equipo y a la cuenta local. Un respaldo contiene todas las conversaciones de ese archivo. No publiques tu copia personal. El comando público de mezcla rechaza grafos que contienen sesiones privadas. Nunca se importa una computadora antigua ni se entrena con el historial al arrancar. Elegir dos nombres no impide que quien controla el archivo de la cuenta lea ambos. Para distintos usuarios deben separarse las cuentas y archivos.

## Medir las pruebas

Los archivos `session-evidence.json` y `package-evidence.json` documentan el comportamiento del programa y del paquete. `genesis-files.json` contiene las rutas y huellas del árbol de entrenamiento. `runtime.json` identifica la base inicial y el contenido de la aplicación. La CI de Genesis usa un directorio nuevo con solo sus fuentes, después ejecuta las regresiones y las pruebas del paquete.
