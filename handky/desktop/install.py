"""FRANKY · instalación por usuario. No requiere un gestor de paquetes."""
import argparse
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import tempfile

SOURCE = Path(__file__).resolve().parents[1]
APP = Path('.local/share/franky-handky')
ENTRY = Path('.local/share/applications/reverse-franky.desktop')
TINT = Path('.config/tint2/tint2rc')
MENU = Path('.config/jgmenu/prepend.csv')
DESK = 'rdl-franky.desktop'
PANEL = '/usr/local/bin/reverse-panel franky'
RECEIPT = 'instalacion.json'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def local(base, name):
    rel = Path(name)
    if not rel.parts or rel.is_absolute() or '..' in rel.parts:
        raise ValueError(f'Ruta fuera de la instalación: {name}')
    path = base
    for part in rel.parts:
        path = path / part
        if path.is_symlink():
            raise ValueError(f'No se admiten enlaces en {path}')
    return path


def desktop_file(home):
    setting = local(home, '.config/user-dirs.dirs')
    dest = home / 'Desktop'
    if setting.is_file():
        for line in setting.read_text().splitlines():
            if not re.match(r'^\s*XDG_DESKTOP_DIR\s*=', line):
                continue
            value = re.fullmatch(r'\s*XDG_DESKTOP_DIR\s*=\s*"([^"\\]*)"\s*(?:#.*)?', line)
            if not value:
                return None
            raw = value[1]
            dest = home / raw[6:] if raw.startswith('$HOME/') else Path(raw)
    if not dest.is_relative_to(home) or dest == home:
        return None
    return dest.relative_to(home) / DESK


def prepare_runtime(stage):
    manifest = 'bridge/MOTOR-88-MANIFIESTO.json'
    engine = json.loads(local(SOURCE, manifest).read_bytes())['files']
    if not isinstance(engine, dict) or len(engine) != 1400 or not all(
            isinstance(h, str) and re.fullmatch('[0-9a-f]{64}', h) for h in engine.values()):
        raise ValueError('Manifiesto inesperado del motor FRANKY 88.')
    files = {f'bridge/motor88/{name}': sha for name, sha in engine.items()}
    for name in ('handky.json', manifest, 'bin/franky-mx', 'bin/mxc',
                 'bridge/controller.cjs', 'bridge/franky.cjs', 'bridge/handky.cjs',
                 'bridge/hand_brain.cjs', 'desktop/host.cjs', 'desktop/main.py',
                 'desktop/tools_ui.py', 'desktop/visual.py', 'desktop/franky.svg', 'desktop/install.py'):
        files[name] = None
    for name, expected in files.items():
        src, dst = local(SOURCE, name), local(stage, name)
        if not src.is_file():
            raise ValueError(f'Falta {src}. Comprueba el motor 88 y la compilación antes de instalar.')
        data = src.read_bytes()
        if expected and digest(data) != expected:
            raise ValueError(f'No coincide con el manifiesto original: {name}')
        dst.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        dst.write_bytes(data)
        dst.chmod(0o700 if name.startswith('bin/') else 0o600)


def launcher(home):
    command = f'/usr/bin/python3 -B "{home / APP}/desktop/main.py"'
    icon = home / APP / 'desktop/franky.svg'
    text = (f'[Desktop Entry]\nType=Application\nName=FRANKY\nComment=Abrir FRANKY y su mesa de trabajo\n'
            f'Exec={command}\nIcon={icon}\nTerminal=false\nStartupNotify=false\n'
            'Categories=Utility;\nActions=Handky;Burbuja;\n'
            f'\n[Desktop Action Handky]\nName=Handky\nExec={command} --handky\n'
            f'\n[Desktop Action Burbuja]\nName=Burbuja de FRANKY\nExec={command} --bubble\n')
    return command, text


