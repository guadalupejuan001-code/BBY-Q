# Manipulador multimedia de FRANKY

La mano que recibe una tarea `media` trabaja en una copia privada. El motor acepta archivos locales de hasta 32 MiB y publica el resultado en un archivo nuevo del proyecto. La interfaz puede usar el nombre de salida y la huella SHA-256 del recibo para abrir la vista previa correcta. Ante un error de validación se conserva el original.

## Prueba rápida desde la interfaz

Cada objeto del siguiente plan corresponde a una mano disponible. El entorno de FRANKY debe tener FFmpeg y ffprobe en `/usr/bin`, con los códecs que necesite la tarea. Incluye en el proyecto los archivos de entrada que vayas a probar. Cambia los nombres de destino si ya existen.

```json
{
  "tasks": [
    {"tool":"media","action":"inspect","source":"foto.png"},
    {"tool":"media","action":"edit","source":"foto.png","destination":"giro.webp","turn":90,"width":960},
    {"tool":"media","action":"edit","source":"ensayo.wav","destination":"segmento.flac","start_ms":250,"duration_ms":500,"gain_db":-6},
    {"tool":"media","action":"edit","source":"video.mp4","destination":"plano.mp4","start_ms":1000,"duration_ms":2000,"width":640}
  ]
}
```

## Acciones de la rueda

| Acción | Parámetros específicos | Comportamiento |
|---|---|---|
| `inspect` | Ninguno. Omitir `destination`. | Comprueba la firma del archivo y lee metadatos con ffprobe. |
| `convert` | Sin opciones adicionales | Codifica según la extensión de destino, dentro de la misma categoría. |
| `crop` | `crop_w`, `crop_h`, opcionales `crop_x`, `crop_y` | Selecciona un rectángulo en píxeles. Origen superior izquierdo con offsets por defecto de cero. |
| `rotate` | `turn` | Gira 90, 180 o 270 grados en sentido horario. |
| `resize` | `width` o `height`, o ambos | Una dimensión conserva la proporción con redondeo. Dos dimensiones fuerzan el tamaño exacto. Se usa Lanczos. |
| `trim` | `start_ms` o `duration_ms`, o ambos | Extrae un intervalo de sonido o video. Si falta el inicio se usa cero. Si falta la duración termina al final de la pista. |
| `volume` | `gain_db` | Ajusta una pista de audio entre −60 y +12 dB. Una ganancia positiva puede saturar los picos. |
| `edit` | Una o varias operaciones compatibles | Aplica primero recorte geométrico, después giro y luego escala. Puede combinarse con recorte temporal y ganancia. |

Todos los parámetros numéricos son enteros. Las acciones de edición requieren `source` y `destination`. Se rechazan campos desconocidos y filtros libres. Los parámetros llegan a FFmpeg como argumentos separados. El plan no puede definir órdenes de shell ni rutas de ejecutables.

## Formatos y límites

| Categoría | Entrada y salida | Límites del adaptador |
|---|---|---|
| Imagen fija | PNG, JPEG con extensión .jpg o .jpeg, WebP | Salida PNG RGBA, WebP sin pérdida o JPEG 4:4:4 sin canal alfa. Hasta 8192 píxeles por lado y 24 millones de píxeles en total. |
| Audio | WAV PCM de 8, 16, 24 o 32 bits o flotante de 32 bits, FLAC | Una pista, de 1 a 8 canales y 8 a 192 kHz, hasta 10 minutos. WAV de salida PCM 16 bits. |
| Video | MP4 H.264, con o sin una pista AAC | De 1 a 120 fps, máximo 8 294 400 píxeles, 5 minutos. Salida H.264 4:2:0 de dimensiones pares, con AAC si había audio. Cuando solo se indica un lado, FRANKY redondea el otro a un número par. |

Los archivos con pistas adicionales, animaciones de PNG o WebP y matrices de rotación de video distintas de cero quedan fuera del alcance. Los cálculos geométricos usan los píxeles almacenados. El motor solicita descartar metadatos y capítulos, sin promesa de preservar perfiles, EXIF, profundidad de bits o HDR. El video se recodifica. La edición no es reversible dentro del archivo de salida. El original permanece en su sitio.

Los formatos se seleccionan por extensión y firma. FFmpeg recibe un demultiplexor y una lista de decodificadores concretos. Los protocolos de entrada se limitan a `file` y se deshabilitan referencias externas de pistas MP4. Cada operación usa el ejecutor local de FRANKY con límites de memoria y tiempo. Estos controles acotan el trabajo del decodificador. No constituyen aislamiento completo de archivos hostiles. Mantén actualizados los decodificadores del sistema.

## Eventos, verificación y diagnóstico

| Fase | Qué mostrar |
|---|---|
| `media_probe` | La mano comprueba el archivo y abre sus metadatos. |
| `media_encode` | La herramienta procesa la copia. Mostrar tiempo transcurrido sin inventar un porcentaje. |
| `media_verify` | Comprueba firma, pistas, geometría, frecuencia, canales y duración cuando corresponde. Decodifica toda la salida antes de publicarla. |
| `media_publish` | Solicita guardar una copia nueva al núcleo. Esperar `task_verified` antes de mostrar el resultado. |

`inspect` termina después de la primera fase y no hace una decodificación completa. El resultado contiene `input`, `source_bytes` y `source_sha256`. Una edición exitosa añade `output`, `destination`, `bytes`, `sha256`, `decoded`, `encode_us`, `encode_cpu_us` y `encode_rss_kib`. Las tres últimas métricas cubren solo la codificación. Cada sondeo tiene un límite de 8 segundos, la codificación 45 y la verificación por decodificación 30. El tamaño de salida está limitado a 32 MiB.

Las pruebas de `tests/media.py` generan archivos sintetizados de prueba, cotejan giro y recorte píxel a píxel, miden la ganancia y el número de muestras, verifican duración y códecs del video y comprueban siete casos rechazados sin publicación. Se ejecutan con el mismo entorno de autorización que las otras pruebas de integración.
