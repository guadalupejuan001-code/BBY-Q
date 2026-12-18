# FRANKY · Guía técnica de desarrollo

**Base de trabajo** [FRANKY-53](FRANKY-53). Esta es la edición ejecutable. Conserva el código, los bancos de aprendizaje, los ejemplos, el instalador, las pruebas y los resultados originales. El nombre interno `codigo37` se mantiene por compatibilidad. Para desarrollar usa los archivos de [codigo37/app](FRANKY-53/codigo37/app). El instalador se genera desde ellos.

El [borrador 54 de Milthon](desarrollo/milthon-54/README.md) está separado. Contiene el prototipo del selector, un parche de trabajo y material de evaluación. Faltan el entrenamiento y la integración. No hay pesos listos para usar en esa edición.

## Ejecutar y reproducir

Partir de la carpeta `FRANKY` de esta rama. Entorno verificado en Linux con Bash, Git, Node.js 24.24.0, Python 3.12.16, zlib 1.4 y GNU coreutils. Las comprobaciones se ejecutan localmente, sin servicios de inferencia. Evitar conversiones de fin de línea y usar una copia limpia para comprobar la entrega.

```bash
cd FRANKY
bash preparar.sh
sha256sum -c --quiet ENTREGA.sha256
bash verificar.sh rapida
```

El instalador original de 20 917 545 bytes se conserva en dos partes por el límite de transferencia. `bash preparar.sh` las reúne en `FRANKY-53/FRANKY-53.sh`, comprueba su SHA-256 y preserva cualquier archivo local distinto. También se ejecuta al iniciar las pruebas. El código fuente está disponible directamente.

La prueba rápida reconstruye el instalador, comprueba sus huellas, revisa la sintaxis y aplicabilidad del borrador, regenera el banco numérico y ejecuta las pruebas específicas de la 53. Para repetir la batería de instalación, migraciones, pruebas generales y diálogos comparativos, ejecutar `bash verificar.sh completa`. El script recupera las ediciones 51 y 52, trabaja en un directorio temporal y lo elimina al terminar. Para conservar informes recién producidos, seguir las [instrucciones del laboratorio](FRANKY-53/Laboratorio53/REPRODUCIR.md) en una copia de trabajo.

Abrir el chat en un perfil temporal, escribir `/ensayo53`, después `/plan53` y terminar con `/salir`.

```bash
(
  hogar=$(mktemp -d) || exit 1
  trap 'rm -rf -- "$hogar"' EXIT
  HOME="$hogar" XDG_DATA_HOME="$hogar/datos" OPENCODE_DB="" \
    node FRANKY-53/codigo37/app/reverse.mjs --chat
)
```

Para una instalación persistente en Termux, consultar [LEEME.md](FRANKY-53/LEEME.md). Las comprobaciones de esta entrega se realizaron en Linux. La selección de entornos Android se ensaya por simulación.

## Qué modificar

Las rutas de la tabla son relativas a `FRANKY-53/codigo37/app`. FRANKY combina reglas, búsqueda de programas, bancos de ejemplos, selectores y memoria local. El método de actualización depende del componente.

| Componente | Archivos | Invariante que conviene probar |
| --- | --- | --- |
| Entrada y orden de atención | `reverse.mjs`, `continuidad51.mjs`, `puente52.mjs` | `local` llama a `continuidad.turno` con `local51` como continuación. Una ruta sin respuesta debe ceder al resto del chat. Probar la orden explícita y el diálogo natural. |
| Comprensión de planes y objetos | `lexico53.mjs`, `acciones53.mjs`, `relaciones53.mjs`, `planes53.mjs`, `escena53.mjs` | Distinguir orden temporal de requisito. Una relación circular o una referencia dudosa conserva el último estado válido. Verificar el turno siguiente. |
| Revisión de decisiones | `charla46.mjs`, `revisor46.mjs`, `espejo52.mjs` | Una corrección se refiere a una interpretación pendiente. Registrar la predicción antes de contrastarla. |
| Descubrimiento y transferencia | `taller40.mjs`, `taller41.mjs`, `taller42.mjs`, `taller52.mjs`, `registro37.mjs` | Congelar la hipótesis antes de las pruebas de control. Impedir que el mismo ejemplo reaparezca como control de otro taller. Conservar los contraejemplos. |
| Curiosidad y recompensa | `investigacion37.mjs`, `flujo35.mjs`, `cuaderno36.mjs` | La combinación de habilidades debe estar disponible fuera del estado de flujo. Probar el esfuerzo adicional en flujo por separado. Solo acreditar resultados comprobados, sin puntuar dos veces la misma evidencia. |
| Datos y persistencia | `datos/`, `entrenamiento38.mjs`, `archivo51.mjs`, `guardia32.cjs`, `reverse.mjs` | El banco publicado es de lectura. El perfil y el diario se validan aparte. Verificar migración, reinicio y recuperación ante un corte. |

