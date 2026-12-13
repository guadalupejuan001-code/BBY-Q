# Genesis I.13 · Elegir con restricciones

El curso añade 20 decisiones para objetivos que tenían solo ejercicios auxiliares en I.12. Cada una recibe una tabla de opciones. Devuelve todas las que empatan en primer lugar tras aplicar la condición, la puntuación y el desempate aprendidos. Ninguna opción se ejecuta automáticamente.

## Probar el resultado

Para tu perfil anterior, crea un respaldo y aplica `./bbyq actualizar` con la nueva base del mismo historial. La distribución permite sustituir `./bbyq` por `python3 BBYQ.pyz`. En un perfil nuevo se carga directamente la memoria de I.13.

```bash
./bbyq decisiones
./bbyq elegir prioridad '[{"id":"A","minutos":6,"tope":5,"urgencia":9,"impacto":9,"plazo":1},{"id":"B","minutos":5,"tope":5,"urgencia":3,"impacto":4,"plazo":2}]'
./bbyq elegir-archivo prioridad opciones.json
```

Aquí A supera el tiempo disponible y B cumple el límite. La respuesta incluye los valores sin invertir, el criterio de orden y el resultado por fila. Una lista vacía con estado `answer` indica que ninguna opción cumple. Con datos inválidos se obtiene `abstain`. En el diálogo usa `/decisiones` o `/elegir nombre tabla_JSON`.

Cada opción necesita un identificador único `id` de texto imprimible de 1 a 96 caracteres y los cuatro o cinco campos del esquema. Usa enteros de −1 000 000 a 1 000 000 y de 1 a 1 024 filas por tabla. El identificador no influye en la clasificación. El usuario debe declarar magnitudes comparables y límites coherentes en cada fila. Para tiempos o tasas decimales se puede usar la misma escala entera en todas las opciones. La regla siempre selecciona el mejor resultado relativo entre los admisibles, incluso si todos ofrecen ganancias negativas. Los datos de ejemplo son sintéticos.

## Encadenar tres procedimientos

`./bbyq priorizar-pruebas caso.json` admite este formato.

```json
{
  "mapa":{"inicio":"Motor","usa":[["Editor","Motor"]],"cubre":[["A","Editor"],["B","Motor"]]},
  "historial":[{"prueba":"A","pasa":1},{"prueba":"A","pasa":0}],
  "opciones":[
    {"id":"A","minutos":4,"tope":5,"urgencia":2,"impacto":3,"plazo":4},
    {"id":"B","minutos":5,"tope":5,"urgencia":4,"impacto":4,"plazo":1}
  ]
}
```

1. La regla `pruebas` de I.12 encuentra pruebas del módulo y de sus consumidores.
2. La serie `regresion` de I.11 localiza caídas de 1 a 0 por prueba en el historial dado, aunque haya éxitos posteriores.
3. La regla `prioridad` de I.13 elige entre las pruebas afectadas que registraron caídas. Si ninguna cabe en el tiempo disponible, considera todas las afectadas.

El ejemplo devuelve A. Si su duración sube a seis minutos, devuelve B. Faltar una opción afectada provoca abstención. Esta política de composición se programó explícitamente. Las tres reglas se recuperan del grafo. La composición no añade otro objetivo al recuento.

## Enseñar una regla propia

Usa `./bbyq aprender-decision leccion.json`. El esquema es el siguiente.

| Campo | Contenido |
|---|---|
| name, domain | Nombre nuevo y descripción breve del dominio |
| rights | Objeto con origin, license y approved para un origen autorizado, por ejemplo tus propios datos sintéticos con licencia `own-synthetic` y approved igual a true |
| initial | De 1 a 8 pares [tabla, lista de identificadores ganadores] |
| pool | Hasta 32 tablas sin respuesta. Cada tabla de práctica y del conjunto inicial admite hasta 32 opciones |
| answers | Empieza con []. Ante una respuesta `ask`, añade [index, lista de ganadores] en el orden de las preguntas y vuelve a ejecutar |
| quota | Máximo de preguntas de 0 a 20. Se usan 12 por defecto |
| exam, transfer | Dos listas disjuntas de 8 a 96 pares [tabla, lista de ganadores] cada una |

La gramática genera 1 280 hipótesis con cuatro campos o 9 210 con cinco. Cada una puede comparar dos columnas, usar un valor, suma, resta, producto, mínimo, máximo o diferencia absoluta para ordenar y desempatar por otro campo. Cada campo se usa en un solo papel. Las hipótesis compiten sobre índices, sin recibir etiquetas de tareas. Para elegir la pregunta se calcula cuántos pares de programas compatibles darían respuestas distintas. La consulta con mayor separación se plantea primero.

Solo se persiste una hipótesis única que reproduzca todas las observaciones y supere ambos conjuntos reservados. Para cada fase activa, filtro o desempate, cada conjunto debe incluir al menos un caso que cambie al eliminarla. Se rechazan tablas repetidas incluso con opciones renombradas o reordenadas. Enseñar una regla privada no cambia el progreso del currículo. La verificación depende de la calidad de los ejemplos suministrados.

## Implementación y evidencia

El aprendiz [decision_i13.py](../integration/genesis_skills/decision_i13.py) guarda nueve enteros en RVPC2. El operador [decision_i13.xi](../ai/xi/genesis_skills/decision_i13.xi) recupera los criterios, reutiliza la aritmética de I.2, evalúa la admisibilidad, obtiene el óptimo y recorre las filas para incluir todos los empates. Cada tabla reinicia sus acumuladores. Los registros incluyen procedencia, coste, firmas y comprobantes de examen y transferencia.

El [curso externo](../integration/genesis_skills/verify_decision_i13.py) comprueba el estado en frío, la inducción, la separación de conjuntos, la conservación del historial, la reapertura y las respuestas mediante consultas SQL. El paquete de ejecución excluye los instructores. Para repetir solo el incremento, proporciona como primer argumento una base de I.12 y como destino un archivo nuevo.

```bash
mkdir -p build/i13
python3 -B integration/genesis_skills/verify_decision_i13.py ruta/I12/BBYQ.sqlite build/i13/BBYQ.sqlite build/i13
```

Una diferencia de tasas señala un caso que revisar. Por sí sola no prueba sesgo causal. El control de retención solo compara las puntuaciones dadas. Las reglas sobre rendimiento, copias y mantenimiento requieren mediciones externas. El sistema no mide equipos ni verifica archivos por su cuenta. Los 147 objetivos parciales del catálogo siguen necesitando evaluación de dominio integral.
