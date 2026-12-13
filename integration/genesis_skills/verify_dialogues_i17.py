"""Teach and test independently of I.16 without altering the source graph."""
from pathlib import Path
import json,sys,time
import dialogues_i17 as m
import phrases_i15,series_i11,flow_i10,induction_i9
from bbyq_i5 import Engine
from continual_graph import inventory,checkpoint,walk,file_digest
from skill_graph import rights
from engine import index
from verify_course_i17 import course,samples,render,PROMPTS

SOURCE=rights('BBYQ-dialogos-I17','own-synthetic',True)


def examples(i,task):
    return [samples(task,part,170321+i+part*73471)for part in range(3)]


def run(base,destination,folder):
    initial=file_digest(base)
    started=time.monotonic()
    before=checkpoint(base,destination)
    assert (before['skill'],before['event'],before['payload'])==(885,2212,464)
    tasks=course()
    assert len(tasks)==len({t.code for t in tasks})==len({t.name for t in tasks})==30
    report=dict(before=before,dialogues=[],operator=m.OP)
    with Engine(destination)as g:
        report['start']=flow_i10.progress(g)
        pending={e['code']for e in flow_i10.progress(g,True)['items']if e['level']=='exercise_only'}
        assert not m.bank(g)
        for i,t in enumerate(tasks):
            pending.remove(t.code)
            train,exam,transfer=examples(i,t)
            assert not g.has('talk:'+t.name)
            assert m.command(g,'escuchar',[t.name,exam[0][0][0]])['status']=='abstain'
            questions={','.join(sorted(values)):prompt for (_,values),prompt in zip(train[0][0],PROMPTS[t.name],strict=True)}
            blob,cfg,rows=m.fit(train,questions)
            item=m.publish(g,(blob,cfg,rows),t.name,t.domain,SOURCE,[t.code],exam,transfer)
            assert item['exam']['novel_distinct']==24 and item['transfer']['novel_distinct']==48
            turns,reply=render(t,t.demo,[0,0])
            item['demo']=dict(x=[text for text,_ in turns],y=''.join(reply))
            report['dialogues'].append(item)
            print(t.name,t.code,item['operations'],flush=True)
        report['end']=flow_i10.progress(g)
    with Engine(base)as old,Engine(destination)as g:
        prior={(t,k):h for t,k,_,h in walk(old)}
        current={(t,k):h for t,k,_,h in walk(g)}
        assert prior.items()<=current.items()
        report['kept']=len(prior)
        bank=m.bank(g)
        assert len(bank)==len({r['checkpoint']for r in report['dialogues']})==30
        all_inputs=set()
        for i,(task,row)in enumerate(zip(tasks,report['dialogues'],strict=True)):
            data=examples(i,task)
            train=[([t for t,_ in turns],''.join(ch))for turns,ch in data[0]]
            held=data[1]+data[2]
            for q,a in train+held:
                k=m.digest(m.signature(q))
                assert k not in all_inputs
                all_inputs.add(k)
                match=m.route(bank,m.parts(q))
                assert match.get('name')==task.name,(task.name,match,q)
            assert m.use(g,task.name,[x for x,_ in held])==[y for _,y in held]
            demo=row['demo']
            assert m.command(g,'entender',['. '.join(demo['x'])])['text']==demo['y']
            for q in demo['x']:
                partial=m.route(bank,m.parts(q))
                assert partial['status']=='ask',(task.name,q,partial)
            row['reopened']=len(held)
        report.update(reopened=sum(r['reopened']for r in report['dialogues']),cold_rejections=30,
                      unique_routed=len(all_inputs),partial_turns=2*len(tasks))
        registry=index(g)
    report['after']=inventory(destination)
    assert report['start']['partial']==227 and report['end']['partial']==257
    assert report['end']['complete']==0 and report['end']['exercise_only']==368
    assert (report['after']['skill'],report['after']['event'],report['after']['payload'])==(915,2272,494)
    assert report['reopened']==2160 and report['unique_routed']==3240 and report['kept']==3561
    assert file_digest(base)==initial
    report['elapsed_s']=time.monotonic()-started
    folder.mkdir(parents=True,exist_ok=True)
    for name,obj in [('dialogues-i17',report),('registry-i17',registry)]:
        (folder/(name+'-evidence.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
    print('DIALOGUES_I17_PASS',report['after'],report['reopened'])


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Activa las comprobaciones')
    run(*(Path(v).resolve()for v in sys.argv[1:]))
