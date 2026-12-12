"""Hide the curriculum code and compare the selected output to the teacher."""
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
import json,sys,time
from pathlib import Path
from skill_graph import Graph,digest
from continual_graph import file_digest
from verify_syllabus_i8 import TASKS,data
from selection_i8 import select

def check(args):
    path,code=args
    hold=data(code)[3]
    target,y=hold[31]
    pool=[x for x,_ in hold[12:31]]
    answers={digest(x):v for x,v in hold[12:31]}
    obs=hold[:6]
    with Graph(path) as g:
        g.db.execute('PRAGMA query_only=ON')
        result=select(g,obs,target,pool)
        first=result['status']
        queries=[]
        while result['status']=='ask' and len(queries)<3:
            x=result['query']
            queries.append(x)
            pool.remove(x)
            obs=obs+[[x,answers[digest(x)]]]
            result=select(g,obs,target,pool)
    keys=result['compatible_models']
    assert 'unit:'+code in keys
    if result['status']=='answer':assert result['value']==y
    else:assert result['value'] is None
    return dict(code=code,first=first,final=result['status'],queries=queries,
                compatible=len(keys),matches_reference=result['value']==y,reference_in_set=True)

def verify(path):
    if not __debug__:raise RuntimeError('Assertions required')
    started=time.monotonic()
    before=file_digest(path)
    with ProcessPoolExecutor(4) as workers:
        results=list(workers.map(check,[(path,c)for c in TASKS],chunksize=2))
    assert before==file_digest(path)
    return dict(scope='Existing programs, synthetic inputs from the restart partition. Selection receives no code.',
                prompts=len(results),initial_observations=6,probe_limit=3,
                initial=Counter(x['first'] for x in results),after=Counter(x['final'] for x in results),
                extra_observations=sum(len(x['queries'])for x in results),
                unique_match=sum(x['compatible']==1 for x in results),
                correct=sum(x['matches_reference'] for x in results),
                incorrect=sum(x['final']=='answer' and not x['matches_reference'] for x in results),
                elapsed_s=time.monotonic()-started,details=results)

if __name__=='__main__':
    print(json.dumps(verify(Path(sys.argv[1])),ensure_ascii=False,indent=2))
