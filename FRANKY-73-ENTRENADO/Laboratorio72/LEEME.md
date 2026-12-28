# Cómo repetir los ensayos y continuar

Ejecuta las órdenes desde la carpeta extraída `FRANKY-72` con Node 24 y Bash. Se probaron en Linux. Python 3 solo se necesita para los módulos heredados que lo llaman y para reconstruir paquetes. Las campañas generan archivos con datos, no hacen llamadas a servicios de IA. Usa un perfil de pruebas. Si conservas la carpeta hermana original `FRANKY-71`, se activan las comparaciones con la base.

## Integridad, pruebas e instalación

```bash
sha256sum -c --quiet Pruebas72/sello72.sha256
node --test --test-reporter=spec Laboratorio72/*.test.mjs
node Laboratorio72/procesos.mjs
node Laboratorio72/reinicio6.mjs
node Laboratorio72/cruces.mjs
node Laboratorio72/contraste.mjs
node Laboratorio72/autonomia.mjs
node Laboratorio72/metaprueba.mjs
```

En el repositorio completo puedes instalar las dos versiones en un HOME aislado, comprobar la identidad del respaldo y verificar el ZIP extraíble con `node Laboratorio72/procesos.mjs ../FRANKY-71.sh ../FRANKY-72.sh`. El comando borra su perfil temporal al terminar. `autonomia.mjs` mide sobre las 23 entradas sin usar que quedan tras 18 mediciones, con la misma reserva para los cortes de 6, 12 y 18. Ese estudio es de desarrollo. Las medidas no son diálogos.

Para repetir las pruebas anteriores con perfiles y archivos temporales separados usa lo siguiente.

```bash
trabajo=$(mktemp -d)
mkdir "$trabajo/perfil" "$trabajo/tmp"
export HOME="$trabajo/perfil" TMPDIR="$trabajo/tmp" NODE_NO_WARNINGS=1
node --test --test-concurrency=3 --test-reporter=spec codigo37/pruebas/*.test.mjs Laboratorio{54..71}/*.test.mjs Laboratorio{54..71}/test-*.mjs
node --test --test-reporter=spec codigo37/pruebas/base/*.test.mjs codigo37/app/observa/*.test.mjs
node Laboratorio71/segunda-reserva.mjs codigo37/app/reverse.mjs "$trabajo/dialogos.json"
node Laboratorio71/ciegas.mjs codigo37/app/reverse.mjs "$trabajo/ciegas.json"
node Laboratorio71/masiva.mjs 398411
node Laboratorio71/limites.mjs
```

La primera batería histórica termina con estado de error por la falta de archivos de las pruebas 60, 64 y 67. El primer archivo solicitado es `Pruebas67/regreso.json`. No se reemplazó ese control por datos sintéticos. El componente de Chromium real puede omitirse según el entorno. Para la auditoría estática de la base usa `node --expose-internals Laboratorio72/auditar.mjs ../FRANKY-71`. El guion requiere el analizador interno de Node 24. La verificación del inventario se explica en [habilidades](../Pruebas72/auditoria/habilidades.md).

## Campañas propias

```bash
trabajo=$(mktemp -d)
node Laboratorio72/fuzz.mjs "$trabajo/lote" 1000000 82091471
node Laboratorio72/revisar-fallos.mjs "$trabajo/lote" "$trabajo/revision.json"
```

Escoge otra semilla para una campaña nueva. La semilla, el índice y el nombre de una familia identifican el caso. Se usan tres trabajadores y un conjunto por familia para excluir repeticiones exactas de las entradas serializadas. Las variantes de un mismo molde están correlacionadas. Se comprueba el resultado del caso completo una vez. Un resultado nulo no cuenta como acierto cuando se pide un número. Una prueba metamórfica mide invariancia y puede pasar aunque las dos respuestas sean erróneas.

El proceso admite Ctrl+C. Repite exactamente la misma orden para continuar. Los archivos completos compatibles se conservan. Las familias interrumpidas se reinician de forma determinista, aunque exista un corte parcial cada 20.000 casos. El programa rechaza mezclar versiones distintas de los módulos registrados, semillas o cuotas en un mismo directorio. Usa un directorio nuevo después de cambiar el código y verifica también el sello completo. El revisor pide hasta cuatro observaciones adicionales por fallo numérico sin usar el valor buscado como observación. No incorpora estas observaciones al perfil personal.

Para una sola familia indica el nombre. Se ejecuta su cuota del total. Para inspeccionar un caso añade su índice sin necesidad de completar la campaña.

```bash
node Laboratorio72/fuzz.mjs "$trabajo/solo" 1000000 82091471 generalizacion
node Laboratorio72/fuzz.mjs "$trabajo/solo" 1000000 82091471 generalizacion 147
```

