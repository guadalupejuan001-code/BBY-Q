# FRANKY 53 · Cómo repetir las pruebas

Se usaron Node 24.24.0, Python 3.12, Bash y Linux. Los comandos parten de la carpeta FRANKY-53 en una copia de trabajo. Las pruebas usan hogares temporales y no necesitan internet. El programa para Termux está en la raíz del paquete.

## Comprobar el paquete y probar el intérprete

```bash
sha256sum --check --quiet SHA256SUMS
sha256sum --check --quiet Pruebas53/congelado.sha256
node --test codigo37/pruebas/*53.test.mjs
node Laboratorio53/regresion.mjs
python3 -B Laboratorio53/privacidad.py
```

Las pruebas del intérprete comprueban el orden parcial, referencias, ambigüedades, hipótesis, movimiento de objetos, negación, correcciones y aislamiento. La semilla 71 permite repetir 4.000 propuestas de requisitos contrastadas con el cierre transitivo calculado de forma independiente. También hay 400 entregas con consultas sobre el dueño actual y el anterior. Las series generadas están dentro de las pruebas de software.

## Medir la conversación

Descomprime FRANKY-52 junto a FRANKY-53. Cada versión se ejecuta con Node sobre su propio código. Cada diálogo abre un perfil vacío y se cierra al terminar. El programa separa los mensajes de salida mediante una función para registrar los límites de cada respuesta. Comprueba la correspondencia entre entradas y respuestas. Solo se califican las respuestas finales. Las respuestas intermedias se conservan en el JSON.

```bash
node Laboratorio53/chat.mjs conocido
node Laboratorio53/chat.mjs reserva53
node Laboratorio53/chat.mjs historias
node Laboratorio53/chat.mjs final53
node Laboratorio53/encuentros.mjs
```

- **conocido** contiene las cuarenta conversaciones con las que se diagnosticó la edición 52.
- **reserva53** e **historias** se crearon sin consultar el código del producto. Tras medir la primera candidata, se usaron los errores para mejorar la interpretación. La primera medición se conserva en Pruebas53/primera. Para reconstruir esa candidata, descomprime diferencias.zip de esa carpeta sobre una copia del árbol de la versión 53 y sustituye los ocho archivos que contiene. Comprueba sus fuentes con Pruebas53/primera/congelado.sha256. Si vuelves a ejecutar codigo37/empaqueta.py en esa copia, su SHA-256 debe coincidir con el de Pruebas53/primera/instalador.sha256.
- **final53** es una tanda de planes redactada por separado. Se apartó del desarrollo hasta fijar la implementación definitiva. Después de publicar este paquete, todas las pruebas serán conocidas para la siguiente edición.
- **encuentros** conserva 24 conversaciones de control sobre el propósito de FRANKY, X, la colaboración y la escucha.
- Las rúbricas usan indicios de significado en español y palabras clave. Pueden aceptar una respuesta parcial o penalizar una paráfrasis válida. Los relatos y los planes son situaciones escritas para el ensayo. El campo modulo de cada JSON incluye los controles fuera del ámbito del intérprete. Los campos v52 y v53 contienen las salidas del chat real. Un caso ajeno se puntúa únicamente en el módulo. El chat puede derivarlo a otra función.

## Repetición completa

En una copia sin cambios, coloca también FRANKY-51.sh en la carpeta hermana FRANKY-51 o en consulta/FRANKY-51. Deja FRANKY-52.sh en FRANKY-52. Ejecuta lo siguiente desde FRANKY-53.

```bash
bash Laboratorio53/comprobar.sh
```

El proceso comprueba las huellas originales antes de empezar, reconstruye el instalador y sobrescribe registros y el informe de esa copia. Las duraciones, identificadores temporales y huellas de los registros pueden cambiar. Para repetir desde cero conserva el ZIP original. La integridad de la instalación y la conservación del perfil se prueban en hogares temporales de Linux. Los ensayos de Ubuntu, Debian y Termux verifican la selección de entorno mediante simulaciones locales. La prueba física en un teléfono queda sin verificar.
