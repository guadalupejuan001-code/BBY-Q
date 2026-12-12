"""Entry embedded in the Linux zipapp. Only demo uses a disposable graph."""
import hashlib
import json
import os
from pathlib import Path
import platform
import subprocess
import sys
import tempfile
import zipfile


def main():
    if sys.version_info < (3,11) or sys.platform!='linux' or platform.machine()!='x86_64':
        sys.exit('Esta edición requiere Python 3.11 o posterior y Linux x86-64.')
    if os.geteuid()==0:
        sys.exit('Abre BBY Q desde una cuenta sin privilegios.')
    app=Path(sys.argv[0]).resolve()
    seed=app.parent/'BBYQ.sqlite'
    os.umask(0o077)
    with tempfile.TemporaryDirectory(prefix='bbyq-') as d:
        work=Path(d)
        with zipfile.ZipFile(app) as package:
            meta=json.loads(package.read('manifest.json'))
            for name,checksum in meta['files'].items():
                target=(work/name).resolve()
                if not target.is_relative_to(work):
                    raise ValueError('Ruta inválida')
                content=package.read(name)
                if hashlib.sha256(content).hexdigest()!=checksum:
                    raise ValueError('Componente dañado')
                target.parent.mkdir(parents=True,exist_ok=True)
                target.write_bytes(content)
                if name in ('deps/reverse-pc/build/reverse_pc','deps/reverse-pc/build/xi_session','bbyq'):
                    target.chmod(0o700)
        if seed.exists() and hashlib.sha256(seed.read_bytes()).hexdigest()!=meta['seed_sha256']:
            sys.exit('La base de distribución ha cambiado. Conserva tus datos y comprueba el archivo original.')
        cmd=[sys.executable,'-I','-B','-c',
             'import sys;from pathlib import Path;sys.path.insert(0,sys.argv[1]);'
             'from cli_genesis import main;'
             'raise SystemExit(main(sys.argv[4:],packaged_seed=Path(sys.argv[2]),expected=sys.argv[3]))',
             str(work/'integration/genesis_entry'),str(seed),meta['root']]
        env={'PATH':'/usr/bin:/bin','HOME':str(Path.home()),'TMPDIR':d,'LC_ALL':'C.UTF-8'}
        for key in ('XDG_DATA_HOME','BBYQ_DB'):
            if os.environ.get(key):
                env[key]=os.environ[key]
        if sys.argv[1:]!=['demo']:
            return subprocess.call([*cmd,*sys.argv[1:]],env=env)
        def invoke(*args):
            return json.loads(subprocess.check_output([*cmd,'--db',work/'demo.sqlite',*args],env=env))
        info=invoke('auditar')
        print('BBY Q · Genesis ·',info['skill'],'modelos y',info['event'],'eventos')
        value=invoke('predict','page:joint-law','[[4,9,0,2,0,0,0,0]]')
        print('Predicción con cuatro entradas (4, 9, 0, 2)  → ',value[0])
        event='run:demo'
        if Path('/usr/bin/gcc').exists():
            obs=invoke('probe-file','lectura-demo','19','27','21')['observed']
            print('Archivo de 19 bytes · posición 27 · solicitud de 21 bytes')
            print('Leídos',obs['read'],'· hueco',obs['gap'],'· tamaño tras la escritura',obs['final'])
            outcome=invoke('run-cell','test-distribucion','[3,24,2,6,0,16]','--fault','0')
            event=outcome['event']
            print('Nueva prueba de archivo · meta 24 · coste',outcome['cost'],'· acciones',len(outcome['steps']))
        else:
            print('Sin GCC. Consulto una experiencia verificada.')
        invoke('abrir','prueba','--event',event)
        for q in ('¿Qué pasó primero?','¿Y después?','¿Y al final?'):
            r=invoke('preguntar','prueba',q)
            f=r['facts']
            print('\nX ·',q)
            print(r['answer'])
            print('Paso',r['step']+1,' · estado',f['state'],' · predicción',f['prediction'],' · resultado',f['observed'])
    return 0


if __name__=='__main__':
    raise SystemExit(main())
