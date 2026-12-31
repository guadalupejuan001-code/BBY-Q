"""Integration assertions for the authenticated dispatcher, MX and live controls."""
import os, tempfile, subprocess, json, pathlib, hashlib, statistics, signal, time, math, ctypes, random
from pathlib import Path
here=Path(__file__).resolve().parents[1]
app=here/'bin'/'franky-mx'
def parse(s):
    ev=[json.loads(line) for line in s.splitlines()]
    assert [e['seq'] for e in ev]==list(range(1,len(ev)+1)),ev
    assert all(e['protocol']=='franky.body/2' for e in ev)
    return ev
def call(root,plan,rc=0,env=None,flags=()):
    r=subprocess.run([app,'run',root,'-',*flags],input=plan if isinstance(plan,str) else json.dumps(plan),capture_output=True,timeout=20,text=True,env=env)
    assert r.returncode==rc,(r.returncode,rc,r.stdout[-1500:],r.stderr)
    return parse(r.stdout)
def checked(ev):return {e['task']:e for e in ev if e['event']=='task_verified'}
with tempfile.TemporaryDirectory() as d:
    base=Path(d);root=base/'proyecto';root.mkdir()
    env=os.environ.copy()
    del env['FRANKY_SESSION_FILE']
    task=[dict(tool='note',text='Día de prueba',destination='nuevo.txt')]
    assert call(root,task,2,env)[-1]['event']=='mission_rejected'
    key=base/'wrong';key.write_bytes(os.urandom(32));key.chmod(0o600)
    env['FRANKY_SESSION_FILE']=str(key)
    call(root,task,2,env);assert not (root/'nuevo.txt').exists()
    attempts=['[{"tool":"hash","tool":"system"}]', '[]','[{"tool":"meter","hand":5}]',
              '[{"tool":"meter","after":[1]},{"tool":"meter","after":[0]}]',
              '[{"tool":"meter","hand":true}]','[{"tool":"meter","hand":1.0}]',
              '[{"tool":"meter","unknown":1}]','[{"tool":"hash","source":"../a"}]',
              '{"tasks":[],"allow_exec":true}', '[{"tool":"meter"}]{}','[{"tool":"clipboard","action":"copy","text":"x"}]']
    for p in attempts:call(root,p,2)
    print('FRANKY · sesión ausente y ajena rechazadas, 11 planes incorrectos rechazados antes de ejecutar')
    call(root,task+[dict(tool='terminal',source='x.c')],2)
    assert not (root/'nuevo.txt').exists()
    unicode_text='Latencia · español, α, 漢字, guante 🧤'
    raw=json.dumps([dict(tool='note',text=unicode_text,destination='área.txt')],ensure_ascii=False)
    call(root,raw)
    assert (root/'área.txt').read_text()==unicode_text
    print('FRANKY · UTF-8 directo y escapes JSON, incluidos caracteres de cuatro bytes')
    ev=call(root,task)
    text=(root/'nuevo.txt').read_text()
    assert text=='Día de prueba' and checked(ev)[0]['result']['sha256']==hashlib.sha256(text.encode()).hexdigest()
    ev=call(root,[
        dict(tool='replace',source='nuevo.txt',destination='cambio.txt',pattern='prueba',replacement='FRANKY'),
        dict(tool='compare',source='nuevo.txt',other='cambio.txt',after=[0]),
        dict(tool='copy',source='cambio.txt',destination='definitivo.txt',after=[0]),
        dict(tool='scan',source='definitivo.txt',pattern='FRANKY',after=[2]),
        dict(tool='hash',source='definitivo.txt',after=[2])])
    ok=checked(ev)
    assert ok[3]['result']['metric']==1 and ok[1]['result']['metric']==6
    assert (root/'definitivo.txt').read_text()=='Día de FRANKY'
    call(root,task,1)
    call(root,task*2,2)
    astray=base/'externo';astray.write_text('privado')
    (root/'symlink').symlink_to(astray)
    ev=call(root,[dict(tool='hash',source='symlink'),dict(tool='note',text='no',destination='no.txt',after=[0]),
        dict(tool='hash',source='nuevo.txt',hand=4)],1)
    assert ev[-1]['failed']==1 and ev[-1]['blocked']==1 and ev[-1]['verified']==1 and not (root/'no.txt').exists()
    print('FRANKY · 6 operaciones originales, dependencias, colisiones, enlaces simbólicos y bloqueo selectivo')
    data=(b'Mundo X y FRANKY.'*500000)
    (root/'bench.dat').write_bytes(data)
    tasks=[dict(tool='meter',action='benchmark',operation=op,samples=8,source='bench.dat',hand=h)
           for h,op in enumerate(['hash','read','hash','read'],1)]
    ev=call(root, tasks)
    final=checked(ev)
    overlap=min(e['end_ns'] for e in final.values())-max(e['begin_ns'] for e in final.values())
    assert overlap>0,ev[-1]
    for i in range(4):
        samples=[e['detail']['sample_ns'] for e in ev if e.get('task')==i and e.get('phase')=='sample']
        assert len(samples)==8 and final[i]['hand']==i+1
        r=final[i]['result']; assert r['mean_ns']==sum(samples)//8
        for pct in (50,95,99):assert r[f'p{pct}_ns']==sorted(samples)[math.ceil(pct*len(samples)/100)-1]
        assert r['bytes_per_sample']==len(data) and r['source_sha256']==hashlib.sha256(data).hexdigest()
    print('Medidor · 4 manos con intervalos simultáneos %.3f ms, 32 muestras reales, media y p50/p95/p99 cotejados'%(overlap/1e6))
    assert checked(call(root,[dict(tool='meter')]))[0]['result']['process_rss_kib']>0
    chain=[dict(tool='meter',hand=(i%4)+1,after=[i+1] if i<63 else []) for i in range(64)]
    ev=call(root,chain)
    assert list(checked(ev))==list(reversed(range(64)))
    print('MX · dependencias inversas con 64 tareas incluidas mano asignada y posición 63')
    (root/'espera.c').write_text('#include <unistd.h>\nint main(void){sleep(15);return 0;}')
    child=subprocess.Popen([app,'run',root,'-','--allow-exec'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
    child.stdin.write(json.dumps([dict(tool='terminal',action='test',source='espera.c',hand=2),dict(tool='note',text='no',destination='cancelado.txt',after=[0])]))
    child.stdin.close()
    stages=[]
    try:
        for line in child.stdout:
            e=json.loads(line);stages.append(e)
            if e.get('phase')=='run_tests':
                a=call(root,[dict(tool='notebook',action='list',hand=2)])
                assert a[-1]['event']=='mission_verified'
                call(root,[dict(tool='meter')],2)
                child.send_signal(signal.SIGTERM)
        assert child.wait(timeout=4)==130 and stages[-1]['event']=='mission_cancelled',stages
    finally:
        if child.poll() is None:child.kill()
    assert not (root/'cancelado.txt').exists()
    print('Interfaz · consulta del cuaderno con prueba activa, exclusión de misión concurrente, cancelación y descendiente bloqueado')
if (here/'build/core.so').exists():
    lib=ctypes.CDLL(str(here/'build/core.so'));U=ctypes.c_uint64
    rng=random.Random(88)
    for n in range(1,257):
        values=[rng.getrandbits(48) for i in range(n)]
        a=(U*n)(*values);err=U(0)
        assert lib.mx_sort_times(a,n*8,ctypes.byref(err),n)==1 and not err.value and list(a)==sorted(values)
        lib.mx_percentile.restype=U
        for p in [1,25,50,90,95,99,100]:
            assert lib.mx_percentile(a,n*8,ctypes.byref(err),n,p)==sorted(values)[(n*p+99)//100-1]
    print('MX · 256 vectores, 1792 percentiles de referencia correctos')
