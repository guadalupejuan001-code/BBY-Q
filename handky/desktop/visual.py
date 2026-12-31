"""The animated FRANKY controls. Times come from the native worker events."""
import math
import time
from pathlib import Path

from PyQt5.QtCore import Qt, QRectF, QRect, QSize, QPoint
from PyQt5.QtGui import QColor, QPainter, QPen, QFont, QPainterPath, QRegion
from PyQt5.QtSvg import QSvgRenderer
from PyQt5.QtWidgets import QWidget, QAbstractButton, QApplication, QSizePolicy

ICON = str(Path(__file__).with_name("franky.svg"))
ACCENTS = ["#61ead5", "#ffc267", "#aeacff", "#78c4ff"]
BG = "#0e1c33"
STYLE = """
QWidget { font: 14px 'DejaVu Sans'; color:#edf5ff; }
QFrame#surface {background:#0e1c33;border:1px solid #425673;border-radius:19px;}
QLabel#title {font-size:21px;font-weight:bold;}
QLabel#tag {font-size:12px;font-weight:bold;color:#60e2cf;}
QLabel#muted {color:#aabed7;font-size:13px;}
QPushButton, QLineEdit, QComboBox, QPlainTextEdit, QListWidget {
    border:1px solid #304762; border-radius:8px; padding:6px 9px;
    background:#182d47; selection-background-color:#276379; selection-color:#fff;}
QLineEdit, QPlainTextEdit, QListWidget {background:#0a172a;}
QPushButton {font-weight:bold;min-height:19px;}
QPushButton:hover,QComboBox:hover {background:#243f5d;}
QPushButton:pressed {background:#295878;}
QPushButton#primary {background:#ffbf5d;color:#10213a;border-color:#ffbf5d;}
QPushButton#primary:hover {background:#ffda92;}
QPushButton#danger {color:#ffb29c;}
QPushButton:disabled, QPushButton#primary:disabled,QPushButton#danger:disabled {background:#16243a;color:#72859f;border-color:#233952;}
QPushButton:focus,QLineEdit:focus,QComboBox:focus,QPlainTextEdit:focus {border:1px solid #62e7d7;}
QComboBox QAbstractItemView, QMenu, QMessageBox, QDialog {background:#142940;selection-background-color:#26516b;}
QTabWidget::pane {border:0;border-top:1px solid #2d435d;margin-top:-1px;}
QTabBar::tab {border-bottom:2px solid transparent;padding:9px 12px;color:#acbdd3;}
QTabBar::tab:selected {border-bottom:2px solid #5ff0d2;color:#78f0d8;}
QScrollArea, QScrollArea > QWidget > QWidget {background:transparent;border:none;}
QScrollBar:vertical {background:#10213a;width:9px;margin:0;}
QScrollBar::handle:vertical {background:#466281;border-radius:4px;min-height:30px;}
QScrollBar::add-line:vertical, QScrollBar::sub-line:vertical {height:0px;}
QListWidget::item {padding:4px;}
QToolTip {background:#142940;color:white;border:1px solid #526780;}
"""