def patch_rdl(rel, text, home, command):
    # Limitar la sustitución a las filas originales conocidas de Puerto Corsario.
    if rel == TINT:
        find = 'launcher_item_app = /usr/share/applications/reverse-franky.desktop'
        replace = f'launcher_item_app = {home / ENTRY}'
    elif rel == MENU:
        find = 'FRANKY,reverse-panel franky,reverse-franky'
        if 'franky,reverse-panel franky,reverse-franky' in text.splitlines():
            find = 'franky,reverse-panel franky,reverse-franky'
        replace = f'FRANKY,{command},reverse-franky'
    else:
        if not {'[Desktop Entry]', 'Name=FRANKY', 'X-RDL-Puerto=2'}.issubset(text.splitlines()):
            return text
        find, replace = 'Exec=' + PANEL, 'Exec=' + command
    if text.splitlines().count(find) != 1:
        return text
    return re.sub('^' + re.escape(find) + r'(?=\r?$)', lambda _: replace, text, flags=re.M)


def snapshot(path):
    if not path.exists():
        return None
    meta = path.lstat()
    if not stat.S_ISREG(meta.st_mode) or meta.st_uid != os.getuid() or meta.st_nlink != 1:
        raise ValueError(f'Archivo ajeno, especial o compartido: {path}')
    if meta.st_size > 1024 * 1024 or meta.st_mode & 0o7000:
        raise ValueError(f'Archivo demasiado grande o con permisos especiales: {path}')
    return (path.read_bytes(), meta.st_mode & 0o777)


def replace(path, data):
    if data is None:
        path.unlink()
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temp = tempfile.mkstemp(dir=path.parent, prefix='.franky-')
    try:
        with os.fdopen(fd, 'wb') as out:
            out.write(data[0])
            os.fchmod(out.fileno(), data[1])
        os.replace(temp, path)
    finally:
        Path(temp).unlink(missing_ok=True)


def apply(home, edits):
    done = []
    try:
        for rel, before, after in edits:
            path = local(home, rel)
            if snapshot(path) != before:
                raise ValueError(f'Se modificó {path}. Se cancela el cambio.')
            replace(path, after)
            done.append((path, before, after))
    except BaseException:
        for path, before, after in reversed(done):
            if snapshot(path) == after:
                replace(path, before)
        raise


def inventory(root):
    result = {}
    for p in root.rglob('*'):
        if p.is_symlink() or not (p.is_file() or p.is_dir()):
            raise ValueError(f'Contenido inesperado en {p}')
        if p.is_dir():
            result[str(p.relative_to(root)) + '/'] = 'dir'
        elif p != root / RECEIPT:
            result[str(p.relative_to(root))] = digest(p.read_bytes())
    return result


def install(home, rdl):
    app = local(home, APP)
    if app.exists():
        raise ValueError(f'Ya existe {app}. Para actualizar, desinstala primero la copia anterior.')
    if local(home, ENTRY).exists():
        raise ValueError(f'Ya existe {ENTRY}. Se conserva el lanzador del usuario.')
    if not shutil.which('node'):
        raise ValueError('Se necesita Node.js en el PATH del escritorio.')
    qt = subprocess.run(['/usr/bin/python3', '-B', '-c', 'from PyQt5 import QtWidgets, QtSvg'],
                        stderr=subprocess.DEVNULL)
    if qt.returncode:
        raise ValueError('Falta PyQt5 con QtWidgets y QtSvg en el Python del sistema.')
    command, text = launcher(home)
    edits = [(ENTRY, None, (text.encode(), 0o644))]
    if rdl:
        for rel in (TINT, MENU, desktop_file(home)):
            if not rel:
                continue
            before = snapshot(local(home, rel))
            if before is None:
                print('Ausente, se omite', rel)
                continue
            updated = patch_rdl(rel, before[0].decode(), home, command).encode()
            if updated == before[0]:
                print('Configuración personalizada, se conserva', rel)
            else:
                edits.append((rel, before, (updated, before[1])))

    with tempfile.TemporaryDirectory(dir=app.parent, prefix='.franky-') as tmp:
        stage = Path(tmp) / 'app'
        stage.mkdir(mode=0o700)
        prepare_runtime(stage)
        records = []
        for i, (rel, before, after) in enumerate(edits):
            row = dict(path=str(rel), installed=digest(after[0]), mode=after[1])
            if before is not None:
                (stage / f'original-{i}').write_bytes(before[0])
                row['original_mode'] = before[1]
            records.append(row)
        receipt = dict(id='franky.handky', version=1, edits=records, files=inventory(stage))
        (stage / RECEIPT).write_text(json.dumps(receipt, ensure_ascii=False, indent=2))
        stage.rename(app)
        try:
            apply(home, edits)
        except BaseException:
            # Si hubo un fallo, conservar los originales para revisión manual.
            print('Instalación incompleta. Se conservan copias en', app)
            raise
    print('FRANKY instalado en', app)
    for rel, _, _ in edits:
        print('Actualizado', rel)
    print('Abre FRANKY desde Aplicaciones. Si es necesario, vuelve a iniciar sesión.')


