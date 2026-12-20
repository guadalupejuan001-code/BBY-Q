# Antecedente de Milthon 54

El desarrollo se completó en [FRANKY-54](../../FRANKY-54/LEEME.md). Esta carpeta se conserva como registro del prototipo. Para utilizar la versión publicada, sigue la [guía actual](../../README.md). Las notas que siguen describen el estado previo a la integración.

# Reverse Verse no Mi, modelo Milthon · borrador 54

Este directorio conserva el trabajo parcial. La versión que se puede usar y medir es la 53. El parche cambia 24 archivos existentes, en su mayoría rótulos, guardas, instalación y migración de perfil. El archivo nuevo `criterio54.mjs` va aparte para facilitar la revisión.

## Reconstruir en una copia temporal

Desde la carpeta que contiene `FRANKY-53` y `desarrollo`, en Bash con Git disponible, ejecutar lo siguiente.

```bash
d="$PWD/desarrollo/milthon-54"
destino="$(mktemp -d)/FRANKY-54"
cp -R FRANKY-53 "$destino"
git -C "$destino" apply --check "$d/cambios.patch"
git -C "$destino" apply "$d/cambios.patch"
cp "$d/criterio54.mjs" "$destino/codigo37/app/"
printf '%s\n' "$destino"
```

El instalador, las huellas y los informes heredados corresponden a la 53. El borrador no se puede ejecutar todavía. El nuevo código llama a `cargarMilthon(profile)` sin importar la función. Faltan los pesos de `datos/milthon54.json`, la conexión de `elegir54` y las pruebas de integración. Los archivos de esta carpeta no contienen un modelo de personalidad entrenado.

## Contrato del prototipo

- `vector54(texto)` obtiene 24 indicadores binarios mediante expresiones regulares. `clases` fija los siete índices en este orden, contrastar, aislar, transferir, revertir, aclarar, construir y pasar.
- `entrenar54(filas)` recibe pares `[indiceDeClase, vector]`. Calcula una regresión logística multiclase en 180 iteraciones. La salida esperada para `modelo54()` se serializa como `{"pesos": matriz}` con 7 filas de 25 números finitos, incluido el sesgo al final de cada fila. Validar tamaño, finitud, orden de rasgos y presencia de todas las clases antes de activar la política. Evitar entrenar con cero filas.
- `elegir54(texto, perfil.milthon54, modelo)` devuelve la acción, alternativa, margen entre puntuaciones, indicios y vector. El margen no es una probabilidad calibrada. La primera corrección reciente con similitud de Jaccard al menos 0,72 puede modificar la decisión. El perfil admite hasta 48 correcciones. Comprobar cuándo debe prevalecer una corrección y cuándo descartarla.
- `cargarMilthon` valida el estado nuevo. La decisión de añadir una revisión y la copia de seguridad del perfil requieren una prueba de migración. Con un modelo ausente o dañado, conservar la ruta estable y comunicar el fallo de carga.

## Secuencia propuesta para la próxima iteración

1. Implementar la importación y probar lectura, validación, respaldo y reinicio en un hogar temporal. Verificar la versión anterior del perfil antes de escribir.
2. Preparar ejemplos autorizados y desidentificados con etiquetas revisadas. Separar por situación y familia antes de producir variantes. Guardar orden de rasgos, huellas de datos, parámetros y versión del código. Primero comparar las acciones sugeridas en modo de observación, sin cambiar la respuesta.
3. Dar prioridad a órdenes explícitas, pausa, escucha, correcciones pendientes y planes en curso. Si el criterio devuelve `pasar`, ceder al flujo normal sin mutar estado ni acreditar puntos. El estilo de voz y la estrategia se evalúan por separado.
4. Medir errores por clase, falsas intervenciones, abstenciones y regresiones del chat completo. Comparar con el mismo perfil vacío y con correcciones locales. Incluir casos con indicadores idénticos pero intenciones diferentes. Una acción elegida solo cuenta como propuesta hasta comprobar su efecto.

## Material de evaluación conocido

`evaluacion/dialogos.json` contiene 40 situaciones sintéticas con texto, acción y criterio, incluidas 10 de cesión de turno. Solo el campo `texto` entra al clasificador. `evaluacion/maquinas.json` incluye 48 funciones de seis familias. Cada caso trae 14 ejemplos de ajuste, 24 sondas y 40 controles. Entregar el ajuste al solucionador, revelar las respuestas de las sondas solo cuando las pida y fijar la hipótesis antes de calificar el examen. Mantener clase, generador y resultados de control fuera del proceso evaluado. Este material se conserva como regresión. Para estimar transferencia, preparar familias independientes después de fijar el candidato.

`generar.py` reproduce el banco numérico con semilla 894375106. Escribe en su propia carpeta. La verificación de la entrega lo ejecuta en una copia temporal. No se ha ejecutado un entrenamiento o examen de Milthon con estos datos.
