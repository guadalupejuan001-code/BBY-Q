# Laboratorio de la edición entrenada

Este documento describe el corte histórico [1801c9c](https://github.com/guadalupejuan001-code/BBY-Q/tree/1801c9c837598acea72888e3ac7d3ec06738bdf5/FRANKY-73-ENTRENADO). Para verificar su sello o entrenarlo usa una copia de esa edición. El reproductor de reservas restaura los motores anteriores automáticamente. Para la edición actual consulta [el laboratorio de profundización](../profundizacion/LEEME.md).

Ejecuta los comandos desde la raíz de `FRANKY-73-ENTRENADO` con Node 24.22.3, Bash, Python 3 y GNU coreutils. Las reproducciones usan procesos locales y carpetas temporales. Conserva el árbol extraído sin modificar como punto de recuperación. Trabaja sobre otra copia si deseas abrir pruebas nuevas. No se necesitan claves de otro modelo ni servicios externos.

## Reproducir resultados existentes

```bash
sha256sum --quiet -c Pruebas73/entrenamiento/sello.sha256
node --test --test-concurrency=3 Laboratorio72/*.test.mjs Laboratorio73/*.test.mjs Laboratorio73/entrenamiento/*/*.test.mjs
node Laboratorio73/entrenamiento/procesos.mjs
node Laboratorio73/entrenamiento/regresion.mjs
node Laboratorio73/entrenamiento/reserva.mjs
```

`procesos.mjs` abre ocho sesiones aisladas. Para probar instaladores reales, añade las dos rutas `../FRANKY-73.sh ../FRANKY-73-ENTRENADO.sh`. El instalador nuevo y su ZIP deben estar juntos. El examen en modo fuente reconstruye la 73 original con las diferencias comprimidas, también desde el ZIP fuera de Git.

`regresion.mjs` vuelve a ejecutar las pruebas abiertas de la edición original. En el panel aprendiz compara la ejecución nueva con la referencia sellada anterior. `reserva.mjs` usa el motor exacto que recibió cada examinador. Se puede solicitar un panel concreto. Para comparar un panel anterior ya abierto contra el último motor añade `--actual` a su nombre. La salida de ese modo solo se interpreta como regresión. Los ficheros `SELLO.sha256` cubren instrumentos y criterios, los `RESULTADOS.sha256` cubren respuestas y resultados.

| Motor | Paneles | Alcance |
|---|---|---|
| Primer corte entrenado | `chat`, `revision`, `sintesis` | Conversaciones y síntesis con 1 a 4 entradas |
| Segundo corte | `dialogo`, `series`, `problemas` | Tríos contrastivos, transferencia y lector de problemas |
| Último corte | `aplicacion`, `integracion` | Problemas nuevos frente al segundo corte, persistencia y composición |

La carpeta `Pruebas73/inedita` corresponde al desarrollo anterior y se usa aquí como regresión. Las carpetas `corte1` y `corte2` de `Pruebas73/entrenamiento` y las diferencias de `base` hacen posible reconstruir los cortes. `Laboratorio73/reserva.mjs` sin el segmento `entrenamiento` sigue reproduciendo la campaña histórica de la 73 original.

## Volver a entrenar

```bash
destino="$(mktemp -d)"
node Laboratorio73/entrenamiento/reentrenar.mjs > "$destino/modelos.json"
cmp "$destino/modelos.json" Pruebas73/entrenamiento/modelos.json
python3 Laboratorio73/entrenamiento/inventario.py
```

El programa elimina cada conjunto de pesos en una **copia temporal**, lo reconstruye y comprueba su huella. Usa solo `codigo37`, el laboratorio de entrenamiento y el catálogo auditado. El inventario cruza los registros por ID y conserva los alias. Los ajustes individuales de síntesis, contratos, curso, dimensiones, extracción, política y series aceptan como argumento la ruta de destino del JSON y devuelven el registro por la salida estándar. Los ajustes de selector, diálogo y enunciados escriben en su copia del proyecto.

Para entender cada método consulta [síntesis](sintesis/README.md), [selector](selector/LEEME.md), [diálogo](dialogo/README.md), [conversación](conversacion/README.md) y [enunciados](enunciados/README.md). La segunda fase del verificador compara la estructura de las entradas válidas con la que sigue siendo válida al quitar un campo. Usa `simple` como segundo argumento de `contratos/entrenar.mjs` para omitir esa fase. El verificador propone alertas empíricas. No sustituye las comprobaciones de dominio. `extraccion/entrenar.mjs` ajusta un selector de fragmentos sobre contextos derivados de plantillas. Su puntuación en plantillas no estima el desempeño en conversación libre.

## Comprobar y ampliar las campañas

```bash
salida="$(mktemp -d)"
node Laboratorio73/entrenamiento/replicarCampana.mjs original "$salida/base"
node Laboratorio73/entrenamiento/replicarCampana.mjs candidato "$salida/primera"
node Laboratorio73/entrenamiento/replicarCampana.mjs entrenado "$salida/ultima"
```

Cada comando anterior comprueba los archivos del mismo experimento de diez millones. El directorio admite reanudación por bloques. Conservarlo permite continuar después de interrumpir con Ctrl+C. El modo `candidato` restaura los pesos iniciales y el selector de estrategias anterior. El programa de reproducción usa procesos con un límite de diez minutos por paso. En equipos lentos usa directamente la secuencia siguiente, sin ese límite. En el teléfono puede ser preferible empezar con un solo bloque añadiendo, por ejemplo, `invencion` tras la semilla.

```bash
otra="$(mktemp -d)"
node Laboratorio73/entrenamiento/campana.mjs "$otra/lote" 987124
node Laboratorio73/entrenamiento/contrastar.mjs "$otra/lote" > "$otra/revision.json"
node Laboratorio73/entrenamiento/contrastar.mjs "$otra/lote" "$otra/revision.json" > "$otra/pendientes.json"
node Laboratorio73/entrenamiento/campana.mjs "$otra/lote" 987124 invencion 37
```

Las dos revisiones requieren un lote completo. El último comando permite inspeccionar un caso concreto. El generador tiene diez bloques y descarta entradas idénticas dentro de cada bloque. Las métricas de acierto son por caso, incluso cuando hay tres predicciones. Las nuevas mediciones de contraste permanecen en el laboratorio. No se mezclan con el perfil personal ni con la puntuación inicial.

## Preparar una evaluación independiente

1. Conserva registros de entrenamiento, desarrollo y validación por separado. Los paneles leídos entran en desarrollo. Usar otra semilla en el mismo generador aporta regresión.
2. Al terminar las modificaciones crea una huella del código y de todos los parámetros, guarda el commit y separa la memoria de los motores A y B.
3. Entrega al examinador solo el contrato público. Pídele situaciones y familias nuevas, condiciones que cambien la respuesta, controles sin información suficiente y puntuación de grupos completos.
4. Sella los casos, las reglas de puntuación y los ejecutores antes de obtener predicciones. Archiva las respuestas sin procesar. Si una medición se interrumpe conserva la causa, el criterio original y cualquier corrección.
5. Compara en idénticas condiciones con el motor anterior. Revisa manualmente falsos positivos y negativos, informa errores con confianza alta y documenta qué aprendió cada módulo. Al abrir una prueba para corregir el motor, retírala y pide otra independiente.

Para empaquetar una copia modificada, ejecuta `python3 codigo37/empaqueta.py "$destino"` en un directorio de salida externo. El instalador contiene las fuentes comprimidas y las extrae con `--fuentes`.
