"""Exercise real buttons and processes. No access to the user's desktop profile."""
import os
import sys
import tempfile
import hashlib
import time
from pathlib import Path

os.environ.setdefault("QT_QPA_PLATFORM","offscreen")
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"desktop"))
import main
from PyQt5.QtTest import QTest
from PyQt5.QtWidgets import QApplication
from PyQt5.QtCore import Qt, QProcess
from PyQt5.QtGui import QIcon


def wait(predicate, context, timeout=70):
    end = time.monotonic() + timeout
    while not predicate():
        if time.monotonic()>end:
            raise AssertionError(context + " · "+ work.log.toPlainText()[-700:])
        QTest.qWait(20)


def click(button):
    assert button.isEnabled(), button.text()
    QTest.mouseClick(button, Qt.LeftButton)
    app.processEvents()


def save(name, widget):
    if os.getenv("HANDKY_CAPTURES"):
        assert widget.grab().save(str(Path(os.environ["HANDKY_CAPTURES"])/(name+".png")))


with tempfile.TemporaryDirectory() as directory:
    base = Path(directory)
    (base/"RDL").mkdir()
    project = base/"RDL"/"Mundo X"
    project.mkdir()
    os.environ.update(HOME=str(base), FRANKY_HOME=str(base/"local"), XDG_RUNTIME_DIR=str(base))
    app = QApplication([])
    app.setQuitOnLastWindowClosed(False)
    app.setWindowIcon(QIcon(main.ICON))
    work = main.Workspace()
    menu = main.Launcher(work)
    menu.show()
    QTest.qWait(30)
    save("FRANKY",menu)
    click(menu.work_button)
    assert work.isVisible() and not menu.isVisible() and not (base/"local").exists()
    main.QFileDialog.getExistingDirectory=lambda *_: str(project)
    click(work.pick)
    wait(lambda: work.project==str(project),"proyecto")
    assert len(work.hands)==4
    click(work.hands[2])
    assert work.selected==3
    form = work.form
    form.fields["title"].setText("Prueba de escritorio")
    form.fields["text"].setPlainText("Comprobar el acceso a los cuadernos desde RDL.")
    save("Handky",work)
    click(work.enqueue)
    assert len(work.queue)==1 and not work.pick.isEnabled()
    click(work.hands[0])
    form.select("meter","system")
    click(work.enqueue)
    click(work.hands[1])
    form.select("hash")
    (project/"ensayo.mx").write_text("backend system;")
    form.fields["source"].setText("ensayo.mx")
    click(work.enqueue)
    click(work.hands[3])
    form.select("clipboard","copy")
    form.fields["text"].setPlainText("Aislado")
    click(work.enqueue)
    work.tabs.setCurrentIndex(1)
    assert len(work.queue)==4
    work.dependency(2)
    assert work.queue[3]["after"]==[1]
    work.dependency(0)
    assert "after" not in work.queue[3]
    save("Cola",work)
    click(work.run)
    assert work.running
    work.collapse()
    QTest.qWait(220)
    assert work.bubble.isVisible() and not work.isVisible()
    save("Burbuja",work.bubble)
    assert all(b.isVisible() and b.windowFlags() & Qt.WindowTransparentForInput for b in work.badges)
    QTest.mouseClick(work.bubble,Qt.LeftButton)
    assert work.isVisible() and work.running and not any(b.isVisible() for b in work.badges)
    wait(lambda:not work.running,"ejecución")
    log=work.log.toPlainText()
    print(log,flush=True)
    assert not work.queue and log.count("Encargo confirmado")==4 and log.count("Resultado revisado")==4
    assert len(set(h.lane["brain_pid"] for h in work.hands))==4
    assert all(h.lane["status"]=="verified" for h in work.hands)
    save("Resultado",work)
    click(work.hands[2])
    work.tabs.setCurrentIndex(2)
    click(work.read)
    wait(lambda:"Prueba de escritorio" in work.notes.toPlainText(),"cuaderno")
    click(work.hands[3])
    assert not work.notes.toPlainText()
    click(work.read)
    wait(lambda:bool(work.notes.toPlainText()),"cuaderno independiente")
    assert "Prueba de escritorio" not in work.notes.toPlainText()
    work.tabs.setCurrentIndex(0)
    form.select("restore","undo")
    form.fields["source"].setText("ensayo.mx")
    assert work.fingerprint.isVisible()
    click(work.fingerprint)
    assert form.fields["expected_sha256"].text()==hashlib.sha256(b"backend system;").hexdigest()
    form.select("terminal","check")
    form.fields["source"].setText("ensayo.mx")
    seen=[]
    main.message=lambda *args:seen.append(args[1]) or False
    click(work.execute)
    assert seen and not work.running
    click(work.measure)
    assert work.running
    click(work.stop)
    wait(lambda:not work.running,"cancelación")
    assert work.execute.isEnabled()
    work.close()
    wait(lambda:work.bridge.state()==QProcess.NotRunning,"salida")
    print("PASS · FRANKY → Handky · 4 PID, 4 resultados, cuadernos, burbuja, permisos, cancelación y cierre.")
