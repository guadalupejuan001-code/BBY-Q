# Conversación cotidiana en Genesis

El lector trabaja en la misma historia que `crearSemantica72`. La pausa, el veto de registro, los filtros de privacidad y el reinicio se aplican antes del análisis. Las preguntas leen hechos de la sesión. El historial puede inspeccionarse con `/evidencia72` en el chat o con `detalle()` en el módulo.

## Ejemplos

| Premisas | Consulta | Respuesta |
| --- | --- | --- |
| El ferry sale a las once y cuarto de la noche. El trayecto dura una hora y media. | ¿A qué hora llega el ferry? | 0:45 (+1 d). |
| Compré una revista. Se la presté a Lia. Ella me la devolvió. | ¿Quién la tenía antes? | Lia. |
| La capital de Nidia es Taro. Jieve es la capital de Ulmo. Voy a Nidia. | ¿Cuál es la capital de ese país? | Taro. |
| Luz es mi madre. Berta es hermana de Luz. | ¿Qué parentesco tiene Berta conmigo? | Tía. |

## Decisiones y límites

- `semtiempo72.mjs` reconoce las horas antes de interpretar un complemento como destino. Distingue el inicio, el fin, la duración y la hora actual. Una duración genérica se asocia al único servicio con salida conocida. Para calcular un plazo, `semreglas72.mjs` presupone el mismo día. Al calcular una llegada se cuentan los días transcurridos. Una espera con dos horas puede heredar la parte del día de la primera. Los días de la semana se calculan respecto al día declarado. Las citas abreviadas pueden recuperar un complemento previo único.
- `semobjetos72.mjs` distingue adquisición, transferencia y devolución. Un préstamo cambia la posesión y conserva la titularidad. La interpretación del pronombre usa el objeto activo y puede fallar con varios candidatos. Se pueden consultar los elementos que quedan tras una retirada de una enumeración. Se presupone que la enumeración era completa y que no había unidades indistinguibles. El descarte por sí solo no prueba una elección.
- `semvinculos72.mjs` liga preferencias a la persona y a la clase, compone algunos parentescos y ordena comparaciones por magnitud. Un ciclo interrumpe la inferencia del extremo. Las comparaciones de la misma magnitud presuponen un grupo común. Los atributos nominales requieren una declaración con nombre propio y un referente para cada consulta. Las consultas sobre países usan únicamente datos presentados en la historia.
- `semrumbo72.mjs` utiliza una brújula convencional con pasos de 45 grados y toma los giros desde el punto de vista del observador. Una indicación lateral simple se interpreta como un cuarto de vuelta. Las rutas condicionales y los cambios de sistema de referencia requieren otras reglas.

Las relaciones `dia`, `semana`, `hora fin` y `orientacion` tienen un valor simultáneo por sujeto y perspectiva. Los informes incompatibles en el mismo instante requieren aclaración. Los detectores lingüísticos siguen siendo parciales. Una inferencia puede fallar por un verbo ambiguo, una omisión o un cambio de tema.

## Reproducción de desarrollo

Desde FRANKY-72, con Node.js, pueden ejecutarse los controles siguientes.

```sh
node --test Laboratorio72/{cotidiano,semantica,lector,discurso,integracion}.test.mjs
node --test --test-name-pattern='desconocer lo que vio|sin sujeto' codigo37/pruebas/interpretar58.test.mjs
```

Las pruebas nuevas restauran una copia JSON para cada consulta, comparan los hechos citados y verifican que las preguntas conservan la historia. Los tres cortes retirados se consultaron durante el desarrollo. Sus repeticiones son controles de regresión sobre diálogos conocidos.
