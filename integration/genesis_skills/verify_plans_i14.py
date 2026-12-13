"""Instructor separated from induction. A set-based priority queue supplies
optimal costs and lengths. All returned paths are replayed in the simulator.
"""
from pathlib import Path
import heapq
import json
import random
import resource
import sys
import time

import plans_i14 as model
import decision_i13
import series_i11
import flow_i10
import induction_i9
from bbyq_i5 import Engine
from skill_graph import rights,digest
from continual_graph import checkpoint,inventory,walk,file_digest
from engine import index
from verify_worlds_i14 import lessons

SOURCE=rights('BBYQ-planes-I14','own-synthetic',True)


def state(world,s):
    return frozenset(k for j,k in enumerate(world.facts)if s//(2**j)%2)


def number(world,facts):
    return sum(2**j for j,k in enumerate(world.facts)if k in facts)


def observer(world):
    def observe(a,s):
        val=world.observe(a,state(world,s))
        if val is None:return None
        post,price=val
        return number(world,post),price
    return observe


def neighbors(world,case,current):
    for i,key in enumerate(world.actions):
        if key in case.get('bloqueadas',[]):continue
        result=world.observe(i,current)
        if result is not None and result[0]!=current:
            dest,price=result
            yield key,dest,case.get('costes',{}).get(key,price)


def reached(case,current):
    return set(case['meta'])<=current and not current.intersection(case.get('sin',[]))


def distances(world,case):
    origin=frozenset(case['inicio'])
    best={origin:(0,0)}
    queue=[(0,0,0,origin)]
    serial=0
    while queue:
        price,length,_,here=heapq.heappop(queue)
        if best[here]!=(price,length):continue
        for key,there,step in neighbors(world,case,here):
            proposal=price+step,length+1
            if there not in best or proposal<best[there]:
                best[there]=proposal
                serial+=1
                heapq.heappush(queue,(*proposal,serial,there))
    return best


def optimum(world,case,found=None):
    if found is None:found=distances(world,case)
    choices=[list(v)for k,v in found.items()if reached(case,k)]
    return min(choices,default=None)


def replay(world,case,answer):
    current=frozenset(case['inicio'])
    if answer['situacion']=='sin_ruta':
        assert answer['coste']is None and not answer['acciones'] and not answer['estados']
        return None
    assert len(answer['estados'])==len(answer['acciones'])+1
    assert set(answer['estados'][0])==current
    total=0
    for action,price,reported in zip(answer['acciones'],answer['costes'],answer['estados'][1:],strict=True):
        transitions={k:(dst,v) for k,dst,v in neighbors(world,case,current)}
        current,actual=transitions[action]
        assert actual==price and current==set(reported)
        total+=price
    assert reached(case,current) and total==answer['coste']
    assert (total==0)==(answer['situacion']=='logrado')
    return [total,len(answer['acciones'])]


def greedy(world,case):
    # Same environmental dynamics. Insist on immediate goal progress.
    def gap(s):
        return len(set(case['meta'])-s)+len(s.intersection(case.get('sin',[])))
    current=frozenset(case['inicio'])
    price=steps=0
    while not reached(case,current):
        choices=[(gap(y),p,key,y)for key,y,p in neighbors(world,case,current) if gap(y)<gap(current)]
        if not choices:return None
        _,cost,_,current=min(choices)
        price+=cost
        steps+=1
    return [price,steps]


def tests(i,world):
    # Probe starts have 0,1,2,6,7 or 8 active facts. All exam starts are
    # unseen, with 3..5. Exact sampling rules are fixed before fitting.
    rng=random.Random(219001+i*977)
    starts=[s for s in range(256)if 3<=s.bit_count()<=5]
    rng.shuffle(starts)
    def split(n,transfer):
        result=[]
        while len(result)<n:
            j=len(result)
            s=starts.pop()
            origin=state(world,s)
            q={'inicio':sorted(origin)}
            if transfer:
                disabled=[rng.choice(world.actions)]if j%3!=1 else []
                if disabled:q['bloqueadas']=disabled
                if j%3:
                    q['costes']={k:world.laws[m][-1]+rng.randint(1,12)
                                 for m,k in enumerate(world.actions)if k not in disabled}
            if j==0:
                q['meta']=sorted(origin)
                result.append([q,[0,0]])
                continue
            if j in (1,2):
                # Disable every producer where necessary, or ask for an
                # invariant to change in the original environment.
                found=distances(world,q)
                goals=[([k],[])for k in world.facts if all(k not in z for z in found)]
                goals+=[([],[k])for k in world.facts if all(k in z for z in found)]
                if goals:
                    q['meta'],q['sin']=rng.choice(goals)
                    result.append([q,None])
                    continue
            found=distances(world,q)
            candidates=[z for z,v in found.items()if v[1]>=2]
            if not candidates:continue
            # Vary the set of required/forbidden facts. Ask for the changes
            # only. A cheaper route to any compatible end is acceptable.
            longest=max(found[z][1]for z in candidates)
            if j%3==0:candidates=[z for z in candidates if found[z][1]==longest]
            target=rng.choice(candidates)
            q['meta']=sorted(target-origin)
            if origin-target:q['sin']=sorted(origin-target)
            opt=optimum(world,q,found)
            if not opt or opt[1]<2:continue
            result.append([q,opt])
        return result
    return split(24,False),split(32,True)


def validate_world(world,rules,observations):
    observed={(a,s)for a,s,_ in observations}
    truth=observer(world)
    success=novel=0
    for a,rule in enumerate(rules):
        for s in range(256):
            real=truth(a,s)
            assert real==model.predict(rule,s),(world.name,a,s)
            success+=real is not None
            novel+=(a,s) not in observed
    return dict(checked=256*len(rules),not_probed=novel,accepted=success)


def evaluate(world,samples,answers):
    steps=changed=greedy_hits=greedy_reachable=successful=0
    for (case,expected),answer in zip(samples,answers,strict=True):
        assert replay(world,case,answer)==expected
        fast=greedy(world,case)
        if expected is not None:
            greedy_hits+=fast==expected
            greedy_reachable+=fast is not None
            successful+=1
            steps+=expected[1]
        if 'bloqueadas'in case or 'costes'in case:
            original={k:v for k,v in case.items()if k not in ('bloqueadas','costes')}
            changed+=optimum(world,original)!=expected
    return dict(steps=steps,changed_optimum=changed,reachable=successful,
                greedy_found=greedy_reachable,greedy_optimal=greedy_hits)


def feasible_states(world):
    # The second evaluation starts only at states actually reachable from
    # the scenario's entry point. Check teaching invariants independently.
    order=sorted(distances(world,world.demo),key=lambda z:number(world,z))
    for current in order:
        if world.name=='validar' and 'ajuste'in current:
            assert 'reserva'in current and 'solapamiento'not in current
        if world.name=='entorno' and 'aislado'in current:
            assert 'interprete'in current
        if world.name=='concurrencia':
            assert not {'turno_a','turno_b'}<=current
        if world.name=='mover':
            assert len(current.intersection({'inicio','centro','norte','sur','meta'}))==1
        if world.name=='discurso' and 'ensayo'in current:
            assert {'ejemplo','borrador'}<=current
    return [dict(world.demo,inicio=sorted(z))for z in order]


def run(base,destination,folder):
    original=file_digest(base)
    start=time.monotonic()
    snap=checkpoint(base,destination)
    assert snap['skill']==805 and snap['event']==2052
    report=dict(before=snap,plans=[],operator=model.OP)
    worlds=lessons()
    assert len(worlds)==30
    checks=[]
    with Engine(destination)as g:
        report['start']=flow_i10.progress(g)
        available={v['code']for v in flow_i10.progress(g,True)['items']if v['level']=='exercise_only'}
        for i,w in enumerate(worlds):
            assert w.code in available
            available.remove(w.code)
            assert not g.has('plan:'+w.name)
            assert model.command(g,'plan',[w.name,json.dumps(w.demo)])['status']=='abstain'
            product=model.fit(w.facts,w.actions,observer(w))
            blob,cfg,cost,trace=product
            with model.opened(blob,cfg)as (_,rules):
                dynamics=validate_world(w,rules,trace)
            exam,held=tests(i,w)
            rec=model.publish(g,product,w.name,w.domain,SOURCE,[w.code],exam,held)
            rec.update(transitions=dynamics,effect_digest=digest(rules))
            report['plans'].append(rec)
            checks.append(exam+held)
            print(w.code,w.name,cost['queries'],rec['exam']['longest'],rec['transfer']['longest'],flush=True)
        assert len(set(r['effect_digest']for r in report['plans']))==30
        report['end']=flow_i10.progress(g)
    with Engine(base)as prior,Engine(destination)as g:
        old={(t,k):h for t,k,_,h in walk(prior)}
        now={(t,k):h for t,k,_,h in walk(g)}
        assert old.items()<=now.items()
        report['kept']=len(old)
        report['cold_rejections']=len(checks)
        for world,samples,rec in zip(worlds,checks,report['plans'],strict=True):
            answers=model.use(g,world.name,[x for x,_ in samples]+[world.demo])
            demo=answers.pop()
            assert replay(world,world.demo,demo)==optimum(world,world.demo) and demo['situacion']=='plan'
            rec['demo']=dict(case=world.demo,answer=demo)
            rec['replay']=evaluate(world,samples,answers)
            starts=feasible_states(world)
            total=0
            for j in range(0,len(starts),64):
                group=starts[j:j+64]
                paths=model.use(g,world.name,group)
                for case,path in zip(group,paths,strict=True):
                    assert replay(world,case,path)==optimum(world,case)
                    total+=len(path['acciones'])
            rec['reachable_states']=dict(count=len(starts),steps=total)
            altered=[(x,y)for x,y in samples if 'bloqueadas'in x or 'costes'in x]
            unmodified=[{k:v for k,v in x.items()if k not in ('bloqueadas','costes')}for x,y in altered]
            plain=model.use(g,world.name,unmodified)
            rec['changed_sequence']=sum(a['acciones']!=b['acciones'] for a,b in
                                         zip(plain,answers[-len(plain):],strict=True))
            assert rec['replay']['changed_optimum']>0
            assert model.command(g,'plan',[world.name,'{}'])['status']=='abstain'
        report['reopened']=sum(map(len,checks))
        registry=index(g)
    report['after']=inventory(destination)
    assert report['after']['skill']==835 and report['after']['event']==2112
    assert report['start']['partial']==147 and report['end']['partial']==177
    assert report['end']['complete']==0 and file_digest(base)==original
    report.update(elapsed_s=time.monotonic()-start,peak_parent_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
    folder.mkdir(exist_ok=True,parents=True)
    for name,data in [('plans-i14',report),('registry-i14',registry)]:
        (folder/(name+'-evidence.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print('PLANS_I14_PASS',report['after'],report['reopened'])


if __name__=='__main__':
    if not __debug__:raise RuntimeError('Mantén activadas las comprobaciones')
    run(*(Path(v).resolve()for v in sys.argv[1:]))
