# FRANKY IA 73 · Seguir el hilo

Esta entrega de conversación continúa [FRANKY 73 en 3fcab99](https://github.com/guadalupejuan001-code/BBY-Q/tree/3fcab99de0bdaca2e90f3325644bf7426e8000d7/FRANKY-73-ENTRENADO). El chat funciona localmente con los modelos y las memorias de FRANKY. La conversación libre sigue siendo experimental.

[Informe](PLATICA.md) · [Comparador local](Pruebas73/platicar/informe.html) · [Examen a ciegas](Pruebas73/platicar/final/) · [Diálogos en vivo](Pruebas73/platicar/vivo/) · [Reproducción](Laboratorio73/platicar/LEEME.md) · [Campaña anterior](CHARLA.md) · [Inventario anterior](Pruebas73/entrenamiento/habilidades.csv)

## Instalar o actualizar

Descarga [FRANKY-73-ENTRENADO.sh](https://github.com/guadalupejuan001-code/BBY-Q/raw/refs/heads/franky/entrega-claude/FRANKY-73-ENTRENADO.sh) y ejecútalo en la carpeta de descarga. Usa Bash y Node 18 o posterior. Para reproducir las pruebas recomendamos Node 24.22.3, GNU coreutils y Python 3.10 o posterior. Se ensayó en Linux. Falta la comprobación en un dispositivo Android físico.

En Termux, si faltan dependencias, usa `pkg install bash coreutils nodejs-lts python`. Inicia la instalación con una sola de estas opciones.

```bash
# Termux
bash FRANKY-73-ENTRENADO.sh --termux --chat
# Linux en el entorno actual
bash FRANKY-73-ENTRENADO.sh --aqui --chat
```

Al omitir la elección de entorno, el instalador heredado busca el perfil local o bajo proot. Puede descargar Node en Linux si hace falta. Para probar sin tocar el perfil habitual usa `HOME="$(mktemp -d)" bash FRANKY-73-ENTRENADO.sh --aqui --chat`.

```bash
# Volver a entrar, comprobar archivos o extraer las fuentes
bash "$HOME/REVERSE/iniciar" --chat
bash "$HOME/REVERSE/iniciar" --integridad
bash FRANKY-73-ENTRENADO.sh --fuentes
```

Con el programa cerrado, conserva una copia privada de `~/REVERSE` antes de actualizar. Al migrar desde una edición menor, la primera escritura respalda su contenido en `~/REVERSE/memoria/antes-de-73.json` o una variante con sufijo. El perfil activo se llama `aprendizaje.json`. Las versiones del ejecutable están en `~/REVERSE/versiones`. Para volver a una versión anterior aparta la carpeta nueva y recupera tu copia completa. El respaldo de migración no incluye lo que aprendas después. Evita publicar los perfiles o introducir información sensible.

## Platicar con FRANKY

El modo automático ya viene activo en el chat manual. Estos intercambios de desarrollo muestran cómo cambiar de tema y cómo volver a lo que se dijo. Prueba también a cambiar los nombres, el orden y la forma de contarlo.

```text
Hoy adopté un gato
Le puse Mango
Por cierto, mañana me voy a la playa
Volviendo al gato, ¿cómo se llamaba?
/charla estado
/nuevo
Tengo ganas de platicar un rato
¿Y a ti qué te gusta?
Cuéntame más
```

- `/charla estado` muestra la última decisión de la capa de conversación. La confianza estima una intención y puede diferir de la decisión final. Si un mensaje lo atiende exclusivamente otro módulo, puede seguir apareciendo el último turno de conversación.
- `/charla libre` da más prioridad a la charla. `/charla clasico` deja la voz anterior y `/charla auto` restaura la selección inicial. Cambiar de modo vacía la ventana nueva. `/nuevo` empieza un hilo nuevo.
- Para pedir un cambio de estilo durante el hilo, puedes escribir «no me hagas preguntas» o «sé breve». `/pausa` y `/reanuda` mantienen los controles de aprendizaje de FRANKY.
- Si ya estás en el modo de escucha de una edición anterior, usa `/nuevo` para empezar una charla distinta. Algunas rutas de escucha responden muy poco.

### Probar el hilo personal

En un hilo nuevo, inventa un apodo para algo de tu casa. Después de hablar de otra cosa pregunta por él. También puedes contar lo que sientes y pedir a FRANKY que deje de preguntar.

```text
/nuevo
Mi hermana y yo le decimos pantera a la camioneta
Es que siempre hace ruido de noche
Ayer tomé un helado enorme
¿Cómo le decimos a la camioneta?
/charla estado
/nuevo
Más que enojo era decepción, ¿sabes?
Solo quiero alguien que me oiga
Fue un gusto platicar contigo, me voy a descansar
```

Estos son ejemplos abiertos de desarrollo. El vínculo entre apodo y objeto queda en la memoria de conversación y se limpia con `/nuevo`. El siguiente ejemplo usa el aprendizaje explícito si quieres guardar un significado en el perfil.

## Enseñarle dos usos de una palabra

Este ejemplo usa el aprendizaje por ejemplos de la edición 67. Escribe las tres primeras líneas solo si quieres guardar esos significados en tu perfil. Puedes probarlo en el directorio temporal descrito arriba.

```text
/aprende67 fedear | potenciar un proyecto | fedear el chat para que mejore su conversación
/aprende67 fedear | darle ventaja al rival | fedear al enemigo durante la partida
/guardar67
/salir
```

Al volver a iniciar con el mismo perfil, prueba `Ponte a fedear a Franky para mejorar la conversación`. En la comprobación con procesos independientes FRANKY recuperó «potenciar» usando la pista «conversación». Con un perfil vacío pidió aclarar el verbo. Esta enseñanza cambia la memoria de ejemplos. Los modelos de intención y enlace se entrenan aparte. Para explorar correcciones y olvidos consulta `/ayuda67`.

## Probar una aclaración y una cadena

Escribe cada línea como un turno. La primera pregunta debería pedir el día nuevo. Tras tu respuesta, consulta el dato otra vez. En el segundo ejemplo, la respuesta depende de dos relaciones.

```text
/nuevo
El taller era el lunes.
Cambiaron el día del taller.
¿Qué día es el taller?
El viernes.
¿Y ahora?
/evidencia72
/nuevo
La inventora del reloj Ler es Elsa.
La tutora de Elsa es Ana.
La tutora de Mir es Carmen.
¿Quién es la tutora de la inventora del reloj Ler?
/evidencia72
```

El viernes y Ana son las respuestas que deben aparecer. El seguimiento de aclaraciones es temporal, admite un único hueco sencillo y conserva una ventana de hasta 12 turnos declarativos y 24 cláusulas. `/nuevo` la vacía. Las explicaciones de saldos están disponibles con `/criterio58`. Puedes enseñar patrones persistentes mediante los comandos de los siguientes apartados.

## Aprender una relación y transferirla

Cada línea es un turno de chat. En los dos ejemplos, tanto la flecha directa `atajo` como la composición de `une` y el inverso de `fija` explican la salida. La nueva escena hace que discrepen. FRANKY mantiene la duda hasta recibir información que pueda separarlas.

```text
/red73 enlace [{"entrada":"Kea","hechos":[["Kea","une","Mar"],["Uro","fija","Mar"],["Kea","atajo","Uro"]],"salida":"Uro"},{"entrada":"Tilo","hechos":[["Tilo","une","Lena"],["Lago","fija","Lena"],["Tilo","atajo","Lago"]],"salida":"Lago"}]
/inferirred73 enlace {"entrada":"Sol","hechos":[["Sol","une","Helio"],["Oxígeno","fija","Helio"],["Sol","atajo","Cobre"]]}
/investigared73 enlace [{"entrada":"Perla","hechos":[["Perla","une","Loto"],["Alba","fija","Loto"],["Perla","atajo","Alba"]],"salida":"Alba"},{"entrada":"Nube","hechos":[["Nube","une","Polo"],["Seda","fija","Polo"],["Nube","atajo","Tara"]],"salida":"Seda"}]
```

El experimento útil está en el segundo lugar, índice 1. El selector ve hechos y entradas y sólo consulta la salida elegida. Sal del programa con `/salir`, vuelve a abrir el mismo perfil y prueba las siguientes líneas.

```text
/inferirred73 enlace {"entrada":"Sol","hechos":[["Sol","une","Helio"],["Oxígeno","fija","Helio"],["Sol","atajo","Cobre"]]}
/plan72 {"datos":{"entrada":"Sol","hechos":[["Sol","une","Helio"],["Oxígeno","fija","Helio"],["Sol","atajo","Cobre"]]},"pasos":[{"id":"#enlace","usa":["hechos","entrada"],"da":"sustancia"},{"id":"elemento","usa":["sustancia"],"da":"elemento"}],"meta":"elemento"}
/transferir73 enlace {"origen":[["o","une","p"],["p","fija","q"]],"destino":[["r","guia","s"],["s","vigila","t"]],"consulta":{"entrada":"Tao","hechos":[["Tao","guia","Nardo"],["Lina","vigila","Nardo"],["Ola","guia","Ari"]]}}
/evidencia73
```

Se esperan Oxígeno, la ficha química del oxígeno y Lina. El puente traduce los predicados por su posición. Si varias traducciones válidas producen respuestas diferentes, el programa pide aclarar la correspondencia. `/analogia73` toma `origen`, `destino` y una entidad `foco` para consultar directamente su correspondencia. `/sondeared73 enlace` acepta consultas sin salida y devuelve un experimento sugerido. `/rectificared73 enlace` recibe escenas ya registradas con sus salidas corregidas. `/diario73` muestra los nombres guardados y `/borrar73 enlace confirmar` retira esta red.

**Límites.** Se conservan los ejemplos explícitos en el perfil y se reconstruyen las reglas al consultar. Usa ternas dirigidas sin repeticiones, con etiquetas breves. Cada caso admite 1 o 2 entradas, hasta 80 hechos, 30 entidades y 16 predicados. Se guardan hasta 24 redes de 32 demostraciones y se respeta el límite compartido de 200.000 bytes. No incluyas información privada.

## Consultar una regla en lenguaje natural

```text
/nuevo
Si X sigue a Y y Y visita a Z, entonces X avisa a Z.
Lina sigue a Raúl.
Tami visita a Elu.
¿A quién avisa Lina?
Raúl visita a Tami.
¿A quién avisa Lina?
¿Quién avisa a Tami?
/evidencia72
```

Falta la visita de Raúl al principio. Al añadirla se pueden deducir Tami y Lina. El relato queda en la ventana de contexto. `/evidencia72` permite revisar las premisas, `confianzaOriginal` y `confianza` cuando se aplica la calibración. La estimación del valor propuesto puede fallar en otro dominio. La referencia sintética de `/inferirred73` se entrenó por separado.

## Aprender en la conversación

Escribe cada línea como un turno. En una conversación ordinaria se pueden contrastar dos asignaciones, rastrear quién dio una versión y distinguir una pregunta indirecta de una declaración.

```text
/nuevo
Cada mora recibe cobre y cada nuez recibe zinc.
Tengo una nuez.
¿Qué voy a recibir?
/evidencia72
/nuevo
«7 4» da «18»
«3 5» da «11»
«1 2» da «4»
«6 3» da «15»
«0 8» da «8»
«-1 9» da «7»
¿Y «9 4»?
/evidencia72
```

Se esperan zinc y 22. Para enseñar transformaciones de texto en el hilo se pueden usar las mismas comillas y el nexo `da` o `→`. El buscador lee ejemplos contiguos y una consulta aparte. Las demostraciones quedan en el hilo de esta sesión. Usa `/nuevo` entre tareas. Para conservar una regla usa los comandos explícitos que siguen.

## Inducir patrones de texto persistentes

```text
/patron73 orla [["a b","b a"],["c d","d c"],["ola sal","sal ola"]]
/aplica73 orla "roble oro pez nube"
/sondea73 orla ["río sal","roble oro pez nube"]
/patron73 orla [["roble oro pez nube","nube pez oro roble"]]
/aplica73 orla "norte oeste agua tierra aire"
/plan72 {"datos":{"x":"sol lluvia bosque"},"pasos":[{"id":"&orla","usa":["x"],"da":"y"}],"meta":"y"}
```

Los tres pares iniciales admiten varias explicaciones. La primera consulta distingue las hipótesis. El cuarto ejemplo permite predecir `aire tierra agua oeste norte` y usar el patrón en un plan. La consulta de un texto nuevo devuelve una hipótesis. Si hay desacuerdo entre programas conservados, el valor es nulo.

`/corrigepatron73 orla [["c d","d c"]]` sustituye una entrada ya observada. `/borrar73 orla confirmar` elimina los datos de esta tarea del aprendizaje 73. Se admiten de 3 a 20 pares y hasta 56 unidades por lado. Si algún ejemplo contiene espacios, se trabaja con palabras. En otro caso se trabaja con puntos de código Unicode normalizados. Los patrones y los esquemas comparten los 24 lugares del perfil. La versión anterior del programa puede rechazar un perfil con los patrones nuevos. Para volver atrás usa también la copia anterior de la memoria.

## Aprender y refutar una regla numérica

```text
/ejemplos73 senda [[-8,5],[-7,6],[-2,11],[0,13],[4,17],[6,19],[9,22],[15,28]]
/deduce73 senda [38]
/control73 senda [[1,15],[-3,11],[8,22]]
/deduce73 senda [38]
/rectifica73 senda [[-8,6],[-7,7],[-2,12],[0,14],[4,18],[6,20],[9,23],[15,29]]
/deduce73 senda [99]
```

Primero predice 51. Los controles refutan esa regla. La nueva observación corregida para cada entrada permite deducir 113 en la consulta final sin usar el 99 en el ajuste. Para saber qué otras fórmulas compiten puedes consultar `/criterio73 senda`. En [la prueba de migración](Pruebas73/profundizacion/procesos.json) los ejemplos se repartieron entre procesos diferentes.

## Usar las capacidades entrenadas

Las consultas siguientes no cambian tu perfil. Escribe una línea por turno.

```text
/ayuda73
/problema73 Un motor de 125 W funciona durante 8 segundos. ¿Cuánta energía usa?
/evidencia73
/recomienda73 derivada del polinomio
/verifica73 VI-08 {"entrada":[13,3,2],"salida":42}
/curso73
/curso73 posicion
/calcula73 posicion {"tiempo":7,"velocidad":2,"inicial":-4}
/calcula73 trayectoria [[-2,3],[3,-1],4]
/experimento73 {"datos":[[0,0,0],[1,1,1]],"consulta":[0,1]}
/experimento73 {"datos":[[0,0,0],[1,1,1],[0,1,1]],"consulta":[0,1],"hacer":[-2]}
```

El motor supone potencia constante y calcula 1.000 J. El selector ordena hasta cinco habilidades sin ejecutarlas. El verificador detecta que 42 discrepa de la relación aprendida. Omite `salida` si quieres ejecutar y contrastar la propia habilidad. Una forma compatible solo verifica los rasgos contrastados.

El primer experimento binario tiene varias soluciones. El campo `repetir` sugiere qué entrada observar. En el segundo, la tercera observación discrimina el mecanismo y la intervención apaga la segunda entrada. `hacer` contiene los números de las entradas, con signo positivo para activarlas y negativo para desactivarlas. La intervención presupone que puedes manipularlas y que el mecanismo se mantiene. Estas consultas son temporales.

Para combinar reglas, usa `%tema` para un modelo del curso y `@nombre` para una regla que hayas enseñado en tu perfil. El siguiente plan calcula primero el desplazamiento y después el trabajo con una fuerza paralela de 2 N. Las unidades de los enlaces son responsabilidad de quien propone el plan.

```text
/plan72 {"datos":{"v":4,"t":7,"f":2},"meta":"e","pasos":[{"id":"%recorrido","usa":["v","t"],"da":"d"},{"id":"%trabajo","usa":["f","d"],"da":"e"}]}
```

El resultado esperado es 56 J. `/evidencia72` permite consultar el respaldo de un turno de relato y `/evidencia73` conserva la última consulta del laboratorio. Para hablar libremente escribe en español en el chat. Para explorar problemas numéricos con unidades usa `/problema73`. Para aprender con ejemplos usa las órdenes siguientes.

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

Los límites actuales son 24 tareas y 24 esquemas, 96 filas por tabla, 96 sesiones de práctica y 128 entradas de diario. El perfil nuevo admite hasta 200 000 bytes en esta sección. La biblioteca acota la búsqueda a programas enteros de baja complejidad. [El informe de la primera edición 73](RESULTADOS.md) distingue aprendizaje, recuperación, simulación, resultados en desarrollo y generalización observada.
