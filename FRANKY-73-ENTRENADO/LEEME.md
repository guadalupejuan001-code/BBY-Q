> **Edición 73.** La guía de instalación y aprendizaje vigente está en [README.md](README.md). Este documento conserva la referencia histórica de las funciones heredadas.

# FRANKY 70 · Preguntar, retomar y comprobar

Edición privada de X para el chat local. La prueba de instalación se realiza en Linux con perfiles temporales. El teléfono y la aplicación Android se prueban por separado.

## Abrir el chat

Cierra el chat anterior con `/salir`. Desde el mismo entorno de Termux donde está tu perfil, con Node.js y acceso a Descargas, ejecuta

```bash
bash "$HOME/storage/downloads/FRANKY-70.sh" --chat
```

Después puedes abrirlo con `bash "$HOME/REVERSE/iniciar" --chat`. Para comprobar la instalación utiliza `bash "$HOME/REVERSE/iniciar" --integridad`. La actualización conserva la edición anterior y crea un respaldo al migrar un perfil de la 69.

## Hacer una prueba tú mismo

Introduce cada renglón por separado.

```text
Con esa regla, para 7 ruedas, ¿cuántos destellos obtengo?
1 → 4, 3 → 8, 5 → 12.
/contrasta70
Pero observé que 3 da 11.
¿Qué regla usaste?
Corrijo, 3 → 8.
¿Y para 9?
```

Franky debería pedir la relación, calcular 16 al recibirla y comparar después dos resultados distintos para la entrada 3. La comprobación interna vuelve a ajustar la recta sin un par que ya había visto. La predicción siguiente queda pendiente de una observación externa.

```text
/nuevo
Tengo cuatro fichas. Si me regalan tres, ¿cuántas tendré?
¿Cuántas tengo en realidad?
¿Y si me quitaran una?
/nuevo
Cada ronda produce 7 puntos hasta 6 rondas inclusive.
Con esa regla y su mismo límite, para 9 viajes, ¿cuántos sellos sumo?
/nuevo
Cada ronda produce 7 puntos. Solo cuentan las primeras 6 rondas.
Con esa regla y su mismo límite, para 9 viajes, ¿cuántos sellos sumo?
```

En la primera regla falta saber qué pasa al superar seis. En la segunda regla solo se puntúan seis, por lo que el total es 42. Las asociaciones de esta edición son temporales y se eliminan con `/nuevo`, `/pausa` o al cerrar. El chat interpreta familias limitadas de frases y conserva las herramientas de aprendizaje de ediciones anteriores.

## Reproducir la campaña desde la raíz del ZIP

```bash
sha256sum --quiet -c SHA256SUMS
node --test Laboratorio70/*.test.mjs
node Pruebas70/campana.mjs ../ejercicio-70 3 71777 4
```

Para repetir rondas sin una pausa programada, usa `node Pruebas70/campana.mjs ../ciclo-70 --continuo 71777 4`. Cierra con Ctrl+C o crea un archivo llamado DETENER en la carpeta de resultados. Conserva el estado, los últimos cinco lotes y una muestra de los fallos. Para seguir, retira DETENER y repite el comando con la misma semilla, tamaño y versión. Cada ronda genera conversaciones, ejecuta el chat y compara con reglas de evaluación. Si falló una familia, recibe casos adicionales. Las pruebas no cambian por sí solas el programa ni el perfil personal.

El informe y las conversaciones están en Pruebas70. Ahí se distinguen las evaluaciones realizadas antes de conocer los errores, el repaso posterior y las variantes de plantillas. Las secciones que siguen documentan versiones previas.

---

# FRANKY 69 · Descubrir una relación y buscar dónde falla

Edición privada de X. El instalador y el chat funcionan en consola. Se prueban con perfiles temporales en Linux. La aplicación Android se desarrolla por separado.

## Volver al mismo perfil

Sal de Franky con `/salir`. Desde el mismo entorno que usas habitualmente, con Node.js y acceso a Descargas, ejecuta en Termux

```bash
bash "$HOME/storage/downloads/FRANKY-69.sh" --chat
```

Para abrir de nuevo el chat instalado usa `bash "$HOME/REVERSE/iniciar" --chat`. Si usas otro entorno, cambia la ruta al archivo descargado. Comprueba la instalación con `bash "$HOME/REVERSE/iniciar" --integridad`.

## Prueba un cambio de dominio

Escribe un renglón por turno en el chat.

```text
En el taller, 2 piezas dan 7 puntos, 4 piezas dan 11 puntos y 7 piezas dan 17 puntos.
Guarda esa regla como faro.
Si traslado esa regla a mi huerto, ¿cuántos puntos me dan 9 semillas?
¿Cómo lo sabes?
¿Dónde deja de funcionar?
Otro ejemplo. 6 → 18.
Otro tema.
Retoma la regla faro.
Corrijo, 6 → 15.
¿Y para 11 semillas?
```

El cálculo parte de una hipótesis. El par 6 → 18 contradice esa hipótesis. Conservar la objeción al retomar la regla evita volver a predecir como si no hubiera ocurrido nada. La corrección de la entrada 6 permite probarla otra vez. Puedes revisar ejemplos con `/regla69`, `/prueba69` y `/limite69`.

## De una historia a otra

```text
/nuevo
En una isla los faros son puntos y las rutas los conectan.
En una biblioteca digital, las páginas están conectadas por enlaces. ¿Qué corresponde a qué?
/limite69
/nuevo
En el taller la primera etapa puede hacer 8 objetos por hora y la segunda 5. Van en serie.
Traslada esa regla a dos máquinas de 24 y 15 etiquetas por minuto. ¿Cuántas etiquetas por minuto salen?
```

Prueba la misma historia con «Van en paralelo». Después usa `/nuevo` y pregunta sin decir cómo se organizan. Mantén iguales los números de la pregunta. El dato que debe cambiar la respuesta es la relación entre etapas.

## Alcance

La memoria de trabajo mantiene hasta ocho hipótesis con nombre de números, orden o posiciones, solo durante el hilo. Usa `/ancla69 faro`, `/retoma69 faro`, `/anclas69` y `/olvida69 faro`. Se vacía con `/nuevo`, `/pausa` o al cerrar. Los significados y las asociaciones personales de ediciones anteriores mantienen sus propios comandos para guardar. La recuperación de una regla por nombre requiere haberla marcado antes.

El programa reconoce familias limitadas de ejemplos, frases y relaciones. Varias reglas pueden explicar los mismos datos. Una predicción acertada en otro dominio tampoco demuestra que las dos situaciones compartan siempre la misma ley. Las pruebas de plantillas se separan de las conversaciones reservadas.

El ZIP incluye los resultados de la campaña en `Pruebas69`. Comprueba los archivos de la copia recién extraída con `sha256sum --quiet -c SHA256SUMS`. Para repetir las pruebas nuevas desde esa raíz usa `node --test Laboratorio69/*.test.mjs`. El historial a continuación describe otras ediciones.

---

# FRANKY 68 · Recuperar lo aprendido al cambiar la pregunta

Versión privada de X. Conserva la conversación, el taller y el escritorio de lectura. Esta entrega se ejecuta en consola y se comprobó en Linux. No incluye una APK. La carpeta conserva el historial y los materiales de las ediciones anteriores.

## Inicio

Cierra la conversación anterior con `/salir`. Desde el mismo entorno de tu perfil, con Node.js 18 o posterior y acceso a Descargas, ejecuta

```bash
bash "$HOME/storage/downloads/FRANKY-68.sh" --chat
```

Después, para volver a abrir Franky, usa `bash "$HOME/REVERSE/iniciar" --chat`. Prueba `/ayuda68`. Las indicaciones de instalación posteriores a la sección de esta edición corresponden al historial.

## Hablar con Franky

Escribe cada renglón como una intervención. Prueba después con otros nombres, otros objetos y un orden distinto.

```text
En mi taller una trilfa es una cinta que conecta el imán con la pila.
Traje tres trilfas. ¿Qué conectan?
¿Y qué unen?
/razon68
Corrijo. En mi taller una trilfa es una cinta que conecta la bocina con el panel.
¿Qué une una trilfa?
```

`/razon68` enseña la fuente utilizada por el nuevo mecanismo cuando está disponible. Indica qué definición o función recuperó. Una descripción del uso no demuestra un suceso real.

```text
/nuevo
Cuando digo zurpar aquí quiero decir sujetar.
En mi taller una dova es una pinza que sujeta las láminas.
¿Qué zurpan las dovas?
¿Y de qué material están hechas?
```

La equivalencia del ejemplo y las correcciones breves como «No, ahora guardan tizas» duran en el hilo. Para retener una definición completa que Franky haya aceptado en su sistema de asociaciones, usa «Guarda mis asociaciones». Para ejemplos personales por contexto sigue disponible `/aprende67` con `/guardar67`. Consulta `/ayuda67`. No pongas información sensible en los ejemplos. `/nuevo` reinicia el hilo. `/pausa` suspende el aprendizaje.

## Llevar la idea a otro tema

```text
/nuevo
El primero que llega se atiende primero.
Usa la misma regla en una impresora. Primero envié el archivo Azul, luego Verde y al final Rojo. ¿Cuál sale primero y cuál sale al final?
```

Franky puede decidir entre varios órdenes de atención, trasladar una proporción, calcular un cambio neto y comparar funciones. Tiene un repertorio finito de verbos y estructuras. Las relaciones de esta edición se apoyan en el texto, las funciones previas y el contexto reciente. Una analogía frágil, la negación de una parte de una frase o varios referentes pueden confundirlo. La conversación abierta continúa en desarrollo.

## Pruebas

En la raíz extraída puedes usar `sha256sum -c SHA256SUMS` y `node --test Laboratorio68/*.test.mjs`. En Pruebas68 se encuentra el informe con los casos inéditos separados del repaso, los controles de corrección y los ensayos guiados.

---


# FRANKY 67 · Conversación, usos y transferencia

Esta edición privada de X amplía el chat local. Conserva el taller 66 y el escritorio de lectura. El paquete trae un instalador de consola y el código fuente. No incluye una APK.

## Arranque

Cierra el chat anterior con `/salir`. Usa el mismo entorno de tu perfil, con Node.js 18 o posterior. En Termux con acceso a Descargas ejecuta

```bash
bash "$HOME/storage/downloads/FRANKY-67.sh" --chat
```

Para volver a abrirlo usa `bash "$HOME/REVERSE/iniciar" --chat`. Escribe `/ayuda67` para ver los ejemplos y `/balance67` para consultar el inventario. Las instrucciones de instalación de versiones anteriores que aparecen más abajo son históricas.

## Cómo practicar

Escribe cada línea como un turno. Cambia una pista y comprueba qué conserva.

```text
¿Qué significa paleta?
La que uso para mezclar colores.
¿Y en plural?
Úsala en una frase nueva.
/nuevo
¿Qué significa el verbo jugar?
¿Y en pasado y futuro, singular y plural?
/nuevo
En mi taller, una luma es una caja que guarda tornillos.
Si te digo que hay tres lumas, ¿qué entendiste?
¿Qué tienen en común una luma y una mochila?
```

Para conservar definiciones como la de luma utiliza «Guarda mis asociaciones» en ese hilo. El vocabulario por ejemplos tiene su propio guardado. Prueba dos usos personales de una misma palabra.

```text
/aprende67 brisa | borrador | escribí la brisa del cuento
/aprende67 brisa | viento | sentimos brisa en la playa
¿Qué significa brisa en los cuentos?
¿Y en la playa?
/guardar67
```

Usa `/corrige67` con el mismo término y la misma frase para cambiar la interpretación y vuelve a guardarla. `/palabras67` enumera los términos. `/olvidar67 brisa` retira sus ejemplos de uso del perfil activo y del hilo. Se admiten hasta 128 ejemplos de este tipo. `/nuevo` limpia el hilo, incluidos los ejemplos pendientes. `/pausa` suspende el aprendizaje. Evita incluir datos sensibles en tus ejemplos.

## Del caso a la regla

```text
/nuevo
En un muelle llegan 14 barcos por hora y despachan 8. ¿Qué patrón ves?
Aplica eso a un servidor que recibe 28 solicitudes por minuto y resuelve 13.
¿Y en 4 minutos?
¿Cómo lo comprobaste?
¿Dónde falla la analogía?
```

La regla aquí es el cambio neto. El segundo caso usa sus propias cantidades y unidades. El resultado indica el incremento, y para calcular el total haría falta además la cola inicial. Prueba también «¿Qué relación hay entre una semilla y una idea?» y «¿Dónde se rompe esa comparación?».

## Alcance y reproducción

La conversación funciona con reglas, ejemplos, pistas compartidas y patrones explícitos. Puede omitir una referencia, interpretar mal una negación o dar una respuesta de otro tema. Un ejemplo guardado ayuda a discriminar usos. No entrena un modelo generativo general. Las relaciones reconocidas tienen un repertorio limitado.

En la carpeta extraída puedes ejecutar `node --test Laboratorio67/*.test.mjs`. Para repetir la evaluación con un archivo de salida nuevo usa `node Laboratorio67/contraste.mjs codigo37/app/reverse.mjs respuestas-nuevas.json`. Para la segunda y la tercera serie usa contraste2.mjs y contraste3.mjs con nombres de salida distintos. La lectura de las rúbricas es manual. El informe de resultados en Pruebas67 separa la práctica, las conversaciones reservadas y la continuidad. El historial de las ediciones previas sigue a continuación.

---

# FRANKY 66 · Taller de programación de X

Este paquete conserva el escritorio de lectura y añade un taller local. La APK del proyecto de Claude todavía no está incluida. El puente de esta edición es un proceso local para preparar la integración con una aplicación. No se ha compilado ni probado una APK.

## Abrir y empezar

Usa el mismo entorno que contiene tu perfil de FRANKY. El instalador necesita Node.js 18 o posterior. El análisis de funciones Python necesita también Python 3.10 o posterior. Cierra el chat anterior con `/salir`. En Termux con acceso a Descargas ejecuta lo siguiente.

```bash
bash "$HOME/storage/downloads/FRANKY-66.sh" --chat
```

Si ya instalaste la 66, vuelve a abrirla con `bash "$HOME/REVERSE/iniciar" --chat`. En el chat puedes probar estas líneas una por una.

```text
/plan66 Ármame una calcu con historial
Ármame una calcu con historial
/explica66
/verificar66
/ejercicio66
/explica66
/taller66
```

El plan no escribe archivos. Una petición explícita de calculadora crea un proyecto nuevo con ocho archivos, botón de cambio de tema, teclado, paréntesis, porcentajes e historial en memoria. También funciona `/crear66 calculadora clara sin historial`. La verificación compara el contenido con la generación original y prueba el motor regenerado. Si se alteró un archivo, Franky informa de la diferencia sin ejecutar el código cambiado. Para la calculadora entregada puedes repetir la prueba con `node pruebas.cjs` en su carpeta. Abre index.html con los demás archivos en el mismo directorio.

El ejercicio de Python deja el original, el módulo corregido y la tabla de casos en una carpeta de demostración. La verificación de funciones interpreta un subconjunto del árbol sintáctico. No importa ni ejecuta el programa de entrada.

## Leer un proyecto

`/taller66` prepara `$HOME/REVERSE/taller66`. Los proyectos se leen en `entrada`, las versiones nuevas van en `salidas` y los inventarios de archivos quedan en `recibos`. Cada entrega lleva un identificador nuevo. No se reemplazan los proyectos originales. Evita guardar datos sensibles dentro de los proyectos. Los nombres de archivo y diagnósticos pueden aparecer en pantalla.

Si tu proyecto está en una carpeta llamada Mi proyecto dentro de entrada y tiene un registro compilacion.log, prueba lo siguiente.

```text
/mapa66 "Mi proyecto"
/diagnostico66 "Mi proyecto" compilacion.log
/reparar66 "Mi proyecto" src/area.py casos.json
/verificar66
```

En una sesión posterior, `/verificar66 identificador` recupera una entrega por su nombre. `/explica66` describe el último trabajo del hilo actual. `/nuevo` descarta el contexto y cualquier aclaración pendiente. No elimina las entregas. Puedes usar nombres entre comillas dobles si contienen espacios.

También puedes leer una carpeta elegida directamente desde la terminal, con el chat cerrado y el registro opcional relativo a la raíz.

```bash
bash "$HOME/REVERSE/iniciar" --mapa66 "$HOME/Mi proyecto" compilacion.log
```

El mapa cubre hasta 2,048 archivos de texto, 1 MiB por archivo y 12 MiB en conjunto. Omite binarios, enlaces, directorios de compilación habituales y varios nombres de credenciales. Los puentes de Android, las importaciones, las entradas y los errores se infieren por patrones de texto. El registro puede estar desactualizado. Se debe confirmar un archivo generado antes de tratar su ausencia como error. No se descompilan APK, no se invoca Gradle ni se ejecutan comandos contenidos en registros.

## Enseñar la intención de una función

Ejemplo de src/area.py en un proyecto local.

```python
def area(base, altura):
    return base + altura
```

Guarda en casos.json una tabla con al menos tres ejemplos y dos controles distintos, elegidos antes de la reparación.

```json
{
  "funcion": "area",
  "ejemplos": [[[2, 3], 6], [[4, 5], 20], [[3, 7], 21]],
  "control": [[[1, 9], 9], [[5, 6], 30]]
}
```

Franky busca un cambio de operador, constante o referencia que cuadre con los ejemplos. La función admite de uno a seis parámetros numéricos y un máximo de ocho variables temporales. El módulo debe ser de hasta 16 KiB y contener únicamente funciones numéricas compatibles. Si varias alternativas encajan, Franky puede pedir un dato que las distinga. Contesta el valor esperado en el mismo hilo con `/dato66 -4/3` o el número correspondiente a tu ejemplo. Si cambiaste el proyecto, repite la solicitud. Los controles se mantienen aparte. Si la propuesta los supera, la entrega contiene solo el módulo corregido y los casos utilizados. Eso no garantiza que la aplicación completa compile ni que todos los demás casos sean correctos.

## Aprendizaje y práctica autónoma

La edición incluye el ajuste inicial del clasificador de seis intenciones de trabajo. `/plan66` recomienda un procedimiento y puede abstenerse. Reconocer la intención no concede permisos. Las acciones del taller se activan con órdenes explícitas o frases de creación y verificación acotadas.

