"""Teach a common I.3 graph from scalar observations, never a target program.
This examiner is excluded from distribution. Test inputs use a wider range.
"""
import argparse
import cmath
from concurrent.futures import ProcessPoolExecutor
from hashlib import sha256
import itertools
import json
import math
from pathlib import Path
import random
import resource
import tempfile
import time

from continual_graph import checkpoint, inventory, reconcile, file_digest
from skill_graph import Graph, rights, digest
import skills_i as sk

SRC = rights('i6-vectors-own-v1', 'own-synthetic', True)
# These are teacher functions. XI receives numeric rows in the same format for
# every problem. The third field is a separately written scoring expression.
EXERCISES = [
    ('Producto escalar 2D', lambda a,b,c,d:a*c+b*d, lambda a,b,c,d:sum(x*y for x,y in zip((a,b),(c,d))), ['V-03']),
    ('Determinante 2 × 2', lambda a,b,c,d:a*d-b*c, lambda a,b,c,d:int((complex(a,-b)*complex(c,d)).imag), ['V-03']),
    ('Norma cuadrada del primer vector',lambda a,b,c,d:a*a+b*b,lambda a,b,c,d:round(math.hypot(a,b)**2), ['V-05']),
    ('Coste del segundo recorrido',lambda a,b,c,d:c+d,lambda a,b,c,d:sum((d,c)),['V-01']),
    ('Producto complejo, parte real',lambda a,b,c,d:a*c-b*d,lambda a,b,c,d:int((complex(a,b)*complex(c,d)).real),['V-20']),
    ('Producto complejo, parte imaginaria',lambda a,b,c,d:a*d+b*c,lambda a,b,c,d:int((complex(a,b)*complex(c,d)).imag),['V-20']),
    ('Mínimo de dos peores costes',lambda a,b,c,d:min(max(a,b),max(c,d)),
      lambda a,b,c,d:sorted([sorted(x)[-1] for x in ((a,b),(c,d))])[0],['V-24']),
    ('Máximo de dos garantías',lambda a,b,c,d:max(min(a,b),min(c,d)),
      lambda a,b,c,d:sorted([sorted(x)[0] for x in ((a,b),(c,d))])[-1],['V-24']),
    ('Suma de dos productos',lambda a,b,c,d:a*b+c*d,lambda a,b,c,d:sum(map(math.prod,((b,a),(d,c)))),['V-01']),
    ('Diferencia de dos productos',lambda a,b,c,d:a*b-c*d,lambda a,b,c,d:sum((math.prod((a,b)),math.prod((-c,d)))),['V-01']),
    ('Norma cuadrada del segundo vector',lambda a,b,c,d:c*c+d*d,lambda a,b,c,d:round(abs(complex(c,d))**2),['V-05']),
    ('Diferencia de cuadrados',lambda a,b,c,d:a*a-b*b,lambda a,b,c,d:(a-b)*(a+b),['V-02']),
    ('Coste del camino más corto entre dos rutas de dos aristas',lambda a,b,c,d:min(a+b,c+d),
      lambda a,b,c,d:sorted(map(sum,((a,b),(c,d))))[0],['V-16','V-24']),
    ('Fin de dos cadenas independientes en paralelo',lambda a,b,c,d:max(a+b,c+d),
      lambda a,b,c,d:sorted(map(sum,((a,b),(c,d))))[-1],['V-38']),
    ('Suma de normas cuadradas',lambda a,b,c,d:a*a+b*b+c*c+d*d,lambda *v:sum(x*x for x in v),['V-03']),
    ('Doble del producto escalar',lambda a,b,c,d:2*(a*c+b*d),lambda a,b,c,d:sum(x*y for x,y in zip((a,b),(2*c,2*d))),['V-03']),
    ('Distancia euclídea cuadrada 2D',lambda a,b,c,d:(a-c)**2+(b-d)**2,
      lambda a,b,c,d:round(math.dist((a,b),(c,d))**2),['V-05','III-14','XX-17']),
    ('Norma cuadrada de una suma de vectores',lambda a,b,c,d:(a+c)**2+(b+d)**2,
      lambda a,b,c,d:round(abs(complex(a,b)+complex(c,d))**2),['V-03','III-14','XX-17']),
]
LAYERS=[range(12),range(12,16),range(16,18)]

