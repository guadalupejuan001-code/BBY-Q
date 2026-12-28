# Relaciones y condiciones de un relato

El lector reconstruye en cada consulta los predicados, los sujetos y las condiciones a partir de las declaraciones. Las reglas se aplican hasta que una vuelta ya no aporta hechos. La conclusión mantiene las filas necesarias y revisa las posibles negaciones de sus antecedentes incluso después de cerrar la cadena. Los recorridos siguen la dirección de cada relación. Un ciclo sin punto de partida, una bifurcación sin criterio y la ausencia de un discriminante impiden elegir por posición.

Para comprobarlo desde la raíz con Node 24 se puede ejecutar lo siguiente.

```sh
node Pruebas73/profundizacion/enlaces/prueba.mjs
node Laboratorio73/profundizacion/enlaces/comprobar.mjs Pruebas73/examen2/mundos/textos.json
```

El segundo comando muestra únicamente los casos en que el lector aislado presenta una propuesta. Ese material se abrió durante el desarrollo. La salida permite revisar regresiones locales y la cobertura de construcciones conocidas. La evaluación del sistema completo debe tener en cuenta la decisión de los demás lectores.

El analizador usa gramática limitada, presupone que las coordinaciones elípticas comparten el predicado y exige coincidencia de los sujetos. Una expresión desconocida puede quedar sin resolver. Las relaciones y sus instancias se descartan al terminar cada pregunta.