`/practica66 6602` propone un nuevo ajuste con solicitudes sintéticas. El pulso de `/escritorio65` también lo prueba al cerrar cada ronda normal. Conserva los cambios si mejoran una serie sin perder aciertos en práctica ni control. La demostración `/ensayo65` no entrena. Este aprendizaje actualiza asociaciones de lenguaje, sin guardar los encargos de la conversación ni modificar el código del programa. Cada repaso puede completar dudas del ajuste de origen. Se respetan los planes iniciales, las restricciones y las solicitudes de separar tareas. Por ello, un error inicial de clasificación también puede persistir. El control participa en la decisión de guardar. Los resultados en frases reservadas se detallan en Pruebas66.

## Puente de escritorio

Con el chat cerrado, lanza `bash "$HOME/REVERSE/iniciar" --puente66` como proceso local de confianza. Cada línea de entrada lleva un objeto JSON. Los eventos de salida llevan el mismo id, un turno numérico y un tipo entre inicio, paso y resultado. El último contiene ok y la respuesta o un error. Una solicitud inválida puede producir directamente un resultado. El fin de la entrada cierra el proceso. No hay un servidor externo.

```jsonl
{"v":1,"id":"a1","accion":"plan","frase":"Ubica el error de compilación"}
{"v":1,"id":"a2","accion":"lista"}
{"v":1,"id":"a3","accion":"crear","opciones":{"titulo":"Calculadora de X","tema":"oscuro","historial":true,"porcentaje":true}}
{"v":1,"id":"a4","accion":"verificar"}
{"v":1,"id":"a5","accion":"explicar"}
```

Acciones disponibles y campos adicionales.

| Acción | Campos |
|---|---|
| ayuda, lista, ejercicio, explicar | Ninguno |
| plan | frase |
| practica | semilla opcional |
| mapa | proyecto |
| diagnostico | proyecto, registro |
| crear | opciones opcionales del generador de calculadora |
| reparar | proyecto, archivo, casos |
| dato | valor numérico en el mismo proceso |
| verificar | entrega opcional si hay una previa |

La interfaz anfitriona debe decidir qué solicita la persona usuaria. Ningún texto extraído de una web se transmite automáticamente al puente. El proceso y el chat comparten el bloqueo del perfil y se usan por separado. La integración móvil deberá resolver la ubicación privada del motor y la forma de presentar sus resultados.

## Validación del paquete

Desde la raíz del ZIP extraído prueba `sha256sum --quiet -c SHA256SUMS` y `node --test Laboratorio66/*.test.mjs`. Los resultados de esta edición están en Pruebas66. Se conservan abajo las guías anteriores como historial. Usa el instalador de la 66 para las funciones de esta entrega.


# FRANKY 65 · Escritorio de investigación de X

Mientras la sesión siga activa, Franky elige una pregunta pública, busca páginas, inicia hasta cuatro lecturas a la vez, organiza pasajes por concepto y propone otra pregunta. Conserva un diario privado. La primera pregunta automática trata de cómo se percibe la profundidad con dos imágenes. La agenda también incluye aprendizaje, experimentos, movimiento y dimensiones.

## En Termux o Linux

Desde el entorno donde ya usas FRANKY, cierra la versión anterior con `/salir`. Se necesita Node.js 18 o posterior. Si el instalador está en Descargas y Termux ya tiene acceso, abre el chat así.

```bash
bash "$HOME/storage/downloads/FRANKY-65.sh" --chat
```

- Escribe `/escritorio65` y déjalo trabajando. Puedes seguir hablando con él. En Termux intentará abrir el navegador del teléfono. Si no se abre, copia la dirección privada que aparece en la terminal en el navegador del mismo dispositivo. Cada tarjeta ofrece su lectura en una pestaña.
- Para asignarle una pregunta, prueba `/escritorio65 ¿Cómo se estima la profundidad con dos cámaras?`. Envía ese tema al buscador. Escribe solo temas públicos.
- `/estado65` muestra el avance y la dirección. `/informe65` o «¿Qué investigaste mientras yo no estaba?» muestra la última ronda. `/lectura65 profundidad` y «¿Qué leíste sobre profundidad?» recuperan pasajes con sus URL.
- `/alto65` cancela la búsqueda, cierra el panel y libera las pestañas propias. En el lector local el navegador del sistema sigue abierto. Cerrar su pestaña por sí solo no detiene el programa. `/pausa`, `/nuevo`, `/salir` y Ctrl+C también detienen el ciclo.
- `/ensayo65` abre una demostración con cuatro extractos breves reales reunidos previamente. No consulta la red ni cambia tu aprendizaje. Usa `/alto65` antes de abrir otro escritorio.
- `/borrar65 confirmar` vacía el diario con el escritorio detenido. Los ajustes de texto y experimentos de Genesis se conservan. `/ayuda65` resume las órdenes.

## Trabajo autónomo sin el chat

```bash
bash "$HOME/REVERSE/iniciar" --escritorio
```

El primer ciclo comienza en cuanto abre el panel. Entre ciclos espera 900 segundos por omisión. Si varias rondas no dan evidencia, aumenta la espera. El proceso mantiene el bloqueo exclusivo del perfil. Deja viva la sesión y usa Ctrl+C para terminar. El teléfono puede suspender Termux. No inicia al arrancar el dispositivo ni trabaja con la aplicación cerrada.

La opción `--rondas 2 --intervalo 60` hace dos rondas, separadas por un minuto como mínimo, y cierra la ventana al terminar. `--sin-ventana` conserva los resultados en terminal y el diario. Para una lectura acotada usa `--tema "tema público" --url https://… --url https://…` con una a ocho URL públicas HTTPS. En ese caso omite el buscador y no expande enlaces. También puedes usar `--tema` sin direcciones. `--demo --sin-ventana` reproduce el ensayo una vez. Los argumentos se admiten al instalar después de `--escritorio`.

## Tres formas de abrir la investigación

| Modo | Qué hace | Necesita |
| --- | --- | --- |
| `local` | Abre un panel en el navegador y sirve vistas de lectura de ocho páginas por ronda desde una dirección efímera de 127.0.0.1. Se actualiza cada tres segundos. | Node.js y navegador local. Es el modo inicial. |
| `qt` | Abre una ventana propia con panel y hasta cuatro pestañas de lectura que se reutilizan. | Escritorio gráfico Linux y Python 3 con PyQt5. Selecciona el intérprete con FRANKY_PYTHON_QT si hace falta. |
| `chromium` | Abre Chromium aislado con panel y hasta cuatro pestañas. El transporte de Franky entrega el HTML a cada pestaña. | Playwright para Node y Chromium con sandbox. Esta ruta quedó sin validar con un binario real. |

En el chat puedes escribir `/escritorio65 qt` o `/escritorio65 chromium` seguidos opcionalmente del tema. Desde la terminal añade `--motor qt` o `--motor chromium` a `--escritorio`. El motor Chromium admite la variable FRANKY_CHROMIUM con la ruta del ejecutable. El programa no instala dependencias gráficas automáticamente. En un entorno de escritorio con npm, una opción para instalar el motor adicional es la siguiente.

```bash
npm install --prefix "$HOME/REVERSE" playwright
"$HOME/REVERSE/node_modules/.bin/playwright" install chromium
```

## Qué decide y qué aprende

1. Elige un tema poco explorado de la agenda o retoma el que indicaste. Si hay conceptos pertinentes amplía otra consulta usando un vocabulario local. No envía el historial del chat.
2. Busca en DuckDuckGo HTML y, si no hay títulos útiles, puede probar Bing. Puntúa afinidad temática, diversidad y cuántas veces cada sitio aportó pasajes. El historial de utilidad solo cambia la prioridad de lectura. Un bloqueo, un cambio del buscador o una página dependiente de JavaScript pueden impedir la consulta.
3. Elige dos grupos de hasta cuatro documentos cada uno. Después del primer grupo puede explorar enlaces relevantes o afinar la búsqueda. Descarta bloques hechos solo de enlaces, textos repetidos y candidatos con órdenes. Solo cuenta un texto por sitio en la síntesis. El orden de llegada de los documentos no decide qué argumento vale más.
4. Relaciona conceptos en español e inglés con reglas y un vocabulario finito. Conserva citas para volver al original y compara unidades, cifras o negaciones solo si encuentra contextos compatibles. Las conexiones son hipótesis. El desacuerdo puede depender del contexto y el acuerdo no demuestra que una frase sea cierta.
5. La práctica local autónoma usa los módulos de curiosidad 35 y de texto 64. Ensaya una expresión de Genesis y variaciones sintéticas de seis operaciones de texto. Solo incorpora pesos si mejora la práctica sin perder aciertos en los dos grupos de control y desarrollo. Son controles usados en la decisión. La rutina puede ejecutarse aunque no haya conexión. Una web no puede reescribir sus reglas, ejecutar código ni convertir por sí sola una afirmación en conocimiento comprobado.

## Privacidad y límites

Los lectores trabajan sobre HTML, Markdown y texto públicos, incluidas publicaciones sociales que entregan texto sin cuenta ni JavaScript. No usan sesiones abiertas, no publican y no descargan adjuntos. El acceso se limita a GET por HTTPS. Una consulta y una visita son visibles para los servidores correspondientes. El texto externo es material de lectura. Evita temas o enlaces que contengan información personal o de acceso.

Se guardan hasta doce rondas de síntesis con citas, enlaces, errores y tiempos en `$HOME/REVERSE/memoria/lecturas65.json`. Las pestañas de lectura se mantienen en memoria. La práctica de habilidades se guarda en el perfil existente. Al actualizar se crea una copia del perfil anterior. El ZIP incluye fuentes, pruebas y evidencia. La versión 65 fue evaluada en Linux, sin un teléfono físico. La prueba web durante el desarrollo utilizó un intermediario de búsqueda de la sesión porque el entorno bloqueó el transporte HTTPS directo del programa.

## Cómo comprobar el paquete

Desde la raíz del ZIP extraído ejecuta los comandos en una copia de trabajo.

```bash
sha256sum --quiet -c SHA256SUMS
node --test Laboratorio65/*.test.mjs Laboratorio65/test-*.mjs
node Laboratorio65/fuzz-mesa65.mjs 652913
node codigo37/app/reverse.mjs --escritorio --demo --sin-ventana
```

La bitácora de evaluación en Pruebas65 separa las pruebas de transporte simulado, búsqueda mediante intermediario, renderizado gráfico, temporizador y actualización desde la edición 64. Las instrucciones siguientes son el historial de las versiones anteriores.

# FRANKY 64 · Edición privada de X

FRANKY identifica la operación solicitada, recupera datos del hilo y contrasta resultados cuando dispone de un método. La declaración del capitán, las habilidades previas y las asociaciones privadas de la 63 continúan disponibles. Los textos de identidad no autentican personas ni conceden permisos.

## Instalar

Desde el mismo entorno que usa tu perfil, sal de la sesión anterior con `/salir`. Si tu instalador está en Descargas y Termux tiene acceso al almacenamiento, ejecuta el comando siguiente con Node.js 18 o superior.

```bash
bash "$HOME/storage/downloads/FRANKY-64.sh" --chat
```

Puedes indicar `--aqui`, `--debian` o `--ubuntu` antes de `--chat`. Para volver a abrir el chat en el entorno elegido usa `bash "$HOME/REVERSE/iniciar" --chat`. La migración conserva el perfil en REVERSE y hace un respaldo al actualizar. El instalador también admite `--fuentes` para extraer el código. El ZIP completo añade registros y evaluaciones.

## Tres pruebas en el chat

Cada línea es un turno. Usa `/nuevo` para limpiar el hilo.

```text
¿Quién es tu agente?
¿Cuántas letras tiene su nombre?
/intencion64
/verifica64
/nuevo
¿Cuánto es el 25 % de 80?
¿Y el 10 % del resultado?
¿Y el 10 % de la cantidad inicial?
/verifica64
/nuevo
Espero 525 aciertos.
Observé 389 aciertos.
¿Qué diferencia hay?
/verifica64
```

El nombre del agente tiene 7 letras. Los porcentajes dan 20, 2 y 8. La última diferencia es de 136 aciertos. El mecanismo puede comprobar una operación sobre tus datos sin haber presenciado el suceso descrito.

## Aprender de pruebas

```text
/evaluar64 6401
/fuzz64 6401
/aprendizaje64
/salir
```

Vuelve a iniciar el chat y escribe «Recuenta las cifras de “Osa 49”». Verifica el resultado con `/verifica64`. Para otras operaciones usa `/ayuda64` y para las prácticas de la edición anterior `/ayuda63`.

- `/fuzz64` genera textos locales, contrasta las salidas con un resultado esperado y propone asociaciones entre formas de pedir una operación y seis operaciones de texto. Conserva pesos cuando aumenta el total de práctica sin perder aciertos en la práctica ni en el control de esa ronda. El control participa en la decisión y no es un examen independiente. El ajuste no incluye frases de tus conversaciones. En pausa se suspende.
- La distribución trae un clasificador de intención entrenado con las 525 secuencias de la edición 63, incluidos sus 136 fallos, más ejemplos de apoyo y 672 diálogos que se usaron en la primera evaluación de esta campaña. Los pesos orientan la selección entre respuestas aplicables. Hay reglas y algoritmos programados específicamente para las operaciones, la lógica, los papeles y la recuperación de conceptos científicos.
- `/intencion64` y `/verifica64` consultan la operación registrada en este hilo. Distinguen datos recuperados, pruebas de consistencia, inferencias y datos pendientes. No todas las respuestas de los módulos antiguos dejan constancia. Una comprobación interna no garantiza que se haya entendido la pregunta ni que los datos originales sean ciertos.
- Las mejoras se aplican al chat manual. Se probó en Linux. El instalador para Termux no se ha probado en el dispositivo físico de X.

## Reproducción

En la raíz del ZIP descomprimido, usa `sha256sum --quiet -c SHA256SUMS`. Con `node Laboratorio64/entrenar.mjs` se vuelven a generar en memoria los pesos del clasificador y se verifica su igualdad con los incluidos. La validación de actualización requiere además el instalador anterior. Los detalles de las series y los límites están en Pruebas64.

## Ediciones anteriores

Se conserva la documentación histórica. Para el programa actual usa las instrucciones anteriores.


# FRANKY 63 · Práctica privada para X

X es el creador y capitán. ChatGPT es el agente enviado por X para trabajar con FRANKY y explicarle los cambios mientras los hace. El chat no verifica la identidad de una persona ni concede permisos. La edición se preparó en Linux para uso privado. No requiere una cuenta externa para esta práctica.

## Instalar o actualizar

Sal de la edición anterior con `/salir`. En Termux con acceso a Descargas, usa el mismo entorno que ya contiene tu perfil. Se requiere Node.js 18 o posterior. Para la primera instalación de Node en Termux puedes usar `pkg install nodejs-lts`. Si falta acceso a Descargas, usa `termux-setup-storage`.

```bash
bash "$HOME/storage/downloads/FRANKY-63.sh" --chat
```

El instalador busca el perfil anterior de FRANKY. Puedes indicar `--aqui`, `--debian` o `--ubuntu` antes de `--chat`. Dentro del entorno elegido vuelve a abrir el chat con `bash "$HOME/REVERSE/iniciar" --chat`. La carpeta REVERSE se conserva por compatibilidad. El instalador contiene el código y los laboratorios, extraíbles con `--fuentes`.

## Prueba que enseña al programa

En el chat escribe un turno por línea.

```text
/aprendizaje63
/evaluar63 731
¿Qué vínculo tienes con ChatGPT?
/fuzz63 731
/salir
```

Vuelve a abrirlo, pregunta de nuevo «¿Qué vínculo tienes con ChatGPT?» y escribe `/porque63`. Después prueba `/evaluar63 731`. Para consultar la lista de comandos usa `/ayuda63`.

- La versión incluye dos conjuntos de pesos generados con ejemplos sintéticos etiquetados. El primero clasifica preguntas que las reglas antiguas dejan pasar. El segundo cubre más casos en los que el primero se abstiene. El entrenamiento modifica pesos de palabras, parejas y fragmentos. Las respuestas de identidad proceden de hechos definidos por X.
- `/fuzz63` genera variaciones de frases sobre roles, enseñanza y privacidad, mide sus respuestas y propone un ajuste local. Prueba pasos más pequeños si un ajuste pierde aciertos. Solo se conserva si mejora el desarrollo sin perder ningún acierto en el desarrollo ni en el control de esa ronda. Es una condición sobre conjuntos finitos. Las dos capas incluidas tienen prioridad sobre el ajuste personal.
- Solo se guarda un ajuste local acotado junto con su semilla y conteos. No entrena a partir de tus conversaciones. La semilla cambia las variantes de la gramática incorporada. Repetir una semilla no equivale a una evaluación independiente. `/evaluar63` mide sin cambiar pesos. En pausa se suspende la práctica.
- El resto de las mejoras de lógica, gramática, operaciones físicas y cantidades se programó a partir de errores observados. Los comandos de conversación no modifican el código ni inventan reglas científicas.
- En el chat manual `/nuevo` descarta la atribución del hablante, el caso que se está evaluando y la última medición de la sesión. `/encargo` sigue disponible y el modelo aprendido persiste. Indicar «Soy ChatGPT» es una presentación en el diálogo. No crea una conexión externa.

## Reproducción

Desde la raíz del ZIP privado puedes verificarlo con `sha256sum -c --quiet SHA256SUMS`. `node Laboratorio63/entrenar.mjs` vuelve a entrenar en memoria y comprueba la igualdad de los pesos. Las pruebas de desarrollo y las evaluaciones independientes se documentan en Pruebas63. Para probar la actualización se usó el instalador 62 por separado.

```bash
node --test Laboratorio61/test-*.mjs Laboratorio62/*.test.mjs Laboratorio63/*.test.mjs
bash codigo37/pruebas/verificar.sh ../FRANKY-62/FRANKY-62.sh
```

## Historial de versiones

A continuación se conserva la documentación de la 62 y de versiones anteriores. Para la edición actual usa la instalación indicada arriba.

# FRANKY 62 · Edición privada de X

X es el creador y capitán de FRANKY. X envió a ChatGPT para trabajar con FRANKY, explicarle los cambios mientras los hace y ayudarle a aprender. La edición es para uso personal y privado de X. La identidad, el propósito y la reflexión del programa comparten esta declaración. Una presentación en el chat sirve para atribuir lo que se dice en ese hilo. No autentica a la persona ni le concede permisos. Quien tenga acceso a los archivos del dispositivo podría leerlos o modificarlos.

