# Prueba inédita del chat en español

Se evaluó el chat local de FRANKY 72 y 71 a partir de la congelación comunicada en `78440c7`. La prueba se diseñó sin consultar el código del motor ni las evaluaciones anteriores. Se usaron 72 historias de dos a cuatro turnos, 232 mensajes de usuario por versión. Cada una de las 36 situaciones tiene dos variantes que conservan la pregunta final y cambian la respuesta correcta. Hay 18 situaciones cotidianas y 18 con vocabulario o reglas locales inventadas.

**La versión 72 resolvió 7 de 36 pares con el criterio previo y la 71 resolvió 6.** La diferencia proviene del par C02 sobre el nombre de una gata. En ambas versiones, el único par de vocabulario inventado resuelto fue I01, una definición explícita. No se completó ninguna de las otras 17 situaciones inventadas.

## Medición estricta

| Versión | Historias corrientes | Historias inventadas | Historias totales | Pares corrientes | Pares inventados | Pares completos | Pares con respuesta idéntica normalizada |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 71 | 10/36 | 2/36 | 12/72 | 5/18 | 1/18 | 6/36 | 28/36 |
| 72 | 12/36 | 2/36 | 14/72 | 6/18 | 1/18 | 7/36 | 27/36 |

La [revisión semántica](REVISION.md) detectó dos falsos negativos por versión en C08. Al considerarlos, 72 obtiene 16 de 72 respuestas y 8 pares completos, y 71 obtiene 14 respuestas y 7 pares completos. Se conservan las cifras estrictas originales. La réplica con el mismo orden produjo salidas, decisiones y fallos idénticos byte por byte en ambas versiones.

## Reproducción con Node 24

Ejecutar desde esta carpeta, con el árbol de FRANKY 72 y su laboratorio local. La corrida original usó Node v24.22.3. La única entrada a la aplicación es la función `correr` del laboratorio, que invoca el chat local con directorio personal temporal, reinicio entre historias, lotes de 32 y paralelismo 1. Los turnos del usuario están escritos en lenguaje natural sin comandos ni instrucciones internas.

```sh
node --version
sha256sum SELLO.sha256
sha256sum -c SELLO.sha256
node evaluar.mjs nueva
for v in 72 71; do
  if test -e "nueva/$v-salidas.json"; then
    cmp "resultados/$v-salidas.json" "nueva/$v-salidas.json" || exit 1
  fi
done
```

El nombre de salida debe ser nuevo para conservar cada ejecución. Si falta la carpeta hermana FRANKY-71 solo se ejecuta la 72. También se puede elegir explícitamente `node evaluar.mjs otra --solo72`. El evaluador comprueba el sello antes de iniciar el chat. Para reconstruir el listado, `node generar.mjs` vuelve a escribir `casos.json` de forma determinista. Su huella se puede comparar con `sha256sum -c SELLO.sha256`.

La huella SHA-256 del archivo `SELLO.sha256` comunicada para la prueba es `ce66432a90c24f91ae10ca5641100ee6c83ac37660d5bf2c366a481290c2c529`. Se calculó antes de iniciar las conversaciones. Cubre los criterios, el generador, los casos con respuestas correctas y el evaluador. El archivo `EVIDENCIA.sha256` permite comprobar por separado los resultados y la revisión posteriores.

## Archivos y alcance

- [CRITERIOS.md](CRITERIOS.md) describe los criterios previos. [casos.json](casos.json) incluye el texto de cada conversación, su identificador, las respuestas admitidas, las alternativas incompatibles y la justificación.
- `resultados/` conserva la primera ejecución y `replica/` la repetición. En ambas, los archivos por versión contienen salidas por conversación y turno en el orden de los casos, evaluación por historia, fallos y mediciones. La duración mide la llamada completa al laboratorio y depende de la carga local.
- [REVISION.md](REVISION.md) documenta la lectura posterior de todas las respuestas finales por un agente de IA. No intervino un panel de evaluadores.

Las historias están redactadas para esta prueba y no proceden de registros de personas usuarias. Los diálogos siguen un guion fijo y la calidad de los turnos intermedios no puntúa. La parte inventada exige, en general, más operaciones que la cotidiana. No es posible atribuir la diferencia entre grupos solo a la novedad del vocabulario. Los casos de cada par dependen entre sí y la muestra no es aleatoria. Los datos no establecen una tasa general de comprensión ni demuestran qué mecanismo interno produjo los aciertos.
