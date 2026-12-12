"""Controlled A0 V1/V2 -> native C0 -> static arithmetic -> graph and transfer."""
import argparse
from contextlib import closing
import json
import os
from pathlib import Path
import random
import sqlite3
import subprocess
import tempfile
import time

import skills_i as sk
from continual_graph import checkpoint,inventory
from experience_i5 import admit,acquire,recall,revoke
from skill_graph import Graph,rights,digest
from verify_graph import rejects

SRC = rights('visible-fixtures','own-synthetic',True)


def data(index):
    rng = random.Random(748310+index)
    pairs = [(i,i) for i in range(-4,4)]
    while len(pairs)<72:
        pair = (rng.randrange(-16,17),rng.randrange(-16,17))
        if pair not in pairs:
            pairs.append(pair)
    rows = [[a,b,(a+b,a-b,a*b,abs(a-b),min(a,b),max(a,b))[index]] for a,b in pairs]
    return rows[:24],rows[24:40],rows[40:]


def run(source,out):
    t = time.perf_counter()
    before = checkpoint(source,out)
    cases = [data(i) for i in range(6)]
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        inputs = [json.dumps(dict(rows=train),separators=(',',':')) for train,_,_ in cases]
        (tmp/'samples.json').write_text(json.dumps(inputs))
        proc = subprocess.run(['node',Path(__file__).with_name('adapter_fixture.mjs').resolve()],
                    cwd=tmp,capture_output=True,timeout=30,env=dict(PATH=os.environ['PATH'],HOME=d),check=True)
        transport = json.loads(proc.stdout)
        db = tmp/'observed.sqlite'
        with closing(sqlite3.connect(db)) as conn:
            entries = [(k,json.loads(v)) for k,v in conn.execute('SELECT id,payload FROM experience')]
        assert len(entries)==8
        source_ids = [None]*len(inputs)
        with Graph(out) as g:
            old = {k:digest(g.node(k)) for k in g.keys()}
            for ident,row in entries:
                sid = row['session']
                rejects(lambda:admit(g,db,ident,SRC,session='unknown'))
                rejects(lambda:admit(g,db,ident,dict(SRC,approved=False),session=sid))
                key = admit(g,db,ident,SRC,session=sid,fragment=5)
                assert admit(g,db,ident,SRC,session=sid,fragment=5)==key
                if row['kind']=='dialogue':
                    i = inputs.index(row['text'])
                    assert recall(g,key)==cases[i][0]
                    source_ids[i]=key
                else:
                    rejects(lambda:recall(g,key))
                    assert not g.event(key)['data']['verified']
                    assert 'input' not in g.event(key)['data']
            assert all(source_ids)
        assert not (tmp/'SHOULD_NOT_EXIST').exists() and not (tmp/'never').exists()
        with Graph(out) as g:
            for i,key in enumerate(source_ids):
                assert recall(g,key)==cases[i][0]
        prior = None
        receipts = []
        bad = [r[:] for r in cases[0][1]]
        bad[0][-1]+=1
        unchanged = inventory(out)
        assert acquire(out,'bad',source_ids[0],bad,cases[0][2])['status']=='rejected'
        assert inventory(out)==unchanged
        for i,(_,exam,test) in enumerate(cases):
            name = 'visible-'+str(i)
            result = acquire(out,name,source_ids[i],exam,test,prior=prior)
            assert result['status']=='verified', (i,result)
            assert result['ast']==dict(family=i+1,scale=1,bias=0)
            assert result['verification']['passed']==16 and result['transfer']['correct']==32
            if prior is not None:
                assert receipts[-1]['after']==result['before']
            assert acquire(out,name,source_ids[i],exam,test,prior=prior)==result
            rejects(lambda:acquire(out,name,source_ids[i],exam,exam,prior=prior))
            prior = name
            receipts.append(result)
        with Graph(out) as g:
            assert all(digest(g.node(k))==sha for k,sha in old.items())
            for i,(_,_,test) in enumerate(cases):
                assert g.predict('i2:visible-'+str(i),[[a,b,0,0] for a,b,y in test])==[y for a,b,y in test]
        # Isolated copies for destructive negative tests. The original stays intact.
        revoked = tmp/'revoke.sqlite'
        checkpoint(out,revoked)
        with Graph(revoked) as g:
            revoke(g,source_ids[0])
            rejects(lambda:recall(g,source_ids[0]))
            rejects(lambda:admit(g,db,source_ids[0][3:],SRC,session='lab-1'))
        rejects(lambda:acquire(revoked,'repeat',source_ids[0],cases[0][1],cases[0][2]))
        with closing(sqlite3.connect(revoked)) as connection:
            connection.execute('DELETE FROM event WHERE id=?',(source_ids[1]+':1',))
            connection.commit()
        with Graph(revoked) as g:
            rejects(lambda:recall(g,source_ids[1]))
        assert not (tmp/'SHOULD_NOT_EXIST').exists() and not (tmp/'never').exists()
        assert b'SHOULD_NOT_EXIST' not in out.read_bytes()
    assert inventory(source)['root']==before['root']
    report = dict(schema='BBYQ-Experience-I5-1',adapters=transport,physical_reverse_linux=False,
                opencode_sdk_live=False,fragments=30,reviewed_rows=144,
                c0_programs=len(receipts),reserved_executions=sum(r['verification']['passed'] for r in receipts),
                transfer=sum(r['transfer']['correct'] for r in receipts),verified_prior_nodes=len(old),
                bad_holdout_not_published=True,denied_after_revocation=True,
                missing_piece_rejected=True,observed_commands_executed=0,
                c0_policy_continuous=True,receipts=receipts,final=inventory(out),
                elapsed_ms=1000*(time.perf_counter()-t))
    return report


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('output',type=Path)
    a=p.parse_args()
    report=run(a.source,a.output)
    (sk.ROOT/'build/genesis/experience-evidence.json').write_text(json.dumps(report,indent=2)+'\n')
    print('EXPERIENCE_PASS',report['reserved_executions'],report['transfer'],report['final'])
