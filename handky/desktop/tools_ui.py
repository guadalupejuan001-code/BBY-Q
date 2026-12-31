"""Visual editor of a single Handky task. Only the host may grant permissions."""

import json
import re
from pathlib import Path

from PyQt5.QtCore import Qt
from PyQt5.QtWidgets import (
    QComboBox, QFileDialog, QGridLayout, QHBoxLayout, QLabel, QLineEdit,
    QMessageBox, QPlainTextEdit, QSizePolicy, QStyle, QVBoxLayout, QWidget,
)


# Optional fields end with '?'. An absent action is intentionally omitted in the
# plan for tools whose native specification does not advertise any actions.
TOOLS = {
    "notebook": ("Cuaderno", {
        "append": ("Nueva entrada", "kind title? text"),
        "list": ("Buscar entradas", "kind? query? limit? before?"),
        "get": ("Leer entrada", "id"),
    }),
    "terminal": ("Terminal", {
        "build": ("Compilar C o C++", "source destination? timeout_ms?"),
        "test": ("Probar C, C++ o MX", "source entry args? expected_value? destination? expected_stdout? timeout_ms?"),
        "check": ("Validar módulo MX", "source timeout_ms?"),
    }),
    "debug": ("Depurador", {
        "test": ("Diagnosticar C o C++", "source expected_stdout? timeout_ms?"),
    }),
    "meter": ("Medidor", {
        "system": ("Recursos del equipo", ""),
        "benchmark": ("Medir latencia", "source operation samples?"),
    }),
    "media": ("Multimedia", {
        "inspect": ("Ver metadatos", "source"),
        "convert": ("Convertir formato", "source destination"),
        "rotate": ("Girar", "source destination turn"),
        "crop": ("Recortar imagen", "source destination crop_w crop_h crop_x? crop_y?"),
        "resize": ("Cambiar tamaño", "source destination width? height?"),
        "trim": ("Extraer fragmento", "source destination start_ms? duration_ms?"),
        "volume": ("Ajustar volumen", "source destination gain_db"),
        "edit": ("Combinar cambios", "source destination width? height? crop_w? crop_h? crop_x? crop_y? start_ms? duration_ms? turn? gain_db?"),
    }),
    "clipboard": ("Portapapeles", {
        "copy": ("Copiar", "source? text?"),
        "paste": ("Pegar en archivo", "destination"),
        "peek": ("Consultar", "preview"),
        "clear": ("Vaciar", ""),
    }),
    "restore": ("Restaurador", {
        "save": ("Guardar versión", "source"),
        "list": ("Ver historial", "source limit? before?"),
        "recover": ("Recuperar copia", "source version destination"),
        "undo": ("Deshacer", "source expected_sha256"),
        "redo": ("Rehacer", "source expected_sha256"),
    }),
    "hash": ("Verificador", {None: ("Calcular SHA-256", "source")}),
    "compare": ("Comparador", {None: ("Comparar archivos", "source other")}),
    "copy": ("Copia", {None: ("Duplicar archivo", "source destination")}),
    "scan": ("Lupa", {None: ("Contar coincidencias", "source pattern")}),
    "replace": ("Editor", {None: ("Reemplazar en copia", "source pattern replacement destination")}),
    "note": ("Teclado de notas", {None: ("Crear archivo de texto", "destination text")}),
}

LABELS = {
    "source": "Archivo", "destination": "Archivo nuevo", "other": "Comparar con",
    "title": "Título", "text": "Texto", "kind": "Categoría", "query": "Buscar",
    "id": "N.º de entrada", "before": "Antes del n.º", "limit": "Resultados",
    "version": "N.º de versión", "expected_sha256": "SHA-256 actual",
    "expected_stdout": "Salida esperada", "expected_value": "Valor esperado",
    "entry": "Función MX", "args": "Argumentos", "timeout_ms": "Límite (ms)",
    "turn": "Giro", "gain_db": "Nivel (dB)", "start_ms": "Inicio (ms)",
    "duration_ms": "Duración (ms)", "width": "Ancho (px)", "height": "Alto (px)",
    "crop_w": "Ancho recorte", "crop_h": "Alto recorte", "crop_x": "Origen X", "crop_y": "Origen Y",
    "operation": "Operación", "samples": "Muestras", "pattern": "Buscar",
    "replacement": "Sustituir por", "preview": "Contenido",
}

