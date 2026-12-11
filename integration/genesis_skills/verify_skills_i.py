#!/usr/bin/env python3
"""Skills I.1: independent, reproducible exam with actual native XI execution.
Python reference calculations are examiners only; the student never receives
their expected outputs. No external teacher, API model or hidden reasoning.
"""
from collections import Counter
from fractions import Fraction
import heapq
import itertools
import json
import math
from pathlib import Path
import random
import sqlite3
import tempfile
import skills_i as sk

RNG=random.Random(2026121107)
counts=Counter()

def check(category,condition,detail=None):
    assert condition,(category,detail)
    counts[category]+=1

def logic_ref(facts,rules,query):
    closure=set(facts)
    while True:
        old=set(closure)
        for a,b,c in rules:
            if a in closure and (not b or b in closure):closure.add(c)
        if closure==old:break
    code=int(query in closure)+2*int(query+32 in closure)
    return {'status':['unknown','true','false','contradiction'][code],'derived':len(closure)-len(set(facts))}

def exam_logic(n):
    examples=[([1],[[2,0,3],[1,0,2]],3),
              ([1,33],[[1,0,2]],3),
              ([1,33],[],1),([33],[],1),
              ([1],[[1,2,3]],3),([1,2],[[1,2,3]],3),
              ([1],[[1,0,2],[2,0,1]],2),([],[[1,0,2]],2)]
    for _ in range(120):
        facts=RNG.sample(range(1,65),RNG.randrange(0,20))
        rules=[[RNG.randrange(1,65),RNG.randrange(0,65),RNG.randrange(1,65)] for _ in range(RNG.randrange(0,55))]
        examples.append((facts,rules,RNG.randrange(1,33)))
    for facts,rules,query in examples:
        got=n.logic(facts,rules,query)
        check('logic',got==logic_ref(facts,rules,query),(facts,rules,query,got))
    check('critical_non_explosion',n.logic([1,33],[],2)['status']=='unknown')
    check('critical_conflict',n.logic([1,33],[],1)['status']=='contradiction')

def exam_bayes(n):
    for _ in range(96):
        p=Fraction(RNG.randrange(1,10),10);pairs=[]
        expected=p
        for _ in range(RNG.randrange(1,12)):
            a,b=Fraction(RNG.randrange(1,11),10),Fraction(RNG.randrange(1,11),10)
            expected=expected*a/(expected*a+(1-expected)*b);pairs.append([float(a),float(b)])
        got=n.bayes(float(p),pairs)
        check('bayes',got['status']=='ok' and math.isclose(got['posterior'],float(expected),abs_tol=1e-12,rel_tol=1e-12),got)
    check('bayes',n.bayes(.5,[[0,0]])=={'status':'impossible_evidence','posterior':None})
    check('bayes',n.bayes(.25,[])['posterior']==.25)

def exam_effect(n):
    for _ in range(64):
        base=[RNG.randrange(-100,101) for _ in range(RNG.randrange(2,45))]
        deltas=[RNG.randrange(-20,21) for _ in base]
        obs=[[b,b+d] for b,d in zip(base,deltas)]
        result=n.effect(True,obs)
        check('causal_effect',result['status']=='paired_intervention_estimate' and math.isclose(result['mean_effect'],sum(deltas)/len(deltas),abs_tol=1e-12))
        check('causal_refusal',n.effect(False,obs)['status']=='insufficient_causal_design')

def exam_spatial(n):
    matrices=(((1,0),(0,1)),((0,-1),(1,0)),((-1,0),(0,-1)),((0,1),(-1,0)))
    for _ in range(128):
        k=RNG.randrange(4);p=[RNG.randrange(-1000,1001) for _ in range(2)];t=[RNG.randrange(-1000,1001) for _ in range(2)]
        expected=[sum(v*w for v,w in zip(line,p))+shift for line,shift in zip(matrices[k],t)]
        check('spatial',n.spatial(k,p,t)['point']==expected)
        check('spatial_inverse',n.spatial((-k)%4,[expected[0]-t[0],expected[1]-t[1]],[0,0])['point']==p)

