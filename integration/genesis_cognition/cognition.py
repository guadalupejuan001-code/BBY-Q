#!/usr/bin/env python3
"""C0: typed Linux cognitive laboratory. Native XI proposes and selects.
Host performs bounded data transport, code lowering and independent tests.
No arbitrary shell execution, teacher command replay, or external model.
"""
import argparse
from contextlib import closing
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[2]
RT=ROOT/'deps/reverse-pc/build'
sys.path.insert(0,str(ROOT/'deps/reverse-pc/scripts'))
from xi_session_client import XiSession
A=8700000000000000000
SOURCE=ROOT/'ai/xi/genesis_cognition/cognition.xi'
FAMILY={1:('suma','(a+b)'),2:('diferencia','(a-b)'),3:('producto','(a*b)'),
        4:('distancia','(a>=b?a-b:b-a)'),5:('mínimo','(a<=b?a:b)'),
        6:('máximo','(a>=b?a:b)'),7:('suma de cuadrados','(a*a+b*b)')}
ID=re.compile(r'[A-Za-z0-9_-]{1,80}\Z')

def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
def digest(x):return hashlib.sha256(x).hexdigest()
def identity():
    return {p.name:digest(p.read_bytes()) for p in (SOURCE,Path(__file__),RT/'reverse_pc',RT/'xi_session')}
def program(body):
    return '#!reverse-pc-machine-v1\nbudget 100000000\n'+body+'\nhalt\n'+SOURCE.read_text()
def execute(s,body):
    return [e['value'] for e in s.execute(program(body))[0] if e.get('type')=='register']
def stage(address,values):
    return ''.join(f'store64 {address+i*8} {v}\n' for i,v in enumerate(values))
def fields(s,offsets):
    out=execute(s,''.join(f'load64 r0 {A+i}\nprint r0\n' for i in offsets))
    if len(out)!=len(offsets):raise RuntimeError('Native result shape')
    return out
def counters(s):
    p=fields(s,[1000+8*i for i in range(1,8)]+[1100+8*i for i in range(1,8)])
    return {str(i):{'verified':p[i-1],'failed':p[i+6]} for i in range(1,8)}
def fit(s,observed,pool):
    execute(s,stage(A,[len(observed),len(pool)])+
            stage(A+10000,[v for row in observed for v in row])+
            stage(A+20000,[v for row in pool for v in row[:2]])+
            'call c_fit\ncall c_suggest')
    count,under,family,k,b,score,index,pred=fields(s,range(16,80,8))
    if not 0<=count<=7 or not 0<=under<=7 or count+under>7 or not -1<=index<len(pool):
        raise RuntimeError('Invalid native result')
    hypothesis=None
    if count:
        if family not in FAMILY or not -16<=k<=16 or k==0 or not -128<=b<=128:
            raise RuntimeError('Invalid native AST')
        hypothesis={'family':family,'scale':k,'bias':b}
    return {'candidates':count,'underdetermined':under,'hypothesis':hypothesis,
            'prior_score':score if count else None,'next_index':index,
            'predicted':pred if hypothesis and index>=0 else None}

def validate_task(raw):
    if not isinstance(raw,dict) or set(raw)!={'id','observations','experiments','holdout'}:
        raise ValueError('Expected id, observations, experiments, holdout')
    if not isinstance(raw['id'],str) or not ID.fullmatch(raw['id']):raise ValueError('Invalid task id')
    seen=set()
    def rows(key,minimum,maximum):
        value=raw[key]
        if not isinstance(value,list) or not minimum<=len(value)<=maximum:
            raise ValueError('Invalid '+key+' size')
        out=[]
        for row in value:
            if not isinstance(row,list) or len(row)!=3 or any(type(x) is not int for x in row):
                raise ValueError('Expected [integer a, integer b, integer value]')
            a,b,y=row
            if not (-20<=a<=20 and -20<=b<=20 and -20000<=y<=20000):
                raise ValueError('Input outside safe arithmetic domain')
            if (a,b) in seen:raise ValueError('Duplicate or leaked input')
            seen.add((a,b));out.append(row[:])
        return out
    obs=rows('observations',2,32)
    pool=rows('experiments',0,32)
    hold=rows('holdout',4,64)
    return {'id':raw['id'],'observations':obs,'experiments':pool,'holdout':hold}