def clock(ms):
    return "%02d:%02d.%d" % (ms // 60000, ms // 1000 % 60, ms // 100 % 10)


def glove(p, x, y, angle, color):
    """Small pointing work glove. Rotation is around the cuff."""
    p.save()
    p.translate(x, y)
    p.rotate(angle)
    p.setPen(QPen(QColor("#0c1830"), 1.5))
    p.setBrush(QColor("#fff7db"))
    shape = QPainterPath()
    shape.moveTo(-7, 0)
    shape.cubicTo(-10, -5, -16, -12, -12, -14)
    shape.quadTo(-10, -16, -6, -11)
    shape.lineTo(-6, -22)
    shape.cubicTo(-6, -27, 0, -27, 0, -22)
    shape.lineTo(0, -15)
    for i in range(3):
        shape.quadTo(i*4+3, -18+i*2, i*4+4, -13+i*2)
    shape.quadTo(13, -4, 8, 0)
    shape.closeSubpath()
    p.drawPath(shape)
    p.setBrush(QColor(color))
    p.drawRoundedRect(QRectF(-8, -1, 17, 6), 2, 2)
    p.restore()


def mask(widget, radius):
    path = QPainterPath()
    path.addRoundedRect(QRectF(widget.rect()), radius, radius)
    widget.setMask(QRegion(path.toFillPolygon().toPolygon()))


class Hand(QAbstractButton):
    """One of four miniature FRANKYs, selected to assign the next task."""
    def __init__(self, index):
        super().__init__()
        self.index = index
        self.color = ACCENTS[index-1]
        self.robot = QSvgRenderer(ICON)
        self.lane = {}
        self.setFixedHeight(83)
        self.setSizePolicy(QSizePolicy.Expanding,QSizePolicy.Fixed)
        self.setMinimumWidth(118)
        self.setCheckable(True)
        self.setAccessibleName("Mano F%d" % index)
        self.setCursor(Qt.PointingHandCursor)
        self.setToolTip("Asignar la siguiente tarea a F%d" % index)
        self.stamp = time.monotonic()

    def set_lane(self, row):
        self.lane = row
        self.stamp = time.monotonic()
        self.update()

    def paintEvent(self, _):
        p = QPainter(self)
        p.setRenderHint(QPainter.Antialiasing)
        selected = self.isChecked() or self.hasFocus()
        color = QColor(self.color)
        p.setBrush(QColor("#1e3955" if selected else "#162b45"))
        p.setPen(QPen(color if selected else QColor("#344961"), 2 if selected else 1))
        p.drawRoundedRect(QRectF(self.rect()).adjusted(1, 1, -1, -1), 13, 13)
        now = time.monotonic()
        work = self.lane.get("status", "idle")
        active = work in ("working", "ready", "preparing")
        dy = 2.5*math.sin(now*5+self.index) if active else 0
        self.robot.render(p, QRectF(8, 7+dy, 37, 37))
        glove(p, 43, 40+dy, 25+dy*5, self.color)
        p.setPen(color)
        font = QFont("DejaVu Sans", 10, QFont.Bold)
        p.setFont(font)
        p.drawText(62, 23, "F%d" % self.index)
        p.setFont(QFont("DejaVu Sans Mono", 9))
        ms = int(self.lane.get("elapsed_ms", 0))
        if work == "working":
            ms += int((now-self.stamp)*1000)
        p.setPen(QColor("#eff6fc"))
        if work in ("verified","failed") and ms<1000:
            ns = self.lane.get("elapsed_ns", ms*1e6)
            duration = ("%.2f" % (ns/1e6) if ns<10e6 else str(ms))+" ms"
        else:
            duration = clock(ms)
        p.drawText(62, 42, duration)
        flags = {"ready":"Preparada", "idle":"Disponible", "preparing":"Iniciando…",
                 "failed":"Error", "interrupted":"Interrumpida", "cancelled":"Cancelada",
                 "verified":"✓ " + self.lane.get("label", "Verificada")}
        status = flags.get(work, self.lane.get("label", work))
        if work == "working" and self.lane.get("progress"):
            prog = self.lane["progress"]
            status += " %s/%s" % (prog["completed"],prog["total"])
        p.setFont(QFont("DejaVu Sans", 9))
        p.setPen(QColor("#ffac96" if work in ("failed", "interrupted") else self.color))
        p.drawText(12, 66, p.fontMetrics().elidedText(status, Qt.ElideRight, self.width()-22))


class Floating(QWidget):
    """A surface and a draggable title area, compatible with non-compositing X11."""
    def __init__(self):
        super().__init__(None, Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint | Qt.Window)
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.origin = None
        self.setWindowTitle("FRANKY · Handky")
        self.setStyleSheet(STYLE)

    def resizeEvent(self, event):
        mask(self, 20)
        super().resizeEvent(event)

    def mousePressEvent(self, event):
        if event.button() == Qt.LeftButton and event.y() <= 70:
            self.origin = event.globalPos() - self.pos()

    def mouseMoveEvent(self, event):
        if self.origin is not None and event.buttons() & Qt.LeftButton:
            pt = event.globalPos()
            screen = QApplication.screenAt(pt) or QApplication.primaryScreen()
            area = screen.availableGeometry()
            self.move(bounded(pt-self.origin, self.size(), area))

    def mouseReleaseEvent(self, event):
        self.origin = None


def bounded(pt, size, area):
    return QPoint(max(area.x(), min(pt.x(), area.right()+1-size.width())),
                  max(area.y(), min(pt.y(), area.bottom()+1-size.height())))


class Bubble(Floating):
    """Collapsed mode keeps each assigned hand and its live clock on screen."""
    def __init__(self, owner):
        super().__init__()
        self.owner = owner
        self.robot = QSvgRenderer(ICON)
        self.setAccessibleName("Abrir el taller de Handky")
        self.setToolTip("Abrir Handky · Arrastra para mover")
        self.setCursor(Qt.PointingHandCursor)
        self.press = None
        self.resize(76, 76)

    def refresh(self):
        area = self.screen().availableGeometry()
        size = QSize(208 if self.owner.running else 76, 76)
        if self.size() != size:
            target = self.pos()+QPoint(self.width()-size.width(), 0)
            self.resize(size)
            self.move(bounded(target, size, area))
        self.update()

    def resizeEvent(self, event):
        mask(self, 38)

    def mousePressEvent(self, event):
        self.press = event.globalPos()
        super().mousePressEvent(event)

    def mouseReleaseEvent(self, event):
        super().mouseReleaseEvent(event)
        if self.press is not None and (event.globalPos()-self.press).manhattanLength()<5:
            self.owner.expand()
        self.press = None

    def paintEvent(self, _):
        p = QPainter(self)
        p.setRenderHint(QPainter.Antialiasing)
        p.setBrush(QColor(BG))
        p.setPen(QPen(QColor("#ffbd53"), 2))
        p.drawRoundedRect(QRectF(self.rect()).adjusted(2,2,-2,-2),36,36)
        t = time.monotonic()
        dy = math.sin(t*3)*2
        self.robot.render(p, QRectF(12,9+dy,50,50))
        glove(p, 54, 58+dy, 25+dy*5, "#ffc164")
        if self.owner.running:
            p.setFont(QFont("DejaVu Sans Mono",9,QFont.Bold))
            p.setPen(QColor("#eff9ff"))
            p.drawText(77, 24, "HANDKY  "+clock(self.owner.elapsed()))
            for i, hand in enumerate(self.owner.hands):
                p.setPen(QColor(hand.color if i+1 in self.owner.assigned else "#526679"))
                p.drawText(77+i*26, 47, "F"+str(i+1))
                if hand.lane.get("status") in ("ready","working","preparing"):
                    p.drawEllipse(QPoint(85+i*26, 56+int(math.sin(t*6+i)*2)), 3, 3)

    def closeEvent(self, event):
        event.ignore()
        self.owner.close()


class Satellite(QWidget):
    """Read-only hand badge next to a collapsed FRANKY. Never accepts clicks."""
    def __init__(self, hand):
        super().__init__(None, Qt.Tool | Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint |
                         Qt.WindowTransparentForInput | Qt.WindowDoesNotAcceptFocus)
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.setAttribute(Qt.WA_TransparentForMouseEvents)
        self.setAttribute(Qt.WA_ShowWithoutActivating)
        self.hand = hand
        self.resize(150, 83)
        mask(self, 13)

    def follow(self, bubble, active, offset):
        if not active:
            self.hide()
            return
        area = bubble.screen().availableGeometry()
        x = bubble.x() + (bubble.width()-self.width())//2
        below = area.bottom()-bubble.geometry().bottom()
        above = bubble.y()-area.y()
        step = 88
        y = bubble.y() + (-(1+offset)*step if above>=below else bubble.height()+6+offset*step)
        if max(above,below)<step*4:
            side = -1 if bubble.x()-area.x()>area.width()//2 else 1
            x = (bubble.x()-self.width()-8 if side<0 else bubble.geometry().right()+8)
            y = max(area.y(), min(area.bottom()-step*4,bubble.y()-160))+offset*step
        self.move(bounded(QPoint(x+int(3*math.sin(time.monotonic()*3+offset)),y),self.size(),area))
        if not self.isVisible():
            self.show()
        self.update()

    def paintEvent(self, _):
        p = QPainter(self)
        self.hand.render(p, QPoint())
