#!/usr/bin/python3
"""FRANKY's graphical launcher and Handky desktop surface. No chat listener."""
import hashlib
import json
import os
import stat
import sys
import time
from pathlib import Path

from PyQt5.QtCore import Qt, QProcess, QTimer, QPoint
from PyQt5.QtGui import QIcon, QKeySequence
from PyQt5.QtWidgets import (
    QApplication, QButtonGroup, QComboBox, QFileDialog, QFrame, QHBoxLayout,
    QLabel, QListWidget, QMessageBox, QPlainTextEdit, QPushButton,
    QScrollArea, QShortcut, QSizePolicy, QTabWidget, QVBoxLayout, QWidget,
)
from tools_ui import ToolForm, TOOLS
from visual import Floating, Bubble, Satellite, Hand, ICON, bounded, clock

HERE = Path(__file__).resolve().parent
PANEL = "/usr/local/bin/reverse-panel"


def label(text, name=""):
    item = QLabel(text)
    item.setTextFormat(Qt.PlainText)
    item.setObjectName(name)
    return item


def button(text, fn, name="", tip=""):
    item = QPushButton(text)
    item.setObjectName(name)
    item.clicked.connect(lambda checked=False: fn())
    item.setCursor(Qt.PointingHandCursor)
    if tip:
        item.setToolTip(tip)
        item.setAccessibleName(tip)
    return item


def row(*items):
    layout = QHBoxLayout()
    for item in items:
        if item is None:
            layout.addStretch(1)
        else:
            layout.addWidget(item)
    return layout


def surface(window):
    root = QVBoxLayout(window)
    root.setContentsMargins(0, 0, 0, 0)
    frame = QFrame()
    frame.setObjectName("surface")
    root.addWidget(frame)
    layout = QVBoxLayout(frame)
    layout.setSpacing(10)
    layout.setContentsMargins(17, 14, 17, 15)
    return layout


def robot(size):
    view = label("")
    view.setPixmap(QIcon(ICON).pixmap(size, size))
    return view


def message(parent, title, text, question=False):
    dialog = QMessageBox(parent)
    dialog.setWindowTitle(title)
    dialog.setTextFormat(Qt.PlainText)
    dialog.setText(str(text))
    if question:
        dialog.setStandardButtons(QMessageBox.Yes | QMessageBox.No)
        dialog.button(QMessageBox.Yes).setText("Autorizar")
        dialog.button(QMessageBox.No).setText("Cancelar")
        dialog.setDefaultButton(QMessageBox.No)
    return dialog.exec_() == QMessageBox.Yes


def show_panel(owner):
    if not os.access(PANEL, os.X_OK) or not QProcess.startDetached(PANEL, ["franky"]):
        message(owner, "FRANKY", "El panel original de RDL no está instalado en este equipo. Handky puede funcionar por separado.")


def dock(window):
    geometry = QApplication.primaryScreen().availableGeometry()
    window.move(bounded(geometry.bottomRight()-QPoint(window.width()+20,window.height()+20),
                        window.size(),geometry))


class Launcher(Floating):
    def __init__(self, work):
        super().__init__()
        self.setWindowTitle("FRANKY")
        layout = surface(self)
        layout.addLayout(row(robot(46), label("FRANKY", "title"), None,
                             button("×", self.close, tip="Salir de FRANKY")))
        layout.addWidget(label("TRABAJO", "tag"))
        self.work_button = button("Handky    ·    Abrir taller", lambda: self.select(work.expand), "primary")
        self.panel = button("Panel de FRANKY", self.original)
        layout.addWidget(self.work_button)
        layout.addWidget(button("Dejar burbuja en el escritorio", lambda: self.select(work.collapse)))
        if os.access(PANEL, os.X_OK):
            layout.addWidget(self.panel)
        self.adjustSize()
        self.resize(max(320,self.width()), self.height())
        dock(self)
        self.work_button.setFocus()

    def original(self):
        show_panel(self)
        self.close()

    def select(self, target):
        target()
        self.hide()

    def closeEvent(self, event):
        QApplication.quit()


