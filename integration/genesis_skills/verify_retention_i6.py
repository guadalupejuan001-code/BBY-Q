"""Compare every prior record and exercise each representation after growth."""
import argparse
from collections import Counter
from pathlib import Path
import json
import random
import tempfile
import time

import skills_i as sk
from bbyq_i5 import Engine
from continual_graph import checkpoint,inventory,walk
from engine import index
from language_i4 import generate
from review_i6 import confidence
from strategy_i4 import Strategy
from turns_i5 import ask

def probe(g):
    r=random.Random(13953)
    rows=[[r.randint(-9,9) for _ in range(4)] for i in range(16)]
    bits=[[r.randrange(2) for _ in range(8)] for i in range(16)]
    result={}
    episode=g.event('run:demo')['data']
    for k in g.keys():
        n=g.node(k)
        kind=n['representation']
        if kind=='expression':data=rows
        elif kind in ('i1','iq'):data=bits
        elif kind=='probability':data=[[i%4,0,0,0] for i in range(16)]
        elif kind=='page':data=[[i,2,3,i%4,0,0,0,0] for i in range(16)]
        elif kind=='q12':data=[[r.uniform(-.5,.5) for _ in range(64)] for i in range(8)]
        elif kind=='policy':
            policy=Strategy.restore(g,'cell')
            steps=iter(episode['result']['steps'])
            def observed(x,a):
                step=next(steps)
                assert (x,a)==(step['state'],step['action'])
                return step['observed'],step['cost'],int(step['verified'])
            result[k]=[policy.run(episode['problem'],observed)]
            assert result[k]==[episode['result']]
            continue
        elif k in ('language:report','language:technical','language:english'):
            result[k]=[generate(g,k.split(':')[-1],['run:demo',i]) for i in range(len(episode['result']['steps']))]
            continue
        elif k=='language:cursor':
            result[k]=[ask(g,'cursor','retention-i6',t,event='run:demo')
                       for t in ['¿Qué pasó primero?','¿Y después?','¿Y al final?','¿Y antes?']]
            continue
        elif kind=='focus':
            from focus_i6 import intent
            result[k]=[intent(g,'¿Dónde fallaste?')]
            continue
        else:raise AssertionError(k)
        result[k]=g.predict(k,data)
    return result

def check(old,new):
    start=time.perf_counter()
    base=inventory(old)
    end=inventory(new)
    assert (base['skill'],base['event'],end['skill'],end['event'])==(125,650,147,695)
    with Engine(old) as a,Engine(new) as b:
        prior={(t,k):h for t,k,_,h in walk(a)}
        after={(t,k):h for t,k,_,h in walk(b)}
        assert prior.items()<=after.items()
        reg=index(b)
        keys,p=confidence(b)
        assert len(keys)==89
        before={c['codigo'] for c in index(a)['entries'] if c['linked_models']}
        current={c['codigo'] for c in reg['entries'] if c['linked_models']}
        assert len(reg['entries'])==625 and before<=current
        assert not any(c['dominio_general_demostrado'] for c in reg['entries'])
        assert all(b.inspect(k)['status']=='bounded_transfer' for k in b.keys() if not a.has(k))
        assert all(not b.node(k)['general_mastery'] for k in b.keys())
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)
        checkpoint(old,root/'prior')
        snap=checkpoint(new,root/'snapshot',pages=1)
        checkpoint(root/'snapshot',root/'restored',expected=snap['root'])
        with Engine(root/'prior') as a,Engine(root/'restored') as b:
            results=probe(a)
            current_results=probe(b)
            assert all(current_results[k]==v for k,v in results.items())
            assert len(results)==125
    assert inventory(old)==base and inventory(new)==end
    info=dict(schema='BBYQ-Retention-I6',source=base,final=end,verified_record_hashes=len(prior),
              identical_predictions=sum(map(len,results.values())),models_replayed=len(results),
              probes={k:len(v) for k,v in results.items()},restored_root=snap['root'],
              checkpoint_bytes=snap['bytes'],linked_before=len(before),linked_now=len(current),
              new_links=sorted(current-before),models_by_representation=dict(Counter(r['representation'] for r in reg['models'])),
              total=625,verified_mastery=0,elapsed_s=time.perf_counter()-start)
    folder=sk.ROOT/'build/genesis'
    (folder/'registry-i6-evidence.json').write_text(json.dumps(reg,ensure_ascii=False,indent=2)+'\n')
    (folder/'retention-i6-evidence.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n')
    print('RETENTION_PASS',info['models_replayed'],info['identical_predictions'],info['linked_now'],info['new_links'])

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Keep assertions enabled')
    p=argparse.ArgumentParser()
    p.add_argument('old',type=Path)
    p.add_argument('new',type=Path)
    a=p.parse_args()
    check(a.old,a.new)
