#!/usr/bin/env python3
"""I.2: acquire executable symbolic hypotheses and empirical probabilities.
Native XI owns hypothesis search, evaluation and durable learned slots.
The host only transports typed examples, checks independent exams and commits.
"""
import argparse
from contextlib import closing
from functools import lru_cache
import json
import math
from pathlib import Path
import tempfile
import skills_i as sk

A=8950000000000000000
SOURCE=sk.ROOT/'ai/xi/genesis_skills/induce_i2.xi'
LIB=SOURCE.read_text()
MAX_CANDIDATES=42056

@lru_cache(maxsize=1)
def identity():
    return {str(p.relative_to(sk.ROOT)):sk.digest(p.read_bytes()) for p in
        [SOURCE,Path(__file__),Path(sk.__file__),*sk.SOURCES,sk.RT/'reverse_pc',sk.RT/'xi_session']}
def program(body):
    return '#!reverse-pc-machine-v1\nbudget 100000000\n'+body+'\nhalt\n'+LIB
def invoke(s,body):
    events,elapsed=s.execute(program(body))
    return [e['value'] for e in events if e.get('type')=='register'],events,elapsed
def stage(s,rows,training):
    data=[]
    for r in rows:
        data.extend([*r[:4],0,1,-1,2,r[4] if training else 0])
    invoke(s,sk.stage(A,[len(rows)])+sk.stage(A+10000,data))
def check_name(name):
    if not isinstance(name,str) or not sk.NAME.fullmatch(name):raise ValueError('Invalid skill name')
    return name
def dataset(rows,prob=False):
    rows=[sk.row(r,[(-32,32)]*4+[(-1048576,1048576)]) for r in sk.array(rows,4,128)]
    if len({tuple(r[:4]) for r in rows})!=len(rows):raise ValueError('Repeated observation key')
    if prob and any(r[0] not in range(4) or r[4] not in (0,1) for r in rows):
        raise ValueError('Expected context 0..3 and binary outcomes')
    return rows
def schema(db):
    db.execute('CREATE TABLE IF NOT EXISTS genesis_skill_i2_state(id INTEGER PRIMARY KEY CHECK(id=1),snapshot BLOB NOT NULL,sha TEXT NOT NULL,metadata BLOB NOT NULL,meta_sha TEXT NOT NULL,revision INTEGER NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS genesis_skill_i2_receipts(name TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,receipt BLOB NOT NULL,sha TEXT NOT NULL)')
def load(db,path):
    rec=db.execute('SELECT snapshot,sha,metadata,meta_sha,revision FROM genesis_skill_i2_state WHERE id=1').fetchone()
    if rec is None:
        sk.init_snapshot(path)
        return {'identity':identity(),'models':{}},0
    snap,sha,metadata,msha,revision=rec
    if sk.digest(snap)!=sha or sk.digest(metadata)!=msha:raise ValueError('I.2 checkpoint integrity')
    meta=json.loads(metadata)
    if meta['identity']!=identity():raise ValueError('I.2 runtime changed; explicit migration required')
    path.write_bytes(snap)
    return meta,revision
def prediction(s,rows,slot,kind,candidate=False):
    stage(s,rows,False)
    invoke(s,sk.stage(A+8,[slot]))
    entry='i2_probability_predict' if kind=='probability' else ('i2_predict_candidate' if candidate else 'i2_predict')
    values,events,_=invoke(s,'call '+entry)
    if kind=='probability':
        values=[e['value'] for e in events if e.get('name')=='probability']
        if any(not math.isfinite(v) or not 0<=v<=1 for v in values):raise RuntimeError('Invalid learned probability')
    if len(values)!=len(rows):raise RuntimeError('Native prediction count')
    return values
def brier(values,rows):
    return sum((p-r[-1])**2 for p,r in zip(values,rows))/len(rows)
