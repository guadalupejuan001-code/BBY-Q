"""The instructor remains outside the distribution. Compare choices on the same inputs."""
import ast,json,random,time,tempfile,sys,resource
from collections import Counter,defaultdict
from pathlib import Path
from bbyq_i5 import Engine
from skill_graph import digest,rights
from continual_graph import checkpoint,inventory,walk,file_digest
from engine import index
import induction_i9 as learn
from induction_i9 import sk
SRC=rights('BBYQ-I9-controlled','own-synthetic',True)
COLD=[[.5]*4 for _ in range(4)]
def save(path,record):
    path.write_text(json.dumps(record,indent=2,ensure_ascii=False,allow_nan=False)+'\n')

def situations(seed,stem,n=60):
    """Generate labelled records from dictionaries, independently of the learner."""
    rng=random.Random(seed)
    for i in range(n):
        labels=[stem+'k'+str(i)+'x'+str(j)for j in range(4)]
        rng.shuffle(labels)
        field=rng.choice(labels)
        def build(j):
            parts={k:stem+str(i)+'v'+str(j)+'n'+str(q)for q,k in enumerate(labels)}
            cols=labels[:]
            if j>=5:
                if i%4<3:rng.shuffle(cols)
                elif j%3==1:cols=cols[1:]+cols[:1]
            sep=['=',' : ','|',' '][i%4]
            if i%5==0:
                # Free-form records where a token counted from an edge is informative.
                row=[parts[k]for k in labels]
                if j>=5:
                    row=(['via',str(j)]if j%2 else [])+row+(['ok']if j%2==0 else [])
                return [' '.join(row),parts[field]]
            items=[k+sep+parts[k]for k in cols]
            if j>=5 and j%4 in (0,1):items.insert(rng.randrange(5),stem+'extra'+sep+'Y'+str(j))
            if j>=5 and j%4==2:items.insert(0,str(12300+j))
            return [' '.join(items),parts[field]]
        yield [build(j)for j in range(3)],[build(j) for j in range(3,15)],[build(j)for j in range(15,31)]

def collect(tasks):
    # The reliability bank receives a context, an attempted method and a hit or miss.
    # It never receives desired text, field names or episode IDs.
    outcomes=[]
    for initial,pool,_ in tasks:
        plans,shapes=learn.prepare(initial)
        for x,y in pool:outcomes.extend(learn.outcomes(plans,shapes,x,y))
    return outcomes

def evaluate(tasks,bank,style='adaptive',budget=1):
    records=[]
    risks=[];probes=[]
    for initial,pool,exam in tasks:
        plans,shapes=learn.prepare(initial)
        for x,y in exam:
            p=learn.forecast(plans,shapes,bank,x)
            records.append(dict(changed=bool(p['context']%2),hit=p['estimate']==y,
                                method=p['methods'][0],ambiguous=p['ambiguous']))
        answers=dict(pool)
        choices=list(answers)
        if style=='random':
            random.Random(digest(initial)).shuffle(choices)
        plans,shapes,trace,cost,_=learn.fits(initial,choices,budget,bank,answers.__getitem__,
                                     style='first' if style in ('first','random')else style)
        probes.append(dict(queries=len(trace),trace=trace,cost=cost))
        for x,y in exam:
            p=learn.forecast(plans,shapes,bank,x)
            safe=p['estimate'] if not p['ambiguous']else None
            risks.append([p['estimate']==y,safe==y,safe is not None and safe!=y])
    by={}
    for group,condition in [('familiar',False),('changed',True)]:
        entries=[r for r in records if r['changed']==condition]
        by[group]=dict(correct=sum(r['hit']for r in entries),total=len(entries))
    b=collect(tasks)
    loss=sum((bank[f][c]-v)**2 for f,c,v in b)/len(b)
    return dict(initial=sum(r['hit']for r in records),total=len(records),by_structure=by,
               mean_squared_probability_error=loss,methods=Counter(r['method']for r in records),
               post_query=sum(v[0]for v in risks),safe_correct=sum(v[1]for v in risks),safe_errors=sum(v[2]for v in risks),
               safe_abstentions=sum(not v[1]and not v[2]for v in risks),queries=sum(v['queries']for v in probes),
               decisions=[v['trace'][0]['query']if v['trace']else None for v in probes],
               revised=sum(e['changed']for v in probes for e in v['trace']))

