# FRANKY IA 72 · Genesis

Edición experimental que amplía directamente el código de [FRANKY 71](../FRANKY-71/) del commit `7a4e7c4516211caddbcf887c3dcb3ff615e9c6c4`. El chat local sigue en `codigo37/app/reverse.mjs`. Los números de carpetas y muchas órdenes históricas identifican módulos que siguen en uso. El razonamiento nuevo funciona en el equipo con Node, sin API de otro modelo.

[Informe y fallos](RESULTADOS.md) · [Informe HTML sin conexión](Pruebas72/informe.html) · [Inventario por ID](Pruebas72/auditoria/habilidades.csv) · [Criterios del inventario](Pruebas72/auditoria/habilidades.md) · [Reservas](Pruebas72/inedita/) · [Registros](Pruebas72/) · [Integridad de los paquetes](Pruebas72/VERIFICACION.md)

El sexto corte de Genesis parte de `509ac04`. Añade [razonamiento sobre referentes, condiciones y órdenes posibles](Laboratorio72/CONTEXTO.md), [inducción de señales discretas](Laboratorio72/DISCRETAS.md) y [tablas de índices transformados](Laboratorio72/INDICES.md). Los ejemplos de esta guía son material de desarrollo. Consulta las [mediciones independientes](RESULTADOS.md) para conocer los errores, las abstenciones y el efecto de cambiar una premisa.

Para reproducir la comparación desde el ZIP, abre la carpeta extraída `FRANKY-72` y ejecuta `node Laboratorio72/reserva6.mjs` con Node 24 y `sha256sum`. Consulta las [instrucciones de campañas](Laboratorio72/LEEME.md) para repetir lotes y recuperar versiones anteriores.

## Instalación y actualización

Descarga [FRANKY-72.sh](../FRANKY-72.sh). Es autocontenido. En Termux usa Bash y Node LTS. El instalador admite Node 18 o posterior. Para reproducir los ensayos se utilizó Node 24.22.3 en Linux x86-64. Las herramientas históricas que ejecutan Python requieren Python 3.10 o posterior.

```bash
# Solo en Termux si faltan dependencias
pkg install bash coreutils nodejs-lts python
bash FRANKY-72.sh --termux --chat
```

```bash
# Linux en el entorno actual
bash FRANKY-72.sh --aqui --chat
# Sesiones posteriores
bash "$HOME/REVERSE/iniciar" --chat
bash "$HOME/REVERSE/iniciar" --integridad
# Extraer el mismo ZIP que se distribuye en la raíz
bash FRANKY-72.sh --fuentes
```

Sin parámetros busca el entorno que contiene el perfil, incluido Ubuntu o Debian bajo proot. Si falta Node en un Linux compatible, el instalador heredado puede descargarlo. El modo explícito evita cambiar de entorno por error. Cierra otras instancias antes de actualizar. Para probar sin tocar tus datos usa `HOME="$(mktemp -d)" bash FRANKY-72.sh --aqui --chat`.

La instalación conserva `~/REVERSE/versiones`. La primera escritura de un perfil anterior guarda el original en `~/REVERSE/memoria/antes-de-72.json` o en una variante con sufijo si el nombre está ocupado. El archivo activo se llama `aprendizaje.json`. Para una recuperación completa copia el directorio privado `~/REVERSE` con el programa cerrado, incluidos el diario y los bloques archivados. Conserva la copia fuera del proyecto. Para volver a la 71 aparta el directorio nuevo y restaura la copia completa. El respaldo de migración contiene el perfil de entonces y no incluye adquisiciones posteriores. No publiques esos archivos.

## Conversación y evidencia

Cada línea del bloque se introduce en el chat. Las órdenes de la 71 como `/guardar71`, `/usar71`, `/aplica71` y `/campana71` siguen disponibles. Las de la 72 comparten el perfil. Usa `/ayuda72` para la lista, `/pausa` y `/reanuda` para suspender y reanudar, `/nuevo` para descartar el hilo temporal y `/salir` para cerrar.

```text
Aprende y guarda la regla driza: 0→4, 2→22, 3→31, 7→67
¿Y para 11?
/evidencia72
/observa72 driza 2→99
/predice72 driza 16
/corrige72 driza 2→22
/predice72 driza 16
/diario72 driza
```

