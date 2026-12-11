#!/usr/bin/env python3
"""I.3: persistent, active composition of prior native learned skills.
The host validates and transports observations; XI searches the grammar,
chooses experiments, evaluates and stores the learned compositions.
I.2 and I-Q source checkpoints remain independently owned and unchanged.
"""
import argparse
from contextlib import closing
from functools import lru_cache
import json
from pathlib import Path
import tempfile

import skills_i as sk
import skills_i2 as i2
import skills_iq as iq

A=8960000000000000000
SOURCE=sk.ROOT/'ai/xi/genesis_skills/compose_i3.xi'
LIB=SOURCE.read_text()+'\n'+i2.LIB
RAW=12
BANK=32
WIDTH=48
LIMIT=1048576
OPS=['terminal','add','sub','mul','min','max','eq','lt','absdiff','ne']

@lru_cache(maxsize=1)
def identity():
    return {'source':sk.digest(SOURCE.read_bytes()),
            'host':sk.digest(Path(__file__).read_bytes()),
            'i2':i2.identity(),'iq':iq.identity()}
def program(body):
    return '#!reverse-pc-machine-v1\nbudget 100000000\n'+body+'\nhalt\n'+LIB
def invoke(s,body):
    events,elapsed=s.execute(program(body))
    return [e['value'] for e in events if e.get('type')=='register'],elapsed

def table(db,name):
    return db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?",(name,)).fetchone() is not None
def schema(db):
    db.execute('CREATE TABLE IF NOT EXISTS genesis_skill_i3_state(id INTEGER PRIMARY KEY CHECK(id=1),snapshot BLOB NOT NULL,sha TEXT NOT NULL,metadata BLOB NOT NULL,meta_sha TEXT NOT NULL,revision INTEGER NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS genesis_skill_i3_receipts(name TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,receipt BLOB NOT NULL,sha TEXT NOT NULL)')
def load(db,path,domain=None):
    rec=db.execute('SELECT snapshot,sha,metadata,meta_sha,revision FROM genesis_skill_i3_state WHERE id=1').fetchone()
    if rec is None:
        if domain is None:return None,None
        sk.init_snapshot(path)
        return {'identity':identity(),'domain':domain,'library':[]},0
    snap,sha,raw,msha,rev=rec
    if sk.digest(snap)!=sha or sk.digest(raw)!=msha:raise ValueError('I.3 damaged checkpoint')
    meta=json.loads(raw)
    if meta['identity']!=identity():raise ValueError('I.3 source/runtime changed; explicit migration required')
    if domain is not None and meta['domain']!=domain:raise ValueError('Use a separate bank for the other input domain')
    if not isinstance(meta['library'],list) or len(meta['library'])>BANK:raise ValueError('Invalid I.3 library')
    path.write_bytes(snap)
    return meta,rev

def source_records(db,folder,domain):
    """Read verified records in their current original bank; no source writes."""
    sources={}
    i2path=None;i2meta=None
    if table(db,'genesis_skill_i2_state'):
        row=db.execute('SELECT 1 FROM genesis_skill_i2_state WHERE id=1').fetchone()
        if row:
            i2path=folder/'original-i2.rvp'
            i2meta,_=i2.load(db,i2path)
            for name,item in i2meta['models'].items():
                if item['kind']!='expression':continue
                record=db.execute('SELECT fingerprint,receipt,sha FROM genesis_skill_i2_receipts WHERE name=?',(name,)).fetchone()
                if record is None:raise ValueError('Missing I.2 source receipt')
                fp,raw,sha=record
                if sk.digest(raw)!=sha or fp!=item['lesson_sha256']:raise ValueError('Damaged I.2 source provenance')
                receipt=json.loads(raw)
                if not receipt['committed'] or receipt['slot']!=item['slot']:raise ValueError('Unverified I.2 source')
                key='i2:'+name
                sources[key]={'name':key,'kind':'i2','source_name':name,'receipt_sha256':sha,
                    'slot':item['slot'],'expanded_ops':receipt['operations'],'composition_depth':0,
                    'dependencies':[key],'quantum_dependencies':[]}
    if domain=='binary' and table(db,'genesis_skill_iq'):
        for (name,) in db.execute('SELECT name FROM genesis_skill_iq ORDER BY name'):
            record=iq.get(db,name)
            if record is None:raise ValueError('Missing I-Q source')
            fp,snap,meta,receipt=record
            if meta['mode']!='quantum':continue
            if not receipt['committed'] or not receipt['restart_verified']:raise ValueError('Unverified I-Q source')
            sha=sk.digest(sk.canonical(receipt))
            key='iq:'+name
            sources[key]={'name':key,'kind':'iq','source_name':name,'receipt_sha256':sha,
                'checkpoint_sha256':sk.digest(snap),'expanded_ops':0,'composition_depth':0,
                'dependencies':[key],'quantum_dependencies':[key]}
    return sources,i2path

