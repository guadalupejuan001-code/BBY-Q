"""Las pruebas sólo modifican una cuenta temporal, nunca el escritorio real."""
import configparser
import os
from pathlib import Path
import shlex
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[1]
INSTALLER = ROOT / 'desktop/install.py'
APP = Path('.local/share/franky-handky')
ENTRY = Path('.local/share/applications/reverse-franky.desktop')
TINT = Path('.config/tint2/tint2rc')
MENU = Path('.config/jgmenu/prepend.csv')
DESK = Path('Escritorio/rdl-franky.desktop')
ORIGINAL = {
    TINT: '# RDL\nlauncher_item_app = /usr/share/applications/reverse-franky.desktop\nlauncher_icon_size = 32\n',
    MENU: '^sep(Reverse D Linux)\nFRANKY,reverse-panel franky,reverse-franky\nCalculadora,galculator,reverse-calculadora\n',
    DESK: '[Desktop Entry]\nType=Application\nName=FRANKY\nComment=Abrir el panel de FRANKY\n'
          'Exec=/usr/local/bin/reverse-panel franky\nIcon=/usr/share/icons/Reverse/scalable/apps/reverse-franky.svg\n'
          'Terminal=false\nStartupNotify=false\nX-RDL-Puerto=2\n',
}


class Installation(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory(prefix='franky-')
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name) / 'X de prueba'
        self.home.mkdir()
        self.environment = dict(os.environ, HOME=str(self.home))
        self.app = self.home / APP
        self.entry = self.home / ENTRY

    def write(self, rel, text):
        p = self.home / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text)
        p.chmod(0o755 if rel == DESK else 0o640)
        return p

    def sample(self):
        self.write('.config/user-dirs.dirs', 'XDG_DESKTOP_DIR="$HOME/Escritorio"\n')
        for path, content in ORIGINAL.items():
            self.write(path, content)

    def cli(self, *args, succeeds=True, installer=INSTALLER):
        result = subprocess.run([sys.executable, '-B', str(installer), *args],
                                env=self.environment, capture_output=True, text=True)
        self.assertEqual(result.returncode == 0, succeeds, result.stdout + result.stderr)
        return result

    def test_default(self):
        self.sample()
        memory = self.write('.local/state/franky-mx/test.txt', 'se conserva')
        self.cli()
        if shutil.which('desktop-file-validate'):
            subprocess.run(['desktop-file-validate', str(self.entry)], check=True)
        config = configparser.ConfigParser(interpolation=None)
        config.read(self.entry)
        for section, extra in [('Desktop Entry', []), ('Desktop Action Handky', ['--handky']),
                               ('Desktop Action Burbuja', ['--bubble'])]:
            argv = shlex.split(config[section]['Exec'])
            self.assertEqual(argv, ['/usr/bin/python3', '-B', str(self.app / 'desktop/main.py'), *extra])
            self.assertTrue(Path(argv[2]).is_file())
        self.assertEqual(list(self.entry.parent.glob('*.desktop')), [self.entry])
        self.assertTrue(os.access(self.app / 'bin/franky-mx', os.X_OK))
        self.assertTrue((self.app / 'bridge/motor88/chat.cjs').is_file())
        self.assertEqual(sum(f.is_file() for f in (self.app / 'bridge/motor88').rglob('*')), 1400)
        for name in ('docs', 'src', 'tests', 'build', 'demo.cjs', 'toolchain', 'evidence'):
            self.assertFalse((self.app / name).exists())
        for path, content in ORIGINAL.items():
            self.assertEqual((self.home / path).read_text(), content)
        self.cli(succeeds=False)
        self.cli('--uninstall', installer=self.app / 'desktop/install.py')
        self.assertFalse(self.app.exists())
        self.assertFalse(self.entry.exists())
        self.assertEqual(memory.read_text(), 'se conserva')

    def test_rdl_and_safe_uninstall(self):
        self.sample()
        self.cli('--rdl')
        tint, menu, desk = (self.home / name for name in ORIGINAL)
        self.assertIn(f'launcher_item_app = {self.entry}\n', tint.read_text())
        self.assertIn(f'FRANKY,/usr/bin/python3 -B "{self.app}/desktop/main.py",reverse-franky', menu.read_text())
        self.assertIn(f'Exec=/usr/bin/python3 -B "{self.app}/desktop/main.py"\n', desk.read_text())
        self.assertTrue(os.access(desk, os.X_OK))
        modified = menu.read_text()
        menu.write_text(modified + 'Cambio posterior\n')
        self.cli('--uninstall', succeeds=False)
        self.assertIn('Cambio posterior', menu.read_text())
        self.assertTrue(self.entry.is_file())
        self.assertIn(str(self.entry), tint.read_text())
        menu.write_text(modified)
        extra = self.write(APP / 'personal.txt', 'local')
        self.cli('--uninstall', succeeds=False)
        self.assertEqual(extra.read_text(), 'local')
        extra.unlink()
        self.cli('--uninstall')
        for path, content in ORIGINAL.items():
            self.assertEqual((self.home / path).read_bytes(), content.encode())
            self.assertEqual((self.home / path).stat().st_mode & 0o777, 0o755 if path == DESK else 0o640)

    def test_personalized_and_missing(self):
        self.sample()
        (self.home / TINT).unlink()
        menu = self.write(MENU, 'FRANKY,mi-panel,reverse-franky\n')
        desk = self.write(DESK, ORIGINAL[DESK].replace('X-RDL-Puerto=2', 'X-Personal=1'))
        self.cli('--rdl')
        self.assertFalse((self.home / TINT).exists())
        self.assertIn('mi-panel', menu.read_text())
        self.assertEqual(desk.read_text().splitlines()[4], 'Exec=/usr/local/bin/reverse-panel franky')
        self.cli('--uninstall')
        self.write(ENTRY, 'de usuario')
        self.cli('--rdl', succeeds=False)
        self.assertEqual(self.entry.read_text(), 'de usuario')
        self.assertFalse(self.app.exists())

    def test_links(self):
        self.sample()
        original = self.write('privado', ORIGINAL[MENU])
        (self.home / MENU).unlink()
        (self.home / MENU).symlink_to(original)
        self.cli('--rdl', succeeds=False)
        self.assertFalse(self.entry.exists())
        self.assertFalse(self.app.exists())
        self.assertEqual(original.read_text(), ORIGINAL[MENU])


if __name__ == '__main__':
    unittest.main(verbosity=2)
