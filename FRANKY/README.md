# FRANKY 54 · Reverse Verse no Mi, modelo Milthon

La edición ejecutable se encuentra en [FRANKY-54](FRANKY-54). Reúne el [motor](FRANKY-54/codigo37/app), los [pesos entrenados](FRANKY-54/codigo37/app/datos/milthon54.json), el [laboratorio](FRANKY-54/Laboratorio54/REPRODUCIR.md), las [pruebas](FRANKY-54/codigo37/pruebas) y los [resultados](FRANKY-54/Pruebas54). La [edición 53](FRANKY-53) permanece como referencia. La carpeta [desarrollo/milthon-54](desarrollo/milthon-54) conserva la propuesta inicial únicamente para comparar la implementación.

## Primer arranque

Desde la raíz de esta rama de BBY-Q, con Bash y Node.js disponibles, ejecutar lo siguiente.

```bash
cd FRANKY
bash verificar54.sh rapida
bash FRANKY-54/FRANKY-54.sh --chat
```

Para abrirlo sin instalar ni reutilizar el perfil personal, desde la carpeta `FRANKY` ejecutar lo siguiente.

```bash
(
  hogar=$(mktemp -d) || exit 1
  trap 'rm -rf -- "$hogar"' EXIT
  HOME="$hogar" XDG_DATA_HOME="$hogar/datos" OPENCODE_DB="" \
    node FRANKY-54/codigo37/app/reverse.mjs --chat
)
```

En el chat, `/ayuda54` enumera las órdenes y `/milthon` muestra el modo. La [guía de uso](FRANKY-54/LEEME.md) incluye ejemplos reproducibles de corrección, medición y síntesis. `bash preparar54.sh` reúne los dos fragmentos del instalador y verifica el SHA-256. También se puede reconstruir con `python3 -B FRANKY-54/codigo37/empaqueta.py`. Para la edición 53 se mantienen `preparar.sh` y `verificar.sh`.

## Cómo evolucionar el motor

1. **Enrutamiento.** En [reverse.mjs](FRANKY-54/codigo37/app/reverse.mjs), `local51` prioriza comandos, planes y funciones ya existentes. [milthon54.mjs](FRANKY-54/codigo37/app/milthon54.mjs) gestiona el modo de observación, el tono, la salida y la corrección. En la siguiente iteración separar las omisiones por falta de indicios de las preguntas que ya resuelve otra función.
2. **Entrenamiento.** Los 210 ejemplos sintéticos se reparten por igual entre siete acciones. [criterio54.mjs](FRANKY-54/codigo37/app/criterio54.mjs) extrae 24 indicadores y ajusta una regresión logística. Separar por familia los siguientes ejemplos antes de generar paráfrasis. Guardar una evaluación fuera del árbol hasta congelar la versión. Ejecutar `node Laboratorio54/entrenar.mjs` dentro de una copia de FRANKY-54. Si se cambia el significado o el orden de los rasgos, versionar las correcciones locales y migrar los perfiles.
3. **Memoria.** Conservar el límite de 48 correcciones y el respaldo previo a la primera escritura. La similitud de indicadores puede trasladar una corrección a una consulta diferente. Evaluar pares de frases con el mismo vector y distinta intención. Evitar incorporar perfiles, conversaciones o bases de OpenCode al repositorio.
4. **Problemas numéricos.** [inferir54.mjs](FRANKY-54/codigo37/app/inferir54.mjs) propone operaciones sobre ternas con aritmética entera. [taller54.mjs](FRANKY-54/codigo37/app/taller54.mjs) separa ejemplos, sondas y validación. Para ampliar la búsqueda, añadir pruebas de valores negativos, magnitudes nuevas y ambigüedad. Conservar las abstenciones cuando falte evidencia.
5. **Control de cambios.** Ejecutar `bash verificar54.sh completa` en una copia limpia para repetir entrenamiento, pruebas generales, instalación, migración, evaluación de estrategias, síntesis y continuidad. La comparación exacta de resultados detecta diferencias frente a esta edición. Comparar los cambios en la candidata antes de renovar las huellas. Mantener intactos los resultados de referencia.

## Resultados y límites

| Ensayo | Resultado | Interpretación |
| --- | ---: | --- |
| [Validación cruzada agrupada](FRANKY-54/Pruebas54/cruzada.json) | 199/210 | Cinco particiones por vector dentro del corpus |
| [Desarrollo](FRANKY-54/Pruebas54/conocida.json) | 38/40 selector, 37/40 chat | Casos usados para mejorar el sistema |
| [Evaluación independiente](FRANKY-54/Pruebas54/independiente.json) | 43/56 selector, 37/56 chat | El chat cedió 16 veces cuando se esperaba intervención. Respetó los 8 controles de cesión |
| [Comparación con la 53](FRANKY-54/Pruebas54/continuidad-chat.json) | 142/168 en ambas | Ningún caso que antes pasaba empeoró. La serie final de planes sigue en 15/40 |
| [Síntesis numérica](FRANKY-54/Pruebas54/numeros.json) | 40/48 completos | 1 639/1 920 controles, 16 sondas, 7 abstenciones y una fórmula con un error |
| [Pruebas de software](FRANKY-54/Pruebas54/instalacion/general.log) | 861/861 | Incluye el selector, el perfil y el motor numérico |
| [Migración](FRANKY-54/Pruebas54/migracion.json) | 53 → 54 | Respaldo idéntico, reinicio, pausa, fórmulas anteriores, reparación e integridad en Linux |

Los resultados de conversación miden la acción elegida. La generación usa reglas y textos preparados. El perfil local corrige estrategias y ajusta el tono. Las cifras no permiten afirmar una reproducción integral de la personalidad de X. Todas las tandas publicadas pasan a ser conocidas.

## Referencia de la 53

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

## Recuperar versiones anteriores

[Historial](historial/) conserva las 19 ediciones de la 35 a la 53 y la variante 40 Experimentos. Los 20 ZIP se reconstruyeron y se compararon por SHA-256 con los originales. El [informe ampliado de la 38](historial/FRANKY-38-Estado-completo.html) se distribuyó por separado. Los demás informes e instaladores corresponden a los archivos de sus ZIP.

```bash
# Desde FRANKY, con un destino inicialmente vacío
python3 -B historial/recuperar.py 51 52 --destino local/comparacion --extraer
python3 -B historial/recuperar.py todas --destino local/paquetes
(cd local/paquetes && sha256sum -c ../../historial/zips.sha256)
```

Se puede solicitar también `40-Experimentos` o cualquier número de edición. El recuperador lee bloques compartidos, ejecuta los empaquetadores de las versiones seleccionadas y entrega cada ZIP después de verificarlo. Usa una carpeta temporal por edición. Si cambia la compresión de Python o zlib, la huella puede diferir. En ese caso repetir con las versiones indicadas arriba. Para investigar los ensayos de tres horas, recuperar la 38 y consultar `Laboratorio/entrenamiento/tres_horas`. Sus registros pertenecen al ensayo automatizado.
