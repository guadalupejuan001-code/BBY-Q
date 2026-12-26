# Transferencia entre dominios y codificaciones

Se compararon **B (a94a42c)** y **A (b642d82)** con la misma reserva de caja negra y Node 24.22.3. Se fijaron por adelantado los criterios, el generador, los oráculos, las entradas y los programas de evaluación. Se comunicó la huella SHA-256 de `SELLO.sha256` antes del primer uso de la interfaz pública.

```text
6a7fd043270fb0e745eafa81fe2dc294966165bd14590de3c8fa41c78f70c332
```

## Hallazgo principal

B acierta **286 de 576 (49,65 %)** frente a **180 de 576 (31,25 %)** en A. Son 106 consultas recuperadas y ninguna perdida, una mejora de 18,40 puntos porcentuales. Diez grupos suben en aciertos y 38 empatan. Frente a cada control B gana 166 consultas y pierde cero, con 16 grupos mejores y 32 empatados. A gana 60 consultas frente a cada control y pierde cero. La cobertura sigue siendo limitada. B se abstiene en 290 consultas, 14 ambiguas y 276 desconocidas. En A son 396, 24 ambiguas y 372 desconocidas.

| Método | Exactas / 576 | Emitidas / 576 | Grupos completos / 48 | Errores con confianza ≥ 0,8 |
|---|---:|---:|---:|---:|
| Transferencia B | 286 | 286 | 21 | 0 |
| Transferencia A | 180 | 180 | 12 | 0 |
| Solo destino B | 120 | 123 | 7 | 0 |
| Solo destino A | 120 | 123 | 7 | 0 |
| Origen distractor B | 120 | 123 | 7 | 0 |
| Origen distractor A | 120 | 123 | 7 | 0 |

Ambos controles coincidieron en todos sus valores. Sus tres fallos numéricos están en T08, con confianza 0,39. Las transferencias no dieron valores numéricos erróneos. No hubo excepciones. Todas las tasas principales incluyen abstenciones.

## Dónde cambia la exactitud

Cada fila mide aciertos sobre el total indicado. Las dimensiones se solapan. Solo se deben sumar filas de una misma dimensión.

| Dimensión | Consultas | B | A | Cada control |
|---|---:|---:|---:|---:|
| Familias ordinarias | 216 | 204 | 146 | 110 |
| Composiciones inventadas | 360 | 82 | 34 | 10 |
| Traslación de salida | 192 | 104 | 104 | 44 |
| Desfase de entrada | 192 | 93 | 38 | 38 |
| Reflexión y escala | 192 | 89 | 38 | 38 |
| Banda de destino | 288 | 144 | 90 | 63 |
| Banda lejana | 288 | 142 | 90 | 57 |

En las seis ordinarias, B completa 15 de 18 grupos y A completa 10. En las diez inventadas, B completa 6 de 30 y A completa 2. El avance sobre A en las inventadas procede íntegramente de dos familias. Siete siguen sin ninguna predicción emitida por transferencia.

| Familia, 36 consultas cada una | B | A | Cada control |
|---|---:|---:|---:|
| Recta | 36 | 36 | 36 |
| Cuadrática | 36 | 36 | 36 |
| Cociente | 24 | 21 | 15 |
| Dos rectas según paridad | 36 | 29 | 23 |
| Tabla cíclica | 36 | 12 | 0 |
| Onda triangular | 36 | 12 | 0 |
| Islas inclinadas | 36 | 12 | 0 |
| Eco de peldaños | 36 | 12 | 0 |
| Costura de dos ondas | 0 | 0 | 0 |
| Retorno del índice | 0 | 0 | 0 |
| Peaje por acarreo | 10 | 10 | 10 |
| Giro en la tercera vía | 0 | 0 | 0 |
| Distancia al pliegue | 0 | 0 | 0 |
| Dos agujas y un tope | 0 | 0 | 0 |
| Baldosas desfasadas | 0 | 0 | 0 |
| Rebote con arrastre | 0 | 0 | 0 |

## Preguntas de discriminación

En una prueba separada ambas versiones eligieron **12 de 12** preguntas que distinguen las dos extensiones designadas. Después de una respuesta por rama, ambas acertaron 48 de 96 comprobaciones, todas en la rama afín. En la rama con corrección modular se abstuvieron en las 48. Ningún caso quedó resuelto por completo en las dos ramas. Una pregunta puede distinguir esas dos extensiones y aun así dejar abiertas otras reglas.

## Alcance

Cada grupo aporta 40 muestras del origen, 8 del destino y 12 entradas nuevas. La transformación de la regla de origen f es una de `f(x)+23`, `f(x+7)` o `2·f(5−x)−13`. El distractor usa el mismo número de ejemplos que el origen relacionado. El control sin origen mide la inducción directa con ocho pares. El modelo recibe solamente pares y entradas, sin descripciones de las transformaciones ni de las familias. Las preguntas se miden aparte. El detalle está en [CRITERIOS.md](CRITERIOS.md).

Se usó una semilla y una instancia por cruce de familia y transformación. Los parámetros y las bandas de entrada también cambian entre instancias. Los resultados por codificación son descriptivos y no aíslan el efecto causal de cada cambio. Las consultas de un grupo comparten modelo. Las composiciones se diseñaron para esta evaluación sin inspeccionar el código de los modelos. Eso no garantiza que todas sus estructuras sean nuevas para el sistema. El protocolo comprueba la reutilización de una misma regla bajo otra codificación y dominio. No mide el aprendizaje universal de relaciones arbitrarias entre reglas diferentes. Tras publicar estos datos, conviene reservar problemas nuevos para futuras evaluaciones independientes.

## Reproducción

Desde esta carpeta, con Bash, Git, Node 24, tar y sha256sum, se puede reproducir en un directorio temporal sin sobrescribir los originales. El repositorio debe contener ambas revisiones. Las rutas se resuelven en tiempo de ejecución.

```bash
set -euo pipefail
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
repo=$(git rev-parse --show-toplevel)
trabajo=$(mktemp -d)
mkdir -p "$trabajo"/{A,B,ensayo}
git -C "$repo" archive a94a42c FRANKY-72/codigo37 | tar -xf - -C "$trabajo/B"
git -C "$repo" archive b642d82 FRANKY-72/codigo37 | tar -xf - -C "$trabajo/A"
cp CRITERIOS.md SELLO.sha256 generar.mjs evaluar.mjs comparar.mjs "$trabajo/ensayo/"
grep '\.json$' RESULTADOS.sha256 > "$trabajo/ensayo/verificar.sha256"
cd "$trabajo/ensayo"
node generar.mjs
sha256sum -c SELLO.sha256
node evaluar.mjs B "$trabajo/B/FRANKY-72/codigo37/app/induccion72.mjs"
node evaluar.mjs A "$trabajo/A/FRANKY-72/codigo37/app/induccion72.mjs"
node comparar.mjs
sha256sum -c verificar.sha256
```

La invocación `node evaluar.mjs B` sin ruta usa el módulo de la copia de trabajo. Los registros de consola incluyen duración y versión de Node, por lo que pueden variar. Los directorios A y B contienen las salidas íntegras, todos los casos con al menos un fallo o abstención, las ramas de las preguntas, las excepciones y los resúmenes. `comparacion.json` registra los cambios emparejados. El segundo manifiesto cubre los resultados originales, la documentación y el sello previo.