def benchmark(tasks,bank):
    return dict(cold=evaluate(tasks,COLD),trained=evaluate(tasks,bank),
                first=evaluate(tasks,bank,'first'),random=evaluate(tasks,bank,'random'))

def assess():
    train=list(situations(2819401,'t',84))
    hold=list(situations(912173,'v',36))
    transfer=list(situations(481009,'z',72))
    expected=set()
    for tasks in [train,hold,transfer]:
        keys={x for t in tasks for group in t for x,_ in group}
        assert expected.isdisjoint(keys)
        expected.update(keys)
    trace=collect(train)
    state,bank=learn.reliability(trace)
    exam=benchmark(hold,bank)
    test=benchmark(transfer,bank)
    return state,dict(methods=learn.FAMILIES,contexts=['known plain','new plain','known marked','new marked'],
                 training=dict(episodes=len(train),observations=len(trace),trace_digest=digest(trace),
                            counts=[[[sum(a==f and b==c and v for a,b,v in trace),sum(a==f and b==c for a,b,v in trace)]for c in range(4)]for f in range(4)]),
                 reliability=bank,exam=exam,transfer=test,split_hashes=list(map(digest,[train,hold,transfer])))

def source_examples():
    """The Python parser is the independent examiner, never a feature of inference."""
    import re
    rows={}
    root=Path(__file__).parent
    for p in sorted(root.glob('*.py')):
        if any(tag in p.name for tag in ('i9','i10','i11','i12','i13','i14','i15','i16','i17','i18')):continue  # Keep the original I.9 exam fixed.
        text=p.read_text()
        lines=text.splitlines()
        for obj in ast.walk(ast.parse(text)):
            if isinstance(obj,ast.FunctionDef):
                line=lines[obj.lineno-1]
                if not line.isprintable() or len(line)>350:continue
                rows.setdefault(obj.name,(p.name,line))
    return rows

def sources():
    rows=source_examples()
    regular=[];nested=[];unseen=[]
    for name,(p,x) in sorted(rows.items()):
        if any(c.isdigit() for c in name):unseen.append([x,name])
        elif x.startswith('def '):regular.append([x,name])
        else:nested.append([x,name])
    # Entirely separate modules for fitting and evaluation. A name never repeats.
    fit_files={'skills_i.py','skills_i2.py','skills_i3.py','skill_graph.py','engine.py'}
    initial=[r for r in regular if rows[r[1]][0] in fit_files]
    initial=sorted(initial,key=lambda r:(len(r[0]),r[0]))[:5]
    pool=[r for r in nested if rows[r[1]][0]in fit_files][:8]
    pool.append(['async def ensayo57(dato):','ensayo57'])
    hold=[r for r in regular if rows[r[1]][0]not in fit_files][:48]
    order=[r for r in nested if rows[r[1]][0]not in fit_files]
    transfer=[r for r in order if rows[r[1]][0]not in {rows[h[1]][0]for h in hold}]
    return dict(name='funcion',rights=SRC,initial=initial,pool=pool,budget=min(len(pool),2),
                exam=hold,transfer=transfer[:64]),unseen,rows

def team():
    def row(i):
        role=['editor','guía','artista','lector'][i%4]
        name=['Mar','Sol','Nube','Oro','Luz','Luna','Paz','Red','Sur','Olivo','Arena','Prado','Cobre','Alba','Olmo','Menta','Eco','Rosa','Pino','Roca','Plata','Llave','Río','Ala','Norte','Lobo','Fuego','Papel'][i]
        place=['norte','sur','este','oeste'][i%4]
        if i<=3:x=f'zona {place} turno={i} equipo={name}'
        elif i==4:x=f'turno=12 equipo={name} zona norte'
        elif i<12:x=f'equipo={name} turno={i} zona {place}'
        else:
            x=f'{role} grupo={i+22} equipo={name} en zona {place}'if i%2 else f'zona {place} de guardia equipo={name} tipo={role} nivel={i}'
        return [x,name]
    rows=[row(i)for i in range(28)]
    return dict(name='equipo',rights=SRC,initial=rows[:3],pool=rows[3:5],exam=rows[5:12],
                transfer=rows[12:],budget=1)

