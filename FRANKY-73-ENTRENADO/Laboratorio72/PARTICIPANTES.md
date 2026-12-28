# Participantes y objetos en un relato local

[Participantes](../codigo37/app/participantes72.mjs) reconstruye los sujetos, las acciones y los objetos en cada consulta. Usa los lemas del lector, la grafía original y los artículos para enlazar las menciones. Los datos de la consulta no se agregan a las premisas.

Por ejemplo, tras «Dejé una lámpara en el salón» y «La saqué de allí y la puse en el balcón», el clítico femenino recupera la lámpara. La extracción retira la ubicación anterior y el nuevo complemento proporciona la siguiente. La hipótesis sobre el balcón cita ambas intervenciones. Sin destino conocido se pide aclaración.

La lectura diferencia el origen de un objeto, su titular y su ubicación. También conserva declaraciones atribuidas a sus autores, apodos, algunos vínculos familiares y preferencias. Las actualizaciones se limitan a los predicados que reconoce el lector. Las consultas con varias referencias compatibles pueden pedir una aclaración o ceder el turno a otros componentes.

## Límites y pruebas

Las mayúsculas, el género gramatical y la terminación del nombre son pistas falibles. Una persona y un lugar pueden compartir grafía. El último traslado reconocido puede estar incompleto. El alcance de las negaciones complejas y las citas anidadas requiere cautela. La lectura se limita a 24 frases, 64 segmentos, 40 palabras por segmento y 48 en la pregunta.

Para ejecutar las pruebas del componente desde la raíz de FRANKY-72, usa `node --test Laboratorio72/participantes.test.mjs`. Las pruebas comprueban la evidencia, la repetibilidad y variaciones de orden, además de referencias inciertas y premisas que no afirman hechos.
