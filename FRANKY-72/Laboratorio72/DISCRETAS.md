# Inducción de señales discretas

Al abrir el quinto examen se encontró un fallo anterior al cambio de coordenadas. Las siete familias sin aciertos dejaban el origen sin una regla seleccionada. Desplazar una entrada o pedir más etiquetas en la misma zona no bastaba para describir cómo se combinaban las señales.

## Cómo se construye una hipótesis

[El inductor](../codigo37/app/induccion72.mjs) conserva las búsquedas anteriores. Cuando no devuelven candidatos, [la búsqueda discreta](../codigo37/app/discretas72.mjs) genera columnas a partir de la entrada. Prueba cocientes, restos, distancia a una fase y alternancia por bloques, con desplazamientos y algunos cambios de escala y frecuencia. No recibe el nombre del dominio. Separa los dos extremos de la tabla antes de ajustar parámetros.

1. Para una ley `y = a·u + b·v + c`, resta la primera fila y elige otra con salida distinta. Elimina la dirección de `y` en cada columna restada. Las dos columnas buscadas tienen entonces proyecciones proporcionales. El máximo común divisor y una convención de signo permiten agruparlas. Para una pareja que comparte firma se resuelve el sistema de dos ecuaciones y se recupera la constante.
2. Si eso no basta, intenta dividir las filas en una fase y su complemento. Cada rama debe tener variación observada y suficiente margen para estimar sus parámetros.
3. También se buscan envolventes y distancias entre dos señales. Para sostener una envolvente, cada lado debe explicar varias filas por sí mismo.
4. Una propuesta debe reproducir todas las filas, incluidos ambos extremos. Se guardan las de menor coste dentro de la vía que obtuvo candidatos. Los extremos pueden descartar o seleccionar propuestas y por ello forman parte del desarrollo.
5. Si no aparecen propuestas se prueban [tablas con direcciones transformadas](INDICES.md). La transferencia puede aprovechar observaciones de dos dominios cuando ninguno cubre por sí solo una vuelta completa.

## Qué límites importan

Esta vía exige al menos 24 entradas distintas, hasta 256 en la interfaz, con magnitudes de salida de hasta cien millones. El módulo básico se limita a 16. El ajuste lineal de las columnas usa coeficientes enteros de magnitud máxima 1.024. Se retienen doce representantes por firma y se examinan hasta 8.192 parejas. Una búsqueda truncada puede perder soluciones. Si se acumulan más de 24 fórmulas mínimas se descarta esa vía. Se limita la confianza de los modelos exploratorios al 35 %. Es un tope heurístico y no una probabilidad calibrada.

Leyes distintas pueden coincidir sobre todas las observaciones. Hay que comprobar la cobertura y los errores con origen equivocado, y separar el resultado de inferir con el destino solo. Si una ley ordinaria ya explica los datos, las búsquedas de último recurso pueden no activarse.

## Reproducción

Desde la carpeta FRANKY-72 ejecuta estas pruebas con Node 24.

```bash
node --test Laboratorio72/discretas.test.mjs Laboratorio72/indices.test.mjs
node Laboratorio72/variantes6.mjs > variantes.json
base=$(node Laboratorio72/repetir-corte.mjs --quinto --original --restaurar)
node Laboratorio72/diagnostico6.mjs "$base/codigo37/app/induccion72.mjs" > origen-A.json
node Laboratorio72/diagnostico6.mjs > origen-B.json
```

Los [pares de validación](../Pruebas72/validacion/variantes6.json) se generaron a partir de las hipótesis de desarrollo. Incluyen cambios de signo y escala, huecos, pruebas lejanas, un origen distractor y una señal adicional ajena a la gramática. El diagnóstico usa el [quinto examen retirado](../Pruebas72/corte5/transferencia/) y permite revisar [A](../Pruebas72/regresion/origen-A.json) y [B](../Pruebas72/regresion/origen-B.json) por grupo. Los tiempos de diagnóstico se imprimen por separado. Solo el sexto examen se diseñó después de congelar esta revisión.
