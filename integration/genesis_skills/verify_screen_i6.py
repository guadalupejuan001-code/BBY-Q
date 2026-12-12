"""Check the page certificates against exhaustive scalar and native controls."""
from pathlib import Path
from itertools import combinations,product
import json
import random
import tempfile
import time
import sys

import skills_i as sk
from continual_graph import checkpoint,inventory
from skill_graph import Graph,rights
from paged_i3 import acquire
from screen_i6 import screen,possible

def algebra():
    tested=0
    for length in range(1,5):
        for values in combinations(range(-5,6),length):
            attainable=set(values)
            for a,b in product(values,repeat=2):
                attainable.update([a+b,a-b,a*b,min(a,b),max(a,b),int(a==b),
                                   int(a<b),abs(a-b),int(a!=b)])
            for y in range(-26,27):
                assert possible(set(values),y)==(y in attainable or y in (0,1))
                tested+=1
    return tested

def proof(seed):
    trials=algebra()
    rng=random.Random(96345)
    vectors=[]
    while len(vectors)<176:
        row=[rng.randint(-11,11) for i in range(4)]+[0]*4
        if row not in vectors:vectors.append(row)
    def teach(x):
        a,b,c,d=x[:4]
        return (a*c+b*d)*(a*d-b*c)
    def judge(rows):
        values=[]
        for row in rows:
            a,b,c,d=row[:4]
            z=complex(a,-b)*complex(c,d)
            values.append(row+[int(z.real*z.imag)])
        return values
    task=dict(name='product-check',domain='numeric',approved=True,oracle_id='joint-products',
              initial=[v+[teach(v)] for v in vectors[:10]],pool=vectors[10:24],max_queries=14)
    src=rights('pair-screen','own-synthetic',True)
    snapshots=[]
    report=[]
    sha=inventory(seed)
    with tempfile.TemporaryDirectory() as tmp:
        for size in (15,3):
            copy=Path(tmp)/str(size)
            checkpoint(seed,copy)
            start=time.perf_counter()
            with Graph(copy) as g:
                if size==3:
                    for initial in (task['initial'],[v+[0] for v in vectors[:6]]):
                        try:screen(g,initial,3,1,max_index_pairs=10 if initial is task['initial'] else 65536)
                        except ValueError:pass
                        else:raise AssertionError('Budget should fail before training')
                view,info=screen(g,task['initial'],size,64)
                assert info['screened']==(size==3)
                rec=acquire(view,task,src,observe=teach,exam=judge(vectors[24:48]),page_size=size)
                assert rec['committed'],rec
                key='page:product-check'
                outcome=g.transfer(key,judge(vectors[48:]),src)
                assert outcome['passed']
            with Graph(copy) as g:
                snapshots.append(g.predict(key,vectors[48:]))
            report.append(dict(screen=info,receipt=rec,exam=outcome,elapsed_s=time.perf_counter()-start))
    assert snapshots[0]==snapshots[1] and inventory(seed)==sha
    return dict(schema='BBYQ-I6-screen',checked_scalar_sets_and_outputs=trials,equal_after_restart=len(snapshots[0]),
                comparisons=report,budget_rejections=2,seed_unchanged=True)

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Keep assertions enabled')
    result=proof(Path(sys.argv[1]))
    (sk.ROOT/'build/genesis/screen-evidence.json').write_text(json.dumps(result,indent=2)+'\n')
    print('SCREEN_PASS',result['checked_scalar_sets_and_outputs'],result['comparisons'][-1]['screen'])

