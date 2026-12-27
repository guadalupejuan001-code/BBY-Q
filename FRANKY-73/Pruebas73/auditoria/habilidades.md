# Inventario verificable de las habilidades de Génesis

En la primera congelación de FRANKY 73 volví a ejecutar el inventario en Node 24.22.3. Los nueve archivos producidos por `habilidades.mjs` y `habilidadesPlanes.mjs` coinciden byte por byte con la auditoría de FRANKY 72. Esta prueba de /usa individual conserva la captura de ejemplos desactivada. La nueva vía voluntaria de aprendizaje y su control con perfil vacío se documentan en [el ensayo de procesos](../validacion/procesos.json).

## Contexto de la auditoría original de FRANKY 72

Se usó únicamente `FRANKY-71/` del commit `7a4e7c4516211caddbcf887c3dcb3ff615e9c6c4` como base. En Linux con Node v24.22.3 se ejecutó el inventario en la edición 71, en la 72 y tras abrir en la 72 un perfil creado por la 71. Los siete archivos de resultados comunes coincidieron byte a byte. La comparación incluye los SHA-256 de 16 archivos comunes del intérprete, rutas, aprendizaje y referencias. El código nuevo y el enrutador completo de chat quedan fuera de esa declaración de identidad.

## Qué significan las cifras

| Comprobación | IDs públicos | Registros distintos |
|---|---:|---:|
| Resuelve a una ficha con programa y responde a la consulta por su ID | 1.065 | 1.050 |
| Paridad de estado, salida o campos pedidos en las referencias históricas | 1.065 | 1.050 |
| Al menos dos respuestas diferentes fuera del ejemplo en la referencia base | 1.027 | 1.012 |
| Dos turnos de `/usa` y su control con el formato esperado | 1.063 | 1.048 |
| Mismos turnos con valores literales conservados | 875 | 860 |
| Efecto observado en una especialidad preexistente | 193 | 193 |
| Efecto observado en una cadena de dos programas | 966 | 958 |
| Unión de los dos criterios de composición | 981 | 973 |

Son pruebas de funcionamiento según contratos acotados en modelos locales. La paridad con una etiqueta archivada puede incluir un error anterior. El nombre de una ficha tampoco certifica competencia general sobre la disciplina.

- Las 1.065 etiquetas incluyen 625 generales y 440 inversas `IR`. Ocho registros comparten 23 etiquetas. Al comparar la representación y el descriptor ejecutable completos quedan 1.045 descriptores distintos. Cuatro consultas por título requieren elegir entre alternativas, en I-14, IV-24, VIII-14 y X-18.
- Se compararon 10.766 filas de `referencia.json` por destino único, con 10.688 pares distintos de registro y entrada. Las 56.320 filas de `contraste14.json.gz` para IR contienen siete pares ya presentes en el primer archivo. El conjunto combinado suma 67.001 pares distintos. Los resultados IR se contrastaron directamente con la copia de la edición 71, sin cargar el intérprete externo al que remite `validar14.mjs`.
- En tres familias se quitaron los nombres de entrada y salida preservando posición, tipos, límites y operaciones. Los 109 programas enteros dieron 70 estructuras, los 155 cálculos polinómicos dieron 144 y las 201 operaciones inversas dieron 81. Entre miembros de cada grupo se tradujeron entradas y salidas y se reejecutaron las referencias en ambas direcciones. Coincidieron 12.943 cruces. Es una medida parcial de reutilización, sensible al esquema de campos. Las demás familias requieren otro análisis.
- En el chat, `criterio26.mjs` detectó premisas inválidas en VII-21 y VII-38 que el intérprete de bajo nivel había aceptado. Además, el formateo convierte guiones bajos en espacios en 188 ID adicionales. Puede mejorar una etiqueta legible y también dañar código. En VI-12 se pierde el nombre `__init__`. El JSON del intérprete conserva el valor original.

## Aprendizaje y persistencia

1. La orden `/usa` se ensayó con los 1.065 IDs en un proceso de chat. Otro proceso con el mismo directorio personal recibió una segunda entrada. Un tercero usó esas mismas consultas con perfil limpio. Hubo 1.063 entradas distintas de la primera, con las excepciones IR-041 e IR-434. En las 1.065 filas, el segundo proceso respondió igual al control y no apareció `aprendizaje.json`. Ninguna ficha demostró adaptación persistente por uso en este protocolo. La función `run(id,x)` no recibe perfil.
2. El aprendizaje explícito `/reto` selecciona por acuerdo entre 333 programas enteros, con 109 correspondientes a IDs públicos. Para cada uno se enviaron nueve ejemplos de referencia bajo un nombre opaco y se reservaron dos entradas distintas. Se reabrió el perfil en otro proceso y se comparó `/predecir` con un perfil limpio. Se conservaron los 109 conjuntos. Se acertaron ambas reservas en 101. Los ocho restantes se abstuvieron por insuficientes confirmaciones. De los 101, en 86 variaron las dos salidas y solo 21 aislaron un único programa compatible. El cruce de ambos requisitos deja 15. Este procedimiento demuestra selección persistente de una regla preexistente. No permite atribuir aprendizaje independiente a cada candidato compatible.
3. En `/entrena` se probaron una recta, una cuadrática, una función con techo y un contador modular. Cada caso tuvo cinco entradas de ajuste y tres de comprobación. Las cuatro versiones con una comprobación alterada fueron rechazadas. Las cuatro válidas se conservaron y acertaron tres entradas adicionales por modelo en otro proceso. La traza de `deducir` usa IR-011, IR-410 e IR-026 para contrastar resultados. Los tres participan en la validación. El modelo queda en `leyes14`.
4. En la migración real de chat, `/predice72` recuperó las 12 salidas de esas leyes y `/plan72` las combinó con IR-146 en 12 de 12 casos. Se comprobó el valor intermedio, el cociente y resto finales, la confianza provisional y la abstención sin perfil. Las leyes guardadas permanecieron idénticas. También se recuperó una receta explícita de `/combina` mediante `/aplica`. Guardar una receta es memoria de instrucciones.

