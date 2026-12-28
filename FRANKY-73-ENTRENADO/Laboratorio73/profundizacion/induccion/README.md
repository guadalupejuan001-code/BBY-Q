# Descubrimiento de programas enteros

La búsqueda se activa en `programas73.mjs` cuando las reglas cortas, las derivaciones de fuentes validadas y la gramática entrenada anterior se agotan. Necesita al menos tres entradas distintas y alguna variación de salida. El ajuste usa sólo las observaciones de la tarea. Cada programa se contrasta con todas ellas en el intérprete local. Los controles de la biblioteca siguen fuera del ajuste.

## Uso

```text
/ejemplos73 salto [[-8,5],[-7,6],[-2,11],[0,13],[4,17],[6,19],[9,22],[15,28]]
/deduce73 salto [38]
/control73 salto [[1,15],[-3,11],[8,22]]
/deduce73 salto [38]
/rectifica73 salto [[-8,6],[-7,7],[-2,12],[0,14],[4,18],[6,20],[9,23],[15,29]]
/deduce73 salto [38]
```

Se espera 51, una abstención por refutación y 52. La corrección sustituye los ocho ejemplos. Los tres controles conservan sus etiquetas y verifican la regla nueva. El perfil contiene las observaciones, sin código ejecutable. Las constantes llevan una marca para que al permutar argumentos permanezcan intactas. En una decisión se recorre el árbol completo al transferir y sólo se ejecuta la rama elegida al evaluar.

## Cómo se construye una regla

1. La eliminación entera de Bareiss ajusta coeficientes y término independiente sobre subconjuntos de columnas. Exige rango completo y al menos una observación adicional al número de parámetros. Hay extensiones con productos, cuadrados y algunas interacciones de tercer grado.
2. Se construyen columnas derivadas mediante operaciones cerradas, entre ellas valor absoluto, extremos y operaciones de bits con operandos de 32 bits con signo. Se buscan transformaciones y combinaciones de dos columnas. En la vía rápida de dos pendientes se descartan determinantes que salen del rango entero seguro. El intérprete verifica también los productos intermedios.
3. Para cocientes enteros se intersectan intervalos de sesgos sobre divisores de 2 a 64. Para restos se calcula un divisor común de diferencias. Se exploran además denominadores desplazados. Las condiciones permiten comparar columnas, separar signos o estimar umbrales entre observaciones. Dos cortes compatibles pueden discrepar en una región aún sin medir.
4. La recombinación indexa las operaciones inversas de una rama en tres observaciones. Busca una segunda expresión con la firma complementaria y vuelve a contrastar la expresión completa. Esta etapa permite unir expresiones que no figuraban juntas en la gramática anterior.

Se conserva el primer nivel con soluciones y, dentro de él, las de coste mínimo. Una operación o constante añade una unidad de coste. Las reglas empatadas que discrepan producen abstención y pueden separarse con `/pregunta73`. La búsqueda se detiene con un máximo de 32 alternativas en esta etapa y 24.000 revisiones acumuladas por tarea. Una revisión de la ampliación es una prueba de conjunto de columnas, par, dirección, corte o coincidencia en el índice. Puede implicar varias operaciones primitivas. La reconstrucción de la biblioteca conserva el límite de 180.000. Las fórmulas técnicas no agotan todas las leyes posibles. Puede acertar una expresión accidental y detenerse antes de considerar la ley real.

## Calibración y comprobación de desarrollo

El generador de [tablas](tablas.mjs) calcula salidas independientemente del intérprete. Con semilla 7377101 se generaron 7.560 tareas de una a tres entradas. Se obtuvieron propuestas nuevas en 5.897. Ocho entradas separadas por tarea miden aciertos y errores. El margen de evidencia es el número de filas por encima del mínimo de la familia, agrupando cinco o más. [El ajuste](entrenar.mjs) elige por familia el margen mínimo que maximiza aciertos menos tres veces los errores. Se conservan siete umbrales y 42 razones suavizadas de acierto entre respuestas numéricas. Las razones reducen el techo heurístico de confianza de 0,25. No son probabilidades de corrección en otros dominios. El entrenamiento no distribuye filas, etiquetas ni fórmulas generadoras.

La [validación](validar.mjs) utiliza semilla 7377203, doce familias, cuatro aridades y 30 tablas por combinación. Se reservaron las cuatro entradas y hay tres familias adicionales de bits, extremos y divisores desplazados. En cada tabla hay ocho consultas distintas del ajuste. La mitad de las tablas usa tantas filas como entradas más cuatro, la otra mitad usa 18. El protocolo de prefijo conserva sólo tantas filas como entradas más dos y repite las consultas. Los dos protocolos se informan por separado. Esta prueba se usó durante el desarrollo y favorece las operaciones estudiadas. Varias tablas pueden representar la misma ley. Las observaciones de una misma tabla comparten ajuste.

| Protocolo | Motor | Aciertos / 11.520 | Errores | Abstenciones | Tablas completas / 1.440 |
|---|---|---:|---:|---:|---:|
| 5–8 o 18 filas | Anterior | 124 | 4 | 11.392 | 15 |
| 5–8 o 18 filas | Ampliado sin calibrar | 8.904 | 124 | 2.492 | 1.084 |
| 5–8 o 18 filas | Ampliado y calibrado | 8.904 | 124 | 2.492 | 1.084 |
| Prefijo | Anterior | 175 | 33 | 11.312 | 13 |
| Prefijo | Ampliado sin calibrar | 2.260 | 143 | 9.117 | 263 |
| Prefijo | Ampliado y calibrado | 1.580 | 68 | 9.872 | 184 |

La mejora en el protocolo normal procede de la ampliación de la búsqueda. En los prefijos la calibración evitó 75 errores a costa de 680 aciertos. El nuevo motor se equivoca más veces que el anterior en ambos protocolos. Con cuatro entradas en el protocolo normal acertó 2.406/2.880 y erró 35. Con 18 filas en todas las aridades acertó 4.736/5.760 y se abstuvo en 1.024. Una tabla agotó el límite de alternativas. El máximo de revisiones observado fue 15.395.

## Reproducción con Node 24

Desde la raíz de FRANKY, con las variables de ablación sin definir, ejecutar en Bash

```bash
lab=Laboratorio73/profundizacion/induccion
reg=Pruebas73/profundizacion/induccion
tmp=$(mktemp -d)
node "$lab/entrenar.mjs" "$tmp/pesos.json" > "$tmp/ajuste.json"
cmp "$tmp/pesos.json" codigo37/app/datos/descubrimiento73.json
cmp "$tmp/ajuste.json" "$reg/ajuste.json"
node --max-old-space-size=64 "$lab/validar.mjs" > "$tmp/validacion.json"
cmp "$tmp/validacion.json" "$reg/validacion.json"
node --test Laboratorio73/aprendiz.test.mjs Laboratorio73/entrenamiento/sintesis/sintesis.test.mjs "$lab/descubrimiento.test.mjs"
```

Con `FRANKY_SIN_DESCUBRIMIENTO=1` se omite la ampliación y la lectura de sus pesos. Los modos históricos sin síntesis y con orden uniforme también la omiten. Se compararon todos los modelos y predicciones de la ablación con una copia de `programas73.mjs` de 1801c9c en los dos protocolos. Para repetir la comprobación adicional, pasar como argumento de `validar.mjs` la ruta del módulo de la copia original con sus dependencias.

[Registro del ajuste](../../../Pruebas73/profundizacion/induccion/ajuste.json) · [Resultados por familia, aridad y tamaño de ajuste](../../../Pruebas73/profundizacion/induccion/validacion.json)
