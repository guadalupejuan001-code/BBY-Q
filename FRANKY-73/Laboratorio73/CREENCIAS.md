# Revisión de afirmaciones en la conversación

El lector vuelve a examinar las declaraciones de la ventana de `relato72.mjs` al recibir una pregunta. Conserva hasta 24 frases de los últimos 12 turnos con hechos. Cada respuesta señala el turno, la cláusula y su texto original. Las preguntas quedan fuera de las premisas. Este módulo no escribe en el perfil.

## Cómo decide

- `creencias73.mjs` identifica la entidad y la propiedad solicitada. El complemento de un nombre distingue propietarios. Si dos entidades comparten el núcleo se pide elegir entre ellas. Un nombre explícito permite enlazar una descripción con otro hecho. El parentesco con rama materna o paterna requiere resolver primero el vínculo intermedio.
- `creenciasBase73.mjs` conserva fuentes, negaciones y marcas de rectificación. Agrupa las observaciones que corresponden a la misma consulta. Si dos afirmaciones vigentes discrepan, expone ambas. Repetir una fuente no constituye una votación. Una fuente aislada se presenta con atribución. Una corrección explícita del hablante sustituye las versiones anteriores del mismo dato y conserva las frases afectadas en la evidencia.
- `creenciasEventos73.mjs` distingue la fecha de un evento y la persona que realiza una tarea en un día. Las referencias se restringen por las palabras del enunciado.
- `creenciasCuentas73.mjs` contrasta la cantidad inicial o el precio por unidad antes de calcular. Cada movimiento modifica el saldo. Al faltar un operando, la pregunta nombra la magnitud pendiente. Se rechazan mezclas de productos, monedas incompatibles y cálculos enteros inseguros.

El resultado sigue `semrespuesta72.mjs`. La marca `decisivo` solicita que el árbitro del chat atienda, entre otros casos, una contradicción documentada o una rectificación que dejó desactualizado otro resultado. La respuesta con evidencia se puede inspeccionar mediante `/evidencia72`. El comando `/nuevo` limpia el relato.

## Prueba local

Desde la carpeta de la versión 73 se ejecuta `node --test Laboratorio73/creencias.test.mjs`.

El archivo tiene diez pruebas de desarrollo. Incluye un atributo nominal nuevo, inversión del orden de dos informes, duplicación de una fuente, negación, rectificación elíptica, cambio de propietario, desacuerdo en un vínculo intermedio, cantidades, fechas y borrado. Comprueba la correspondencia de la evidencia con las frases y la repetibilidad de las consultas.

## Alcance

El análisis usa una gramática acotada. Por ejemplo, puede comparar dos afirmaciones sobre la divisa de una región inventada si ambas expresan esa misma relación nominal. No deduce que dos descripciones libres de un trayecto designen el mismo servicio. Una clasificación por nombre común puede requerir conocimiento adicional para distinguir una raza de otra propiedad. Las fuentes se distinguen por cómo se nombran. La confianza es orientativa.

Las consultas sobre perspectiva, reglas, fechas anteriores y movimientos complejos se dejan a los lectores especializados cuando la estructura se reconoce. Un resultado nulo de este módulo permite que otro lector intente contestar. Las reglas de privacidad del chat se aplican antes de este análisis.
