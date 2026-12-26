# Diálogo en español, evaluación externa de FRANKY 72 y 71

La versión 72 obtiene **2 de 64** y la 71 **1 de 64**. Ninguna resuelve ambos miembros de una pareja. La diferencia se concentra en un control de ausencia y la revisión detectó una respuesta válida de la 71 fuera del patrón. **Estos resultados no acreditan una mejora conversacional.**

| Medida | 71 | 72 |
|---|---:|---:|
| Conversaciones completas evaluadas por su última respuesta | 1/64 | 2/64 |
| Lenguaje cotidiano | 0/32 | 1/32 |
| Escenarios inventados, reglas e inferencias | 1/32 | 1/32 |
| Pares completos cotidianos | 0/16 | 0/16 |
| Pares completos de escenarios inventados | 0/16 | 0/16 |
| Preguntas con solución determinada | 1/57 | 1/57 |
| Falta un dato concreto | 0/3 | 1/3 |
| Hay que distinguir referentes | 0/2 | 0/2 |
| Hecho sin confirmar | 0/2 | 0/2 |

## Diseño y lectura

Se redactaron a ciegas 32 pares de conversaciones independientes de dos o tres turnos del usuario, sin consultar materiales internos. Los estímulos no indican al sistema qué operación ejecutar. El primer bloque usa encargos, desplazamientos, parentesco, agenda y otras situaciones corrientes. El segundo plantea juegos inventados, sistemas de señales, recorridos, registros y relatos de sectores diversos. La novedad se basa en el diseño independiente. No se cotejó el contenido con los datos internos del sistema.

Se recibieron 180 respuestas no vacías de cada versión. Una segunda ejecución independiente de la 72 reprodujo byte por byte las respuestas, las fichas, el resumen y los fallos. De las 64 finales, 58 son idénticas entre versiones. En 27 de las 32 parejas de la 72 y en 28 de la 71, el texto final se mantiene idéntico al cambiar la situación. En la 72, 41 respuestas finales se concentran en dos fórmulas genéricas de falta de información, con 23 y 18 apariciones.

Ambas versiones recuperan el peso de la cápsula principal en N12a. La 72 también indica específicamente que desconoce el color del cuadro en C10b, pero responde igual cuando sí se ha dado en C10a. La 71 comunica el color correcto en C10a con un giro que la expresión regular excluye. Véase [la revisión del agente](auditoria.md). Las tasas describen estos ejemplos, con dependencia dentro de los pares y pocos controles por tipo.

## Reproducción

Desde la raíz de FRANKY-72, con Node.js (probado en v24.22.3), el siguiente comando ejecuta solo la 72. Requiere el motor de esta versión y su Laboratorio60/lotes.mjs. No necesita la carpeta de la 71. Sobrescribe las salidas correspondientes. El ejecutor verifica el sello antes de invocar el motor.

```sh
node Pruebas72/inedita/dialogo/ejecutar.mjs
(cd Pruebas72/inedita/dialogo && sha256sum -c repeticion72.sha256)
```

Para volver a puntuar los dos archivos crudos incluidos y regenerar la comparación, sin ejecutar ningún motor, se puede usar lo siguiente.

```sh
cd Pruebas72/inedita/dialogo
sha256sum -c SELLO.sha256
node evaluar.mjs 71 72
node comparar.mjs
```

Para obtener ambas series desde cero, con FRANKY-71 como carpeta hermana, desde la raíz de FRANKY-72 se ejecuta lo siguiente.

```sh
node Pruebas72/inedita/dialogo/ejecutar.mjs 72 71
node Pruebas72/inedita/dialogo/comparar.mjs
```

## Archivos

- `SELLO.sha256` registra los casos, criterios, evaluador y ejecutor antes de consultar los motores. Sirve para comprobar la integridad local. No es un servicio externo de fechado.
- `crudo71.json` y `crudo72.json` guardan las respuestas por turno, en el orden de los casos.
- `casos*.json`, `fallos*.json` y `resumen*.json` contienen las fichas evaluadas, los errores y los recuentos. `comparacion.json` reúne las dos respuestas finales por identificador.
- `comparar.mjs`, `repeticion72.sha256`, este informe y la auditoría son posteriores al sello. No intervienen en la aceptación de respuestas.
