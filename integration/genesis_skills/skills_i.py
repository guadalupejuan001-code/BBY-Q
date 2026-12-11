#!/usr/bin/env python3
"""BBY Q Skills I.1: typed cognitive laboratory on native XI.
Python validates/encodes inputs and persists authenticated RVPC2 state.
The reasoning kernels and concept induction execute in XI, not Python.
"""
import argparse
from contextlib import closing
from functools import lru_cache
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[2]
RT=ROOT/'deps/reverse-pc/build'
sys.path.insert(0,str(ROOT/'deps/reverse-pc/scripts'))
from xi_session_client import XiSession

A=8800000000000000000
SOURCES=[ROOT/'ai/xi/genesis_skills/cognitive_i.xi',ROOT/'ai/xi/genesis_skills/temporal_sequence.xi']
LIB='\n'.join(p.read_text() for p in SOURCES)
NAME=re.compile(r'[A-Za-z0-9_-]{1,80}\Z')
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False).encode()
def digest(x):return hashlib.sha256(x).hexdigest()
@lru_cache(maxsize=1)
def identity():return {str(p.relative_to(ROOT)):digest(p.read_bytes()) for p in [*SOURCES,Path(__file__),RT/'reverse_pc',RT/'xi_session']}
def stage(address,values):return ''.join(f'store64 {address+i*8} {v}\n' for i,v in enumerate(values))
def fstage(address,values):return ''.join(f'fstore {address+i*8} {float(v):.17g}\n' for i,v in enumerate(values))
def flatten(rows):return [v for row in rows for v in row]
def integer(x,lo,hi):
    if type(x) is not int or not lo<=x<=hi:raise ValueError(f'Expected integer in [{lo},{hi}]')
    return x
def numeric(x,lo,hi):
    if type(x) not in (int,float) or not math.isfinite(x) or not lo<=x<=hi:raise ValueError('Invalid numeric input')
    return float(x)
def array(x,lo,hi):
    if not isinstance(x,list) or not lo<=len(x)<=hi:raise ValueError('Invalid array length')
    return x
def row(x,limits):
    array(x,len(limits),len(limits))
    return [integer(v,*bounds) for v,bounds in zip(x,limits)]
def native_program(body):
    return '#!reverse-pc-machine-v1\nbudget 100000000\n'+body+'\nhalt\n'+LIB
def init_snapshot(path):
    subprocess.run([str(RT/'reverse_pc'),'init',str(path)],check=True,capture_output=True,timeout=20)
