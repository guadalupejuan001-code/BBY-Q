"""Public checkout check for the shell and all graphical forms, no FRANKY data needed."""
import sys
import os
from pathlib import Path

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"desktop"))
from main import QApplication, Launcher, Workspace, TOOLS, QProcess

app = QApplication([])
work = Workspace()
menu = Launcher(work)
menu.show()
menu.work_button.click()
app.processEvents()
assert work.isVisible() and not menu.isVisible()
count = 0
for tool,(_,actions) in TOOLS.items():
    for action in actions:
        work.form.select(tool,action)
        app.processEvents()
        assert work.form.tool.currentData()==tool and work.form.action.currentData()==action
        count += 1
for n,hand in enumerate(work.hands, 1):
    hand.click()
    assert work.selected==n and hand.isChecked()
work.collapse()
app.processEvents()
assert work.bubble.isVisible() and not work.isVisible()
assert work.bridge.state()==QProcess.NotRunning
assert len(TOOLS)==13 and count==32
print("PASS · FRANKY → Handky → burbuja · 4 manos, 13 herramientas y 32 formularios sin activar el motor.")
