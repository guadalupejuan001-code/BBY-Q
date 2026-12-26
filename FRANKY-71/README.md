# FRANKY IA 71

Punto de partida para Codex y FRANKY 72. El chat local inicia en `codigo37/app/reverse.mjs`. El número de la carpeta es histórico. Los módulos nuevos son hilo71.mjs, contexto71.mjs y laboratorio71.mjs. La práctica se conecta con iniciativa65.mjs.

En Linux con Node 24, desde esta carpeta y con un perfil temporal

```bash
HOME="$(mktemp -d)" node codigo37/app/reverse.mjs --chat
node Laboratorio71/integracion.mjs
node Laboratorio71/masiva.mjs 398411
node Laboratorio71/limites.mjs
```

Consulta [los resultados](RESULTADOS.md) y [los comandos](Laboratorio71/LEEME.md). Los casos publicados ya se han visto. Reserva otras familias para evaluar la próxima edición. La raíz de la rama contiene FRANKY-71-Pruebas.zip. Las versiones anteriores se conservan por separado.
