"""Ventana local de lectura. Única entrada por tubería, sin cliente HTTP."""
import base64
from html import escape
from html.parser import HTMLParser
import json
import os
import re
import sys
from PyQt5.QtCore import QByteArray, QBuffer, QIODevice, Qt, QSocketNotifier
from PyQt5.QtWidgets import QApplication, QTabWidget, QTextBrowser


class Pagina(QTextBrowser):
    def __init__(self):
        super().__init__()
        self.setOpenLinks(False)
        self.setOpenExternalLinks(False)
        self.setAcceptDrops(False)
        self.setContextMenuPolicy(Qt.NoContextMenu)
        self.setStyleSheet("border: none; background: #ffffff; color: #14253a; padding: 12px;")
        self.document().setDocumentMargin(10)

    def loadResource(self, tipo, url):
        # Ni archivos locales ni solicitudes de imágenes o estilos.
        return QByteArray()


def limpiar(s):
    return " ".join(s.split())


class Lector(HTMLParser):
    """Reduce la fuente a texto y enlaces. No interpreta CSS externo."""
    vacios = set("area base br col embed hr img input link meta param source track wbr".split())
    omitir = set(("script style noscript template nav footer form aside button svg "
                  "iframe canvas select textarea dialog audio video object").split())
    bloques = set(("div p blockquote pre li ol ul h1 h2 h3 h4 h5 h6 main article "
                   "section header br tr td th dt dd hr figcaption").split())

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.pila = []
        self.modo = "cuerpo"
        self.titulo = []
        self.elementos = []
        self.linea = []
        self.ancla = None
        self.total = 0

    def linea_nueva(self):
        texto = limpiar("".join(self.linea))
        if texto:
            self.elementos.append((self.modo, texto))
        self.linea.clear()

    def fin_enlace(self):
        if self.ancla:
            href, partes = self.ancla
            titulo = limpiar("".join(partes))
            if titulo:
                self.elementos.append((self.modo, {"url": href, "titulo": titulo[:180]}))
            self.ancla = None

    def handle_starttag(self, tag, attrs):
        anterior = self.modo
        if len(self.pila) >= 512:
            raise ValueError("Documento demasiado anidado")
        a = dict(attrs)
        css = re.sub(r"\s+", "", (a.get("style") or "").lower())
        if tag in self.bloques and self.modo != "omitir":
            self.linea_nueva()
        if (self.modo == "omitir" or tag in self.omitir or "hidden" in a or "inert" in a
                or (a.get("aria-hidden") or "").lower() == "true"
                or a.get("role") in ("navigation", "contentinfo", "menu", "banner")
                or re.search(r"(?:^|;)(?:display:none|visibility:(?:hidden|collapse)|opacity:0(?:\.0+)?(?:[;!]|$))", css)):
            self.modo = "omitir"
        elif tag in ("head", "title"):
            self.modo = tag
        elif tag == "main" or a.get("role") == "main":
            self.modo = "main"
        elif tag == "article" and self.modo != "main":
            self.modo = "article"
        elif tag == "a" and a.get("href") and "download" not in a:
            self.fin_enlace()
            self.ancla = (a["href"].strip(), [])
        if tag in self.vacios:
            self.modo = anterior
        else:
            self.pila.append((tag, anterior))

    def handle_endtag(self, tag):
        if tag in self.bloques:
            self.linea_nueva()
        if tag == "a":
            self.fin_enlace()
        for i in range(len(self.pila)-1, -1, -1):
            if self.pila[i][0] == tag:
                self.modo = self.pila[i][1]
                del self.pila[i:]
                break

    def handle_data(self, s):
        if self.modo in ("omitir", "head"):
            return
        if self.modo == "title":
            self.titulo.append(s)
        elif self.total < 300000:
            self.total += len(s)
            self.linea.append(s)
            if self.ancla:
                self.ancla[1].append(s)

    def contenido(self):
        self.close()
        self.linea_nueva()
        self.fin_enlace()
        for prioridad in ("main", "article", "cuerpo"):
            textos = [s for modo, s in self.elementos if modo == prioridad and isinstance(s, str)]
            if textos:
                break
        enlaces = [e for modo, e in self.elementos if modo == prioridad and isinstance(e, dict)]
        return limpiar("".join(self.titulo))[:220], textos[:512], enlaces[:128]


