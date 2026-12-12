"""Learn a bounded correction from reviewed feedback and publish an ordinary I.3 page."""
import tempfile
import time
from pathlib import Path

import skills_i as sk
import skills_i3 as i3
from lesson_i6 import Lesson,checked_table
from review_i6 import Review,confidence
from skill_graph import Graph,digest,frame

A=8930000000000000000
XI=sk.ROOT/'ai/xi/genesis_skills/revise_i7.xi'
CODE=XI.read_text()
VERSION=digest([sk.digest(XI.read_bytes()),sk.digest(Path(__file__).read_bytes())])
LIMIT=32


def xi(session,body):
    events,_=session.execute('#!reverse-pc-machine-v1\nbudget 50000000\n'+body+'halt\n'+CODE)
    return [e['value'] for e in events if e.get('type')=='register']


def fit(bank,visible,pool,observe,budget,*,control='active',randomizer=None):
    """Only observe(index) can supply a new label. No held-out row enters this scope."""
    obs=list(visible)
    todo=list(pool)
    if not 2<=len(obs)<=64 or len(obs)+len(todo)>128:
        raise ValueError('Cantidad de observaciones fuera de presupuesto')
    sk.integer(budget,0,len(todo))
    keys=list(range(len(bank.keys)))
    sk.integer(len(keys),1,4096)
    trace=[]
    actions=[]
    while True:
        m=len(obs)
        packed=[[bank.ptr[i],y,*bank.rows[i]] for i,y in obs]
        packed.extend([bank.ptr[i],0,*bank.rows[i]] for i in todo)
        regs=xi(bank.xi,sk.stage(A,[m,len(packed),len(keys)])+sk.stage(A+1000,keys)
                +sk.stage(A+50000,sk.flatten(packed))+'call revision_fit\n')
        if len(regs)%8:raise RuntimeError('Respuesta incompleta de XI')
        candidates=[]
        pending=[]
        for j in range(0,len(regs),8):
            k,axis,d,n,l,a,b,r=regs[j:j+8]
            if k not in keys:raise RuntimeError('Unknown XI parent')
            if not -LIMIT<=d<=LIMIT:continue
            if axis==-1:
                pending.append(k)
                continue
            if not (0<=axis<4 and -32<=l<=a<=b<=r<=32 and d and 0<n<m):
                raise RuntimeError('Invalid interval fit')
            candidates.append((k,axis,d,n,l,a,b,r))
        # No candidate is silently dropped due to a search quota.
        keys=sorted(set(pending+[c[0] for c in candidates]))
        widest=(0,-1,0,0)
        for _,axis,_,_,l,a,b,r in candidates:
            widest=max(widest,(a-l,axis,l-1,a),(r-b,axis,b,r+1))
        trace.append(dict(observed=m,parents=len(keys),pending=len(pending),
                          candidates=len(candidates),widest=widest[0]))
        if not keys:
            raise ValueError('Los datos no admiten una corrección por intervalo')
        if candidates and not pending and not widest[0]:
            k,axis,d,n,l,a,b,r=candidates[0]
            # Aliases must coincide on every visible and unlabeled input.
            if min(n,m-n)>=2 and all(c[1:]==candidates[0][1:] and
                    bank.columns[bank.keys[c[0]]]==bank.columns[bank.keys[k]] for c in candidates):
                return dict(parent=bank.keys[k],axis=axis,low=l,high=r,delta=d,
                            changed=n,unchanged=m-n,queries=actions,trace=trace,
                            aliases=[bank.keys[c[0]] for c in candidates[1:]])
        if not todo or len(actions)>=budget:
            raise ValueError('Evidencia insuficiente o ambigua. No se publica la revisión')
        if control=='active':
            index,score=xi(bank.xi,sk.stage(A+24,widest)+'call revision_choose\n')
            index=sk.integer(index-m,0,len(todo)-1)
        elif control=='sequential':
            index,score=0,None
        elif control=='random':
            index,score=randomizer.randrange(len(todo)),None
        else:raise ValueError('Control desconocido')
        choice=todo.pop(index)
        y=sk.integer(observe(choice),-i3.LIMIT,i3.LIMIT)
        actions.append(dict(input=bank.rows[choice],observed=y,score=score))
        obs.append((choice,y))


