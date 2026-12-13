# Genesis I.14 · Aprender de las consecuencias

BBY Q explora 30 entornos deterministas de ocho hechos cada uno. Desde una situación inicial propone los pasos para alcanzar una meta con coste total mínimo. En empate prefiere menos acciones. Los pasos se refieren a simulaciones. Ninguna de estas consultas ejecuta las acciones en un equipo.

## Probar una ruta

```bash
./bbyq planes
./bbyq efectos mover
./bbyq plan mover '{"inicio":["inicio"],"meta":["depositada"]}'
./bbyq plan mover '{"inicio":["inicio"],"meta":["depositada"],"bloqueadas":["abrir"]}'
./bbyq plan mover '{"inicio":["inicio"],"meta":["depositada"],"costes":{"rodear":1}}'
```

La primera ruta recoge la llave y cuesta 7. Al bloquear la apertura se usa un desvío de coste 10. Cuando el desvío se abarata, cuesta 5 y se prefiere aun con la apertura disponible. La distribución admite los mismos comandos con `python3 BBYQ.pyz`. En el diálogo usa `/planes`, `/efectos nombre` y `/plan nombre consulta_JSON`.

| Campo de la consulta | Significado |
|---|---|
| inicio | Lista completa de hechos verdaderos al empezar. Los demás se consideran falsos |
| meta | Hechos que deben ser verdaderos al final |
| sin | Hechos opcionales que deben ser falsos al final. Pueden estar presentes durante el recorrido |
| bloqueadas | Acciones temporalmente fuera de servicio |
| costes | Diccionario de nuevos costes positivos, solo para esta consulta |

Se exige al menos un hecho entre la meta y sus exclusiones. Si el estado inicial ya cumple, `situacion` indica `logrado` y el coste es cero. Si falta una ruta, se obtiene `sin_ruta` con coste nulo. Un dato inválido provoca abstención. En los casos resueltos se devuelven acciones, estados y costes por paso. Los precios son enteros de 1 a 1.000.000.

## Continuar después de una sorpresa

Usa `./bbyq continuar-plan mover cambio.json` con este archivo.

```json
{
  "consulta":{"inicio":["inicio"],"meta":["depositada"]},
  "pasos":1,
  "observado":["centro","llave"]
}
```

Después de avanzar, el estado previsto solo incluía el centro. Al observar también la llave, se puede abrir, pasar y dejar la ficha sin ir al norte. El resultado distingue la predicción del estado comunicado y vuelve a calcular el tramo pendiente. Si se incluyen `costes` o `bloqueadas` fuera de la consulta inicial, cada campo sustituye al de partida. El modelo persistente se mantiene intacto.

`./bbyq priorizar-planes archivo.json` compara de 1 a 32 tareas con un mismo `tope`. Cada objeto de `tareas` incluye `id`, `plan`, `consulta`, `urgencia`, `impacto` y `plazo`. Para esta combinación interpreta los costes en minutos y usa la regla de prioridad de I.13. Excluye de la selección tareas ya cumplidas, imposibles o cuyo coste supera el millón de minutos que admite la regla de I.13. Muestra los resultados de cada plan. Solo se comparan tareas con unidades compatibles.

## Cómo aprende

El [aprendiz](../integration/genesis_skills/plans_i14.py) recibe la cantidad de hechos, la cantidad de acciones y acceso a observaciones de un simulador reiniciable. Para cada acción busca un estado donde se pueda realizar. Prueba primero el estado vacío y el completo, seguidos de estados con un solo hecho activo o un solo hecho ausente. El primer estado aceptado se usa como referencia y se cambia un hecho a la vez. Si la acción deja de estar disponible, se identifica una condición. Al comparar sus efectos se distingue lo que cambia del estado que se conserva. Las consecuencias incoherentes con los sondeos observados o la ausencia de evidencia suficiente impiden la publicación.

El registro contiene requisitos positivos y negativos, hechos que se añaden o retiran y un coste por acción. Antes de recibir una meta se compilan las transiciones a RVPC2. El [programa XI](../ai/xi/genesis_skills/plans_i14.xi) busca la ruta relajando distancias en una cola, prioriza el menor coste y conserva predecesores para reconstruir los pasos. Un ciclo de coste positivo no mejora la ruta. Con un máximo de 256 estados el óptimo usa como máximo 255 acciones. Así se puede codificar la preferencia de coste y después longitud mediante 256 por el coste más el número de pasos.

El usuario indica el punto inicial y la meta. Las secuencias se calculan al consultar. Las consultas de transferencia cambian costes o bloquean acciones sin volver a entrenar. Las [leyes de los entornos](../integration/genesis_skills/verify_worlds_i14.py) y la [evaluación por búsqueda con cola de prioridad](../integration/genesis_skills/verify_plans_i14.py) están separadas del ejecutable. Se comprueban los estados de cada acción y se vuelve a simular cada plan tras la reapertura.

## Enseñanza asistida

`./bbyq aprender-plan leccion.json` permite enseñar una tarea privada. Usa un nombre libre y no asignes códigos del catálogo. Las listas de hechos y acciones admiten textos distintos e imprimibles de 1 a 96 caracteres.

| Campo | Contenido |
|---|---|
| name, domain | Nombre de la lección y descripción del entorno |
| rights | Objeto con origin, license y approved. Para un simulador propio, por ejemplo, `{"origin":"mi-practica","license":"own-synthetic","approved":true}` |
| facts, actions | De 5 a 8 hechos binarios y de 2 a 16 acciones |
| answers | Empieza con una lista vacía. Por cada `ask`, agrega el par formado por el objeto `query` y la respuesta. Usa `null` para una acción imposible o `{"fin":["hecho"],"coste":2}` para el estado completo resultante y su coste |
| quota | De 1 a 512 sondeos. Se usan hasta 384 por defecto |
| exam, transfer | Dos listas de 8 a 96 pares formados por una consulta y el par [coste óptimo, longitud óptima], o `null` si no hay ruta |

Cada sondeo empieza en el estado que se pide. Vuelve a ejecutar el comando tras añadir la respuesta. Las consultas de examen usan los costes originales. Las de transferencia deben cambiar una disponibilidad o un precio. Los estados iniciales se separan entre práctica, examen y transferencia. Al menos la mitad de cada prueba debe requerir dos pasos o más. Antes de publicar se comprueban los resultados en XI y se valida la lectura posterior.

El modelo supone un coste fijo por acción admisible, efectos constantes y hasta tres requisitos simultáneos. Cada acción debe producir algún cambio observable. Las condiciones disyuntivas, información oculta y consecuencias aleatorias exceden el supuesto. Una lección privada solo valida las observaciones y casos que se le aportan. Los treinta entornos del curso cuentan además con comparación exhaustiva de las transiciones. Se acredita evidencia parcial en planificación con esos modelos, sin acreditar dominio profesional de las tareas.
