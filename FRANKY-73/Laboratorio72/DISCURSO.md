# Referentes y argumentos en el relato

El lector de FRANKY 72 conserva el sintagma completo como sujeto de cada hecho. Si la pregunta abrevia un nombre, `semdiscurso72.mjs` busca candidatos por palabras completas dentro de la misma perspectiva. Una coincidencia exacta tiene prioridad. Con varios candidatos devuelve una pregunta de aclaración y la evidencia. No elige a la persona más reciente.

El lema y la preposición determinan el papel de cada complemento. Una coordinación puede omitir el verbo si los miembros conservan los argumentos que requiere ese verbo. Por ejemplo, en «Yara Robles trabaja en Mérida y Yara Prado en Cuenca», la segunda persona hereda la actividad. «¿Dónde trabaja Yara?» exige precisar el apellido. «¿Dónde trabaja Yara Prado?» recupera Cuenca.

El lector también trata los destinatarios de acciones en primera persona y algunas relaciones espaciales. Puede consultar un eje desde cualquiera de sus extremos. Distingue el lugar donde queda un objeto de la persona a quien va destinado. Un encargo por sí solo no acredita una entrega. Las mediciones utilizan el mismo lema que las acciones.

## Verificación de desarrollo

Desde la raíz de FRANKY-72 se puede ejecutar lo siguiente con Node.js.

```sh
HOME="$(mktemp -d)" node --test Laboratorio72/discurso.test.mjs Laboratorio72/lector.test.mjs Laboratorio72/semantica.test.mjs Laboratorio72/integracion.test.mjs
```

Las pruebas de discurso consultan una copia reconstruida por JSON, contrastan los registros citados y verifican que la pregunta deja intacta la historia. Se consultaron los dos lotes de lenguaje retirados durante el desarrollo. Repetirlos mide regresiones y progreso en material conocido.

## Límites

El análisis admite un repertorio acotado de verbos y coordinaciones. Una coincidencia parcial puede atribuir erróneamente una mención si existe otro referente todavía desconocido. La recuperación de un núcleo omitido por un artículo presupone una única clase plural presentada. La asociación entre una parte y un tema único es una hipótesis local con confianza reducida. El detalle conserva ambos hechos. Una preposición ambigua, un nombre que coincide con una forma verbal o un cambio de tema pueden inducir errores. Las relaciones espaciales no modelan la geometría completa de una escena.
