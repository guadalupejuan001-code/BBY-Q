#!/usr/bin/env python3
"""I.3 independent exams: autonomous probes, learned DAGs and native IQ reuse.
All fixtures are local. Teacher functions only run in the examiner/environment.
"""
from collections import Counter
import hashlib
import itertools
import json
from pathlib import Path
import random
import shutil
import sqlite3
import subprocess
import tempfile

import skills_i as sk
import skills_i2 as i2
import skills_iq as iq
import skills_i3 as i3
from verify_skills_iq import fixture as iq_fixture

CHECKS=Counter()
def check(name,condition,detail=None):
    assert condition,(name,detail)
    CHECKS[name]+=1
def rng(seed):return random.Random(seed)
def clone(src,dst):
    with sqlite3.connect(src) as a,sqlite3.connect(dst) as b:a.backup(b)
def prior_state(db):
    with sqlite3.connect(db) as s:
        out={}
        for name in ('genesis_skill_i2_state','genesis_skill_i2_receipts','genesis_skill_iq'):
            if i3.table(s,name):out[name]=s.execute('SELECT * FROM '+name+' ORDER BY 1').fetchall()
        return out
def composition_state(db):
    with sqlite3.connect(db) as s:
        if not i3.table(s,'genesis_skill_i3_state'):return None
        return (s.execute('SELECT sha,meta_sha,revision FROM genesis_skill_i3_state').fetchone(),
                s.execute('SELECT name,sha FROM genesis_skill_i3_receipts ORDER BY name').fetchall())
def source_lesson(db,name,teacher,seed):
    r=rng(seed);seen=set();rows=[]
    while len(rows)<112:
        v=tuple(r.randrange(-12,13) for _ in range(4))
        if v in seen:continue
        seen.add(v);rows.append([*v,teacher(*v)])
    rec=i2.learn(db,{'name':name,'kind':'expression','train':rows[:48],'holdout':rows[48:80],'approved':True})
    check('source_acquisition',rec['committed'] and rec['holdout_correct']==32,rec)
    got=i2.predict(db,name,[row[:4] for row in rows[80:]])
    check('source_transfer',got['predictions']==[row[-1] for row in rows[80:]])
    return rec

def python_value(code,n,terms):
    if code<n:return terms[code]
    q=code-n;op=q//(n*n);a=terms[(q//n)%n];b=terms[q%n]
    return (a+b,a-b,a*b,min(a,b),max(a,b),int(a==b),int(a<b),abs(a-b),int(a!=b))[op]

def exam_native_selection(root):
    blank=root/'selector.rvp';sk.init_snapshot(blank)
    r=rng(2026121103)
    with sk.XiSession(sk.RT/'xi_session',blank) as s:
        for case in range(12):
            total=128 if case==11 else 12
            nobs=100 if case==11 else 3
            features=[[r.randrange(-5,6) for _ in range(8)] for _ in range(total)]
            terms=[[*v,0,1,-1,2] for v in features]
            teacher=lambda v:(v[0]+v[1]) if case%2 else max(v[2],v[3])
            labels=[teacher(v) for v in features[:nobs]]
            candidates=[c for c in range(12+9*12*12)
                if all(python_value(c,12,v)==y for v,y in zip(terms[:nobs],labels))]
            first=candidates[0];scores=[]
            for v in terms[nobs:]:
                diff=sum(python_value(c,12,v)!=python_value(first,12,v) for c in candidates)
                scores.append(min(diff,len(candidates)-diff))
            best=max(scores,default=0);idx=nobs+scores.index(best) if best else -1
            i3.stage_matrix(s,[v+[0]*36 for v in terms],0,labels)
            got,_=i3.invoke(s,'call i3_fit')
            check('native_selector_reference',got==[len(candidates),first,idx,best,1308],(case,got))

