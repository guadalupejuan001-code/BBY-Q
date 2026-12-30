# Actos cotidianos para el perceptrón de FRANKY 24

FRANKY 73 usa otro juego de pesos para [modelo24.mjs](../../../codigo37/app/modelo24.mjs). Conserva los archivos y las clases de su aplicación anterior. El ajuste nuevo parte de pesos nulos porque las 18 etiquetas de charla son distintas. El perceptrón estima la intención predominante del turno. La construcción de la contestación y la resolución de operaciones quedan a cargo del resto de FRANKY.

## Entradas de práctica y desarrollo

[entrenamiento.txt](entrenamiento.txt) contiene 2.117 entradas de usuario redactadas para este proyecto en español cotidiano, con coloquialismos de México, faltas y abreviaturas. Son ejemplos escritos por un agente, sin registros de usuarios reales ni respuestas de FRANKY. Cada encabezado entre corchetes indica la clase de las líneas siguientes. El sufijo opcional `|acto` anota la clase anterior. El orden de las líneas no simula un diálogo.

- `saludo`, `despedida`, `agradece`, `acuerdo` y `rechazo` cubren intervenciones sociales breves.
- `animo` denota malestar, `alegria` expresa alivio o entusiasmo y `relato` aporta experiencias, gustos o datos propios.
- `opinion` pide un punto de vista, `idea` pide propuestas y `escucha` pide espacio para hablar o desahogarse.
- `rectifica` corrige lo dicho, `retoma` recupera algo anterior y `seguimiento` pide continuar o aclarar.
- `broma` comprende el juego y el humor. `identidad` se refiere al propio asistente. `tarea` señala ejercicios, consultas concretas y otras habilidades. `otro` reúne entradas ambiguas o sin una de esas intenciones claras.

[desarrollo.txt](desarrollo.txt) reúne 245 entradas del mismo autor. El script de ajuste sólo lee el archivo de entrenamiento. El de comprobación descarta duplicados mediante una aserción que compara el texto normalizado por el modelo, incluso si se cambió el acto previo. Sí hay temas y construcciones semejantes. Se consultó este conjunto durante el desarrollo y se amplió el de entrenamiento. La cifra de desarrollo no es una evaluación externa ni ciega.

## Repetir y comprobar

Desde la raíz de FRANKY-73-ENTRENADO, con Node 18 o posterior, se pueden regenerar los pesos, contrastarlos y rehacer el [informe](../../../Pruebas73/charla/actos/desarrollo.json).

```sh
node Laboratorio73/charla/actos/entrenar.mjs
node Laboratorio73/charla/actos/entrenar.mjs --verificar
node Laboratorio73/charla/actos/comprobar.mjs --tiempo
```

La primera orden sobrescribe sólo `codigo37/app/pesosCharla73.json`. La segunda repite el ajuste y compara los bytes sin escribir. La tercera comprueba el contrato, valida la separación y registra los errores. La medición de tiempo opcional imprime la mediana y el percentil 95 de veinte recorridos después de cargar el modelo. El informe conserva resultados reproducibles sin incluir tiempos específicos del equipo.

## Qué aprende

El vocabulario surge de `rasgos24` y los vectores de `vector24`. Incluyen palabras, posición, pares vecinos, prefijos, trigramas, puntuación y la etiqueta anterior. Se aplican 16 pasadas del perceptrón multiclase con margen. Como en FRANKY 63, cuando falta margen se refuerza la clase correcta y se descuenta la rival mejor puntuada. El entrenador adapta ese criterio a los vectores de FRANKY 24, promedia pesos de fin de época y los guarda en su formato disperso con escala 10.000. El archivo contiene el índice de rasgos y los coeficientes, sin pares de preguntas y respuestas.

En cinco pliegues estratificados el índice y los pesos se recalculan sin los turnos reservados de cada pliegue. Con esas puntuaciones fuera de pliegue se eligen la temperatura y el efecto de la cobertura léxica que minimizan la pérdida logarítmica. Luego se ajusta sobre todas las entradas. La cobertura mide la fracción de peso cuadrático de rasgos léxicos reconocidos. Los signos de pregunta, las comillas y el acto anterior por sí solos no bastan. Sin indicios léxicos se devuelve `otro` con probabilidad uniforme entre las 18 clases.

`acto73(texto, previo='')` llama a `decidir24` y devuelve `{tipo, confianza, alternativas}`. Cada alternativa tiene `tipo` y `confianza`. Las 17 alternativas aparecen de mayor a menor probabilidad y suman uno junto con la primera opción. El parámetro opcional es la **etiqueta del turno previo**. El lector limita cada entrada a 2.048 unidades UTF-16 y el modelo procesa hasta 68 palabras. Puede perder matices de frases largas o de intenciones mezcladas.

## Alcance de los resultados

| Medida | Aciertos | Interpretación |
| --- | ---: | --- |
| Cinco pliegues del entrenamiento | 1.371 de 2.117 | 64,8 % entre todas las entradas |
| Mismos pliegues con confianza de al menos 0,70 | 871 de 1.029 | 84,6 % sobre el 48,6 % de las entradas |
| Desarrollo propio | 222 de 245 | 90,6 % con F1 macro de 0,908 |
| Tareas en desarrollo | 28 de 30 | Otras cuatro entradas se confundieron con tareas |
| Relatos en desarrollo | 10 de 16 | Seis se confundieron con otros actos |

La diferencia entre desarrollo y validación cruzada invita a tratar el resultado más alto con cautela. Durante la calibración se utilizan los mismos pliegues que se resumen aquí. Los turnos muy breves, el vocabulario desconocido y las mezclas de varias intenciones siguen siendo difíciles. La confianza estima un acto de habla y no verifica la exactitud de lo que se contesta. Hace falta contrastar tanto la clasificación como la utilidad de las respuestas con conversaciones independientes.
