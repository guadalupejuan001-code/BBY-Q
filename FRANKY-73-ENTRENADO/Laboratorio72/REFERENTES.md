# Referentes del relato

[Referentes](../codigo37/app/referentes72.mjs) reconstruye las relaciones de la ventana activa en cada consulta. Devuelve una hipótesis con evidencia, una pregunta de aclaración o el control al siguiente lector. El análisis no escribe en el perfil. Cada premisa citada conserva turno, número de frase y contenido original. Se puede inspeccionar la última inferencia de Genesis con `/evidencia72`.

## Cómo seguir un objeto

Prueba estas intervenciones en un hilo nuevo.

```text
La ficha está dentro del estuche. El estuche está en la bolsa.
Transporté la bolsa al comedor.
¿En qué habitación está la ficha?
/evidencia72
```

Para localizar la ficha en una habitación se recorren los dos contenedores y se consulta el destino de la bolsa. La ubicación inmediata de la ficha sigue siendo el estuche. Si el destino solo se describe como «otro lugar», el lector pregunta por la bolsa. Una extracción sin destino también retira la ubicación anterior.

## Dependencias entre datos

- El hablante y los sujetos con nombre mantienen separados el lugar de residencia, el de nacimiento y el de trabajo. Las expresiones de identidad en primera persona permiten preguntar por el propio nombre.
- El propietario y los modificadores delimitan a qué objeto se aplica un color, una forma o un material. La omisión del sustantivo puede recuperar la clase mencionada antes.
- El parentesco admite vínculos dirigidos y algunas composiciones de dos pasos. El género procede de un término familiar aplicado al sujeto. Una visita o un nombre propio por sí solos no demuestran un parentesco.
- Un número asignado identifica un objeto singular. Las cifras conservan ceros iniciales y los cardinales escritos se leen con el analizador numérico existente. Un dato introducido como anterior no desplaza el actual.
- Una convención puede relacionar un símbolo y su significado. En distribuciones cerradas de dos contenidos, una etiqueta y una restricción permiten descartar una alternativa. Si faltan vínculos, la secuencia de mención por sí sola no justifica la correspondencia.

## Límites

Las mayúsculas, las formas verbales y los artículos pueden admitir varias lecturas. El lugar exterior se estima por la estructura del relato, sin un catálogo que clasifique edificios, habitaciones o recipientes. La interpretación de negaciones, pronombres y coordinaciones complejas es parcial. Las preguntas que requieren información ausente pueden cederse a otros módulos. La confianza es orientativa.

La entrada admite hasta 24 frases de 1.200 caracteres, 64 segmentos, 40 palabras por segmento y 48 palabras de consulta. La búsqueda de ubicaciones se detiene ante ciclos y limita los recorridos a doce enlaces. Las comprobaciones del componente se ejecutan desde la raíz con `node --test Laboratorio72/referentes.test.mjs`.
