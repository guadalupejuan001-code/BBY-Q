# Magnitudes en el relato

[El módulo](../codigo37/app/magnitudes72.mjs) usa el lector y las fuentes de evidencia del relato. Calcula una hipótesis por pregunta y descarta las variables locales al terminar. Cada paso se vincula con el turno y la cláusula que lo justifican.

## Cómo probarlo

En un hilo nuevo, escribe cada línea por separado.

```text
Empecé a las 23:55.
Dura treinta y seis minutos.
¿A qué hora termino?
/evidencia72
```

El cálculo suma 36 minutos y devuelve `0:31`. Para comparar horarios, añade en otro hilo dos sujetos con su hora, especifica cuál se retrasa y pregunta cuál sale primero. Un empate deja la pregunta abierta.

## Operaciones y límites

- Las horas se expresan en minutos. Una duración permite pasar del inicio al final o calcular la salida a partir de la llegada. Al comparar dos horarios se conserva el desplazamiento completo, incluso si cruza medianoche. El intervalo entre dos horas sigue el orden del relato y se reduce a un día.
- Un día de la semana puede desplazarse hacia atrás o adelante. Una referencia relativa también permite deducir el día actual y calcular el día de otro suceso. Si se mencionan varias fechas explícitas, esta vía se abstiene.
- El saldo local sigue movimientos en primera persona del singular. Una cantidad sin unidad hereda la del saldo cuando hay una sola cuenta. Al preguntar por efectivo, un pago sin medio indicado se trata como efectivo. Una tarjeta o transferencia explícita conserva el saldo en mano.
- Un reparto requiere conocer el total, el número de partes y la igualdad del reparto. El cociente solo se devuelve si es entero. El residuo de lotes completos requiere que el relato indique la agrupación o el intercambio y que la pregunta identifique la unidad.
- Se procesan hasta 24 frases y 64 segmentos locales. La interpretación es conservadora ante negaciones, aproximaciones, cantidades incompatibles y sujetos dudosos. La resolución de sujetos y las expresiones de tiempo son parciales. El módulo no consulta el calendario real ni usa tipos de cambio.

Ejecuta `node --test Laboratorio72/magnitudes.test.mjs` desde la raíz de FRANKY 72 para comprobar el componente de forma aislada. El chat completo puede elegir otra vía de respuesta según la memoria activa.