def import_sources(meta,sources,append):
    old={x['name']:x for x in meta['library']}
    if len(old)!=len(meta['library']):raise ValueError('Duplicate library identities')
    for item in meta['library']:
        if item['kind'] in ('i2','iq') and sources.get(item['name'])!=item:
            raise ValueError('A learned dependency changed; explicit migration required')
    if append:
        # All eligible verified source skills, including distractors, are
        # exposed; the task never specifies the correct dependencies.
        for key,item in sorted(sources.items()):
            if key not in old:meta['library'].append(item)
    if len(meta['library'])>BANK:raise ValueError('I.3 laboratory bank capacity exceeded')

def matrix(db,folder,meta,features,sources,i2path):
    """Stage observations and prior model readouts, never a target label."""
    rows=[[*r,0,1,-1,2]+[0]*(WIDTH-RAW) for r in features]
    def put(index,values):
        if len(values)!=len(rows):raise RuntimeError('Source prediction count')
        for row,value in zip(rows,values):
            row[RAW+index]=sk.integer(value,-LIMIT,LIMIT)
    i2entries=[(index,x) for index,x in enumerate(meta['library']) if x['kind']=='i2']
    if i2entries:
        if i2path is None:raise ValueError('Missing I.2 bank')
        with sk.XiSession(sk.RT/'xi_session',i2path) as native:
            for index,item in i2entries:
                values=i2.prediction(native,[r[:4] for r in features],item['slot'],'expression')
                put(index,values)
    for index,item in enumerate(meta['library']):
        if item['kind']!='iq':continue
        _,snap,source_meta,receipt=iq.get(db,item['source_name'])
        p=folder/('iq-source-'+str(index)+'.rvp');p.write_bytes(snap)
        with sk.XiSession(sk.RT/'xi_session',p) as native:
            values,_=iq.predict_native(native,features)
        put(index,values)
    return rows

def stage_matrix(s,rows,library_count,labels=None):
    labels=[] if labels is None else labels
    if not 1<=len(rows)<=128 or not 0<=len(labels)<=len(rows):raise ValueError('Invalid laboratory batch')
    invoke(s,sk.stage(A,[len(rows),len(labels),library_count])+
        sk.stage(A+100000,sk.flatten(rows))+sk.stage(A+6000,labels)+'call i3_materialize')

def feature_row(r,domain):
    bound=(0,1) if domain=='binary' else (-32,32)
    return sk.row(r,[bound]*8)
def observed_row(r,domain):
    bound=(0,1) if domain=='binary' else (-32,32)
    return sk.row(r,[bound]*8+[(-LIMIT,LIMIT)])
def validate(problem,exam):
    if not isinstance(problem,dict) or set(problem)!={'name','domain','initial','pool','max_queries','oracle_id','approved'} or problem['approved'] is not True:
        raise ValueError('Explicitly approved local laboratory required')
    name=i2.check_name(problem['name'])
    domain=problem['domain']
    if domain not in ('numeric','binary'):raise ValueError('Unknown input domain')
    oracle=i2.check_name(problem['oracle_id'])
    initial=[observed_row(r,domain) for r in sk.array(problem['initial'],2,64)]
    pool=[feature_row(r,domain) for r in sk.array(problem['pool'],0,96)]
    hold=[observed_row(r,domain) for r in sk.array(exam,4,128)]
    maximum=sk.integer(problem['max_queries'],0,len(pool))
    if len(initial)+len(pool)>128:raise ValueError('Laboratory batch capacity exceeded')
    keys=[tuple(r[:8]) for r in initial]+[tuple(r) for r in pool]+[tuple(r[:8]) for r in hold]
    if len(set(keys))!=len(keys):raise ValueError('Repeated observation or evaluation leakage')
    return {'name':name,'domain':domain,'initial':initial,'pool':pool,'max_queries':maximum,
        'oracle_id':oracle,'approved':True},hold

def description(meta,descriptor):
    op,left,right=descriptor
    count=RAW+len(meta['library'])
    if op not in range(10) or not 0<=left<count or not 0<=right<count:raise RuntimeError('Native descriptor invalid')
    def term(index):
        if index<8:return {'name':'x'+str(index),'expanded_ops':0,'composition_depth':0,'dependencies':[],'quantum_dependencies':[]}
        if index<RAW:return {'name':str([0,1,-1,2][index-8]),'expanded_ops':0,'composition_depth':0,'dependencies':[],'quantum_dependencies':[]}
        return meta['library'][index-RAW]
    terms=[term(left)] if op==0 else [term(left),term(right)]
    return {'operator':OPS[op],'operands':[x['name'] for x in terms],
        'expanded_ops':int(op!=0)+sum(x['expanded_ops'] for x in terms),
        'composition_depth':int(op!=0)+max(x['composition_depth'] for x in terms),
        'dependencies':sorted({k for x in terms for k in x['dependencies']}),
        'quantum_dependencies':sorted({k for x in terms for k in x['quantum_dependencies']})}

