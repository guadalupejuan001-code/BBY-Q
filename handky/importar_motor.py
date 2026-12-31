#!/usr/bin/env python3
"""Instala el motor privado de FRANKY 88 sin incorporar perfiles del usuario."""
import argparse
import contextlib
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import stat
import sys
import tempfile
import zipfile
import zlib

BRIDGE = Path(__file__).resolve().parent / 'bridge'
TARGET = BRIDGE / 'motor88'
MANIFEST = BRIDGE / 'MOTOR-88-MANIFIESTO.json'
# El motor 88 original ocupa 37 334 044 bytes sin compresión.
MAX_BYTES = 64 * 1024 * 1024


def components(name):
    parts = name.split('/')
    if ('\\' in name or '\x00' in name or ':' in parts[0] or
            any(p in ('', '.', '..') for p in parts)):
        raise ValueError(f'Ruta no segura: {name!r}')
    return parts


def manifest():
    if BRIDGE.is_symlink() or MANIFEST.is_symlink():
        raise ValueError('El directorio bridge y el manifiesto deben ser locales')
    files = json.loads(MANIFEST.read_text(encoding='utf-8'))['files']
    if not isinstance(files, dict) or not files:
        raise ValueError('Manifiesto de FRANKY vacío')
    for name, digest in files.items():
        components(name)
        if not isinstance(digest, str) or len(digest) != 64:
            raise ValueError(f'Huella no válida para {name}')
    return files


@contextlib.contextmanager
def descriptor(name, parent=None):
    fd = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=parent)
    try:
        yield fd
    finally:
        os.close(fd)


def scan(source, files, stage=None):
    """Verifica el conjunto exacto. Solo se escribe en una carpeta temporal privada."""
    folders = {str(p) for name in files for p in PurePosixPath(name).parents}
    remaining = set(files)
    left = MAX_BYTES

    def consume(name, stream):
        nonlocal left
        if name not in remaining:
            raise ValueError(f'Archivo inesperado o duplicado: {name!r}')
        remaining.remove(name)
        digest = hashlib.sha256()
        target = contextlib.nullcontext()
        if stage is not None:
            # Se usan únicamente los nombres ya validados del manifiesto local.
            output = stage / name
            output.parent.mkdir(parents=True, exist_ok=True)
            target = output.open('xb')
        with target as sink:
            for block in iter(lambda: stream.read(131072), b''):
                left -= len(block)
                if left < 0:
                    raise ValueError('El motor excede su tamaño máximo')
                digest.update(block)
                if sink is not None:
                    sink.write(block)
        if digest.hexdigest() != files[name]:
            raise ValueError(f'SHA-256 distinto para {name!r}')

    def folder(fd, prefix=''):
        for part in os.listdir(fd):
            name = prefix + part
            if name not in folders and name not in files:
                raise ValueError(f'Entrada inesperada: {name!r}')
            with descriptor(part, fd) as child:
                mode = os.fstat(child).st_mode
                if stat.S_ISDIR(mode) and name in folders:
                    folder(child, name + '/')
                elif stat.S_ISREG(mode):
                    with os.fdopen(child, 'rb', closefd=False) as stream:
                        consume(name, stream)
                else:
                    raise ValueError(f'Tipo de archivo no permitido: {name!r}')

    def archive(z):
        root = None
        entries = set()
        for item in z.infolist():
            name = item.orig_filename
            parts = components(name[:-1] if item.is_dir() else name)
            kind = stat.S_IFMT(item.external_attr >> 16)
            if kind not in (0, stat.S_IFDIR if item.is_dir() else stat.S_IFREG):
                raise ValueError(f'Enlace o archivo especial en el ZIP: {name!r}')
            key = tuple(parts)
            if key in entries:
                raise ValueError(f'Nombre duplicado en el ZIP: {name!r}')
            entries.add(key)
            if 'motor88' not in parts:
                continue
            i = parts.index('motor88') + 1
            if parts.count('motor88') != 1 or (root is not None and root != parts[:i]):
                raise ValueError('Hay más de una ubicación de motor88 en el ZIP')
            root = parts[:i]
            relative = '/'.join(parts[i:]) or '.'
            if item.is_dir():
                if relative not in folders or item.file_size:
                    raise ValueError(f'Carpeta inesperada: {name!r}')
            else:
                if item.file_size > left:
                    raise ValueError('El motor excede su tamaño máximo')
                with z.open(item) as stream:
                    consume(relative, stream)

    if any(p.is_symlink() for p in source.absolute().parents):
        raise ValueError('La ruta de origen contiene un enlace')
    with descriptor(source) as fd:
        mode = os.fstat(fd).st_mode
        if stat.S_ISDIR(mode):
            folder(fd)
        elif stat.S_ISREG(mode) and source != TARGET:
            with os.fdopen(fd, 'rb', closefd=False) as stream, zipfile.ZipFile(stream) as z:
                archive(z)
        else:
            raise ValueError('Se necesita una carpeta motor88 o su ZIP de origen')
    if remaining:
        raise ValueError(f'Faltan {len(remaining)} archivos, entre ellos {min(remaining)!r}')


def install(source, files):
    if os.path.lexists(TARGET):
        scan(TARGET, files)
        scan(source, files)
        return
    stage = Path(tempfile.mkdtemp(prefix='.import-motor-', dir=BRIDGE))
    try:
        scan(source, files, stage)
        if os.path.lexists(TARGET):
            scan(TARGET, files)
        else:
            stage.rename(TARGET)
    finally:
        if stage.exists():
            shutil.rmtree(stage)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument('--check', action='store_true', help='Verifica la instalación sin cambiarla')
    action.add_argument('source', nargs='?', type=Path, help='Carpeta motor88 o ZIP que la contiene')
    args = parser.parse_args()
    try:
        files = manifest()
        if args.check:
            scan(TARGET, files)
        else:
            install(args.source, files)
    except (OSError, ValueError, RuntimeError, KeyError, zipfile.BadZipFile, EOFError, zlib.error) as exc:
        print(f'FRANKY 88 · No se instaló ni sustituyó el motor. {exc}', file=sys.stderr)
        return 1
    print(f'FRANKY 88 · {len(files)} archivos locales verificados con SHA-256')
    return 0


if __name__ == '__main__':
    sys.exit(main())