class Escritorio(QTabWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("FRANKY 70 · Investigación local")
        self.resize(1200, 830)
        self.setAcceptDrops(False)
        self.setStyleSheet("QTabBar::tab{padding:10px 16px}QTabBar::tab:selected{color:#005459; background:#d5f5ee}")
        self.panel = Pagina()
        self.addTab(self.panel, "FRANKY   •   Pulso")
        self.panel.setHtml("<h2>FRANKY 70</h2><p>Preparando la primera lectura…</p>")
        self.fuentes = {}
        self.pendiente = bytearray()
        self.tubo = QSocketNotifier(sys.stdin.fileno(), QSocketNotifier.Read)
        self.tubo.activated.connect(self.leer)

    def leer(self, _):
        data = os.read(sys.stdin.fileno(), 65536)
        if not data:
            self.tubo.setEnabled(False)
            self.close()
            return
        self.pendiente.extend(data)
        if len(self.pendiente) > 34 * 1024 * 1024:
            self.close()
            return
        while b"\n" in self.pendiente:
            linea, _, self.pendiente = self.pendiente.partition(b"\n")
            n = None
            try:
                solicitud = json.loads(linea)
                n = solicitud["n"]
                respuesta = {"n": n, "datos": self.atender(solicitud)}
            except Exception:
                respuesta = {"n": n, "error": True}
            try:
                print(json.dumps(respuesta, ensure_ascii=True), flush=True)
            except BrokenPipeError:
                self.close()
                break

    def atender(self, s):
        if s["accion"] == "inicio":
            return True
        if s["accion"] == "panel":
            barra = self.panel.verticalScrollBar()
            anterior = barra.value()
            self.panel.setHtml(s["html"])
            barra.setValue(anterior)
            return True
        if s["accion"] == "captura":
            f = QBuffer()
            f.open(QIODevice.WriteOnly)
            anterior = self.currentIndex()
            try:
                self.setCurrentIndex(0)
                if not self.grab().save(f, "PNG"):
                    raise ValueError("No se pudo capturar la ventana")
            finally:
                self.setCurrentIndex(anterior)
            return base64.b64encode(f.data()).decode("ascii")
        if s["accion"] != "leer" or s["i"] not in range(4):
            raise ValueError("Acción desconocida")
        i = s["i"]
        if i not in self.fuentes:
            self.fuentes[i] = Pagina()
            self.addTab(self.fuentes[i], "")
        fuente = self.fuentes[i]
        if s["tipo"] in ("text/plain", "text/markdown"):
            titulo, textos, enlaces = "", s["html"].splitlines()[:512], []
        else:
            parser = Lector()
            parser.feed(s["html"])
            titulo, textos, enlaces = parser.contenido()
        # El HTML del sitio nunca llega al widget. Renderizamos sus párrafos
        # ya filtrados y escapados. El lector vuelve a consultar el documento.
        cuerpo = "\n".join(textos)[:32768]
        subtitulo = titulo or (textos[0][:180] if textos else "") or s["url"]
        indice = self.indexOf(fuente)
        self.setTabText(indice, s["id"] + " · " + subtitulo[:18].replace("&", "&&"))
        self.setTabToolTip(indice, escape(s["url"]))
        fuente.setHtml('<p style="color:#106557">'+escape(s["url"])+'</p><h2>'+escape(subtitulo)+'</h2>'
                       + "".join("<p>"+escape(t)+"</p>" for t in cuerpo.splitlines() if t.strip()))
        bloque = fuente.document().begin().next().next()
        visibles = []
        while bloque.isValid():
            if bloque.isVisible() and bloque.text().strip():
                visibles.append(bloque.text())
            bloque = bloque.next()
        return {"titulo": titulo, "bloques": visibles, "enlaces": enlaces}


if __name__ == "__main__":
    app = QApplication(["FRANKY"])
    if sys.argv[1] == "ventana" and app.platformName() in ("offscreen", "minimal"):
        raise SystemExit(1)
    ventana = Escritorio()
    ventana.show()
    sys.exit(app.exec_())