def corrected_team(bank):
    # A real, reproducible failure prompts one new labelled observation.
    lesson=team()
    prior,errors=dry(lesson,bank)
    assert not errors
    feedback=['equipo=Rio-Mar','Rio-Mar']
    extra=['Arco-Sur','Río-Azul','Sol-Del-Este','Alto-Mar','Oro-Rojo','Pez-Vela',
           'Faro-De-Luz','Ave-Libre','Roca-Firme','Ruta-Nueva','Mapa-Del-Sur',
           'Viento-Del-Norte','Luz-De-Luna','Ola-Gris','Tren-Aire','Costa-Verde']
    blind=[[f'id={80+j} equipo={v} en sala grande' if j%2 else f'zona lejana equipo={v}',v]
           for j,v in enumerate(extra)]
    probes=[feedback]+blind
    def predict(r):
        return learn.predict(r['approved'],r['program'],[x for x,_ in probes])
    before=predict(prior)
    assert before[0]=='Rio' and not any(a==b for a,(_,b)in zip(before,probes,strict=True))
    # No exam or transfer answers are added to the training material.
    lesson['initial']+=[[x,dict(lesson['pool'])[x]]for x in prior['steps_inputs']]+[feedback]
    lesson['pool']=[r for r in lesson['pool']if r[0]not in prior['steps_inputs']]
    revised,errors=dry(lesson,bank)
    assert not errors and predict(revised)==[y for x,y in probes]
    lesson['transfer']+=blind
    return lesson,dict(feedback=feedback,prior_queries=prior['steps_inputs'],before=before,
                       after=predict(revised),held_out=len(blind),existing_preserved=23)

def reformat():
    from datetime import date,timedelta
    rows=[]
    for i in range(88):
        day=date(2015,3,8)+timedelta(days=i*431)
        rows.append([day.strftime('%d/%m/%Y'),day.isoformat()])
    return dict(name='fecha',rights=SRC,initial=rows[:5],pool=rows[5:10],exam=rows[10:30],
                transfer=rows[30:],budget=1)

def dry(lesson,bank):
    answers=dict(lesson['pool'])
    plans,shapes,trace,cost,seen=learn.fits(lesson['initial'],list(answers),lesson['budget'],bank,answers.__getitem__)
    blob,cfg=learn.compile_relation(plans,shapes,seen,bank)
    return dict(steps=trace,steps_inputs=[x for x,_ in seen[len(lesson["initial"]):]],initial=lesson['initial'],cost=cost,program=cfg,approved=blob),[(x,y,z) for part in ('exam','transfer')
           for (x,y),z in zip(lesson[part],learn.predict(blob,cfg,[x for x,y in lesson[part]]),strict=True)if z!=y]

def policy_record(g,blob,report):
    exam=report['exam']
    result=report['transfer']
    for b in (exam,result):
        assert b['trained']['mean_squared_probability_error']<b['cold']['mean_squared_probability_error']
        assert b['trained']['initial']>b['cold']['initial']
        assert b['trained']['safe_errors']==0 and b['trained']['safe_correct']>b['random']['safe_correct']
    key=learn.POLICY
    receipt=dict(committed=True,native_XI=True,training_examples=report['training']['observations'],
            holdout_correct=exam['trained']['initial'],holdout_total=exam['trained']['total'],
            cold_correct=exam['cold']['initial'],training_digest=report['training']['trace_digest'])
    with g.transaction():
        rec=g.publish(key,'reliability','Fiabilidad de métodos de extracción según la forma de cada registro',
            ['II-07','II-12'],[],blob,dict(operator=learn.OP,methods=learn.FAMILIES),receipt,SRC,
            'Tasas condicionales aprendidas en registros de laboratorio. Sin garantía para otros formatos.')
        g.log('learn:'+key,'prediction-feedback',SRC,operator=learn.OP,splits=report['split_hashes'],
              counts=report['training']['counts'])
        g.log('transfer:'+key,'evaluation',SRC,model=digest(rec),correct=result['trained']['initial'],
              total=result['trained']['total'],passed=True,split=report['split_hashes'][-1])
        assert learn.policy(g)==report['reliability']

