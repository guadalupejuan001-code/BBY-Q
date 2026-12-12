"""Independent finite-domain checks and negative tests on disposable graphs."""
import argparse
from copy import deepcopy
import json
import random
import tempfile
from pathlib import Path

import skills_i as sk
from continual_graph import checkpoint,file_digest,inventory
from skill_graph import Graph
from revision_i7 import A,xi,lower,read_page,revise,recall
from verify_revision_i7 import lesson


def grammar(tmp):
    rng=random.Random(170011)
    path=tmp/'empty.rvp'
    sk.init_snapshot(path)
    tested=0
    with sk.XiSession(sk.RT/'xi_session',path) as session:
        for trial in range(96):
            n=8+trial%7
            rows=[[rng.randint(-32,32) for _ in range(4)] for _ in range(n)]
            axis=trial%4
            d=rng.choice([-17,-4,1,6,18])
            cut=sorted(row[axis] for row in rows)
            offset=[d if cut[2]<=row[axis]<=cut[-3] else 0 for row in rows]
            if trial%6==5:offset[0]=d+1
            base=[rng.randint(-1000,1000) for _ in rows]
            ptr=A+80000
            packed=[[ptr+8*i,y+delta,*v]for i,(v,y,delta)in enumerate(zip(rows,base,offset,strict=True))]
            result=xi(session,sk.stage(A,[n,n,1])+sk.stage(A+1000,[0])+sk.stage(ptr,base)+
                       sk.stage(A+50000,sk.flatten(packed))+'call revision_fit\n')
            actual=set()
            for j in range(0,len(result),8):
                k,a,step,count,l,u,v,r=result[j:j+8]
                assert k==0 and a in range(4) and step==d and count==offset.count(d)
                actual.update((a,lo,hi) for lo in range(l,u+1) for hi in range(v,r+1))
            expected=set()
            for a in range(4):
                for lo in range(-32,33):
                    for hi in range(lo,33):
                        tested+=1
                        if all((d if lo<=v[a]<=hi else 0)==z for v,z in zip(rows,offset)):
                            expected.add((a,lo,hi))
            assert expected==actual,(trial,len(expected),len(actual))
    evaluations=0
    for i in range(32):
        x=i%4
        l,h=sorted(rng.sample(range(-32,33),2))
        if i%4==0:l=-32
        if i%4==1:h=32
        d=(-32,32,-31,31,7,-1,-13,16)[i%8]
        inst,blob=lower(dict(axis=x,low=l,high=h,delta=d))
        rows=[];values=[];expected=[]
        for v in range(-32,33):
            row=[rng.randint(-32,32) for _ in range(4)]
            row[x]=v
            y=rng.randint(-20000,20000)
            values.append(y)
            rows.append(row+[0]*4)
            expected.append(y+(d if v in range(l,h+1) else 0))
        assert read_page(blob,inst,rows,values,'probe')==expected
        evaluations+=len(rows)
    return dict(enumerated_intervals=tested,independent_fits=96,restored_boundary_predictions=evaluations)


def extra(seed,tmp):
    copy=tmp/'test.sqlite'
    start=checkpoint(seed,copy)
    request=tmp/'table.json'
    def run(task):
        request.write_text(json.dumps(task))
        return revise(copy,request)
    rejected={}
    def reject(task,reason):
        pre=inventory(copy)
        try:run(task)
        except ValueError as exc:rejected[reason]=str(exc)
        else:raise AssertionError(reason)
        assert pre==inventory(copy)
    task=lesson(2,196247)
    task['name']='evidencia-extra'
    # Use another interval and signed correction on a previously learned parent.
    for section in ['initial','pool','holdout','transfer']:
        for r in task[section]:
            a,b,c,d=r[:4]
            r[-1]=a*a+b*b+c*c+d*d-9*int(-18<=b<=8)
    bad=deepcopy(task);bad['rights']['approved']=False
    reject(bad,'permission')
    bad=deepcopy(task);bad['holdout'][0]=bad['pool'][0]
    reject(bad,'overlap')
    bad=deepcopy(task);bad['max_queries']=0
    reject(bad,'no_budget')
    bad=deepcopy(task);bad['transfer'][0][4]=1
    reject(bad,'unsupported_inputs')
    bad=deepcopy(task);bad['initial'][0][8]=800000
    reject(bad,'incompatible')
    bad=deepcopy(task);bad['holdout'][0][-1]+=1
    reject(bad,'invalid_exam')
    assert 'examen' in rejected['invalid_exam']
    bad=deepcopy(task);bad['transfer'][0][-1]+=1
    reject(bad,'invalid_transfer')
    assert 'transferencia' in rejected['invalid_transfer']
    assert inventory(copy)['root']==start['root']
    accepted=run(task)
    assert run(task)['replay']
    bad=deepcopy(task);bad['pool'][0][-1]+=1
    reject(bad,'existing_name')
    m=accepted['model']
    assert (m['exam']['axis'],m['exam']['low'],m['exam']['high'],m['exam']['delta'])==(1,-18,8,-9)
    assert m['transfer']['correct']==192
    # A pool entry never selected by XI cannot affect the inferred program.
    used={tuple(q['input']) for q in m['exam']['queries']}
    other=deepcopy(task)
    next(r for r in other['pool'] if tuple(r[:4]) not in used)[-1]+=1234
    copy=tmp/'repeat.sqlite'
    checkpoint(seed,copy)
    again=run(other)['model']
    assert m['snapshot']==again['snapshot'] and m['exam']['queries']==again['exam']['queries']
    return dict(rejected=rejected,rollback_checks=len(rejected),new_problem_transfer=192,
                identical_snapshot_after_unused_label_change=True,replay=True)


def run(seed):
    initial=file_digest(seed)
    with tempfile.TemporaryDirectory()as tmp:
        report=dict(**grammar(Path(tmp)),**extra(seed,Path(tmp)))
    with Graph(seed) as g:
        obs=[[11,7,9,28,18],[2,3,19,9,5],[28,13,31,9,41],[20,24,30,22,45],
             [24,18,28,24,43],[8,27,32,25,35]]
        assert recall(g,obs,[22,20,30,20])['value']==43
        assert recall(g,obs[:2],[22,20,30,20]) is None
        assert recall(g,obs+[[0,0,0,0,2000]],[22,20,30,20]) is None
    assert file_digest(seed)==initial
    return dict(**report,source_unchanged=True)

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Keep assertions enabled')
    p=argparse.ArgumentParser()
    p.add_argument('seed',type=Path)
    result=run(p.parse_args().seed)
    folder=sk.ROOT/'build/genesis'
    folder.mkdir(parents=True,exist_ok=True)
    (folder/'limits-i7-evidence.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print('LIMITS_PASS',result)