Los tres primeros millones pertenecen a sus revisiones de desarrollo. Se conservan en Git en `58edd66`, `2bd7ee6` y `a332e25`. El cuarto usó la semilla `91103611` con la entrega `b642d82`. El quinto se ejecutó con `31078769` y el cuarto corte de código. El sexto corresponde a `74051693` y al quinto corte. El séptimo corresponde a `82091471` y al sexto corte de código. Para repetirlo, usa esa semilla y un directorio vacío. Verifica la lista de módulos en `Pruebas72/desarrollo/septimo/ejecucion.sha256` desde la carpeta FRANKY-72. Para repetir el quinto o sexto millón, restaura el cuarto o quinto corte, respectivamente, como se indica al final y copia la carpeta `Laboratorio72` al directorio temporal de esa versión antes de ejecutar sus herramientas. La versión del generador, la deduplicación y la interpretación del mundo cerrado deben mantenerse junto con sus resultados originales. El generador actual especifica que las fuentes exógenas pueden ser desconocidas aunque se conozcan todas las causas de cada efecto. Para cerrar también las fuentes, usa `cerrado: true` en la API sin pasar `fuentesCompletas: false`.

## Separación de las evaluaciones

1. El entrenamiento se limita a observaciones declaradas, conversaciones guardadas, práctica y controles del perfil. Un control revelado pertenece al historial desde ese momento.
2. Los fallos publicados de la 71, los lotes de desarrollo y los cinco cortes abiertos de la 72 sirven para investigar y modificar el sistema.
3. Las pruebas de contratos, validación de límites, migración, negativos, controles y repetición de campañas se ejecutan con perfiles propios.
4. Antes de otra evaluación externa, congela todo `codigo37` y anota la revisión. Los evaluadores deben preparar problemas, reglas de puntuación, controles y sus huellas sin consultar la implementación, sus registros ni las respuestas.
5. Separa un conjunto de familias construidas con estructuras diferentes. Ejecuta una sola vez por versión y conserva resultados desfavorables, reservas y errores del oráculo.

Para verificar de nuevo el primer corte sin sobrescribir sus resultados, usa `node Laboratorio72/repetir-corte.mjs --original`. Extrae en una copia temporal únicamente las diferencias de código del primer corte, restaura su sello y comprueba la igualdad de las salidas, salvo la duración de la medición. Con `node Laboratorio72/repetir-corte.mjs` compara el motor actual sobre ese material de desarrollo. Las instrucciones dentro de `Pruebas72/corte1` conservan las rutas vigentes cuando se sellaron. El guion recrea esas rutas.

Para el segundo corte usa `node Laboratorio72/repetir-corte.mjs --segundo --original`. Omite `--original` si quieres ejecutar los mismos casos con el motor actual. En los cinco cortes la ruta temporal impresa al final conserva las salidas para inspección. Se puede eliminar después. Las rutas de los informes originales se refieren al momento de cada sello.

Para el tercer y cuarto corte usa `--tercero` o `--cuarto`. Los dos comandos siguientes prueban el chat y los modelos numéricos sobre el cuarto panel. La primera ejecución reconstruye el motor anterior y verifica la igualdad de sus resultados. La segunda usa la revisión actual. El dato A en los archivos originales identifica siempre la versión `b642d82`.

```bash
node Laboratorio72/repetir-corte.mjs --cuarto --original
node Laboratorio72/repetir-corte.mjs --cuarto
node Laboratorio72/aportes.mjs
```

El último guion mide cuánto cambian los resultados del **tercer examen retirado** al desconectar en copias temporales la interpretación de relatos, la composición numérica y la búsqueda de correspondencias entre coordenadas del cuarto motor. Consulta [las medidas y cambios por caso](../Pruebas72/regresion/aportes.json).

Para recuperar solo el código del punto de partida o del cuarto corte, usa `--restaurar`. El último argumento imprime la ruta de una copia verificada, sin ejecutar los exámenes. No se necesita Git.

```bash
inicio=$(node Laboratorio72/repetir-corte.mjs --tercero --original --restaurar)
intermedio=$(node Laboratorio72/repetir-corte.mjs --cuarto --original --restaurar)
```

Para comparar los dos últimos cortes se toma como referencia la columna B del quinto examen. La columna A de ese examen pertenece a una entrega más antigua. El guion `reserva5.mjs` conserva la comparación histórica original.

```bash
node Laboratorio72/reserva5.mjs
node Laboratorio72/repetir-corte.mjs --quinto --original
node Laboratorio72/repetir-corte.mjs --quinto
node Laboratorio72/reserva6.mjs
```

Consulta los mecanismos de [contexto](CONTEXTO.md), [señales discretas](DISCRETAS.md) y [tablas](INDICES.md). Para el séptimo examen retira el sexto antes de modificar el motor. Conserva sus huellas, criterios, respuestas y la diferencia necesaria para restaurar el código.

La última reserva y sus instrucciones se encuentran en [Pruebas72/inedita](../Pruebas72/inedita/). Trabaja en una copia para reproducir las salidas. Una reserva que se abre para desarrollar mejoras queda retirada. No vuelvas a presentar su puntuación como inédita.
