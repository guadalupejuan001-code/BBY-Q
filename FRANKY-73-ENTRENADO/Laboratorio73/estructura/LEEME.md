# Reanudar el laboratorio de FRANKY 73

Ejecuta las órdenes desde la raíz de `FRANKY-73-ENTRENADO`. Los resultados archivados se obtuvieron localmente en Linux con Node 24.22.3, Bash, Python 3 y GNU coreutils. El instalador de uso diario se explica en la [guía](../../README.md). Los comandos de este laboratorio usan archivos temporales en un directorio con espacio disponible. Las campañas completas pueden tomar varios minutos por conjunto y verse afectadas por el paralelismo.

## Preparar una sesión local

```bash
set -eu
export NODE_NO_WARNINGS=1
D="$(mktemp -d)"
export HOME="$D/home" TMPDIR="$D/tmp"
mkdir -p "$HOME" "$TMPDIR" "$D/fin"
sha256sum --quiet -c Pruebas73/estructura/sello.sha256
node --input-type=module <<'JS'
import {restaurar73} from './Laboratorio73/restaurar.mjs'
for(const id of ['estructura','estructura1','hilo','hilo1','profundo','contexto1','entrenado','final','primera','segunda']){
 const versiones=restaurar73(id)
 versiones.limpiar()
}
JS
```

El restaurador opera sobre copias temporales. Reconstruye el motor de partida y cada motor evaluado a partir de archivos comprimidos. Comprueba las huellas antes de ejecutar pruebas. `estructura1` conserva la primera congelación y `estructura` la segunda. Para el segundo corte se modificó el reparto de preguntas de causa y de denominación personal entre los lectores. La aplicación original de la rama se conserva también en Git.

## Repetir las evaluaciones independientes

```bash
node Laboratorio73/estructura/reserva.mjs 6
node Laboratorio73/estructura/reserva.mjs 7
for i in 6 7; do
  node Laboratorio73/estructura/criterios.mjs "$i" > "$D/confianza-$i.json"
  cmp "$D/confianza-$i.json" "Pruebas73/estructura/confianza-$i.json"
done
```

Para limitar la ejecución, añade uno o más nombres tras el número de ronda, por ejemplo `node Laboratorio73/estructura/reserva.mjs 7 mundos`. Cada directorio contiene el contrato, el sello de entradas y jueces y el de resultados. `mundos` y `dialogo` usan el chat, con la misma base `82c3b73` en A y el motor congelado correspondiente en B. `redes` evalúa la API introducida en esta entrega y sólo se ejecuta en B. No se asigna una nota ficticia a la versión sin esa API.

Se calcula Brier y ECE con diez intervalos uniformes. Para evaluar el ajuste aislado se mantienen fijos tanto el texto como el veredicto y las preguntas. Se exigen ambas confianzas, valor sustantivo y correspondencia de la evidencia con la respuesta. También se publican errores a igual número de respuestas de máxima confianza, prorrateando los empates. Las ausencias de evidencia y las abstenciones no reciben una probabilidad inventada. El acierto del texto según el juez puede diferir de la utilidad de la explicación.

## Entrenar y verificar

```bash
node Laboratorio73/estructura/calibracion/reproducir.mjs
node Laboratorio73/estructura/induccion/campana.mjs "$D/induccion" verificar
cmp "$D/induccion/resumen.json" Pruebas73/estructura/induccion/retos/resumen.json
node Laboratorio73/estructura/induccion/transferencia.mjs "$D/transferencia" 64 9172391
cmp "$D/transferencia/resumen.json" Pruebas73/estructura/induccion/transferencia/resumen.json
```

El primer comando vuelve a producir los parámetros del [calibrador conversacional](calibracion/README.md) desde la versión base. El segundo reconstruye los diez tipos de problemas relacionales. Para **actualizar** el archivo de frecuencias, usa `ajustar` en lugar de `verificar` dentro de una copia de desarrollo. En ese caso hay que congelar de nuevo antes de crear un examen. Ningún archivo de un examen independiente entra en el entrenamiento de este corte.

La corrida principal de inducción usa semillas 1741913, 1741914 y 1741915 para ajuste, desarrollo y validación. Cada bloque contiene 32.768 tareas. Los parámetros de fiabilidad se agrupan por número de entradas, coste o regla de extremo, número de ejemplos y multiplicidad de programas. Se elige el suavizado por Brier en desarrollo. La validación aumenta longitud, densidad y correlaciones engañosas. El generador comparte mecanismos entre las tres particiones. Por eso el resultado mide generalización controlada.

La API completa amplía el lenguaje de búsqueda si hay al menos tres demostraciones distintas y la primera búsqueda de programas no encuentra una regla o se queda sin presupuesto. Puede comparar grados, tamaños de vecindarios y caminos mínimos, alternar entre dos entradas según una relación y buscar composiciones funcionales de hasta diez pasos desde ambos extremos. Las expresiones nuevas no heredan la fiabilidad estimada de otras clases.

El criterio de contraste retira el predicado de una regla directa única y vuelve a buscar. Si aparece otra ley, se exige acuerdo. El tratamiento activo solicita una escena etiquetada adicional cuando varias explicaciones encajan con las demostraciones. La etiqueta proviene del simulador, con la misma ley y una situación diseñada para romper correlaciones. En la campaña de transferencia se elige entre dos experimentos mediante `investigarRed73`, que sólo accede a la salida elegida. Se prueba después sobre una escena distinta con un nuevo diccionario de roles inferido de un puente. Las dos campañas se cuentan por separado.