def raw8(v):return [*v,0,0,0,0]
def task(name,teacher,seed,degenerate=False):
    r=rng(seed);seen=set();features=[]
    def add(v):
        key=tuple(v)
        if key in seen:return False
        seen.add(key);features.append(raw8(v));return True
    if degenerate:
        for v in ([1,1,0,0],[2,2,0,0]):add(v)
        while len(features)<14:
            c=r.randrange(-8,9);add([r.randrange(-8,9),r.randrange(-8,9),c,c])
    else:
        while len(features)<2:add([r.randrange(-8,9) for _ in range(4)])
    while len(features)<46:add([r.randrange(-8,9) for _ in range(4)])
    while len(features)<110:add([r.randrange(-12,13) for _ in range(4)])
    label=lambda v:teacher(*v[:4])
    observed=lambda v:[*v,label(v)]
    p={'name':name,'domain':'numeric','initial':[observed(v) for v in features[:2]],
       'pool':features[2:46],'max_queries':44,'oracle_id':name+'-local-fixture','approved':True}
    return p,[observed(v) for v in features[46:78]],[observed(v) for v in features[78:110]]

def gcc_environment(root):
    # Independent real Linux executable. The learner receives only a selected
    # input's output, not the C source or a table of unseen outcomes.
    source=root/'experiment.c';binary=root/'experiment'
    source.write_text('#include <stdio.h>\n#include <stdlib.h>\nint main(int argc,char **argv){if(argc!=5)return 2;long a=strtol(argv[1],0,10),b=strtol(argv[2],0,10),c=strtol(argv[3],0,10),d=strtol(argv[4],0,10);printf("%ld\\n",(a+b)*(c-d));return 0;}\n')
    gcc=shutil.which('gcc',path='/usr/bin:/bin')
    if not gcc:raise RuntimeError('GCC missing')
    env={'PATH':'/usr/bin:/bin','LC_ALL':'C','HOME':str(root),'TMPDIR':str(root)}
    subprocess.run([gcc,'-std=c11','-O2','-Wall','-Wextra','-Werror',str(source),'-o',str(binary)],
                   check=True,capture_output=True,timeout=20,cwd=root,env=env)
    def run(features):
        p=subprocess.run([str(binary),*[str(x) for x in features[:4]]],check=True,capture_output=True,
                         text=True,timeout=2,cwd=root,env=env)
        return int(p.stdout.strip())
    return run,hashlib.sha256(binary.read_bytes()).hexdigest()

def execute(db,p,hold,teacher,strategy='active'):
    called=[]
    def observe(x):
        called.append(list(x));return teacher(x)
    rec=i3.learn(db,p,observe,hold,strategy)
    check('only_selected_environment_calls',called==[q['input'] for q in rec['queries']])
    check('environment_never_sees_exam',not {tuple(x) for x in called}&{tuple(x[:8]) for x in hold})
    if rec['committed']:
        before=composition_state(db)
        replay=i3.learn(db,p,lambda x:(_ for _ in ()).throw(AssertionError('Replay executed experiment')),hold,strategy)
        check('idempotent_replay',rec==replay and composition_state(db)==before)
        check('reserved_exam',rec['holdout_correct']==rec['holdout_total'] and rec['cold_correct']<rec['holdout_total'])
        check('restart',rec['restart_verified'])
    return rec

def verify_transfer(db,name,rows):
    state=composition_state(db)
    pred=i3.predict(db,name,[r[:8] for r in rows])
    check('transfer',pred['status']=='ok' and pred['predictions']==[r[-1] for r in rows],name)
    check('read_only',composition_state(db)==state)
    return len(rows)

