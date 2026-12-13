"""Independent trainer, lineage, cold tests, transfer and read-only restart."""
from pathlib import Path
import json,sys,time
import evidence_i18 as m
import phrases_i15,series_i11,flow_i10,induction_i9
from bbyq_i5 import Engine
from continual_graph import inventory,checkpoint,walk,file_digest
from skill_graph import rights
from engine import index
from verify_course_i18 import lessons,series

SOURCE=rights('BBYQ-contraste-I18','own-synthetic',True)

def run(base,destination,folder):
    initial=file_digest(base)
    started=time.monotonic()
    before=checkpoint(base,destination)
    assert (before['skill'],before['event'],before['payload'])==(915,2272,494)
    tasks=lessons()
    assert len(tasks)==len({t.code for t in tasks})==len({t.name for t in tasks})==30
    report=dict(before=before,rules=[],operator=m.OP)
    with Engine(destination)as g:
        report['start']=flow_i10.progress(g)
        pending={e['code']for e in flow_i10.progress(g,True)['items']if e['level']=='exercise_only'}
        assert not m.catalog(g)
        for i,t in enumerate(tasks):
            pending.remove(t.code)
            pairs=series(i,t)
            assert m.command(g,'evaluar',[t.name,'{}'])['status']=='abstain'
            item=m.publish(g,t.name,t.domain,SOURCE,[t.code],t.schema(),**pairs)
            item['demo']=t.demo()
            report['rules'].append(item)
            print(t.name,t.code,item['search'],flush=True)
        report['end']=flow_i10.progress(g)
    with Engine(base)as old,Engine(destination)as g:
        prior={(t,k):h for t,k,_,h in walk(old)}
        current={(t,k):h for t,k,_,h in walk(g)}
        assert prior.items()<=current.items()
        report['kept']=len(prior)
        assert len(m.catalog(g))==len({r['checkpoint']for r in report['rules']})==30
        checks=0
        for i,(task,row)in enumerate(zip(tasks,report['rules'],strict=True)):
            batch=series(i,task)
            held=batch['exam']+batch['transfer']
            ins=[x for x,y in held]
            replies=m.use(g,task.name,ins)
            assert [r['verdict']for r in replies]==[y for x,y in held]
            certificates=[{k:x[k]for k in r['basis']}for x,r in zip(ins,replies,strict=True)]
            assert m.use(g,task.name,certificates,False)==[y for x,y in held]
            row['reopened']=len(held)
            row['shorter_proofs']=sum(len(x)<len(task.schema())for x in certificates)
            demo=row['demo']
            assert m.use(g,task.name,[demo['x']])[0]['verdict']==demo['y']
            ask=m.use(g,task.name,[{}])[0]
            assert ask['status']=='ask'and ask['missing']
            checks+=1
        report.update(reopened=sum(r['reopened']for r in report['rules']),cold_rejections=30,
                      empty_asks=checks,shorter_proofs=sum(r['shorter_proofs']for r in report['rules']))
        registry=index(g)
    report['after']=inventory(destination)
    assert report['start']['partial']==257 and report['end']['partial']==287
    assert report['end']['complete']==0 and report['end']['exercise_only']==338
    assert (report['after']['skill'],report['after']['event'],report['after']['payload'])==(945,2332,524)
    assert report['reopened']==4320 and report['kept']==3681
    assert file_digest(base)==initial
    report['elapsed_s']=time.monotonic()-started
    folder.mkdir(parents=True,exist_ok=True)
    for name,obj in [('evidence-i18',report),('registry-i18',registry)]:
        (folder/(name+'-evidence.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
    print('EVIDENCE_I18_PASS',report['after'],report['reopened'],report['shorter_proofs'])

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Activa las comprobaciones')
    run(*(Path(v).resolve()for v in sys.argv[1:]))