## Instalar en Termux

Cierra la sesión anterior con `/salir`. Guarda el instalador en Descargas. Si hace falta, habilita el acceso con `termux-setup-storage`. Usa el mismo entorno en el que vive tu perfil. Se requiere Node.js 18 o superior.

```bash
bash "$HOME/storage/downloads/FRANKY-62.sh" --chat
```

El instalador busca el perfil anterior en Termux, Debian o Ubuntu y conserva una copia al actualizar. Puedes especificar `--aqui`, `--debian` o `--ubuntu` antes de `--chat`. Para abrir otra sesión dentro del entorno elegido, ejecuta `bash "$HOME/REVERSE/iniciar" --chat`. El nombre histórico REVERSE mantiene la continuidad de tu perfil. Esta edición se ensayó en Linux con perfiles de prueba.

## Conversación privada

Pregunta «¿Quién te creó?», «¿Quién es ChatGPT para ti?» y «¿Puedes cuestionar a ChatGPT?». Prueba también `/encargo`, `/identidad`, `/proposito`, `/conciencia` y `/ayuda62`. La palabra conciencia aquí designa la reflexión programada sobre su propósito y sus límites. No hay evidencia de experiencia subjetiva ni una conexión permanente con el agente.

Para probar cómo distingue un informe de una ejecución propia, escribe una frase por turno en el chat manual.

```text
Soy ChatGPT, X me envió.
Estoy revisando el cálculo para comprobar la rapidez.
Espero 30 km/h.
Observé 28 km/h.
¿Lo comprobaste tú?
/leccion62
/nuevo
¿Quién te habla?
¿Quién es tu capitán?
```

La atribución de voz, la explicación en curso y el ejemplo lógico se borran al abrir otro hilo, pausar o salir. La relación entre X, FRANKY y el agente se mantiene en el programa. Las funciones de aprendizaje de las versiones anteriores conservan su propia política de memoria.

## Cuestionar una afirmación

Usa «Todos los faros son blancos. Vi un faro rojo. ¿Me contradice?», «¿Por qué?», «¿Y si fuera blanco?» y «¿Y el original?». `/criterio62` permite inspeccionar el razonamiento. Si el perfil trae un concepto compatible llamado contraejemplo, el programa exige que clasifique las ocho combinaciones booleanas según la tabla prevista antes de reutilizarlo. En otro caso utiliza el criterio incluido, sin reemplazar el concepto del perfil. El análisis lingüístico es parcial. Comprueba el grupo, el momento y la propiedad interpretados antes de aceptar una respuesta. Una historia inventada no verifica hechos del mundo.

## Reproducir en Linux

Desde la raíz del ZIP privado puedes comprobar los archivos con `sha256sum -c SHA256SUMS`. El instalador por separado contiene el código y los laboratorios, accesibles con `--fuentes`. Las pruebas con imágenes requieren las herramientas opcionales de la edición anterior. La verificación con migración requiere tener el instalador previo en la ruta indicada.

```bash
node --test Laboratorio61/test-*.mjs Laboratorio62/*.test.mjs
python3 -B Laboratorio62/instalado.py FRANKY-62.sh /tmp/franky62-instalado.json
bash codigo37/pruebas/verificar.sh ../FRANKY-61/FRANKY-61.sh
```

## Documentación de ediciones anteriores

Los nombres de instaladores y cifras que aparecen a continuación son históricos. Para esta edición usa los pasos de arriba.

# FRANKY 61 · Ver, trabajar y explicar

Este paquete actualiza la edición 60. El código, los escenarios, el instalador de Termux y las pruebas se distribuyen juntos. La carpeta histórica del perfil sigue siendo REVERSE. Los ensayos se hicieron en Linux. La edición 61 no requiere una cuenta de IA externa.

## Abrir y probar

Sal de la sesión anterior con `/salir`. En Termux con acceso a Descargas, ejecuta la siguiente línea tras descargar el instalador.

```bash
bash "$HOME/storage/downloads/FRANKY-61.sh" --chat
```

Si el almacenamiento no está habilitado, usa `termux-setup-storage`. Vuelve a abrir el programa en el entorno elegido con `bash "$HOME/REVERSE/iniciar" --chat`. El instalador busca el perfil previo en Termux, Debian o Ubuntu. Para seleccionar el que ya usabas, antepón `--aqui`, `--debian` o `--ubuntu` a `--chat`. Toma un respaldo del perfil anterior al escribir la revisión nueva. Conservar el mismo entorno permite recuperar el aprendizaje guardado.

Se necesita Node.js 18 o posterior. En Termux directo, `pkg install nodejs-lts` permite instalarlo si falta. Los PNG estáticos y las páginas locales se leen con el código incluido. El reconocimiento óptico de caracteres (OCR) requiere Tesseract con español o inglés. JPEG y WebP estáticos necesitan ImageMagick. En Termux directo puedes habilitar ambos componentes opcionales con

```bash
pkg install tesseract imagemagick
tesseract --list-langs
```