def lower(ast):
    # Typed AST selected by XI. This is deterministic code lowering, not a
    # host-side hypothesis generator. All syntax is from a closed grammar.
    family,k,b=ast['family'],ast['scale'],ast['bias']
    if family not in FAMILY or type(k) is not int or not -16<=k<=16 or k==0 or type(b) is not int or not -128<=b<=128:
        raise ValueError('Untrusted AST rejected')
    expression=FAMILY[family][1]
    return ('#include <stdio.h>\n#include <stdlib.h>\n'
            'int main(int argc,char **argv){\n'
            '  if(argc!=3)return 2;\n'
            '  char *ea,*eb; long long a=strtoll(argv[1],&ea,10),b=strtoll(argv[2],&eb,10);\n'
            '  if(!*argv[1]||!*argv[2]||*ea||*eb||a<-20||a>20||b<-20||b>20)return 3;\n'
            f'  long long y=({k}LL)*{expression}+({b}LL);\n'
            '  printf("%lld\\n",y); return 0;\n}\n')

def verify(ast,holdout,folder):
    # Only closed-grammar arithmetic C is executable. This is not a generic
    # sandbox for arbitrary external source; never pass observer text to GCC.
    source=lower(ast)
    src=folder/'candidate.c';binary=folder/'candidate'
    src.write_text(source,encoding='utf8')
    gcc=shutil.which('gcc',path='/usr/bin:/bin')
    if not gcc:raise RuntimeError('GCC required inside Linux')
    env={'PATH':'/usr/bin:/bin','LANG':'C','LC_ALL':'C','HOME':str(folder),'TMPDIR':str(folder)}
    args=[gcc,'-std=c11','-O2','-Wall','-Wextra','-Werror','-pedantic',str(src),'-o',str(binary)]
    compiler=subprocess.run(args,cwd=folder,env=env,capture_output=True,text=True,timeout=20)
    # An infrastructure/compiler failure must not become training feedback.
    if compiler.returncode!=0:raise RuntimeError('Closed grammar compilation failed: '+compiler.stderr[:500])
    results=[]
    for a,b,expected in holdout:
        run=subprocess.run([str(binary),str(a),str(b)],cwd=folder,env=env,
                           capture_output=True,text=True,timeout=2)
        if run.returncode!=0 or not re.fullmatch(r'-?\d+\n',run.stdout):
            raise RuntimeError('Generated executable violated arithmetic contract')
        actual=int(run.stdout)
        results.append({'input':[a,b],'expected':expected,'actual':actual,'pass':actual==expected})
    return {'source':source,'source_sha256':digest(source.encode()),
            'compiler_argv':['gcc','-std=c11','-O2','-Wall','-Wextra','-Werror','-pedantic','candidate.c','-o','candidate'],
            'tests':results,'passed':sum(x['pass'] for x in results),'total':len(results)}

def database(path):
    path=Path(path)
    if not path.is_file():raise ValueError('Initialize an explicit local lab database first')
    db=sqlite3.connect(path,timeout=60,isolation_level=None)
    db.execute('PRAGMA synchronous=FULL')
    return db
def schema(db):
    db.execute('CREATE TABLE IF NOT EXISTS genesis_c0_state(id INTEGER PRIMARY KEY CHECK(id=1), snapshot BLOB NOT NULL, sha TEXT NOT NULL, identity BLOB NOT NULL, revision INTEGER NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS genesis_c0_episodes(id TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, receipt BLOB NOT NULL, receipt_sha TEXT NOT NULL)')
def init(path):
    # Create, never replace, an explicit laboratory database.
    fd=os.open(path,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600);os.close(fd)
    with closing(database(path)) as db:schema(db)
def load(db,blank):
    row=db.execute('SELECT snapshot,sha,identity,revision FROM genesis_c0_state WHERE id=1').fetchone()
    if row:
        raw,sha,ident,rev=row
        if digest(raw)!=sha or json.loads(ident)!=identity():raise ValueError('C0 identity or checkpoint mismatch')
        blank.write_bytes(raw)
        return rev
    subprocess.run([str(RT/'reverse_pc'),'init',str(blank)],check=True,capture_output=True,timeout=20)
    return 0

def receipt_row(row):
    if digest(row[0])!=row[1]:raise ValueError('Damaged episode receipt')
    return json.loads(row[0])

