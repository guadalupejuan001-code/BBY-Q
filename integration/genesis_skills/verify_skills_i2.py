#!/usr/bin/env python3
"""Twenty separate cognitive micro-exams, with learned executable models.
The examiner supplies own synthetic experiences, not algorithms or hidden
teacher parameters to XI. Passing is bounded evidence, never general mastery.
"""
import itertools
import json
import math
from pathlib import Path
import random
import sqlite3
import tempfile
import skills_i as sk
import skills_i2 as i2
from verify_skills_i import reference_path, valid_plan

FAMILIES=[
 'Razonamiento lógico','Razonamiento abstracto','Razonamiento causal',
 'Razonamiento probabilístico','Razonamiento espacial','Razonamiento temporal',
 'Razonamiento matemático','Pensamiento crítico','Pensamiento sistémico',
 'Pensamiento estratégico','Pensamiento lateral','Pensamiento creativo',
 'Resolución de problemas','Reconocimiento de patrones','Toma de decisiones',
 'Comprensión conceptual','Simulación mental','Atención','Percepción','Memoria']
EXAMPLES={}
REPORT={}
def rng(name):
    return random.Random(20261211+sum((i+1)*ord(c) for i,c in enumerate(name)))
def snapshot(db):
    with sqlite3.connect(db) as s:
        return (s.execute('SELECT sha,meta_sha,revision FROM genesis_skill_i2_state').fetchone(),
                s.execute('SELECT name,sha FROM genesis_skill_i2_receipts ORDER BY name').fetchall())
def uniform(r):return [r.randrange(-12,13) for _ in range(4)]
def positive(r):return [r.randrange(1,9) for _ in range(4)]
def binary2(r):return [r.randrange(2),r.randrange(2),r.randrange(-16,17),r.randrange(-16,17)]
def binary3(r):return [r.randrange(2),r.randrange(2),r.randrange(2),r.randrange(-32,33)]
def intervention(r):return [r.randrange(-8,9),r.randrange(-8,9),r.randrange(2),r.randrange(-12,13)]
def evidence_rows(name,teacher,sampler=uniform):
    r=rng(name);seen=set();rows=[]
    while len(rows)<112:
        x=sampler(r)
        if tuple(x) in seen:continue
        seen.add(tuple(x));rows.append([*x,teacher(*x)])
    return rows[:48],rows[48:80],rows[80:]
def learned(db,skill,name,teacher,sampler=uniform,min_ops=0):
    train,hold,transfer=evidence_rows(name,teacher,sampler)
    lesson={'name':name,'kind':'expression','train':train,'holdout':hold,'approved':True}
    receipt=i2.learn(db,lesson)
    assert receipt['committed'] and receipt['operations']>=min_ops,(skill,name,receipt)
    assert receipt['holdout_correct']==32 and receipt['cold_correct']<32
    got=i2.predict(db,name,[r[:4] for r in transfer])
    assert got['predictions']==[r[-1] for r in transfer],(skill,name,got)
    before=snapshot(db)
    assert i2.learn(db,lesson)==receipt and snapshot(db)==before
    EXAMPLES[name]={'lesson':lesson,'transfer':transfer,'receipt':receipt}
    REPORT.setdefault(skill,{'models':[],'application_checks':0})['models'].append({
        'name':name,'operations':receipt['operations'],'cold_correct':receipt['cold_correct'],
        'holdout_correct':32,'holdout_total':32,'transfer_correct':32,'transfer_total':32,
        'training_examples':len(train),'candidates_checked':receipt['candidates_checked']})
    return name
def value(db,name,rows):
    out=i2.predict(db,name,rows);assert out['status']=='ok'
    return out['predictions']
def check(skill,test,detail=None):
    assert test,(skill,detail)
    REPORT[skill]['application_checks']+=1