HINTS = {
    "source": "Nombre dentro del proyecto", "other": "Segundo archivo",
    "destination": "Nombre con extensión, sin sobrescribir",
    "expected_sha256": "Huella de 64 caracteres del Verificador",
    "expected_stdout": "Salida exacta, incluidos los saltos de línea",
    "timeout_ms": "15 000", "limit": "20", "samples": "8", "args": "40, 2",
    "entry": "suma", "expected_value": "42", "gain_db": "−60 a +12",
}

HELP = {
    ("clipboard", "copy"): "Elige un archivo o escribe un texto para la mano seleccionada.",
    ("clipboard", "clear"): "Se vaciará solo el portapapeles de esta mano.",
    ("meter", "system"): "Consulta CPU, memoria disponible y actividad de lectura y escritura de Handky.",
    ("media", "inspect"): "Admite PNG, JPG, WebP, WAV, FLAC y MP4 H.264.",
    ("media", "resize"): "Para mantener la proporción, indica solo el ancho o el alto.",
    ("media", "edit"): "Rellena solo los cambios deseados. El recorte usa píxeles.",
    ("media", "trim"): "Indica el inicio, la duración o ambos valores.",
    ("replace", None): "El texto de sustitución debe ocupar los mismos bytes UTF-8.",
    ("terminal", "test"): "Las opciones se adaptan a la extensión del archivo. Usa solo código de confianza.",
    ("debug", "test"): "Ejecuta con ASan y UBSan. Usa solo código de confianza.",
    ("restore", "undo"): "Se sustituirá el archivo actual tras confirmar su huella.",
    ("restore", "redo"): "Se sustituirá el archivo actual tras confirmar su huella.",
}

# JSON passes through a Node host. Keep integers exactly representable there.
MAX_SAFE = 2**53 - 1
RANGES = {
    "id": (1, MAX_SAFE), "version": (1, MAX_SAFE), "before": (1, MAX_SAFE),
    "limit": (1, 100), "samples": (1, 128), "timeout_ms": (100, 60000),
    "gain_db": (-60, 12), "start_ms": (0, 599999), "duration_ms": (1, 600000),
    "crop_x": (0, 8191), "crop_y": (0, 8191), "width": (1, 8192),
    "height": (1, 8192), "crop_w": (1, 8192), "crop_h": (1, 8192),
}

CHOICES = {
    "kind": [("Conocimiento", "knowledge"), ("Progreso", "progress"),
             ("Hipótesis", "hypothesis"), ("Decisión", "decision")],
    "turn": [("90°", 90), ("180°", 180), ("270°", 270)],
    "operation": [("Lectura", "read"), ("Cálculo de SHA-256", "hash")],
    "preview": [("Solo metadatos", False), ("Vista previa de texto", True)],
}

GROUPS = {
    **dict.fromkeys(["png", "jpg", "jpeg", "webp"], "imagen"),
    "wav": "audio", "flac": "audio", "mp4": "video",
}


def _media_check(task):
    def group(key):
        return GROUPS.get(Path(task[key]).suffix.lower().lstrip("."))

    kind, action = group("source"), task["action"]
    if not kind:
        raise ValueError(HELP["media", "inspect"])
    if action == "inspect":
        return
    if group("destination") != kind:
        raise ValueError("El archivo nuevo debe pertenecer a la misma categoría de medio.")
    editing = set(task) - {"source", "destination", "hand", "tool", "action"}
    if not editing and action != "convert":
        raise ValueError("Indica al menos un parámetro de edición.")
    if editing & {"crop_x", "crop_y", "crop_w", "crop_h"} and not {"crop_w", "crop_h"} <= editing:
        raise ValueError("Completa el ancho y el alto del recorte.")
    if kind == "audio" and editing - {"start_ms", "duration_ms", "gain_db"}:
        raise ValueError("El audio solo admite duración, inicio y volumen.")
    if kind == "imagen" and editing & {"start_ms", "duration_ms", "gain_db"}:
        raise ValueError("Una imagen fija no admite tiempo ni volumen.")
    if kind == "video" and any(task.get(k, 0) % 2 for k in ("width", "height")):
        raise ValueError("Escribe dimensiones pares para exportar MP4.")


