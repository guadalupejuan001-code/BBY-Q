# Quinta evaluación independiente

Se compararon A, la entrega `b642d82`, y B, el código `3bf5e67`. El [manifiesto de 741 archivos](../sello72.sha256) se publicó en `a94a42c` antes de generar las nuevas pruebas. Tres agentes independientes sin el historial de desarrollo prepararon los casos, los oráculos y los criterios con acceso únicamente a las interfaces públicas. Cada uno fijó su sello antes de ejecutar B y después A. La revisión de posibles errores de medición se registra en cada carpeta sin modificar la puntuación.

| Panel | Unidad | SHA-256 del archivo SELLO.sha256 |
|---|---|---|
| [Chat](chat/README.md) | 72 historias en 36 pares | `d692e2aa2cb2e386637de93a767f53ed37690ad4756925ba64468c4698857196` |
| [Contexto](contexto/README.md) | 54 historias en 18 tríos | `ad8a2bda19ece1ca663d1853f08ec2387c3af84f4d76bacff5248a394dc52840` |
| [Transferencia](transferencia/README.md) | 576 consultas en 48 grupos y 12 experimentos separados | `6a7fd043270fb0e745eafa81fe2dc294966165bd14590de3c8fa41c78f70c332` |

## Reproducir ambos motores desde el ZIP

Desde la carpeta `FRANKY-72`, con Node 24, Bash y las utilidades de comprobación SHA-256, ejecuta lo siguiente.

```bash
sha256sum --quiet -c Pruebas72/sello72.sha256
node Laboratorio72/reserva5.mjs
```

El [guion de reproducción](../../Laboratorio72/reserva5.mjs) restaura A con el archivo de diferencias del tercer corte, verifica ambos motores en carpetas temporales y comprueba los manifiestos de los evaluadores. En la copia temporal elimina las salidas de las dos versiones antes de regenerarlas. Conserva los registros históricos de duración, que dependen de la máquina. Ejecuta de nuevo ambos motores con los tres evaluadores y coteja los resultados con `RESULTADOS.sha256`. Las carpetas personales y el material de referencia quedan intactos. En la ejecución de referencia se usó Linux con Node 24.22.3.

Para una comprobación rápida de las huellas, sin ejecutar FRANKY, usa lo siguiente.

```bash
for d in chat contexto transferencia; do
  (cd "Pruebas72/inedita/$d" && sha256sum --quiet -c SELLO.sha256 && sha256sum --quiet -c RESULTADOS.sha256) || exit 1
done
```

Los paneles tienen criterios y unidades diferentes. No se suman en una nota de inteligencia. La independencia del diseño no garantiza una distancia semántica mínima respecto de todas las pruebas anteriores. El autor de cada panel es un agente de la misma plataforma, sin certificación humana o externa. Las familias designadas como inventadas se definieron para el examen, aunque algunas pueden compartir operaciones con el motor. Tras la publicación, retira estos problemas de cualquier evaluación inédita de desarrollos posteriores.