La hipótesis se reconstruye desde los pares observados. Una salida incompatible suspende la generalización mientras se aclara. Un valor visto se etiqueta como conocido. Para recuperar datos antiguos también se consultan las leyes de la 14, el aprendizaje de la 59 y las reglas guardadas de la 71. Si dos nombres históricos coinciden, usa el comando de su edición.

### Probar el lector de eventos

```text
/nuevo
El selector va de yuna a rodi, de rodi a meco y de meco a yuna.
Empiezo en meco.
Avanzo cuatro pasos.
¿En qué posición estoy?
/evidencia72
```

El recorrido termina en `yuna`. Con tres pasos termina en `meco`. Las etiquetas y las transiciones vienen del propio relato. El lector trabaja con hasta doce intervenciones declarativas y veinticuatro frases recientes. Este contexto local se pierde al cerrar. El guardado explícito de una historia conserva las relaciones que haya reconocido el grafo. El lector puede equivocarse al identificar pronombres, cambios de propietario, omisiones y excepciones.

### Cómo aprende una relación

Las historias se mantienen en el hilo hasta que pidas guardarlas. Cada hecho tiene sujeto, relación, objeto y opciones de tiempo entero, perspectiva, polaridad, corrección y fuente. El lector de español y las órdenes estructuradas operan sobre el mismo grafo.

```text
/hecho72 ["sol","envia","luz"]
/hecho72 ["luz","designa","cobre"]
/hecho72 ["luna","envia","mar"]
/hecho72 ["mar","designa","plata"]
/guardar72 taller
/enlace72 vinculo taller [["sol","cobre"],["luna","plata"]]
/nuevo
/hecho72 ["abril","envia","nora"]
/hecho72 ["nora","designa","oxígeno"]
/proyecta72 vinculo abril
/plan72 {"datos":{"inicio":"abril"},"meta":"z","pasos":[{"id":"^vinculo","usa":["inicio"],"da":"elemento"},{"id":"elemento","usa":["elemento"],"campo":"z","da":"z"}]}
```

Se induce un camino común de hasta cuatro relaciones, también en dirección inversa. Un tercer valor `false` en un par de entrenamiento aporta un contraejemplo. Si quedan varias salidas, la proyección pide evidencia. `/usar72 taller` restaura la historia. `/olvida72 vinculo confirmar` retira el enlace activo. Repite con el nombre de la historia si también quieres retirarla. El olvido activo conserva los respaldos. No incluyas datos privados.

### Investigación local y transferencia

Para empezar sin aportar una tabla, ejecuta `/explora72 12`. Si no hay preguntas pendientes, construye una sonda nueva combinando dos programas numéricos de Genesis con transformaciones de sus entradas. Elige entre los menos explorados, usa indicios de curiosidad y conserva la receta. Cada salida se calcula al medir. `/sonda72 nombre 314159` propone un laboratorio con semilla explícita y `/receta72 nombre` muestra las operaciones exactas. La elección depende también de la memoria de exploración. Se puede continuar con `/investiga72 12`. Las sondas nuevas no conceden recompensas personales. En tablas locales se requieren tres controles prospectivos distintos y correctos bajo una regla reconstruida sin esos tres controles. La coincidencia con una tabla suministrada no certifica su veracidad.

Para ensayar transferencia con una fuente local explícita usa el bloque siguiente en un hilo sin otras tablas pendientes.

```text
/aprende72 cuadro -7→49,-4→16,0→0,1→1,3→9,5→25
/tabla72 onda [[0,1],[1,3],[2,9],[3,19],[4,33],[5,51],[6,73],[7,99]]
/utilidad72 onda 4
/pregunta72
/investiga72 4
/salir
```

Vuelve a abrir el chat y continúa.

```text
/investiga72 4
/balance72 onda
/evidencia72 onda
/predice72 onda 13
/transfiere72 cuadro escala 0→8,2→20,5→83
/combina72 relevo driza cuadro
/predice72 relevo 12
/sintetiza72 mecanismo {"usar":["cuadro","driza"],"ajuste":[[1,169],[2,484],[3,961]],"control":[[6,3364],[8,5776]]}
/predice72 mecanismo 9
```