def numeric_exam(root):
    db=root/'numeric.sqlite';sk.init(db)
    with sqlite3.connect(db) as s:
        s.execute('CREATE TABLE original(value TEXT)')
        s.execute("INSERT INTO original VALUES('preserved')")
    for name,teacher,seed in [
        ('sum-ab',lambda a,b,c,d:a+b,19001),
        ('diff-cd',lambda a,b,c,d:c-d,19002),
        ('dist-ac',lambda a,b,c,d:abs(a-c),19003),
        ('max-bd',lambda a,b,c,d:max(b,d),19004),
        ('distractor',lambda a,b,c,d:min(a,d),19005)]:
        source_lesson(db,name,teacher,seed)
    original=prior_state(db)
    passive=root/'sequential.sqlite';clone(db,passive)
    cold=root/'raw-only.sqlite';sk.init(cold)
    F1=lambda a,b,c,d:(a+b)*(c-d)
    F2=lambda a,b,c,d:F1(a,b,c,d)+abs(a-c)
    F3=lambda a,b,c,d:F2(a,b,c,d)*max(b,d)
    F4=lambda a,b,c,d:F3(a,b,c,d)+abs(b-d)
    p,hold,transfer=task('layer1',F1,19011,True)
    run,binary_sha=gcc_environment(root)
    p['oracle_id']='gcc-'+binary_sha
    budget=dict(p,name='budget-control',max_queries=0)
    blocked=execute(db,budget,hold,run)
    check('budget_abstention',blocked['status']=='insufficient_experiment_budget' and composition_state(db) is None)
    raw=execute(cold,p,hold,run)
    check('reuse_required',not raw['committed'] and composition_state(cold) is None,raw)
    active=execute(db,p,hold,run)
    seq=execute(passive,p,hold,run,'sequential')
    check('active_learning',active['committed'] and seq['committed'],(active,seq))
    check('active_query_savings',active['query_count']<seq['query_count'],(active['query_count'],seq['query_count']))
    check('prior_skill_selection',set(active['operands'])=={'i2:sum-ab','i2:diff-cd'} and active['operator']=='mul',active)
    check('expanded_depth',active['expanded_ops']==3 and active['composition_depth']==1,active)
    transfers={'layer1':transfer}
    result=[active]
    verify_transfer(db,'layer1',transfer);verify_transfer(passive,'layer1',transfer)
    print('I3_ACTIVE '+json.dumps({'active_queries':active['query_count'],'sequential_queries':seq['query_count'],
          'raw_only_status':raw['status'],'active_initial_hypotheses':active['hypothesis_trace'][0]['compatible'],
          'active_final_hypotheses':active['hypothesis_trace'][-1]['compatible'],
          'environment':'real GCC binary','binary_sha256':binary_sha}),flush=True)
    for name,teacher,seed,depth,ops,parents,operator in [
        ('layer2',F2,19012,2,5,{'i3:layer1','i2:dist-ac'},'add'),
        ('layer3',F3,19013,3,7,{'i3:layer2','i2:max-bd'},'mul')]:
        p2,h2,t2=task(name,teacher,seed)
        rec=execute(db,p2,h2,lambda v:teacher(*v[:4]))
        check('learned_composition',rec['committed'] and set(rec['operands'])==parents and rec['operator']==operator,rec)
        check('expanded_depth',rec['composition_depth']==depth and rec['expanded_ops']==ops,rec)
        verify_transfer(db,name,t2);transfers[name]=t2;result.append(rec)
    check('original_banks_preserved',prior_state(db)==original)
    # Append a newly acquired I.2 dependency after the graph already exists.
    # Existing node indices and predictions must remain intact.
    source_lesson(db,'new-distance-bd',lambda a,b,c,d:abs(b-d),19006)
    after_append=prior_state(db)
    p4,h4,t4=task('layer4',F4,19014)
    rec4=execute(db,p4,h4,lambda v:F4(*v[:4]))
    check('incremental_library',rec4['committed'] and set(rec4['operands'])=={'i3:layer3','i2:new-distance-bd'},rec4)
    check('expanded_depth',rec4['composition_depth']==4 and rec4['expanded_ops']==9,rec4)
    result.append(rec4);transfers['layer4']=t4
    for name,rows in transfers.items():verify_transfer(db,name,rows)
    check('original_banks_preserved',prior_state(db)==after_append)
    before=composition_state(db)
    bad=dict(p,name='bad-exam')
    wrong=[r[:] for r in hold];wrong[0][-1]+=1
    refused=execute(db,bad,wrong,run)
    check('independent_exam_rollback',refused['status']=='holdout_rejected' and composition_state(db)==before,refused)
    check('unknown_skill',i3.predict(db,'bad-exam',[[0]*8])['status']=='unknown')
    invalid=dict(p,name='leaked-exam')
    try:i3.learn(db,invalid,run,[*hold[:3],p['initial'][0]])
    except ValueError:check('leakage_rejected',composition_state(db)==before)
    else:raise AssertionError('Exam leakage accepted')
    with sqlite3.connect(db) as s:check('original_state_preserved',s.execute('SELECT * FROM original').fetchall()==[('preserved',)])
    # Changing a dependency's receipt must fail closed, without changing the
    # published graph. Do this only on a cloned test database.
    damaged=root/'damaged.sqlite';clone(db,damaged)
    with sqlite3.connect(damaged) as s:
        s.execute("UPDATE genesis_skill_i2_receipts SET sha='invalid' WHERE name='sum-ab'")
    try:i3.predict(damaged,'layer4',[transfers['layer4'][0][:8]])
    except ValueError:check('dependency_integrity_rejected',composition_state(damaged)==before)
    else:raise AssertionError('Changed dependency accepted')
    return {'models':result,'active_queries':active['query_count'],'sequential_queries':seq['query_count'],
            'raw_only_status':raw['status'],'transfer_examples':sum(len(x) for x in transfers.values()),
            'expanded_ops':rec4['expanded_ops'],'composition_depth':rec4['composition_depth'],
            'original_banks_preserved':True,'incremental_source_import':True,'environment_binary_sha256':binary_sha}

