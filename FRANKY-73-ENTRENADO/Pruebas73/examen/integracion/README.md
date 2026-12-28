# Integración de FRANKY IA en procesos nuevos

Panel de caja negra exclusivo de B, para el motor congelado en `eed4eaa75fd80d9589ff7771ea9702b6050bc736`. No hay referencia A. Antes del primer arranque se sellaron las entradas, el oráculo y los tres programas. El SHA-256 del manifiesto `SELLO.sha256` comunicado antes de ejecutar fue `2a84aa0c5f641c35d677e8ddc632e0535418d644cb962e406603227d2d3e529e`.

## Reproducción

Desde este directorio con Node 24 y sha256sum, comprobar primero los originales y después ejecutar el panel. Los programas reemplazan los JSON de salida. El generador es opcional porque ya se incluyen las entradas.

```sh
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
node ejecutar.mjs B
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

Para comprobar la generación determinista se puede ejecutar `node panel.mjs` y repetir la verificación de SELLO. La identificación del motor se verifica por separado con `git rev-parse HEAD` en el repositorio de la versión examinada. No se leen perfiles existentes. Cada proceso tiene su HOME y directorio de trabajo en una carpeta temporal. Al acabar se eliminan esas carpetas.

## Diseño y corrección

- Los doce nombres son opacos. Solo se transmiten turnos de la interfaz. Los dominios y fórmulas se guardan en `oraculos.json`. Cada regla usa diez ejemplos y cuatro controles. No se repite ninguna tupla dentro de cada regla. Se reservan dos consultas directas y una para el plan. El término interior indica el intervalo de diseño del primer argumento, sin garantizar interpolación entre extremos observados.
- Un proceso enseña todas las reglas. Cada consulta posterior usa un proceso nuevo que abre ese mismo perfil. Su pareja ejecuta exactamente la misma consulta en otro proceso con un perfil vacío exclusivo. El plan de enlace exige dos reglas personales y dos del curso. Los demás planes requieren entre dos y tres pasos.
- Un valor entero igual al del oráculo satisface la deducción. La ausencia de valor o un proceso fallido cuenta como omisión en las consultas positivas. Otro valor es un error. Para acreditar el plan se requiere además estado presente, ausencia de fallos declarados y una prueba donde aparezcan los nombres de los pasos en orden y los valores previstos. Un resultado correcto con prueba insuficiente queda separado como `sinTraza`. Esta comprobación textual no demuestra por sí misma que cada número proceda del paso atribuido.
- Los controles negativos exigen ausencia de valor acompañada por una respuesta estructurada con campo de valor o estado, o por un diagnóstico reconocido. Un número devuelto allí es un error. Una respuesta sin clasificar es una omisión. Solo se cuenta el contraste si tanto la consulta aprendida como su pareja vacía cumplen. Las lecciones y operaciones de modificación no reciben puntos.
- Un tercer perfil aprende x+8. Cuatro observaciones incompatibles con esa regla siguen x+9. Se exige abstención después de refutar y una nueva predicción correcta tras rectificar los diez ejemplos y controlar cuatro observaciones nuevas. La revisión completa exige los tres resultados.
- Para la auditoría, localizar cada identificador en `entradas.json`, `salidas-B.json` y `comparacion.json`. El archivo `fallos.json` reúne las respuestas que no obtuvieron acierto. El panel prueba persistencia entre procesos y uso conjunto de reglas por órdenes estructuradas. No evalúa comprensión libre del lenguaje, razonamiento en dominios abiertos ni generalización estadística.

## Resultados y revisión de la ejecución

Los 81 procesos terminaron sin incidencias. Hubo 18 aciertos y 6 omisiones en 24 consultas directas, 10 aciertos con traza y 3 omisiones en 13 planes. Ninguna predicción numérica fue incorrecta. En los 37 perfiles vacíos el motor se abstuvo. Las omisiones corresponden a lino, nacar y senda, las tres leyes con una constante aditiva. El panel no determina la causa interna de ese patrón.

En el perfil de revisión, musgo ya figuraba sin ajuste antes de los controles y siguió refutada tras rectificar. El criterio sellado acredita la abstención intermedia, pero las dos omisiones anterior y posterior impiden concluir que se retire una ley activa o que se haya corregido. No se cambiaron las notas.

Como comprobación posterior, `node revisar.mjs` coteja directamente los identificadores, argumentos, destinos y valores de cada paso de las diez trazas resueltas. Verifica también la validación de los pasos personales. Este script solo lee resultados, no participa en la puntuación. En el plan de enlace, bruma produjo 64, energía 192, surco 197 y rectángulo 591. El mismo plan sin enseñar las reglas quedó pendiente.