def reference_path(nodes,edges,start,goal,banned):
    graph=[[] for _ in range(nodes)]
    for i,(u,v,cost) in enumerate(edges):
        if i!=banned:graph[u].append((v,cost))
    dist={start:0};queue=[(0,start)]
    while queue:
        d,u=heapq.heappop(queue)
        if d!=dist[u]:continue
        if u==goal:return d
        for v,w in graph[u]:
            if d+w<dist.get(v,10**18):dist[v]=d+w;heapq.heappush(queue,(d+w,v))
    return None

def valid_plan(got,nodes,edges,start,goal,banned):
    expected=reference_path(nodes,edges,start,goal,banned)
    if expected is None:return got=={'status':'unreachable','cost':None,'path':[]}
    costs={(u,v):c for i,(u,v,c) in enumerate(edges) if i!=banned}
    path=got['path'];pairs=list(zip(path,path[1:]))
    return (got['status']=='ok' and got['cost']==expected and path[0]==start and path[-1]==goal
            and len(path)==len(set(path)) and all(e in costs for e in pairs)
            and sum(costs[e] for e in pairs)==expected)

def exam_plan(n):
    for _ in range(112):
        size=RNG.randrange(2,17);possible=[(u,v) for u in range(size) for v in range(size) if u!=v]
        edges=[[u,v,RNG.randrange(1,51)] for u,v in RNG.sample(possible,RNG.randrange(0,min(64,len(possible))+1))]
        start,goal=RNG.randrange(size),RNG.randrange(size)
        got=n.plan(size,edges,start,goal)
        check('strategic_plan',valid_plan(got,size,edges,start,goal,-1))
        if edges:
            banned=RNG.randrange(len(edges))
            got=n.plan(size,edges,start,goal,banned)
            check('alternative_plan',valid_plan(got,size,edges,start,goal,banned))
    edges=[[0,1,1],[1,3,1],[0,2,2],[2,3,2]]
    check('alternative_plan',n.plan(4,edges,0,3,0)['path']==[0,2,3])
    check('strategic_plan',n.plan(2,[],0,1)['status']=='unreachable')

def exam_temporal(n):
    for _ in range(80):
        size=RNG.randrange(1,17);order=RNG.sample(range(size),size)
        durations=[RNG.randrange(0,35) for _ in order]
        possible=[(u,v) for i,u in enumerate(order) for v in order[i+1:]]
        edges=[list(p) for p in RNG.sample(possible,RNG.randrange(min(64,len(possible))+1))]
        expected=[[0,0] for _ in order]
        for u in order:
            expected[u][0]=max((expected[v][1] for v,w in edges if w==u),default=0)
            expected[u][1]=expected[u][0]+durations[u]
        check('temporal',n.temporal(durations,edges)=={'status':'ok','schedule':expected})
    for edges in ([[0,1],[1,0]],[[0,0]],[[0,1],[1,2],[2,0]]):
        check('temporal_cycle',n.temporal([1,2,3],edges)['status']=='cycle')

def exam_simulate(n):
    for _ in range(96):
        size=RNG.randrange(1,5);matrix=[[RNG.randrange(-2,3) for _ in range(size)] for _ in range(size)]
        initial=[RNG.randrange(-20,21) for _ in range(size)];bias=[RNG.randrange(-5,6) for _ in range(size)]
        steps=RNG.randrange(9);expected=initial[:]
        for i in range(steps):expected=[sum(a*b for a,b in zip(r,expected))+c for r,c in zip(matrix,bias)]
        check('systemic_simulation',n.simulate(matrix,bias,initial,steps)['state']==expected)