def run(base,out,folder):
    if not __debug__:raise RuntimeError('Activa las comprobaciones')
    start=time.perf_counter()
    before=file_digest(base)
    folder.mkdir(exist_ok=True,parents=True)
    snap=checkpoint(base,out)
    assert snap['skill']==720 and snap['event']==1882
    state,report=assess()
    with Engine(out)as g:
        policy_record(g,state,report)
        bank=learn.policy(g)
        source,with_digits,origin=sources()
        assigned=dict()
        samples={}
        teams,report['feedback']=corrected_team(bank)
        git_data=json.loads(Path(__file__).with_name('data').joinpath('changes_i9.json').read_text())
        paths=[x.split(' ',2)[2]for part in ('initial','pool','exam','transfer') for x,_ in git_data[part]]
        assert len(paths)==len(set(paths))
        for task in (teams,source,reformat(),git_data):
            q=learn.learn(g,task)
            assigned[task['name']]=q
            samples[task['name']]=task
        report['lessons']=assigned
        report['datasets']=samples
        trained=report['transfer']['trained']
        report['active_decisions_changed']=sum(a!=b for a,b in zip(report['transfer']['cold']['decisions'],trained['decisions'],strict=True))
        assert report['active_decisions_changed']>0
        report['two_queries']=evaluate(list(situations(481009,'z',72)),bank,budget=2)
        report['cold_two_queries']=evaluate(list(situations(481009,'z',72)),COLD,budget=2)
        assert report['two_queries']['safe_correct']==report['two_queries']['total']
        report['code_files']={k:sorted({origin[y][0]for x,y in source[k]if y in origin})for k in ('initial','pool','exam','transfer')}
        fs=report['code_files']
        assert not (set(fs['initial']+fs['pool'])&set(fs['exam']+fs['transfer']) or set(fs['exam'])&set(fs['transfer']))
    after=inventory(out)
    assert after['skill']==725 and after['event']==1892
    with Engine(base)as old,Engine(out)as g:
        first={(t,k):h for t,k,_,h in walk(old)}
        current={(t,k):h for t,k,_,h in walk(g)}
        assert first.items()<=current.items()
        report['kept']=len(first)
        queries=[x for x,y in with_digits]+['class Hello:', 'return thing','def abc','def a + b',
                 'async def f(t):','def función(índice):','equipo=Omega','def a(x): def b(y):']
        got=learn.use(g,'texto:funcion',queries)
        assert got==[y for _,y in with_digits]+[None,None,None,None,'f','función',None,None]
        report['additional_code_probes']=list(zip(queries,got))
        for name,task in samples.items():
            for part in ['exam','transfer']:
                assert learn.use(g,'texto:'+name,[x for x,y in task[part]])==[y for x,y in task[part]]
        report['reloaded']=sum(len(x['exam'])+len(x['transfer']) for x in samples.values())
        report['operator']=learn.OP
        report['before']=snap
        report['after']=after
        report['elapsed_s']=time.perf_counter()-start
        report['maxrss_kib']=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
        reg=index(g)
        assert not any(x['general_mastery']for x in reg['models'])
    assert before==file_digest(base)
    save(folder/'induction-i9-evidence.json',report)
    save(folder/'registry-i9-evidence.json',reg)
    print('INDUCTION_PASS',after,report['kept'],report['reloaded'],flush=True)

if __name__=='__main__':
    run(Path(sys.argv[1]),Path(sys.argv[2]),Path(sys.argv[3])if len(sys.argv)>3 else sk.ROOT/'build/genesis')