class Native:
    def __init__(self,session):self.s=session
    def invoke(self,body):
        events,_=self.s.execute(native_program(body))
        regs=[e['value'] for e in events if e.get('type')=='register']
        return regs,events
    def ints(self,body):return self.invoke(body)[0]
    def logic(self,facts,rules,query):
        integer(query,1,32)
        flags=[0]*65
        for v in array(facts,0,64):flags[integer(v,1,64)]=1
        rules=[row(r,[(1,64),(0,64),(1,64)]) for r in array(rules,0,64)]
        out=self.ints(stage(A,[len(rules),query])+stage(A+1000,flags)+stage(A+2000,flatten(rules))+'call sk_logic')
        if len(out)!=2 or out[0] not in range(4):raise RuntimeError('Native logic result')
        return {'status':['unknown','true','false','contradiction'][out[0]],'derived':out[1]}
    def bayes(self,prior,likelihoods):
        prior=numeric(prior,0,1)
        values=[]
        for p in array(likelihoods,0,64):
            array(p,2,2);values.extend(numeric(x,0,1) for x in p)
        out,events=self.invoke(stage(A,[len(likelihoods)])+fstage(A+8,[prior])+fstage(A+10000,values)+'call sk_bayes')
        if out==[0]:return {'status':'impossible_evidence','posterior':None}
        if out!=[1]:raise RuntimeError('Native probability result')
        return {'status':'ok','posterior':next(e['value'] for e in events if e.get('name')=='posterior')}
    def effect(self,paired,observations):
        if type(paired) is not bool:raise ValueError('Explicit intervention design flag required')
        obs=[row(r,[(-1000000,1000000)]*2) for r in array(observations,1,128)]
        out,events=self.invoke(stage(A,[len(obs),int(paired)])+stage(A+10000,flatten(obs))+'call sk_effect')
        if out==[0]:return {'status':'insufficient_causal_design','mean_effect':None}
        if out!=[1]:raise RuntimeError('Native intervention result')
        return {'status':'paired_intervention_estimate','mean_effect':next(e['value'] for e in events if e.get('name')=='mean_effect')}
    def spatial(self,turns,point,translation):
        integer(turns,0,3)
        xy=row(point,[(-1000000,1000000)]*2)
        shift=row(translation,[(-1000000,1000000)]*2)
        out=self.ints(stage(A,[turns,*xy,*shift])+'call sk_spatial')
        if len(out)!=2:raise RuntimeError('Native spatial result')
        return {'point':out}
    def plan(self,nodes,edges,start,goal,banned=-1):
        integer(nodes,1,16);integer(start,0,nodes-1);integer(goal,0,nodes-1)
        edges=[row(e,[(0,nodes-1),(0,nodes-1),(1,1000000)]) for e in array(edges,0,64)]
        integer(banned,-1,len(edges)-1)
        if len({(e[0],e[1]) for e in edges})!=len(edges):raise ValueError('Use one edge per ordered pair')
        out=self.ints(stage(A,[nodes,len(edges),start,goal,banned])+stage(A+10000,flatten(edges))+'call sk_plan')
        if out==[-1]:return {'status':'unreachable','cost':None,'path':[]}
        if not 2<=len(out)<=nodes+1 or out[0]<0:raise RuntimeError('Native graph result')
        return {'status':'ok','cost':out[0],'path':list(reversed(out[1:]))}
    def temporal(self,durations,edges):
        times=[integer(v,0,1000000) for v in array(durations,1,16)]
        n=len(times);links=[row(e,[(0,n-1)]*2) for e in array(edges,0,64)]
        if len({tuple(e) for e in links})!=len(links):raise ValueError('Duplicate precedence')
        out=self.ints(stage(A,[n,len(links)])+stage(A+10000,times)+stage(A+11000,flatten(links))+'call sk_temporal')
        if out==[0]:return {'status':'cycle','schedule':[]}
        if len(out)!=1+2*n or out[0]!=1:raise RuntimeError('Native schedule result')
        return {'status':'ok','schedule':[[out[i],out[i+1]] for i in range(1,len(out),2)]}
    def simulate(self,matrix,bias,initial,steps):
        n=len(array(initial,1,4));integer(steps,0,8)
        initial=row(initial,[(-1000,1000)]*n);bias=row(bias,[(-1000,1000)]*n)
        matrix=[row(r,[(-2,2)]*n) for r in array(matrix,n,n)]
        out=self.ints(stage(A,[n,steps])+stage(A+10000,flatten(matrix))+stage(A+11000,bias)+stage(A+12000,initial)+'call sk_simulate')
        if len(out)!=n:raise RuntimeError('Native simulation result')
        return {'state':out}
    def attention(self,items,budget):
        integer(budget,0,64)
        rows=[row(r,[(1,64),(0,100),(0,100)]) for r in array(items,0,16)]
        out=self.ints(stage(A,[len(rows),budget])+stage(A+10000,flatten(rows))+'call sk_attention')
        if len(out)!=2 or not 0<=out[1]<2**len(rows):raise RuntimeError('Native attention result')
        return {'value':out[0],'selected':[i for i in range(len(rows)) if out[1]&(1<<i)]}
    def perception(self,pixels):
        values=row(pixels,[(0,1)]*64)
        out=self.ints(stage(A+10000,values)+'call sk_perception')
        if len(out)!=6 or out[-1] not in (0,1,2):raise RuntimeError('Native perception result')
        return {'count':out[0],'bbox':out[1:5],'class':['empty','filled_rectangle','other'][out[-1]]}
    def sequence(self,values):
        values=[integer(x,-1000000,1000000) for x in array(values,4,64)]
        out=self.ints(stage(A,[len(values)])+stage(A+10000,values)+'call sk_sequence')
        if out==[-1]:return {'status':'out_of_family','degree':None,'next':None}
        if len(out)!=2 or out[0] not in range(3):raise RuntimeError('Native sequence result')
        return {'status':'hypothesis','degree':out[0],'next':out[1]}
    def fit_concept(self,train,slot):
        out=self.ints(stage(A,[len(train),slot])+stage(A+10000,flatten(train))+'call sk_concept_fit')
        if len(out)!=3 or not 0<=out[0]<=36:raise RuntimeError('Native concept fit')
        if out[0]==1 and not 0<=out[1]<=out[2]<8:raise RuntimeError('Native concept parameters')
        return out
    def predict_concept(self,values,slot=None):
        values=row(values,[(0,1)]*8)
        body=stage(A+20000,values)
        if slot is None:body+='call sk_concept_candidate'
        else:body=stage(A+8,[integer(slot,1,32)])+body+'call sk_concept_query'
        out=self.ints(body)
        if out not in ([0],[1]):raise RuntimeError('Native concept prediction')
        return out[0]
    def commit_concept(self,slot):
        self.ints(stage(A+8,[integer(slot,1,32)])+'call sk_concept_commit\ncall sk_concept_clear')

