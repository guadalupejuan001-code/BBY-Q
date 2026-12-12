"""One withheld objective that requires both migrated and newly acquired effects."""
import argparse
import json
from pathlib import Path
import random
import time

import skills_i as sk
from skill_graph import Graph, digest, rights
from continual_graph import checkpoint, inventory
from verify_skills_i3 import task
from language_i4 import generate
from strategy_i5 import restore_trial

SRC=rights('joint-application-v1','own-synthetic',True)


def run(path,out):
    pin = checkpoint(path,out)
    start = time.perf_counter()
    def outcome(a,b,c,d):
        return abs(a-b)*(c-d)
    data,reserved,held = task('joint-law',outcome,498714,True)
    calls = []
    def experiment(row):
        assert list(row) in data['pool']
        calls.append(row)
        return outcome(*row[:4])
    with Graph(out) as g:
        pins = {k:digest(g.node(k)) for k in g.keys()}
        rec = g.learn('page',data,SRC,['III-14','III-08','I-07','V-01'],observe=experiment,exam=reserved)
        assert rec['committed'] and rec['query_count']==len(calls)>0,rec
        deps = rec['dependencies']
        assert set(deps)=={'i2:diff','i2:visible-3'},deps
        assert g.transfer('page:joint-law',held,SRC)['passed']
    with Graph(out) as g:
        assert all(digest(g.node(k))==v for k,v in pins.items())
        r = random.Random(498715)
        rows = []
        used = {tuple(row[:4]) for row in data['initial']+data['pool']+held+reserved}
        while len(rows)<1024:
            row = tuple(r.randrange(-16,17) for _ in range(4))
            if row not in used:
                used.add(row)
                rows.append([*row,0,0,0,0])
        values = g.predict('page:joint-law',rows)
        assert values==[outcome(*row[:4]) for row in rows]
        assert generate(g,'report',['run:demo',0])['status']=='ok'
        agent = restore_trial(g,'extended',g.node('policy:cell')['provenance'])
        assert agent.run([7,25,2,5,2,16],None)['status']=='unknown_context'
        assert g.event('c0:visible-3')['data']['node']==digest(g.node('i2:visible-3'))
    assert inventory(path)['root']==pin['root']
    return dict(schema='BBYQ-Joint-1',receipt=rec,prior_models_unchanged=len(pins),
                transfer=len(held),additional_disjoint=len(rows),final=inventory(out),
                source='C0 via synthetic V2 observations plus a separate earlier expression bank',
                seeds=[498714,498715],elapsed_ms=1000*(time.perf_counter()-start))


if __name__=='__main__':
    p = argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('output',type=Path)
    a = p.parse_args()
    result=run(a.source,a.output)
    (sk.ROOT/'build/genesis/joint-evidence.json').write_text(json.dumps(result,indent=2)+'\n')
    print('JOINT_PASS',result['receipt']['dependencies'],result['receipt']['query_count'],result['final'])