def dataset(i):
    name,teacher,judge,families=EXERCISES[i]
    rng=random.Random(384021+i)
    used=set()
    def rows(n,low,high,query=False):
        result=[]
        while len(result)<n:
            row=[rng.randint(low,high) for _ in range(4)]
            # Present a genuine ambiguity without disclosing any program.
            if i==0 and query:
                row[2]=row[3]
            if tuple(row) in used:
                continue
            used.add(tuple(row))
            result.append(row+[0]*4)
        return result
    low=0 if i in (12,13) else -8
    initial=rows(6,low,8,True)
    pool=rows(12,low,8)
    exam=rows(32,0 if low==0 else -12,12)
    holdout=rows(128,0 if low==0 else -24,24)
    key='s%02d'%i
    request=dict(name=key,domain='numeric',initial=[[*v,teacher(*v[:4])] for v in initial],
                 pool=pool,max_queries=12,oracle_id='anonymous-lab',approved=True)
    label=lambda seq:[[*v,judge(*v[:4])] for v in seq]
    return request,label(exam),label(holdout)

def teach(job):
    i,prior,path=job
    title,teacher,_,families=EXERCISES[i]
    task,exam,transfer=dataset(i)
    key='page:'+task['name']
    checkpoint(prior,path)
    start=time.perf_counter()
    calls=[]
    def observe(v):
        assert list(v) in task['pool']
        calls.append(list(v))
        return teacher(*v[:4])
    with Graph(path) as g:
        rec=g.learn('page',task,SRC,['III-19','III-17',*families],observe=observe,exam=exam)
        assert rec['committed'] and len(calls)==rec['query_count'],(key,rec)
        assert g.learn('page',task,SRC,['III-19','III-17',*families],observe=observe,exam=exam)==rec
        assert len(calls)==rec['query_count']
        outcome=g.transfer(key,transfer,SRC)
        assert outcome['passed'],(key,outcome)
    with Graph(path) as g:
        assert g.predict(key,[x[:8] for x in transfer])==[x[-1] for x in transfer]
    info=dict(index=i,key=key,title=title,initial=6,receipt=rec,transfer=outcome,
              tested_inputs_outside_training_box=sum(max(map(abs,r[:4]))>8 for r in transfer),
              elapsed_s=time.perf_counter()-start,source=inventory(path)['root'])
    print(key,rec['operator'],rec['operands'],rec['query_count'],round(info['elapsed_s'],2),flush=True)
    return info

def run(source,out,workers):
    start=time.perf_counter()
    pin=file_digest(source)
    base=checkpoint(source,out)
    with Graph(source) as g:
        parents={k:digest(g.node(k)) for k in g.keys()}
    stats=[]
    with tempfile.TemporaryDirectory() as folder:
        root=Path(folder)
        for level,numbers in enumerate(LAYERS,1):
            todo=[(i,out,root/str(i)) for i in numbers]
            # Workers receive independent writable snapshots. No training record
            # may enter the next tier before all transfers of this tier pass.
            with ProcessPoolExecutor(max_workers=workers) as pool:
                scores=list(pool.map(teach,todo))
            for r in scores:
                i=r['index']
                reconcile(out,root/str(i),r['source'])
                stats.append(r)
    with Graph(out) as g:
        assert all(digest(g.node(k))==h for k,h in parents.items())
        for r in stats:
            test=dataset(r['index'])[2]
            assert g.predict(r['key'],[x[:8] for x in test])==[x[-1] for x in test]
        assert min(r['receipt']['composition_depth'] for r in stats[-2:])>=3
        assert sum(r['receipt']['query_count'] for r in stats)>0
    assert file_digest(source)==pin
    return dict(schema='BBYQ-Discovery-1',source=base,final=inventory(out),source_bytes_unchanged=True,
                parents_unchanged=len(parents),trials=stats,teaching_source=sha256(Path(__file__).read_bytes()).hexdigest(),
                seed_start=384021,workers=workers,elapsed_s=time.perf_counter()-start,
                transfer=sum(r['transfer']['correct'] for r in stats),general_mastery=False)

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Keep assertions enabled')
    parser=argparse.ArgumentParser()
    parser.add_argument('source',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--workers',type=int,default=2)
    a=parser.parse_args()
    result=run(a.source,a.output,sk.integer(a.workers,1,8))
    directory=sk.ROOT/'build/genesis'
    directory.mkdir(exist_ok=True,parents=True)
    (directory/'discovery-evidence.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
    print('COMPOSITION_PASS',result['final'],result['transfer'])
