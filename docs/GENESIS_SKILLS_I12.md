# Genesis I.12 · Aprender relaciones entre entidades

## Una pregunta práctica

Has cambiado `motor`. Tanto `editor` como `visor` lo usan indirectamente a través de `datos`. El mapa indica qué cubre cada prueba. BBY Q puede averiguar cuáles cubren el módulo cambiado o alguno de sus consumidores.

```bash
python3 BBYQ.pyz mapas
python3 BBYQ.pyz mapa pruebas '{"inicio":"motor","usa":[["editor","datos"],["visor","datos"],["datos","motor"]],"cubre":[["p1","editor"],["p2","motor"],["p3","otro"],["p4","visor"]]}'
```

El resultado en `nodos` es `["p1","p2","p4"]`. El primer conjunto de `pasos` contiene los módulos afectados y el segundo las pruebas. El campo `regla` expresa la composición que se recuperó del estado nativo. La selección depende de los enlaces introducidos. El comando no ejecuta las pruebas.

En el diálogo usa `/mapas` y `/mapa nombre mapa_JSON`. Para leer un documento JSON local usa `python3 BBYQ.pyz mapa-archivo pruebas archivo.json`. En una copia de trabajo existente crea un respaldo antes de actualizar el perfil.

## Forma de la entrada

Cada consulta lleva un identificador `inicio` y una o dos relaciones, según los campos de `mapas`. Cada par va del primer nodo al segundo. Por ejemplo, `["visor","datos"]` en `usa` significa que visor usa datos. Los nombres de los nodos son cadenas imprimibles de hasta 96 caracteres. Se distinguen mayúsculas y acentos. La entrada admite hasta 256 nodos distintos y 1.024 pares por relación. Los archivos están limitados a 4 MiB. Se rechazan las entradas demasiado grandes sin recortes.

Los enlaces son dirigidos. Repetir un par no aumenta su peso. El origen se excluye del resultado final y puede ser un paso intermedio en un ciclo. El motor calcula sobre los enlaces declarados. Si faltan enlaces, una respuesta vacía significa que no se encontró una conexión en ese mapa. Para distinguir este caso de una entrada inválida consulta `status`. Una consulta no modifica el modelo.

## Qué se aprende

El aprendizaje parte del mismo grafo de Genesis. El buscador recibe ejemplos con nombres de nodos sustituidos por índices y relaciones ordenadas por columna. Explora 65 programas si hay una relación y 470 si hay dos. Cada programa combina hasta dos recorridos y una operación de conjuntos. Puede aprender la dirección, la relación, la necesidad de repetir un paso, la composición y la unión, intersección, resta o diferencia simétrica. Esta familia de operaciones y los esquemas se diseñaron de antemano.

El aprendiz pide el mapa que más separa las hipótesis compatibles entre los disponibles. Una respuesta descarta las reglas incompatibles. Cuando queda una sola, se almacenan cinco enteros en RVPC2. El operador XI hace el recorrido, combina los conjuntos y puede mostrar el resultado intermedio de cada instrucción. Los recorridos repetidos se detienen cuando dejan de aparecer nodos. Cada mapa se inicializa de nuevo.

## Enseñanza con ejemplos propios

Usa `python3 BBYQ.pyz aprender-mapa leccion.json`. Los archivos de lecciones se leen del equipo local. Los campos son los siguientes.

| Campo | Contenido |
|---|---|
| `name`, `domain` | Identificador nuevo y descripción precisa de la operación. |
| `rights` | Objeto con `origin`, `license` y `approved`. Solo usa ejemplos de procedencia revisada. |
| `initial` | Entre uno y ocho pares `[mapa, lista_de_nodos]` ya resueltos. |
| `pool` | Hasta 32 mapas sin respuesta. Cada mapa de aprendizaje admite 24 nodos y 96 pares por relación. |
| `answers` | Empieza con `[]`. Cuando el estado sea `ask`, agrega `[index, lista_de_nodos]` para la pregunta recibida y repite el comando. |
| `quota` | Límite de preguntas entre 0 y 20. Se usan 12 por defecto. |
| `exam`, `transfer` | Entre 8 y 96 pares reservados por conjunto. Cada lista de respuestas excluye el origen, los duplicados y los nodos ajenos al mapa. |

Para separar las particiones se comparan firmas de vecindad de tres rondas. Las firmas ignoran el orden de los enlaces, sus repeticiones y los nombres de nodos. El control es conservador y puede descartar mapas distintos con la misma firma. Si queda ambigüedad, faltan datos o aparece un error en las pruebas, se interrumpe la publicación. En ambos conjuntos se exige acierto exacto tras restaurar la regla y una ventaja sobre el mejor recorrido de un único enlace. La publicación es transaccional. Las lecciones personales se conservan en el perfil y quedan fuera de la calificación del currículo.

## Reproducción

Con las dependencias fijadas y una base I.11, desde la raíz del repositorio usa rutas de salida nuevas.

```bash
python3 -B integration/genesis_skills/verify_links_i12.py base-i11.sqlite nueva-i12.sqlite evidencias
python3 -B integration/genesis_entry/verify_upgrade.py base-i11.sqlite nueva-i12.sqlite
python3 -B integration/genesis_entry/package.py nueva-i12.sqlite distribucion
python3 -B integration/genesis_entry/verify_package.py distribucion
```

La evaluación separa el entrenamiento, el examen, la transferencia y la comprobación mediante consultas SQLite. La distribución ejecutable excluye los instructores y las referencias SQL. La nueva capacidad abarca relaciones explícitas. No está evaluada la extracción automática de hechos desde texto libre ni el dominio completo de las disciplinas del catálogo.
