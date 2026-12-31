"""Pruebas aisladas del importador. Se pueden pasar ZIP reales como argumentos."""
import hashlib
import json
from pathlib import Path
import shutil
import stat
import subprocess
import sys
import tempfile
import warnings
import zipfile

APP = Path(__file__).resolve().parents[1]


def main():
    with tempfile.TemporaryDirectory() as temp:
        base = Path(temp)
        script = base / 'importar_motor.py'
        shutil.copyfile(APP / script.name, script)
        bridge = base / 'bridge'
        bridge.mkdir()
        target = bridge / 'motor88'
        manifest = bridge / 'MOTOR-88-MANIFIESTO.json'
        source = base / 'Origen' / 'motor88'
        archive = base / 'paquete.zip'
        files = {'chat.cjs': b'ejemplo', 'app/ejemplo.txt': b'123'}
        manifest.write_text(json.dumps({'files': {
            k: hashlib.sha256(v).hexdigest() for k, v in files.items()
        }}))
        for name, data in files.items():
            path = source / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)

        def run(*args, ok=True):
            p = subprocess.run([sys.executable, script, *args], capture_output=True,
                               text=True, cwd=base, timeout=60)
            assert (p.returncode == 0) == ok, (args, p.stdout, p.stderr)
            assert 'Traceback' not in p.stderr, p.stderr
            assert not list(bridge.glob('.import-motor-*'))
            return p.stdout.strip()

        def package(*extra, content=files):
            with zipfile.ZipFile(archive, 'w') as z, warnings.catch_warnings():
                warnings.filterwarnings('ignore', message='Duplicate name:')
                z.writestr('otras/cosas.txt', 'fuera')
                z.writestr('F/bridge/motor88/', b'')
                for name, data in content.items():
                    z.writestr('F/bridge/motor88/' + name, data)
                for item in extra:
                    z.writestr(item, b'otro')

        run('--check', ok=False)
        run('--check', source, ok=False)
        assert not target.exists()
        run(source)
        run('--check')
        chat = target / 'chat.cjs'
        inode = chat.stat().st_ino
        run(source)
        assert chat.stat().st_ino == inode
        chat.write_bytes(b'cambio local')
        run(source, ok=False)
        run('--check', ok=False)
        assert chat.read_bytes() == b'cambio local'
        shutil.rmtree(target)
        target.symlink_to(source, target_is_directory=True)
        run(source, ok=False)
        run('--check', ok=False)
        target.unlink()
        ref = source / 'app/ejemplo.txt'
        saved = base / 'guardado.txt'
        ref.rename(saved)
        ref.symlink_to(saved)
        run(source, ok=False)
        ref.unlink()
        saved.rename(ref)
        assert not target.exists()

        link = zipfile.ZipInfo('F/bridge/motor88/enlace')
        link.external_attr = (stat.S_IFLNK | 0o777) << 16
        for bad in (link, 'F/bridge/motor88/chat.cjs', 'motor88/chat.cjs', '../escape',
                    '/absoluto', 'F/bridge/motor88/../escape', 'F/bridge/motor88/extra',
                    'F/bridge/motor88/doble//barra', 'F/bridge/motor88/a\\b'):
            package(bad)
            run(archive, ok=False)
            assert not target.exists()
        package(content={'chat.cjs': files['chat.cjs']})
        run(archive, ok=False)
        package(content={**files, 'chat.cjs': b'alterado'})
        run(archive, ok=False)
        assert not target.exists()
        package()
        run(archive)
        run('--check')
        assert all((target / k).read_bytes() == v for k, v in files.items())
        assert not (base / 'otras').exists()
        package(content={**files, 'chat.cjs': b'alterado'})
        run(archive, ok=False)
        run('--check')
        print('Importador · carpeta, ZIP, idempotencia, enlaces, rutas, duplicados y cambios · PASS')

        shutil.copyfile(APP / 'bridge' / manifest.name, manifest)
        for path in sys.argv[1:]:
            shutil.rmtree(target)
            run(Path(path).resolve())
            print(Path(path).name, '·', run('--check'))


if __name__ == '__main__':
    main()
