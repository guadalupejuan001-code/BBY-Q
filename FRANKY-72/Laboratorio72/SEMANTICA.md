# Semántica de relatos en Genesis

El chat combina un grafo local con las rutas especializadas de FRANKY 71. Los turnos que el lector no reconoce devuelven `null` para que continúe la cascada. Los intercambios que ya resolvía el hilo 71 pueden aportar participantes al grafo sin sustituir la respuesta de ese hilo.

## Probar el chat

En `--chat`, una sesión de ejemplo admite estos turnos sucesivos.

```text
Itza dejó el sextante en la mesa.
Luno y Ena vieron que moví el sextante de la mesa al maletín.
¿Dónde cree Itza que está el sextante?
¿Dónde cree Ena que está el sextante?
¿Dónde estaba el sextante antes?
/evidencia72
/guardar72 viaje
/nuevo
/usar72 viaje
¿Dónde está el sextante?
```

La primera observación de Itza queda en la mesa. Luno y Ena presenciaron el traslado al maletín. Una persona sin evidencia propia queda sin ubicación conocida. `/guardar72` y `/usar72` dependen del perfil del chat. El módulo por sí solo vive en memoria y nunca escribe archivos. Los controles de pausa y limpieza vacían la sesión de lectura.

También se pueden comunicar hechos sin pasar por el analizador lingüístico. Los argumentos de estas órdenes son arreglos JSON.

```text
/hecho72 ["nube","causa","lluvia"]
/hecho72 ["lluvia","causa","charco"]
/escenario72 ["charco",{"presentes":["nube"]}]
/escenario72 ["charco",{"presentes":["nube"],"ausentes":["lluvia"]}]
/hecho72 ["Nara","en","muelle",{"tiempo":3,"perspectiva":"Luno"}]
/consulta72 ["Nara","en",null,{"tiempo":5,"perspectiva":"Luno"}]
```

El segundo escenario interrumpe el camino causal conocido. Que no se demuestre el charco deja abierta la posibilidad de otras causas. Solo `"cerrado":true` permite excluir una consecuencia si todas las causas registradas están excluidas. Cada escenario es transitorio.

## Contrato del módulo

`crearSemantica72()` en `codigo37/app/semantica72.mjs` crea una instancia independiente.

| Método | Efecto |
|---|---|
| `turno(texto, pausa=false)` | Respuesta o `null`. Una consulta reconocida conserva el detalle de su inferencia. |
| `hecho(s,r,o,opciones)` | Agrega un registro con identificador. Las opciones son `positivo`, `tiempo`, `perspectiva`, `corregir` y `fuente`. |
| `consulta(s,r,o=null,opciones)` | Busca un valor o contrasta una proposición. Admite un corte temporal y una perspectiva. |
| `predecir(evento,opciones)` | Propaga intervenciones `presentes` y `ausentes` mediante aristas suficientes. |
| `analogia(a,b,c,opciones)` | Busca un segundo par que conserve la relación directa o inversa del primero. |
| `detalle()` | Último resultado con estado, valor, texto, confianza orientativa, evidencia y pregunta. |
| `exportar()`, `cargar(datos)`, `borrar()` | Copia JSON de la historia, restauración validada y limpieza. |

Las claves de comparación ignoran mayúsculas y acentos vocálicos. Los valores devueltos se pasan a minúsculas y conservan las tildes. Cada historia admite 2.048 registros y etiquetas de hasta 120 unidades UTF-16. Los tiempos del grafo son enteros seguros. El predeterminado al registrar por API es 0. Consultar sin tiempo selecciona la última situación conocida.

Los estados `afirmado` y `refutado` llevan un booleano. `conocido` proporciona un valor. `desconocido`, `ambiguo` y `contradiccion` devuelven `null`. La negación explícita es diferente de no disponer de información. Una rectificación conserva el registro anterior para poder auditarlo.

## Alcance y límites

- `en`, `color`, `estado` y `titular` suponen un solo valor simultáneo por entidad y perspectiva. Las marcas de tiempo distintas permiten cambios. Para objetos multicolores o titulares concurrentes conviene usar una relación multivaluada propia.
- `antes`, `mayor`, `parte`, `es`, `causa` e `implica` admiten cadenas transitivas. La búsqueda en anchura conserva los enlaces del camino. La inversión de una relación estricta refuta el orden contrario. Estas reglas no bastan para interpretar excepciones, causalidad probabilística o correlación.
- El lector separa posesión, observación y creencia. Al narrar que alguien no vio un traslado con origen explícito y sin historial previo, se etiqueta como supuesto que conocía el origen. La respuesta pide confirmación. Un pronombre puede fallar si varias personas u objetos siguen activos.
- La gramática usa conjuntos de palabras funcionales, segmentación, vocabulario flexivo y controles anteriores. Algunas correcciones tipográficas se limitan a una omisión o transposición sin ambigüedad. Los nombres en posición nominal se protegen de correcciones. Hay colisiones posibles con palabras funcionales.
- El intérprete temporal usa minutos y presupone el mismo día. El de conexiones distingue serie y paralelo con condiciones suficientes para decidir parcialmente. La gramática de hipótesis y requisitos cubre construcciones sencillas. Las negaciones anidadas, la metáfora abierta, las creencias de segundo orden y los relatos extensos siguen siendo limitaciones.
- La confianza es una escala heurística. Los aciertos sobre plantillas, las analogías por aristas compartidas y la persistencia de un dato no prueban generalización lingüística abierta.

## Verificación de desarrollo

Desde la raíz de FRANKY-72 se puede ejecutar lo siguiente.

```sh
node --test Laboratorio72/semantica.test.mjs
node --test --test-name-pattern='desconocer lo que vio|sin sujeto' codigo37/pruebas/interpretar58.test.mjs
node Laboratorio71/segunda-reserva.mjs codigo37/app/reverse.mjs /tmp/segunda-desarrollo.json
node Laboratorio71/ciegas.mjs codigo37/app/reverse.mjs /tmp/ciegas-desarrollo.json
node Laboratorio72/fuzz.mjs /tmp/fuzz-desarrollo-72 130000 200311 conversacion
```

El último comando toma la cuota correspondiente a conversación de la campaña de trece familias. Debe usarse un directorio nuevo para iniciar otra corrida. Los lotes históricos están abiertos para depuración y tienen criterios de coincidencia textual. Se detectaron falsos positivos cuando una salida contenía ambos destinos o pedía una aclaración irrelevante. Las pruebas del módulo contrastan valores, referencias, evidencia y la recuperación en otro proceso. Los resultados de estas pruebas deben mantenerse separados de la evaluación final.

## Segundo corte

En el modo cerrado se usa el cierre mínimo del grafo causal. Una realimentación sin estímulo queda inactiva. Si solo se conocen las causas suficientes, pero puede haber entradas externas sin medir, usa `{cerrado:true,fuentesCompletas:false}`. El modo abierto por omisión conserva la incertidumbre. Las analogías buscan simultáneamente en el ejemplo y en el dominio de destino el camino común más corto con las mismas etiquetas y orientaciones, hasta cuatro pasos y 12.000 comparaciones. Cuando varios destinos compiten, se pide otra relación. Una coincidencia estructural no implica equivalencia de significado en cualquier dominio.
