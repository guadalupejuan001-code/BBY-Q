# Tercera evaluación independiente · FRANKY 72

El motor quedó congelado en `476383aeabca37a38a174020e195f6ced72ba60c`. El commit `78440c7` fijó el [manifiesto de 730 archivos](../sello72.sha256) antes de crear estas pruebas. Tres agentes distintos recibieron solo la interfaz pública necesaria. Cada uno fijó el protocolo, el generador, los casos con sus respuestas esperadas y el programa de puntuación antes de consultar el motor. Se conservan las respuestas desfavorables. Las repeticiones comprobaron reproducibilidad y no aumentan el tamaño de las muestras.

| Examen | Unidad de medida | SHA-256 del archivo SELLO.sha256 |
|---|---|---|
| [Chat real](chat/README.md) | 36 pares, 72 historias de varias intervenciones por versión | `ce66432a90c24f91ae10ca5641100ee6c83ac37660d5bf2c366a481290c2c529` |
| [Transferencia](transferencia/README.md) | 48 grupos por brazo y 12 problemas de indagación | `6ea4a4da35368be77591183b7f54fd31c0c3c232c4c4fe45480795122ee39bc7` |
| [Lógica](logica/README.md) | 312 pares, 624 consultas | `5c639c8010ef71e9555a494256c49ed817a34482014f0c151967bc12ecadada8` |

Los bloques inventados se puntúan aparte. La novedad procede del diseño independiente y no incluye una certificación de inexistencia de precedentes. Las familias de reglas estructuradas usan los contratos semánticos del módulo. Los resultados de esas consultas se informan por separado de la extracción de significado desde el chat.

## Reproducción desde la carpeta FRANKY-72

Usa una copia del ZIP descomprimido para evitar sobrescribir resultados. El chat solo repite la 71 si está disponible en una carpeta hermana. Las instrucciones detalladas y los criterios están dentro de cada directorio.

```bash
set -eu
sha256sum --quiet -c Pruebas72/sello72.sha256
cd Pruebas72/inedita
for d in chat transferencia logica; do
  (cd "$d" && sha256sum -c SELLO.sha256)
done
(cd chat && node evaluar.mjs nueva && cmp resultados/72-salidas.json nueva/72-salidas.json)
(cd transferencia && node generar.mjs && sha256sum -c SELLO.sha256 && node evaluar.mjs && sha256sum -c RESULTADOS.sha256)
(cd logica && node generar.mjs && sha256sum -c SELLO.sha256 && node evaluar.mjs && sha256sum -c RESULTADOS.sha256)
```

Para otra ronda de desarrollo retira esta carpeta de la reserva, conserva el motor sellado y crea problemas nuevos con otros evaluadores una vez terminados los cambios. El [informe comparativo](../../RESULTADOS.md) distingue los tres cortes.

