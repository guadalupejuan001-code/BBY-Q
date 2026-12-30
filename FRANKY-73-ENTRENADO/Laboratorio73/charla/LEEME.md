# Cómo reproducir la conversación de FRANKY 73

Ejecuta las órdenes desde `FRANKY-73-ENTRENADO`. Se usó Linux con Bash, Node 24.22.3, Python 3 y las utilidades de GNU. Los ensayos del chat crean perfiles en directorios temporales. No hace falta conectar FRANKY a ningún servicio. La reproducción de uno de los entrenamientos sí requiere tener una copia local del conjunto de datos público.

## Verificar lo que se evaluó

```bash
sha256sum --quiet -c Pruebas73/charla/sello.sha256
node Laboratorio73/charla/resumen.mjs --primera --verificar
node Laboratorio73/charla/resumen.mjs --segunda --verificar
node Laboratorio73/charla/resumen.mjs --verificar
node Laboratorio73/charla/continuidad.mjs --verificar
for lote in platica escucha contexto
do
  node Laboratorio73/charla/examen.mjs "$lote" --primera
  node Laboratorio73/charla/examen.mjs "$lote" --segunda
  node Laboratorio73/charla/examen.mjs "$lote"
done
```

El primer comando comprueba el árbol de `codigo37` del corte final. Los tres siguientes leen los juicios publicados y comprueban las sumas. La comprobación de continuidad separa las posiciones de cada turno y compara textos normalizados entre conjuntos. Las nueve ejecuciones del bucle reproducen ambas versiones por consola y comparan los textos byte por byte. Los juicios son los originales de los evaluadores. No se recrean con un algoritmo.

[restaurar.mjs](../restaurar.mjs) reconstruye la aplicación de partida y cada candidata desde las fuentes y las diferencias comprimidas en `Pruebas73/charla/base`, `primera` y `segunda`. Comprueba los sellos antes y después de conversar. `charla1` selecciona el primer corte, `charla2` el segundo y `charla` el final. Los cortes previos de las campañas anteriores siguen disponibles.

En cada lote, el archivo `preparado.sha256` contiene en orden las huellas del listado de archivos del motor, los guiones y el criterio. `compromiso.txt` corresponde a la clave de asignación. Esa clave se mantuvo fuera de los directorios de evaluación hasta la entrega de los juicios. Los agentes tuvieron instrucciones de ignorar el repositorio y las claves. No hubo aislamiento físico de sus permisos en la máquina compartida.

Los mensajes se enviaron por `--chat` mediante [lotes.mjs](../../Laboratorio60/lotes.mjs). Cada versión comienza el lote con un perfil temporal distinto. Entre diálogos se envía `/nuevo`, que conserva el aprendizaje persistente. Las letras se asignan por diálogo, nunca entre turnos. El mismo juez crea los guiones y los puntúa, un juez por lote. Un juicio binario describe una réplica y el ganador resume la conversación completa. La utilidad del diálogo puede depender de un único turno decisivo.

## Repetir los dos ajustes

```bash
node Laboratorio73/charla/actos/entrenar.mjs --verificar
node Laboratorio73/charla/actos/comprobar.mjs
```

Lee la [ficha del perceptrón](actos/LEEME.md) para ver las clases, la extracción de rasgos y el procedimiento de calibración. El primer comando recalcula los coeficientes desde cero, los compara con los publicados y no los sustituye. El segundo vuelve a escribir el resultado de desarrollo.

