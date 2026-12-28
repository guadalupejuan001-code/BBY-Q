# FRANKY IA 73 · Genesis

Esta edición parte de [FRANKY 72 en 730acc3](https://github.com/guadalupejuan001-code/BBY-Q/tree/730acc33c6099048c5428219a3b1fc0d30abbf17/FRANKY-72). El chat y la investigación por ejemplos se ejecutan localmente en Node. El motor conserva la estructura histórica de `codigo37`. La aplicación no usa otra IA para resolver estas tareas.

[Informe y límites](RESULTADOS.md) · [Informe HTML](Pruebas73/informe.html) · [Inventario de habilidades](Pruebas73/auditoria/habilidades73.csv) · [Cómo repetir las campañas](Laboratorio73/LEEME.md) · [Exámenes independientes](Pruebas73/inedita/)

## Instalar o actualizar

Descarga [FRANKY-73.sh](https://github.com/guadalupejuan001-code/BBY-Q/raw/refs/heads/franky/entrega-claude/FRANKY-73.sh) y ejecútalo en la carpeta de descarga. Usa Bash y Node 18 o posterior. Para reproducir las pruebas recomendamos Node 24.22.3, GNU coreutils y Python 3.10 o posterior. Se ensayó en Linux. Falta la comprobación en un dispositivo Android físico.

En Termux, si faltan dependencias, usa `pkg install bash coreutils nodejs-lts python`. Inicia la instalación con una sola de estas opciones.

```bash
# Termux
bash FRANKY-73.sh --termux --chat
# Linux en el entorno actual
bash FRANKY-73.sh --aqui --chat
```

Al omitir la elección de entorno, el instalador heredado busca el perfil local o bajo proot. Puede descargar Node en Linux si hace falta. Para probar sin tocar el perfil habitual usa `HOME="$(mktemp -d)" bash FRANKY-73.sh --aqui --chat`.

```bash
# Volver a entrar, comprobar archivos o extraer las fuentes
bash "$HOME/REVERSE/iniciar" --chat
bash "$HOME/REVERSE/iniciar" --integridad
bash FRANKY-73.sh --fuentes
```

Con el programa cerrado, conserva una copia privada de `~/REVERSE` antes de actualizar. La primera escritura de un perfil anterior respalda su contenido en `~/REVERSE/memoria/antes-de-73.json` o una variante con sufijo. El perfil activo se llama `aprendizaje.json`. Las versiones del ejecutable están en `~/REVERSE/versiones`. Para volver a una versión anterior aparta la carpeta nueva y recupera tu copia completa. El respaldo de migración no incluye lo que aprendas después. Evita publicar los perfiles o introducir información sensible.

## Aprender una regla sin darle la fórmula

Escribe cada línea en el chat. Prueba estos ejemplos en un perfil vacío. Los nombres de las tareas se conservan entre sesiones.

```text
/ejemplos73 cifra [[2,2,4],[7,7,14]]
/criterio73 cifra
/pregunta73 cifra [[4,4],[1,6],[10,1]]
/investiga73 cifra [[1,6,7],[10,1,11],[-2,3,1],[3,6,9]]
/deduce73 cifra [21,67]
/evidencia73
```

Hay varias reglas compatibles con las primeras dos filas. La última columna es la salida. La investigación elige qué entrada medir sin usar las etiquetas para seleccionarla. Las observaciones elegidas se incorporan al ajuste. El resultado esperado en este ejemplo es 88. Escribe `/salir`, abre el chat otra vez y prueba una entrada distinta. La regla se reconstruye desde el perfil. El estado de una tarea se consulta con `/criterio73` y el historial reciente con `/diario73`.

## Reutilizar una habilidad y detectar un error

```text
/captura73 motor VI-08
/usa VI-08 [1,4,7]
/usa VI-08 [2,5,3]
/usa VI-08 [3,4,5]
/usa VI-08 [5,-2,3]
/usa VI-08 [-2,6,1]
/fin73
/control73 motor [[1,2,3,5],[10,2,5,25],[2,4,-8,0]]
/ejemplos73 nuevo [[2,5,1,4,44],[3,-5,2,6,-78],[8,4,3,9,315],[-2,-5,-3,7,49],[5,7,2,3,111]]
/deduce73 nuevo [50,8,11,5]
/control73 motor [[3,4,6,19]]
/deduce73 nuevo [50,8,11,5]
/rectifica73 motor [[3,4,6,18]]
/deduce73 nuevo [-8,6,9,3]
/plan72 {"datos":{"a":4,"b":4,"c":3,"d":2},"meta":"total","pasos":[{"id":"@nuevo","usa":["a","b","c","d"],"da":"total"}]}
```

Primero debe devolver 2055. El control deliberadamente incorrecto refuta la fuente y el cálculo dependiente queda sin valor. La rectificación incorpora la observación corregida al ajuste. Debe devolver −117 en la nueva consulta y 38 en el plan. Los controles se mantienen fuera del ajuste hasta que se rectifican. Se requiere una regla única y al menos tres controles distintos acertados con salidas variadas para prestar la regla a una tarea posterior. [Registro de siete procesos y control con perfil vacío](Pruebas73/validacion/procesos.json).

La captura voluntaria admite de una a cuatro entradas enteras y un resultado entero de la habilidad indicada. Se detiene con `/fin73`, `/nuevo` o `/pausa`. Ejecutar `/usa` en la sesión normal deja desactivada esta captura. `/borrar73 motor confirmar` elimina la tarea del aprendizaje activo de la 73. Se conservan los respaldos.

## Lenguaje y simulación

```text
/esquema73 trazo [["¿Cuál une lima con pan?","pan precede lima"],["¿Cuál une azul con rojo?","rojo precede azul"]]
¿Cuál une sol con brisa?
/evidencia73
/nuevo
Si hay escarcha, aparece cobre. Si no hay escarcha, aparece lino.
Hay escarcha.
¿Qué aparece si no hay escarcha?
/evidencia72
¿Qué aparece?
/simula73 {"n":3,"reglas":[[3,1,-2]],"hechos":[1,-2],"intervenciones":[2]}
```

Se espera `brisa precede sol`, luego lino en el supuesto y cobre en el estado original. La simulación calcula el tercer nodo con el primero activo y el segundo inactivo. Los estados son 1 para verdadero, 0 para falso, −1 para desconocido y 2 para conflicto. La intervención activa el segundo nodo. Los esquemas guardados tienen prioridad si coincide su estructura. Un esquema demasiado amplio puede interceptar otra consulta.

La conversación ordinaria conserva hasta 24 frases recientes de 12 turnos declarativos en el lector de relatos. `/nuevo` limpia el hilo. Para hechos estructurados usa `/hecho72`, `/guardar72` y `/usar72`. La evidencia de este lector sigue en `/evidencia72`. La memoria de las reglas de ejemplo se gestiona con `/ayuda73`. `/pausa` y `/reanuda` controlan el aprendizaje. `/ayuda72` y las órdenes históricas permanecen disponibles.

## Practicar la selección de experimentos

```text
/practica73 muelle [[1,4,5],[3,8,11],[-4,-9,-13],[11,-10,1],[1,0,1],[2,4,6],[3,11,14],[1,2,3],[7,9,16]]
/diario73
```

Se comparan cuatro estrategias sobre 9 a 32 filas distintas, dejando tres controles finales. Las experiencias de otras tareas influyen en decisiones posteriores. Las señales de curiosidad, propósito y ritmo intervienen en el presupuesto de investigación. La investigación termina al agotar el presupuesto o las mediciones. Los comandos nuevos funcionan con datos locales suministrados o medidos en la aplicación. La calidad de los controles depende de su procedencia. No se activan trabajos en segundo plano.

Los límites actuales son 24 tareas y 24 esquemas, 96 filas por tabla, 96 sesiones de práctica y 128 entradas de diario. El perfil nuevo admite hasta 200 000 bytes en esta sección. La biblioteca acota la búsqueda a programas enteros de baja complejidad. [El informe](RESULTADOS.md) distingue aprendizaje, recuperación, simulación, resultados en desarrollo y generalización observada.
