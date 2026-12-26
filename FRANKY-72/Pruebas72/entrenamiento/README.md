# Qué entra en la memoria de los experimentos

La edición se instala sin importar los perfiles de este laboratorio. Las sesiones de prueba son temporales. La aplicación no busca datos en Pruebas72, ni incorpora respuestas de las evaluaciones en el perfil de quien instala el programa.

- [observaciones.json](observaciones.json) contiene únicamente los dos conceptos de 16 pares usados para elegir políticas de muestreo en la prueba de desarrollo. Los controles externos se mantienen en [metaprueba.json](../validacion/metaprueba.json).
- [sesiones.json](sesiones.json) conserva las entradas de enseñanza y las intervenciones de corrección de la prueba entre versiones. El orden, los reinicios y todas las salidas están en [procesos.json](../validacion/procesos.json). Las tablas incluyen los valores que proporciona el simulador local. El selector solo conoce las entradas disponibles. Cada medición revela una sola respuesta.
- Los mecanismos heredados mantienen los datos, diccionarios y programas de la 71. Los ejemplos de las 109 pruebas de aprendizaje por selección se identifican por sus índices en [la auditoría](../auditoria/habilidades.jsonl).
- En las [64 investigaciones locales](../validacion/sondas.json), cada campo de observaciones recoge lo revelado en tres rondas. Las reservas se evalúan al final y no se vuelcan al perfil.
- Las reservas externas se ejecutan con estados desechables. Las dos primeras se abrieron para orientar cambios de código. La última queda publicada para verificación. Deberá retirarse si se usa para corregir el motor.
