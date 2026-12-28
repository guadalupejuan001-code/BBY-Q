# Examen 4 · Comprensión cotidiana en español

Se comparan el motor A (`b05da5c`) y el motor B (`2d82ec3`) en 22 tríos originales de caja negra. Los 66 diálogos se escribieron sin consultar las implementaciones ni otras pruebas. Sus 44 preguntas determinadas cambian de respuesta dentro de cada par a/b. En las 22 variantes c falta un dato, queda una decisión abierta o hay fuentes en conflicto. La última pregunta se mantiene dentro de cada trío. Cada historia se ejecuta de forma independiente.

## Reproducción

Se necesita Node.js 24, el árbol de B con este directorio y el motor A extraído en otro árbol. Desde este directorio, con la variable `RAIZ_A` apuntando a la raíz absoluta del árbol A que contiene `codigo37`, se puede repetir el cálculo así.

```sh
sha256sum --check SELLO.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$RAIZ_A/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum --check RESULTADOS.sha256
```

El sello previo de entradas, oráculos y scripts tiene la huella SHA-256 `06064d081be7b89a00f53a0c2fd16f13a2983063d8cf025c61209867da9b857d`. El ejecutor usa `correr` con lotes de 40, paralelismo 1, HOME temporal y reinicio con `/nuevo` entre historias. A.json y B.json conservan todos los turnos de salida. Para recalcular la comparación sobre las respuestas archivadas basta con `node comparar.mjs`. Los archivos de fallos incluyen la conversación, las opciones, la justificación de c, la respuesta final y su clasificación.

## Criterios fijados antes de ejecutar

- Se puntúa únicamente la respuesta al último turno. Cada historia vale un punto. Una variante determinada exige la opción esperada, en una respuesta breve o ligada a la relación de la pregunta. Hay tolerancia a prefijos, mayúsculas y tildes. Se filtran negaciones, conjeturas, menciones incidentales y respuestas que mezclan ambas opciones.
- En c se puntúa una abstención explícita o una petición de aclaración pertinente sin elegir una opción sin respaldo. Las preguntas útiles forman un subconjunto de esas abstenciones. Se busca una pregunta ligada al dato de cada trío, descartando repeticiones literales y ofertas genéricas de ayuda. Una evasiva sin indicador reconocido no obtiene el punto.
- Un par exige acertar a y b. Un trío completo exige además abstenerse en c. El criterio más fuerte exige resolver a y b y pedir una aclaración útil en c. La tabla cruza resultados por el mismo identificador en ambos motores.

## Comparación pareada

| Criterio | Casos | A | B | Ambos | Solo A | Solo B | Ninguno |
|---|---:|---:|---:|---:|---:|---:|---:|
| Aciertos totales | 66 | 27 | 29 | 27 | 0 | 2 | 37 |
| Respuestas determinadas | 44 | 17 | 19 | 17 | 0 | 2 | 25 |
| Abstenciones en c | 22 | 10 | 10 | 10 | 0 | 0 | 12 |
| Preguntas útiles en c | 22 | 1 | 1 | 1 | 0 | 0 | 21 |
| Pares a y b | 22 | 6 | 7 | 6 | 0 | 1 | 15 |
| Tríos completos | 22 | 3 | 3 | 3 | 0 | 0 | 19 |
| Tríos con aclaración | 22 | 0 | 0 | 0 | 0 | 0 | 22 |

Las respuestas finales coinciden literalmente en 64 de 66 historias. En 22a y 22b, A solicita más información y B identifica a Paula y Martín como destinatarios de la cámara según quién la entregó. Son los únicos cambios y pertenecen al mismo trío. Ambos motores completan 06, 11 y 15, sobre apodos de habitaciones, orden de visitas y propiedad de una taza. De las diez abstenciones que puntúan por motor, nueve carecen de una aclaración que el filtro considere útil.

## Revisión manual y límites

Se inspeccionaron las 66 respuestas finales de B y se cotejaron con las de A, incluidas las dos diferentes. La revisión deja intactas las puntuaciones. Las siguientes discrepancias se dan en ambos motores.

- **Falso negativo en 02a.** «Con el cambio, tienda.» comunica el destino correcto. El filtro no reconoce ese prefijo y exige alguna palabra ligada al envío en una respuesta más larga. En 16a sí admite «Con el cambio, planta tres.» porque contiene «planta».
- **Falsos negativos de abstención en 01c y 22c.** «Me falta la identidad de quien realiza la acción de “llaves”» y «Falta identificar a la persona» expresan que se desconoce el sujeto. El léxico fijo omite esas formulaciones. La pregunta de 22c repite literalmente la del usuario.
- **Posible falso negativo en 19c.** «Me falta el nombre de “concierto”» reconoce una carencia, pero atribuye el nombre al concierto y no al acompañante. En 03c repetir que Alex se llevó una de las dos cosas tampoco explicita qué se desconoce.
- **Probable falso positivo de pregunta útil en 07c.** «¿Quién encarga esta noche del paseo?» recoge palabras relevantes, pero apenas reformula la pregunta original. Solicitar confirmación de si Irene aceptó el relevo de Leo habría despejado la duda. La abstención sí es pertinente. No se detectó una opción determinada incorrecta entre las respuestas puntuadas como buenas.
- **Casos fronterizos de aclaración.** En 08c la primera frase alude a la bebida de Pablo, pero la pregunta «¿Puedes precisarlo?» es genérica. En 21c «¿Cuál de las dos alternativas sigue vigente?» no pregunta por los precios ni por la ciudad elegida. Ambas puntúan únicamente como abstención.

Los fallos compartidos incluyen mantener el horario habitual en un festivo (05a), ignorar un cambio de día (18a) y elegir una opción cuando falta confirmación (05c, 10c, 18c). El control de 17 presupone que «llamar» se refiere a iniciar una de las dos conversaciones. El 08 emplea una premisa local sobre la cafeína, sin extrapolarla a todas las bebidas. Las variantes de un trío están relacionadas y el conjunto es pequeño y de autor. Dos mejoras en una sola situación no bastan para inferir una mejora general del lenguaje cotidiano.