def exam_attention(n):
    for _ in range(80):
        items=[[RNG.randrange(1,15),RNG.randrange(101),RNG.randrange(101)] for _ in range(RNG.randrange(0,11))]
        budget=RNG.randrange(0,40)
        best=0
        for mask in range(1<<len(items)):
            selected=[r for i,r in enumerate(items) if mask&(1<<i)]
            if sum(r[0] for r in selected)<=budget:best=max(best,sum(r[1]*r[2] for r in selected))
        got=n.attention(items,budget);selected=[items[i] for i in got['selected']]
        check('attention_decision',len(got['selected'])==len(set(got['selected'])) and got['value']==best
              and sum(r[0] for r in selected)<=budget and sum(r[1]*r[2] for r in selected)==best)

def exam_perception(n):
    for _ in range(112):
        if _%3==0:
            x1,x2=sorted(RNG.sample(range(8),2));y1,y2=sorted(RNG.sample(range(8),2))
            pixels=[int(x1<=i%8<=x2 and y1<=i//8<=y2) for i in range(64)]
        else:pixels=[int(RNG.random()<RNG.random()) for i in range(64)]
        pts=[(i%8,i//8) for i,v in enumerate(pixels) if v]
        if not pts:expected={'count':0,'bbox':[-1]*4,'class':'empty'}
        else:
            x1=min(x for x,y in pts);y1=min(y for x,y in pts);x2=max(x for x,y in pts);y2=max(y for x,y in pts)
            expected={'count':len(pts),'bbox':[x1,y1,x2,y2],
                      'class':'filled_rectangle' if len(pts)==(x2-x1+1)*(y2-y1+1) else 'other'}
        check('perception',n.perception(pixels)==expected)
    check('perception',n.perception([0]*64)=={'count':0,'bbox':[-1]*4,'class':'empty'})

def exam_sequence(n):
    for _ in range(108):
        degree=RNG.randrange(3);a=RNG.randrange(-20,21)
        b=RNG.choice([i for i in range(-10,11) if i]) if degree else 0
        c=RNG.choice([i for i in range(-4,5) if i]) if degree==2 else 0
        size=RNG.randrange(4,21)
        values=[a+b*i+c*i*i for i in range(size)]
        check('pattern_induction',n.sequence(values)=={'status':'hypothesis','degree':degree,'next':a+b*size+c*size*size})
    for values in ([0,1,4,10],[1,2,4,8,16],[2,2,2,3]):
        check('pattern_refusal',n.sequence(list(values))['status']=='out_of_family')

def memory_state(db):
    with sqlite3.connect(db) as s:
        return (s.execute('SELECT sha,meta_sha,revision FROM genesis_skill_i_state').fetchone(),
                s.execute('SELECT name,sha FROM genesis_skill_i_receipts ORDER BY name').fetchall())
ALL=list(itertools.product((0,1),repeat=8))
def lesson(name,pair,seed):
    r=random.Random(seed);values=ALL[:];r.shuffle(values)
    i,j=pair
    encode=lambda p:[*p,p[i]*p[j]]
    return {'name':name,'approved':True,'train':[encode(p) for p in values[:64]],'holdout':[encode(p) for p in values[64:128]]}

def exam_memory(root):
    db=root/'skills.sqlite';sk.init(db)
    with sqlite3.connect(db) as s:
        s.execute('CREATE TABLE preexisting(value TEXT)')
        s.execute("INSERT INTO preexisting VALUES('original')")
    pairs=[(2,5),(0,0),(3,7),(1,6),(4,5),(0,7)]
    lessons=[];receipts=[]
    for k,pair in enumerate(pairs):
        l=lesson('concept'+str(k),pair,61211+k);lessons.append(l)
        receipt=sk.learn(db,l);receipts.append(receipt)
        check('concept_acquisition',receipt['committed'] and receipt['features']==list(pair) and receipt['holdout_correct']==64,receipt)
        state=memory_state(db)
        check('memory_replay',sk.learn(db,l)==receipt and memory_state(db)==state)
    before=memory_state(db)
    for k,(i,j) in enumerate(pairs):
        used={tuple(row[:8]) for row in lessons[k]['train']+lessons[k]['holdout']}
        # These 32 inputs are disjoint from BOTH training and promotion exams.
        for p in [v for v in ALL if v not in used][:32]:
            check('concept_transfer',sk.with_concept(db,'concept'+str(k),list(p))['prediction']==p[i]*p[j])
    check('memory_readonly',memory_state(db)==before)
    # Ambiguity: two input features always equal. Distinct vectors still leave
    # competing hypotheses; no persistent update may occur.
    ambiguous=[v for v in ALL if v[0]==v[1]]
    l={'name':'ambiguous','approved':True,'train':[[*v,v[0]] for v in ambiguous[:64]],
       'holdout':[[*v,v[0]] for v in ambiguous[64:]]}
    # Lexicographic order would be single-class in each split. Interleave by shuffling.
    random.Random(41).shuffle(ambiguous)
    l['train']=[[*v,v[0]] for v in ambiguous[:64]]
    l['holdout']=[[*v,v[0]] for v in ambiguous[64:]]
    refused=sk.learn(db,l)
    check('concept_abstention',refused['status']=='ambiguous_or_out_of_family' and not refused['committed'] and memory_state(db)==before)
    wrong=lesson('false_exam',(2,6),8761);wrong['holdout'][0][-1]^=1
    refused=sk.learn(db,wrong)
    check('concept_exam_rollback',refused['status']=='holdout_rejected' and not refused['committed'] and memory_state(db)==before)
    for invalid in [dict(lessons[0],approved=False),dict(lessons[0],holdout=lessons[0]['train']),dict(lessons[0],name='concept1')]:
        try:sk.learn(db,invalid)
        except ValueError:check('concept_input_rejection',memory_state(db)==before)
        else:raise AssertionError('Invalid lesson accepted')
    check('memory_unknown',sk.with_concept(db,'unseen',[0]*8)['status']=='unknown')
    policy={'nodes':4,'edges':[[0,1,1],[1,3,1],[0,2,2],[2,3,2]],'start':0,'goal':3,'risk_edge':0}
    for p in ALL[::17]:
        result=sk.with_concept(db,'concept0',list(p),policy)
        risk=p[2]*p[5]
        check('skill_composition',result['prediction']==risk and result['inference']['status']==('true' if risk else 'unknown')
              and result['plan']['cost']==(4 if risk else 2) and result['plan']['path']==([0,2,3] if risk else [0,1,3]))
    check('memory_readonly',memory_state(db)==before)
    with sqlite3.connect(db) as s:check('original_state_preserved',s.execute('SELECT * FROM preexisting').fetchall()==[('original',)])
    return receipts

def main():
    with tempfile.TemporaryDirectory(prefix='bbyq-skill-exam-') as d:
        root=Path(d);blank=root/'blank.rvp';sk.init_snapshot(blank)
        with sk.XiSession(sk.RT/'xi_session',blank) as s:
            native=sk.Native(s)
            for exam in (exam_logic,exam_bayes,exam_effect,exam_spatial,exam_plan,exam_temporal,exam_simulate,exam_attention,exam_perception,exam_sequence):exam(native)
        receipts=exam_memory(root)
    report={'schema':'BBYQ-skills-I.1','passed':True,'native_XI':True,'checks':dict(sorted(counts.items())),
       'total_checks':sum(counts.values()),'learned_concepts':len(receipts),'promotion_examples':sum(r['holdout_total'] for r in receipts),
       'transfer_examples':counts['concept_transfer'],'learning_receipts':receipts,
       'general_cognitive_mastery_claim':False,'quantum_advantage_claim':False,
       'scope':'typed synthetic tasks, exact classical reasoning kernels and persistent concept acquisition'}
    out=sk.ROOT/'build/genesis/skills-i-evidence.json';out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print('SKILLS_I_RESULT '+json.dumps({k:v for k,v in report.items() if k!='learning_receipts'},ensure_ascii=False),flush=True)
if __name__=='__main__':main()
