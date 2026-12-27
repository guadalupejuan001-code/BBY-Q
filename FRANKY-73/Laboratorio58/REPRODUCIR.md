# Campaña de interpretación 58

Desde la raíz de FRANKY-58, con Bash, Python 3 y Node 24, puedes repetir las charlas. Los comandos escriben copias de los resultados en una carpeta temporal. Cada guion llama a la entrada de chat en un proceso nuevo con un perfil vacío. Las preguntas y los criterios de calificación se guardan fuera del motor.

```bash
out="$(mktemp -d)"
sha256sum --check --quiet Pruebas58/entrega.sha256
for nombre in anterior reserva final
do
  node Laboratorio58/evaluar.mjs "$nombre" > "$out/$nombre.json"
done
node Laboratorio58/variaciones.mjs > "$out/variaciones.json"
node Laboratorio58/evaluar.mjs ../Pruebas58/externo > "$out/externo.json"
node Laboratorio58/evaluar.mjs ../Pruebas58/cierre > "$out/cierre.json"
python3 -B Pruebas58/limite.py > "$out/limite.json"
node --test codigo37/pruebas/*58.test.mjs
printf '%s\n' "$out"
```

En un ZIP generado con la opción --fuentes no se incluye Pruebas58. Omite entonces las líneas que mencionan Pruebas58. En la distribución completa también puedes validar el conjunto con `sha256sum --check --quiet SHA256SUMS`.

## Cómo leer los resultados

* anterior recoge los 20 casos que estaban reservados en la edición 57. Aquí ya son conocidos.
* reserva reúne 36 diálogos independientes. La primera ejecución, antes de examinar los fallos, figura en reserva-inicial.json. Los archivos de motor1 conservan las versiones de trabajo de los módulos y motor1.sha256 permite identificarlas. Tras usar estos fallos para modificar el motor, reserva-58.json mide práctica.
* final corresponde al segundo examen independiente. El nombre histórico del archivo se conserva. El primer intento con 32 diálogos dio 0/32 en ambas versiones, como documentan final-57.json y final-inicial.json. Después pasó a práctica. La carpeta motor2 guarda las versiones anteriores de los módulos modificados y el documento de reproducción de esa etapa.
* externo, en Pruebas58, corresponde a la tercera evaluación con 32 conversaciones en español cotidiano. Al abrir el registro aparecieron saldos desactualizados y fallos en las consultas indirectas. El resultado de esa primera ejecución está en externo-inicial.json. Después se usó para practicar.
* cierre, en Pruebas58, contiene una cuarta serie independiente de 32 conversaciones. Se preparó por separado, con la misma distribución de temas y dificultad solicitada para externo. Se fijó el motor antes de revisar las respuestas a cierre. Es la única serie reservada para la edición entregada. Las huellas permiten contrastar las preguntas usadas en ambas versiones. Las cuatro series difieren en contenido y no son comparables como si fueran una misma escala.
* Los directorios motor1, motor2 y motor3 conservan módulos de trabajo para auditar las etapas. Los archivos motor1.sha256, motor2.sha256 y motor3.sha256 identifican su contenido al ejecutarlas. No son instaladores. En la tercera etapa se añadieron módulos mientras corrían dos controles de continuidad y variaciones. Sus comprobadores rechazaron esas ejecuciones. En la entrega se repitieron ambas pruebas desde cero sobre los archivos finales.
* limite.py recorre de uno a diez enlaces de unidades en el chat. Comprueba el total, cambia una cantidad dentro de un supuesto y pregunta de nuevo por el dato real. La ejecución inicial llegó hasta ocho enlaces. La versión de entrega acota las rutas por el tamaño del grafo y un presupuesto de 96 visitas, con detección de ciclos. Ejecuta esta prueba desde la carpeta raíz del ZIP completo.
* evaluar.mjs comprueba si el último turno contiene al menos una respuesta admitida y ninguna exclusión. No mide toda la conversación ni detecta cada posible respuesta accidental. Las transcripciones completas están en Pruebas58. El informe comenta los errores y los posibles aciertos accidentales.
* variaciones.mjs pide que pasen los dos miembros de cada pareja. Cambia el contenido, el orden o el contexto y comprueba el resultado esperado. No sumes estas pruebas a los exámenes anteriores como si fueran ejemplos independientes.
* Una prueba heredada en conexiones57.test.mjs incluía un número contradictorio. Ahora exige una aclaración y confirma el valor original antes de volver a calcular. Conserva la comprobación posterior del resultado correcto. Para comparar las ediciones sin alterar las rúbricas de las conversaciones antiguas se ejecuta además continuidad.mjs.

## Comparación con versiones anteriores

Si también dispones de FRANKY-57 en una carpeta hermana, puedes pasar su entrada como segundo argumento a evaluar.mjs y como primer argumento a variaciones.mjs. Para el recorrido histórico de continuidad se necesitan además las carpetas de las ediciones 53, 55 y 56 y las referencias de Pruebas57. Los registros de esta campaña se incluyen en el ZIP.

```bash
node Laboratorio58/evaluar.mjs final ../FRANKY-57/codigo37/app/reverse.mjs > "$out/final-57.json"
node Laboratorio58/evaluar.mjs ../Pruebas58/cierre ../FRANKY-57/codigo37/app/reverse.mjs > "$out/cierre-57.json"
node Laboratorio58/continuidad.mjs > "$out/continuidad.json"
python3 -B codigo37/empaqueta.py
bash codigo37/pruebas/verificar.sh ../FRANKY-57/FRANKY-57.sh
python3 -B Pruebas58/instalacion-chat.py > "$out/instalacion-chat.json"
# Con la edición 56 disponible, comprueba también el almacén de expresiones previo.
python3 -B Pruebas58/instalacion-chat.py 56 > "$out/instalacion-chat56.json"
```

Para verificar solo la instalación limpia puedes ejecutar verificar.sh sin el argumento del instalador anterior. Las pruebas de instalación usan perfiles de laboratorio locales, sin acceso a Termux en el teléfono.

## Alcance de la memoria

El chat de instalación comprueba primero que se recuperen una expresión y un hábito tras actualizar y reiniciar la aplicación. Después ordena el olvido de asociaciones en un perfil temporal. La prueba de 56 a 57 se adaptó a dos orígenes. Los perfiles creados por 56 conservan la expresión en otra colección. En 57, la expresión del ejemplo y el hábito se registran en asociaciones24, por lo que el olvido explícito debe borrar ambos. Se comprueban esas colecciones iniciales y también que se puede volver a aprender y recuperar la expresión.

## Revisión de cierre

La primera ejecución independiente de cierre se conserva en cierre-inicial.json. Para aislar el efecto de la redacción se tomaron doce fallos y se hicieron trece reformulaciones en reformular.json. El resultado de ese diagnóstico, reformular-58.json, emplea el motor anterior a la corrección de cierre.

Al revisar la compatibilidad se detectó una ubicación antigua después de una rectificación sin sujeto. Dos controles numéricos también interpretaron los operandos de una explicación como respuestas adicionales. Se ajustó la prioridad de la corrección y se dejó la cuenta del saldo en /criterio58. Además se corrigió una salida de dinero desde un recipiente identificado en la conversación, a raíz del fallo C05. La versión evaluada antes de ese ajuste queda identificada por motor4.sha256 y los módulos modificados se incluyen en motor4. El resultado de entrega en cierre-58.json es una repetición, ya conocida. Para la puntuación independiente usa cierre-inicial.json.
