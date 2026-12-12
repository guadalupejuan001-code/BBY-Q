"""Reviewed A0 numeric evidence -> C0 native hypothesis -> shared I.2 skill.
No field from a session becomes a shell command, compiler flag or code fragment.
"""
from contextlib import closing
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import tempfile

import skills_i as sk
import skills_i2 as i2
from skill_graph import Graph, create, digest, rights
from continual_graph import inventory, reconcile

sys.path.insert(0,str(sk.ROOT/'integration/genesis_cognition'))
import cognition as c0

HERE = Path(__file__).parent


def _rows(raw):
    rows = [sk.row(x,[(-20,20),(-20,20),(-20000,20000)]) for x in sk.array(raw,1,4096)]
    if len({tuple(x[:2]) for x in rows})!=len(rows):
        raise ValueError('Repeated input')
    return rows


def admit(g,db_path,allowed_id,source,*,session,fragment=8):
    """One explicit review per normalized record. Store only validated projections.
    Tool contents remain in A0. No automatic permission to train from captures.
    """
    if not re.fullmatch('[a-f0-9]{64}',allowed_id):
        raise ValueError('Review must pin the A0 digest')
    source = rights(source['origin'],source['license'],source['approved'])
    sk.integer(fragment,1,128)
    with closing(sqlite3.connect(Path(db_path).resolve().as_uri()+'?mode=ro',uri=True)) as db:
        db.execute('PRAGMA trusted_schema=OFF')
        data = db.execute('SELECT payload FROM experience WHERE id=?',(allowed_id,)).fetchone()
    if not data or sk.digest(data[0].encode())!=allowed_id:
        raise ValueError('Missing or changed A0 evidence')
    e = json.loads(data[0])
    if e['session'] != session or e['role']!='assistant' or e['v']!=1 or e['source']!='opencode':
        raise ValueError('Outside the approved session')
    key = 'a0:'+allowed_id
    with g.transaction():
        if g.event('revoked:'+key):
            raise ValueError('Approval revoked')
        if e['kind']=='tool':
            if e['tool'] not in ('bash','edit','write') or e['status'] not in ('completed','error'):
                raise ValueError('Unknown operation summary')
            g.log(key,'tool_receipt',source,tool=e['tool'],status=e['status'],verified=False,
                  result_hash=digest(e['output']),exit_code=e['exitCode'],record=allowed_id)
        elif e['kind']=='dialogue':
            obj = json.loads(e['text'])
            if not isinstance(obj,dict) or set(obj)!={'rows'}:
                raise ValueError('Expected a reviewed integer dataset')
            samples = _rows(obj['rows'])
            pieces = []
            for i in range(0,len(samples),fragment):
                part = samples[i:i+fragment]
                ident = key+':'+str(i//fragment)
                g.log(ident,'integer_fragment',source,offset=i,rows=part,parent=key)
                pieces.append(digest(g.event(ident)))
            g.log(key,'reviewed_integers',source,record=allowed_id,count=len(samples),
                  data_hash=digest(samples),parts=pieces,session_hash=digest(session))
        else:
            raise ValueError('Unknown A0 item')
    return key


def revoke(g,key):
    with g.transaction():
        ev = g.event(key)
        if not ev or ev['kind'] not in ('reviewed_integers','tool_receipt'):
            raise ValueError('Missing approval')
        g.log('revoked:'+key,'permission_revoked',ev['rights'],record=digest(ev))


def recall(g,key):
    event = g.event(key)
    if not event or event['kind']!='reviewed_integers' or g.event('revoked:'+key):
        raise ValueError('No active reviewed observations')
    rows = []
    data = event['data']
    for i,sha in enumerate(data['parts']):
        ev = g.event(key+':'+str(i))
        if (not ev or ev['kind']!='integer_fragment' or ev['rights']!=event['rights'] or
                ev['data']['parent']!=key or ev['data']['offset']!=len(rows) or digest(ev)!=sha):
            raise ValueError('Invalid fragment chain')
        rows.extend(ev['data']['rows'])
    if len(rows)!=data['count'] or digest(rows)!=data['data_hash']:
        raise ValueError('Incomplete A0 review')
    return _rows(rows)


def isolated(ast,hold,folder):
    if os.geteuid()==0:
        raise PermissionError('Unprivileged lab required')
    # Only C0's closed grammar can generate this file. Neither event text nor
    # an externally observed program can be compiled here.
    src = c0.lower(ast)
    (folder/'candidate.c').write_text(src)
    binary = folder/'fixed'
    argv = ['/usr/bin/gcc','-std=c11','-static','-O2','-Wall','-Wextra','-Werror',
            '-I',str(folder),str((HERE/'lab_program.c').resolve()),'-o',str(binary)]
    env = dict(PATH='/usr/bin:/bin',HOME=str(folder),TMPDIR=str(folder),LANG='C')
    subprocess.run(argv,cwd=folder,env=env,timeout=30,check=True,capture_output=True)
    actual = []
    for a,b,y in hold:
        p = subprocess.run([binary,str(a),str(b)],cwd=folder,env=env,timeout=3,check=True,capture_output=True)
        if not re.fullmatch(rb'-?[0-9]+\n',p.stdout):
            raise ValueError('Invalid numeric output')
        actual.append(int(p.stdout))
    return dict(source_sha=sk.digest(src.encode()),wrapper_sha=sk.digest((HERE/'lab_program.c').read_bytes()),
                binary_sha=sk.digest(binary.read_bytes()),total=len(hold),outputs=actual,
                passed=sum(x==row[-1] for x,row in zip(actual,hold,strict=True)))


def feedback(graph,prior,obs,hold,root):
    """Use C0 fit and feedback without copying private or unselected teacher labels."""
    bank = root/'initial.rvp'
    if prior is not None:
        previous = graph.event('c0:'+i2.check_name(prior))
        if not previous or previous['kind']!='verified_program':
            raise ValueError('Missing prior')
        if previous['data']['runtime'] != c0.identity():
            raise ValueError('C0 identity changed')
        recall(graph,previous['data']['source_key'])
        bank.write_bytes(graph.payload(previous['data']))
    else:
        sk.init_snapshot(bank)
    known,pool = obs[:8],obs[8:]
    queries = []
    with sk.XiSession(sk.RT/'xi_session',bank) as s:
        before = c0.counters(s)
        while True:
            fitted = c0.fit(s,known,pool)
            if fitted['candidates']==1 and fitted['underdetermined']==0:
                break
            i = fitted['next_index']
            if i<0 or not pool:
                return dict(status='insufficient_evidence',queries=queries),None
            row = pool.pop(i)
            known.append(row)
            queries.append(row)
        ast = fitted['hypothesis']
        verdict = isolated(ast,hold,root)
        if verdict['passed']!=verdict['total']:
            return dict(status='rejected',verification=verdict),None
        c0.execute(s,c0.stage(c0.A+80,[ast['family'],1])+'call c_feedback')
        after = c0.counters(s)
        c0.execute(s,c0.stage(c0.A,[0]*12)+c0.stage(c0.A+2000,[0]*21)+
                   c0.stage(c0.A+10000,[0]*192)+c0.stage(c0.A+20000,[0]*64))
        result = root/'verified.rvp'
        s.save(result)
    with sk.XiSession(sk.RT/'xi_session',result) as s:
        if c0.counters(s)!=after:
            raise ValueError('C0 restart failure')
    return dict(status='verified',queries=queries,ast=ast,verification=verdict,
                before=before,after=after,runtime=c0.identity()),result.read_bytes()


def acquire(path,name,key,hold,transfer,*,prior=None):
    """Stage both learned artifacts, then publish under a single graph transaction."""
    name = i2.check_name(name)
    target = 'i2:'+name
    hold,transfer = _rows(hold),_rows(transfer)
    with tempfile.TemporaryDirectory() as tmp, Graph(path) as graph:
        root = Path(tmp)
        rows = sk.array(recall(graph,key),8,40)
        _rows(rows+hold+transfer)
        sk.array(hold,4,64)
        sk.array(transfer,4,128)
        src = graph.event(key)['rights']
        fp = digest([name,key,hold,transfer,prior,c0.identity()])
        existing = graph.event('c0:'+name)
        if existing:
            if existing['data']['request']!=fp or digest(graph.node(target))!=existing['data']['node']:
                raise ValueError('Conflicting acquisition')
            graph.payload(existing['data'])
            return existing['data']
        if graph.has(target):
            raise ValueError('Occupied skill')
        result,snapshot = feedback(graph,prior,rows,hold,root)
        if not snapshot:
            return result
        # The graph learns a reusable predictor from the same visible pairs.
        # C0 code, AST, examination and transfer labels are never training rows.
        def lift(values):
            return [[a,b,0,0,y] for a,b,y in values]
        scratch = root/'candidate.sqlite'
        create(scratch)
        with Graph(scratch) as bank:
            rec = bank.learn('i2',dict(name=name,kind='expression',train=lift(rows),
                             holdout=lift(hold),approved=True),src,['V-01','III-05','III-12'])
            if not rec['committed']:
                return dict(status='predictor_rejected')
            independent = bank.transfer(target,lift(transfer),src)
            if not independent['passed']:
                return dict(status='transfer_rejected')
            sha = sk.digest(snapshot)
            result.update(source_key=key,request=fp,snapshot=sha,prior=prior,
                          node=digest(bank.node(target)),transfer=independent)
            with bank.transaction():
                bank.db.execute('INSERT OR IGNORE INTO payload VALUES(?,?)',(sha,snapshot))
                bank.log('c0:'+name,'verified_program',src,**result)
        reconcile(path,scratch,inventory(scratch)['root'],require_active=[key])
    return result