## Composición y límites

De las 68 especialidades adicionales, 67 usan el intérprete común y reproducen las 552 filas archivadas. R48 requiere otra vía. Se observaron 207 llamadas y al retirar cada paso la especialidad se abstuvo en al menos un ensayo. Al sustituir una respuesta por otra válida del mismo programa, 198 pasos cambiaron una decisión final. Cinco pasos usan variantes internas distintas del destino público, lo que deja 193 IDs públicos con efecto observado. Las variantes son `unit:III-10`, `unit:VI-19`, `unit:VI-28`, `unit:XIII-16` y `unit:XX-20`.

Para una cadena nueva se seleccionaron dos entradas distintas fuera del ejemplo con salidas aptas para un segundo programa y dos finales diferentes. Antes de ejecutar se eligió la primera pareja compatible por forma y oráculo. Se verificaron las trazas y los resultados en dos direcciones. Sustituir la salida del primer programa por la alternativa debía reproducir el otro resultado. Suprimir el segundo programa debía devolver un valor distinto del final. Se probaron 983 IDs y pasaron 966. En 17, el consumidor rechazó los saltos de línea. En 82 faltó una pareja admisible. Solo se ensayaron siete consumidores, con operaciones como sumar, medir texto y resumir vectores. El ensayo cubre conexión técnica y dependencia funcional. No mide la capacidad de elegir por sí mismo un plan útil entre dominios.

El planificador 72 recibió cada ID y sus entradas archivadas distintas del ejemplo. Resolvió los 8.859 casos válidos en esa contabilidad por ID y mantuvo pendientes 1.220 casos, incluidos diez con respuestas históricas incompatibles con el dominio. Esos diez corresponden a cero instancias en VII-20, desplazamientos fuera de página en VII-21 y esperas superiores a los ciclos totales en VII-38. En 35 decisiones parcialmente determinadas hace falta pasar `null` en los argumentos ausentes. Omitir la variable deja el plan pendiente. De las 983 cadenas, 964 superaron los controles en el planificador. Los límites de VII-21 y VII-38 explican la diferencia con el intérprete común.

Estas pruebas usan referencias conocidas y pruebas de desarrollo. Los ensayos de proceso y las repeticiones entre ediciones son controles. Quedan fuera de las campañas inéditas y de los recuentos de fuzzing.

## Archivos y reproducción

`habilidades.csv` permite filtrar por ID. `habilidades.jsonl` incluye índices desde cero para reconstruir los ensayos, candidatos de cada reto y controles de composición. Los campos vacíos indican ausencia de prueba. Los registros de especialidades, incidencias, núcleos, perfiles, comparaciones y planes llevan el prefijo `habilidades-`. Los perfiles usados son temporales. Los comandos siguientes parten de la raíz de `FRANKY-72` con ambas ediciones contiguas. Cada ejecución crea un directorio nuevo y no requiere red.

```bash
set -eu
trabajo="$(mktemp -d)"
node Laboratorio72/habilidades.mjs ../FRANKY-71 "$trabajo/base"
node Laboratorio72/habilidades.mjs . "$trabajo/transicion" ../FRANKY-71
node Laboratorio72/habilidades.mjs . "$trabajo/actual"
node Laboratorio72/habilidadesPlanes.mjs "$trabajo/actual"
node Laboratorio72/habilidadesComparar.mjs ../FRANKY-71 "$trabajo/base" "$trabajo/transicion" "$trabajo/actual"
printf '%s\n' "$trabajo/actual"
```

Con solo la edición 72 pueden ejecutarse el tercer inventario y la prueba de planes. En otra versión de Node puede cambiar la huella del resumen por su campo `node`. Para comparar ediciones conviene usar el mismo ejecutable en todas las corridas.

## Captura explícita de FRANKY 73

El [inventario ampliado](habilidades73.csv) añade a cada ID los resultados de [la prueba de captura](../validacion/capturas.json). Se repitió también la auditoría histórica sobre el motor final y se compararon los nueve archivos con la copia de la 72. La columna aprendizajePorUso describe la ejecución normal de /usa. La columna captura73 describe el registro voluntario de seis ejemplos. Las celdas en blanco indican que esa condición no se probó.

Se seleccionan fichas cuyo ejemplo tiene de uno a cuatro enteros y devuelve un entero. Se generan once entradas válidas distintas por ID, excluyendo el ejemplo y sus referencias de base. Una sesión de chat activa la captura y usa seis entradas. Un proceso distinto abre ese perfil y se le piden las cinco salidas de control. Se repiten las consultas en un tercer proceso con el perfil vacío. En este protocolo no se prestan programas entre tareas porque no se ha solicitado validar ninguna fuente con /control73.

De las 136 etiquetas elegibles se guardaron seis filas exactas en 134. VII-09 y VII-30 emiten una explicación adicional y el capturador solo acepta el contrato de dos líneas. Acertaron las cinco consultas 82 etiquetas. En 81 hubo dos o más resultados distintos, correspondientes a 80 registros únicos. La prueba mide si se puede inducir parte de la conducta numérica de una ficha. No evalúa el dominio que su título promete ni demuestra equivalencia fuera de las consultas probadas.

Para reconstruir el CSV desde la raíz de la 73 ejecuta `python3 Laboratorio73/inventario.py > "$salida/habilidades73.csv"`.
