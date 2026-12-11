#!/usr/bin/env python3
"""Skills I-Q: acquire concepts with native seeded variational learning.
Same database as Skills I; separate experimental RVPC2 bank per concept.
Python transports data and checks reserved evidence. No host-side model.
"""
from contextlib import closing
from functools import lru_cache
import argparse
import json
import math
from pathlib import Path
import sqlite3
import struct
import tempfile
import skills_i as sk

A=8900000000000000000
SOURCE=sk.ROOT/'ai/xi/genesis_skills/quantum_i.xi'
LIB=SOURCE.read_text()
EPOCHS=16
def program(body):
    return '#!reverse-pc-machine-v1\nbudget 100000000\n'+body+'\nhalt\n'+LIB
def invoke(s,body):
    events,elapsed=s.execute(program(body))
    return [e['value'] for e in events if e.get('type')=='register'],events,elapsed
@lru_cache(maxsize=1)
def identity():
    files=[SOURCE,Path(__file__),Path(sk.__file__),*sk.SOURCES,sk.RT/'reverse_pc',sk.RT/'xi_session']
    return {str(p.relative_to(sk.ROOT)):sk.digest(p.read_bytes()) for p in files}
def stage(s,rows,training):
    rows=sk.array(rows,1,128)
    encoded=[]
    for r in rows:
        if training:
            r=sk.row(r,[(0,1)]*9)
            encoded.extend([*r[:8],2*r[8]-1])
        else:
            # Never stage the reserved labels during inference.
            encoded.extend([*sk.row(r,[(0,1)]*8),0])
    invoke(s,sk.stage(A+24,[len(rows)])+sk.stage(A+10000,encoded))
def predict_native(s,features):
    stage(s,features,False)
    out,events,_=invoke(s,'call iq_predict')
    scores=[e['value'] for e in events if e.get('name')=='score']
    if len(out)!=len(features) or len(scores)!=len(out) or any(x not in (0,1) for x in out) or any(not math.isfinite(x) for x in scores):
        raise RuntimeError('Invalid native prediction')
    return out,scores
def params(s):
    _,events,_=invoke(s,f'mem_materialize {A+1000} 8\nmem_materialize {A+1016} 32\nmem_materialize {A+1100} 64')
    raw=b''.join(bytes.fromhex(e['hex']) for e in events if e.get('type')=='memory_materialization')
    v=list(struct.unpack('<13d',raw))
    if any(not math.isfinite(x) for x in v):raise RuntimeError('Invalid learned parameters')
    return v
def exam(s,rows):
    out,scores=predict_native(s,[r[:8] for r in rows])
    class_counts=[sum(r[-1]==k for r in rows) for k in (0,1)]
    class_correct=[sum(r[-1]==k and got==k for r,got in zip(rows,out)) for k in (0,1)]
    return {'correct':sum(class_correct),'total':len(rows),'class_correct':class_correct,'class_counts':class_counts}
def schema(db):
    db.execute('CREATE TABLE IF NOT EXISTS genesis_skill_iq(name TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, snapshot BLOB NOT NULL, sha TEXT NOT NULL, metadata BLOB NOT NULL, meta_sha TEXT NOT NULL, receipt BLOB NOT NULL, receipt_sha TEXT NOT NULL)')
def get(db,name):
    if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='genesis_skill_iq'").fetchone():return None
    row=db.execute('SELECT fingerprint,snapshot,sha,metadata,meta_sha,receipt,receipt_sha FROM genesis_skill_iq WHERE name=?',(name,)).fetchone()
    if row is None:return None
    fp,snap,sha,metadata,msha,receipt,rsha=row
    if sk.digest(snap)!=sha or sk.digest(metadata)!=msha or sk.digest(receipt)!=rsha:raise ValueError('Corrupt IQ state')
    meta=json.loads(metadata)
    if meta['identity']!=identity():raise ValueError('IQ runtime or source changed; explicit migration required')
    return fp,snap,meta,json.loads(receipt)
def name_ok(name):
    if not isinstance(name,str) or not sk.NAME.fullmatch(name):raise ValueError('Invalid concept name')
    return name