def program(model):
    """Lower the learned interval and offset to the existing XI grammar, without new opcodes."""
    instructions=[]
    constants={0:8,1:9,-1:10,2:11}
    def op(kind,left,right):
        if len(instructions)+1>=i3.BANK:raise ValueError('Presupuesto de página agotado')
        instructions.append([i3.OPS.index(kind),left,right])
        return i3.RAW+len(instructions)
    def number(value):
        if value not in constants:
            half=abs(value)//2
            half=-half if value<0 else half
            temp=op('mul',number(half),11)
            remainder=value-2*half
            constants[value]=op('add',temp,number(remainder)) if remainder else temp
        return constants[value]
    below=op('lt',model['axis'],number(model['low']))
    above=op('lt',number(model['high']),model['axis'])
    inside=op('eq',op('add',below,above),8)
    offset=op('mul',inside,number(model['delta']))
    op('add',i3.RAW,offset)
    return instructions


def lower(model):
    instructions=program(model)
    code=''
    for slot,(op,left,right) in enumerate(instructions,1):
        n=i3.RAW+slot
        if not (0<=left<n and 0<=right<n and 1<=op<=9):raise RuntimeError('Invalid I.3 operand')
        candidate=n+(op-1)*n*n+left*n+right
        code+=sk.stage(i3.A+16,[slot,n,1,candidate])+'call i3_commit\n'
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'blank.rvp'
        target=Path(tmp)/'learned.rvp'
        sk.init_snapshot(path)
        with sk.XiSession(sk.RT/'xi_session',path) as s:
            i3.invoke(s,code+'call i3_clear')
            s.save(target)
        return instructions,target.read_bytes()


def read_page(blob,instructions,rows,values,parent):
    matrix=frame(rows,{'0':parent},{parent:values})
    with tempfile.TemporaryDirectory() as tmp:
        f=Path(tmp)/'reloaded.rvp'
        f.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',f) as s:
            return i3.read_model(s,matrix,{'library':[None]*(1+len(instructions))},len(instructions))


def revisions(g):
    """Use verified corrections without changing the I.6 confidence calibrator."""
    return [k for k in g.keys() if k.startswith('page:') and
            g.node(k)['exam'].get('operator')=='interval_revision' and
            g.inspect(k)['status']=='bounded_transfer']


def recall(g,examples,target):
    """Exact, conservative readout. Require evidence on both sides of a change."""
    keys=revisions(g)
    if not keys or len(examples)<4:return None
    inputs=[r[:4]+[0]*4 for r in examples]+[target+[0]*4]
    values=g.columns(keys,inputs)
    candidates=[]
    for key in keys:
        if values[key][:-1]!=[r[-1] for r in examples]:continue
        m=g.node(key)['exam']
        hits=sum(m['low']<=r[m['axis']]<=m['high'] for r in examples)
        if min(hits,len(examples)-hits)>=2:candidates.append(key)
    if not candidates:return None
    agreed=len({values[k][-1] for k in candidates})==1
    return dict(status='answer' if agreed else 'abstain',value=values[candidates[0]][-1] if agreed else None,
                query=None,confidence=None,selected=candidates[0] if agreed else None,examples=len(examples),
                assessed=len(keys),mismatches=0,observations_written=0,matching_revisions=candidates,
                reason='verified_revision' if agreed else 'different_revisions')