Los [resúmenes exploratorios](../../Pruebas73/estructura/induccion/exploracion/) conservan las mediciones que motivaron el cambio. Son dos corridas sobre las mismas tareas anteriores al generador definitivo. No se suman al lote principal ni se usan como reserva. La reproducción detallada con el motor actual se aplica al directorio `retos`.

## Recuperar fallos y ampliar campañas

```bash
node Laboratorio73/estructura/masiva/ordenes.mjs "$D/ordenes" 730941 64 2
cmp "$D/ordenes/resumen.json" Pruebas73/estructura/masiva/ordenes/resumen.json
node Laboratorio73/estructura/masiva/ciclos.mjs > "$D/ciclos.json"
cmp "$D/ciclos.json" Pruebas73/estructura/masiva/ciclos.json
node Laboratorio73/estructura/analogias/campana.mjs "$D/analogias" 7310121 64
node Laboratorio73/estructura/analogias/verificar.mjs "$D/analogias"
cmp "$D/analogias/resumen.json" Pruebas73/estructura/analogias/resumen.json
```

Se puede interrumpir cada campaña con Ctrl+C y volver a ejecutar la misma línea, conservando `D`. Los bloques completos se reutilizan. Para recalcular desde cero usa una carpeta nueva. La familia de orden admite entre 1 y 64 bloques de 1.048.576 grafos y entre 1 y 4 trabajadores. El conjunto de 64 cubre todos los índices de 26 bits, sin afirmar que sean grafos distintos módulo isomorfismo. Las [analogías](analogias/LEEME.md) usan enumeración independiente de biyecciones. Para ampliar la transferencia se puede subir el número de bloques de 2.048 desde 64 hasta 1.024 y elegir otra semilla en una carpeta nueva. Los índices sólo se interpretan dentro de su propia campaña y semilla.

```bash
# Reconstruir la primera respuesta errónea del primer bloque de validación
i="$(node -e "const fs=require('node:fs'),z=require('node:zlib')
const lista=JSON.parse(z.gunzipSync(fs.readFileSync('Pruebas73/estructura/induccion/retos/validacion-00.gz')))
console.log(Math.floor(lista.find(x=>x%2===1)/2))")"
node Laboratorio73/estructura/induccion/campana.mjs "$D/induccion" caso 2 "$i"
node Laboratorio73/estructura/induccion/transferencia.mjs "$D/transferencia" 64 9172391 750
node Laboratorio73/estructura/masiva/ordenes.mjs "$D/ordenes" 730941 64 2 12403
node Laboratorio73/estructura/analogias/campana.mjs "$D/analogias" 7310121 64 85969
```

Cada entero de los archivos comprimidos de inducción almacena dos veces el índice más un bit. El bit vale 1 en un error de predicción y 0 en una abstención. Los índices de fase 0, 1 y 2 corresponden a ajuste, desarrollo y validación. Para el siguiente experimento, compara las hipótesis rivales del fallo, aporta una observación que las separe, registra qué decidió el modelo y guarda el caso como regresión. Al revisar una prueba deja de ser inédita. El siguiente examen debe tener nuevas estructuras y oráculos elaborados después de fijar el motor.

## Conversaciones, memoria e inventario

```bash
node --test --test-concurrency=2 Laboratorio{72,73}/*.test.mjs Laboratorio73/entrenamiento/*/*.test.mjs $(find Laboratorio73/estructura Laboratorio73/contexto Laboratorio73/profundizacion -name '*.test.mjs' | sort)
node Laboratorio73/estructura/procesos.mjs > "$D/procesos.json"
node Laboratorio73/estructura/repaso.mjs "$D/repaso"
node Laboratorio73/estructura/abiertas.mjs "$D/abiertas" libre5 duda5 cadenas5 libre4 duda4 cadenas4
node Laboratorio72/habilidades.mjs . "$D/fin/ids"
node Laboratorio72/habilidadesPlanes.mjs "$D/fin/ids"
sello="$PWD/Pruebas73/estructura/inventario.sha256"
(cd "$D/fin/ids" && sha256sum --quiet -c "$sello")
```

Para repetir la prueba de instalación pásale a `procesos.mjs` dos argumentos, el instalador de la revisión de partida y el actual. Sin argumentos usa las fuentes restauradas. Para las verificaciones individuales de lenguaje consulta las guías de [inferencia](inferencia/LEEME.md) y [ligadura](ligadura/LEEME.md).

Las pruebas históricas se pueden ejecutar por separado. Algunas requieren Chromium y dependencias de las ediciones antiguas. El archivo de casos históricos `Pruebas67/regreso.json` y los conjuntos a los que remite no están en esta distribución.

```bash
export FRANKY_CHROMIUM="$(command -v chromium)"
node --test --test-concurrency=2 codigo37/pruebas/*.test.mjs Laboratorio{54..71}/*.test.mjs Laboratorio{54..71}/test-*.mjs
node --test --test-concurrency=2 codigo37/pruebas/base/*.test.mjs codigo37/app/observa/*.test.mjs
```
