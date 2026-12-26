"""Captura dos archivos locales de esta carpeta con Qt WebEngine en Slicer."""
from pathlib import Path
import qt
import slicer

directorio = Path(__file__).resolve().parent
cola = ['panel', 'cambio']
web = slicer.qSlicerWebWidget()
web.resize(600, 400)
web.show()

def cargar():
    web.url = (directorio / (cola[0] + '.html')).as_uri()
    qt.QTimer.singleShot(1200, guardar)

def guardar():
    destino = directorio / (cola.pop(0) + '.png')
    if not web.grab().save(str(destino)) or destino.stat().st_size < 4096:
        slicer.util.exit(1)
        return
    if cola:
        cargar()
    else:
        slicer.util.exit(0)

cargar()