def uninstall(home):
    app = local(home, APP)
    receipt = json.loads(local(app, RECEIPT).read_text())
    if (not isinstance(receipt, dict) or receipt.get('id') != 'franky.handky'
            or receipt.get('version') != 1 or not receipt.get('edits')):
        raise ValueError('No se reconoce la instalación.')
    if inventory(app) != receipt['files']:
        raise ValueError(f'Hay archivos nuevos o modificados en {app}. Se conservan para revisión.')
    edits = []
    for i, row in enumerate(receipt['edits']):
        rel = Path(row['path'])
        if not ((i == 0 and rel == ENTRY) or (i and (rel in (TINT, MENU) or rel.name == DESK))):
            raise ValueError('Registro de instalación incorrecto.')
        current = snapshot(local(home, rel))
        original = None
        if i:
            if not isinstance(row['original_mode'], int) or not (0 <= row['original_mode'] <= 0o777):
                raise ValueError('Permisos originales no válidos.')
            original = ((app / f'original-{i}').read_bytes(), row['original_mode'])
        if current == original:
            continue
        if current is None or digest(current[0]) != row['installed'] or current[1] != row['mode']:
            raise ValueError(f'Cambios posteriores en {rel}. Nada se elimina. Compara con la copia en {app}.')
        edits.append((rel, current, original))
    apply(home, reversed(edits))
    shutil.rmtree(app)
    print('Se retiró Handky y se conservaron las memorias y versiones de FRANKY.')


def main():
    parser = argparse.ArgumentParser(description='Instalar FRANKY con Handky para el usuario del escritorio')
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--rdl', action='store_true', help='Actualizar también accesos originales de RDL 12')
    group.add_argument('--uninstall', action='store_true', help='Restaurar accesos y retirar archivos de programa')
    args = parser.parse_args()
    home = Path.home().resolve()
    if os.geteuid() == 0 or home.stat().st_uid != os.getuid():
        parser.error('Ejecuta desde la cuenta del escritorio, sin sudo.')
    # La misma ruta debe ser segura para tres sintaxis distintas de lanzador.
    if not re.fullmatch(r'[\w./ -]+', str(home)):
        parser.error('La ruta de HOME usa caracteres incompatibles con los lanzadores.')
    os.umask(0o077)
    try:
        share = local(home, APP.parent)
        share.mkdir(parents=True, exist_ok=True)
        fd = os.open(share, os.O_DIRECTORY | os.O_RDONLY)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
            if args.uninstall:
                uninstall(home)
            else:
                install(home, args.rdl)
        finally:
            os.close(fd)
    except (OSError, ValueError, KeyError, TypeError) as exc:
        parser.exit(1, f'FRANKY · {exc}\n')


if __name__ == '__main__':
    main()
