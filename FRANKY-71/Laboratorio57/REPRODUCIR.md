# FRANKY 57 · Cómo repetir el diagnóstico

En Linux con Node 24, Python 3 y Bash, sitúate en la carpeta FRANKY-57. Los guiones aíslan cada perfil en un directorio temporal. No necesitas usar tu perfil personal.

## Protecciones frente a regresiones

```bash
node --test --test-concurrency=4 codigo37/pruebas/*57.test.mjs
python3 -B codigo37/empaqueta.py
bash codigo37/pruebas/verificar.sh ../FRANKY-56/FRANKY-56.sh
```

La tercera orden ejecuta la batería general, incluidas las pruebas que disparan el chat real, y verifica la migración desde el instalador anterior. Sin el archivo de la 56 se puede ejecutar sin argumentos para comprobar la instalación actual. La verificación se detiene al fallar una prueba. Las pruebas nuevas en asociaciones57 y conexiones57 se diseñaron para que un componente que se adelante a la memoria produzca un fallo aunque ese componente funcione bien a solas.

## Conversaciones y primeras respuestas

```bash
node Laboratorio57/charla.mjs > charla-repetida.json
node Laboratorio57/evaluar.mjs ineditas > ineditas-repetidas.json
node Laboratorio57/evaluar.mjs transferencia > transferencia-repetida.json
node Laboratorio57/evaluar.mjs control > control-repetido.json
node Laboratorio57/memoria.mjs > memoria-repetida.json
node Laboratorio57/continuidad.mjs > continuidad-repetida.json
```

- El primer guion contiene los mensajes y las respuestas reales de la 56, con los títulos corregidos. Puntúa las 39 preguntas cruzadas de T31 a T33. El resto sirve para revisar cualitativamente los turnos completos.
- Cada serie nueva usa un proceso por diálogo. El motor recibe solo las frases. La rúbrica automática busca una respuesta esperada y descarta la presencia de contradicciones concretas en la última respuesta. No califica la naturalidad, los turnos intermedios ni el seguimiento exacto del formato solicitado. Una coincidencia no demuestra que toda la charla fuera correcta.
- Para comparar con la 56, añade al evaluador el segundo argumento `../FRANKY-56/codigo37/app/reverse.mjs`. Las tres series se usaron para detectar y corregir errores después de sus primeras pasadas. El examen independiente de la versión final está en Pruebas57 del ZIP completo. Para repetirlo usa `node Laboratorio57/evaluar.mjs ../Pruebas57/examen`.
- El paquete completo incluye en Pruebas57 las primeras respuestas, las repeticiones y las copias de módulos modificados de los candidatos 1, 2 y 3. Para reconstruirlos, copia la carpeta de aplicación de la 56 a una carpeta temporal, superpón los módulos del candidato y verifica las huellas bajo la misma ruta relativa. El resto de los módulos son los de origen. Los módulos de la 57 ausentes en esa copia no pertenecían al candidato.
- El guion memoria.mjs necesita las carpetas hermanas FRANKY-56 y FRANKY-57. Enseña dos palabras, un hábito y dos relaciones en la versión anterior sin editar JSON. Comprueba su reutilización, corrección, reinicio y olvido en procesos posteriores y la conservación de los registros originales durante la primera lectura.
- La comparación de 364 diálogos requiere también las distribuciones y referencias originales de FRANKY-53, FRANKY-55 y FRANKY-56 en carpetas hermanas. Una pérdida de un acierto previo produce código de salida 1 aunque mejore el total.

## Qué comprobar al ampliar el motor

Una asociación no debe convertirse en un evento de la historia. Una suposición no modifica el inventario. Una pista aislada no se guarda como costumbre. Una corrección pendiente no sobrevive al reinicio salvo petición expresa. Las hipótesis y los cálculos no dan puntos. El historial del mapa y las asociaciones personales son archivos lógicos distintos. Para revisar o retirar las relaciones del mapa usa `/mapa`, `/historia ver`, `/historia deshacer` o `/historia borrar`.
