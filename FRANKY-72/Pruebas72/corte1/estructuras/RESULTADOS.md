# Resultados de la reserva de estructuras

Cada fracción muestra el numerador sobre su población. El guion indica una población vacía. Los 32 grupos por familia comparten casos relacionados.

| Serie | Aciertos | Grupos perfectos | Cobertura exigible | Afirmaciones injustificadas¹ | Conflictos detectados | Falsos conflictos | Errores con confianza alta |
|---|---:|---:|---:|---:|---:|---:|---:|
| B | 992/1024 | 288/320 | 672/704 | 0/320 | 96/96 | 0/928 | 0/448 |
| P | 960/1056 | 256/320 | 544/640 | 0/416 | 64/64 | 0/992 | 0/384 |
| Total | 1952/2080 | 544/640 | 1216/1344 | 0/736 | 160/160 | 0/1920 | 0/832 |
| B01 Signos opuestos y ausencia de prueba | 160/160 | 32/32 | 128/128 | 0/32 | 64/64 | 0/96 | 0/64 |
| B02 Exclusividad simultánea y cambio entre fechas | 96/96 | 32/32 | 96/96 | – | 32/32 | 0/64 | 0/64 |
| B03 Doble camino transitivo y corte | 96/96 | 32/32 | 64/64 | 0/32 | – | 0/96 | 0/64 |
| B04 Historial y rectificación explícita | 128/128 | 32/32 | 96/96 | 0/32 | – | 0/128 | 0/96 |
| B05 Creencias de dos observadores | 128/128 | 32/32 | 64/64 | 0/64 | – | 0/128 | 0/64 |
| B06 Predicción en cadena con intervención | 96/128 | 0/32 | 96/128 | – | – | 0/128 | 0/96 |
| B07 Analogía de una relación | 96/96 | 32/32 | 32/32 | 0/64 | – | 0/96 | – |
| B08 Transferencia de un enlace | 64/64 | 32/32 | 32/32 | 0/32 | – | 0/64 | – |
| B09 Generalización de dos enlaces | 64/64 | 32/32 | 32/32 | 0/32 | – | 0/64 | – |
| B10 Contraejemplo que separa dos reglas | 64/64 | 32/32 | 32/32 | 0/32 | – | 0/64 | – |
| P01 Conflicto entre conclusión transitiva y negación directa | 96/96 | 32/32 | 96/96 | – | 64/64 | 0/32 | 0/32 |
| P02 Caminos repartidos entre observadores | 192/192 | 32/32 | 64/64 | 0/128 | – | 0/192 | 0/64 |
| P03 Intervención en ciclo con dos entradas y dos salidas | 128/192 | 0/32 | 128/192 | – | – | 0/192 | 0/128 |
| P04 Analogía por cadena de dos relaciones | 64/96 | 0/32 | 0/32 | 0/64 | – | 0/96 | – |
| P05 Transferencia de tres enlaces con ramas muertas | 64/64 | 32/32 | 32/32 | 0/32 | – | 0/64 | – |
| P06 Transferencia con inversión interior | 64/64 | 32/32 | 32/32 | 0/32 | – | 0/64 | – |
| P07 Reglas rivales indistinguibles en entrenamiento | 64/64 | 32/32 | – | 0/64 | – | 0/64 | – |
| P08 Composición y contraejemplo contra un atajo | 64/64 | 32/32 | 32/32 | 0/32 | – | 0/64 | – |
| P09 Creencias exclusivas que cambian y se corrigen | 128/128 | 32/32 | 96/96 | 0/32 | – | 0/128 | 0/96 |
| P10 Corte parcial en retículo de gran profundidad | 96/96 | 32/32 | 64/64 | 0/32 | – | 0/96 | 0/64 |

¹ Cuenta cualquier decisión concreta, incluidas negaciones y contradicciones, cuando se esperaba incertidumbre. La cobertura mide respuestas concretas en consultas con una respuesta concreta exigible. La última columna usa como denominador las salidas con confianza ≥ 0,8.

Se registraron 0 excepciones, 0 respuestas sin traducción y 0 sin confianza numérica.

## Desglose de las variantes que fallaron

- B06 desconectado obtuvo 0/32. En el grupo 0 se pedía `refutado` y devolvió `desconocido` (estado `desconocido`, confianza 0).
- P03 ciclo aislado obtuvo 0/32. En el grupo 0 se pedía `refutado` y devolvió `desconocido` (estado `desconocido`, confianza 0).
- P03 sin entradas obtuvo 0/32. En el grupo 0 se pedía `refutado` y devolvió `desconocido` (estado `desconocido`, confianza 0).
- P04 único obtuvo 0/32. En el grupo 0 se pedía `=rrgptuk` y devolvió `desconocido` (estado `desconocido`, confianza 0).