def hybrid_exam(root):
    db=root/'hybrid.sqlite';sk.init(db)
    source_lesson(db,'sum-b1-b2',lambda a,b,c,d:b+c,29001)
    source_lesson(db,'distractor',lambda a,b,c,d:a-d,29002)
    train,hold,transfer=iq_fixture('cross_group',44689,82017)
    qr=iq.learn(db,{'name':'learned-quantum-concept','seed':44689,'train':train,'holdout':hold,'approved':True},'quantum')
    check('quantum_source_acquired',qr['committed'] and qr['holdout']['correct']==64 and qr['runtime_metrics']['active_qubits']==8,qr)
    source=iq.predict(db,'learned-quantum-concept',[r[:8] for r in transfer])
    check('quantum_source_transfer',source['predictions']==[r[-1] for r in transfer])
    before=prior_state(db)
    teacher=lambda v:v[0]*v[3]+v[1]+v[2]
    row=lambda v:[*v,teacher(v)]
    f=[r[:8] for r in train];exam=[r[:8] for r in transfer]
    p={'name':'hybrid-composition','domain':'binary','initial':[row(v) for v in f[:4]],
       'pool':f[4:68],'max_queries':64,'oracle_id':'local-binary-consequence','approved':True}
    h=[row(v) for v in exam[:32]];t=[row(v) for v in exam[32:64]]
    rec=execute(db,p,h,teacher)
    check('hybrid_native_composition',rec['committed'] and rec['operator']=='add' and
          set(rec['operands'])=={'i2:sum-b1-b2','iq:learned-quantum-concept'},rec)
    check('quantum_dependency',rec['quantum_dependencies']==['iq:learned-quantum-concept'])
    verify_transfer(db,p['name'],t)
    check('original_banks_preserved',prior_state(db)==before)
    print('I3_HYBRID '+json.dumps({'queries':rec['query_count'],'holdout':rec['holdout_correct'],
          'transfer':len(t),'quantum_dependency':rec['quantum_dependencies'],'operands':rec['operands']}),flush=True)
    return {'model':rec,'transfer_examples':len(t),'source_quantum_virtual_qubits':8,
            'source_holdout':qr['holdout']['correct'],'source_transfer':len(transfer)}

def main():
    with tempfile.TemporaryDirectory(prefix='bbyq-i3-qualify-') as tmp:
        root=Path(tmp)
        exam_native_selection(root)
        numeric=numeric_exam(root);hybrid=hybrid_exam(root)
    report={'schema':'BBYQ-Skills-I3','passed':True,'native_XI':True,
        'learned_compositions':len(numeric['models'])+1,
        'composition_depth':numeric['composition_depth'],'expanded_primitive_operations':numeric['expanded_ops'],
        'holdout_correct':sum(r['holdout_correct'] for r in numeric['models'])+hybrid['model']['holdout_correct'],
        'holdout_total':sum(r['holdout_total'] for r in numeric['models'])+hybrid['model']['holdout_total'],
        'transfer_examples':numeric['transfer_examples']+hybrid['transfer_examples'],
        'active_queries':numeric['active_queries'],'sequential_queries':numeric['sequential_queries'],
        'checks':dict(sorted(CHECKS.items())),'total_checks':sum(CHECKS.values()),
        'quantum_symbolic_composition':True,'quantum_advantage_claim':False,'general_mastery_claim':False,
        'scope':'bounded local active experiments, reusable binary-expression graph and hybrid concept reuse',
        'numeric':numeric,'hybrid':hybrid}
    out=sk.ROOT/'build/genesis/skills-i3-evidence.json';out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print('I3_RESULT '+json.dumps({k:v for k,v in report.items() if k not in ('numeric','hybrid')}),flush=True)
if __name__=='__main__':main()