def _checked(key, text, tool):
    label = LABELS[key]
    if "\x00" in text:
        raise ValueError(f"{label} contiene un carácter nulo.")
    size = len(text.encode("utf-8"))
    limits = {"title": 256, "query": 256, "expected_stdout": 32768,
              "pattern": 256, "text": 16384 if tool == "notebook" else 1048576}
    if size > limits.get(key, 1048576):
        raise ValueError(f"{label} admite hasta {limits.get(key, 1048576)} bytes UTF-8.")
    if key in {"source", "other", "destination"}:
        if size > 160 or text.startswith(".") or text == "-" or re.search(r"[/\\\x00-\x1f\x7f]", text):
            raise ValueError(f"{label} debe ser un nombre visible sin rutas de hasta 160 bytes.")
    if key == "expected_sha256":
        if not re.fullmatch(r"[a-fA-F0-9]{64}", text):
            raise ValueError("La huella SHA-256 debe contener 64 dígitos hexadecimales.")
        return text.lower()
    if key in RANGES:
        lo, hi = RANGES[key]
        if not re.fullmatch(r"[+-]?[0-9]{1,16}", text) or not lo <= int(text) <= hi:
            raise ValueError(f"{label} requiere un entero entre {lo} y {hi}.")
        return int(text)
    if key == "entry" and not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]{0,127}", text):
        raise ValueError("Escribe el nombre de una función MX sin paréntesis.")
    if key == "args":
        words = [v.strip() for v in text.split(",")]
        if len(words) > 16 or any(not re.fullmatch(r"[0-9]{1,16}", v) or int(v) > MAX_SAFE for v in words):
            raise ValueError(f"Usa hasta 16 enteros entre 0 y {MAX_SAFE}, separados por comas.")
        return list(map(int, words))
    if key == "expected_value":
        if not re.fullmatch(r"[0-9]{1,20}", text) or int(text) >= 2**64:
            raise ValueError("El valor esperado debe ser un entero sin signo de 64 bits.")
        return str(int(text))
    return text