OPERATIONS={'logic','bayes','effect','spatial','plan','temporal','simulate','attention','perception','sequence'}
def task(raw):
    if not isinstance(raw,dict) or set(raw)!={'operation','arguments'} or raw['operation'] not in OPERATIONS or not isinstance(raw['arguments'],dict):
        raise ValueError('Unknown typed skill task')
    with tempfile.TemporaryDirectory(prefix='bbyq-skill-i-') as d:
        path=Path(d)/'blank.rvp';init_snapshot(path)
        with XiSession(RT/'xi_session',path) as s:
            return {'operation':raw['operation'],'native_XI':True,'result':getattr(Native(s),raw['operation'])(**raw['arguments'])}

def connect(path):
    if not Path(path).is_file():raise ValueError('Initialize an explicit local skill lab first')
    db=sqlite3.connect(path,timeout=60,isolation_level=None)
    db.execute('PRAGMA synchronous=FULL')
    return db
def schema(db):
    db.execute('CREATE TABLE IF NOT EXISTS genesis_skill_i_state(id INTEGER PRIMARY KEY CHECK(id=1),snapshot BLOB NOT NULL,sha TEXT NOT NULL,metadata BLOB NOT NULL,meta_sha TEXT NOT NULL,revision INTEGER NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS genesis_skill_i_receipts(name TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,receipt BLOB NOT NULL,sha TEXT NOT NULL)')
def init(path):
    fd=os.open(path,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600);os.close(fd)
    with closing(connect(path)) as db:schema(db)
def load(db,path):
    rec=db.execute('SELECT snapshot,sha,metadata,meta_sha,revision FROM genesis_skill_i_state WHERE id=1').fetchone()
    if rec is None:
        init_snapshot(path)
        return {'identity':identity(),'concepts':{}},0
    snap,sha,meta,msha,rev=rec
    if digest(snap)!=sha or digest(meta)!=msha:raise ValueError('Damaged cognitive checkpoint')
    meta=json.loads(meta)
    if meta['identity']!=identity():raise ValueError('Native source/runtime changed; explicit migration required')
    path.write_bytes(snap)
    return meta,rev
def dataset(value):
    rows=[row(r,[(0,1)]*9) for r in array(value,8,128)]
    if len({tuple(r[:8]) for r in rows})!=len(rows):raise ValueError('Duplicate observations')
    if min(sum(r[-1] for r in rows),sum(1-r[-1] for r in rows))<2:raise ValueError('Require both labels with at least two examples')
    return rows
