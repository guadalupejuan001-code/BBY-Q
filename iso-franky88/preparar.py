#!/usr/bin/env python3
"""Prepara un directorio temporal de empaquetado para Reverse D Linux x86-64."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
from zipfile import ZipFile

SHA256 = 'e3b301397a3f2bac611be844d8aab5194b51940f816bd9959d2a52298ac33750'
MANIFEST = 'bridge/MOTOR-88-MANIFIESTO.json'
MANIFEST_SHA = 'bef739cabffd9f835976d8fc297dbae2d5133ce04fe84c1b04995d4ed28fe888'
PREFIX = 'FRANKY-Handky-0.3.0/'
ROOT = 'opt/franky-88-handky-0.3.0'
BIN = ['bin/franky-mx', 'bin/mxc']
FILES = [
    'handky.json', MANIFEST, 'diagnostico.sh', 'importar_motor.py',
    'bridge/controller.cjs', 'bridge/franky.cjs', 'bridge/handky.cjs',
    'bridge/hand_brain.cjs', 'desktop/host.cjs', 'desktop/main.py',
    'desktop/tools_ui.py', 'desktop/visual.py', 'desktop/franky.svg', 'desktop/install.py',
] + BIN


def digest(data):
    return hashlib.sha256(data).hexdigest()


def prepare(archive, output):
    if os.path.lexists(output):
        raise SystemExit('El destino ya existe. Elige otra carpeta vacía de trabajo que aún no exista.')
    with archive.open('rb') as fp:
        data = fp.read(19795265)
    if len(data) != 19795264 or digest(data) != SHA256:
        raise SystemExit('El ZIP no coincide con la entrega completa verificada.')
    from io import BytesIO
    with ZipFile(BytesIO(data)) as z, TemporaryDirectory(dir=output.parent) as temp:
        stage = Path(temp) / 'overlay'
        app = stage / ROOT
        raw = z.read(PREFIX + MANIFEST)
        if digest(raw) != MANIFEST_SHA:
            raise SystemExit('No coincide el manifiesto.')
        motor = json.loads(raw)['files']
        if len(motor) != 1400:
            raise SystemExit('El motor está incompleto.')
        selected = {key: None for key in FILES}
        selected.update({'bridge/motor88/' + name: sha for name, sha in motor.items()})
        for name, expected in selected.items():
            if Path(name).is_absolute() or '..' in Path(name).parts:
                raise SystemExit('Ruta inesperada.')
            item = z.read(PREFIX + name)
            if expected and digest(item) != expected:
                raise SystemExit('No coincide ' + name)
            dest = app / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(item)
            dest.chmod(0o755 if name in BIN else 0o644)
        # Un solo cambio de nombre en el mismo sistema de archivos.
        if os.path.lexists(output):
            raise SystemExit('El destino dejó de estar disponible.')
        stage.rename(output)
    print(f'FRANKY 88 y Handky 0.3.0, {len(motor)} archivos del motor verificados.')
    print(output / ROOT)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('zip', type=Path)
    p.add_argument('destino', type=Path, help='directorio nuevo en un padre existente')
    args = p.parse_args()
    prepare(args.zip, args.destino.absolute())
