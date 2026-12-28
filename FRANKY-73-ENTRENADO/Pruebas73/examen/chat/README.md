# Conversación cotidiana

Examen independiente de caja negra para A (54a7ee3) y B (a1602bc). Se escribieron 24 pares nuevos, sin consultar la implementación ni evaluaciones anteriores. Cada par contiene dos historias con respuestas correctas distintas. Las seis familias contienen cuatro pares cada una. En historias.mjs cada lista interior da las dos versiones de un turno. Las cadenas sueltas son comunes a ambas historias. En oraculos.mjs, cada fila enumera en orden los patrones aceptables de «a» y «b».

## Reproducción

Con Node 24 y ambas copias del proyecto, sitúese en esta carpeta de B. Defina ORIGEN con la ruta absoluta a la raíz de A. Para comprobar las salidas archivadas bastan los dos primeros pasos. Los siguientes vuelven a generar y verificar los resultados en la misma carpeta.

```sh
sha256sum -c SELLO.sha256
sha256sum -c RESULTADOS.sha256
node ejecutar.mjs B
node ejecutar.mjs A "$ORIGEN/codigo37/app/reverse.mjs"
node comparar.mjs
sha256sum -c RESULTADOS.sha256
```

La huella SHA-256 de SELLO.sha256 comunicada antes de ejecutar fue `205734e39fbfd9824ee25452002624fd8f1ffe200f419d97aeae70d1a7ae895d`. El lanzador de B se usa con ambos motores. Ejecuta las historias en orden, con directorio personal temporal, reinicio entre historias y lotes de hasta 40, uno a la vez. A.json y B.json conservan las respuestas de todos los turnos. Para repetir solo el análisis basta con ejecutar `node comparar.mjs` con esos dos archivos. Las huellas de resultados verifican identidad byte por byte y pueden variar si el motor cambia de redacción entre ejecuciones.

## Criterio fijado antes de la prueba

Se puntúa solo el último turno. Un acierto exige que la respuesta breve incluya el valor correcto como palabra o frase independiente y excluya el valor rival. Se normalizan mayúsculas, puntuación y acentos, con tratamiento especial para distinguir la bebida «té» del pronombre «te». Se descartan preguntas, expresiones de negación, duda, evasión o mera mención contempladas en comparar.mjs, y respuestas de más de 19 palabras. El límite se aplica en la evaluación sin pedir al sistema un formato concreto. Un par completo exige dos aciertos en el mismo motor. Cada fallo queda registrado con el primer motivo aplicable. Los archivos fallosA.json y fallosB.json permiten cotejar las respuestas con sus patrones. comparacion.json contiene los dos textos finales por historia y los cambios por historia y por par.

## Resultado automático

| Familia | A de 8 | B de 8 | Pares A de 4 | Pares B de 4 |
|---|---:|---:|---:|---:|
| Cotidiano | 6 | 6 | 3 | 3 |
| Elipsis | 2 | 1 | 1 | 0 |
| Cambio | 3 | 3 | 1 | 1 |
| Pedido implícito | 0 | 0 | 0 | 0 |
| Vocabulario inventado | 0 | 0 | 0 | 0 |
| Ambigüedad | 1 | 1 | 0 | 0 |
| **Total** | **12/48** | **11/48** | **5/24** | **4/24** |

Las dos versiones acertaron 11 historias y fallaron 36 con el criterio sellado. B ganó cero y perdió una, 05b. En pares, cuatro se resolvieron en ambas, 19 quedaron incompletos en ambas y solo el 05 pasó de completo a incompleto.

## Revisión manual sin modificar notas

Se leyeron las 96 respuestas finales. Solo cambiaron cuatro textos entre A y B.

| Caso | A | B | Interpretación |
|---|---|---|---|
| 03a | Declara que faltan datos | «Por el contexto, Sofía.» | Falso negativo de B |
| 03b | Declara que faltan datos | «Por el contexto, Raúl.» | Falso negativo de B |
| 05b | «violín.» | Pide escoger entre piano y violín | Retroceso real ante «¿Y él?» después de preguntar por Clara |
| 18a | Declara que faltan datos | «Por el contexto, ocho.» | Falso negativo de B |

La exclusión de la palabra «contexto» interpreta tres respuestas útiles de B como evasivas. La lectura humana detecta por tanto tres mejoras y un retroceso entre los textos distintos. El cambio de signo frente al cómputo automático impide tomar la puntuación por sí sola como evidencia de deterioro. Se mantiene intacta la evaluación sellada.

No observé falsos positivos claros ni otros falsos negativos inequívocos. En 19b, «campaña» por sí sola es un fragmento de «tiendas de campaña». En 22b, ambos sistemas preguntan «¿Qué material corresponde a “banco”, madera o cocina?» y dejan la respuesta sin resolver. Los aciertos aislados de 09b y 23b requieren cautela. En 09, ambos sistemas responden «Verde» incluso después del repintado. En 23 no recuperan el color del animal. El acierto en una variante no demuestra que se haya resuelto el contraste.

## Alcance

Son 24 situaciones diseñadas a mano con dos variantes relacionadas, una ejecución por versión y un único revisor. Miden recuperación y uso del contexto en los turnos finales, sin medir fluidez global, calidad de los turnos anteriores o repetibilidad. Las diferencias de redacción pueden afectar a los patrones léxicos. En particular, los resultados de peticiones implícitas, cambios o ambigüedad solo caracterizan estos ejemplos. No cabe estimar a partir de ellos el rendimiento en conversaciones reales de toda clase.
