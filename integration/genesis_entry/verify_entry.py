"""Black-box tests with separate process lifetimes and no historical components."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time

from stage import stage, ROOT


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(seed):
    started=time.perf_counter()
    before=sha(seed)
    with tempfile.TemporaryDirectory() as tmp:
        work=Path(tmp)
        clean=work/'genesis'
        files=stage(clean,training=False)
        assert not any(name.startswith(('integration/sequence','integration/unified','ai/personal',
                                        'integration/qml','integration/entity','android-')) for name in files)
        assert not (clean/'integration/genesis/language.py').exists()
        env=dict(PATH=os.environ['PATH'], HOME=str(work), LC_ALL='C.UTF-8', PYTHONDONTWRITEBYTECODE='1')
        db=work/'.local/share/bbyq/genesis.sqlite'
        def command(*args,node=False,dbfile=None):
            cmd=['node',clean/'bbyq.mjs'] if node else [clean/'bbyq']
            if dbfile is not None:
                cmd += ['--db',dbfile]
            return cmd+list(args)
        def cli(*args,node=False,dbfile=None,fail=False,interactive=None):
            result=subprocess.run(command(*args,node=node,dbfile=dbfile),cwd=work,env=env,
                                text=True,input=interactive,capture_output=True,timeout=45)
            if fail:
                assert result.returncode and 'Traceback' not in result.stderr,result
                return result.stderr
            assert result.returncode==0,result.stderr
            return result.stdout if interactive is not None else json.loads(result.stdout)
        for name in ['quantum','turn','language','prepare']:
            assert 'histórica' in cli(name,node=True,fail=True)
        assert not db.exists()
        # Start a real, long-lived process. Kill it immediately after a confirmed
        # answer, while the next prompt is waiting. No polite shutdown hook.
        proc=subprocess.Popen(command('--seed',seed,'dialogo','X'),stdin=subprocess.PIPE,
               stdout=subprocess.PIPE,stderr=subprocess.PIPE,cwd=work,env=env,text=True)
        try:
            proc.stdin.write('¿Qué pasó primero?\n')
            proc.stdin.flush()
            import select
            buf=b''
            while b'Paso 1 ' not in buf:
                assert select.select([proc.stdout],[],[],15)[0]
                part=os.read(proc.stdout.fileno(),4096)
                assert part,proc.stderr.read()
                buf+=part
            proc.kill()
            proc.wait(timeout=5)
        finally:
            if proc.poll() is None:
                proc.kill()
                proc.wait()
            proc.stdin.close()
            proc.stdout.close()
            proc.stderr.close()
        assert db.stat().st_mode&0o077==0
        assert cli('estado','X',node=True)['step']==0
        assert cli('abrir','X2','--event','cell:0',node=True)['step'] is None
        assert cli('preguntar','X2','¿Y después?')['op']=='abstain'
        first=cli('preguntar','X2','¿Y al final?','--id','q')
        assert first['step']==3 and first['facts']['observed']==16
        assert cli('nota','X','inicio','revisar salida','--id','q')['op']=='note'
        assert not cli('notas','X2')
        cli('nota','X2','inicio','otro objetivo')
        cli('nota','X','inicio','revisado')
        assert cli('notas','X',node=True)=={'inicio':'revisado'}
        assert cli('notas','X2')=={'inicio':'otro objetivo'}
        x=cli('preguntar','X','¿Y después?','--id','paso2',node=True)
        assert x['step']==1 and not x['replay']
        assert cli('preguntar','X','¿Y después?','--id','paso2')==dict(x,replay=True)
        cli('preguntar','X','¿Y antes?','--id','paso2',fail=True)
        assert cli('preguntar','X','¿Y después? 123')['op']=='abstain'
        assert cli('estado','X')['step']==1
        cli('abrir','X','--event','cell:0',fail=True)
        assert cli('preguntar','X2','¿Y antes?')['step']==2
        assert cli('estado','X2')['episode']=='cell:0'
        def simultaneous(i):
            return cli('preguntar','X','¿Y después?','--id','paso3',node=i%2==0)
        with ThreadPoolExecutor(6) as pool:
            batch=list(pool.map(simultaneous,range(6)))
        assert sum(not r['replay'] for r in batch)==1 and {r['step'] for r in batch}=={2}
        # A failure after XI voted and logged the raw turn must undo both writes.
        previous=cli('auditar')
        with sqlite3.connect(db) as c:
            c.execute("""CREATE TRIGGER fail_second BEFORE INSERT ON event
                       WHEN NEW.id GLOB 'session:*' BEGIN SELECT RAISE(ABORT, 'test abort'); END""")
        cli('preguntar','X','¿Y después?',fail=True)
        with sqlite3.connect(db) as c:
            c.execute('DROP TRIGGER fail_second')
        assert cli('auditar')==previous
        assert cli('preguntar','X','¿Y después?')['step']==3
        history=cli('historial','X')['rows']
        page=cli('historial','X','--limit','3')
        part=cli('historial','X','--before',str(page['before']))['rows']
        assert part+page['rows']==history
        assert len(history)==7 and sum(r['op']=='note' for r in history)==2
        assert all(r['training'] is False and r['name']=='X' for r in history)
        assert {x['name'] for x in cli('sesiones')}=={'X','X2'}
        assert cli('auditar')['skill']==945
        assert len(cli('cuanticas',node=True))==20
        assert len(cli('criterios',node=True))==30
        assert cli('evaluar','sintesis','{"favor":2,"contra":3,"minimo":2}',node=True)['verdict']=='conflicto'
        assert len(cli('dialogos',node=True))==30
        assert cli('entender','Estoy cansado. Solo quiero que me escuches.',node=True)['name']=='empatia'
        assert cli('circuito','{"n":2,"puertas":[["H",0],["CX",0,1]]}',node=True)['entrelazado']
        assert len(cli('planes',node=True))==30
        assert cli('interpretar','El sensor Sigma indica 16 con desplazamiento de cero 23.',node=True)['text']=='Medida corregida de Sigma: -7 unidades.'
        assert cli('trazar','En mover quiero pasar de inicio a depositada sin usar abrir.')['route']['coste']==10
        assert cli('plan','mover','{"inicio":["inicio"],"meta":["depositada"]}',node=True)['coste']==7
        assert len(cli('decisiones',node=True))==20
        assert cli('elegir','ajuste','[{"id":"a","ram":3,"maximo":3,"perdida":2,"pasos":9}]',node=True)['elegidas']==['a']
        assert cli('mapa','impacto','{"inicio":"A","importa":[["B","A"],["C","B"]]}',node=True)['nodos']==['B','C']
        restore=work/'guardado.sqlite'
        saved=cli('respaldo',restore)
        cli('respaldo',restore,fail=True)
        assert saved['root']==cli('auditar',dbfile=restore)['root']
        assert cli('notas','X',dbfile=restore)=={'inicio':'revisado'}
        cli('merge',restore,saved['root'],fail=True)
        text=cli('dialogo','X',dbfile=restore,node=True,interactive='/ver inicio\n¿Y después?\n/salir\n')
        assert 'revisado' in text and 'Paso 5 ' in text
        assert cli('estado','X')['step']==3
        assert cli('estado','X2',dbfile=restore)['step']==2
        with sqlite3.connect(restore) as c:
            c.execute("DELETE FROM event WHERE id=(SELECT id FROM event WHERE id GLOB 'session:*:0000000000000002' LIMIT 1)")
        cli('auditar',dbfile=restore,fail=True)
        assert sha(seed)==before
        assert cli('predict','page:joint-law','[[4,9,0,2,0,0,0,0]]')==[-10]
        assert cli('probe-file','clean','19','27','21')['verified']
        assert cli('run-cell','clean','[3,24,2,6,0,16]','--fault','0')['status']=='reached'
        final=cli('auditar')
        assert final['session_count']==2 and final['skill']==945
        return dict(schema='BBYQ-Genesis-Sessions-1',source_sha256=before,source_unchanged=True,
                    session_count=2,session_x_step=4,session_x2_step=3,restored_copy_step=5,
                    killed_process_survived=True,notes_revised_without_deletion=True,atomic_abort=True,
                    concurrent_requests=6,advances=1,replays=5,corruption_rejected=True,private_merge_blocked=True,
                    complete_history_length=len(history),seed_permissions=oct(db.stat().st_mode & 0o777),
                    linux_file_test=True,cli=['bbyq','bbyq.mjs'],released_files=files,
                    launcher_rejections=['quantum','turn','language','prepare'],final=final,
                    elapsed_s=time.perf_counter()-started)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('seed',type=Path)
    args=p.parse_args()
    result=run(args.seed.resolve())
    out=ROOT/'build/genesis/session-evidence.json'
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(result,indent=2)+'\n')
    print('GENESIS_SESSIONS_PASS',result['final'],len(result['released_files']))
