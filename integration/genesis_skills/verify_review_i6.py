"""Independent tests for transfer of reliability across different numerical tasks."""
import argparse
from collections import Counter
import json
from pathlib import Path
import random
import time

import skills_i as sk
from skill_graph import Graph,rights,digest
from continual_graph import checkpoint,inventory
from verify_discovery import EXERCISES,dataset
from review_i6 import Review, candidates, confidence, decision, pins, CAL, OP, LINK, infer

SRC=rights('feedback-own-i6','own-synthetic',True)
TAGS=['II-01','II-04','II-05','II-20','III-01','III-23','III-29']
SEED=676193

def samples():
    used=set()
    for i in range(len(EXERCISES)):
        task,exam,test=dataset(i)
        used.update(tuple(r[:4]) for r in task['initial']+task['pool']+exam+test)
    rng=random.Random(SEED)
    for phase in range(5):
        rows=[]
        while len(rows)<100:
            small=len(rows)<40
            v=tuple(rng.randint(0,4 if small else 26) for _ in range(4))
            if v not in used:
                used.add(v)
                rows.append(list(v))
        yield rows

def reference(q,obs,target,pool):
    # Independent exhaustive Python baseline checks the XI ranking, including
    # tie-breaking. This is never called by an application command.
    losses=[sum(col[i]!=y for i,y in obs) for col in q.columns.values()]
    least=min(losses)
    best=losses.index(least)
    guess=q.matrix[target][best]
    rival=min([los for los,y in zip(losses,q.matrix[target]) if y!=guess]+[len(obs)+1])
    scores=[sum((len(losses)+1 if err==least else 1) for err,y in zip(losses,q.matrix[j])
                if err<=least+1 and y!=q.matrix[j][best]) for j in pool]
    score=max([0]+scores)
    return q.keys[best],guess,least,rival,pool[scores.index(score)] if score else None,score

def check(q,obs,target,pool=()):
    r=q.rank(obs,target,pool)
    expect=reference(q,obs,target,pool)
    assert (r['candidate'],r['hypothesis'],r['loss'],r['rival'],r['probe'],r['score'])==expect
    return r

