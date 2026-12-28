# Problemas con cantidades enteras

`problema73(texto)` recibe un enunciado en castellano. El comando se ocupa de retirar el prefijo `/problema73`. Una consulta utiliza el modelo guardado en `codigo37/app/datos/enunciados73.json` y conserva la evidencia numérica del curso bajo `evidencia.curso`.

```text
/problema73 Un barco avanza a 12 m/s durante 9 segundos. ¿Qué distancia recorre?
/problema73 ¿Qué posición final alcanza al partir de 3 m si viaja a 8 m/s durante 5 s?
```

El primer ejemplo devuelve una hipótesis de 108 m a rapidez constante. El segundo devuelve 43 m para movimiento rectilíneo uniforme. La respuesta identifica tema, entradas, unidad y supuestos. La evidencia recoge candidatos, términos coincidentes y qué dato ocupó cada papel. La puntuación de apoyo sirve para comparar candidatos. La confianza procede del curso y carece de calibración para la interpretación del texto. Al abstenerse devuelve `estado: "desconocido"`, `valor: null` y un motivo.

## Alcance

Se incluyeron 31 de los 37 temas enteros del curso. Quedan fuera fuerza neta con dos cuerpos, masas de dos clases, norma cuadrada, producto escalar, determinante y diferencia absoluta. Las tareas binarias y vectoriales requieren otras entradas.

Pide una sola incógnita y escribe dos o tres cantidades enteras en cifras hasta un millón en valor absoluto. Incluye las unidades junto a cada magnitud física. El lector admite las escalas del curso, como m/s, s, N, kg, J o ms, y dimensiones geométricas en una misma escala. No convierte unidades. En recuentos conviene indicar localmente la función de cada cifra, por ejemplo «llegaron 19 y salieron 8». El lector puede confundir indicios próximos y desconocer cambios de contexto, nombres de unidades o formas geométricas. Una hipótesis exige revisar los papeles y los supuestos expuestos.

## Ajuste y reproducción

Desde la raíz del proyecto con Node 24, sin dependencias externas, ejecuta en orden los siguientes comandos.

```sh
node Laboratorio73/entrenamiento/enunciados/entrenar.mjs
node Laboratorio73/entrenamiento/enunciados/validar.mjs
node Laboratorio73/entrenamiento/enunciados/contraste.mjs
node --test Laboratorio73/entrenamiento/enunciados/regresion.test.mjs
```

El ajuste sobrescribe el modelo y los tres primeros comandos regeneran los informes en `Pruebas73/entrenamiento/enunciados/`. Las rutas internas parten de cada módulo. Reinicia cualquier proceso que ya haya cargado los pesos.

`corpus.mjs` define fragmentos anotados, objetivos, dimensiones, papeles intercambiables y supuestos. La semilla 730917 genera 640 textos distintos por tema, 19.840 en total, variando valores y orden. Son combinaciones sintéticas para aprender lenguaje. No todas constituyen problemas numéricos válidos. El ajuste aprende pesos de palabras y pares de palabras de los objetivos según su frecuencia y especificidad. Para cada cantidad pondera indicios anteriores y posteriores contrastándolos con los de otros papeles. Los pesos se calculan sobre los fragmentos anotados, sin usar ninguna respuesta numérica.

Las dimensiones, las exclusiones léxicas y los umbrales de abstención son decisiones de diseño. El lector compara las asignaciones posibles, descarta incompatibilidades y pide precisión si el apoyo es ambiguo o insuficiente. Solo `calcular73` produce el resultado numérico.

## Validación inicial

Tras el primer ajuste se escribieron manualmente 31 preguntas nuevas, una por tema, y 25 controles de rechazo. Las soluciones esperadas se fijaron aparte del curso. Se acertaron tema, valor y unidad en 29 preguntas. Hubo dos abstenciones en preguntas válidas, en conteo de grupos y sobrante de paquetes. Se rechazaron los 25 controles. La muestra es pequeña, comparte vocabulario con el ajuste y no permite estimar el acierto en conversación abierta. `validacion.json` detalla cada fila, incluidos los fallos. Las pruebas de regresión verifican por separado el orden de los datos, las unidades y la abstención. No se suman a la validación.


## Segunda versión del lector

La carpeta de informes `v1/` conserva los pesos y resultados del primer ajuste. El panel retirado de problemas sirvió como diagnóstico de la baja cobertura. El entrenamiento sigue leyendo exclusivamente los fragmentos propios de `corpus.mjs` y los nombres de entradas y unidades de `curso73`. No incorpora enunciados ni soluciones de examen.

El segundo ajuste amplía las expresiones para designar magnitudes y papeles. El lector distingue las medidas de entrada de las unidades solicitadas, admite potencias de unidades de longitud y registra los supuestos al interpretar medidas repetidas de lados iguales o ausencia expresa de cabecera. Para fórmulas moleculares planas reconoce un repertorio de símbolos químicos y expande subíndices de hasta tres cifras. No admite mezclas, paréntesis ni símbolos repetidos en la fórmula. La cantidad por molécula alimenta el mismo modelo de átomos del curso.

Las 31 preguntas y los 25 controles iniciales ya son regresión conocida. El lector directo de la segunda versión acertó los 56 casos con idéntico criterio. En otra muestra manual, `contraste.json`, acertó 13 de 14 preguntas, se abstuvo en una sobre archivos pendientes y rechazó los ocho controles. Las muestras son reducidas y la segunda se redactó con conocimiento del modelo. Los informes incluyen las huellas del lector directo y los pesos en el momento de la prueba. Al integrar otros lectores de respaldo, ejecutar el mismo programa mide el resultado conjunto.