def learn(db_path,lesson,mode='quantum'):
    if not isinstance(lesson,dict) or set(lesson)!={'name','seed','train','holdout','approved'} or lesson['approved'] is not True:
        raise ValueError('Explicit approved local or licensed lesson required')
    name=name_ok(lesson['name']);seed=sk.integer(lesson['seed'],0,2147483647)
    if mode not in ('analytic','quantum'):raise ValueError('Invalid mode')
    train=sk.dataset(lesson['train']);hold=sk.dataset(lesson['holdout'])
    if {tuple(r[:8]) for r in train}&{tuple(r[:8]) for r in hold}:raise ValueError('Holdout leakage')
    fp=sk.digest(sk.canonical({'lesson':lesson,'mode':mode,'epochs':EPOCHS}))
    with closing(sk.connect(db_path)) as db:
        db.execute('BEGIN IMMEDIATE')
        try:
            schema(db);prior=get(db,name)
            if prior:
                if prior[0]!=fp:raise ValueError('Concept already bound to another lesson')
                db.execute('COMMIT');return prior[-1]
            with tempfile.TemporaryDirectory(prefix='bbyq-iq-') as d:
                path=Path(d)/'blank.rvp';candidate=Path(d)/'trained.rvp';sk.init_snapshot(path)
                with sk.XiSession(sk.RT/'xi_session',path) as s:
                    invoke(s,sk.stage(A,[seed,int(mode=='quantum')]))
                    cold=exam(s,hold)
                    assert params(s)==[0.0]*13
                    stage(s,train,True)
                    history=[];wall=0.
                    for i in range(EPOCHS):
                        v,_,elapsed=invoke(s,'call iq_epoch');wall+=elapsed
                        if len(v)!=3:raise RuntimeError('Invalid epoch receipt')
                        errors,updates,expanded=v
                        history.append({'epoch':i+1,'training_preupdate_errors':errors,'updates':updates,'expanded':expanded})
                    final=exam(s,hold);weights=params(s)
                    metrics=s.metrics()
                    # Reject insufficient transfer and a failure to learn beyond
                    # the zero-parameter baseline. Heldout never updates weights.
                    passed=(final['correct']>=math.ceil(.95*final['total']) and
                            all(a>=math.ceil(.9*b) for a,b in zip(final['class_correct'],final['class_counts'])) and
                            final['correct']>cold['correct'] and history[-1]['updates']>0 and any(weights))
                    receipt={'name':name,'mode':mode,'status':'learned' if passed else 'rejected',
                        'committed':passed,'cold':cold,'holdout':final,'epochs':EPOCHS,
                        'training_examples':len(train),'training_presentations':len(train)*EPOCHS,
                        'history':history,'weights':weights,'native_training_wall_ms':wall,
                        'runtime_metrics':metrics,'seed':seed,'native_XI':True,
                        'active_parameters':13 if history[-1]['expanded'] else 5,
                        'learned_parameters':9 if history[-1]['expanded'] else 5,
                        'quantum_advantage_claim':False}
                    if not passed:
                        db.execute('ROLLBACK');return receipt
                    invoke(s,'call iq_clear');s.save(candidate)
                snap=candidate.read_bytes()
                # Check restoration of the actual learned bank, not a cached answer.
                with sk.XiSession(sk.RT/'xi_session',candidate) as s:
                    if params(s)!=weights or exam(s,hold)!=final:raise RuntimeError('IQ restart mismatch')
            receipt['checkpoint_sha256']=sk.digest(snap);receipt['checkpoint_bytes']=len(snap)
            receipt['restart_verified']=True
            meta=sk.canonical({'identity':identity(),'mode':mode})
            rec=sk.canonical(receipt)
            db.execute('INSERT INTO genesis_skill_iq VALUES(?,?,?,?,?,?,?,?)',(name,fp,snap,sk.digest(snap),meta,sk.digest(meta),rec,sk.digest(rec)))
            db.execute('COMMIT');return receipt
        except BaseException:
            if db.in_transaction:db.execute('ROLLBACK')
            raise
def predict(db_path,name,features,policy=None):
    name=name_ok(name)
    features=[sk.row(r,[(0,1)]*8) for r in sk.array(features,1,128)]
    with closing(sk.connect(db_path)) as db:
        db.execute('BEGIN');record=get(db,name)
        if record is None:return {'status':'unknown'}
        _,snap,meta,receipt=record
        with tempfile.TemporaryDirectory(prefix='bbyq-iq-read-') as d:
            p=Path(d)/'state.rvp';p.write_bytes(snap)
            with sk.XiSession(sk.RT/'xi_session',p) as s:
                out,scores=predict_native(s,features)
                result={'status':'ok','predictions':out,'scores':scores,'mode':meta['mode'],'native_XI':True}
                if policy is not None:
                    if len(out)!=1 or not isinstance(policy,dict) or set(policy)!={'nodes','edges','start','goal','risk_edge'}:
                        raise ValueError('Expected one input and typed composition policy')
                    risk=sk.integer(policy['risk_edge'],0,len(sk.array(policy['edges'],1,64))-1)
                    native=sk.Native(s)
                    logic=native.logic([1] if out[0] else [],[[1,0,2]],2)
                    plan=native.plan(policy['nodes'],policy['edges'],policy['start'],policy['goal'],risk if logic['status']=='true' else -1)
                    result.update(inference=logic,plan=plan,policy='exclude edge on learned positive concept')
                return result
def main():
    p=argparse.ArgumentParser();sub=p.add_subparsers(dest='command',required=True)
    a=sub.add_parser('learn');a.add_argument('database');a.add_argument('lesson');a.add_argument('--mode',choices=['quantum','analytic'],default='quantum')
    a=sub.add_parser('predict');a.add_argument('database');a.add_argument('name');a.add_argument('features');a.add_argument('--policy')
    x=p.parse_args()
    if x.command=='learn':out=learn(x.database,json.loads(Path(x.lesson).read_text()),x.mode)
    else:out=predict(x.database,x.name,json.loads(x.features),json.loads(Path(x.policy).read_text()) if x.policy else None)
    print(json.dumps(out,ensure_ascii=False,allow_nan=False))
if __name__=='__main__':main()