def read_model(s,rows,meta,index):
    stage_matrix(s,rows,len(meta['library']))
    result,_=invoke(s,sk.stage(A+72,[index])+'call i3_read_slot')
    if len(result)!=len(rows):raise RuntimeError('Native prediction count')
    return result

def learn(db_path,problem,observe,exam,strategy='active'):
    """observe(tuple_of_features) must return a verified local outcome.
    It is called ONLY for the experiment selected by XI, not for the whole pool.
    The independent examiner's labels are never delivered to observe or XI.
    """
    if not callable(observe):raise ValueError('Typed experiment callback required')
    if strategy not in ('active','sequential'):raise ValueError('Unknown experiment strategy')
    task,hold=validate(problem,exam)
    name=task['name'];key='i3:'+name
    fp=sk.digest(sk.canonical({'task':task,'exam':hold,'strategy':strategy}))
    with closing(sk.connect(db_path)) as db:
        db.execute('BEGIN IMMEDIATE')
        try:
            schema(db)
            prior=db.execute('SELECT fingerprint,receipt,sha FROM genesis_skill_i3_receipts WHERE name=?',(name,)).fetchone()
            if prior:
                if fp!=prior[0] or sk.digest(prior[1])!=prior[2]:raise ValueError('Task ID already bound or receipt damaged')
                db.execute('COMMIT');return json.loads(prior[1])
            with tempfile.TemporaryDirectory(prefix='bbyq-i3-') as d:
                folder=Path(d);base=folder/'base.rvp';out=folder/'candidate.rvp'
                meta,rev=load(db,base,task['domain'])
                sources,i2path=source_records(db,folder,task['domain'])
                import_sources(meta,sources,True)
                slot=sk.integer(len(meta['library']),0,BANK-1)
                if key in {x['name'] for x in meta['library']}:raise ValueError('Duplicate composition')
                features=[r[:8] for r in task['initial']]+task['pool']
                rows=matrix(db,folder,meta,features,sources,i2path)
                n=len(task['initial'])
                observed=list(range(n));pool=list(range(n,len(rows)))
                labels=[r[-1] for r in task['initial']]
                trace=[];queries=[];wall=0.
                with sk.XiSession(sk.RT/'xi_session',base) as s:
                    while True:
                        stage_matrix(s,[rows[i] for i in observed+pool],slot,labels)
                        result,elapsed=invoke(s,'call i3_fit');wall+=elapsed
                        if len(result)!=5:raise RuntimeError('Native fit shape')
                        count,first,next_row,score,checked=result
                        if not 0<=count<=checked or checked!=RAW+slot+9*(RAW+slot)**2 or not -1<=first<checked:
                            raise RuntimeError('Native hypothesis-space receipt')
                        if count==0:
                            if first!=-1 or next_row!=-1:raise RuntimeError('Native contradiction receipt')
                        elif first<0 or (next_row!=-1 and not len(observed)<=next_row<len(rows)):
                            raise RuntimeError('Native experiment index')
                        trace.append({'observations':len(observed),'compatible':count,'candidate':first,
                                      'next_row':next_row,'separation':score,'checked':checked})
                        if count==0:
                            status='out_of_grammar';break
                        if next_row==-1:
                            status='candidate';break
                        if len(queries)>=task['max_queries']:
                            status='insufficient_experiment_budget';break
                        idx=0 if strategy=='sequential' else next_row-len(observed)
                        row_index=pool.pop(idx)
                        # Only this selected raw input is sent to the environment.
                        label=sk.integer(observe(tuple(features[row_index])),-LIMIT,LIMIT)
                        observed.append(row_index);labels.append(label)
                        queries.append({'input':features[row_index],'observed':label,
                            'pool_original_index':row_index-n,'native_separation':score})
                    evidence={'name':name,'strategy':strategy,'initial_observations':n,
                        'queries':queries,'query_count':len(queries),'hypothesis_trace':trace,
                        'native_search_wall_ms':wall,'available_prior_skills':slot,
                        'revision':rev,'native_XI':True}
                    if status!='candidate':
                        db.execute('ROLLBACK');return {'status':status,'committed':False,**evidence}
                    descriptor,_=invoke(s,'call i3_describe')
                    if len(descriptor)!=3:raise RuntimeError('Native description shape')
                    learned=description(meta,descriptor)
                    # Now materialize the independent exam. No labels staged.
                    test_rows=matrix(db,folder,meta,[r[:8] for r in hold],sources,i2path)
                    stage_matrix(s,test_rows,slot)
                    got,_=invoke(s,'call i3_predict_candidate')
                    if len(got)!=len(hold):raise RuntimeError('Native exam shape')
                    correct=sum(v==r[-1] for v,r in zip(got,hold));cold=sum(r[-1]==0 for r in hold)
                    evidence.update(learned,holdout_correct=correct,holdout_total=len(hold),cold_correct=cold,
                                    pool_consensus=True)
                    if correct!=len(hold) or correct<=cold:
                        db.execute('ROLLBACK');return {'status':'holdout_rejected','committed':False,**evidence}
                    invoke(s,'call i3_commit\ncall i3_clear');s.save(out)
                snap=out.read_bytes()
                meta['library'].append({'name':key,'kind':'i3','descriptor':descriptor,**learned})
                # Same actual snapshot, new native session. Verify program DAG,
                # not a Python cache of exam answers.
                with sk.XiSession(sk.RT/'xi_session',out) as s:
                    expanded_rows=[row[:] for row in test_rows]
                    if read_model(s,expanded_rows,meta,slot)!=got:raise RuntimeError('Composition restore mismatch')
            evidence.update(revision=rev+1,checkpoint_sha256=sk.digest(snap),checkpoint_bytes=len(snap),
                            restart_verified=True,slot=slot)
            receipt={'status':'learned','committed':True,**evidence}
            m=sk.canonical(meta);rec=sk.canonical(receipt)
            db.execute('INSERT OR REPLACE INTO genesis_skill_i3_state VALUES(1,?,?,?,?,?)',(snap,sk.digest(snap),m,sk.digest(m),rev+1))
            db.execute('INSERT INTO genesis_skill_i3_receipts VALUES(?,?,?,?)',(name,fp,rec,sk.digest(rec)))
            db.execute('COMMIT');return receipt
        except BaseException:
            if db.in_transaction:db.execute('ROLLBACK')
            raise