class ToolForm(QWidget):
    """Author one task, keeping each open form bound to its selected project."""

    def __init__(self, parent=None):
        super().__init__(parent)
        self.project = None
        self.fields = {}
        self._body = None
        self._layout = QVBoxLayout(self)
        self._layout.setContentsMargins(0, 0, 0, 0)
        self._layout.setAlignment(Qt.AlignTop)
        self._layout.setSpacing(9)
        self.tool, self.action = QComboBox(), QComboBox()
        row = QHBoxLayout()
        for combo, title in ((self.tool, "Herramienta"), (self.action, "Acción")):
            combo.setAccessibleName(title)
            combo.setSizePolicy(QSizePolicy.Ignored, QSizePolicy.Fixed)
            row.addWidget(combo, 1)
        self._layout.addLayout(row)
        self.help = QLabel()
        self.help.setTextFormat(Qt.PlainText)
        self.help.setWordWrap(True)
        self.help.setStyleSheet("color:#abc4df;")
        self._layout.addWidget(self.help)
        for key, (title, _) in TOOLS.items():
            self.tool.addItem(title, key)
        self.tool.currentIndexChanged.connect(self._actions)
        self.action.currentIndexChanged.connect(self._render)
        self._actions()

    def set_project(self, path):
        project = Path(path).resolve() if path else None
        if project != self.project:
            # Never carry a previous project's texts, hashes or names into a new one.
            self.project = project
            self._render()

    def select(self, tool, action=None):
        if tool not in TOOLS or (action is not None and action not in TOOLS[tool][1]):
            raise ValueError("Herramienta o acción de Handky desconocida.")
        self.tool.setCurrentIndex(self.tool.findData(tool))
        self.action.setCurrentIndex(0 if action is None else self.action.findData(action))

    def _actions(self):
        actions = TOOLS[self.tool.currentData()][1]
        self.action.blockSignals(True)
        self.action.clear()
        for key, (title, _) in actions.items():
            self.action.addItem(title, key)
        self.action.blockSignals(False)
        self._render()

    def _file(self, field):
        if not self.project:
            QMessageBox.information(self, "Handky", "Elige una carpeta de proyecto en FRANKY.")
            return
        name, _ = QFileDialog.getOpenFileName(self, "Archivo del proyecto", str(self.project),
                                               options=QFileDialog.DontResolveSymlinks)
        if name:
            chosen = Path(name)
            if chosen.parent != self.project or chosen.is_symlink() or not chosen.is_file():
                QMessageBox.warning(self, "Handky", "Selecciona un archivo regular en la raíz del proyecto.")
                return
            field.setText(chosen.name)

    def _field(self, key, optional):
        if key in CHOICES:
            field = QComboBox()
            if optional:
                field.addItem("Todas" if key == "kind" else "Sin giro", None)
            for title, value in CHOICES[key]:
                field.addItem(title, value)
            if key == "kind" and optional:
                field.addItem("Registro automático", "journal")
        else:
            if key in {"text", "expected_stdout"}:
                field = QPlainTextEdit()
                field.setFixedHeight(62)
                field.setTabChangesFocus(True)
            else:
                field = QLineEdit()
                if key in {"source", "other"}:
                    browse = field.addAction(self.style().standardIcon(QStyle.SP_DirOpenIcon),
                                             QLineEdit.TrailingPosition)
                    browse.setToolTip("Elegir archivo del proyecto")
                    browse.triggered.connect(lambda: self._file(field))
            hint = HINTS.get(key, "")
            if optional:
                hint = "Opcional" + (" · " + hint if hint else "")
            field.setPlaceholderText(hint)
            field.setToolTip(hint)
        field.setObjectName("handky_" + key)
        field.setAccessibleName(LABELS[key])
        field.setMinimumWidth(0)
        field.setSizePolicy(QSizePolicy.Ignored, QSizePolicy.Fixed)
        return field

    def _render(self):
        if self._body:
            self._layout.removeWidget(self._body)
            self._body.hide()
            self._body.deleteLater()
        self._body = QWidget()
        self._layout.addWidget(self._body)
        grid = QGridLayout(self._body)
        grid.setContentsMargins(0, 0, 0, 0)
        grid.setHorizontalSpacing(9)
        grid.setVerticalSpacing(7)
        grid.setColumnStretch(1, 1)
        grid.setColumnStretch(3, 1)
        tool, action = self.tool.currentData(), self.action.currentData()
        self.help.setText(HELP.get((tool, action), ""))
        self.help.setVisible(bool(self.help.text()))
        self.fields, self._labels, self._optional = {}, {}, set()
        row = col = 0
        for spec in TOOLS[tool][1][action][1].split():
            key = spec.rstrip("?")
            if key != spec:
                self._optional.add(key)
            field = self._field(key, key in self._optional)
            label = QLabel(LABELS[key])
            label.setBuddy(field)
            self.fields[key], self._labels[key] = field, label
            paired = tool == "media" and action in {"crop", "resize", "trim", "edit"} and row >= 2
            grid.addWidget(label, row, col)
            grid.addWidget(field, row, col + 1, 1, 1 if paired else 3)
            col = 2 if paired and col == 0 else 0
            row += int(not col)
        if tool == "terminal" and action == "test":
            self.fields["source"].textChanged.connect(self._terminal_fields)
            self._terminal_fields("")
        if "expected_sha256" in self.fields:
            self.fields["source"].textChanged.connect(self.fields["expected_sha256"].clear)

    def _terminal_fields(self, filename):
        mx = filename.endswith(".mx")
        for key in ("entry", "args", "expected_value", "destination", "expected_stdout"):
            visible = mx == (key in ("entry", "args", "expected_value"))
            self.fields[key].setVisible(visible)
            self._labels[key].setVisible(visible)

    def task(self, hand: int) -> dict:
        if type(hand) is not int or not 1 <= hand <= 4:
            raise ValueError("Selecciona una mano de F1 a F4.")
        tool, action = self.tool.currentData(), self.action.currentData()
        task = {"hand": hand, "tool": tool}
        if action is not None:
            task["action"] = action
        for key, field in self.fields.items():
            if field.isHidden():
                continue
            if isinstance(field, QComboBox):
                if field.currentData() is not None:
                    task[key] = field.currentData()
                continue
            value = field.toPlainText() if isinstance(field, QPlainTextEdit) else field.text()
            if not value:
                if key in self._optional:
                    continue
                raise ValueError(f"Falta completar «{LABELS[key]}».")
            task[key] = _checked(key, value, tool)

        if "destination" in task and task["destination"] == task.get("source"):
            raise ValueError("Elige otro nombre para conservar el original.")
        if tool == "clipboard" and action == "copy" and ("source" in task) == ("text" in task):
            raise ValueError("Elige una única fuente para copiar, archivo o texto.")
        if tool == "replace" and len(task["pattern"].encode()) != len(task["replacement"].encode()):
            raise ValueError(HELP["replace", None])
        if tool in {"terminal", "debug"}:
            valid = [".c", ".cc", ".cpp", ".cxx"] if action != "check" else []
            if tool == "terminal" and action != "build":
                valid.append(".mx")
            if Path(task["source"]).suffix not in valid:
                raise ValueError("Extensiones válidas para esta acción: " + ", ".join(valid))
        if tool == "media":
            _media_check(task)
        if len(json.dumps({"tasks": [task]}, ensure_ascii=False).encode()) > 1048576:
            raise ValueError("La tarea excede el límite de 1 MiB del plan completo.")
        return task