def learn(db_path,lesson):
    if not isinstance(lesson,dict) or set(lesson)!={'name','kind','train','holdout','approved'} or lesson['approved'] is not True:
        raise ValueError('Reviewed local or licensed experience required')
    name=check_name(lesson['name']);kind=lesson['kind']
    if kind not in ('expression','probability'):raise ValueError('Unknown learning kind')
    train=dataset(lesson['train'],kind=='probability');hold=dataset(lesson['holdout'],kind=='probability')
    if {tuple(r[:4]) for r in train}&{tuple(r[:4]) for r in hold}:raise ValueError('Training/exam leakage')
    fp=sk.digest(sk.canonical(lesson))
    with closing(sk.connect(db_path)) as db:
        db.execute('BEGIN IMMEDIATE')
        try:
            schema(db)
            prior=db.execute('SELECT fingerprint,receipt,sha FROM genesis_skill_i2_receipts WHERE name=?',(name,)).fetchone()
            if prior:
                if prior[0]!=fp or sk.digest(prior[1])!=prior[2]:raise ValueError('Name already bound or receipt damaged')
                db.execute('COMMIT');return json.loads(prior[1])
            with tempfile.TemporaryDirectory(prefix='bbyq-i2-') as d:
                path=Path(d)/'base.rvp';out=Path(d)/'candidate.rvp'
                meta,rev=load(db,path)
                slot=sk.integer(len(meta['models'])+1,1,64)
                with sk.XiSession(sk.RT/'xi_session',path) as s:
                    stage(s,train,True);invoke(s,sk.stage(A+8,[slot]))
                    if kind=='expression':
                        v,_,elapsed=invoke(s,'call i2_fit')
                        if len(v)!=2 or not -1<=v[0]<MAX_CANDIDATES or not 1<=v[1]<=MAX_CANDIDATES:raise RuntimeError('Invalid synthesis receipt')
                        code,checked=v
                        if code<0:
                            db.execute('ROLLBACK');return {'status':'out_of_grammar','committed':False,'checked':checked,'revision':rev}
                        got=prediction(s,hold,slot,kind,True)
                        correct=sum(v==r[-1] for v,r in zip(got,hold));cold=sum(r[-1]==0 for r in hold)
                        evidence={'candidate_id':code,'operations':0 if code<8 else 1 if code<584 else 2,
                                  'candidates_checked':checked,'cold_correct':cold,'holdout_correct':correct,
                                  'holdout_total':len(hold),'native_fit_wall_ms':elapsed}
                        passed=correct==len(hold) and cold<correct
                        if passed:invoke(s,sk.stage(A+8,[slot])+'call i2_commit')
                    else:
                        _,_,elapsed=invoke(s,'call i2_probability_fit')
                        got=prediction(s,hold,slot,kind)
                        error=brier(got,hold)
                        evidence={'cold_brier':.25,'holdout_brier':error,'holdout_total':len(hold),'native_fit_wall_ms':elapsed}
                        passed=error<.25
                    if not passed:
                        db.execute('ROLLBACK');return {'status':'holdout_rejected','committed':False,'revision':rev,**evidence}
                    invoke(s,'call i2_clear');s.save(out)
                snap=out.read_bytes()
                # Verify restored native model on the very same reserved inputs.
                with sk.XiSession(sk.RT/'xi_session',out) as s:
                    restored=prediction(s,hold,slot,kind)
                    if restored!=got:raise RuntimeError('Restoration changed learned model')
            meta['models'][name]={'kind':kind,'slot':slot,'lesson_sha256':fp}
            m=sk.canonical(meta)
            result={'status':'learned','committed':True,'name':name,'kind':kind,'slot':slot,
                    'revision':rev+1,'training_examples':len(train),'checkpoint_sha256':sk.digest(snap),
                    'checkpoint_bytes':len(snap),'restart_verified':True,'native_XI':True,**evidence}
            rec=sk.canonical(result)
            db.execute('INSERT OR REPLACE INTO genesis_skill_i2_state VALUES(1,?,?,?,?,?)',(snap,sk.digest(snap),m,sk.digest(m),rev+1))
            db.execute('INSERT INTO genesis_skill_i2_receipts VALUES(?,?,?,?)',(name,fp,rec,sk.digest(rec)))
            db.execute('COMMIT');return result
        except BaseException:
            if db.in_transaction:db.execute('ROLLBACK')
            raise
def predict(db_path,name,rows):
    name=check_name(name);rows=[sk.row(r,[(-32,32)]*4) for r in sk.array(rows,1,128)]
    with closing(sk.connect(db_path)) as db:
        db.execute('BEGIN')
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='genesis_skill_i2_state'").fetchone():
            return {'status':'unknown'}
        with tempfile.TemporaryDirectory(prefix='bbyq-i2-read-') as d:
            path=Path(d)/'snapshot.rvp'
            meta,rev=load(db,path);item=meta['models'].get(name)
            if item is None:return {'status':'unknown','revision':rev}
            if item['kind']=='probability' and any(r[0] not in range(4) for r in rows):raise ValueError('Probability context outside family')
            with sk.XiSession(sk.RT/'xi_session',path) as s:
                values=prediction(s,rows,item['slot'],item['kind'])
            return {'status':'ok','kind':item['kind'],'predictions':values,'revision':rev,'native_XI':True}
def main():
    p=argparse.ArgumentParser();a=p.add_subparsers(dest='command',required=True)
    q=a.add_parser('init');q.add_argument('database')
    q=a.add_parser('learn');q.add_argument('database');q.add_argument('lesson')
    q=a.add_parser('predict');q.add_argument('database');q.add_argument('name');q.add_argument('features')
    args=p.parse_args()
    if args.command=='init':sk.init(args.database);out={'ok':True}
    elif args.command=='learn':out=learn(args.database,json.loads(Path(args.lesson).read_text()))
    else:out=predict(args.database,args.name,json.loads(args.features))
    print(json.dumps(out,ensure_ascii=False,allow_nan=False))
if __name__=='__main__':main()