def revise(path,request,*,families=(),controls=False):
    data,name,src=checked_table(request)
    key='page:'+name
    if any(r[4:8]!=[0]*4 for section in ['initial','pool','holdout','transfer'] for r in data[section]):
        raise ValueError('Esta revisión usa cuatro entradas y cuatro ceros auxiliares')
    i3.validate(dict(name=name,domain='numeric',approved=True,initial=data['initial'],
        pool=[r[:8] for r in data['pool']],max_queries=data['max_queries'],oracle_id=src['origin']),data['holdout'])
    fingerprint=digest([data,VERSION,list(families)])
    with Lesson(path) as g,Graph.transaction(g):
        prior=g.event('learn:'+key)
        if prior:
            if prior['kind']!='interval_revision' or prior['data']['fingerprint']!=fingerprint:
                raise ValueError('Identificador ocupado. Se conserva el aprendizaje anterior')
            existing=g.inspect(key)
            if existing['status']!='bounded_transfer':raise ValueError('Revisión sin validar')
            return dict(replay=True,key=key,model=existing)
        if g.has(key):raise ValueError('Identificador ya utilizado')
        start=time.monotonic()
        keys,_=confidence(g)
        keys=keys+revisions(g)
        if len(keys)>4096:raise ValueError("Presupuesto de 4096 hipótesis superado")
        training=data['initial']+data['pool']
        x=[v[:4] for v in training]
        obs=[(i,row[-1]) for i,row in enumerate(data['initial'])]
        pool=list(range(len(obs),len(x)))
        def observe(i):return training[i][-1]
        comparisons={}
        with Review(g,keys,x) as bank:
            fit_time=time.monotonic()
            model=fit(bank,obs,pool,observe,data['max_queries'])
            elapsed=(time.monotonic()-fit_time)*1000
            controls_start=time.monotonic()
            if controls:
                import random
                for mode in ('sequential','random'):
                    observed=[]
                    def counted(i):
                        observed.append(i)
                        return observe(i)
                    began=time.monotonic()
                    try:
                        trial=fit(bank,obs,pool,counted,data['max_queries'],control=mode,randomizer=random.Random(7691))
                        comparisons[mode]=dict(resolved=True,queries=len(trial['queries']),
                            same=all(trial[k]==model[k] for k in ['parent','axis','delta','low','high']))
                    except ValueError as error:
                        comparisons[mode]=dict(resolved=False,reason=str(error))
                    comparisons[mode].update(queries=len(observed),fit_ms=(time.monotonic()-began)*1000)
            control_time=time.monotonic()-controls_start
        parent=model['parent']
        instructions,blob=lower(model)
        held=data['holdout']
        features=[v[:8] for v in held]
        previous=g.columns([parent],features)[parent]
        got=read_page(blob,instructions,features,previous,parent)
        hits=sum(y==r[-1] for r,y in zip(held,got,strict=True))
        old=sum(y==r[-1] for r,y in zip(held,previous,strict=True))
        if hits!=len(held) or not 0<old<hits:
            raise ValueError('El examen exige corregir errores y conservar aciertos')
        receipt=dict(status='learned',committed=True,native_XI=True,restart_verified=True,
            name=name,operator='interval_revision',source_digest=VERSION,query_count=len(model['queries']),
            holdout_correct=hits,holdout_total=len(held),previous_correct=old,
            cold_correct=sum(r[-1]==0 for r in held),initial_count=len(obs),
            fit_and_verify_ms=(time.monotonic()-start-control_time)*1000,fit_ms=elapsed,
            eligible_parents=len(keys),**model)
        g.publish(key,'page','numeric',families,[parent],blob,
            dict(layout={'0':parent},slot=len(instructions),descriptor=instructions[-1],program=instructions),
            receipt,src,'One additive interval on integer inputs. Validation is finite.')
        g.log('learn:'+key,'interval_revision',src,fingerprint=fingerprint,goal=key,
          initial=data['initial'],action_consequence=model['queries'],exam=digest(held),
          parent=parent,operator=VERSION,reserved=[digest(r[:8]) for r in training+held])
        result=g.transfer(key,data['transfer'],src)
        if not result['passed']:raise ValueError('Falló la transferencia. Se revierte la revisión')
        inside=sum(model['low']<=r[model['axis']]<=model['high'] for r in data['transfer'])
        if not 0<inside<result['total']:raise ValueError('Se necesitan pruebas en ambos lados del cambio')
        g.log('revision:'+key,'revision_summary',src,model=digest(g.inspect(key)),parent=parent,
              corrected=inside,conserved=result['total']-inside)
        return dict(replay=False,key=key,model=g.inspect(key),comparisons=comparisons)