def probability(db):
    name='I04-empirical';r=rng(name)
    def rows(phase,n,positive_counts):
        result=[]
        for group,pos in enumerate(positive_counts):
            labels=[1]*pos+[0]*(n-pos);r.shuffle(labels)
            result.extend([[group,i,phase,0,y] for i,y in enumerate(labels)])
        return result
    train=rows(0,32,[3,9,23,29]);hold=rows(1,16,[2,5,11,14])
    transfer=rows(2,16,[1,4,12,15])
    lesson={'name':name,'kind':'probability','train':train,'holdout':hold,'approved':True}
    rec=i2.learn(db,lesson);assert rec['committed']
    preds=value(db,name,[row[:4] for row in transfer])
    err=i2.brier(preds,transfer);assert err<.2 and err<rec['cold_brier']
    expected=[(v+1)/34 for v in [3,9,23,29]]
    assert all(abs(a-expected[b[0]])<1e-12 for a,b in zip(preds,transfer))
    EXAMPLES[name]={'lesson':lesson,'transfer':transfer,'receipt':rec}
    REPORT['I04']={'models':[{'name':name,'training_examples':128,'holdout_total':64,
      'transfer_total':64,'cold_brier':.25,'holdout_brier':rec['holdout_brier'],
      'transfer_brier':err,'probabilities':expected}],'application_checks':1}
def perception_sampler(r):
    w=r.randrange(1,9);h=w if r.random()<.45 else r.randrange(1,9)
    return [w,h,r.randrange(9-w),r.randrange(9-h)]
def memory_state(db):
    return snapshot(db)
