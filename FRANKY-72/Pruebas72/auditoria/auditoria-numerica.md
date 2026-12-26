# Auditoría del aprendizaje numérico de FRANKY 71

Revisión 7a4e7c4516211caddbcf887c3dcb3ff615e9c6c4, directorio FRANKY-71. El guion de diagnóstico se ejecuta desde ese directorio independiente de cualquier perfil. La evaluación es de desarrollo porque se estudiaron las pruebas publicadas.

## Qué significa el resultado histórico

La implementación de `codigo37/app/laboratorio71.mjs` genera un banco finito de 775 hipótesis. El coeficiente multiplicativo va de −5 a 5, el independiente de −12 a 12. Las formas admitidas son una recta, un cuadrado escalado y desplazado verticalmente y un valor absoluto escalado y desplazado verticalmente. La búsqueda elimina los modelos que no encajan exactamente con todas las observaciones. Cada ronda nueva se selecciona por el número de ronda módulo 1.100.

En el periodo completo se verificaron 850 rondas, pero solo 775 fórmulas eran distintas. Los 250 rechazos correspondieron a las cúbicas no constantes. Se observaron exactamente tres recorridos de entradas.

| Entradas consultadas en orden | Rondas |
|---|---:|
| −10, 1, 0, 3, −23, 21 | 600 |
| −10, 0, 3, −23, 21 | 250 |
| −10 | 250 |

Las semejanzas entre el banco de generación y el de búsqueda explican por qué la tasa de patrones conocidos carece de poder predictivo fuera de esta familia. El historial de las últimas doce rondas queda en `bitacora71`. El contador se conserva aunque las observaciones más antiguas desaparezcan.

En `Laboratorio71/limites.mjs` el criterio acepta el rechazo de todas las hipótesis o el acierto exacto. Al descomponer los resultados sobre los mismos 10.000 sensores se obtuvo lo siguiente.

* Anomalía móvil. Se midió justo la posición alterada en 1.380 casos. En los 1.380 el banco quedó vacío. Ninguna de las 10.000 posiciones recibió su predicción correcta. Las 8.620 restantes produjeron una predicción incorrecta. El criterio no exige localizar la anomalía ni separar una excepción de un cambio de régimen.
* Extrapolación a 100. El salto empieza después de un umbral de 25 a 84. Ninguna consulta del investigador alcanza el área de cambio. Las 10.000 predicciones prolongaron la recta previa y fallaron. La función previa y la alterada coinciden en todos los puntos observados. Una evaluación de adaptación debe excluir el primer cambio impredecible y estudiar los pasos posteriores una vez conocida la discrepancia.

## Interferencias y persistencia

`reverse.mjs` consulta a `hilo71` antes del lenguaje y las capacidades de 69. La instrucción «Investiga esta máquina» habilita una selección entre las mismas 775 reglas finitas. Un turno con mediciones fuera de esa familia obtiene un rechazo, aunque otro motor interno sepa ajustarlas.

Se contrastaron por separado las interfaces `hilo71`, `crearInduccion69` e `inferir59` con siete observaciones de cada una de ocho funciones, desde x = 0 hasta x = 6. Los motores 59 y 69 recuperaron 7x + 1, x² − 2x + 4, 3^x, x³ − 3 y |x − 3|. La máquina 71 rechazó las cinco. Ninguno de los tres recuperó la saturación en 4, la alternancia de paridad o el cambio de suma a multiplicación de la muestra. Esta comprobación mide componentes, sin atribuir al chat completo el éxito de una interfaz que podría quedar oculta.

* El ajuste en `inducir69.mjs` admite hasta 16 pares. `cruce69.mjs` conserva como máximo ocho reglas nombradas por hilo. Las anclas desaparecen al reiniciar el proceso o limpiar el hilo.
* `estudio59.mjs` acepta hasta 24 pares de ajuste por regla, requiere controles independientes para guardar y puede retirar o suspender reglas con fallos. `transferir60.mjs` explora pares de reglas activas, consulta recorridos invalidados y desambigua pidiendo nuevos datos.
* `hilo71.mjs` acepta hasta 128 mediciones de la máquina y guarda mediante `/guardar71` el modelo y la justificación textual. No conserva necesariamente los pares como estructura de ajuste reutilizable en otro motor. Tampoco se comparten automáticamente con `aprendiz59`.

## Criterios propuestos para la comparación

Separar cinco resultados. El recuerdo de datos registrados, la predicción exacta de ejemplos inéditos, la cobertura de las hipótesis, la identificación de posiciones anómalas frente a controles sin ruido y la evolución posterior al primer cambio observado. Para transferencias hay que comparar el mismo conjunto de anclas de destino con y sin el modelo de origen. Una abstención puede ser adecuada cuando las salidas son indeterminadas. Una pregunta discriminante debe aportar evidencia sin limitarse a pedir la respuesta que se quiere predecir.
