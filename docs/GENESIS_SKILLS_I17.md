# Genesis I.17 · Diálogos en español

Se eligen 30 objetivos del catálogo que solo tenían ejercicios. Diecinueve son sociales y comunicativos, siete corresponden a filosofía y comprensión humana, tres al lenguaje y uno a gestión del contexto. La evaluación cubre partes concretas de cada objetivo. El catálogo avanza de 227 a 257 objetivos con aprendizaje parcial y quedan 368 con ejercicios. El contador de dominio integral permanece en cero.

## Probar un diálogo

Con la semilla de I.17 activa, usa `./bbyq dialogo X` en el repositorio o `python3 -IB BBYQ.pyz dialogo X` en la distribución. Los ejemplos siguientes son mensajes separados.

```text
Me siento frustrado por el proyecto.
Solo quiero que me escuches.
Corrijo, quiero un consejo.
/nuevo
Primero hablamos de la entrega y después de la reunión.
Volvamos al segundo tema.
Corrijo, volvamos al primer tema.
/salir
```

Al leer la primera intervención, BBY Q pide que se concrete el apoyo. La segunda completa la idea y la tercera reemplaza la petición conservando la vivencia. Las preguntas de aclaración se redactaron para las formas del curso. Las respuestas completas se producen ejecutando el programa que se indujo de los ejemplos.

Cuando la pregunta abierta solo admite un campo de vocabulario conocido se permite una respuesta breve como «un consejo». Este atajo se limita a una pregunta activa y a una sola interpretación posible. Se admiten dos mensajes con «y» o «pero» cuando tienen una separación inequívoca. En campos numéricos se reconocen también los números escritos en español del cero al noventa y nueve. La comparación literal trata expresiones como «el mismo cine» y «el cine» como equivalentes. Estas normalizaciones son auxiliares programados.

### Comandos

```sh
./bbyq dialogos
./bbyq entender 'Estoy alegre y solo quiero que me escuches.'
./bbyq escuchar negociar 'Tengo hasta 25 minutos para practicar. Necesitan un mínimo de 40 minutos.'
./bbyq conversar X 'El aviso indica Puebla.'
./bbyq conversar X 'Luz cree que la reunión es en Mérida.'
./bbyq nuevo-tema X
./bbyq escuchar-archivo empatia ejemplos.json
./bbyq aprender-dialogo leccion.json
```

`entender` busca entre todas las reglas sin escribir en una sesión. `escuchar` limita la consulta a un nombre. `escuchar-archivo` admite entre 1 y 256 entradas. Cada una es un texto o una lista de turnos. El resultado por entrada es el texto calculado o null si falta una lectura única.

`conversar` guarda el contexto por sesión. En el diálogo interactivo también se puede escribir directamente o usar `/entender`. El comando `/nuevo` cierra el contexto activo y mantiene el historial. Un tema completo solo se reabre mediante una corrección explícita. Escribe «Corrijo» y la frase entera que sustituye el dato. Los cambios se registran con la marca de entrenamiento desactivada. El perfil local contiene texto legible. Los mensajes de usuario quedan excluidos de la distribución y del ajuste automático.

## Qué se aprende

Cada caso de entrenamiento presenta varios turnos, con fragmentos anotados, y una respuesta segmentada. El anfitrión obtiene las palabras de anclaje y las posiciones de los campos en cada construcción. Propone operaciones de copia, selección de referentes, correspondencia de vocabulario, comparación, igualdad y aritmética. XI compara cada hipótesis candidata con la columna de respuestas observadas y exige una coincidencia única. Cuando la columna es constante se conserva su literal.

Cada instantánea limpia guarda instrucciones y tablas de símbolos. El registro contiene la gramática, los literales de salida y la descripción. El instructor se excluye de BBYQ.pyz. La selección del tema se basa en las reglas aprendidas. El tratamiento de separadores, el control de campos obligatorios, la política para corregir o pedir aclaraciones, la validación horaria y la conservación de sesiones están programados.

Cada uno de los 30 modelos se ajusta con 36 diálogos sintéticos y diez construcciones. En el examen se combinan de otra forma y se cambian los datos. En transferencia se invierte el orden de los turnos y la mitad de los casos incluye un dato provisional y una corrección explícita. Son 24 y 48 casos distintos por modelo. Después de guardar se abre de nuevo el grafo y se exigen las mismas 2.160 respuestas. El verificador también exige resolución automática de los 3.240 diálogos sin indicar la habilidad, ausencia de entradas repetidas y preservación exacta de los 3.561 registros anteriores.

## Enseñanza privada

El JSON contiene `name`, `domain`, `rights`, `train`, `exam` y `transfer`. La procedencia requiere `origin`, `license` y `approved`. Usa únicamente material propio o autorizado. Una fila de entrenamiento tiene la forma siguiente.

```json
[
  [
    ["El grupo es Aurora", {"grupo":"Aurora"}],
    ["Necesitamos una mesa", {"recurso":"una mesa"}]
  ],
  ["Para ", "Aurora", " hace falta ", "una mesa", "."]
]
```

En el examen y en transferencia se retiran las anotaciones. Cada fila contiene los mensajes de entrada y la respuesta completa.

```json
[["Necesitamos una silla","El grupo es Roble"],"Para Roble hace falta una silla."]
```

Elige de 12 a 128 demostraciones, de 2 a 4 turnos por demostración y hasta 8 campos. Cada construcción requiere un mínimo de 3 ejemplos con variación en sus campos. Los nombres de campo se mantienen entre ejemplos. Los anclajes de texto separan los fragmentos. Usa de 12 a 256 casos distintos en cada examen. La mitad o más de cada conjunto debe producir respuestas distintas de las anteriores. El nombre de modelo debe estar libre. Las lecciones privadas no otorgan crédito en el catálogo.

## Límites

- Se admiten hasta 8 cláusulas de 48 palabras, campos de hasta 12 palabras o enteros de 0 a 99.999. Las horas de la práctica de conflicto están limitadas al intervalo de 0 a 23.
- Las entradas usan español controlado y vocabulario acotado. Las expresiones nuevas pueden provocar abstención o una interpretación superficial. Una coincidencia sintáctica puede contener una afirmación falsa.
- Se trabaja con sentimientos, preferencias y hechos declarados. Las respuestas son propuestas para confirmar con la persona. Quedan fuera la inferencia fiable de estados internos, el diagnóstico y la comprensión general del lenguaje.
- El material sintético sirve para probar composición y transferencia dentro de esas construcciones. No se ha realizado una evaluación con una muestra de personas.
