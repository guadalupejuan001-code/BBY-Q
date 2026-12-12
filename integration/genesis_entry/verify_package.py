"""Test the installed zipapp in a new user data directory, then move it."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


def run(folder):
    meta=json.loads((folder/'runtime.json').read_text())
    def check():
        return hashlib.sha256((folder/'BBYQ.sqlite').read_bytes()).hexdigest()
    assert check()==meta['seed_sha256']
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)
        env=dict(HOME=str(root), XDG_DATA_HOME=str(root/'data'), PATH=os.environ['PATH'], LC_ALL='C.UTF-8')
        def invoke(*args,stdin=None):
            return subprocess.check_output([sys.executable,folder/'BBYQ.pyz',*args],input=stdin,
                                           cwd=root,env=env,timeout=60,text=True)
        def query(*args):
            return json.loads(invoke(*args))
        assert 'resultado 24' in invoke('demo')
        assert not (root/'data').exists()
        assert 'Paso 1 ' in invoke('dialogo','X',stdin='¿Qué pasó primero?\n/nota siguiente revisar el coste\n/salir\n')
        assert query('abrir','Otra','--event','cell:0')['turns']==0
        assert query('notas','Otra')=={}
        folder=Path(shutil.copytree(folder,root/'moved'))
        r=invoke('dialogo','X',stdin='/ver siguiente\n¿Y después?\n/salir\n')
        assert 'revisar el coste' in r and 'Paso 2 ' in r
        assert query('estado','Otra')['step'] is None
        assert query('estado','X')['step']==1
        s=query('auditar')
        invoke('demo')
        assert query('auditar')==s and s['skill']==125
        assert query('notas','X')=={'siguiente':'revisar el coste'}
        assert check()==meta['seed_sha256']
        return dict(source=meta['head'],seed=check(),qualified=s,dialogue_reopened=True,
                    isolated_notes=True,package_relocated=True,disposable_demo=True,retained_models=s['skill'])


if __name__=='__main__':
    result=run(Path(sys.argv[1]).resolve())
    out=Path(__file__).resolve().parents[2]/'build/genesis/package-evidence.json'
    out.parent.mkdir(exist_ok=True,parents=True)
    out.write_text(json.dumps(result,indent=2)+'\n')
    print('GENESIS_PACKAGE_PASS',result)