Estas líneas suponen que ya enseñaste y corregiste `driza`. En `/sintetiza72` el orden es desconocido y los controles deben ser disjuntos. El programa más corto encontrado se comprueba antes de publicarse. Usa `/estrategia72` para comparar políticas de muestreo con la experiencia anterior. Cada investigación guarda el avance tras cada medición. Ctrl+C cierra el chat y conserva el último punto confirmado. El límite por orden es de 32 mediciones y seis segundos comprobados entre pasos. El estudio también puede tomar una medición local cuando la iniciativa 65, si ya está activa, realiza una ronda. La instalación no programa rondas ni activa búsquedas web.

`/fuente72 nombre URL` autoriza una única lectura de una URL HTTPS pública, sin parámetros, credenciales ni redirección. El recurso debe ser `application/json`, una matriz de hasta 256 pares de enteros distintos en la primera columna y como máximo 32 KiB aceptados. El transporte heredado limita la descarga a 5 MiB y la operación a seis segundos. El perfil conserva URL, datos y SHA-256 de los pares en JSON normalizado. El contenido externo se trata como observaciones sin verificar. No genera puntos. El resto de la investigación trabaja con la copia local. Las órdenes de escritorio previas conservan sus propias políticas.

## Cómo se combinan las habilidades

`/plan72` recibe datos iniciales, una meta y hasta 32 pasos candidatos. Cada paso aporta un código, las entradas ordenadas en `usa`, una salida `da` y, opcionalmente, un `campo`. Se resuelven dependencias desde la meta, se intenta otra vía si una falla y se señala un desacuerdo entre resultados. El grafo se declara, el orden de ejecución se deduce. El límite es de 80 alternativas visitadas y 16 dependencias anidadas. Comprueba que los datos de distintas habilidades tengan unidades compatibles.

```text
/plan72 {"datos":{"a":5,"b":3,"z":0,"divisor":7},"meta":"fin","pasos":[{"id":"IR-146","usa":["total","divisor"],"da":"fin"},{"id":"I-07","usa":["a","b","z","z"],"da":"total"}]}
```

Se pueden usar los 1.065 códigos públicos, `~nombre` para reglas numéricas, `^nombre` para relaciones aprendidas y los adaptadores `consulta`, `analogia`, `predecir`, `elemento`, `ciencia`, `trayectoria`, `argumentos`, `experiencia`, `biografia` y `balance`. Las entradas opcionales no suministradas pueden requerir un valor explícito `null`. Los ejemplos de [cruces](Pruebas72/validacion/cruces.json) conservan los valores intermedios y el efecto de cambiar una premisa.

El perfil de la 72 admite 64 conceptos, 24 historias y 24 relaciones, con un máximo conjunto de 360.000 bytes para Genesis 72 y 2.000.000 para todo el perfil. Cada historia admite 2.048 hechos y cada tabla 256 pares. Se rechaza la escritura al superar los límites. El diario de diagnóstico 72 retiene los 256 últimos eventos. Las correcciones sustituyen datos activos y las versiones anteriores pueden salir de esa ventana.

## Ensayos, código y recuperación

- [Reproducir y continuar las campañas](Laboratorio72/LEEME.md)
- [Semántica y límites de interpretación](Laboratorio72/SEMANTICA.md)
- [Inducción, incertidumbre y transferencia](Laboratorio72/INDUCCION.md)
- [Lectura de relatos](Laboratorio72/LECTOR.md) y [argumentos y referentes](Laboratorio72/DISCURSO.md)
- [Transferencias provisionales](Laboratorio72/TRANSFERENCIAS.md) y [regresión simbólica](Laboratorio72/ESTRUCTURAS.md)
- [Relatos y límites de memoria](Laboratorio72/RELATO.md), [tiempo y posesión](Laboratorio72/COTIDIANO.md), [participantes](Laboratorio72/PARTICIPANTES.md), [conjuntos](Laboratorio72/CONJUNTOS.md) y [magnitudes](Laboratorio72/MAGNITUDES.md)
- [Expresiones compuestas](Laboratorio72/CURVAS.md) y [cambios de coordenadas](Laboratorio72/TRASLADO.md)
- [Selección de estrategias de investigación](Laboratorio72/ESTRATEGIA.md)
- [Referencia de las ediciones anteriores](LEEME.md)

El ZIP contiene la carpeta completa de esta edición. Para construir ambos paquetes desde esa carpeta usa `python3 codigo37/empaqueta.py /ruta/de/salida` en un directorio externo. El instalador extrae únicamente la aplicación a la carpeta de ejecución. Las pruebas, evidencias y documentación quedan en el ZIP.