def main():
    with tempfile.TemporaryDirectory(prefix='bbyq-i2-exam-') as temp:
        root=Path(temp);db=root/'entity.sqlite';sk.init(db)
        with sqlite3.connect(db) as s:
            s.execute('CREATE TABLE original(value TEXT)')
            s.execute("INSERT INTO original VALUES('preserved')")
        blank=root/'tools.rvp';sk.init_snapshot(blank)
        with sk.XiSession(sk.RT/'xi_session',blank) as session:
            n=sk.Native(session)
            # Logic: discover an implication truth-function from experiences,
            # then use its output as a premise in a separate native inference.
            m=learned(db,'I01','I01-implication',lambda a,b,c,d:max(1-a,b),binary2)
            for a,b in itertools.product(range(2),repeat=2):
                pred=value(db,m,[[a,b,31,-31]])[0]
                result=n.logic([1] if pred else [],[[1,0,2]],2)
                check('I01',pred==int(not a or b) and result['status']==('true' if pred else 'unknown'))
            # Abstraction: distance is invariant to a common translation.
            m=learned(db,'I02','I02-invariant',lambda a,b,c,d:abs(a-b))
            for a,b,t in [(-9,4,13),(5,-7,-12),(1,1,19)]:
                got=value(db,m,[[a,b,30,30],[a+t,b+t,-30,-30]])
                check('I02',got==[abs(a-b)]*2)
            # Causal: actual synthetic do(treatment=0/1) observations.
            m=learned(db,'I03','I03-intervention',lambda a,b,t,d:(a+b)*t,intervention,2)
            contexts=[[-11,2,27],[3,12,-26],[7,-5,25],[0,8,-25]]
            before=value(db,m,[[a,b,0,d] for a,b,d in contexts])
            after=value(db,m,[[a,b,1,d] for a,b,d in contexts])
            effect=n.effect(True,[[a,b] for a,b in zip(before,after)])
            check('I03',before==[0]*len(contexts) and after==[a+b for a,b,d in contexts])
            check('I03',math.isclose(effect['mean_effect'],sum(a+b for a,b,d in contexts)/len(contexts)))
            probability(db)
            # Spatial: acquire both coordinate maps of a rotation+translation.
            mx=learned(db,'I05','I05-x',lambda x,y,tx,ty:tx-y)
            my=learned(db,'I05','I05-y',lambda x,y,tx,ty:x+ty)
            points=[[17,-13,4,-6],[-20,19,-5,4],[0,0,20,-20]]
            for p,x,y in zip(points,value(db,mx,points),value(db,my,points)):
                check('I05',[x,y]==n.spatial(1,p[:2],p[2:])['point'])
            # Temporal: learn duration model, then schedule previously unseen DAG.
            m=learned(db,'I06','I06-duration',lambda a,b,c,d:max(a,b)+c,positive,2)
            inputs=[[3,2,4,0],[1,5,2,0],[4,4,1,0],[2,3,1,0]]
            durations=value(db,m,inputs)
            a,b,c,d=[max(x,y)+z for x,y,z,_ in inputs]
            got=n.temporal(durations,[[0,1],[0,2],[1,3],[2,3]])
            check('I06',got['schedule']==[[0,a],[a,a+b],[a,a+c],[a+max(b,c),a+max(b,c)+d]])
            # Mathematics: synthesize a two-operation expression, not a lookup.
            m=learned(db,'I07','I07-arithmetic',lambda a,b,c,d:a*b-c,uniform,2)
            check('I07',value(db,m,[[23,-21,17,0]])==[-500])
            # Critical: learn source disagreement and preserve contradiction.
            m=learned(db,'I08','I08-source-conflict',lambda a,b,c,d:int(a!=b),binary2)
            for a,b in itertools.product(range(2),repeat=2):
                pred=value(db,m,[[a,b,29,-29]])[0]
                facts=[1 if a else 33,1 if b else 33]
                result=n.logic(facts,[],1)
                check('I08',pred==int(a!=b) and (result['status']=='contradiction')==bool(pred))
                check('I08',n.logic(facts,[],2)['status']=='unknown')
            # Systems: learn component transitions from joint state/action traces.
            sx=learned(db,'I09','I09-state-x',lambda x,y,u,v:x+y+u,uniform,2)
            sy=learned(db,'I09','I09-state-y',lambda x,y,u,v:y-x+v,uniform,2)
            x,y=1,-1
            for u,v in [(2,1),(-1,0),(1,-2)]:
                p=[[x,y,u,v]]
                got=[value(db,sx,p)[0],value(db,sy,p)[0]]
                expected=[x+y+u,y-x+v]
                check('I09',got==expected);x,y=got
            # Strategy: learn edge-cost model, then optimize unseen route.
            st=learned(db,'I10','I10-cost',lambda a,b,c,d:a+b,positive)
            links=[[0,1],[1,3],[0,2],[2,3],[1,2]]
            features=[[1,2,0,0],[2,2,0,0],[4,3,0,0],[1,1,0,0],[3,1,0,0]]
            edges=[[*edge,cost] for edge,cost in zip(links,value(db,st,features))]
            check('I10',valid_plan(n.plan(4,edges,0,3),4,edges,0,3,-1))
            check('I10',n.plan(4,edges,0,3)['path']==[0,1,3])
            # Lateral: learn another cost relation; find alternative on obstacle.
            lt=learned(db,'I11','I11-alternative-cost',lambda a,b,c,d:a+2*b,positive,2)
            edges=[[*edge,cost] for edge,cost in zip(links,value(db,lt,features))]
            check('I11',n.plan(4,edges,0,3)['path']==[0,1,3])
            check('I11',valid_plan(n.plan(4,edges,0,3,0),4,edges,0,3,0))
            check('I11',n.plan(4,edges,0,3,0)['path']==[0,2,3])
            # Creative proxy: synthesize a new composition from demonstrated
            # input/output behavior. No claim of open-ended creativity.
            m=learned(db,'I12','I12-new-composition',lambda a,b,c,d:max(a,b)*c,uniform,2)
            check('I12',value(db,m,[[-21,18,-13,0],[20,19,7,0]])==[-234,140])
            # Problem-solving: acquire a new risk model, combine it with the
            # earlier learned cost model and choose a valid alternate route.
            m=learned(db,'I13','I13-risk',lambda a,b,c,d:min(a,b),binary2)
            risk=value(db,m,[[1,1,31,-31]])[0]
            edges=[[*edge,cost] for edge,cost in zip(links,value(db,st,features))]
            logic=n.logic([1] if risk else [],[[1,0,2]],2)
            banned=0 if logic['status']=='true' else -1
            check('I13',risk==1 and banned==0 and valid_plan(n.plan(4,edges,0,3,banned),4,edges,0,3,banned))
            check('I13',n.plan(4,edges,0,3,banned)['path']==[0,2,3])
            # Pattern: acquire a recurrence and predict a sequence beyond training.
            m=learned(db,'I14','I14-recurrence',lambda a,b,c,d:a+b+c,uniform,2)
            a,b=0,1;seq=[a,b]
            for _ in range(6):
                c=value(db,m,[[a,b,1,20]])[0]
                check('I14',c==a+b+1)
                a,b=b,c;seq.append(c)
            # Decision: learn utility from consequences, select one action.
            m=learned(db,'I15','I15-utility',lambda a,b,c,d:(a-b)*c,uniform,2)
            actions=[[8,2,3,0],[7,1,2,0],[5,4,3,0],[1,3,2,0]]
            utility=value(db,m,actions)
            selected=n.attention([[1,u+10,1] for u in utility],1)['selected']
            check('I15',utility==[18,12,3,-4] and selected==[0])
            # Conceptual: compose Boolean properties not supplied as a rule.
            m=learned(db,'I16','I16-concept',lambda a,b,c,d:max(min(a,b),c),binary3,2)
            for a,b,c in itertools.product(range(2),repeat=3):
                check('I16',value(db,m,[[a,b,c,32]])[0]==int((a and b) or c))
            # Simulation: acquire bounded dynamics then roll forward without
            # teacher observations, not merely call a supplied transition model.
            m=learned(db,'I17','I17-dynamics',lambda a,b,c,d:min(a+b,c),uniform,2)
            x=0
            for _ in range(8):
                y=value(db,m,[[x,3,11,-30]])[0]
                check('I17',y==min(x+3,11));x=y
            # Attention: learn usefulness from past outcomes and allocate budget.
            m=learned(db,'I18','I18-relevance',lambda a,b,c,d:a*b,positive)
            inputs=[[2,4,0,0],[5,4,0,0],[3,5,0,0],[1,1,0,0]]
            scores=value(db,m,inputs);costs=[2,4,3,1]
            got=n.attention([[c,s,1] for c,s in zip(costs,scores)],5)
            expected=max(sum(scores[i] for i in range(4) if mask&(1<<i))
                for mask in range(16) if sum(costs[i] for i in range(4) if mask&(1<<i))<=5)
            check('I18',scores==[8,20,15,1] and got['value']==expected)
            # Perception: from geometric sensor features learn square concept.
            # Independent raw 8x8 images must pass through XI perception first.
            m=learned(db,'I19','I19-visual-square',lambda w,h,x,y:int(w==h),perception_sampler)
            for w,h,left,top in [(1,1,0,0),(3,3,5,4),(5,2,3,1),(2,6,5,2),(8,8,0,0)]:
                pixels=[int(left<=i%8<left+w and top<=i//8<top+h) for i in range(64)]
                observed=n.perception(pixels)
                assert observed['class']=='filled_rectangle'
                x,y,x2,y2=observed['bbox'];sensor=[[x2-x+1,y2-y+1,x,y]]
                check('I19',value(db,m,sensor)[0]==int(w==h))
            # Memory: acquire a retrieval-distance policy from evidence, then
            # select the best of several distinct stored context associations.
            m=learned(db,'I20','I20-retrieval-distance',lambda query,stored,penalty,d:abs(query-stored)+penalty,uniform,2)
            features=[[7,3,0,0],[7,8,0,0],[7,7,4,0]]
            distances=value(db,m,features)
            selected=n.attention([[1,100-d,1] for d in distances],1)['selected']
            check('I20',distances==[4,1,4] and selected==[1])
        before=memory_state(db)
        # All learned banks survive acquisition of later skills, restore in new
        # XI processes, and reproduce disjoint transfer predictions.
        for name,data in EXAMPLES.items():
            rows=data['transfer'];got=value(db,name,[r[:4] for r in rows])
            if data['lesson']['kind']=='expression':
                check('I20',got==[r[-1] for r in rows])
            else:check('I20',i2.brier(got,rows)<.2)
        assert memory_state(db)==before
        # First consistent projection on incomplete evidence must fail
        # independent exam rather than be promoted.
        train=[[i,i,0,0,i] for i in range(-8,8)]
        hold=[[i,i+1,0,0,i+1] for i in range(-8,8)]
        rejected=i2.learn(db,{'name':'incomplete-evidence','kind':'expression','train':train,'holdout':hold,'approved':True})
        assert rejected['status']=='holdout_rejected' and memory_state(db)==before
        # Same name can be learned after genuinely new varied observations.
        train,hold,transfer=evidence_rows('retry',lambda a,b,c,d:b)
        improved=i2.learn(db,{'name':'incomplete-evidence','kind':'expression','train':train,'holdout':hold,'approved':True})
        assert improved['committed'] and value(db,'incomplete-evidence',[r[:4] for r in transfer])==[r[-1] for r in transfer]
        recovered_transfer=len(transfer)
        check('I20',improved['revision']==before[0][-1]+1)
        check('I13',improved['holdout_correct']==32)
        before=memory_state(db)
        # A target outside the finite grammar, and leakage/replay controls.
        train,hold,_=evidence_rows('outside',lambda a,b,c,d:100000+a)
        refused=i2.learn(db,{'name':'outside','kind':'expression','train':train,'holdout':hold,'approved':True})
        assert refused['status']=='out_of_grammar' and memory_state(db)==before
        bad=[dict(EXAMPLES['I01-implication']['lesson'],approved=False),
             dict(EXAMPLES['I01-implication']['lesson'],holdout=EXAMPLES['I01-implication']['lesson']['train'])]
        for lesson in bad:
            try:i2.learn(db,lesson)
            except ValueError:pass
            else:raise AssertionError('Invalid evidence accepted')
        assert memory_state(db)==before
        assert i2.predict(db,'not-learned',[[0,0,0,0]])['status']=='unknown'
        with sqlite3.connect(db) as s:assert s.execute('SELECT * FROM original').fetchall()==[('preserved',)]
        assert set(REPORT)=={f'I{i:02}' for i in range(1,21)}
        rows=[]
        for i,family in enumerate(FAMILIES,1):
            key=f'I{i:02}';row={'id':key,'family':family,'scope':'bounded acquired microtask',**REPORT[key]}
            rows.append(row);print('I2_SKILL '+json.dumps(row,ensure_ascii=False),flush=True)
        report={'schema':'BBYQ-Skills-I2','passed':True,'native_XI':True,
          'bounded_families_examined':20,'learned_models':len(EXAMPLES)+1,
          'family_results':rows,
          'training_examples':sum(x['receipt']['training_examples'] for x in EXAMPLES.values())+improved['training_examples'],
          'expression_holdout_correct':sum(m.get('holdout_correct',0) for row in rows for m in row['models'])+improved['holdout_correct'],
          'expression_transfer_correct':sum(m.get('transfer_correct',0) for row in rows for m in row['models'])+recovered_transfer,
          'application_checks':sum(row['application_checks'] for row in rows),
          'holdout_rejection':True,'recovery_with_new_experience':True,'outside_grammar_rejected':True,
          'old_models_preserved':True,'general_mastery_claim':False,'quantum_advantage_claim':False,
          'limitations':['finite 42056-candidate grammar','supervised synthetic examples',
             'classical native symbolic learner','fixed typed compositional policies',
             'no real OpenCode sessions or physical quantum hardware']}
        # Exact count for the recovered expression: its separate heldout and
        # transfer were generated with the same 32/32 partition.
        dest=sk.ROOT/'build/genesis/skills-i2-evidence.json'
        dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
        print('I2_RESULT '+json.dumps({k:v for k,v in report.items() if k!='family_results'},ensure_ascii=False),flush=True)
if __name__=='__main__':main()