def feedback(q,phase,ids,n):
    # The checker's target value is computed only AFTER the prediction.
    rng=random.Random(SEED+phase+1)
    rows=[]
    cases=[]
    for j in range(n):
        i=rng.choice(ids)
        fn=EXERCISES[i][2]
        m=(1,2,3,4,5,6)[j%6]
        indices=rng.sample(range(40 if j%3==0 else 80),m)
        target=rng.randrange(80,100)
        obs=[[p,fn(*q.rows[p])] for p in indices]
        if (j//6)%3==1:
            obs[0][1]+=rng.choice([-3,-2,1,2])
        if (j//6)%3==2:
            # Model misspecification. None of these shifted rules are in
            # the candidate list. Holdout and transfer use unseen shifts.
            shift=(phase+1)*493
            for o in obs:o[1]+=shift
        else:
            shift=0
        r=check(q,obs,target)
        true=fn(*q.rows[target])+shift
        hit=int(r['hypothesis']==true)
        cases.append(dict(law=i,observations=obs,target=target,label=true,rank=r,correct=hit))
        # Observation index separates graph keys. The I.2 probability kernel
        # only reads the context in the first field when predicting.
        rows.append([r['context'],j%32,j//32,phase,hit])
    return rows,cases

def stats(rows,p):
    def loss(prob):return sum((prob[r[0]]-r[-1])**2 for r in rows)/len(rows)
    groups=[]
    for i in range(4):
        part=[r for r in rows if r[0]==i]
        groups.append(dict(bucket=i,n=len(part),p=p[i],hits=sum(r[-1] for r in part)))
    gap=sum(abs(r['hits']-r['p']*r['n']) for r in groups)/len(rows)
    return dict(groups=groups,brier=loss(p),cold=loss([.5]*4),always_certain=loss([1.]*4),
                calibration_gap=gap,count=len(rows))

def challenge(q,p):
    rng=random.Random(SEED+91)
    modes=['active','ordered','random','uncalibrated','cold']
    results={k:Counter() for k in modes}
    details=[]
    for j in range(96):
        i=12+j%6
        fn=EXERCISES[i][2]
        target=rng.randrange(80,100)
        visible=rng.sample(range(40),6)
        initial=visible[:2]
        candidates=visible[2:]+rng.sample(range(40,80),6)
        typed=[[z,fn(*q.rows[z])] for z in initial]
        noisy=bool((j//6)%2)
        if noisy:
            typed[0][-1]=EXERCISES[j%10][2](*q.rows[initial[0]])
            if typed[0][-1]==fn(*q.rows[initial[0]]):typed[0][-1]+=1
        start=check(q,typed,target)
        experiment=dict(law=i,corrupted=noisy,start=typed,pool=candidates,target=target,trials={})
        for mode in modes:
            obs=typed[:]
            pool=candidates[:]
            if mode=='random':rng.shuffle(pool)
            probs={'cold':[.5]*4,'uncalibrated':[1.]*4}.get(mode,p)
            trace=[]
            for turn in range(5):
                r=check(q,obs,target,pool if turn<4 else [])
                move=decision(r,probs,len(obs))
                if mode in ('ordered','random') and move['status']!='answer' and turn<4:
                    move.update(status='ask',query=pool[0])
                trace.append(move)
                if move['status']!='ask':break
                chosen=move['query']
                pool.remove(chosen)
                obs.append([chosen,fn(*q.rows[chosen])])
            actual=fn(*q.rows[target])
            ok=move['value']==actual
            err=move['value'] is not None and not ok
            s=results[mode]
            s.update(dict(cases=1,queries=len(obs)-len(typed),correct=int(ok),wrong=int(err),
                          abstained=int(not ok and not err),initial_wrong=int(start['hypothesis']!=actual),
                          corrected=int(ok and start['hypothesis']!=actual),noisy_correct=int(ok and noisy)))
            experiment['trials'][mode]=dict(trace=trace,observed=obs,expected=actual)
        details.append(experiment)
    return results,details

def run(source,out):
    start=time.perf_counter()
    before=checkpoint(source,out)
    batches=list(samples())
    with Graph(out) as g:
        bank=candidates(g)
        frozen=pins(g,bank)
        prior={k:digest(g.node(k)) for k in g.keys()}
        with Review(g,bank,batches[0]) as q:train,training=feedback(q,0,range(8),128)
        with Review(g,bank,batches[1]) as q:hold,exam=feedback(q,1,range(8,12),96)
        print('feedback',stats(train,[.5]*4),flush=True)
        lesson=dict(name=CAL[3:],approved=True,kind='probability',train=train,holdout=hold)
        receipt=g.learn('i2',lesson,SRC,TAGS)
        assert receipt['committed'],receipt
        assert receipt==g.learn('i2',lesson,SRC,TAGS)
    with Graph(out) as g:
        p=g.predict(CAL,[[i,0,0,0] for i in range(4)])
        fit=stats(train,p)
        assert all(a['p']==(a['hits']+1)/(a['n']+2) for a in fit['groups'])
        with Review(g,bank,batches[2]) as q:test,transfer=feedback(q,2,range(12,18),384)
        assert not set(g.event('learn:'+CAL)['data']['reserved']) & {digest(x[:-1]) for x in test}
        measured=stats(test,p)
        print('calibration',p,stats(hold,p),measured,flush=True)
        with Review(g,bank,batches[3]) as q:comparison,cases=challenge(q,p)
        print('comparison',comparison,flush=True)
        a=comparison['active']
        assert (a['correct']>=83 and a['wrong']<=2 and a['corrected']>0
                and measured['brier']<min(measured['cold'],measured['always_certain']))
        # Explicit out-of-bank tasks. A correct abstention earns no answer point.
        with Review(g,bank,batches[4]) as q:
            outside=[]
            rng=random.Random(SEED+19)
            for j in range(64):
                idx=rng.sample(range(100),7)
                obs=[[k,4000+sum(q.rows[k])] for k in idx[:6]]
                move=decision(check(q,obs,idx[6]),p,len(obs))
                outside.append(move)
            assert all(s['status']=='abstain' for s in outside)
        assert frozen==pins(g,bank) and all(digest(g.node(k))==v for k,v in prior.items())
        with g.transaction():
            g.log('transfer:'+CAL,'evaluation',SRC,model=digest(g.node(CAL)),split=digest(test),
                  total=len(test),passed=True,brier=measured['brier'],cold=measured['cold'],
                  active_results=dict(a),out_of_bank_abstentions=len(outside))
            g.log(LINK,'review-calibration',SRC,operator=OP,keys=bank,candidates=frozen,model=digest(g.inspect(CAL)),
                  train=fit,holdout=stats(hold,p),transfer=measured,lesson_hash=digest(lesson))
    with Graph(out) as g:
        assert confidence(g)==(bank,p)
        demo=infer(g,[[1,2,3,4,11],[4,2,7,3,34],[2,5,9,7,53]], [7,2,4,5])
        assert demo['value']==38,demo
    return dict(schema='BBYQ-Calibrated-review-v1',source=before,final=inventory(out),frozen_count=len(frozen),
                training=fit,exam=stats(hold,p),transfer=measured,policy=comparison,unknown=outside,
                rows=batches,rank_cases=[training,exam,transfer],challenge_cases=cases,
                training_laws=list(range(8)),holdout_laws=list(range(8,12)),transfer_laws=list(range(12,18)),
                restart_demo=demo,elapsed_s=time.perf_counter()-start,general_mastery=False)

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Keep assertions enabled')
    args=argparse.ArgumentParser()
    args.add_argument('source',type=Path)
    args.add_argument('output',type=Path)
    a=args.parse_args()
    result=run(a.source,a.output)
    (sk.ROOT/'build/genesis/review-evidence.json').write_text(json.dumps(result,indent=2)+'\n')
    print('REVIEW_PASS',result['final'])
