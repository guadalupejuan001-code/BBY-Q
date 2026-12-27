# Reproducir la edición 54

Usar una copia local en Linux con Bash, Node.js 24.24.0, Python 3.12 y GNU coreutils. Los comandos parten de la raíz de FRANKY-54. Las comprobaciones recrean perfiles temporales y usan las fuentes locales. Para las comparaciones con la edición 53, situar su directorio completo al lado del actual. Si se trabaja desde GitHub, ejecutar los dos scripts de preparación del directorio superior para reunir los instaladores.

```bash
node Laboratorio54/entrenar.mjs --comprobar
node Laboratorio54/cruzada.mjs
node Laboratorio54/evaluar.mjs conocida
node Laboratorio54/evaluar.mjs independiente
node Laboratorio54/evaluar.mjs numeros
node --test codigo37/pruebas/*54.test.mjs
python3 -B codigo37/empaqueta.py
bash codigo37/pruebas/verificar.sh
# Con la edición anterior completa
python3 -B Laboratorio54/migracion.py ../FRANKY-53/FRANKY-53.sh FRANKY-54.sh
node Laboratorio54/continuidad-chat.mjs
```

En una copia limpia de la distribución completa también se pueden comprobar `sha256sum -c --quiet SHA256SUMS` y `sha256sum -c --quiet Pruebas54/congelado.sha256`. El ZIP extraído con `--fuentes` incluye el motor y el laboratorio. Los informes y el instalador generado se entregan por separado del ZIP interno para evitar una dependencia circular.

## Qué mide cada ensayo

- **Entrenamiento.** Se escribieron 210 ejemplos sintéticos en español, 30 por estrategia, inspirados en decisiones observadas en las peticiones de X. No se distribuyen exportaciones privadas. El vector tiene 24 indicadores binarios, incluidos comparación, causa, analogía, reversibilidad, información ausente y recursos. La regresión logística usa siete filas de 25 pesos con sesgo, 180 pasos, tasa 0,58 y regularización 0,05. `entrenar.mjs` sin la opción de comprobación escribe los pesos. La opción `--comprobar` compara el archivo completo sin cambiarlo. Los hashes identifican el extractor y el corpus.
- **Validación cruzada.** Cinco grupos determinados por el hash del vector para que dos entradas indistinguibles no queden a ambos lados del mismo corte. El corpus es pequeño y los rasgos son manuales. Esta métrica describe ese conjunto.
- **Diálogos.** La serie de 40 casos se usó para ajustar el sistema. Los 56 casos adicionales se redactaron por separado sin consultar el clasificador. Se fijaron los pesos y el enrutamiento antes de calificarlos. Cada caso se presenta en un perfil vacío, sin enviar al motor la respuesta correcta. Una intervención cuenta como correcta si coincide la estrategia elegida. En la categoría pasar se comprueba que Milthon deje responder al chat. La medida no evalúa la calidad completa de la respuesta ni la fidelidad a una personalidad. Todas las series publicadas son ahora regresiones conocidas.
- **Continuidad.** La conversación normal usa primero las órdenes, el contexto, los planes, la revisión y las capacidades específicas de FRANKY. El selector puede ceder incluso si su clasificación aislada acierta. El comparador vuelve a utilizar las rúbricas y respuestas de referencia de la edición 53, con controles de sus huellas.
- **Síntesis numérica.** El laboratorio da 14 ejemplos de ajuste y las coordenadas de 24 sondas a cada candidato. Solo revela el valor de una sonda cuando el motor la elige por desacuerdo. Fija la hipótesis y comprueba 40 controles sin usar sus respuestas durante el ajuste. Las abstenciones cuentan como cero aciertos. Se amplió la base de operaciones tras observar los resultados por familia. El conjunto forma parte del desarrollo. Una fórmula que coincide en esta muestra puede fallar en otros puntos.
- **Instalación.** Se comprueban instalación desde descargas, reconstrucción de fuentes, respaldo, migración, reinicio, pausa, integridad y reparación. Las verificaciones en Linux no sustituyen una prueba en Android físico.

Para otra revisión, congelar una nueva reserva antes de iterar. Comparar los errores de clasificación con los turnos atendidos por otro módulo. Conservar por separado los resultados de cada versión y las mediciones obtenidas después de corregirla.
