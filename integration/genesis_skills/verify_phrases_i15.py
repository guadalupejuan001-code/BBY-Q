"""End-to-end qualification of controlled-language rules with the course outside the package."""
from collections import Counter
from pathlib import Path
import json
import resource
import sys
import time

import phrases_i15 as m
import series_i11
import flow_i10
import induction_i9
from bbyq_i5 import Engine
from skill_graph import rights,digest
from continual_graph import checkpoint,inventory,walk,file_digest
from engine import index
from verify_corpus_i15 import lessons,examples

SOURCE=rights('BBYQ-frases-I15','own-synthetic',True)


def run(base,destination,folder):
    initial=file_digest(base)
    t0=time.monotonic()
    snap=checkpoint(base,destination)
    assert (snap['skill'],snap['event'],snap['payload'])==(835,2112,414)
    course=lessons()
    assert len({x.name for x in course})==len({x.code for x in course})==len(course)==30
    report=dict(before=snap,phrases=[],operator=m.OP)
    samples={}
    with Engine(destination)as g:
        report['start']=flow_i10.progress(g)
        pending={v['code']for v in flow_i10.progress(g,True)['items']if v['level']=='exercise_only'}
        for lesson in course:
            name=lesson.name
            pending.remove(lesson.code)
            assert not g.has('phrase:'+name)
            assert m.command(g,'frase',[name,lesson.demo])['status']=='abstain'
            train=examples(lesson,0)
            product=m.fit(train)
            # Labels stay in the assessor. They only qualify a frozen program.
            exam=examples(lesson,1,85515)
            transfer=examples(lesson,2,264719)
            rec=m.publish(g,product,name,lesson.domain,SOURCE,[lesson.code],exam,transfer)
            assert len(rec['rules'])==2
            rec['ops']=dict(Counter(m.OPS[x[0]]for r in rec['rules']for x in r['program']))
            rec['code_digest']=product[1]['code_sha']
            report['phrases'].append(rec)
            samples[name]=exam+transfer
            print(lesson.code,name,rec['exam']['correct'],rec['transfer']['correct'],flush=True)
        report['end']=flow_i10.progress(g)
    with Engine(base)as previous,Engine(destination)as g:
        prior={(t,k):h for t,k,_,h in walk(previous)}
        now={(t,k):h for t,k,_,h in walk(g)}
        assert prior.items()<=now.items()
        report['kept']=len(prior)
        report['cold_rejections']=len(course)
        frozen={n:m.get(g,n)['model']for n in samples}
        assert len({r['checkpoint']for r in report['phrases']})==30
        for lesson,rec in zip(course,report['phrases'],strict=True):
            name=lesson.name
            rows=samples[name]
            outputs=m.use(g,name,[x for x,y in rows])
            assert outputs==[y for x,y in rows]
            for x,y in rows:
                matches=[n for n,cfg in frozen.items()if m.match(cfg,x)is not None]
                assert matches==[name],(name,x,matches)
            result=m.interpret(g,lesson.demo)
            assert result.get('name')==name,(lesson,result)
            rec['demo']=dict(question=lesson.demo,answer=result['text'])
            assert m.command(g,'frase',[name,'...'])['status']=='abstain'
            rec['reopened']=len(rows)
        report['reopened']=sum(map(len,samples.values()))
        report['unambiguous']=report['reopened']
        report['bridge']=[]
        for block,cost in [('ninguna',7),('abrir',10),('avanzar',None)]:
            prompt=f'En mover quiero pasar de inicio a depositada sin usar {block}.'
            result=m.plan_from_text(g,prompt)
            assert result['route']['coste']==cost
            report['bridge'].append(dict(question=prompt,result=result))
        report['agreement_checks']=[]
        for text,expected in [
            ('Jo Lee sold 1 box of books in Denver.','Jo Lee vendió 1 caja de libros en Denver.'),
            ('Jo Lee sold 2 boxes of books in Denver.','Jo Lee vendió 2 cajas de libros en Denver.'),
            ('Jo Lee sold 1 boxes of books in Denver.',None),
            ('Jo Lee sold 2 box of books in Denver.',None),
            ('Isa pide reunirse el sábado a las 8 y puedo a las 8.',
             'Isa, el sábado a las 8 sí puedo. ¿Lo confirmamos a las 8?'),
            ('Isa pide reunirse el sábado a las 8 y puedo a las 7.',
             'Isa, el sábado a las 8 no puedo. ¿Te sirve a las 7?')]:
            reply=m.interpret(g,text)
            assert reply.get('text')==expected and (reply['status']=='abstain')==(expected is None)
            report['agreement_checks'].append(dict(question=text,result=reply))
        transcript=m.interpret(g,'un texto sin correspondencia')
        assert transcript['status']=='abstain'
        registry=index(g)
    report['after']=inventory(destination)
    assert (report['after']['skill'],report['after']['event'],report['after']['payload'])==(865,2172,444)
    assert report['start']['partial']==177 and report['end']['partial']==207
    assert report['end']['complete']==0 and report['end']['exercise_only']==418
    assert file_digest(base)==initial
    report.update(elapsed_s=time.monotonic()-t0,peak_parent_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
    folder.mkdir(exist_ok=True,parents=True)
    for name,data in [('phrases-i15',report),('registry-i15',registry)]:
        (folder/(name+'-evidence.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print('PHRASES_I15_PASS',report['after'],report['reopened'])


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Mantén activadas las comprobaciones')
    run(*(Path(v).resolve()for v in sys.argv[1:]))
