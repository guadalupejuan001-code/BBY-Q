#!/usr/bin/env python3
"""Recupera únicamente las ediciones elegidas y verifica el ZIP antes de publicarlo."""
import argparse
import base64
import gzip
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import zlib

HERE = Path(__file__).resolve().parent
INDEX = json.loads(gzip.decompress((HERE / 'indice.json.gz').read_bytes()))
PARTS = sorted(HERE.glob("archivos.[0-9][0-9][0-9]"))
SIZE = PARTS[0].stat().st_size
decode = base64.b64decode

def check(data, expected, name):
    actual = hashlib.sha256(data).hexdigest()
    if actual != expected:
        raise ValueError(f"{name} tiene SHA-256 {actual}. Se esperaba {expected}. "
                         "Comprueba los archivos, la versión de Python y zlib.")
    return data

def block(offset, count):
    data = bytearray()
    while count:
        n, pos = divmod(offset, SIZE)
        with PARTS[n].open('rb') as stream:
            stream.seek(pos)
            chunk = stream.read(min(count, SIZE-pos))
        if not chunk:
            raise ValueError(f'Parte incompleta {PARTS[n]}')
        data.extend(chunk)
        offset += len(chunk)
        count -= len(chunk)
    return data

def write_member(root, name, raw, mode, crc, size):
    target = root/name
    if not target.resolve().is_relative_to(root.resolve()):
        raise ValueError('Ruta fuera del destino')
    if zlib.crc32(raw) != crc or len(raw) != size:
        raise ValueError(f'Miembro incompleto {name}')
    if name.endswith('/'):
        target.mkdir(parents=True, exist_ok=True)
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(raw)
    target.chmod(0o700 if mode & 0o111 else 0o600)

def pack(script, *args):
    subprocess.run([sys.executable, '-I', '-B', '-S', script, *args],
                   check=True, stdout=subprocess.DEVNULL)

def restore(rev, work):
    title = 'FRANKY-' + rev
    root = work/title
    zip_path = work/(title+'.zip')
    if zip_path.exists():
        return zip_path
    if rev == '40-Experimentos':
        restore('40', work)
    meta = INDEX[rev]
    for name, _, spec, _, method, mode, crc, size in meta['miembros']:
        if spec[0] == 'instalador':
            continue
        if spec[0] == 'referencia':
            raw = check((work/'FRANKY-40.zip').read_bytes(), spec[1], name)
        elif spec[0] == 'bloque':
            data = block(*spec[1:])
            raw = zlib.decompress(data, -15) if method == 8 else data
        else:
            raise ValueError('Tipo de bloque desconocido')
        write_member(work, name, raw, mode, crc, size)
    # Se ejecutan los empaquetadores originales de las ediciones seleccionadas.
    # Nunca se inicia una sesión de chat ni se instalan los paquetes.
    script = root/(title+'.sh')
    if rev == '40-Experimentos':
        exp = root/'Experimentos40'
        out = work/'integracion40'
        pack(exp/'integracion/crear.py', work/'FRANKY-40', exp/'resultados', out)
        shutil.copyfile(out/'FRANKY-40.sh', script)
    else:
        if rev == '35':
            pass
        else:
            pack(next(root.glob('codigo*/empaqueta.py')))
    script.chmod(0o700)
    with zip_path.open('xb') as dst:
        for name, header, spec, trailer, *_ in meta['miembros']:
            dst.write(decode(header))
            if spec[0] == 'bloque':
                dst.write(block(*spec[1:]))
            elif spec[0] == 'instalador':
                raw = check(script.read_bytes(), spec[2], name)
                encoder = zlib.compressobj(spec[1], zlib.DEFLATED, -15)
                dst.write(encoder.compress(raw))
                dst.write(encoder.flush())
            else:
                dst.write((work/name).read_bytes())
            dst.write(decode(trailer))
        dst.write(decode(meta['pie']))
    check(zip_path.read_bytes(), meta['sha256'], zip_path.name)
    return zip_path

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ediciones', nargs='+', choices=['todas', *sorted(INDEX)])
    parser.add_argument('--destino', type=Path, required=True,
                        help='Carpeta vacía para los ZIP originales')
    parser.add_argument('--extraer', action='store_true',
                        help='Conservar además los árboles de fuentes descomprimidos')
    opt = parser.parse_args()
    dest = opt.destino.resolve()
    dest.mkdir(mode=0o700, parents=True, exist_ok=True)
    if any(dest.iterdir()):
        parser.error('El destino debe estar vacío')
    editions = sorted(INDEX) if 'todas' in opt.ediciones else list(dict.fromkeys(opt.ediciones))
    for rev in editions:
        with tempfile.TemporaryDirectory(dir=dest) as tmp:
            result = restore(rev, Path(tmp))
            if opt.extraer:
                (Path(tmp)/result.stem).rename(dest/result.stem)
            result.rename(dest/result.name)
            print(INDEX[rev]['sha256'], result.name, flush=True)

if __name__ == '__main__':
    main()
