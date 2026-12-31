"""Offline tests for the FRANKY desktop form. Run with /usr/bin/python3 -B."""

import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
ROOT = Path(__file__).resolve().parents[1]
ELF = ROOT / "bin" / "franky-mx"
sys.path.insert(0, str(ROOT))
from PyQt5.QtGui import QImage
from PyQt5.QtWidgets import QApplication, QComboBox, QFileDialog, QMessageBox, QPlainTextEdit
from desktop.tools_ui import ToolForm


class EditorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = QApplication.instance() or QApplication([])

    def setUp(self):
        self.form = ToolForm()
        self.form.setFixedSize(530, 320)
        self.form.show()

    def tearDown(self):
        self.form.close()
        self.app.processEvents()

    def fill(self, tool, action=None, hand=1, **fields):
        self.form.select(tool, action)
        for name, field in self.form.fields.items():
            value = fields.get(name, "")
            if isinstance(field, QComboBox):
                item = field.findData(value) if name in fields else 0
                self.assertNotEqual(item, -1)
                field.setCurrentIndex(item)
            elif isinstance(field, QPlainTextEdit):
                field.setPlainText(value)
            else:
                field.setText(str(value))
        return self.form.task(hand)

    def test_catalog(self):
        catalog = json.loads(subprocess.check_output([ELF, "catalog"]))["tools"]
        form = self.form
        self.assertEqual(len(catalog), 13)
        self.assertEqual(form.tool.count(), len(catalog))
        count = 0
        for tool in catalog:
            key = tool["tool"]
            form.select(key)
            self.assertEqual(form.tool.currentText(), tool["label"])
            actions = tool["actions"].split() or [None]
            self.assertEqual(form.action.count(), len(actions))
            fields = set()
            for action in actions:
                form.select(key, action)
                self.app.processEvents()
                self.assertEqual(form.action.currentData(), action)
                fields.update(form.fields)
                self.assertLessEqual(form.minimumSizeHint().width(), 530)
                count += 1
            self.assertSetEqual(fields, set(tool["fields"].split()) - {"confirm"})
        self.assertEqual(count, 32)

    def test_terminal_formats(self):
        task = self.fill("terminal", "test", source="suma.mx", entry="suma", args="40, 2",
                         expected_value="42", destination="prohibido.elf", expected_stdout="Texto")
        self.assertEqual(task, dict(hand=1, tool="terminal", action="test", source="suma.mx",
                                   entry="suma", args=[40, 2], expected_value="42"))
        self.form.fields["source"].setText("prueba.c")
        self.assertEqual(self.form.task(4), dict(hand=4, tool="terminal", action="test",
                         source="prueba.c", destination="prohibido.elf", expected_stdout="Texto"))
        maximum = str(2**64-1)
        self.assertEqual(self.fill("terminal", "test", source="u64.mx", entry="mx",
                                   expected_value=maximum)["expected_value"], maximum)

    def test_reject(self):
        for tool, action, fields in [
            ("notebook", "append", {"text": "á"*8193}),
            ("notebook", "get", {"id": 0}),
            ("notebook", "list", {"limit": 101}),
            ("copy", None, {"source": "a", "destination": "a"}),
            ("clipboard", "copy", {"source": "a", "text": "dato"}),
            ("clipboard", "copy", {}),
            ("meter", "benchmark", {"source": "a", "samples": 129}),
            ("meter", "system", {"hand": 0}),
            ("meter", "system", {"hand": True}),
            ("restore", "undo", {"source": "a", "expected_sha256": "abc"}),
            ("replace", None, dict(source="a", destination="b", pattern="ñ", replacement="o")),
            ("terminal", "test", dict(source="x.mx", entry="f", args="3, -1")),
            ("terminal", "test", dict(source="x.mx", entry="f", args=str(2**53))),
            ("terminal", "test", dict(source="x.mx", entry="f", expected_value=str(2**64))),
            ("terminal", "build", {"source": "x.mx"}),
            ("debug", "test", {"source": "x.c", "timeout_ms": 99}),
            ("debug", "test", {"source": "x.mx"}),
            ("media", "resize", dict(source="a.png", destination="b.webp")),
            ("media", "trim", dict(source="a.png", destination="b.webp", start_ms=20)),
            ("media", "edit", dict(source="x.wav", destination="b.flac", width=40)),
            ("media", "edit", dict(source="x.png", destination="b.jpg", crop_h=12)),
            ("media", "convert", dict(source="x.png", destination="b.wav")),
        ]:
            with self.subTest(tool=tool, action=action, fields=fields), self.assertRaises(ValueError):
                self.fill(tool, action, **fields)
        for name in ("", ".", "..", ".oculto", "x/y", "x\\y", "-", "á"*81):
            with self.assertRaises(ValueError):
                self.fill("hash", source=name)

    def test_restore_permission(self):
        task = self.fill("restore", "undo", source="nota.txt", expected_sha256="AB"*32)
        self.assertNotIn("confirm", task)
        self.assertEqual(task["expected_sha256"], "ab"*32)
        self.form.fields["source"].setText("otra.txt")
        with self.assertRaises(ValueError):
            self.form.task(2)

    def test_file_picker(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "nota.txt").write_text("texto")
            (root / "link").symlink_to("nota.txt")
            self.form.set_project(root)
            self.form.select("hash")
            field = self.form.fields["source"]
            with patch.object(QFileDialog, "getOpenFileName", return_value=(str(root / "nota.txt"), "")):
                field.actions()[0].trigger()
                self.assertEqual(field.text(), "nota.txt")
            with patch.object(QFileDialog, "getOpenFileName", return_value=(str(root / "link"), "")), \
                    patch.object(QMessageBox, "warning") as warn:
                field.actions()[0].trigger()
                warn.assert_called_once()
                self.assertEqual(field.text(), "nota.txt")

    def test_project_draft_isolation(self):
        with tempfile.TemporaryDirectory() as folder:
            self.form.set_project(folder)
            self.fill("notebook", "append", text="Borrador del proyecto")
            self.form.set_project(folder)
            self.assertEqual(self.form.task(1)["text"], "Borrador del proyecto")
            self.form.set_project(None)
            self.assertEqual(self.form.fields["text"].toPlainText(), "")

    def test_native_tasks(self):
        # Exercise the native adapter with generated test files only.
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            root = base / "proyecto"
            root.mkdir()
            env = dict(os.environ, FRANKY_HOME=str(base / "state"), FRANKY_SESSION_FILE=str(base / "key"))
            env.pop("FRANKY_SESSION_FD", None)
            subprocess.run([ELF, "pair", env["FRANKY_SESSION_FILE"]], env=env, check=True, capture_output=True)
            (root / "texto.txt").write_text("Mundo X")
            (root / "igual.txt").write_text("Mundo X")
            (root / "suma.mx").write_text("backend system; fn suma(a:u64,b:u64)->u64 { return a+b; }")
            (root / "prueba.c").write_text('#include <stdio.h>\nint main(void){puts("OK");return 0;}')
            image = QImage(3, 2, QImage.Format_ARGB32)
            image.fill(0xff002244)
            self.assertTrue(image.save(str(root / "foto.png")))
            tasks = [
                self.fill("notebook", "append", 1, text="Mi primera prueba"),
                self.fill("terminal", "test", 2, source="suma.mx", entry="suma", args="40,2", expected_value="42"),
                self.fill("debug", "test", 3, source="prueba.c", expected_stdout="OK\n"),
                self.fill("meter", "benchmark", 4, source="texto.txt", samples=2),
                self.fill("media", "edit", 1, source="foto.png", destination="giro.png", turn=90),
                self.fill("clipboard", "copy", 2, text="independiente"),
                self.fill("restore", "save", 3, source="texto.txt"),
                self.fill("hash", None, 4, source="texto.txt"),
                self.fill("compare", None, 1, source="texto.txt", other="igual.txt"),
                self.fill("copy", None, 2, source="texto.txt", destination="copia.txt"),
                self.fill("scan", None, 3, source="texto.txt", pattern="X"),
                self.fill("replace", None, 4, source="texto.txt", destination="nuevo.txt", pattern="X", replacement="Z"),
                self.fill("note", None, 1, text="¡Hola!", destination="nota.txt"),
            ]
            run = subprocess.run([ELF, "run", root, "-", "--allow-exec"], input=json.dumps(tasks),
                                 capture_output=True, text=True, env=env, timeout=60)
            events = [json.loads(row) for row in run.stdout.splitlines()]
            self.assertEqual(run.returncode, 0, [e for e in events if e.get("error")])
            final = {e["tool"]: e["result"] for e in events if e["event"] == "task_verified"}
            self.assertEqual(len(final), 13)
            self.assertEqual(final["hash"]["sha256"], hashlib.sha256(b"Mundo X").hexdigest())
            self.assertEqual(final["scan"]["metric"], 1)
            self.assertTrue(final["compare"]["equal"])
            self.assertEqual((root / "nuevo.txt").read_text(), "Mundo Z")
            self.assertEqual((root / "nota.txt").read_text(), "¡Hola!")
            self.assertEqual(QImage(str(root / "giro.png")).width(), 2)


if __name__ == "__main__":
    unittest.main()