def solve(db_path,raw):
    task=validate_task(raw);fp=digest(canonical(task))
    with closing(database(db_path)) as db:
        db.execute('BEGIN IMMEDIATE')
        try:
            schema(db)
            prior=db.execute('SELECT fingerprint,receipt,receipt_sha FROM genesis_c0_episodes WHERE id=?',(task['id'],)).fetchone()
            if prior:
                if prior[0]!=fp:raise ValueError('Task ID already used with different data')
                result=receipt_row(prior[1:]);db.execute('COMMIT');return result
            with tempfile.TemporaryDirectory(prefix='bbyq-cognition-') as d:
                folder=Path(d);blank=folder/'input.rvp';output=folder/'result.rvp'
                revision=load(db,blank)
                observed=task['observations'][:];pool=task['experiments'][:];trace=[]
                with XiSession(RT/'xi_session',blank) as s:
                    before=counters(s)
                    while True:
                        h=fit(s,observed,pool)
                        event={k:v for k,v in h.items() if k!='next_index'}
                        trace.append(event)
                        if h['candidates']==1 and h['underdetermined']==0:
                            verdict=verify(h['hypothesis'],task['holdout'],folder)
                            success=verdict['passed']==verdict['total']
                            execute(s,stage(A+80,[h['hypothesis']['family'],int(success)])+'call c_feedback')
                            status='verified' if success else 'rejected'
                            break
                        idx=h['next_index']
                        if idx<0 or not pool:
                            verdict=None;status='insufficient_evidence';break
                        row=pool.pop(idx)
                        event['experiment']={'input':row[:2],'observed':row[2],
                            'prediction_rejected':h['predicted'] is not None and h['predicted']!=row[2]}
                        observed.append(row)
                    after=counters(s)
                    # Clear all task-dependent inputs and provisional candidates.
                    execute(s,stage(A,[0]*12)+stage(A+2000,[0]*21)+
                            stage(A+10000,[0]*(64*3))+stage(A+20000,[0]*(32*2)))
                    s.save(output)
                snapshot=output.read_bytes()
            result={'id':task['id'],'status':status,'revision':revision+1,'trace':trace,
                    'observations_used':len(observed),'experiments_used':len(observed)-len(task['observations']),
                    'verification':verdict,'policy_before':before,'policy_after':after,
                    'checkpoint_sha256':digest(snapshot),'native_XI':True,
                    'scope':'closed arithmetic grammar; not general code generation'}
            b=canonical(result)
            db.execute('INSERT OR REPLACE INTO genesis_c0_state VALUES(1,?,?,?,?)',
                       (snapshot,digest(snapshot),canonical(identity()),revision+1))
            db.execute('INSERT INTO genesis_c0_episodes VALUES(?,?,?,?)',(task['id'],fp,b,digest(b)))
            db.execute('COMMIT');return result
        except BaseException:
            db.execute('ROLLBACK');raise

def episode(db_path,identifier):
    if not isinstance(identifier,str) or not ID.fullmatch(identifier):raise ValueError('Invalid id')
    with closing(database(db_path)) as db:
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='genesis_c0_episodes'").fetchone():return None
        row=db.execute('SELECT receipt,receipt_sha FROM genesis_c0_episodes WHERE id=?',(identifier,)).fetchone()
        return receipt_row(row) if row else None

def explain(db_path,identifier):
    # Evidence rendering, not free-form natural language generation.
    e=episode(db_path,identifier)
    if not e:return {'status':'unknown','text':'No conozco ese episodio.'}
    trace=e['trace'];last=trace[-1];ast=last['hypothesis']
    text=f"Evalué {len(trace)} estados de hipótesis y solicité {e['experiments_used']} experimentos. "
    wrong=sum(bool(t.get('experiment',{}).get('prediction_rejected')) for t in trace)
    text+=f"Rechacé {wrong} predicciones mediante observaciones nuevas. "
    if e['verification']:
        text+=f"Propuse {FAMILY[ast['family']][0]}, escala {ast['scale']} y sesgo {ast['bias']}. "
        v=e['verification'];text+=f"El programa compilado acertó {v['passed']} de {v['total']} pruebas reservadas. "
    text+= {'verified':'La evidencia confirmó esta hipótesis.',
             'rejected':'La evidencia refutó la hipótesis; no la considero una solución.',
             'insufficient_evidence':'Todavía no hay evidencia para elegir una solución única.'}[e['status']]
    return {'status':e['status'],'text':text,'episode_id':identifier,'origin':'verified_episode_rendering'}

def chat(db_path,text):
    # Reuse the original Genesis A1 learned native C1 surface when prepared.
    sys.path.insert(0,str(ROOT/'integration/genesis'))
    import language
    return language.chat(db_path,text)

def main():
    p=argparse.ArgumentParser();p.add_argument('--database',required=True)
    sp=p.add_subparsers(dest='command',required=True)
    sp.add_parser('init')
    q=sp.add_parser('solve');q.add_argument('task')
    q=sp.add_parser('explain');q.add_argument('id')
    q=sp.add_parser('chat');q.add_argument('text')
    args=p.parse_args()
    if args.command=='init':init(args.database);out={'ok':True}
    elif args.command=='solve':out=solve(args.database,json.loads(Path(args.task).read_text()))
    elif args.command=='explain':out=explain(args.database,args.id)
    else:out=chat(args.database,args.text)
    print(json.dumps(out,ensure_ascii=False))
if __name__=='__main__':main()
