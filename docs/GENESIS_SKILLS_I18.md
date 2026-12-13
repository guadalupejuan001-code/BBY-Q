# Genesis I.18 · Contrastar información

BBY Q aprende 30 criterios con ejemplos supervisados. Cada criterio recibe una observación estructurada, devuelve una conclusión e identifica qué datos bastaron para alcanzarla. Si los datos incompletos todavía permiten respuestas distintas, pide una aclaración. En la distribución Linux puedes sustituir `./bbyq` por `python3 -IB BBYQ.pyz`.

## Un caso en varios turnos

```bash
./bbyq criterios
./bbyq revisar X respaldo '{"tema":"sede","tema_fuente":"sede","afirmacion":"Lima","fuente_vigente":true}'
./bbyq completar X '{"dato":"Quito"}'
./bbyq rectificar-dato X '{"dato":"Lima"}'
./bbyq evaluar respaldo '{"fuente_vigente":false}'
```

El primer caso pide el dato de la fuente. Con Quito se obtiene `contradicha` y al rectificar aparece `respaldada`. La última consulta se resuelve por separado. Una fuente sin vigencia deja la afirmación sin respaldo, independientemente de los demás campos. La respuesta incluye un conjunto mínimo de campos suficientes según el árbol aprendido. Puede haber otros conjuntos del mismo tamaño.

En la conversación interactiva usa `/criterios`, `/revisar NOMBRE JSON`, `/completar JSON`, `/rectificar-dato JSON` y `/evaluar NOMBRE JSON`. Un caso queda activo para completar o rectificar mientras el último intercambio de la sesión sea esa revisión. Se pueden intercalar notas. Un nuevo `revisar` comienza otro caso. Los mensajes pertenecen al perfil local y no entrenan los criterios. `evaluar-archivo NOMBRE ARCHIVO` admite un arreglo de 1 a 256 consultas JSON.

## Comparar fuentes

```bash
./bbyq comprobar 'Comprueba si la sede es Lima. Según Ana, la sede es Lima. Según Ivo, la sede es Quito.'
```

En esta notación breve cada nombre declara un origen primario, vigente y rastreable. Usa una sola propiedad con un valor posible para el mismo instante. Escribe el tema de la misma manera en cada frase. La pregunta también se reconoce en el modo interactivo y con `entender`. Se compara texto normalizado en minúsculas, con los acentos. Los nombres de lugares, las fechas y las afirmaciones no se verifican en Internet.

Para indicar fuentes retiradas, referencias indirectas o un mínimo de corroboración propio, usa `cotejar-archivo ARCHIVO` con un objeto como este, o `cotejar JSON`.

```json
{
  "tema":"la sede",
  "afirmacion":"Lima",
  "minimo":2,
  "fuentes":[
    {"autor":"Luz","origen":"Luz","tema":"la sede","dato":"Lima","rastreable":true,"retirada":false},
    {"autor":"Eco","origen":"Luz","tema":"la sede","dato":"Lima","rastreable":true,"retirada":false},
    {"autor":"Ivo","origen":"Ivo","tema":"la sede","dato":"Quito","rastreable":true,"retirada":true}
  ]
}
```

Se encadenan tres modelos. `fuentes` identifica procedencia, `respaldo` compara cada dato y `sintesis` combina los votos con el mínimo indicado. En el ejemplo solo hay un origen válido y el resultado es `insuficiente`. Se admiten hasta 64 registros y un umbral de 1 a 64. Las repeticiones de un origen cuentan una vez. Un origen que declara valores incompatibles para el mismo tema queda fuera del cómputo y aparece en `excluded_conflicts`. Si se alcanzan ambos umbrales se devuelve `conflicto`. Diferentes nombres de origen no garantizan independencia real. Varias fuentes que contradicen una afirmación pueden proponer distintos valores alternativos.

## Enseñar un criterio privado

Usa `./bbyq aprender-criterio leccion.json`. El objeto de la lección contiene exactamente `name`, `domain`, `rights`, `fields`, `train`, `exam` y `transfer`. El nombre debe estar disponible. La descripción tiene un máximo de 96 caracteres. La procedencia debe indicar material propio o autorizado, por ejemplo `{"origin":"taller","license":"own-synthetic","approved":true}`.

- `fields` asocia entre 2 y 8 columnas con su tipo. `numero` admite enteros de 0 a 1.000.000, hasta cuatro columnas. `texto` admite hasta 96 caracteres imprimibles. `marca` admite valores booleanos. `null` o una columna omitida representan un dato desconocido durante la consulta.
- Cada partición contiene entre 12 y 256 pares de observación completa y etiqueta, por ejemplo `[{"puntos":16,"minimo":13,"visible":true},"aceptar"]`. El ajuste exige de 2 a 8 clases. Usa identificadores de hasta 80 caracteres con letras ASCII, números, guiones y guiones bajos para columnas, etiquetas y nombre de la lección.
- Las observaciones deben variar. No se admiten ejemplos repetidos dentro de una partición ni entre particiones. El examen y la transferencia deben recorrer todas las hojas y coincidir exactamente con sus referencias. Solo se guarda la regla que supere ambas pruebas. Los criterios privados no añaden objetivos al catálogo.

## Qué se aprende y qué se programó

[El aprendiz](../integration/genesis_skills/evidence_i18.py) recibe los campos tipados, los ejemplos de ajuste y las etiquetas. Genera candidatos de igualdad, orden, suma, margen y comparación de dos sumas. El árbol se busca por número creciente de decisiones internas, con un máximo de siete. Cada hoja requiere al menos dos observaciones. Se descartan las particiones que no separan los ejemplos. Si dos predicados producen la misma partición en una rama se retiene el primero según el orden del generador. Las opciones viables se comparan en [XI](../ai/xi/genesis_skills/evidence_i18.xi) por pureza de Gini con aritmética entera. La búsqueda se detiene si requiere más de 60.000 subproblemas.

El estado persistente contiene las condiciones y las hojas. Al consultar, XI evalúa las rutas compatibles. Si falta una columna se mantienen abiertas ambas ramas de esa comparación. La política de aclaración es conservadora. En casos con restricciones relacionadas puede pedir más información de la estrictamente necesaria. El anfitrión determina qué campos descartan todas las hojas con otra etiqueta. El certificado se refiere al modelo aprendido y no constituye una prueba sobre el mundo real.

La lectura de la notación breve, el recuento por origen y la conexión de los tres modelos son operaciones programadas. También se amplió la entrada de I.17 con una normalización explícita de peticiones de escucha como «Ando cansado, ¿me oyes un rato?». Esta mejora reutiliza la habilidad de empatía existente y queda fuera de las 30 incorporaciones.

## Evidencia

El [curso sintético](../integration/genesis_skills/verify_course_i18.py) cubre 30 objetivos que solo tenían ejercicios. Cada uno usa 144 demostraciones, 48 casos de examen y 96 de transferencia. El [verificador](../integration/genesis_skills/verify_evidence_i18.py) comprueba la ausencia inicial de esos criterios, su reapertura, la suficiencia de los campos informados y la retención de los 3.681 registros anteriores. El programa distribuido excluye al instructor y las soluciones de referencia.

El catálogo pasa de 257 a 287 objetivos con aprendizaje parcial sobre 625. Otros 338 conservan solo ejercicios. El dominio integral sigue sin demostrarse. El alcance se limita a problemas estructurados y vocabulario acotado.
