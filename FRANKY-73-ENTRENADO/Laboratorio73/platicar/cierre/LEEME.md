# Reconocer una despedida en FRANKY 73

Desde esta carpeta, con Node.js y sin red ni paquetes adicionales, ejecuta
`node entrenar.mjs`, `node medir.mjs` y `node --test cierre.test.mjs`.
El primer comando escribe los coeficientes en `codigo37/app/datos/despedir73.json`
y el segundo comprueba el modelo instalado y escribe `resultado.json`.

`cierre73(q,historia)` clasifica la intención de dejar la conversación. El
historial sólo indica si existe un turno previo y si fue una despedida.
La regresión logística combina 47 rasgos definidos a mano en español,
entre ellos la mención de un tercero, el alcance de una cita, los indicios
de continuidad y la valoración de la charla. La puntuación es la salida
sigmoide con umbral 0,5. No se ha calibrado como probabilidad de acierto.

Un agente de desarrollo escribió 477 ejemplos etiquetados y produjo otros
507 por variación para contraponer una despedida a una cita, una petición
o una intervención que continúa. Las variaciones comparten texto con los
originales. El ajuste empieza con pesos nulos y usa descenso de gradiente
por lotes durante 1.800 pasos con penalización L2. La aplicación sólo lee
los pesos y no redacta respuestas en este módulo.

El mismo autor escribió aparte 105 casos de validación, sin coincidencias
textuales normalizadas con el entrenamiento. Es una comprobación interna,
no una prueba ciega. La evaluación halló 41 de 44 cierres y un falso
positivo entre 61 continuaciones. El informe identifica las filas fallidas
en orden desde 1. Entre las limitaciones están las negaciones que sólo
afectan a una parte del mensaje y los turnos que posponen un tema para
abrir otro. Las pruebas miden intención, no calidad de la respuesta.
