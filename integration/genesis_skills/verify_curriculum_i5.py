"""Reacquire the entire original I.2 micro-exam on a single durable graph."""
import argparse
import json
from pathlib import Path
import time

import skills_i as sk
import skills_i2 as i2
import verify_skills_i2 as original
from skill_graph import Graph,digest,rights
from continual_graph import checkpoint,inventory

SRC = rights('skills-i2-synthetic-v1','own-synthetic',True)


def run(source,out):
    start=time.perf_counter()
    fixed=checkpoint(source,out)
    original.main()
    labels={row['name']:'I-'+code[1:] for code,r in original.REPORT.items() for row in r['models']}
    assert len(set(labels.values()))==20 and set(labels)==set(original.EXAMPLES)
    train,exam,test = original.evidence_rows('retry',lambda a,b,c,d:b)
    dataset = dict(original.EXAMPLES)
    dataset['incomplete-evidence']=dict(lesson=dict(name='incomplete-evidence',kind='expression',
                                                  train=train,holdout=exam,approved=True),transfer=test)
    labels['incomplete-evidence']='I-13'
    scores=[]
    with Graph(out) as g:
        pins={k:digest(g.node(k)) for k in g.keys()}
        for name,example in dataset.items():
            item=example['lesson']
            key='i2:'+name
            rec=g.learn('i2',item,SRC,[labels[name]])
            assert rec['committed']
            rows=example['transfer']
            if item['kind']=='expression':
                assert g.transfer(key,rows,SRC)['passed']
                if name in original.EXAMPLES:
                    assert rec['candidate_id']==example['receipt']['candidate_id']
            else:
                vectors=[r[:4] for r in rows]
                assert not set(map(digest,vectors)) & set(g.event('learn:'+key)['data']['reserved'])
                loss=i2.brier(g.predict(key,vectors),rows)
                assert loss<.2 and loss<rec['cold_brier']
                with g.transaction():
                    g.log('transfer:'+key,'evaluation',SRC,model=digest(g.node(key)),split=digest(rows),
                          brier=loss,total=len(rows),passed=True)
            scores.append(dict(key=key,code=labels[name],exam=rec['holdout_total'],
                               transfer=g.inspect(key)['transfer']))
    with Graph(out) as g:
        assert all(digest(g.node(k))==v for k,v in pins.items())
        for name,example in dataset.items():
            rows=example['transfer']
            got=g.predict('i2:'+name,[r[:4] for r in rows])
            if example['lesson']['kind']=='expression':
                assert got==[r[-1] for r in rows]
            else:
                assert i2.brier(got,rows)==loss
    hits=sum(s['transfer'].get('correct',0) for s in scores)
    assert hits==704
    return dict(schema='BBYQ-Retained-I2',families=len(set(labels.values())),models=len(scores),
                retained=fixed['skill'],after=inventory(out),expression_correct=hits,
                probability_brier=loss,probability_count=64,results=scores,
                elapsed_ms=1000*(time.perf_counter()-start))


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('output',type=Path)
    a=p.parse_args()
    report=run(a.source,a.output)
    (sk.ROOT/'build/genesis/curriculum-i5-evidence.json').write_text(json.dumps(report,indent=2)+'\n')
    print('I2_RETAINED',report['models'],report['expression_correct'],report['after'])