def learn(db_path,lesson):
    if not isinstance(lesson,dict) or set(lesson)!={'name','train','holdout','approved'} or lesson['approved'] is not True:
        raise ValueError('Explicitly reviewed local/authorized corpus required')
    name=lesson['name']
    if not isinstance(name,str) or not NAME.fullmatch(name):raise ValueError('Invalid concept name')
    train=dataset(lesson['train']);hold=dataset(lesson['holdout'])
    if {tuple(r[:8]) for r in train}&{tuple(r[:8]) for r in hold}:raise ValueError('Holdout leakage')
    fp=digest(canonical(lesson))
    with closing(connect(db_path)) as db:
        db.execute('BEGIN IMMEDIATE')
        try:
            schema(db)
            prior=db.execute('SELECT fingerprint,receipt,sha FROM genesis_skill_i_receipts WHERE name=?',(name,)).fetchone()
            if prior:
                if fp!=prior[0] or digest(prior[1])!=prior[2]:raise ValueError('Concept name already bound or damaged receipt')
                db.execute('COMMIT');return json.loads(prior[1])
            with tempfile.TemporaryDirectory(prefix='bbyq-concept-') as folder:
                path=Path(folder)/'base.rvp';output=Path(folder)/'candidate.rvp'
                meta,rev=load(db,path)
                slot=len(meta['concepts'])+1
                integer(slot,1,32)
                with XiSession(RT/'xi_session',path) as s:
                    native=Native(s)
                    count,i,j=native.fit_concept(train,slot)
                    if count!=1:
                        db.execute('ROLLBACK')
                        return {'status':'ambiguous_or_out_of_family','compatible':count,'revision':rev,'committed':False}
                    # Independent exam labels are only inspected by verifier.
                    predictions=[native.predict_concept(r[:8]) for r in hold]
                    correct=sum(v==r[-1] for v,r in zip(predictions,hold))
                    if correct!=len(hold):
                        db.execute('ROLLBACK')
                        return {'status':'holdout_rejected','correct':correct,'total':len(hold),'revision':rev,'committed':False}
                    native.commit_concept(slot)
                    s.save(output)
                snap=output.read_bytes()
            meta['concepts'][name]={'slot':slot,'features':[i,j],'lesson_sha256':fp}
            m=canonical(meta)
            result={'status':'learned','committed':True,'revision':rev+1,'name':name,'slot':slot,
                    'features':[i,j],'training_examples':len(train),'holdout_correct':correct,'holdout_total':len(hold),
                    'checkpoint_sha256':digest(snap),'native_XI':True}
            receipt=canonical(result)
            db.execute('INSERT OR REPLACE INTO genesis_skill_i_state VALUES(1,?,?,?,?,?)',(snap,digest(snap),m,digest(m),rev+1))
            db.execute('INSERT INTO genesis_skill_i_receipts VALUES(?,?,?,?)',(name,fp,receipt,digest(receipt)))
            db.execute('COMMIT');return result
        except BaseException:
            if db.in_transaction:db.execute('ROLLBACK')
            raise

def with_concept(db_path,name,values,action=None):
    if not isinstance(name,str) or not NAME.fullmatch(name):raise ValueError('Invalid concept name')
    with closing(connect(db_path)) as db:
        db.execute('BEGIN')
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='genesis_skill_i_state'").fetchone():
            return {'status':'unknown','prediction':None}
        with tempfile.TemporaryDirectory(prefix='bbyq-skill-read-') as d:
            path=Path(d)/'snapshot.rvp'
            meta,rev=load(db,path);item=meta['concepts'].get(name)
            if item is None:return {'status':'unknown','prediction':None,'revision':rev}
            with XiSession(RT/'xi_session',path) as s:
                native=Native(s);prediction=native.predict_concept(values,item['slot'])
                result={'status':'ok','prediction':prediction,'revision':rev,'native_XI':True}
                if action is not None:
                    # Explicit user-supplied policy: if learned concept holds, derive
                    # risk fact then exclude the designated edge. All inference,
                    # scoring and route search run in XI; host is typed wiring.
                    if not isinstance(action,dict) or set(action)!={'nodes','edges','start','goal','risk_edge'}:raise ValueError('Invalid composition policy')
                    risk=integer(action['risk_edge'],0,len(array(action['edges'],1,64))-1)
                    logic=native.logic([1] if prediction else [],[[1,0,2]],2)
                    plan=native.plan(action['nodes'],action['edges'],action['start'],action['goal'],risk if logic['status']=='true' else -1)
                    result.update(policy='exclude edge on positive risk concept',inference=logic,plan=plan)
                return result

def main():
    p=argparse.ArgumentParser();sub=p.add_subparsers(dest='command',required=True)
    a=sub.add_parser('init');a.add_argument('database')
    a=sub.add_parser('run');a.add_argument('task')
    a=sub.add_parser('learn');a.add_argument('database');a.add_argument('lesson')
    a=sub.add_parser('predict');a.add_argument('database');a.add_argument('name');a.add_argument('features')
    a=sub.add_parser('compose');a.add_argument('database');a.add_argument('name');a.add_argument('features');a.add_argument('policy')
    x=p.parse_args()
    if x.command=='init':init(x.database);out={'ok':True}
    elif x.command=='run':out=task(json.loads(Path(x.task).read_text()))
    elif x.command=='learn':out=learn(x.database,json.loads(Path(x.lesson).read_text()))
    else:out=with_concept(x.database,x.name,json.loads(x.features),json.loads(Path(x.policy).read_text()) if x.command=='compose' else None)
    print(json.dumps(out,ensure_ascii=False,allow_nan=False))
if __name__=='__main__':main()
