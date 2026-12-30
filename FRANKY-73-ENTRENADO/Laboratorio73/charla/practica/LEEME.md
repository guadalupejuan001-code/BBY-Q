# Ensayo de desarrollo de la conversación integrada

Desde la raíz de FRANKY-73-ENTRENADO, con Node 24, usa `node Laboratorio73/charla/practica/ensayo.mjs`. Tarda alrededor de un minuto en un solo proceso. El argumento opcional de 1 a 1000 limita las parejas por familia. Por ejemplo, si usas `10` solo se muestran recuentos en consola. Solo la ejecución de 1000 sobrescribe `desarrollo.json` y `prefijos.json` en `Pruebas73/charla/practica/`.

Este material es visible durante el desarrollo. Ejecuta conversaciones sintéticas deterministas a través de `crearConversacion73` en el modo inicial, con perfil y estado vacíos en cada diálogo. No llama al enrutador posterior, no escribe perfiles, no entrena, no utiliza una API ni cuenta repeticiones de la corrida como ejemplos nuevos. Una comparación con otra revisión requiere ejecutar el mismo comando y conservar ambos informes aparte. La huella identifica los archivos de conversación y los pesos de actos enumerados en el script. Si `cambioMotor` es verdadero, esos archivos variaron durante el proceso y hay que repetirlo con el código estable para comparar.

## Qué cambia en cada pareja

| Familia | Operación que se prueba |
|---|---|
| referente | Al cambiar el nombre de una mascota debe cambiar la respuesta a la consulta. |
| correccion | Al intercambiar los nombres inicial y rectificado solo debe volver el segundo. |
| cruce | Al permutar los lugares de trabajo se deben recuperar los dos en orden, incluso en la consulta elíptica. |
| pregunta | Sugerir otro nombre en una pregunta no debe sustituir el primero. |
| ambiguo | Al permutar dos personas con el mismo parentesco debe seguir pidiendo precisión e incluir ambas opciones. |
| privado | Un dato vetado debe cederse y quedar fuera de la memoria consultable. El dato público posterior debe seguir accesible. |
| corte | Debe recordar un nombre antes del corte y omitirlo después de `/nuevo` o `/pausa` y `/reanuda`. Durante la pausa se pasa también el indicador de pausa a la interfaz. |
| preferencia | Una petición de iniciativa se ensaya con y sin permiso renovado para preguntar. Se comprueban signos de interrogación. |
| sentido | El mismo verbo inventado recibe dos definiciones en sesiones distintas. Se espera una pregunta inicial y la aplicación de cada verbo, complemento y modificador a otro objeto. |
| proposito | Se cambia la preocupación y se conservan la meta y la pregunta de comprensión. Se buscan las dos partes con el cambio de persona. |
| tono | Se invierte el ánimo con el mismo saludo y asunto. El indicio léxico excluye las citas angulares. Puede quedar sin dictamen o equivocarse. |

## Lectura del informe

Cada diálogo contiene de dos a seis entradas. Se detectan duplicados exactos de la secuencia completa. Se informa además cuántas secuencias quedan distintas al sustituir todos los nombres, lugares y verbos inventados por marcas comunes en minúsculas. Aun así, hay combinaciones de pocas construcciones compartidas. Los resultados no permiten inferir una tasa de acierto en conversación humana, naturalidad ni capacidad general para hablar de asuntos nuevos.

- `turnos` suma textos del módulo, turnos cedidos y controles. `controlesCedidos` es un subconjunto de controles. Incluye mensajes con veto y el enviado con la pausa activa. Un turno cedido devuelve `null`. Se desconoce la respuesta que daría la aplicación completa.
- Cada diálogo se cuenta una sola vez por este orden de prioridad. `conFallo` indica un criterio incumplido, incluso si otro turno se cedió. `sinDictamen` señala tono sin señal concluyente. `soloDerivacion` indica una o más cesiones ordinarias sin otra incidencia. `completos` exige pasar los criterios y recibir texto en todos los turnos ordinarios.
- `motivos` cuenta diálogos por incidencia. Un mismo diálogo puede contribuir a varias. Además de los criterios de la tabla se comprueban ausencia de excepciones, respuestas vacías y cambios del perfil o llamadas a guardar. La coincidencia de palabras ignora tildes, mayúsculas y puntuación. Una formulación alternativa válida puede incumplir el criterio y una frase torpe que incluya los datos puede cumplirlo.
- `parejasCompletas` exige dos diálogos completos. `parejasAsimetricas` cuenta parejas con distinta categoría de resultado. `parejasConMismoTextoFinal` solo describe coincidencias literales de respuestas no nulas. Una coincidencia puede ser deseable después de un corte.
- `prefijos.json` guarda un ejemplo por familia y motivo, recortado justo hasta la primera aparición, junto al criterio y los argumentos de `dialogo(tipo,i,b)` en `pares.mjs`. Las coincidencias de motivos pueden compartir prefijo. Los nombres y situaciones son ficticios.

Para verificar las sumas y volver a pasar solo los prefijos guardados, usa `node Laboratorio73/charla/practica/revisar.mjs`. Se indican los casos en que cambió algún texto respecto al informe. Los cambios literales requieren inspección y estas reproducciones no se añaden al recuento.