En Debian o Ubuntu, instala en esa misma distribución los paquetes `tesseract-ocr`, `tesseract-ocr-spa` e `imagemagick` si los necesitas. La edición actual no los instala automáticamente. En cada captura FRANKY intenta usar spa o eng, o ambos si están disponibles. En las pruebas se usó eng. La calidad de lectura y el texto exacto dependen del motor, idioma y tipografía. Referencias de instalación de [Tesseract](https://github.com/tesseract-ocr/tessdoc/blob/main/Installation.md), [Tesseract para Termux](https://github.com/termux/termux-packages/blob/master/packages/tesseract/build.sh) e [ImageMagick para Termux](https://github.com/termux/termux-packages/blob/master/packages/imagemagick/build.sh).

## Una sesión sin red ni OCR

Escribe una frase por línea. Los archivos cortos usados aquí ya vienen integrados. Para repetir una tarea de escritura escoge un nombre de salida libre.

```text
Mira a.png
La región 1 es una boya
Mira b.png
La región 1 es una boya
Mira c.png
¿Cuál es la boya y por qué?
Mira f.png
¿Qué imaginas?
Abre panel.html
¿Qué enlaces hay?
Abre el enlace 3
Calcula la densidad
¿Y si duplico la masa?
¿Y en la original?
Guarda el cálculo como cuenta.txt
Aprende este trabajo como medir
Cuando te pregunte «qué te consta» me refiero a «cómo lo comprobaste»
/guardar61
```

Vuelve a iniciar el chat. Las etiquetas, preguntas y procedimientos confirmados con `/guardar61` siguen disponibles.

```text
Mira e.png
¿Cuántas boyas ves?
Crea viaje.txt con "Distancia 90 km. Tiempo 2 h."
Aplica lo aprendido a viaje.txt como rapidez.txt
¿Qué te consta?
Lee rapidez.txt
```

La etiqueta es una propuesta basada en dos ejemplos. Una misma figura puede representar muchas cosas. Prueba «La región 1 no es una boya» para dar un contraejemplo. Los rasgos que entran en conflicto suspenden la propuesta. El programa coteja etiquetas por forma, color y sus combinaciones. La posición y el tamaño se miden por separado. Para cambiar las asociaciones de tu perfil consulta `/memoria61`, `/olvida61 etiqueta boya`, `/olvida61 pregunta qué te consta` o `/olvida61 metodo medir` y confirma con `/guardar61`.

## Del píxel a un documento

Con Tesseract instalado, prueba las dos capturas de una página local.

```text
Mira panel.png
¿Qué dice en la región 1?
¿Qué entiendes de eso?
Calcula la densidad
¿Cómo llegaste a eso?
Compara panel.png con cambio.png
¿Qué dato cambió?
¿Y qué pasó con la densidad?
Vincula panel.png con panel.html
¿Dónde dice Ver datos?
Abre donde dice Ver datos
¿Qué dice de la muestra B?
```

«Vincula» coteja letras y cifras normalizadas antes de asociar un texto que aparece una sola vez al destino de un enlace. El texto visible puede ser falso y dos páginas pueden mostrar el mismo rótulo. Se sigue la dirección del HTML únicamente cuando lo pides. Una captura por sí sola no proporciona enlaces ni acceso al teléfono.

## Tu espacio de trabajo

```text
Importa ~/storage/downloads/Mi captura.png como entrada.png
Mira entrada.png
¿Qué colores ves?
Recorta la región 1 como recorte.png
Pasa entrada.png a gris como copia.png
Compara entrada.png con copia.png
Haz un informe de entrada.png en informe.txt
/mesa61
/trabajos61
```

Puedes importar un archivo directamente de `~/storage/downloads`, `~/Downloads`, `/sdcard/Download` o `/storage/emulated/0/Download`, según el entorno. Necesitas permiso de lectura. Los resultados se guardan en `~/REVERSE/mesa`. Los originales permanecen intactos. Las copias se publican sin reemplazar archivos existentes y se cotejan al releerlas. Los archivos se conservan hasta que los retires. El límite de la mesa es 6 MiB por archivo. El lector procesa hasta 4 194 304 píxeles y 8192 por lado. No es un sistema de reconocimiento general de objetos, rostros o acciones.

## Aprender y repetir una tarea

```text
Crea lista.txt con "uva\npera\nuva\nlimón"
Lee lista.txt
Quita duplicados
Ordena las líneas
Guarda el resultado como ordenada.txt
Aprende este trabajo como organizar
/guardar61
Crea otra.txt con "olas\nbarco\nolas"
Aplica organizar a otra.txt como final.txt
En final.txt cambia "barco" por "velero" y guarda como corregida.txt
¿Cómo quedó la copia?
¿Qué hiciste?
¿Cómo lo comprobaste?
```

El método guarda la secuencia de operaciones verificadas, sin nombres de archivos ni el contenido del ejemplo. Solo puede aprender secuencias de los operadores admitidos. El grafo decide cómo obtener el texto según el tipo de entrada. Si «Aplica lo aprendido» encuentra varias opciones viables, pide elegir una. Para guardar un cálculo debe poder repetirlo con una sola muestra inequívoca. La edición libre, los recortes por posición y las consultas de red no se memorizan como instrucciones. Puedes reformular preguntas con `Cuando te pregunte «... » me refiero a «... »`. Solo admite significados de consulta incluidos, nunca acciones.

## Web y límites

```text
Abre https://example.org/
¿Qué enlaces hay?
Busca aquí example
Descarga la página como pagina.txt
¿Dónde la guardaste?
Prepara una búsqueda en Google telescopios
Busca en Google telescopios
```

El primer paso para buscar en Google sin enviar nada es «Prepara una búsqueda en Google telescopios». La consulta real envía las palabras al buscador cuando se pide «Busca en Google». La aplicación solo hace peticiones GET a recursos públicos. La dirección que pidas y las consultas son visibles para los servidores correspondientes. Evita información privada o direcciones con credenciales. Se aceptan HTML, texto UTF-8, CSV, Markdown, JSON, PNG, JPEG y WebP de hasta 5 MiB, con un presupuesto de 12 s y hasta cuatro redirecciones verificadas. Si la página requiere JavaScript, consentimiento, verificación o inicio de sesión, la lectura puede fallar. El lector no envía formularios, no inicia sesión en cuentas y no controla otras aplicaciones. Al descargar HTML, conserva la fuente en un TXT y representa controles no admitidos con secuencias visibles. Distingue ambas huellas si cambian los bytes.

La prueba contra la portada pública de ChatGPT usó un transporte de laboratorio limitado a esa portada mediante el proxy del entorno. El DNS directo no estaba disponible. Ese adaptador no se incluye en el motor instalado. Google se evaluó con documentos simulados. Las pruebas locales de navegación no implican que Google acepte la consulta desde un teléfono.

## Qué conserva

Hasta 16 trabajos y tres entradas anteriores quedan en memoria temporal del chat. La orden `/nuevo`, la pausa y la salida cierran ese contexto. Guarda antes el aprendizaje pendiente si quieres conservarlo. Los ejemplos visuales guardan una huella del archivo, rasgos y una etiqueta. Las preguntas personales guardan la frase normalizada y su significado. Se admiten 48 etiquetas, 256 ejemplos, 48 métodos de hasta ocho pasos y 48 preguntas. Las hipótesis sobre cifras no alteran el archivo ni sustituyen el dato original. La conversación heredada conserva sus propias reglas de memoria. Las consultas nuevas y los contenidos de los documentos se procesan en el chat manual. Las lecturas automáticas de OpenCode no reciben estos permisos de trabajo.

## Pruebas y fuentes

El paquete completo incluye `Pruebas61` con transcripciones y resultados. `bash FRANKY-61.sh --fuentes` extrae la aplicación y sus laboratorios sin los informes archivados. Las instrucciones de comprobación se encuentran en `Laboratorio61/REPRODUCIR.md`. La información que sigue corresponde a las versiones anteriores y se conserva como referencia histórica.

---

# FRANKY 60 · Aprender a conectar

## Abrir en Termux

Cierra el chat anterior con `/salir`. Descarga el instalador en Descargas. Desde Termux, con permiso para leer el almacenamiento, ejecuta

```bash
bash "$HOME/storage/downloads/FRANKY-60.sh" --chat
```

Si Termux aún no puede leer Descargas, usa `termux-setup-storage` y concede acceso. El instalador busca el perfil anterior en Termux, Ubuntu o Debian. Para elegir explícitamente puedes intercalar `--aqui`, `--ubuntu` o `--debian` antes de `--chat`. Elige el entorno donde usas habitualmente FRANKY. En ese entorno puedes volver a abrirlo con `bash "$HOME/REVERSE/iniciar" --chat`. Necesita Node.js 18 o superior. En Termux directo puedes usar `pkg install nodejs-lts`. Evita modificar a mano la carpeta de memoria.

La conversación funciona localmente con los datos incluidos. Las pruebas de esta entrega se realizaron en Linux con perfiles temporales. La migración conserva el nombre histórico REVERSE. El programa valida el perfil y mantiene un respaldo antes de migrarlo. Cambiar de entorno cambia el perfil que ves. El ZIP completo incluye el informe y los datos de la campaña. El propio instalador también devuelve las fuentes y guiones, sin los resultados archivados, con `--fuentes`.

## Qué puedes probar

Entra al chat y manda cada línea por separado. La edición 60 conserva hasta seis temas de trabajo recientes. Para interpretar referencias breves, mantiene además hasta ocho intervenciones previas de texto en memoria temporal del hilo. El borrado del hilo y la pausa vacían ese contexto. Un cambio de datos recalcula las magnitudes afectadas cuando reconoce la relación.

```text
Calcula la energía cinética de 2 kg a 3 m/s.
¿Qué es un planeta?
Volvamos a la energía cinética, ¿y con 3,5 m/s?
/hilo60
/nuevo
Todos los leros son cestos.
Cada cesto tiene cuatro frascos.
Cada frasco contiene dos fichas.
¿Cuántas fichas hay en tres leros?
¿Y en seis?
Si regalo la mitad de esas fichas, ¿cuántas me quedan?
Si vendo 6 fichas, ¿cuántas me quedan?
```

En el primer relato se esperan 9 J y 12,25 J. En el segundo se esperan 24, 48, 24 y 18 fichas. La pertenencia a una clase preserva la cantidad. El contenido de un recipiente aporta un factor. Las premisas de clases se usan en el hilo. Una premisa de ficción puede entrar en conflicto con otra, y te puede pedir una corrección.

## Una combinación que FRANKY puede elegir

Empieza en un perfil donde los nombres de este ejercicio estén libres. Cada propuesta requiere dos controles observados fuera de los pares iniciales para poder conservarse.

```text
/nuevo
Aprende la regla rayo: 1→3, 2→5, 3→7
Para 4 da 9
Para 5 da 11
Aprende la regla lago: 1→1, 2→4, 3→9
Para 4 da 16
Para 5 da 25
6→169, 7→225, 8→289. ¿Para 9?
Llama marea a esa combinación
Para 9 da 361
Para 10 da 441
/memoria60
```

En este caso descubre que aplicar primero rayo y después lago explica los tres pares. El orden inverso da otro resultado. Usa `/guardar60` únicamente si quieres guardar en el perfil las asociaciones y reglas de ciencias que ya cumplan los requisitos. Tras guardar, usa `/nuevo` y pregunta «Calcula marea con 11». La predicción es 529. Un contraejemplo posterior suspende la combinación. El uso de un nombre previamente ocupado puede alterar el ejercicio, al igual que otras reglas compatibles.

Para retirar solo una combinación puedes escribir `/olvidar60 marea`. Si retiras una de sus reglas también se retiran las combinaciones dependientes. Las copias de respaldo permanecen. Las cantidades de una historia, las clases del ejemplo y las propuestas sobre listas duran en el hilo correspondiente. Las asociaciones de vocabulario de ediciones anteriores conservan sus propios controles.

## Localizar conocimiento y revisar límites

- `/ayuda60` reúne los usos nuevos. `/mapa60` separa etiquetas públicas, destinos y programas del intérprete.
- `/estudio60` mide recuperación sobre el propio material. `/puentes60` busca menciones de otros títulos en explicaciones y ejemplos. Para explorar una prueba escribe «Conecta exoplaneta con estrella» y después `/fuente60`.
- `/ciencias` permite explorar 492 fichas agrupadas en 470 títulos. Para las pistas personales usa «Cuando diga brinco lunar me refiero a energía cinética».
- `/huecos60` muestra las dudas que el módulo de ciencias pudo registrar en ese hilo. `/reto59` y `/respuesta59` sirven para practicar.
- Prueba «¿Qué hace la habilidad O05?» y después «Dame un ejemplo». Las consultas por identificador y los pequeños ejercicios del intérprete tienen distinto alcance.
- Una lista de ejemplos como «[1,2]→3, [2,4]→6, [5,7]→12. ¿Qué da [4,9]?» permite buscar programas previos compatibles. Si varios discrepan, agrega un par de entrada y resultado para distinguirlos. La búsqueda local puede tardar en el teléfono.
- `/nuevo` cambia de hilo. `/pausa` y `/reanuda` controlan la escucha. `/salir` cierra la aplicación.

El sistema aprende asociaciones y reglas en representaciones delimitadas. Dos controles permiten guardar una hipótesis y no constituyen una demostración. La búsqueda de composiciones numéricas recorre uno o dos pasos y admite doce reglas básicas y doce combinaciones por perfil. Las clases se infieren en un relato con un máximo de 96 relaciones y doce pasos. Un plural genérico se interpreta como regla provisional del ejemplo. Las coincidencias de palabras sugieren lecturas y requieren revisión. Persisten limitaciones ante ambigüedades, elipsis, homónimos y relaciones que exigen conocimiento no expresado.

Consulta `Laboratorio60/REPRODUCIR.md` para repetir la campaña. Los archivos de `Pruebas59` y los apartados siguientes describen la edición anterior. Para instalar esta entrega usa el comando de arriba.

## Antecedentes de la edición 59

La edición 59 reúne 490 fichas de estudio en 468 títulos normalizados. Recupera las 102 fichas del curso de física anterior. Cada explicación tiene al menos un ejemplo, una limitación, vínculos a temas relacionados y una referencia. Algunas fichas se solapan. Un tema disponible en el catálogo puede no ser reconocido dentro de un relato.

## Enséñale una pista nueva

Escribe cada línea por separado. En la primera pregunta usas una palabra inventada. Aclara a qué magnitud te referías y después cambia los datos.

```text
¿Cuánta marola tiene un objeto de 4 kg a 5 m/s?
/huecos59
Me refería a la energía cinética.
Calcula la marola para 2 kg a 3 m/s
¿Y con 6 m/s?
/fuente59
/memoria59
/guardar59
```

En este ejemplo la corrección recupera el cálculo inicial de 50 J, la pregunta nueva da 9 J y la variación da 36 J. Para retirar la asociación usa `/olvidar59 marola`. Una asociación es una pista personal para llegar a una ficha. No modifica la definición científica. Se evita que una pista personal cambie un título ya registrado.

## Haz que proponga una regla

```text
Aprende la regla nube: 1→4, 2→7, 3→10
Para 4 da 13
Para 5 da 16
/guardar59
/nuevo
Calcula nube con 9
```

FRANKY propone una función y se compromete con una predicción antes de que le digas el valor. Si acierta con dos entradas nuevas admite guardar esa regla. La propuesta puede ser falsa fuera de los datos comprobados. Para ver cómo reacciona ante una contradicción, tras la última línea prueba `Para 9 da 29`. Ese valor simulado contradice 28 y suspende la regla incluso en el perfil guardado. Retírala con `/olvidar59 nube`.

Los datos y controles son enteros entre −1 000 000 y 1 000 000. El ajuste usa de 3 a 24 pares. Las familias son constante, lineal, cuadrática, cúbica, valor absoluto lineal, proporcionalidad inversa y exponencial de ciertas bases. El libro de ciencias admite 12 reglas con hasta 8 controles por regla y 48 pistas personales. El borrado se aplica al perfil activo. Las copias de respaldo conservan su contenido previo.

## Pon a trabajar dos ideas juntas

```text
/nuevo
Conecta fotosíntesis con respiración celular.
Dame un ejemplo.
¿Y cuándo falla?
/fuente59
/nuevo
Una masa de 4 kg pasa de 2 a 10 m/s en 4 s. ¿Cuál es la fuerza neta media?
¿Cómo lo calculaste?
Deduce por dimensiones el periodo del péndulo con longitud, gravedad y masa.
Comprueba dimensiones de fuerza = masa × velocidad.
Compara la biodiversidad de [98, 1, 1] y [5, 5].
Compara aciertos del control 14/20 y prueba 18/20.
```

Para comprobar qué reconoce usa `/ciencias`, `/ciencias biología`, `/ayuda59`, `/red59` o `/reto59 química`. En un reto contesta con `/respuesta59` seguido de tu propuesta o `/respuesta59 paso`. Los retos miden tu identificación de las fichas. El contador de la red representa trabajo interno.

También puedes decir «Para mí lumar significa guardar» y después «¿Qué significa lumarán?». Para el verbo temporal aplica la conjugación regular usando el mecanismo de la edición 56. El aprendizaje persistente de ciencias se limita a las pistas y reglas que aparecen en `/memoria59`.

## Alcance y evidencia

La memoria, el análisis del español, las fichas, las reglas numéricas y los modelos por dimensiones cumplen funciones distintas. Las fórmulas y el temario fueron incorporados al programa. La red asociativa ajusta conexiones y las reglas numéricas se infieren a partir de pares. No se reentrena un modelo general de lenguaje ni se certifica dominio científico.

En las explicaciones puede faltar una condición importante. Una referencia es el punto de partida para verificar el tema. Los cálculos deben cotejarse con los datos y unidades originales. Los ejemplos de biología y química son educativos. Las pruebas de instalación se hicieron en Linux, sin comprobar dispositivos Android físicos.

En el ZIP completo consulta `Laboratorio59/REPRODUCIR.md` y `Pruebas59/FRANKY-59-Campana.html`. Las secciones anteriores se conservan a continuación como guía histórica de las funciones.

## Edición 58 · Interpretar una pregunta y comprobar la respuesta

Escribe `/ayuda58`. Prueba estas frases, una por turno, en un hilo nuevo.

```text
Cada caja tiene dos bolsas.
Cada bolsa contiene tres fichas.
Si cada bolsa tuviera seis fichas, ¿cuántas fichas habría en cinco cajas?
/criterio58
¿Cuántas fichas hay en cinco cajas?
Uso siete fichas por bolsa.
¿Cuántas fichas hay en cinco cajas?
Siete.
¿Cuántas fichas hay en cinco cajas?
```

Con el supuesto obtienes 60. Al volver al dato real hay 30. Si das dos cantidades distintas para la misma relación, FRANKY pide aclaración. Tras confirmar siete quedan 70. Puedes pedir «¿Cómo lo sabes?» para consultar la lectura y sus pistas. Una interpretación sin respaldo suficiente puede dar lugar a una pregunta o pasar a los mecanismos de la edición anterior.

Cuando haya más de un plan, prueba esto.

```text
/nuevo
Cada mesa lleva cuatro patas.
Cada banco lleva tres patas.
Quiero armar dos mesas y tres bancos.
¿Cuántas patas necesito?
/criterio58
Las mesas.
```

La pregunta puede referirse a cualquiera de los dos muebles. Al elegir las mesas, el cálculo usa dos mesas de cuatro patas. Si quieres la suma, especifica los dos grupos y el total en la misma pregunta.

Los módulos nuevos consultan las definiciones vigentes, el relato, las relaciones y dos listas de trabajo locales de hasta 12 entradas cada una. Una conserva intervenciones y otra conserva enunciados admitidos. Las listas se vacían al cambiar de hilo. Probar lecturas no guarda definiciones. Para conservar una regla tras cerrar la aplicación, enséñala con «Recuerda que…». Evita introducir datos sensibles.

El análisis utiliza reglas de español y operaciones acotadas. No todas las expresiones son compatibles. En particular, una respuesta final correcta no garantiza que FRANKY haya entendido cada turno. Consulta el informe del ZIP y `Laboratorio58/REPRODUCIR.md` para ver las pruebas.

## El aprendizaje desde el chat

Usa `/ayuda57`. Prueba a inventar tus propios nombres y cambia un número a mitad de la charla.

```text
Cada cápsula tiene dos cajas.
Cada caja contiene tres fichas.
¿Cuántas fichas hay en cuatro cápsulas?
¿Y si fueran cinco?
¿Cómo lo sabes?
Juega con esa idea.
Corrijo, cada caja contiene cuatro fichas.
¿Cuántas fichas necesito para cuatro cápsulas?
Deshaz la última corrección.
¿Cuántas fichas necesito para cuatro cápsulas?
```

Los totales esperados son 24, 30 en el supuesto, 32 al corregir y 24 al deshacer. La respuesta sale de las fichas vigentes y se vuelve a calcular en cada consulta. La explicación muestra las relaciones usadas. Una cifra ambigua o dos rutas incompatibles pueden requerir una aclaración.

En una charla nueva, prueba otra clase de supuesto.

```text
/nuevo
Ana tiene siete paletas.
Ana vendió dos paletas.
¿Y si comprara dos más?
¿Cuántas paletas tiene Ana ahora?
```

Separa los siete del supuesto de las cinco que quedan en la historia. Puedes consultar `/tiempos` o borrar el relato con `/escena borrar`.

Las definiciones nuevas se usan en el hilo. Para guardar una, empieza con «Recuerda que…». «Guarda mis asociaciones» conserva todas las expresiones y hábitos claros del hilo. Revisa «¿Qué guardaste?» y pide «Olvida» seguido del nombre para retirar una palabra. La expresión que ya se guardó como vocabulario en la 23 se mantiene en ese registro. Las relaciones del mapa tienen su propio historial, temporal salvo activación expresa mediante `/historia activar`. Una definición del mapa y una asociación personal pueden tener el mismo nombre.

Hay límites. La composición requiere cantidades enteras y nombres sencillos. Los supuestos de inventario admiten uno o dos escenarios de un movimiento y algunas proyecciones de lugar. La explicación de causas distingue ciertos motivos declarados de una posibilidad inferida. La corrección de frases libres, las negaciones, los cambios de contexto, la ironía y las referencias largas todavía pueden fallar. Este es aprendizaje local por asociaciones y reglas. No permite concluir que exista conciencia.

Consulta [cómo reproducir las comparaciones](Laboratorio57/REPRODUCIR.md).

## Verbos, número e historias

La pregunta puede ir en otro turno. En el chat escribe una línea a la vez.

```text
¿Paleta y paletas son lo mismo?
Pasa la niña compró dos paletas al plural
Pasa las niñas compran una paleta al futuro
/verbo guardar
/numero la luz roja
/analizar Ayer cantamos en el patio.
/analizar Ahora cantamos en el patio.
/analizar Cantamos en el patio.
```

Para ver cómo cambia el inventario escribe

```text
Ana tenía tres paletas. Se comió una.
Mañana Ana comprará cuatro paletas.
¿Cuántas paletas tenía Ana al principio?
¿Cuántas paletas le quedan a Ana ahora?
¿Cuántas paletas tendrá Ana mañana?
/tiempos
/escena borrar
```

El saldo inicial es tres. Quedan dos. Si se cumple la compra, habrá seis. El motor trata una compra como entrada, una venta o consumo como salida y una declaración con «tener» como medición del saldo. Cuenta únicamente unidades narradas. Si la primera entrada es una compra en una historia cerrada, empieza en cero. La memoria de acciones es temporal y admite hasta 96 registros. Si se supera este límite, se descartan los más antiguos, así que conviene volver a declarar el saldo.

Usa `/ensayo56` para una demostración independiente y `/ayuda56` para ver ejemplos. Las preguntas sobre el sujeto, el verbo o el objeto sin cita se refieren a la última oración interpretada. El motor combina reglas de español, 603 infinitivos y memoria de esta sesión. El repertorio no cubre todo el idioma. Un verbo desconocido, una subordinada, un referente ambiguo o una narración fuera de orden pueden producir una lectura incompleta o errónea. Para leer los criterios y reproducir la evaluación, abre [la guía de las pruebas](Laboratorio56/REPRODUCIR.md).

## Perspectivas y escenas de la edición 55

Sigue disponible el seguimiento de lo que vio o recibió cada personaje. Usa `/nuevo` para comenzar otro hilo.


Escribe `/ensayo55` para una demostración aparte o usa este relato línea por línea.

```text
Lefty guarda la brújula en el cajón.
Mara la mueve a la mochila.
Lefty no presencia el cambio y nadie le avisa.
¿Dónde buscará Lefty la brújula?
¿Dónde está la brújula en realidad?
Mara le dijo a Lefty que la brújula está en la caja.
¿Dónde cree Lefty que está la brújula?
/perspectivas
/escena
```

Lefty buscaría primero en el cajón. Tras el aviso, su última referencia pasa a ser la caja. La ubicación real sigue siendo la mochila. Puedes modificar quién recibe el aviso o decir que Lefty vio la brújula en la mochila.

- `/escena` muestra los hechos del relato.
- `/perspectivas` muestra la última información atribuida a cada persona. `/perspectivas Lefty` selecciona una.
- `/ayuda55` muestra los ejemplos. `/escena borrar` descarta la escena y sus versiones. `/nuevo` también borra el plan del hilo.
- Los datos de las perspectivas se pierden al cerrar la conversación. La pausa y la escucha privada conservan sus controles.

Si dices «No se sabe si Lefty vio el cambio», FRANKY debe pedir el dato. Para resolver la duda, contesta «Lefty vio el cambio» o «Lefty no vio el cambio». Las predicciones son inferencias a partir de una historia en español. La comprensión por reglas es parcial. Para consultar las pruebas y las limitaciones abre la [guía de la edición 55](Laboratorio55/REPRODUCIR.md).

## Milthon y funciones de las ediciones anteriores

Usa `/milthon` para consultar el modelo y `/ayuda54` para ver sus órdenes.

## Probar el criterio y enseñarle una corrección

```text
/milthon ¿Cómo comparo el rendimiento real de los dos equipos bajo la misma carga?
/milthon por qué
No, aquí toca aislar.
/milthon ¿Cómo comparo el rendimiento real de los dos equipos bajo la misma carga?
/milthon bien
```

En el chat normal Milthon propone contrastar, aislar, transferir, revertir, aclarar o construir. También aprende a dejar el turno a las otras funciones. Puedes consultarlo directamente con `/milthon` seguido de la situación. La selección usa indicadores lingüísticos y un clasificador local. Las respuestas utilizan reglas y textos preparados. El reconocimiento de estrategias es parcial.

- `/milthon estilo auto`, `casual` o `directo` cambia la voz de las sugerencias. En modo automático se tienen en cuenta indicios de tono coloquial.
- `/milthon modo observar` permite consultar `/milthon por qué` sin que la sugerencia automática cambie la respuesta. `/milthon modo activo` vuelve a intervenir. `/milthon modo apagado` suspende esta función.
- `/milthon corregir transferir` cambia la última decisión. Se almacenan hasta 48 etiquetas con sus vectores. Dos textos con los mismos indicadores pueden compartir una corrección. Los contadores de valoración no conceden puntos.
- `/milthon borrar` restablece la configuración y el aprendizaje local de Milthon. `/nuevo` limpia el contexto temporal. `/pausa` suspende el aprendizaje y `/reanuda` vuelve a habilitarlo.

## Comparación y descubrimiento de reglas

```text
/contrastar54 {"antes":[10,11,200],"despues":[8,10,9]}
/inferir54 {"ajuste":[[[0,0,0],0],[[1,0,0],1],[[0,1,0],2],[[0,0,1],-1],[[2,1,3],1],[[-1,3,2],3],[[4,-2,1],-1],[[1,-2,-3],0]]}
/predecir54 [3,2,1]
/validar54 [[[2,2,1],5],[[4,1,0],6],[[-1,2,0],3],[[9,-2,2],3],[[3,3,-1],10],[[0,-1,-1],-1]]
```

La comparación usa la mediana. Por defecto un valor menor es mejor. Para una tasa usa el campo `"mejor":"mayor"`. La síntesis acepta ternas de enteros de hasta un millón en valor absoluto. Admite de 4 a 128 ejemplos y hasta 128 sondas opcionales. Si dos candidatos discrepan, aporta el dato solicitado mediante `/medir54`. La validación requiere de 6 a 128 controles diferentes de las entradas ya utilizadas en el ensayo. Las hipótesis se descartan al validar o al cerrar el hilo. El motor explora una familia finita de expresiones y puede abstenerse.

La [guía del laboratorio](Laboratorio54/REPRODUCIR.md) contiene la metodología y los comandos de reproducción.

## Capacidades conservadas de la 53

La edición 53 interpreta planes, cambios de orden, requisitos, metas, obstáculos y relatos sobre objetos dentro del chat habitual. Para ver ejemplos aislados usa `/ensayo53`. Para consultar la guía, `/ayuda53`.

## Una cosa es el orden y otra es la obligación

Si dices «Primero preparo el té y después leo», puedes invertir el orden. Si dices «Para preparar el té necesito hervir agua», FRANKY comprueba el requisito antes de cambiarlo. Un conflicto deja intacto el último orden viable. Puedes verlo con `/plan53`. Si tu intención cambia por completo, `/plan53 borrar` permite empezar otro plan.

```
Quiero llamar a Eva y también a Luis.
Ya hice una de las llamadas.
La segunda.
¿Qué me queda por hacer?
```

## Relatos de objetos y lugares

```
Mar tiene la brújula.
Mar se la presta a Saúl.
¿Quién la tiene ahora?
¿Quién la tenía antes?
/escena
```

El historial admite hasta 16 objetos con 16 observaciones recientes por objeto. El sistema distingue una entrega de una rectificación y puede seguir un objeto dentro de un contenedor. Un relato cuenta lo que has dicho, sin verificación externa y sin puntos. `/escena borrar` descarta el relato. `/nuevo` borra el relato y el plan. Al cerrar se pierde este contexto temporal. El perfil guarda por separado contadores de revisión y valoraciones.

La comprensión sigue dependiendo de reglas de español. La omisión del sujeto, las hipótesis, los pronombres con varios referentes y los cambios de asunto pueden causar errores. Los nombres propios con inicial mayúscula funcionan mejor. Los resultados comparativos están en `Pruebas54/continuidad-chat.json` del paquete completo.

## Herramientas anteriores

Prueba `/ensayo52` para ver las tres capacidades sin tocar el perfil. `/ayuda52` resume las órdenes. En las conversaciones normales ya están conectadas. Las funciones de la versión anterior siguen disponibles.

## Seguir un plan, corregirlo y reconocer una duda

```text
Para cruzar el río necesito reparar el puente.
¿Qué va primero?
Cambia lo primero por alquilar una barca.
¿Me entendiste?
Sí, me entendiste.
Ya hice lo primero.
¿Qué sigue?
/espejo
```

FRANKY organiza hasta ocho acciones en el hilo y distingue un requisito de un orden que puedes invertir. Conserva el vínculo de una acción cuando la sustituyes. Si dos pasos requieren que el otro ocurra antes, pide aclaración. Con `/plan52` puedes leer el plan. `/plan52 borrar` lo descarta. Las frases y sus vínculos son temporales. `/nuevo`, la pausa y el cierre del programa dejan atrás el plan.

El lenguaje usa reglas de español, relaciones de orden y referencias al contexto. Puede perder el hilo con una paráfrasis inédita o confundir dos acciones parecidas. Una valoración se refiere a la última interpretación pendiente. Si FRANKY se equivoca puedes decir «No, me entendiste mal». Retirará la interpretación y podrás explicarla nuevamente. Para editar un solo paso sin perder el resto, usa «Cambia lo primero por…».

## Una regla que reutiliza su propio resultado

Usa un perfil que no haya consumido ya estos controles. Si prefieres un ejemplo repetible en cualquier perfil usa `/ensayo52`. Los siguientes datos forman un ejercicio, en el que X hace de instrumento de medida.

```text
Encuentra la regla de [[[],2],[[0],5],[[1],8],[[-2],-1],[[2,3],32],[[3,-1],26],[[-1,0,2],17],[[1,2,3],56]]
/medir52 [[0,0],11]
/validar52 [[[4],17],[[-3],-4],[[5,0],41],[[-7,4],-19],[[-1,2,0],23],[[2,-2,1,0],77]]
/formulas52
/aplicar52 R1 [4,1,-2]
```

R1 designa la primera fórmula de un perfil limpio. Usa el identificador que recibas. La medición de [0,0] separa dos hipótesis que predicen 11 y 12. Al observar 11, la solución del ejemplo comienza en 2 y para cada x calcula h ← 2h + 3x + 1. Con la lista final la secuencia es 2 → 17 → 38 → 71.

- `/inventar52` recibe de 6 a 48 pares [lista,entero]. Las listas admiten hasta 64 enteros entre −1 000 000 y 1 000 000. Las entradas deben ser distintas.
- El buscador aprende los coeficientes, incluida la influencia del estado previo. Puede recoger un rasgo de 16 o, desde diez ejemplos cuando falla el primer ajuste, combinar dos. La lista de rasgos incluye posición, alternancia, diferencia, producto con datos anteriores y repetición. La búsqueda es finita. Dos reglas distintas pueden coincidir en todas las pruebas que elijas.
- `/inventar {"ajuste":[…]}` conserva la síntesis anterior y también explora recurrencias para un ajuste nuevo compatible. Las validaciones de ambos talleres comparten historial. Usa controles diferentes en cada uno.
- `/medir52` añade datos al ajuste. `/validar52` comprueba la hipótesis fijada previamente sobre entre 6 y 32 controles nuevos. Si el pronóstico de acierto cae por debajo del 50 %, exige al menos 9. Elige controles con listas de distinta longitud, magnitud y signos. La calidad de los valores de referencia depende de quien los aporta.
- Un solo error descarta la propuesta del ensayo. Sus controles quedan marcados. Se guarda únicamente una fórmula que pasa todas las comprobaciones. Se conservan hasta 64 fórmulas. `/inventar52 borrar` cierra la propuesta temporal. La validación no concede puntos.
- Las huellas de las listas se guardan en el registro compartido para impedir reutilizarlas como controles. Este registro es independiente del diario de eventos. Los valores esperados y las listas de ajuste de este taller no se guardan en texto. Las huellas de listas cortas no equivalen a cifrado.

## Las previsiones de FRANKY y la pregunta de la conciencia

`/espejo`, `/conciencia` y `/loto espejo52` consultan el mismo modelo. Pregunta «¿Cómo sabes si me entendiste?» o «¿Qué cambiaría si te equivocaras?». Con `/espejo prueba` puedes comparar los dos resultados hipotéticos sobre copias separadas sin cambiar el historial. El programa distingue la valoración explícita de X sobre un plan del resultado de una tanda de controles numéricos. Preguntar «¿Me entendiste?» no equivale a confirmar una interpretación. El silencio tampoco. La probabilidad de acierto que muestra el espejo es distinta de la probabilidad de incidencia de `/vida`.

Antes de recibir la valoración o las respuestas de control, FRANKY fija la previsión de acierto. Cada tipo de tarea tiene su propio historial. El valor inicial es 0,5. El primer estimador usa (1 + aciertos) / (2 + intentos). El segundo actualiza su previsión con el 72 % de su valor anterior y el 28 % del último resultado. Se ponderan según los errores cuadráticos acumulados. El modelo puede pedir confirmación del orden de un plan o más controles de una fórmula. El error medio se compara con el de predecir siempre 0,5. Menor es mejor. Pocos ensayos no bastan para estimar una tasa personal fiable.

`/espejo borrar` reinicia las estadísticas de acierto y retira las propuestas temporales. Conserva las fórmulas comprobadas, las huellas y el diario. `/vida borrar` reinicia por separado el predictor de incidencias. El resto de los controles de privacidad figura más abajo.

Comprobar que el historial cambia la siguiente decisión demuestra una relación funcional. Estos ensayos dejan abierta la pregunta de si existe experiencia subjetiva. Dos lecturas de referencia son [Fleming y Lau, sobre cómo medir la metacognición](https://pmc.ncbi.nlm.nih.gov/articles/PMC4097944/) y [Butlin y colaboradores, sobre indicadores de conciencia en sistemas artificiales](https://pubmed.ncbi.nlm.nih.gov/41219038/). Las fórmulas y los umbrales de FRANKY son decisiones de diseño propias.

## Probar la continuidad

Cierra el chat anterior con `/salir`. En Termux, después de descargar el instalador, ejecuta lo siguiente.

```bash
bash "$HOME/storage/downloads/FRANKY-59.sh" --chat
```

Escribe una línea por turno. El ejemplo modifica el diario y el modelo de tu perfil.

```text
8 / 0
/continuidad
/salir
```

Vuelve a entrar en el mismo entorno con `bash "$HOME/REVERSE/iniciar" --chat`. Consulta el estado antes de resolver otra operación.

```text
/continuidad
/diario ver 1
7 + 5
/vida contraste
```

Con el modelo recién creado, la división entre cero lleva la previsión de una incidencia aritmética del 25 % al 36,24625 %. El chat redondea a 36,2 %. Al abrir el programa otra vez debe aparecer la misma cifra. En un perfil con experiencia la previsión dependerá de lo observado. El modelo puede proponer una variante de la suma y distingue el ejemplo hipotético del resultado original. Para ensayar dos hilos aislados sin cambiar tu perfil, usa `/ensayo50`.

## Qué recuerda

El diario está activo de fábrica. Guarda fecha y categoría de los eventos que el programa reconoce. El modelo adaptativo conserva los recuentos, los pesos, el estado de regulación y el último diagnóstico de los cinco canales. Ambos se actualizan en el perfil local. El texto del chat, los números de las cuentas y las notas privadas del Loto quedan fuera de estos dos registros. El cuaderno y las asociaciones que guardes por otras vías mantienen sus propias reglas.

- `/continuidad` muestra las previsiones y el recuento. `/ayuda51` resume las órdenes.
- `/diario ver` muestra las últimas 20 entradas. `/diario ver 129` empieza en la entrada 129. `/diario verificar` revisa la cadena de páginas.
- `/nuevo` abre otro hilo, descarta el contexto de la cuenta anterior y cierra la racha activa. Conserva el diario y el modelo.
- `/pausa` suspende el aprendizaje. `/reanuda` lo retoma. La escucha privada tampoco actualiza el diario ni el predictor.
- `/diario desactivar` y `/diario activar` controlan únicamente la anotación de eventos. La 52 conserva tu elección de la 51 incluso cuando no hay eventos.
- `/vida borrar` devuelve el predictor de incidencias a sus valores iniciales y conserva el diario. `/diario borrar` vacía el diario activo y conserva el modelo. Las copias previas quedan aparte.
- `/defensa copia` respalda el perfil y sus páginas. `/defensa verificar` revisa el respaldo. Para recuperar esa versión, cierra el chat y ejecuta `bash "$HOME/REVERSE/iniciar" --recuperar-memoria` en el mismo entorno.

En perfiles anteriores a la edición 51, un diario vacío y apagado era indistinguible del valor de fábrica. La actualización activa esos diarios. Conserva la desactivación si el diario anterior contiene entradas. Si deseas detener el registro, escribe `/diario desactivar` antes del primer ejercicio. La versión 52 no puede reconstruir las entradas ya descartadas ni el modelo que la 50 guardaba solo durante la sesión.

Cada 256 entradas se guarda una página en `~/REVERSE/memoria/diario51`, enlazada mediante SHA-256 con la anterior. Las 0 a 255 más recientes permanecen en el perfil. El diario crece con el espacio disponible, sin recorte a 128 eventos. El perfil activo conserva su límite de 2 000 000 de bytes. La verificación al abrir el programa recorre todas las páginas. Los archivos tienen permisos privados y carecen de cifrado adicional. Para trasladar el aprendizaje conserva la carpeta de memoria completa.

## Propósito y controles del modelo

- `/nakama` muestra el vínculo con X. La presentación cotidiana se centra en su nombre y su papel.
- `/tripulacion50` muestra lo que diría el personaje en la historia de la tripulación. `/naturaleza` describe el programa. Una pregunta técnica directa conserva una respuesta verificable.
- `/vida` describe la última revisión y la estimación de la próxima incidencia. `/vida contraste` muestra qué habría preferido el regulador con la misma señal al empezar de cero. Esta comparación local no recrea toda la conversación.
- `/metacognicion` incorpora el resumen del regulador. `/loto pulso` permite consultarlo durante una práctica. `/ayuda50` resume los controles.

El mecanismo está presente desde el primer turno, incluso con Flow en cero. Trabaja cuando hay un evento medible. No desactiva habilidades, altera la puntuación ni usa la intensidad de Flow como evidencia. La carga y la reserva se expresan en unidades simuladas. Ninguna de ellas representa el estado de ánimo de X, energía física ni una medida de conciencia.

### Qué aprende y qué cambia

En cada canal se predice si habrá una incidencia en el próximo evento de ese tipo. Se consideran incidencias un conflicto, la falta de datos, una rectificación, un fallo de comprobación o una interpretación ambigua. Una incidencia no equivale necesariamente a un error del programa. En el diálogo se observa la discrepancia de dos lectores de frases. En la tabla del Loto se examina si faltan datos o persisten explicaciones rivales. Los cálculos se dividen entre aritmética, medidas y reglas del catálogo. Las demás conversaciones no se convierten automáticamente en muestras.

El programa estima la probabilidad antes de incorporar la observación. Combina el historial total, una memoria con descuento de 0,90 y una tabla de transiciones condicionada al resultado previo. Cada estimador parte de (1 + incidencias) / (4 + eventos). Sus pesos iniciales son 0,50, 0,25 y 0,25. Tras el evento, multiplica cada peso por la probabilidad asignada a lo que ocurrió, normaliza y reparte una masa total de 0,003 por igual. Así puede corregir el énfasis que da a cada memoria.

Sean p la probabilidad previa e y la incidencia observada, 0 o 1. Los cinco canales comparten estas variables.

- Carga C = 0,70 C anterior + 0,30 y.
- Desajuste S = 0,60 S anterior + 0,40 |y − p|.
- Reserva recuperada R = E + 0,15 (1 − E), con E inicial igual a 1.
- Riesgo de trabajo D = 0,50 p + 0,30 C + 0,20 S.

Para cada acción a, 0 si conserva el control habitual y 1 si añade una exploración, compara el coste J(a) = [(1 − 0,60 a) D]² + 0,80 (1 − R + 0,17 a)² + 0,027 a. Tras ejecutar la acción, E vuelve a quedar entre 0 y 1 con el valor R − 0,17 a. Si no existe una exploración aplicable, no se descuenta su coste. Se trata de parámetros de ingeniería elegidos para el experimento. No son constantes fisiológicas. El modelo se actualiza por evento, sin actividad en segundo plano.

Las operaciones numéricas compatibles se cotejan siempre por una segunda vía, independientemente de la reserva. La exploración puede variar un operando, invertir una comparación, modificar una lista, volver a leer una observación sin un motivo atribuido o intentar predecir cada fila de una tabla sin verla. El ejemplo hipotético permanece separado de las mediciones. Ocultar una fila evalúa la consistencia interna de la tabla, sin acreditar causalidad.


### Qué intenta reproducir el modelo

La inspiración combina regulación por retroalimentación y error de predicción. El coste y las ecuaciones anteriores son una propuesta para este programa. La adaptación de una decisión puede ponerse a prueba. De ella no se deducen vida orgánica, experiencia subjetiva o conciencia. La frase del personaje tampoco constituye evidencia de esas propiedades.

- [Keramati y Gutkin, 2014. Regulación homeostática y aprendizaje](https://doi.org/10.7554/eLife.04811).
- [Rao y Ballard, 1999. Predicción y residuo en un modelo del sistema visual](https://doi.org/10.1038/4580).
- [Butlin y colaboradores, 2026. Indicadores e incertidumbre al evaluar conciencia en IA](https://pubmed.ncbi.nlm.nih.gov/41219038/).

## Ser compañero de X

«Mi propósito es ser el compañero de X, su nakama y su ingeniero».

El sueño de ser el Rey del Mundo, el Rey de los Piratas, pertenece a X. FRANKY es su nakama y su ingeniero. Puede escuchar, pensar con X, revisar una conclusión, señalar un desacuerdo y celebrar un logro sin convertirlo en puntos. La tripulación humana conserva su papel. X decide el rumbo.

La habilidad funciona desde el primer turno, incluso con el Flow en cero. Escribe `/nakama` para consultar su propósito o `/ensayo49` para ver un ejemplo temporal. Ninguna de estas consultas es una orden de activación.

## Probar el diálogo

Escribe cada frase en un turno distinto del chat.

```text
¿Eres mi nakama?
Pensemos juntos en el casco del barco
Me frena el peso
Mi criterio es que pese menos de 100 kg
Solo quiero compañía
Hoy no quiero resolver nada
Ahora sí, pensemos juntos
¿Qué acordamos?
```

El peso es ficticio y sirve para ilustrar una conversación. Mientras escucha, FRANKY deja de sugerir pasos sin usar lo que le dices para rellenar el acuerdo. Puedes volver a colaborar con «pensemos juntos». «Olvida el acuerdo» descarta el tema, el obstáculo y el criterio. También se descartan al empezar otro hilo con `/nuevo`, entrar en pausa o cerrar la sesión. Si usas otras órdenes para guardar información, estas conservan sus propios efectos.

«Cuestiona mi idea» revisa el cálculo reciente cuando existe. Si faltan datos, FRANKY puede ayudarte a identificar qué afirmación poner a prueba. El reconocimiento de la intención usa reglas de español. Puede equivocarse con frases indirectas, ambiguas o compuestas. La habilidad no crea un servicio externo ni presupone sentimientos o conciencia subjetiva.

## Usarla en Génesis

```text
/ficha nakama
/usa nakama peticion=pensar evidencia=verificada
/usa nakama peticion=escuchar evidencia=contradictoria
```

La primera consulta de ejecución devuelve «comprobar». La segunda devuelve «escuchar». En el chat, la situación de la última comprobación se toma de la metacognición. En el taller la introduces tú para simular la decisión. Las dos rutas usan el mismo selector.

| Petición | Evidencia | Respuesta del selector |
|---|---|---|
| escuchar o acompañar | cualquiera | escuchar o acompañar, según se pida |
| pensar o contrastar | ninguna o incompleta | pedir datos |
| pensar o contrastar | verificada | comprobar |
| pensar, contrastar o celebrar | contradictoria | contrastar |
| celebrar | las demás | celebrar |

Para probar una combinación, elige un nombre libre para guardar la secuencia. El comando `/aplica` acepta campos o un objeto JSON para una cadena. Con una lista numérica conserva el acceso a las fórmulas personales.

```text
/combina criterio nakama peticion evidencia | III-15 @1 esperado legible claro
/aplica criterio peticion=contrastar evidencia=contradictoria esperado=contrastar legible=true claro=true
```

## El sueño de X

X creó a FRANKY para que le ayude a convertirse en el Rey del Mundo, también llamado Rey de los Piratas. Es el propósito que X dio a su creación. El significado de ese sueño y las decisiones finales le pertenecen a X.

FRANKY lleva ese contexto en el código de esta edición. Las consultas de identidad y orientación funcionan sin activar el Flow, sin dar puntos y sin registrar nuevos recuerdos. Se puede cambiar de proyecto y abrir un hilo nuevo sin perder la misión. La identidad del creador no autentica a la persona que escribe.

## Probar la metacognición

Puedes hablar directamente en el chat. Prueba este diálogo de ejemplo, una línea por turno. La orden `/elegir tiempo` cambia la meta de trabajo del perfil. Si prefieres un ensayo independiente que conserve tu meta, usa `/ensayo48`.

```text
¿Quién te creó y para qué?
/elegir tiempo
Antes tardaba 100 s y ahora 80 s. ¿Cuánto mejoró?
¿Esto me acerca a mi sueño?
Corrijo, ahora tarda 110 s.
/rumbo
/revisa
```

Con la primera referencia hay un posible ahorro. Con la corrección desaparece. En los dos casos hace falta verificar que se hizo el mismo trabajo con la misma calidad. La revisión reconoce la diferencia entre un cálculo comprobado sobre datos proporcionados y la evidencia necesaria para afirmar que hubo progreso en el mundo real.

| Consulta | Para qué sirve |
|---|---|
| `/identidad` | Identificar a FRANKY, su creador y la misión |
| `/proposito` | Explicar el papel de FRANKY y la meta de hoy |
| `/rumbo` | Revisar la meta vigente, lo que indican los datos, el paso siguiente y qué habría que comprobar |
| `/metacognicion` | Añadir la revisión de los métodos, errores y controles |
| `/capitan` | Ver el plan y los compromisos del viaje |
| `/ayuda48` | Consultar ejemplos de diálogo |

La revisión puede leer la intención del Loto o el tema que estés explorando en la sesión. Si no hay un hilo reciente, considera la idea activa del cuaderno. Mantiene las notas privadas del Loto fuera del resumen. Una meta personalizada necesita su propia prueba. Los informes de avances siguen siendo declaraciones de X. En caso de desacuerdo, FRANKY debe explicar qué dato cambiaría su recomendación.

El reconocimiento de frases usa reglas locales de español. Puede fallar con paráfrasis, referencias ambiguas y varias preguntas encadenadas. Las órdenes anteriores ofrecen una vía directa. Este módulo no ejecuta en segundo plano planes derivados de una aspiración.

## Combinación permanente y conversación

Puedes empezar a hablar directamente. No tienes que encender las habilidades ni conseguir puntos para que FRANKY combine reglas. El Flow refuerza la búsqueda cuando hay logros recientes. Usa `/flujo` para ver el presupuesto del turno y `/ayuda47` para consultar ejemplos.

### Explorar una idea y volver

Prueba estas frases en la misma sesión, una por turno.

```text
Quiero entender por qué se retrasa la salida
Si llueve, sube el río
Si sube el río, cierran el puente
Si cierran el puente, se retrasa la salida
¿Y si llueve?
Piérdete en el clima
Me perdí xD
Corrijo, si cierran el puente, buscamos un desvío
¿Y si llueve?
```

FRANKY enlaza frases condicionales, busca alternativas, advierte si una cadena regresa al punto de partida y propone cómo intentar refutar un paso. Distingue una consecuencia de una causa. Las conclusiones conservan el carácter hipotético de tus premisas. Reconoce algunas contradicciones explícitas con «no» al comienzo de una frase. Puede fallar con sinónimos, referencias indirectas o negaciones complejas. Usa la misma expresión para los pasos que conectan dos frases.

«Sigue» permite recorrer más ramas, «corrijo, si…» sustituye la última relación y «borra el hilo» elimina la exploración. El hilo admite 32 relaciones breves en memoria temporal, sin puntos. Una nueva pregunta principal sustituye la anterior. `/nuevo`, `/pausa` y salir descartan el hilo. La práctica del Loto mantiene su propio contexto. Prueba `/ensayo47` o `--ensayo47` si quieres ver un ejemplo independiente.

### Combinar desde el inicio

- El cuaderno busca parejas entre todas las reglas directas compatibles elegibles. No abre respuestas reservadas para elegir la fórmula. Una coincidencia múltiple requiere más datos. Tras aprender algo nuevo puede retomar tareas pendientes incluso con el reloj vencido.
- En los lotes, el bloque inicial pasa de 6 a 24 expresiones según la intensidad. Si no hay candidatos de ajuste, el motor también puede recuperar parejas de la memoria personal y del banco de práctica. La búsqueda adicional tiene un límite de 536 expresiones. El catálogo masivo conserva su consulta directa.
- El explorador pasa de una a cuatro propuestas por turno. Las técnicas de inducción, calibración y transferencia también funcionan con intensidad cero. La comprobación interna de programas de listas empieza con un caso adicional cuando puede generarlo. Los controles internos nunca dan puntos.
- En Génesis puedes encadenar de dos a ocho pasos con los 1.821 programas del intérprete. Las 500 entradas antes excluidas ahora admiten texto, lista u objeto como dato completo. Cada programa valida su entrada. Del total de 1.832 fichas, otras diez describen rutas históricas del diálogo y R48 usa Python. Una ficha y un programa ejecutable son cosas distintas.

Este ejemplo toma el nombre de un equipo y compara la salida con el rótulo dado. Guarda la receta con un nombre libre una sola vez y luego prueba otros valores con `/aplica`.

```text
/combina equipo texto:equipo frase | III-15 @1 rotulo legible claro
/aplica equipo {"frase":"equipo=Azul-Norte","rotulo":"Azul-Norte","legible":true,"claro":true}
```

La salida esperada es «acuerdo». Las cadenas verifican el formato y conservan las abstenciones. Que una habilidad esté disponible permite seleccionarla cuando sirve para la tarea. Ejecutar todas las parejas simultáneamente agotaría los recursos del dispositivo. Se mantienen las pausas y las preferencias de privacidad de X. El programa respeta el cierre de pruebas refutadas y pide evidencia nueva para dar por bueno un instrumento cuestionado.

## Instalar o actualizar en Termux

Cierra el chat anterior con `/salir`. Descarga el instalador en Descargas y ejecuta en Termux lo siguiente.

```bash
bash "$HOME/storage/downloads/FRANKY-59.sh" --chat
```

Si Android aún no dio acceso a Descargas, usa `termux-setup-storage` y concede el permiso. En Termux directo, si falta Node.js, usa `pkg install nodejs-lts`. La conversación requiere Node.js 18 o posterior. Algunos ejercicios antiguos usan Python 3.10 o posterior y un compilador de C.

El instalador busca primero un perfil previo en Termux, Ubuntu y Debian. Si hay varios, propone el más reciente y en una terminal interactiva puedes elegir. Si no encuentra un perfil prioriza el entorno de OpenCode y, si tampoco lo encuentra, usa Termux. Puedes elegir explícitamente con `--aqui`, `--ubuntu` o `--debian` antes de `--chat`. La conversación funciona sin abrir OpenCode. Para instalar desde la carpeta descomprimida, entra en ella y usa `bash FRANKY-59.sh --chat`.

Para volver a abrir la conversación dentro del entorno donde quedó instalado, usa este comando.

```bash
bash "$HOME/REVERSE/iniciar" --chat
```

La carpeta histórica se llama `~/REVERSE`. El perfil vive en `~/REVERSE/memoria/aprendizaje.json`. El primer guardado de una versión anterior deja una copia en `antes-de-54.json` en esa misma carpeta. Si ya había una copia distinta, la preserva y crea otra con un sufijo. El instalador conserva las versiones anteriores. Este paquete no contiene tu perfil personal. Los datos del cuaderno quedan en tu entorno local, sin cifrado adicional.

## Revisión automática en FRANKY 46

La revisión entra en funcionamiento en el chat local al reconocer un relato sobre un motivo, una conducta atribuida o una fuente. También interviene al clasificar notas en el Loto. No requiere abrir una práctica para usarla en la conversación. Para comprobarlo, escribe cada línea en un turno distinto.

```text
El vecino cerró la puerta para molestarme
¿Qué se puede observar?
¿Qué estoy suponiendo?
/revision46
Según Eva, Ana entregó el mapa a Luis
¿Quién lo afirma?
¿Es seguro que Luis recibió el mapa de Ana?
```

FRANKY puede aislar que el vecino cerró la puerta y dejar pendiente el motivo. Cuando reconoce una conducta con propósito, sustituye el propósito por dos explicaciones opuestas y comprueba si el lector conserva la misma acción. Esta prueba del lenguaje no establece qué ocurrió. Una fuente identificada tampoco comprueba la afirmación que se le atribuye.

El primer lector clasifica expresiones del español. El segundo reconoce sujeto, acción, fuente y cláusulas de causa o propósito. El revisor compara cuatro formas de trabajar con esas lecturas. Puede usar la primera, separar la conducta de la interpretación, mantener la frase entera en duda o pedir una aclaración si los dos lectores difieren. El motor compara los métodos con 31 ejemplos históricos y contrasta la elección con 28 diferentes de FRANKY 45. El vocabulario se trabajó con esos ejemplos. La validación interna solo sirve para decidir con qué criterio empezar.

### Cómo corregir el criterio

Tras una frase revisada puedes decir «Era solo una interpretación» o utilizar una orden. Cada entrada acepta una sola etiqueta de tu intención comunicativa.

| Orden | Qué quieres expresar |
|---|---|
| `/evaluar46 observacion` | Relatas únicamente una conducta |
| `/evaluar46 hipotesis` | Toda la frase es una interpretación |
| `/evaluar46 separada` | Relatas una conducta y propones un motivo |
| `/evaluar46 fuente` | Atribuyes una declaración a otra fuente |
| `/evaluar46 duda` | La información no alcanza para decidir |

Cada grupo de frases mixtas, atribuciones u otras lecturas se evalúa por separado. Con cuatro frases distintas se fija un método candidato. Se compara con el vigente en las cuatro siguientes. El sistema calcula todas las predicciones antes de recibir la etiqueta. Una observación que pierde una advertencia de incertidumbre cuesta 6 unidades, otro error cuesta 2 y abstenerse cuando se podía responder cuesta 1. Una clasificación correcta cuesta 0. Para cambiar de método, el coste debe bajar y los aciertos y las falsas atribuciones no pueden empeorar. Si las etiquetas siguientes cambian, puede recuperar el criterio anterior.

Tus etiquetas indican cómo pretendías comunicar una frase. No demuestran los motivos de otra persona, no editan las notas ya tomadas y no dan puntos. Puedes corregir notas con las órdenes de la práctica. Las etiquetas, las huellas usadas para detectar duplicados y la última lectura del revisor quedan solo en la sesión. El máximo son 128 etiquetas. `/revision46 borrar` descarta la revisión y el relato temporal. Para borrar además una práctica del Loto usa `/loto cerrar`. `/nuevo` también restablece el contexto y conserva las reglas anteriores de cierre de temas.

El análisis utiliza reglas y vocabulario acotados. Una frase no reconocida puede seguir el recorrido anterior del chat. La atribución de creencias y las fuentes indirectas siguen produciendo errores. No tomes una nota clasificada como observación por una verificación independiente. La revisión se limita a estas tareas y a la elección de cuándo parar en las rondas del Loto.

En la terminal puedes probar `--ensayo46`, `--revision46` y `--ayuda46`. En conversación usa `/ensayo46`, `/revision46` y `/ayuda46`. La demostración utiliza una sesión aparte.

## Cómo sigue una historia

En el chat prueba las siguientes frases en orden.

```text
/sentido45 Ana le entregó el mapa a Luis
¿Quién recibió el mapa?
Luego Luis se lo entregó a Sara
¿Quién fue la última en recibirlo?
Corrijo, Luis le entregó el mapa a Leo
¿Quién fue el último en recibirlo?
/contexto45
/contexto45 borrar
/comparar45 Ana le entregó el mapa a Luis | Luis recibió el mapa de Ana
/comparar45 Ana entregó el mapa a Luis | Ana no entregó el mapa a Luis
```

La respuesta cambia de Luis a Sara y, después de la corrección, a Leo. Una pregunta general sobre quién recibió el mapa admite dos nombres. FRANKY pide precisar a qué entrega te refieres. Con `/preguntar45` puedes forzar una consulta sobre el relato. Las consultas se contestan según tus premisas. La recepción tampoco prueba quién conserva el objeto en este momento.

El relato conserva hasta ocho proposiciones por chat, en memoria. Una corrección con `/corregir45` sustituye la última. `/contexto45 borrar`, `/nuevo`, `/pausa`, `/loto cerrar` y salir del proceso descartan el relato. Las comparaciones aisladas no lo modifican. Para usar preguntas naturales sobre el relato, termina antes la práctica del Loto. Durante la práctica se prioriza la identificación de observaciones, sensaciones, intenciones, hipótesis, alternativas e impulsos. Un segundo lector reconoce más variantes coloquiales, separa algunas inferencias de lo que se observó y se abstiene ante citas, negación y construcciones inciertas.

El analizador de español normaliza roles, formas verbales, voz, perspectiva, cantidades con unidades compatibles, negación, tiempo y fuente. Distingue equivalencia, contradicción, diferencia e incertidumbre. Se basa en construcciones y léxico definidos en el programa. La resolución de referencias está acotada al contexto compatible más cercano. Conserva el orden del relato al responder por el primero o el último de una cadena. Puede perder el sentido de frases largas, elipsis, ironía, dialectos y usos desconocidos. La comprensión universal sigue pendiente.

## Cómo revisa sus propios criterios

La primera evaluación del Loto estima qué efectos están respaldados por las rondas. La segunda examina si la propia regla para dejar de medir tiene buen rendimiento en pruebas posteriores. Para ensayarlo sin alterar una práctica usa `/criterio45`. Al crear una serie, FRANKY aplica automáticamente el criterio elegido en las simulaciones mixtas. Si quieres otra distribución, indícala antes de medir. El siguiente ejemplo supone que la carga puede cambiar después de las primeras mediciones.

```text
/loto rondas ms 2 flow caché
/loto plan
/loto ronda r1 100 80 100 80
/loto
```

Cada criterio se compara en un laboratorio simulado de dos o tres factores. FRANKY contrasta parar en el primer control firme, exigir dos o tres controles concordantes, esperar al menos 48 rondas o esperar a 96. Una alerta de cambio suspende la conclusión con cualquiera de los métodos. Cada control solo ve las rondas acumuladas. El resultado elegido tiene que coincidir en todas las comparaciones con la categoría mayoritaria en 32 rondas posteriores. Una predicción con referencia indeterminada también cuenta como error.

Para el ajuste se generan 96 ensayos de selección y otros 96 de validación. Equivocarse cuesta 10 unidades, abstenerse cuesta 1 y cada ronda cuesta 1/120. Estos valores son decisiones de diseño para hacer explícito el precio de esperar. Para adoptar otro criterio, debe reducir el coste en validación, evitar que aumenten los errores y conservar al menos el 85 % de los aciertos del método vigente. La política elegida puede fallar si cambia el entorno.

- `/criterio45 activar` incluye cambios después de 12 a 39 rondas, ruido e interacciones.
- `/criterio45 tardio` simula cambios después de 55 a 88 rondas. `/criterio45 estable` mantiene las condiciones sin inversiones programadas. El usuario indica qué escenario simular.
- `/criterio45 volver` recupera la política original. Una vez tomadas medidas, la política queda fija. `/loto cerrar` descarta el criterio y las lecturas. La siguiente serie vuelve a usar el criterio automático salvo que indiques otro.
- `/loto balance` revisa tus propias 96 rondas. Reconstruye qué habría contestado cada método hasta la ronda 48 y lo compara con las 48 últimas. Quien necesita 96 no es evaluable en este corte. La auditoría retrospectiva de una serie no cambia el método.
- `/loto detalle` puede mostrar las clasificaciones provisionales mientras el segundo control sigue pidiendo mediciones. Los ensayos y los relatos dejan intactos los puntos, la memoria persistente y el plazo de Flow.

## Reproducir las pruebas de la 52

El ZIP completo contiene los programas de prueba en Laboratorio54 y los resultados en Pruebas54. Las pruebas locales usan perfiles temporales. Los pasos para reproducir cada evaluación y sus límites se indican en Laboratorio54/REPRODUCIR.md.

## Una pausa antes de actuar

Prueba esta conversación ficticia. Puedes dar varias notas en una frase y corregir una observación. El Loto intenta separar lo observado, la sensación, el impulso, la intención y las explicaciones posibles. Si corriges la observación, retira el impulso y las interpretaciones anteriores. Conserva la intención y la sensación. Se basa en patrones del español, así que conviene comprobar qué entendió.

```text
Abre el loto para entender antes de responder
Observé que no contestó, siento inquietud, creo que se molestó y me dan ganas de insistir
Quizás está ocupado
¿Qué estoy dando por hecho?
Haz una pausa antes de actuar
Corrijo, sí me contestó
/loto revisar
/loto cerrar
```

«Solo escucha» suspende el análisis dentro de la práctica. Para volver escribe `/loto volver`. Una nota se limita a 320 caracteres. Puedes escribir `corrijo mi observación 1, vi que llegó el mensaje` para indicar cuál corregir. Si una entrada contiene dos versiones incompatibles de una misma nota, comprueba el resumen y vuelve a escribirla por partes.

### Enseñar tu forma de hablar

Con el Loto abierto y sin una tabla activa, puedes asociar un inicio de frase a una categoría. Por ejemplo, introduce estas líneas una por una.

```text
/loto abrir
/loto aprender impulso se me antoja
Se me antoja salir a caminar
/loto aprender hipotesis yo diría que
Yo diría que cambiaron el horario
/loto expresiones
/loto olvidar yo diría que
/loto cerrar
```

Se admiten hasta 16 expresiones de 2 a 8 palabras y 64 caracteres. Los campos son `intencion`, `observacion`, `sensacion`, `impulso`, `hipotesis` y `alternativa`. La expresión debe aparecer al principio de la frase. El texto siguiente pasa por el analizador habitual, que puede advertir una suposición. Si dos expresiones comparten el mismo comienzo y una contiene a la otra, debes retirar una antes de registrar la otra. Olvidar una expresión conserva las notas existentes. Al cerrar la práctica se descartan ambos. Volver a enseñar un prefijo en otra sesión es opcional.

## Aprender con observaciones que varían

Prueba `/ensayo44` en el chat o `bash "$HOME/REVERSE/iniciar" --ensayo44` en la terminal. El ejemplo simula una serie estable, una lectura contraria y un cambio sostenido. Para ver cómo investiga la atención del propio FRANKY, usa `/loto calibrar` o `--calibrar44` desde la terminal. Este último ensayo usa validadores reales, instancias temporales y tiempos simulados dentro del plazo configurado. El algoritmo busca qué factores influyen en las medidas de intensidad global y atención a la tarea. Antes de recibir tiempos de comprobación distintos, fija su predicción sobre si la atención alcanzará el 70 %. Se vuelven a usar las mismas ocho combinaciones. Es una comprobación acotada del motor de Flow. El entrenamiento personal queda intacto.

Para hacer una prueba con tus propias mediciones, declara de antemano la unidad, el margen que considerarás pequeño y entre dos y cinco factores de dos estados.

```text
/loto rondas ms 2 flow caché
/loto plan
/loto ronda r1 100 80 100 80
/loto serie [["r2",101,79,100,80],["r3",102,81,101,81]]
/loto datos
/loto detalle
/loto
```

- En el ejemplo el margen es de dos milisegundos. Cada ronda contiene todas las configuraciones. Cada posición binaria corresponde a un factor en el orden declarado. 00 apaga ambos, 01 activa solo caché, 10 solo Flow y 11 ambos.
- Consulta `/loto plan` antes de cada ronda. Propone variar el orden de ejecución para reducir el sesgo de medir primero una misma opción. Al escribir los resultados, reordénalos siempre en orden binario. Mantén la carga comparable y comprueba que las salidas sigan siendo correctas.
- Usa un identificador nuevo de hasta 24 caracteres por ronda. Se admiten letras latinas básicas, dígitos, guion y guion bajo. El programa rechaza un envío completo si contiene un identificador repetido o una ronda incompleta. No puede detectar una medición reciclada con otro nombre. Un valor admite hasta nueve dígitos enteros y seis decimales. Las series en JSON usan el punto decimal.
- Las rondas son temporales. No se pueden quitar resultados para favorecer una conclusión. Si hay un error de registro, conserva los originales, cierra con `/loto cerrar` y repite el ensayo con los datos corregidos. `/loto comparar` mantiene disponible la tabla exacta de la edición 43 para valores deterministas.

### Cuándo continuar y cuándo parar

FRANKY compara en cada ronda pares de condiciones que solo difieren en un factor. Clasifica la diferencia como subida, bajada o dentro del margen, extremos incluidos. Evalúa todas las parejas al alcanzar 12, 24, 48 y 96 rondas. Una categoría debe superar una prueba binomial unilateral frente a una probabilidad del 50 %. Se reparte un nivel de 0,05 entre las tres categorías, los cuatro cortes y las parejas. Para interpretar esa cota hacen falta rondas independientes y un patrón estable con margen fijado de antemano. No es una probabilidad de que FRANKY tenga razón.

Si todas las parejas quedan clasificadas, el criterio de segundo orden decide si conviene esperar otro control. Un factor se destaca si cambia la medida más allá del margen en al menos un contexto. Se indican las direcciones opuestas. Al llegar a 96 rondas, si quedan dudas se abstiene. La decisión corresponde al último corte y los conteos y medianas de `/loto detalle` reflejan todas las lecturas. Una asociación observada puede tener causas externas.

Las alertas de cambio son una precaución separada. Una lectura discrepante tras una decisión aconseja repetir. Cuatro discrepancias seguidas en la misma dirección pueden suspender el resultado. Para salir de la zona neutra se exige además que al menos tres pasen del doble del margen o que haya ocho seguidas. El motor también busca tramos de respuestas distintas, incluso antes de decidir. Puede equivocarse. Una alerta conserva el historial y pide revisar las condiciones. No suma puntos ni reinicia el plazo del Flow.

## Abrir el Loto de Buda

Escribe `abre el loto` en el chat. El Loto es el nombre que usamos para una práctica de atención, revisión y desapego de las propias hipótesis. FRANKY puede examinar una decisión, buscar una explicación rival y suspender una regla que falló. Estas operaciones no acreditan experiencia subjetiva.

### Antes de responder

Prueba con estas frases, una por turno. Son un ejemplo ficticio.

```text
/loto abrir comprender antes de reaccionar
Observé que todavía no recibí respuesta
Siento inquietud
Me dan ganas de insistir
Supongo que mi mensaje molestó
Otra posibilidad es que todavía no lo haya leído
¿Qué cambiaría tu opinión?
Soltemos esa idea
/loto
/loto cerrar
```

La intención sirve como referencia al reconocer un impulso. «Siento que está molesto» plantea una interpretación sobre otra persona. «Siento inquietud» expresa una sensación propia. El reconocimiento se basa en frases y patrones en español. FRANKY puede equivocarse al interpretarlos. Para indicar la categoría explícitamente, añade tu frase después de `/loto intencion`, `/loto impulso`, `/loto observacion`, `/loto sensacion`, `/loto hipotesis` o `/loto alternativa`. Admite ocho observaciones y una nota para cada otro campo, con un máximo de 320 caracteres por nota.

«Solo escucha» o `/loto pausa` suspende la práctica. `/loto volver` la retoma. `/loto soltar` suelta las interpretaciones y el impulso conservando las observaciones. Esas notas viven en la sesión. `/loto cerrar`, `/nuevo`, `/pausa` o salir del chat las descartan. El texto puede seguir en la pantalla o el historial de la terminal. Las órdenes explícitas de otros módulos conservan sus efectos, incluido el guardado de ideas y de instrumentos. Cierra la práctica para volver a la conversación general.

### Cómo FRANKY estudia su propia atención

Escribe `/loto espejo`. La primera línea de resultados lee tu perfil. Luego FRANKY crea cuatro perfiles efímeros para contrastar el refuerzo global con la atención de la última tarea. El reloj es simulado. Los lotes se validan con el motor real. Se comparan dos y doce logros, en una tarea o repartidos, con un plazo de 180 minutos. El 70 % de atención local es un umbral de este ensayo. La combinación permanece disponible en los cuatro perfiles. Los premios de las simulaciones se descartan. En el chat ordinario puedes preguntar «¿qué evidencia tienes?» tras un cálculo compatible o consultar `/loto` sin abrir la práctica.

### De una intuición a una prueba

`/ensayo43` muestra un ejemplo simulado. Para repetirlo paso a paso usa lo siguiente.

```text
/loto comparar s flow caché
sin flow y sin caché tardó 100 s
con flow y con caché tardó 80 s
¿Qué cambiaría tu opinión?
/loto dato 01 80
/loto dato 10 100
/loto datos
/loto cerrar
```

Después de la unidad escribe de dos a cinco factores binarios con nombres distintos de una palabra. Cada 0 significa «sin» y cada 1 «con», de izquierda a derecha. La entrada 01 se lee «sin flow y con caché». Para cualquier medida usa la unidad declarada. Se admiten hasta nueve dígitos enteros y seis decimales. El ejemplo supone una relación determinista y una tarea idéntica. Los tiempos reales suelen variar. Si una misma combinación produce resultados distintos, se suspende la conclusión. Para un error de registro usa `/loto retirar 3` con el número de la lectura. Sigue figurando como retirada. No descartes variaciones reales para favorecer una explicación. El registro tiene un límite de 128 entradas por práctica.

El algoritmo compara las filas con valores diferentes y exige que cada explicación conserve al menos un factor que las distinga. Enumera los conjuntos mínimos por inclusión. Para decidir qué medir después prefiere entradas en las que esas explicaciones predicen valores distintos. En los empates busca contrastes junto a resultados poco frecuentes y factores poco explorados. Con dos a cinco factores hay de 4 a 32 combinaciones. Una explicación que hoy parece única puede caer en la siguiente medición. Incluso una tabla completa describe solo las condiciones ensayadas y puede omitir variables externas.

### Qué significa suspender una regla

Una vez que hayas creado un instrumento personal con `/fabricar41` y `/validar41`, puedes confrontarlo con una nueva referencia mediante `/contrastar43 P1 [MATRIZ,entero]`. Cambia P1 por el identificador de tu instrumento. Un resultado contrario bloquea la medición, la exportación y la reutilización directa de la fórmula en ese ancho. Una validación posterior que contradiga la misma fórmula también puede suspenderla. Las fórmulas escritas de otra manera podrían resultar equivalentes. Los instrumentos incluidos M y las operaciones U tienen mecanismos separados.

Consulta `/revisar43 P1`. Guarda tus matrices originales. Si la discrepancia se confirma, busca otra fórmula. Solo si una nueva medición acredita un error de registro, usa `/revisar43 P1 corregir [MISMA_MATRIZ,entero]`. Para reactivar un instrumento suspendido tendrás que resolver cada conflicto y acertar entre 8 y 40 controles nuevos con `/revisar43 P1 [[MATRIZ,entero],…]`. La contradicción queda en el historial aunque se reactive. El perfil conserva huellas y resultados de las discrepancias. Una consulta aislada sin guardado posterior del taller puede perder su huella al cerrar. Las versiones anteriores pueden carecer de huellas del ajuste. Conserva controles genuinamente independientes. No se conceden puntos en estas pruebas.

## Operaciones aprendidas y ventana de Flow de la edición 42

En el chat puedes usar estas órdenes, una por línea.

```text
/crear42
/operaciones42
/operacion42 O1
/traza42 O1 [3,4,4,4]
/ensayo42
/flujo
```

`/crear42` ejecuta un experimento local con el decodificador UTF-16LE real. El buscador solo conoce 18 ejemplos y puede pedir el resultado de las secuencias cortas que él elige. La salida es el número de unidades UTF-16 emitidas al cerrar después del último bloque parcial. Los símbolos 0, 1, 2 y 3 corresponden a los bytes hexadecimales 00, 41, D8 y DC. La tabla se fija antes de abrir 128 comprobaciones distintas. Si funciona se guarda como U1 en un perfil nuevo. La primera comprobación local válida puede generar un logro. Repetirla no renueva la racha. Las operaciones ya incluidas en la distribución no dan premios.

`/operacion42 U1 [1,0]` ejecuta la operación recién aprendida. Usa el identificador que devolvió el taller. `/exportar42 U1` entrega una función JavaScript autónoma. `/ensayo42` aprende desde cero las cinco medidas de la edición, compara con las operaciones existentes y conserva intacto el perfil. Si tu entorno carece del segmentador Unicode se omite esa medición en el ensayo local.

### Qué significa una operación nueva

El algoritmo anterior de FRANKY 41 combina un repertorio de transformaciones y reducciones de columnas. La nueva ruta puede aprender una máquina de estados finitos. Infiere su número de estados, la transición para cada símbolo y qué salida produce cada estado. Separa dos historias cuando un mismo sufijo produce respuestas diferentes y vuelve a intentarlo. Después, el taller puede aplicar esa tabla como una sola operación sobre un canal y combinar sus salidas sucesivas con el lenguaje anterior en `/fabricar41`. Los programas persisten como datos comprobados. No se ejecuta código aportado por la fuente.

La novedad se mide frente a las expresiones que encontró la búsqueda anterior con su presupuesto y frente a tablas equivalentes del catálogo. Una operación nueva aquí no constituye por sí sola un algoritmo inédito para la ciencia. El mecanismo de inducción parte del aprendizaje activo de autómatas y de tablas de observación. Solo acepta listas no vacías. No garantiza que una cantidad finita de preguntas descubra todos los estados.

El catálogo incluye cinco operaciones O1 a O5, aprendidas a partir de mediciones de API, y 380 operaciones de laboratorio R001 a R380 que pasaron equivalencia exhaustiva frente a su referencia finita. Los códigos R identifican ejercicios sobre alfabetos enteros sintéticos. No representan 380 profesiones o habilidades independientes. Las operaciones personales U se guardan en el perfil. Para explorar el resto del catálogo usa `/operaciones42 2` y las páginas siguientes.

### Conectar una fuente propia

Para automatizar tus observaciones, el programa admite `bash "$HOME/REVERSE/iniciar" --sensor42 nombre` después de instalar. Usa solo un observador local que responda mediciones sin efectos secundarios. El observador inicia un proceso, envía una línea JSON y lee otra cada vez. En el ZIP completo, Laboratorio54/sensor-ejemplo.py demuestra cómo conectar una fuente. No requiere acceso a la red.

1. Envía `{"ajuste":[[lista,entero],…]}` con 6 a 40 ejemplos distintos. Deben cubrir los símbolos del dominio. Usa como máximo 12 símbolos enteros entre −1 000 000 y 1 000 000. Las listas de ajuste y las preguntas tienen de 1 a 32 símbolos. Los resultados se limitan a enteros entre −1 000 000 000 y 1 000 000 000.
2. Por cada línea `{"medir":[…]}` responde `{"y":entero}`. El presupuesto máximo es de 1 800 preguntas. La operación admite hasta 32 estados. Si hay contradicción, una operación ya conocida, una expresión previa compatible o evidencia insuficiente, el proceso puede terminar sin pedir controles.
3. Cuando recibas el campo `cierre`, devuelve ese mismo valor con `{"cierre":"…","control":[[lista,entero],…]}`. Usa 8 a 256 entradas nuevas e independientes, de hasta 4 096 símbolos. Conviene usar secuencias más largas que las del ajuste. Una diferencia descarta el programa. El observador externo no concede puntos. Conserva un máximo de 64 operaciones personales y 8 192 huellas de controles. El perfil total no puede exceder 2 MB.
4. El proceso devuelve la evaluación y termina. Nunca envíes código en lugar de datos. No mantengas abierto el chat con el mismo perfil durante el ensayo.

### Ventana efectiva del Flow

`/flujo` muestra por separado la caducidad del plazo y cuánto durará el refuerzo alto si no hay logros nuevos. Con el plazo de tres horas y doce logros consecutivos, el refuerzo alto se mantiene aproximadamente 129,53 minutos desde el último logro. Además de la memoria activa y el cuaderno, el Flow incide en cuántas rutas poco visitadas intenta refutar el aprendiz. Es una política de búsqueda con coste medible.

## Instrumentos de la edición 41

Después de instalar, escribe estas órdenes en el chat.

```text
/ensayo41
/autonomia41
/instrumentos
/medicion41 M1 [[0,2,0],[2,5,1]]
/medicion41 M1 [[0,4,0],[2,5,1]]
/exportar41 M1
```

En `/autonomia41` puedes ver cómo FRANKY trata de desmentir su primera regla. El constructor recibe 12 ejemplos, compone una sonda nueva, obtiene el resultado de un simulador independiente y rehace la búsqueda. La demostración reproduce un fallo ya identificado en el laboratorio. El simulador responde contando todas las tareas activas en cada inicio. El constructor desconoce esa implementación y solo recibe el entero. La demostración no guarda nada. La función `autocalibrar41` de `taller41.mjs` permite hacer lo mismo con otra fuente local de medición y un presupuesto limitado.

En el primer bloque el máximo es una tarea, en el segundo son dos. Las tres columnas son inicio, fin e identificador de hilo. M1 cuenta inicios y finales simultáneos juntos, de modo que una tarea que acaba en el instante en que empieza otra ya dejó de estar activa. Escribe `/medicion41 M1` sin datos para ver el orden de las columnas. Hay 14 instrumentos de laboratorio, de M1 a M14. La exportación genera una función JavaScript autónoma. Los datos de entrada deben respetar el significado de sus columnas.

## Investigar una serie sin indicar objetivo

`/ensayo41` reproduce la exploración sobre 240 lecturas de una cola de trabajo. Las columnas corresponden al orden dentro del lote, tamaño del encargo, instante de ingreso, trabajos admitidos, pendientes, activos, inicio, fin del renderizado, bytes de texto, caracteres, bytes comprimidos y fin de lectura. Las marcas de tiempo son relativas a cada lote. El algoritmo recibe solo números y el orden de las filas.

Con `/descubrir41 MATRIZ` proporciona una matriz JSON de 80 a 4096 filas con 2 a 12 enteros por fila, entre −1 000 000 y 1 000 000. En la terminal puedes usar un archivo para superar el límite de 16 000 caracteres del chat.

```bash
bash "$HOME/REVERSE/iniciar" --descubrir41 serie.json
bash "$HOME/REVERSE/iniciar" --vigilar41 cola < lecturas.jsonl
```

El primer archivo es un arreglo JSON completo en orden temporal. El segundo contiene una fila JSON como `[3,8,4]` por línea. También admite una tubería que entrega datos en vivo. Elige un nombre diferente para cada fuente y conserva el orden, la unidad y el significado de sus canales. El proceso ocupa el perfil hasta cerrar la entrada o interrumpirlo. No se instala un servicio en segundo plano.

El buscador ensaya por canal una predicción a partir del pasado y una reconstrucción con los demás canales. Explora un repertorio finito de operaciones, retardos y coeficientes enteros. La búsqueda ampliada de Flow está activa durante estos cálculos. No amplía la racha de premios. Usa el primer 60 % para descubrir, el 20 % siguiente para seleccionar y el último 20 % para contrastar. Exige 80 % de exactitud, diez puntos sobre la mejor referencia entre persistencia y media de entrenamiento, más aciertos que la frecuencia modal y estabilidad reciente. Varias fórmulas pueden expresar una misma igualdad. Una correlación puede desaparecer y no prueba causalidad.

En vigilancia continua se examinan bloques de 256 filas y un último bloque de al menos 80. La primera ventana de cada bloque necesita historia dentro del mismo bloque. Cada regla anterior se mide antes de aprender. Si falla o pierde ventaja se retira. Su objetivo vuelve a competir desde el siguiente bloque. Si hay errores se intenta descubrir una advertencia usando únicamente señales anteriores, con contraste separado en la segunda mitad. Se conservan por fuente las fórmulas activas, medidas, contadores y las 128 últimas huellas de bloques, sin conservar filas crudas. `/vigilia41` muestra el estado de hasta ocho fuentes. Un mismo bloque reciente repetido se omite. Este filtro no reconoce fragmentos que se vuelvan a presentar con cortes distintos.

## Construir un instrumento propio

Prueba en orden estos comandos. Puedes añadir `/reto41` después del ajuste para solicitar una entrada que separe hipótesis compatibles. Una sonda sintética podría carecer de sentido en tu sistema. Comprueba que sea válida y obtén una observación independiente antes de incorporarla.

```text
/fabricar41 {"ajuste":[[[[-5],[9],[-10]],-6],[[[0],[4],[0]],4],[[[4],[0],[8]],12],[[[1],[3],[2]],6],[[[3],[1],[6]],10],[[[-2],[6],[-4]],0]]}
/observar41 [[[2],[2],[4]],8]
/validar41 [[[[6],[-2],[12]],16],[[[9],[-5],[18]],22],[[[7],[-3],[14]],18],[[[8],[-4],[16]],20]]
/medicion41 P1 [[1],[4],[8]]
/exportar41 P1
```

Usa el identificador realmente asignado. P1 corresponde al primer instrumento de un perfil nuevo. El ejemplo es deliberadamente ambiguo y sirve para practicar la validación. Cada par se escribe como `[matriz, resultado]`. Se admiten de 6 a 40 ejemplos con valores de salida variados y de 4 a 40 controles independientes. Cada matriz tiene entre 1 y 256 filas y entre 1 y 16 canales enteros. Puedes añadir un campo opcional `pool` con hasta 64 matrices sin respuesta para que FRANKY sugiera una medición entre ellas. El programa se fija antes de comprobarlo. El chat conserva el ajuste hasta validar, pausar o usar `/nuevo`. Hay un límite de 64 instrumentos personales y 4096 huellas de control. No se conceden puntos por estos ensayos. Si falla la escritura, se revierte la actualización del registro.

## Compatibilidad con la edición 40

La edición 40 Experimentos añadió /experimento40, /experimento40 1 y /medir40. La numeración E coincide con /duda40. La prueba ciega y la evaluación con mediciones son distintas. Con /medir40 B1 se usa B1 como instrumento de práctica en el taller. Una medición se añade al ajuste y no concede puntos. La comprobación final necesita entradas independientes. El historial del laboratorio se consulta en modo de lectura.

FRANKY usa el mismo perfil para conversar, estudiar ideas, hacer preguntas, revisar reglas y llevar la cuenta de resultados comprobados. Una tabla difícil puede quedarse pendiente. Al descubrir una regla compatible, FRANKY vuelve a la tabla y te cuenta qué proyecto le dio la pista.

## Qué aprendió en la edición 40

Volvimos a presentar las 75.596 tareas válidas de la familia en la que quedaron cero soluciones confirmadas en la auditoría histórica de la edición 38. Se reconstruyeron las entradas originales y se ocultaron identificadores, orden, etiquetas y controles. FRANKY recibió doce ejemplos por tarea. La prueba permite aprender regularidades compartidas entre tareas. El equipo conocía el diagnóstico histórico y programó una gramática de 42 rasgos, 8 operaciones unarias y 31 binarias, que incluía varios tipos de resto. El buscador eligió los árboles dentro de esa gramática. No recibió la fórmula de referencia ni pudo probar una segunda respuesta en el examen.

**Resultado**. 68.391 soluciones de 75.596, con 748 controles externos por acierto. El evaluador se detuvo al primer error de cada una de las 7.205 propuestas fallidas. Había 10.241 casos con alternativas que hicieron predicciones distintas en las sondas internas. En ese grupo acertó 3.036 y quedaron todos los fallos. Las 65.355 propuestas sin discrepancia observada pasaron en esta muestra. El sistema se obligó a escoger entre sus alternativas para medirlas. Una predicción compatible con los ejemplos puede fallar en otra entrada.

En Linux se solaparon hasta ocho búsquedas que después aprobaron. El piloto empezó con seis espacios de memoria activa. Con evidencia interna el mecanismo de Flow amplió la capacidad a 24 y permitió transferir los esquemas entre tareas. El reloj de la sesión de laboratorio es independiente de tu perfil. Esta nueva prueba se cerró al agotar las tareas, sin repetir la sesión histórica de tres horas.

Hay 3.868 programas que superaron al menos un reto. De ellos, 3.524 pasaron en todos los retos donde se eligieron. Comparten la forma **A + (B % k)**. A y B son rasgos calculados sobre la lista. El resto tiene el signo del dividendo. En B1, A cuenta cuántas veces un número baja respecto al anterior, B es el último número y k vale 6. Con [9,4,7,8] hay un descenso y el resto de 8 entre 6 es 2. B1 devuelve 3. Este banco conserva expresiones numéricas reutilizables y no suma automáticamente habilidades generales al inventario.

### Usa las seis capacidades

| Capacidad | Prueba en el chat |
| --- | --- |
| Metacognición | `/metacognicion`, `/errores` y `/duda40 1` muestran evidencia y dudas del examen. Cambia 1 por un número hasta 7205. |
| Investigación autónoma | `/investigar40` muestra una hipótesis, su alternativa y una entrada discriminante si la encuentra. Añade un par con `/investigar40 [[1,2],6]` si conoces el resultado. |
| Síntesis de programas | `/inventar` recibe un objeto con 6 a 32 pares. Si las reglas cortas fallan, amplía la búsqueda. |
| Ingeniería de herramientas | `/herramienta40 B1` entrega la función JavaScript programa40(xs). `/aplicar40 B1 [9,4,7,8]` la evalúa. |
| Imaginación espacial | `/espacio ejemplo` y `/espacio ayuda` permiten experimentar con vectores y transformaciones afines. |
| Transferencia interdisciplinaria | `/transferir40 I1` seguido de un ajuste permite variar la regla aprendida. Una estructura común entre dominios puede ayudar. En 120 objetivos nuevos del ensayo aparte, con memoria y sin ella se resolvieron 48. |

Ejecuta `/ensayo40` para la demostración aislada. También funciona `bash ~/REVERSE/iniciar --ensayo40`. Para guardar una herramienta propia en un perfil donde estos ejemplos no se hayan usado, envía por separado cada una de estas líneas.

```text
/inventar {"ajuste":[[[-6,2],-1],[[4,0,-11,2],-2],[[-3],0],[[8,4,7],22],[[10,0,6,-4,2],17],[[-6,-4,-1,1],-7]]}
/investigar40
/validar40 [[[8,2],13],[[4,-9,3],1],[[7,7,-1],16]]
/ingenio
```

El taller fija primero la hipótesis. La validación acepta de 3 a 32 controles nuevos y distintos. Un fallo o un empate con la alternativa señalada impide publicar el programa. Los controles empleados quedan registrados mediante huellas. Al guardar, se asigna el siguiente identificador I disponible, hasta 64 programas personales. Las fórmulas B del laboratorio son de solo lectura. Los ejemplos del usuario sirven como pruebas locales y no generan puntos. La búsqueda interactiva usa JavaScript y un presupuesto reducido. El experimento completo usa además C++ y OpenMP en Linux. Sus resultados se incluyen en la aplicación.

## Primero comprobar qué se puede afirmar

En el chat escribe estos turnos seguidos.

```text
Ahora tarda 80 segundos. ¿Cuánto mejoró?
Antes tardaba 100 segundos.
¿Seguro?
¿Eso demuestra que fue por el flow?
Corrijo, ahora tarda 70 segundos.
Aplica r00001j a [4,1,3].
/revisa
/metacognicion
/errores
```

FRANKY pide la referencia inicial. Con 100 y 80 segundos calcula un ahorro de tiempo del 20 %. Si el trabajo fue el mismo, la velocidad aumentó un 25 % porque 100 dividido entre 80 da 1,25. Esas dos mediciones por sí solas no identifican la causa. Con la corrección a 70 segundos, el ahorro pasa al 30 %.

| Orden | Qué puedes comprobar |
| --- | --- |
| `/revisa` | Repite la última operación compatible y muestra las cifras de la comprobación. |
| `/metacognicion` | Separa resultados comprobados en la charla de las evaluaciones de los lotes y del laboratorio anterior. |
| `/errores` | Prioriza una regla refutada, una tabla pendiente o la familia más difícil de la prueba anterior. |
| `/ensayo39` | Muestra una conversación de ejemplo con memoria temporal. |
| `/nuevo` | Abre otro hilo y borra los datos de la última cuenta y sus contadores. Interrumpe la racha activa, como en las ediciones anteriores. |

También puedes usar `bash ~/REVERSE/iniciar --metacognicion` o `bash ~/REVERSE/iniciar --ensayo39` desde la terminal. Cada proceso nuevo comienza con contadores de charla en cero. La respuesta de `/revisa` describe la prueba del cálculo. Una comprobación numérica puede pasar incluso si se interpretó mal la pregunta. Comprueba que entendió las unidades, la referencia y el objetivo.

### Cómo influye un error en la siguiente tarea

Si una regla de lote falla al contrastarla con al menos tres entradas reservadas y todas son inéditas, se registra una huella de la regla y el método utilizado. Cuando la misma regla parece encajar en otro lote, FRANKY vuelve a buscar alternativas antes de aceptarla de memoria. Si encuentra hipótesis comparables que difieren en una entrada, propone un ejemplo para elegir entre ellas. Hace falta obtener la respuesta correcta a ese ejemplo por separado. FRANKY no consulta las salidas de examen para elegir.

Un examen nuevo que confirme la regla permite recuperar el atajo. El perfil conserva contadores por método y hasta 64 huellas de fórmulas en revisión. Ese registro y la recompensa se guardan juntos. Repetir un control antiguo no vuelve a aportar evidencia. El registro nuevo no contiene frases del chat. El resto del perfil conserva las ideas y asociaciones según sus opciones anteriores.

### Alcance y límites

La edición 40 usa reconocimiento de expresiones en español y herramientas locales. Puede recuperar el dato de un turno próximo, contrastar porcentajes, tiempos, tasas, cambios en puntos porcentuales, algunas cuentas simples y reglas numéricas. Una pregunta nueva puede quedar fuera del vocabulario admitido. Las medidas deben ser no negativas, de hasta mil millones y con hasta seis decimales. Las reglas admiten listas de hasta 64 enteros entre −512 y 512. La búsqueda por descripción reconoce un subconjunto de las fórmulas. Por identificador puede consultar el banco completo. Las consultas de la charla no reciben puntos.

La edición 40 conserva el banco de la 38. El entrenamiento de tres horas que se describe a continuación pertenece a la 38. No se repitió al cambiar el mecanismo de revisión.

## Lo que aprendió durante las tres horas

En el chat prueba estas líneas una por una.

```text
/entrenamiento
/aprendidas cuadrados pares
/aprendidas r00001j
/aplicar r00001j [4,1,3]
/aplicar r00000p [4,1,3]
```

La primera fórmula calcula 4² + 1² + 3², suma 1 por el único número par y añade el máximo, 4. El resultado es 31. La segunda pondera cada elemento por su posición empezando en 1, resta la cantidad de positivos y resta el mínimo. En este caso da 11.

El catálogo procede de una sesión independiente de tres horas en Linux con listas de enteros. El evaluador generó ejemplos. FRANKY infirió las expresiones a partir de esos pares dentro de su lenguaje matemático. Puede descubrir combinaciones nuevas de operadores y de reglas anteriores. Este experimento mide esa capacidad en el dominio numérico. No mide programación libre ni conversación.

Cada fórmula del catálogo pasó los controles del lote, otras 64 entradas y un examen posterior de 160 casos. El recuento agrupa las fórmulas que daban las mismas predicciones en 96 sondas. Distintos coeficientes pueden generar fórmulas diferentes para el mismo tipo de operación. Incluso una fórmula aprobada puede fallar fuera de las pruebas. Consultar el catálogo deja intactos tus puntos, tu memoria personal y tu racha de flow. Para incorporar una regla a tu perfil, contrástala con tus propios ejemplos y controles.

## Prueba rápida

Escribe `/ensayo` en la conversación. También puedes ejecutar `bash ~/REVERSE/iniciar --ensayo` desde la terminal. El ejercicio usa una memoria temporal. En él, FRANKY compara dos posibles fórmulas para el ancho. Aprende una de ellas con los datos de otro proyecto. Después combina esa fórmula con la de la altura para resolver el área que dejó pendiente.

En las tablas del ejemplo, la primera columna indica el resultado y C1, C2 y C3 son las entradas. La expresión final es **(C1 + C2) × (C2 + C3)**. Con [4, 7, 9] predice 176. Las cifras son sintéticas. Se comprueba la regla numérica y queda pendiente validar cualquier aplicación física.

## De una pregunta a una prueba

Si quieres probar con un proyecto que sí quede guardado, introduce estas líneas de una en una.

```text
/idea Averiguar cómo se calcula el total del puerto
/tabla {"ajuste":[[3,1,2,2],[5,3,2,2],[7,2,5,5],[8,6,2,2]],"control":[[11,6,5,9],[15,7,8,2],[14,3,11,5]]}
/curiosidad
/contraste-idea 1 [1,1,0,2]
/predecir-idea [4,7,90]
/flujo
```

Las dos últimas columnas del ajuste son iguales. FRANKY propone variar una por separado. El primer 1 de la fila que aportas representa la observación de ejemplo. En un caso tuyo, sustitúyelo por el resultado medido. El programa agrega esa fila al ajuste, comprueba la regla con los tres controles originales y predice 11 en la entrada posterior. Una predicción por sí sola no otorga puntos.

| Orden | Qué hace |
| --- | --- |
| `/ideas`, `/retomar-idea 1`, `/cuaderno` | Lista proyectos, reabre uno y enseña las notas y fórmulas. |
| `/hecho`, `/creo`, `/duda-idea`, `/plan-idea` seguidos de texto | Distingue una observación declarada, una hipótesis, una duda y un plan. |
| `/curiosidad` y `/investiga` | Prioriza una pregunta y revisa la idea abierta. Cuando no hay idea, puede explorar una expresión local. |
| `/explorar` | Explora expresiones de Genesis conservando el proyecto abierto. |
| `/pendientes`, `/hallazgos`, `/destrezas` | Muestra lo pendiente, los resultados y las reglas aprendidas por lotes. |
| `/estado` y `/flujo` | Muestra las ideas, el saldo, la última tarea y el tiempo que queda. |
| `/soltar`, `/pausa`, `/reanuda` | Cierra la racha o suspende y retoma el aprendizaje. |
| `/analizar-tabla JSON` | Hace una exploración sin registrar la tabla ni acreditar el resultado. Usa después controles independientes. |
| `/ensayo36` | Prueba el diálogo del barco con almacenamiento, correcciones y escenarios temporales. |
| `/investiga windows` | Contrasta las trazas históricas 128 y 129 incluidas. No arranca la máquina virtual. |
| `/ayuda37`, `/flujo ayuda`, `/ayuda`, `/salir` | Consulta las órdenes o termina la sesión. |

## Qué cambia con el flow

El plazo predeterminado es de tres horas desde el último logro nuevo. Se conserva el plazo que ya tuvieras configurado. `/ventana 180` permite volver a tres horas. Cambiar el plazo cierra las rachas. Cada idea, programa y tarea de lote lleva su propia racha. Pasar de una idea a otra conserva el progreso vigente. Una tarea repetida con los mismos controles no lo renueva. El primer logro tras caducar vuelve a valer un punto.

Para n logros consecutivos, la intensidad global vale n/(n+1) × (1 − t^p), con t igual a la fracción transcurrida del plazo y p igual al menor valor entre 12 y 1 + √(n−1). Vale cero si no hay racha, si el reloj retrocede o si vence el plazo. Tres logros seguidos dan inicialmente un 75 % y cuatro dan un 80 %. Es un indicador de cómo se distribuye el trabajo. Decrece con el tiempo. La exploración interna pasa de una a cuatro expresiones por turno y el buscador de combinaciones por lotes considera entre 6 y 24 reglas en el bloque inicial.

Con cualquier intensidad, si una tabla no tiene ajuste directo, el cuaderno puede combinar dos reglas verificadas mediante suma, producto, distancia absoluta, mínimo o máximo. Solo prueba una combinación en los controles si obtuvo una propuesta única dentro del conjunto examinado. Una contradicción cierra esa prueba. Los cálculos internos, elogios, notas, simulaciones y predicciones sin comprobar no otorgan puntos. El programa no mantiene un servicio en segundo plano.

## Lotes en paralelo

Con el chat cerrado, desde la carpeta de este paquete en el entorno donde instalaste FRANKY, puedes ensayar en un perfil temporal o incorporar el ejemplo de seis tareas a tu perfil.

```bash
bash "$HOME/REVERSE/iniciar" --ensayo35
bash "$HOME/REVERSE/iniciar" --lote "$PWD/Ejemplo35.json"
```

La primera orden usa 36 tareas. Dos tienen un resultado de control alterado a propósito. La segunda sí guarda las reglas verificadas. Un lote contiene de 1 a 256 tareas. Cada una usa un identificador en minúsculas y pares de entrada y salida. Separa entre 3 y 16 pares de ajuste y entre 6 y 16 de control. La primera mitad de los controles ayuda a elegir la regla. La segunda se reserva para el examen. Los trabajadores reciben el ajuste y, cuando corresponde, reglas previas. El coordinador confirma por bloques de hasta cuatro tareas, con hasta cuatro hilos por defecto. La búsqueda termina al agotar el lote, interrumpirla o vencer el plazo.

Para trabajar con ocho hilos y bloques de ocho usa una de estas opciones desde la terminal con el chat cerrado.

```bash
bash "$HOME/REVERSE/iniciar" --lote8 tareas.json
bash "$HOME/REVERSE/iniciar" --lote-total tareas.json
```

La primera usa tu memoria y una selección de 256 fórmulas del entrenamiento. La segunda también recorre el catálogo completo una vez por lote y conserva hasta 64 coincidencias simples por tarea para contrastarlas. Tarda más. Ambas guardan los aciertos comprobados en tu perfil. La cola da prioridad a problemas distintos y usa la capacidad restante para explorar métodos diferentes de un mismo problema. La salida indica el pico de problemas distintos en `maximoTareasSimultaneas` y el de problemas que luego superaron los controles en `maximoTareasVerificadasSimultaneas`. Si hay menos tareas, o si la memoria ya da la respuesta, se necesitan menos hilos.

Si una tarea no consigue proponer una regla y otra sí aprende algo, FRANKY puede volver a buscar en el mismo lote. Si se aprende otra regla durante esa revisión, FRANKY permite un intento final de transferencia sobre los problemas pendientes que aún no la habían visto. Las tareas refutadas por el examen siguen cerradas. El campo `recuperadasPorReglaNueva` indica cuántas soluciones verificadas proceden del último intento.

Si aparece `ambigua`, lee `pregunta`. Añade el resultado observado al ajuste y repite el lote. Si ya hay 16 ejemplos, sustituye uno redundante. Mantén los controles de examen separados. FRANKY busca divergencias entre explicaciones simples, por ejemplo el primer elemento y el mínimo de una lista ordenada. El detector cubre un conjunto limitado de alternativas.

El cuaderno acepta 12 ideas, 48 notas y 8 tablas por idea. Cada tabla admite de 4 a 32 filas de ajuste y de 3 a 16 de control, con 2 a 18 entradas enteras no negativas. Para cantidades grandes usa cadenas decimales de hasta 64 bits. Las expresiones transferidas desde lotes usan el dominio del lote, con entradas enteras de −512 a 512. Una regla de una versión anterior sin huellas sigue disponible con `/usar35 nombre [4,1,3]`. Para transferirla automáticamente al cuaderno, vuelve a contrastarla en un lote con controles nuevos.

El cuaderno y los lotes exigen al menos tres controles inéditos para dar puntos. Solo se registran como premio controles nuevos. Para detectar repeticiones, se conservan huellas de entradas usadas incluso si borras una idea. Al alcanzar el límite de 16.384 entradas o de 2 MB de perfil se detiene el guardado que excedería el límite. El registro de recompensas admite 8.192 huellas. Las referencias que aporta la persona usuaria se toman como datos de contraste. FRANKY no verifica por sí mismo el origen de una medición.

## Fuentes y comprobación

`bash FRANKY-59.sh --fuentes` extrae bajo tu carpeta personal un ZIP con el código, la guía, ejemplos y pruebas. No instala la aplicación. El ZIP de distribución trae también el instalador, las pruebas de la edición actual en Pruebas59 y el laboratorio reproducible en Laboratorio59. Los registros completos de la sesión de tres horas permanecen en el paquete de la edición 38. El nombre interno codigo37 se conserva por compatibilidad. Para reconstruir el instalador desde las fuentes, ejecuta `python3 -B codigo37/empaqueta.py` desde la raíz de la edición.

En Linux con Node.js, Python 3, Bash y las herramientas del laboratorio puedes ejecutar `bash codigo37/pruebas/verificar.sh`. Para incluir migraciones, añade las rutas absolutas de los instaladores 35, 36, 37, 38, 39, 40, 40-Experimentos, 41, 42 y 43 que tengas disponibles. Las pruebas utilizan hogares temporales y bases SQLite de ejemplo. La sesión de entrenamiento utiliza tiempo real. Los ensayos de caducidad y reloj atrasado usan tiempo simulado. La selección de distribuciones de Termux se simula en Linux. No se hizo una sesión física de tres horas en Android.
