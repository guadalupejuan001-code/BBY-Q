"""Reproduce I.16 with instructor isolated from the acquired inference program."""
import json
import sys
import time
from pathlib import Path

import amplitudes_i16 as m
import phrases_i15
import series_i11
import flow_i10
import induction_i9
from bbyq_i5 import Engine
from skill_graph import rights
from continual_graph import checkpoint, inventory, walk, file_digest
from engine import index
from verify_course_i16 import lessons,samples

SOURCE=rights('BBYQ-simulacion-I16','own-synthetic',True)


def check_circuits(g):
    tests=[
        (2,[['H',0],['CX',0,1]],[1,0,0,1],True),
        (2,[['H',0],['H',1]],[1,1,1,1],False),
        (2,[['H',0],['CX',0,1],['CX',0,1],['H',0]],[1,0,0,0],False),
        (2,[['H',0],['H',1],['H',1],['CX',0,1],['H',1]],[1,1,1,1],True),
        (3,[['H',0],['CX',0,1],['CX',0,2]],[1,0,0,0,0,0,0,1],None),
        (1,[['U',0,3,0,0,4]],[9,16],None)]
    answers=[]
    for n,gates,weights,entangled in tests:
        query=dict(n=n,puertas=gates)
        r=m.circuit(g,query)
        assert r['pesos']==weights and r.get('entrelazado')==entangled
        answers.append(dict(query=query,result=r))
    assert answers[4]['result']['sindrome']==[2,0,0,0]
    return answers


def run(base,destination,folder):
    initial=file_digest(base)
    start=time.monotonic()
    snap=checkpoint(base,destination)
    assert (snap['skill'],snap['event'],snap['payload'])==(865,2172,444)
    course=lessons()
    assert len({x.name for x in course})==len({x.code for x in course})==len(course)==20
    report=dict(before=snap,operations=[],operator=m.OP)
    held={}
    with Engine(destination)as g:
        report['start']=flow_i10.progress(g)
        pending={v['code']for v in flow_i10.progress(g,True)['items']if v['level']=='exercise_only'}
        for i,task in enumerate(course):
            pending.remove(task.code)
            assert not g.has('amp:'+task.name)
            assert m.command(g,'cuantica',[task.name,json.dumps(task.demo)])['status']=='abstain'
            train=[[x,task.teacher(x)]for ij,x in m.probes(task.anchor)]
            product=m.fit(task.anchor,train)
            exam=samples(task,0,610295+i)
            transfer=samples(task,1,490723+i)
            item=m.publish(g,product,task.name,task.domain,task.inputs,task.outputs,SOURCE,[task.code],exam,transfer)
            held[task.name]=exam+transfer
            report['operations'].append(item)
            print(task.code,task.name,'probes',len(train),'terms',item['terms'],flush=True)
        report['end']=flow_i10.progress(g)
    with Engine(base) as old,Engine(destination) as g:
        prior={(t,k):h for t,k,_,h in walk(old)}
        now={(t,k):h for t,k,_,h in walk(g)}
        assert prior.items()<=now.items()
        report['kept']=len(prior)
        assert len({v['checkpoint']for v in report['operations']})==20
        report['cold_rejections']=len(course)
        for task,item in zip(course,report['operations'],strict=True):
            pairs=held[task.name]
            answers=m.command(g,'cuantica',[task.name,json.dumps(task.demo)])
            assert answers['status']=='answer'and answers['values']==task.teacher(task.demo)
            item['demo']=dict(x=task.demo,y=answers['values'])
            assert m.use(g,task.name,[x for x,y in pairs])==[y for x,y in pairs]
            item['reopened']=len(pairs)
            assert m.command(g,'cuantica',[task.name,'[]'])['status']=='abstain'
        report['reopened']=sum(map(len,held.values()))
        report['circuits']=check_circuits(g)
        registry=index(g)
    report['after']=inventory(destination)
    assert (report['after']['skill'],report['after']['event'],report['after']['payload'])==(885,2212,464)
    assert report['start']['partial']==207 and report['end']['partial']==227
    assert report['end']['complete']==0 and report['end']['exercise_only']==398
    assert file_digest(base)==initial
    report['elapsed_s']=time.monotonic()-start
    folder.mkdir(exist_ok=True,parents=True)
    for name,data in [('amplitudes-i16',report),('registry-i16',registry)]:
        (folder/(name+'-evidence.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print('AMPLITUDES_I16_PASS',report['after'],report['reopened'])


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Activa las comprobaciones')
    run(*(Path(v).resolve()for v in sys.argv[1:]))
