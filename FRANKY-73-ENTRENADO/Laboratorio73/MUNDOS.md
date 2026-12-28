# Reglas y simulaciones locales

Desde FRANKY-73, ejecutar `node --test Laboratorio73/mundos.test.mjs`. El lector trabaja con la ventana de [relato72](../codigo37/app/relato72.mjs). Cada consulta reconstruye las reglas a partir de esas frases. El lector local no escribe en el perfil. El grafo puede reconocer y guardar algunas de las mismas frases de manera independiente.

## Dos comprobaciones en conversación

Introducir cada línea en su propio turno.

```text
/nuevo
Todos los nufos reciben un broche.
Si alguien recibe un broche y tiene mapa, obtiene un remo.
Yema es un nufo.
Tavi tiene mapa.
¿Qué obtiene Yema?
Yema tiene mapa.
¿Qué obtiene Yema?
/evidencia72
```

La primera consulta debe pedir el mapa de Yema. En la segunda se deduce el remo. La justificación identifica la clase, las dos reglas y el mapa de esa misma persona. Cambiar el orden de las premisas no cambia la conclusión.

```text
/nuevo
Si hay escarcha, aparece cobre. Si no hay escarcha, aparece lino.
Hay escarcha.
¿Qué aparece si no hay escarcha?
/evidencia72
¿Qué aparece?
```

Se obtiene lino en la situación hipotética y cobre al volver a preguntar. La evidencia indica el supuesto utilizado. El valor de confianza que acompaña a la salida es orientativo y carece de calibración estadística.

## Mecanismo y límites

- [mundos73](../codigo37/app/mundos73.mjs) recibe las cláusulas identificadas por turno y posición. Distingue supuestos de hechos. Una corrección, una excepción o un posible testimonio pueden ceder la consulta al resto del sistema. Máximos de 24 frases, 64 segmentos y 64 palabras de consulta.
- [mundosReglas73](../codigo37/app/mundosReglas73.mjs) liga una sola variable por regla. Una afirmación positiva y una negativa sobre el mismo predicado producen un conflicto. Se verifican las dependencias al responder. El supuesto sustituye sólo los hechos del mismo sujeto, predicado y complemento, y bloquea su rederivación. Quitar una causa suficiente deja abierta la posibilidad de otras causas. Se admiten hasta 32 reglas, 384 instancias, 256 hechos y 32 vueltas de propagación. No hay búsqueda de causas necesarias, excepciones con prioridades ni análisis completo de tiempos verbales. En preguntas de efecto abierto se buscan las consecuencias finales, que pueden ser varias.
- [mundosEstados73](../codigo37/app/mundosEstados73.mjs) compila pares de señal y origen. Se siguen hasta 256 pasos, con un máximo de 128 repeticiones por instrucción y 32 arcos. La evidencia incluye el recorrido. Sólo se cierra un calendario con indicación explícita de ciclo. El diccionario de señales admite 24 asociaciones de una palabra y puede aplicar una lectura en sentido inverso. Las expresiones de más de una palabra como nombre de estado y los mensajes incompletos no se interpretan de forma general.
- [mundosIntervalos73](../codigo37/app/mundosIntervalos73.mjs) contrasta de 2 a 12 ramas con una unidad común y un mismo predicado. Si las reglas se solapan con resultados distintos pide prioridad. Si hay un hueco pide la regla ausente. No admite medidas fraccionarias, números negativos ni conversiones de unidad.

La identificación de verbos, nombres y sujetos elípticos es heurística. Puede confundir una forma verbal con un sustantivo o atribuir una condición al sujeto equivocado. Si el lector devuelve `null`, otros lectores aún pueden contestar. Los únicos resultados marcados como decisivos se refieren a un cambio de posición de un sujeto identificado o a su residencia tras enlazar pertenencia y convivencia explícitas.

## Alcance de las comprobaciones

La batería de desarrollo tiene 14 pruebas, incluidas permutaciones de premisas, 18 recorridos con puntos de partida y longitudes variables, signos opuestos, unidades ajenas, información ausente, reinicio y comprobación del perfil. Los diálogos de desarrollo y los exámenes retirados de FRANKY-72 ya son públicos en el árbol de trabajo. Ninguno constituye una medición ciega de generalización.