El perfil real vive en `$HOME/REVERSE/memoria/aprendizaje.json`. El límite de serialización es de 2 000 000 bytes. El diario usa bloques de 256 eventos. Para modificar el esquema, añadir versión, validador y migración que preserve el respaldo. Trabajar con hogares temporales independientes y mantener fuera del repositorio la memoria de uso, las bases de OpenCode y las conversaciones personales.

## Primer objetivo medible

El laboratorio de la 53 pasó **846 de 846 pruebas de software**, incluidas 52 específicas del intérprete. Las pruebas del chat muestran dónde se pierde comprensión. Los resultados siguientes proceden de ejecutar las dos versiones y puntuar la última respuesta de cada diálogo con la rúbrica del laboratorio.

| Serie | Chat 52 | Chat 53 | Módulo aislado 53 |
| --- | ---: | ---: | ---: |
| [Planes conocidos](FRANKY-53/Pruebas53/conocido.json) | 10/40 | 40/40 | 40/40 |
| [Segunda serie de planes](FRANKY-53/Pruebas53/reserva53.json) | 2/40 | 39/40 | 40/40 |
| [Relatos](FRANKY-53/Pruebas53/historias.json) | 8/24 | 24/24 | 24/24 |
| [Planes reservados al cerrar la 53](FRANKY-53/Pruebas53/final53.json) | 4/40 | 15/40 | 16/40 |

1. Revisar los turnos de **P05–P08** y **P13–P16** de la última serie. Fallan los cuatro casos de requisitos y los cuatro de ambigüedad. Comparar estado tras cada turno y separar errores de extracción, vínculo, actualización y respuesta.
2. Reproducir **P27**. El módulo aislado acierta y el chat falla. Registrar qué manejador consume la pregunta y qué estado encuentra al llegar. No asumir la causa a partir de la salida final.
3. Al corregir una familia, añadir un caso equivalente con otros sustantivos, una negación y un caso vecino donde el intérprete deba ceder. Comparar el módulo y el chat completo con hogares vacíos, incluida la persistencia tras `/nuevo` y el reinicio.
4. Estas series ya son conocidas. Antes de ajustar los parámetros, separar nuevos escenarios por familia y reservar una tanda final fuera del entrenamiento. Congelar el candidato, registrar la semilla y las huellas, y medir aciertos, abstenciones, falsas intervenciones y regresiones. La rúbrica léxica puede premiar una coincidencia parcial o rechazar una paráfrasis válida. Revisar los desacuerdos manualmente.

## Publicar la siguiente edición

Mantener la 53 como referencia. Trabajar en una copia fuera de la entrega. Al cambiar el motor, ejecutar en la raíz de esa copia `python3 -B codigo37/empaqueta.py`, después `bash -n FRANKY-53.sh` mientras conserve esa versión. Si se incrementa el número, actualizar también marcadores, resguardo, nombre de salida y pruebas de migración. El empaquetador genera el inventario del programa y el ZIP de fuentes. Conservar el instalador anterior hasta verificar arranque, copia de seguridad, recuperación y continuidad en el nuevo. Generar huellas nuevas únicamente para los artefactos de la edición nueva.

## Recuperar versiones anteriores

[Historial](historial/) conserva las 19 ediciones de la 35 a la 53 y la variante 40 Experimentos. Los 20 ZIP se reconstruyeron y se compararon por SHA-256 con los originales. El [informe ampliado de la 38](historial/FRANKY-38-Estado-completo.html) se distribuyó por separado. Los demás informes e instaladores corresponden a los archivos de sus ZIP.

```bash
# Desde FRANKY, con un destino inicialmente vacío
python3 -B historial/recuperar.py 51 52 --destino local/comparacion --extraer
python3 -B historial/recuperar.py todas --destino local/paquetes
(cd local/paquetes && sha256sum -c ../../historial/zips.sha256)
```

Se puede solicitar también `40-Experimentos` o cualquier número de edición. El recuperador lee bloques compartidos, ejecuta los empaquetadores de las versiones seleccionadas y entrega cada ZIP después de verificarlo. Usa una carpeta temporal por edición. Si cambia la compresión de Python o zlib, la huella puede diferir. En ese caso repetir con las versiones indicadas arriba. Para investigar los ensayos de tres horas, recuperar la 38 y consultar `Laboratorio/entrenamiento/tres_horas`. Sus registros pertenecen al ensayo automatizado.
