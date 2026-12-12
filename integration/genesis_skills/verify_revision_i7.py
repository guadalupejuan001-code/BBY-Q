"""Teaching and scoring are confined to the verifier. Only approved pages ship."""
import argparse
import json
import random
import resource
import tempfile
import time
from pathlib import Path

import skills_i as sk
from bbyq_i5 import Engine
from skill_graph import Graph,digest
from continual_graph import checkpoint,inventory,file_digest,walk
from engine import index
from verify_discovery import EXERCISES
from verify_retention_i6 import probe
from revision_i7 import revise,recall

# The last two problems change a previously revised skill again.
TRIALS=[
 (12,0,16,32,1),(13,1,-32,-8,-7),(14,2,-13,7,5),(15,3,-1,14,-3),
 (16,0,-32,4,12),(17,1,9,32,-6),(0,2,-24,-2,8),(1,3,0,23,-2),
 (4,0,-15,15,-14),(5,1,-23,-6,9),(12,2,-11,7,-4),(12,1,7,32,11)]
TAGS=['II-02','II-18','II-19','III-07','III-08','III-09','III-11','III-14','III-19']
CHAIN={10:0,11:10}


def expected(i,inputs,judge=False):
    base,axis,low,high,amount=TRIALS[i]
    if i in CHAIN:
        prior=expected(CHAIN[i],inputs,judge)
    else:
        prior=EXERCISES[base][2 if judge else 1](*inputs)
    if judge:
        return prior if inputs[axis]<low or inputs[axis]>high else prior+amount
    return prior+amount*int(low<=inputs[axis]<=high)


def lesson(i,seed=717300):
    rng=random.Random(seed+i)
    seen=set()
    base,axis,low,high,delta=TRIALS[i]
    def row(x=None,*,judge=False,prior=False):
        while True:
            r=x or [rng.randint(-32,32) for _ in range(4)]
            if tuple(r) not in seen and (not prior or not low<=r[axis]<=high):
                seen.add(tuple(r))
                return r+[0]*4+[expected(i,r,judge)]
            if x is not None:raise ValueError('Repeated probe')
    initial=[row(prior=True)for _ in range(8)]
    pool=[row(list(x)) for x in zip(*(rng.sample(range(-32,33),65) for _ in range(4)))]
    return dict(name='revision-%02d'%(i+1),rights=dict(origin='cambios-I7',license='own-synthetic',approved=True),
                initial=initial,pool=pool,max_queries=32,holdout=[row(judge=True) for _ in range(48)],
                transfer=[row(judge=True) for _ in range(192)])


def train(source,out):
    before=file_digest(source)
    base=checkpoint(source,out)
    assert base['skill']==147
    records=[]
    start=time.monotonic()
    with tempfile.TemporaryDirectory()as tmp:
        p=Path(tmp)/'task.json'
        for i,(ref,axis,lo,hi,delta) in enumerate(TRIALS):
            task=lesson(i)
            p.write_text(json.dumps(task))
            result=revise(out,p,families=TAGS,controls=True)
            receipt=result['model']['exam']
            assessment=result['model']['transfer']
            print(i,receipt['parent'],receipt['query_count'],receipt['previous_correct'],
                  {k:v['resolved'] for k,v in result['comparisons'].items()},flush=True)
            assert (receipt['axis'],receipt['low'],receipt['high'],receipt['delta'])==(axis,lo,hi,delta)
            if i in CHAIN:assert receipt['parent']==records[CHAIN[i]]['key']
            assert assessment['passed'] and receipt['holdout_correct']==48
            assert revise(out,p,families=TAGS)['replay']
            m=dict(key=result['key'],parent=receipt['parent'],axis=axis,low=lo,high=hi,delta=delta,
                   active_queries=receipt['query_count'],fit_ms=receipt['fit_ms'],
                   holdout=receipt['holdout_correct'],prior_exam=receipt['previous_correct'],
                   transfer=assessment['correct'],controls=result['comparisons'])
            with Graph(out) as g:
                report=g.event('revision:'+m['key'])['data']
                m.update(corrected=report['corrected'],preserved=report['conserved'])
            records.append(m)
    assert before==file_digest(source)
    return dict(schema='BBYQ-Revision-1',source=base,trials=records,final=inventory(out),unchanged=True,
                elapsed_s=time.monotonic()-start,peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                peak_child_kib=resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss)


def check(source,out):
    # The cursor probe records four turns. Exercise both sides on disposable
    # snapshots so checking retention cannot add test history to either seed.
    before=[file_digest(p) for p in (source,out)]
    with tempfile.TemporaryDirectory()as tmp:
        prior_copy=Path(tmp)/'before'
        dst=Path(tmp)/'recovered'
        checkpoint(source,prior_copy)
        checkpoint(out,dst,pages=1)
        with Engine(prior_copy) as old, Engine(dst) as g:
            prior={(t,k):h for t,k,_,h in walk(old)}
            after={(t,k):h for t,k,_,h in walk(g)}
            assert prior.items()<=after.items()
            archived=probe(old)
            current=probe(g)
            assert all(current[k]==v for k,v in archived.items())
            old_codes={e['codigo'] for e in index(old)['entries'] if e['linked_models']}
            reg=index(g)
            codes={e['codigo'] for e in reg['entries'] if e['linked_models']}
            assert len(reg['entries'])==625 and old_codes<=codes and len(codes)==64
            counts=[]
            for i in range(len(TRIALS)):
                t=lesson(i,872311)
                key='page:'+t['name']
                seen=set(g.event('learn:'+key)['data']['reserved'])
                seen.update(digest(x[:8]) for x in lesson(i)['transfer'])
                rows=[r for r in t['transfer'] if digest(r[:8]) not in seen]
                assert g.predict(key,[r[:8] for r in rows])==[r[-1] for r in rows]
                counts.append(len(rows))
            sample=[[22,20,30,20,0,0,0,0]]
            assert g.predict('page:s12',sample)==[42] and g.predict('page:revision-01',sample)==[43]
            assert not any(m['general_mastery'] for m in reg['models'])
            assert before==[file_digest(p) for p in (source,out)]
            return reg,dict(schema='BBYQ-Retention-I7',prior_records=len(prior),
                source_and_destination_unchanged=True,
                prior_models=len(archived),prior_predictions=sum(map(len,archived.values())),
                restored_transfer=counts,original=42,revised=43,total=625,
                linked_before=len(old_codes),linked_now=len(codes),new_links=sorted(codes-old_codes),mastery=0)


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Keep assertions enabled')
    p=argparse.ArgumentParser()
    p.add_argument('prior',type=Path)
    p.add_argument('out',type=Path)
    a=p.parse_args()
    report=train(a.prior,a.out)
    reg,retained=check(a.prior,a.out)
    folder=sk.ROOT/'build/genesis'
    folder.mkdir(parents=True,exist_ok=True)
    for key,value in [('revision',report),('registry-i7',reg),('retention-i7',retained)]:
        (folder/(key+'-evidence.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
    print('REVISION_PASS',report['final'],retained)