def predict(db_path,name,features):
    name=i2.check_name(name);key='i3:'+name
    with closing(sk.connect(db_path)) as db:
        db.execute('BEGIN')
        if not table(db,'genesis_skill_i3_state'):return {'status':'unknown'}
        with tempfile.TemporaryDirectory(prefix='bbyq-i3-read-') as d:
            folder=Path(d);base=folder/'snapshot.rvp'
            meta,rev=load(db,base)
            if meta is None:return {'status':'unknown'}
            index=next((i for i,x in enumerate(meta['library']) if x['name']==key),None)
            if index is None:return {'status':'unknown','revision':rev}
            rows=[feature_row(r,meta['domain']) for r in sk.array(features,1,128)]
            sources,i2path=source_records(db,folder,meta['domain'])
            import_sources(meta,sources,False)
            data=matrix(db,folder,meta,rows,sources,i2path)
            with sk.XiSession(sk.RT/'xi_session',base) as s:
                result=read_model(s,data,meta,index)
            return {'status':'ok','predictions':result,'revision':rev,'native_XI':True,
                    'model':meta['library'][index]}
def learn_table(db_path,raw):
    # Local authorized lookup environment. It keeps pool labels out of the
    # learner's problem record and only returns selected experiment outcomes.
    if not isinstance(raw,dict) or set(raw)!={'problem','experiments','holdout'}:raise ValueError('Invalid laboratory package')
    problem=dict(raw['problem'])
    domain=problem.get('domain')
    if domain not in ('numeric','binary'):raise ValueError('Unknown domain')
    experiments=[observed_row(r,domain) for r in sk.array(raw['experiments'],0,96)]
    outcomes={tuple(r[:8]):r[-1] for r in experiments}
    if len(outcomes)!=len(experiments):raise ValueError('Duplicate experiment input')
    if {tuple(r) for r in problem['pool']}!=set(outcomes):raise ValueError('Experiment pool mismatch')
    # Bind all offered environment outcomes to provenance in the replay ID.
    problem['oracle_id']=sk.digest(sk.canonical({'id':problem['oracle_id'],'outcomes':experiments}))
    return learn(db_path,problem,lambda row:outcomes[row],raw['holdout'])

def main():
    parser=argparse.ArgumentParser();sub=parser.add_subparsers(dest='command',required=True)
    p=sub.add_parser('init');p.add_argument('database')
    p=sub.add_parser('learn');p.add_argument('database');p.add_argument('package')
    p=sub.add_parser('predict');p.add_argument('database');p.add_argument('name');p.add_argument('features')
    a=parser.parse_args()
    if a.command=='init':sk.init(a.database);out={'ok':True}
    elif a.command=='learn':out=learn_table(a.database,json.loads(Path(a.package).read_text()))
    else:out=predict(a.database,a.name,json.loads(a.features))
    print(json.dumps(out,ensure_ascii=False,allow_nan=False))
if __name__=='__main__':main()