class Workspace(Floating):
    def __init__(self):
        super().__init__()
        self.project = ""
        self.selected = 1
        self.queue = []
        self.pending = {}
        self.counter = 0
        self.changing = self.running = self.stopping = False
        self.assigned = set()
        self.started = self.total = 0
        self.buffer = bytearray()
        self.bridge = QProcess(self)
        self.bridge.readyReadStandardOutput.connect(self.receive)
        self.bridge.setProcessChannelMode(QProcess.ForwardedErrorChannel)
        self.bridge.finished.connect(self.disconnected)
        self.bridge.errorOccurred.connect(self.process_error)
        self.bubble = Bubble(self)
        self.make_ui()
        self.badges = [Satellite(hand) for hand in self.hands]
        self.timer = QTimer(self)
        self.timer.timeout.connect(self.tick)
        self.timer.start(100)
        self.controls()
        area = QApplication.primaryScreen().availableGeometry()
        self.resize(min(660,area.width()-12),min(602,area.height()-20))
        dock(self)
        dock(self.bubble)
        QShortcut(QKeySequence("Escape"), self, activated=self.collapse)
        QShortcut(QKeySequence("Ctrl+O"), self, activated=self.choose)

    def make_ui(self):
        main = surface(self)
        self.clock = label("00:00.0", "tag")
        main.addLayout(row(robot(39), label("Handky", "title"), label("  /  FRANKY","muted"),
                           None, self.clock, button("−", self.collapse, tip="Reducir a burbuja"),
                           button("×", self.close, tip="Cerrar Handky")))
        self.path = label("Elige la carpeta en la que trabajarán las manos.", "muted")
        self.path.setSizePolicy(QSizePolicy.Ignored, QSizePolicy.Preferred)
        self.pick = button("Abrir proyecto", self.choose)
        pathrow = row(self.pick, self.path)
        pathrow.setStretch(1,1)
        if os.access(PANEL, os.X_OK):
            pathrow.addWidget(button("Panel de FRANKY", lambda: show_panel(self)))
        main.addLayout(pathrow)
        self.hands = [Hand(i) for i in range(1,5)]
        self.group = QButtonGroup(self)
        strip = QHBoxLayout()
        for i, hand in enumerate(self.hands,1):
            self.group.addButton(hand, i)
            hand.clicked.connect(lambda checked,n=i:self.select_hand(n))
            strip.addWidget(hand,1)
        self.hands[0].setChecked(True)
        main.addLayout(strip)
        self.tabs = QTabWidget()
        self.tabs.tabBar().setDrawBase(False)
        self.tabs.setUsesScrollButtons(True)
        main.addWidget(self.tabs,1)
        editor = QWidget()
        col = QVBoxLayout(editor)
        col.setContentsMargins(0,10,0,0)
        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        self.form = ToolForm()
        scroll.setWidget(self.form)
        col.addWidget(scroll,1)
        self.fingerprint = button("Calcular huella", self.fill_hash)
        self.form.tool.currentIndexChanged.connect(self.update_hash_button)
        self.form.action.currentIndexChanged.connect(self.update_hash_button)
        self.update_hash_button()
        self.enqueue = button("+ Añadir a la cola",self.add_task)
        self.execute = button("Ejecutar en F1",self.single,"primary")
        col.addLayout(row(self.fingerprint,None,self.enqueue,self.execute))
        self.tabs.addTab(editor,"Herramientas")
        queued = QWidget()
        col = QVBoxLayout(queued)
        col.setContentsMargins(0,10,0,0)
        self.tasks = QListWidget()
        self.tasks.currentRowChanged.connect(self.controls)
        col.addWidget(self.tasks)
        self.after = QComboBox()
        self.after.setAccessibleName("Dependencia de la tarea seleccionada")
        self.after.activated.connect(self.dependency)
        self.remove = button("Quitar",self.remove_task)
        self.run = button("Ejecutar cola", self.batch, "primary")
        col.addLayout(row(self.after,None,self.remove,self.run))
        self.tabs.addTab(queued,"Cola · 0")
        notes = QWidget()
        col = QVBoxLayout(notes)
        col.setContentsMargins(0,10,0,0)
        self.notes = QPlainTextEdit()
        self.notes.setReadOnly(True)
        self.notes.setPlaceholderText("Elige una mano y consulta su cuaderno.")
        self.read = button("Leer cuaderno F1", self.read_notes)
        col.addLayout(row(self.read, None, button("Nueva entrada", self.new_note)))
        col.addWidget(self.notes)
        self.tabs.addTab(notes,"Cuadernos")
        self.log = QPlainTextEdit()
        self.log.setReadOnly(True)
        self.log.setMaximumBlockCount(1600)
        self.log.setPlaceholderText("Aquí verás lo que hace cada mano y los resultados comprobados.")
        self.tabs.addTab(self.log,"Actividad")
        self.details = QPlainTextEdit()
        self.details.setReadOnly(True)
        self.details.setMaximumBlockCount(5000)
        self.details.setPlaceholderText("Recibos técnicos del proyecto actual.")
        self.tabs.addTab(self.details,"Recibos")
        self.feedback = label("En espera de proyecto", "muted")
        self.feedback.setSizePolicy(QSizePolicy.Ignored,QSizePolicy.Preferred)
        self.measure = button("Probar 4 manos",self.four, tip="Consultar los recursos del sistema con cuatro manos")
        self.stop = button("Cancelar", self.cancel, "danger")
        bottom = row(self.feedback,self.measure,self.stop)
        bottom.setStretch(0,1)
        main.addLayout(bottom)

    def expand(self):
        self.show()
        self.raise_()
        self.activateWindow()
        self.bubble.hide()
        for badge in self.badges:
            badge.hide()

    def collapse(self):
        self.bubble.refresh()
        self.bubble.show()
        self.hide()

    def elapsed(self):
        return int((time.monotonic()-self.started)*1000) if self.running else self.total

    def tick(self):
        if self.bubble.isVisible():
            self.bubble.refresh()
            pos = 0
            for i,badge in enumerate(self.badges,1):
                visible = self.running and i in self.assigned
                badge.follow(self.bubble, visible, pos)
                pos += int(visible)
        if self.running:
            self.clock.setText(clock(self.elapsed()))
            for h in self.hands:
                h.update()

    def select_hand(self,n):
        if n != self.selected:
            self.notes.clear()
        self.selected = n
        self.hands[n-1].setChecked(True)
        self.read.setText("Leer cuaderno F%d" % n)
        self.execute.setText("Ejecutar en F%d" % n)

    def feedback_text(self, text):
        self.feedback.setToolTip(text)
        self.feedback.setText(self.feedback.fontMetrics().elidedText(
            text, Qt.ElideRight, max(190, self.feedback.width())))

    def error(self,text):
        self.feedback_text("Revisa la actividad")
        self.log.appendPlainText("Error · "+str(text))
        self.tabs.setCurrentIndex(3)

    def controls(self):
        ready = bool(self.project) and not self.changing
        free = ready and not self.running
        self.pick.setEnabled(not self.running and not self.changing and not self.queue)
        self.pick.setToolTip("Vacía la cola antes de cambiar de proyecto." if self.queue else "Abrir carpeta")
        self.read.setEnabled(ready)
        self.execute.setEnabled(free)
        self.enqueue.setEnabled(free and len(self.queue)<64)
        self.fingerprint.setEnabled(free)
        self.measure.setEnabled(free)
        self.stop.setEnabled(self.running)
        self.run.setEnabled(free and bool(self.queue))
        idx = self.tasks.currentRow()
        self.remove.setEnabled(free and 0 <= idx < len(self.queue))
        self.after.setEnabled(free and 0 < idx < len(self.queue))
        self.after.clear()
        self.after.addItem("Sin dependencia")
        if 0 <= idx < len(self.queue):
            for i in range(idx):
                self.after.addItem("Después de tarea %d" % (i+1))
            self.after.setCurrentIndex(self.queue[idx].get("after",[-1])[0]+1)

    def choose(self):
        if not self.pick.isEnabled():
            return
        folder = QFileDialog.getExistingDirectory(self,"Carpeta de trabajo",self.project or str(Path.home()))
        if folder:
            self.open_project(folder)

    def open_project(self, folder):
        if self.changing or self.running or self.queue:
            return
        self.changing = True
        self.controls()
        self.send("open",self.opened,project=str(Path(folder).resolve()))

    def opened(self, state):
        self.changing = False
        if state:
            self.project = state["project"]
            self.path.setText(self.path.fontMetrics().elidedText(self.project,Qt.ElideMiddle,max(180,self.path.width())))
            self.path.setToolTip(self.project)
            self.form.set_project(self.project)
            self.pick.setText("Cambiar carpeta")
            self.log.clear()
            self.details.clear()
            self.notes.clear()
            self.feedback_text("Elige una mano y una herramienta.")
            self.clock.setText("00:00.0")
        self.controls()

    def send(self, op, callback=None, **payload):
        if self.bridge.state() == QProcess.NotRunning:
            self.bridge.start("node",[str(HERE/"host.cjs")])
            if not self.bridge.waitForStarted(2500):
                if callback:
                    callback(None)
                return
        self.counter += 1
        item = dict(id=self.counter,op=op,**payload)
        data = (json.dumps(item,ensure_ascii=False)+"\n").encode()
        self.pending[self.counter] = callback
        if self.bridge.write(data)<0:
            self.pending.pop(self.counter,None)
            self.error("Falló el canal local del motor.")
            if callback:
                callback(None)

    def receive(self):
        self.buffer.extend(bytes(self.bridge.readAllStandardOutput()))
        while b"\n" in self.buffer:
            line, _, self.buffer = self.buffer.partition(b"\n")
            try:
                msg = json.loads(line)
            except ValueError:
                self.error("Evento ilegible del motor")
                continue
            kind = msg.get("type")
            if kind == "state":
                for h in msg["state"].get("hands",[]):
                    if self.running and h["hand"] in self.assigned and h["status"]=="idle":
                        h = dict(h,status="preparing")
                    self.hands[h["hand"]-1].set_lane(h)
            elif kind == "event":
                self.event_log(msg["event"])
            elif kind == "approveRestore":
                c = msg["change"]
                self.expand()
                approved = not self.stopping and message(self,"Confirmar versión",
                    "¿Autorizar %s en F%d?\n\n%s\n%s\n\nHuella actual\n%s" % (
                        "deshacer" if c["action"]=="undo" else "rehacer",c["hand"],
                        c["project"],c["source"],c["expected_sha256"]),True)
                self.send("approveRestore",token=msg["token"],approved=approved)
            else:
                callback = self.pending.pop(msg.get("id"),None)
                if not msg.get("ok"):
                    self.error(msg.get("error","Error del anfitrión"))
                if callback:
                    callback(msg.get("result") if msg.get("ok") else None)

    def event_log(self, e):
        name = e["event"]
        who = "F%d  ·  " % e["hand"] if e.get("hand") else ""
        tool = e.get("label",e.get("tool",""))
        if name in ("task_verified","task_failed","task_blocked","mission_rejected"):
            self.details.appendPlainText(json.dumps(e,ensure_ascii=False,indent=2)[:65000])
        if name=="brain_contract":
            text = "Encargo confirmado  ·  PID %d" % e["brain_pid"]
        elif name=="task_started":
            plan = TOOLS.get(e.get("tool"))
            action = plan[1].get(e.get("action"), ("",))[0] if plan else ""
            text = "  ·  ".join(v for v in (tool,action,e.get("source")) if v)
        elif name=="task_verified":
            r = e.get("result",{})
            text = "✓ %s  ·  %.2f ms" % (tool,e["elapsed_ns"]/1e6)
            if e.get("tool")=="meter" and r.get("action")=="system":
                text += "  ·  %s CPU lógicas" % r.get("logical_cpu","—")
                if r.get("available_kib",-1)>=0:
                    text += "  ·  %.0f MiB disponibles" % (r["available_kib"]/1024)
            elif "entries" in r:
                text += "  ·  %d entradas" % len(r["entries"])
                text += "".join("\n#%s   %s   %s" % (v["id"],v["title"],v["text"]) for v in r["entries"])
            elif "entry" in r:
                text += "\n"+r["entry"]["text"]
            elif "p95_ns" in r:
                text += "  ·  p95 %.3f ms" % (r["p95_ns"]/1e6)
            elif r.get("destination"):
                text += "  ·  "+r["destination"]
            elif "version" in r:
                text += "  ·  Versión %s" % r["version"]
            elif "versions" in r:
                text += "  ·  %d versiones. Ver Recibos." % len(r["versions"])
            elif "id" in r:
                text += "  ·  Entrada #%s" % r["id"]
            elif "metric" in r:
                text += "  ·  Resultado %s" % r["metric"]
            elif "bytes" in r:
                text += "  ·  %s bytes" % r["bytes"]
            elif "value" in r:
                text += "  ·  Resultado %s" % r["value"]
        elif name=="brain_review":
            text = "Resultado revisado"
        elif name in {"task_failed","task_blocked","mission_rejected","brain_review_failed"}:
            text = "%s  ·  %s" % (tool,e.get("error") or e.get("reason") or name)
            if e.get("result"):
                text+="  ·  Consulta Recibos"
        else:
            return
        self.log.appendPlainText(who+text)

    def update_hash_button(self):
        self.fingerprint.setVisible("expected_sha256" in self.form.fields)

    def fill_hash(self):
        fields = self.form.fields
        if "expected_sha256" not in fields or not self.project:
            return
        try:
            name = fields["source"].text()
            if not name or name in (".","..") or Path(name).name != name:
                raise ValueError("Selecciona el archivo del proyecto.")
            fd = os.open(Path(self.project)/name, os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
            with os.fdopen(fd,"rb") as f:
                info = os.fstat(fd)
                if not stat.S_ISREG(info.st_mode) or info.st_size>32*1024*1024:
                    raise ValueError("Se necesita un archivo regular de hasta 32 MiB.")
                data = f.read(32*1024*1024+1)
            if len(data)!=info.st_size:
                raise ValueError("El archivo cambió durante la lectura.")
            fields["expected_sha256"].setText(hashlib.sha256(data).hexdigest())
        except (ValueError,OSError) as exc:
            message(self, "Huella del archivo", exc)

    def new_note(self):
        self.tabs.setCurrentIndex(0)
        self.form.select("notebook","append")

    def read_notes(self):
        hand = self.selected
        project = self.project
        def display(result):
            if not result or self.selected != hand or self.project != project:
                return
            self.notes.setPlainText("\n\n".join(
                "#%s    %s\n%s%s" % (r["id"],r.get("title") or r.get("kind",""),r.get("text",""),
                    " …" if r.get("truncated") else "") for r in result["entries"]
            ) or "El cuaderno de F%d aún está vacío." % hand)
        self.send("read",display,request={"tool":"notebook","action":"list","hand":hand,"limit":30})

    def draft(self):
        try:
            return self.form.task(self.selected)
        except ValueError as exc:
            message(self, "Revisa la tarea", exc)
            return None

    def single(self):
        task = self.draft()
        if task:
            self.submit([task])

    def four(self):
        self.submit([{"hand":i,"tool":"meter","action":"system"} for i in range(1,5)])

    def add_task(self):
        task = self.draft()
        if task and len(self.queue)<64:
            self.queue.append(task)
            self.refresh_queue(len(self.queue)-1)
            self.feedback_text("Tarea %d añadida. Abre Cola para ejecutar." % len(self.queue))

    def refresh_queue(self, index=0):
        self.tasks.blockSignals(True)
        self.tasks.clear()
        for i, task in enumerate(self.queue):
            dep = task.get("after")
            name, actions = TOOLS[task["tool"]]
            action = actions.get(task.get("action"),("",))[0]
            self.tasks.addItem("%d   F%d  ·  %s   %s   %s%s" % (i+1,task["hand"],name,
                action,task.get("source",task.get("destination","")),("  ←  %d" % (dep[0]+1)) if dep else ""))
            self.tasks.item(i).setToolTip(json.dumps(task,ensure_ascii=False,indent=2)[:900])
        self.tasks.setCurrentRow(min(index,len(self.queue)-1))
        self.tasks.blockSignals(False)
        self.tabs.setTabText(1,"Cola · %d" % len(self.queue))
        self.controls()

    def dependency(self, index):
        i = self.tasks.currentRow()
        if 0 < i < len(self.queue) and index<=i:
            if index:
                self.queue[i]["after"] = [index-1]
            else:
                self.queue[i].pop("after",None)
            self.refresh_queue(i)

    def remove_task(self):
        i = self.tasks.currentRow()
        if 0 <= i < len(self.queue):
            if any(i in task.get("after",[]) for task in self.queue):
                message(self,"Dependencia activa","Quita primero las dependencias de esta tarea.")
                return
            self.queue.pop(i)
            for task in self.queue:
                if task.get("after") and task["after"][0]>i:
                    task["after"][0] -= 1
            self.refresh_queue(i)

    def batch(self):
        self.submit(list(self.queue),queued=True)

    def submit(self, tasks, queued=False):
        if not self.project or self.running or not tasks:
            return
        code = [t for t in tasks if t["tool"] in {"terminal","debug"}]
        if code and not message(self, "Permiso para ejecutar código",
             "Solo para código de confianza. Las pruebas se ejecutan con tu usuario de Linux, sin aislamiento completo.\n\n"
             +self.project+"\n"+"\n".join("F%d · %s" % (t["hand"],t["source"]) for t in code)
             +"\n\n¿Autorizar este lote?",True):
            return
        self.assigned = {t["hand"] for t in tasks}
        self.started = time.monotonic()
        self.running = True
        self.controls()
        self.feedback_text("Preparando el encargo…")
        self.log.appendPlainText("\nHANDKY    /    %d tareas" % len(tasks))
        self.tabs.setCurrentIndex(3)
        def finish(receipt):
            self.total = self.elapsed()
            self.running = False
            self.clock.setText(clock(self.total))
            if receipt:
                ok = receipt.get("code")==0
                if ok and queued:
                    self.queue.clear()
                    self.refresh_queue()
                name = receipt["mission"].get("event")
                state = "Completado" if ok else ("Cancelado" if name=="mission_cancelled" else "Revisar errores")
                text = "%s · %s de %s manos revisaron el resultado" % (state,receipt["reviewed"],receipt["clones"])
                self.feedback_text(text)
                self.log.appendPlainText(text)
            for hand in self.hands:
                if hand.lane.get("status") in ("preparing","ready","working"):
                    hand.set_lane({"status":"interrupted"})
            self.controls()
        self.send("submit", finish, tasks=tasks,allowExec=bool(code))

    def cancel(self):
        if self.running:
            self.stop.setEnabled(False)
            self.feedback_text("Cancelando…")
            self.send("cancel")

    def process_error(self,error):
        if error == QProcess.FailedToStart:
            self.error("No se pudo abrir Node.js. Revisa la instalación y el PATH del escritorio.")

    def disconnected(self,*_):
        if self.stopping:
            QApplication.quit()
            return
        self.pending.clear()
        self.buffer.clear()
        self.running = self.changing = False
        self.project = ""
        self.form.set_project(None)
        self.path.setText("Vuelve a abrir el proyecto.")
        self.notes.clear()
        self.queue.clear()
        self.refresh_queue()
        self.error("Se interrumpió el motor. Comprueba los archivos antes de repetir las tareas.")

    def closeEvent(self,event):
        event.ignore()
        if self.stopping:
            return
        if self.running and not message(self,"Finalizar","¿Cancelar la misión activa y salir?",True):
            return
        if self.queue and not self.running and not message(self,"Cerrar","¿Descartar la cola pendiente y salir?",True):
            return
        self.stopping = True
        if self.bridge.state()==QProcess.NotRunning:
            QApplication.quit()
        else:
            self.send("quit")
            self.bridge.closeWriteChannel()
            self.feedback_text("Cerrando…")
            QTimer.singleShot(15000,self.force_stop)

    def force_stop(self):
        if self.stopping and self.bridge.state()!=QProcess.NotRunning:
            self.bridge.kill()


def main():
    app = QApplication(sys.argv)
    app.setApplicationName("FRANKY")
    app.setWindowIcon(QIcon(ICON))
    app.setQuitOnLastWindowClosed(False)
    work = Workspace()
    menu = Launcher(work)
    if "--handky" in sys.argv:
        work.expand()
    elif "--bubble" in sys.argv:
        work.collapse()
    else:
        menu.show()
    return app.exec_()


if __name__=="__main__":
    sys.exit(main())
