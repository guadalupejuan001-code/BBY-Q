"""Contraste del instalador con los programas originales, base abierta sobre una copia."""
import sys,tempfile,shutil,json,os,subprocess,hashlib,random,collections
from pathlib import Path
here=Path(__file__).resolve().parent
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parent.parent
script=root/'REVERSE-33.sh'
sys.path.insert(0,str(root/'Genesis/Genesis/integration/genesis_skills'))
from skill_graph import Graph
import tomography_i23 as tom

def experiment():
    axes='XYZ'
    rng=random.Random(13148)
    def counts(x,n=1000):
        v=round((1+x)*n/2)
        return [v,n-v]
    tests=[{'tipo':'estado','medidas':{'X':[750,250],'Y':[500,500],'Z':[250,750]}},
        {'tipo':'estado','medidas':{'X':[750,250]}},
        {'tipo':'estado','medidas':{a:[9999,1]for a in axes}},
        {'tipo':'estado','referencia':[0,0,1],'medidas':dict(X=[503,497],Y=[450,450],Z=[980,20])}]
    for _ in range(8):
        states={a:counts(rng.uniform(-.5,.5),rng.randint(100,2200))for a in axes}
        tests.append(dict(tipo='estado',medidas=states))
    for name,sign in tom.BELL.items():
        data={a+b:([500,0,0,500]if sign[axes.index(a)]==1 else [0,500,500,0])if a==b else [250]*4 for a in axes for b in axes}
        tests.extend([dict(tipo='par',medidas=data,referencia=name),dict(tipo='par',medidas={'XX':data['XX']})])
    for name,matrix in tom.UNITARIES.items():
        states=[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[0,-1,0],[-1,0,0]]
        inputs=[dict(preparacion=v,medidas={a:counts(sum(r*s for r,s in zip(v,row)))for a,row in zip(axes,matrix)})for v in states]
        tests.extend([dict(tipo='proceso',entradas=inputs,referencia=name,consultas=states[:4]),dict(tipo='proceso',entradas=inputs[:1])])
    return tests

with tempfile.TemporaryDirectory()as d:
    path=Path(d)/'snapshot'
    shutil.copyfile(root/'Origen/puente/REVERSE-Interpretacion.sqlite',path)
    rows=experiment()
    with Graph(path)as g:
        solver=tom.Solver(g)
        expected=[solver.solve(x)for x in rows]
    with tempfile.TemporaryDirectory()as home:
        env={**os.environ,'HOME':home}
        command=['bash',str(script),'--aqui','--tomografia',json.dumps(rows,separators=(',',':'))]
        raw=subprocess.run(command,capture_output=True,env=env,encoding='utf-8',timeout=60)
        assert raw.returncode==0,raw.stderr
        actual=json.loads(raw.stdout.splitlines()[-1])
        assert len(actual)==len(expected)
        for i,(e,a)in enumerate(zip(expected,actual,strict=True)):
            assert e==a,(i,[(k,a.get(k),v)for k,v in e.items()if a.get(k)!=v][:2])
        cmd=['bash',str(Path(home)/'REVERSE/iniciar'),'--chat']
        log=subprocess.run(cmd,input='/ejemplo R48\n/tomografia {"tipo":"estado","medidas":{"X":[750,250]}}\n/salir\n',capture_output=True,env=env,encoding='utf-8',check=True).stdout
        assert 'Reconstrucción calculada' in log and 'Necesito otra medición' in log,log
        assert {'answer','ask','abstain'}==set(a['status']for a in actual)
        print(json.dumps(dict(installer=hashlib.sha256(script.read_bytes()).hexdigest(),cases=len(actual),difference=0,chat=True,original='Solver, Genesis I.23 + XI',modes=collections.Counter(a['tipo']for a in actual),status=collections.Counter(a['status']for a in actual),dependencies=sorted(set(k for a in actual for k in a['usadas']))),indent=2))
