# Medidas y datos pendientes del relato

[Medidas](../codigo37/app/medidas72.mjs) extrae observaciones del hilo activo. Cada una conserva el turno y la cláusula de origen. La pregunta selecciona la operación y la unidad buscada. Al terminar la consulta se descartan las observaciones locales.

## Ejemplo

En un hilo nuevo, escribe cada línea por separado.

```text
Son cuarenta y cinco minutos de viaje.
Salimos a las once y media de la noche.
¿A qué hora llegamos?
/evidencia72
```

La salida equivale a 1.410 minutos desde medianoche. Al añadir 45 minutos se pasa al día siguiente y la llegada queda a las `0:15`. Se puede invertir el orden de las dos primeras intervenciones. Si solo se da la hora de salida, el lector pide la duración. El cálculo de horas y días lo realiza [magnitudes72](MAGNITUDES.md) con los argumentos ordenados por función. La evidencia conserva el texto original.

## Qué puede deducir

- Un saldo parte de una cantidad inicial en primera persona y aplica entradas y salidas de la misma unidad. Una entrega indefinida genera una pregunta sobre su cantidad. El dinero en efectivo y los distintos medios de pago se dejan a otros componentes.
- Una compra necesita un precio por unidad y una cantidad del mismo producto. El importe se expresa en la moneda del relato. Se rechazan ajustes pendientes como descuentos o recargos.
- Un reparto explícitamente igual relaciona el total y el número de participantes. Se aceptan docenas y solo se propone un cociente entero. Una cantidad desconocida de personas da lugar a una pregunta específica.
- Una duración puede preceder al horario. Un desplazamiento semanal puede preceder al día del comienzo o del fin que toma como referencia.
- Dos asignaciones numéricas se distinguen por sus marcas temporales. Una mención posterior del número anterior conserva su condición de anterior. Una reasignación sin número pide el dato nuevo.

## Alcance

El análisis admite hasta 24 frases y 64 segmentos. Un dato pendiente identificado produce una aclaración con confianza cero. Si no hay una operación reconocible o existen medidas incompatibles, el módulo devuelve `null` y permite que continúe la selección de respuesta. Un pronombre sin referente explícito, un nombre que también sea verbo o varias actividades en el mismo hilo pueden impedir una deducción o asociar datos incorrectamente. El módulo no convierte divisas ni reparte fracciones.

Ejecuta `node --test Laboratorio72/medidas.test.mjs` desde la raíz de FRANKY 72. Las pruebas del componente verifican resultados, aclaraciones, fuentes y abstenciones. La ruta completa del chat también depende del resto de lectores activos.
