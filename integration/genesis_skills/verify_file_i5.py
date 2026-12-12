"""Transfer to real Linux byte ranges after the prior arithmetic lab."""
import argparse
import json
from pathlib import Path
import itertools
import random
import tempfile
import time

import skills_i as sk
from continual_graph import checkpoint,inventory,reconcile,file_digest
from skill_graph import Graph,create,digest,rights
from lab_io import FileLab,PIN
from verify_graph import rejects

SRC=rights(PIN,'own-synthetic',True)


def run(path,out):
    t0=time.perf_counter()
    origin_sha=file_digest(path)
    original=checkpoint(path,out)
    rng=random.Random(711286)
    seen=set()
    def pick(large=False):
        while True:
            x=[rng.randrange(33),rng.randrange(33),rng.randrange(1,33)]
            if (max(x)>20)==large and tuple(x) not in seen:
                seen.add(tuple(x))
                return x
    with tempfile.TemporaryDirectory() as tmp,FileLab() as lab:
        stage=Path(tmp)/'lab.sqlite'
        create(stage)
        rejects(lambda:lab.probe(0,33,1))
        rejects(lambda:lab.probe(0,1,0))
        assert not lab.calls
        receipts={}
        def measured(rows):
            return [(v,lab.probe(*v)) for v in rows]
        base=measured([pick() for _ in range(160)])
        with Graph(stage) as g:
            for field in ('available','final','gap'):
                items=[[*v,0,e[field]] for v,e in base]
                lesson=dict(name='io-'+field,train=items[:80],holdout=items[80:120],
                            kind='expression',approved=True)
                rec=g.learn('i2',lesson,SRC,['VII-06','VII-11','III-24'])
                assert rec['committed'],(field,rec)
                assert g.transfer('i2:io-'+field,items[120:],SRC)['passed']
                receipts[field]=rec
            # A read shorter than requested can map different requests to the
            # same feature vector. Deduplicate globally before splitting.
            misses=[]
            viewed=set()
            duplicate_count=0
            for i in itertools.count():
                v,e=base[i] if i<len(base) else measured([pick()])[0]
                observed=e['read']
                estimate=observed if i%2 else (observed+1+(i%9))%32
                identity=(estimate,observed,v[0],v[1])
                if identity in viewed:
                    duplicate_count+=1
                    continue
                viewed.add(identity)
                misses.append([*identity,int(estimate!=observed)])
                if len(misses)==160:
                    break
            assert len({tuple(row[:4]) for row in misses})==len(misses)
            receipt=g.learn('i2',dict(name='io-disagreement',kind='expression',
                            train=misses[:80],holdout=misses[80:120],approved=True),
                            SRC,['II-03','II-15'])
            assert receipt['committed'],receipt
            assert g.transfer('i2:io-disagreement',misses[120:],SRC)['passed']
            receipts['disagreement']=receipt
            # The question is the byte count returned by a *bounded* read.
            # No training label is supplied for a member of the free pool.
            def lift(v):
                return [*v,0,0,0,0,0]
            def outputs(rows):
                return [[*lift(v),m['read']] for v,m in measured(rows)]
            ambiguous=[[2,8,2],[3,7,1]]
            assert all(tuple(v) not in seen for v in ambiguous)
            seen.update(map(tuple,ambiguous))
            initial=outputs(ambiguous)
            inputs=[pick() for _ in range(36)]
            test=outputs([pick() for _ in range(32)])
            probe=dict(name='io-read',domain='numeric',initial=initial,pool=list(map(lift,inputs)),
                       max_queries=36,oracle_id=PIN,approved=True)
            def act(row):
                assert list(row) in probe['pool']
                return lab.probe(*row[:3])['read']
            before=lab.calls
            rec=g.learn('page',probe,SRC,['VII-06','III-14','III-08'],observe=act,exam=test)
            assert rec['committed'] and rec['query_count']==lab.calls-before>0,rec
            assert 'i2:io-available' in rec['dependencies'],rec
            held=outputs([pick() for _ in range(64)])
            assert g.transfer('page:io-read',held,SRC)['passed']
            receipts['read']=rec
        pinned=inventory(stage)
        reconcile(out,stage,pinned['root'])
        # Different range, after migration, no model is allowed to see it during fit.
        probes=measured([pick(True) for _ in range(512)])
        with Graph(out) as g:
            scaled={}
            for field,key in [('available','i2:io-available'),('final','i2:io-final'),('gap','i2:io-gap'),
                              ('read','page:io-read')]:
                vectors=[[*v,0] if key.startswith('i2') else lift(v) for v,_ in probes]
                values=g.predict(key,vectors)
                scaled[field]=sum(k==v[field] for k,(_,v) in zip(values,probes,strict=True))
                assert scaled[field]==len(probes),(field,scaled)
            assert g.predict('page:joint-law',[[4,9,0,2,0,0,0,0]])==[-10]
            with g.transaction():
                g.log('validation:io','large_range_test',SRC,inputs=digest(probes),passed=scaled,
                      sample_count=len(probes),maximum_training_input=20)
    assert inventory(path)['root']==original['root'] and file_digest(path)==origin_sha
    return dict(schema='BBYQ-File-1',source=PIN,seed=711286,receipts=receipts,
                migrated=pinned,larger_range=scaled,larger_cases=len(probes),prior_preserved=original['skill'],
                duplicate_vectors_replaced=duplicate_count,probe_count=lab.calls,first_observation=probes[0],final=inventory(out),elapsed_ms=1000*(time.perf_counter()-t0))


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('output',type=Path)
    a=p.parse_args()
    report=run(a.source,a.output)
    (sk.ROOT/'build/genesis/file-i5-evidence.json').write_text(json.dumps(report,indent=2)+'\n')
    print('FILE_PASS',report['probe_count'],report['larger_range'],report['final'])