El segundo conjunto se obtuvo de [OpenAssistant Conversations, OASST1](https://huggingface.co/datasets/OpenAssistant/oasst1), distribuido con licencia [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). Referencia de los autores en [Köpf y colaboradores, 2023](https://arxiv.org/abs/2304.07327). Se usó el archivo de mensajes del 12 de abril de 2023. No se distribuyen los mensajes en el instalador ni en el ZIP.

```bash
archivo="$(mktemp)"
curl --fail --location --output "$archivo" \
  'https://huggingface.co/datasets/OpenAssistant/oasst1/resolve/main/2023-04-12_oasst_all.messages.jsonl.gz'
node Laboratorio73/charla/enlace/entrenar.mjs "$archivo" --verificar
```

El entrenador exige la huella del [registro](../../Pruebas73/charla/enlace/resultado.json). Conserva mensajes en español de hasta 1.200 caracteres con etiquetas y excluye los borrados, marcados como sintéticos, rechazados, duplicados normalizados, reservados y aquellos con señales de datos personales, spam, violencia y otras alertas. Estos filtros pueden omitir casos. Agrupa por el identificador del árbol de conversación, separa las particiones mediante su huella y conserva los vínculos entre mensajes de distinto rol dentro del mismo árbol.

Con el parámetro `--verificar` se cotejan los coeficientes publicados. Omitirlo en los dos entrenadores vuelve a escribir los archivos del motor. Para una campaña nueva trabaja en otra revisión y guarda el corte ya probado.

## Probar desarrollo, memoria y migración

```bash
node --test Laboratorio73/charla/{hilo,sentido,segunda}/*.test.mjs
node Laboratorio73/charla/sentido/desarrollo.mjs
node Laboratorio73/charla/integracion.mjs --verificar
node Laboratorio73/charla/permisos.mjs --verificar
node Laboratorio73/charla/practica/ensayo.mjs
node Laboratorio73/charla/practica/revisar.mjs
node Laboratorio73/charla/procesos.mjs
```

El ensayo de permisos compara por consola la segunda revisión y la tercera en cinco pares de diálogos. La [práctica por parejas](practica/LEEME.md) reescribe sus dos JSON. La prueba de procesos también admite las rutas de los instaladores anterior y actual como dos argumentos. Mantén el ZIP actual junto al instalador y con el mismo nombre base. El cotejo verifica los campos de memoria heredados, una consulta nueva del significado enseñado, la ausencia de ese aprendizaje en otro perfil, el reinicio y la pausa. Las comprobaciones de las otras capacidades son de compatibilidad.

Para regenerar la vista interactiva del informe con Python 3.10 o posterior y `markdown2` 2.5.6 usa `python3 Laboratorio73/charla/informe.py`. Puedes añadir como argumento el identificador del commit del informe para fijar sus enlaces. Para empaquetar, ejecuta `python3 codigo37/empaqueta.py /ruta/de/salida`. El destino debe quedar fuera del directorio de fuentes.

## Compatibilidad de la entrega

Los grupos de pruebas se ejecutan por separado. La última orden de pruebas incluye una comprobación de la edición 68 cuyos datos originales faltan en la distribución. En Linux se indicó además la ruta a Chromium para las pruebas del navegador.

```bash
export FRANKY_CHROMIUM="$(command -v chromium)"
node --test --test-concurrency=3 Laboratorio{72,73}/*.test.mjs \
  Laboratorio73/entrenamiento/*/*.test.mjs \
  $(find Laboratorio73/{charla,estructura,contexto,profundizacion} -name '*.test.mjs' | sort)
node --test --test-concurrency=2 codigo37/pruebas/base/*.test.mjs codigo37/app/observa/*.test.mjs
node --test --test-concurrency=3 codigo37/pruebas/*.test.mjs \
  Laboratorio{54..71}/*.test.mjs Laboratorio{54..71}/test-*.mjs
```

## Siguiente campaña

1. Trata las tres baterías ya leídas como desarrollo. Mantén separados los diálogos personales y los datos públicos.
2. Etiqueta el primer turno en que se pierde el tema e identifica si falló el acto, el antecedente, la selección de la voz o la redacción. Valida la corrección con otras personas, verbos, tiempos y tonos. Revisa que una inferencia equivocada no se vuelva una memoria permanente.
3. Conserva cada motor y sus datos de restauración. Actualiza los sellos y las rutas para el nuevo examen antes de abrir guiones. Usa una clave aleatoria nueva. Publica su huella antes del examen y la clave al cerrar los juicios.
4. Pide a otros evaluadores guiones inéditos y fija criterios antes de generar respuestas. Alterna cada versión por diálogo. Mantén igual el mensaje en ambas versiones. Añade un segundo juicio independiente de cada diálogo si cuentas con evaluadores suficientes.
5. Separa la prueba controlada de una sesión de plática adaptativa donde la persona elige su siguiente mensaje tras leer a FRANKY. Solicita permiso antes de usar conversaciones reales. Publica las pérdidas junto a las ganancias sin sumar rondas como si fueran un solo examen.
