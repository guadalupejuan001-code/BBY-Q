"""Bring I.1, I.2, paged I.3, I-Q, actions and language into one laboratory."""
import argparse
import itertools
import json
from pathlib import Path
import random
import resource
import sqlite3
import tempfile
import time

import skills_i as sk
import iq_observable as obs
from continual_graph import checkpoint, file_digest, inventory, reconcile
from language_i4 import generate
from skill_graph import Graph, create, rights
from strategy_i4 import Strategy
from verify_graph import growth, rejects
from verify_skills_i import lesson
from verify_skills_iq import fixture

SRC = rights('continuous-synthetic-v1','own-synthetic',True)


def train_more(out):
    tests = {}
    with Graph(out) as g:
        for k,(i,j) in enumerate(itertools.combinations_with_replacement(range(8),2)):
            name = f'pair-{i}-{j}'
            request = lesson(name,(i,j),88032+k)
            rec = g.learn('i1',request,SRC,['I-01'])
            assert rec['committed'], (name,rec)
            used = {tuple(r[:8]) for r in request['train']+request['holdout']}
            test = [[*v,v[i]*v[j]] for v in itertools.product((0,1),repeat=8) if v not in used]
            key = 'i1:'+name
            assert len(test)==128 and g.transfer(key,test,SRC)['passed']
            tests[key] = test
        train,hold,test = fixture('cross_group',44689,82017)
        assert obs.learn(g,dict(name='group',seed=44689,train=train,holdout=hold,approved=True),
                         SRC,['I-01'])['committed']
        assert g.transfer('iq:group',test,SRC)['passed']
        tests['iq:group'] = test
    return tests


def probes(src):
    # Independent, fixed rows chosen after the original skill records were sealed.
    r = random.Random(174905)
    numeric = [[r.randrange(-8,9) for _ in range(4)] for _ in range(64)]
    values = {}
    with Graph(src) as g:
        for k in g.keys():
            rec = g.node(k)
            if rec['representation']=='expression':
                rows = numeric
            elif rec['representation']=='page':
                rows = [[*v,0,0,0,0] for v in numeric] if k=='page:bridge' else [
                    [x,2,5,0,0,0,0,0] for x in range(32)]
            else:
                continue
            values[k] = [[*x,y] for x,y in zip(rows,g.predict(k,rows),strict=True)]
    return values


def check(path, probes):
    with Graph(path) as g:
        n = 0
        for key,rows in probes.items():
            out = g.predict(key,[r[:-1] for r in rows])
            assert out == [r[-1] for r in rows],key
            n += len(out)
        policy = Strategy.restore(g,'cell')
        event = g.event('run:demo')['data']
        steps = iter(event['result']['steps'])
        def logged(x,j):
            s = next(steps)
            assert (x,j)==(s['state'],s['action'])
            return s['observed'],s['cost'],int(s['verified'])
        assert policy.run(event['problem'],logged)==event['result']
        assert generate(g,'report',['run:demo',0])['status']=='ok'
        return n


def run(native,growing,out,archive):
    fixed = [file_digest(x) for x in (native,growing)]
    t0 = time.perf_counter()
    test = {**probes(native),**probes(growing)}
    start = checkpoint(native,out,pages=4)
    acquired = train_more(out)
    after_training = inventory(out,7)
    source = inventory(growing,3)
    target = reconcile(out,growing,source['root'],5)['after']
    assert target['skill'] == 85 and after_training['skill']==48 and start['skill']==11
    assert reconcile(out,growing,source['root'],1)['after']==target
    assert fixed == [file_digest(x) for x in (native,growing)]
    trained = time.perf_counter()
    both = {**test,**acquired}
    n = check(out,both)
    t1 = time.perf_counter()
    snap = checkpoint(out,archive,expected=target['root'],pages=3)
    t2 = time.perf_counter()
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        fresh = root/'restored.sqlite'
        assert checkpoint(archive,fresh,expected=snap['root'],pages=2)['root']==target['root']
        assert check(fresh,both)==n
        restored = time.perf_counter()
        try:
            checkpoint(archive,fresh)
        except FileExistsError:
            pass
        else:
            raise AssertionError('Overwrote a checkpoint')
        invalid = root/'failed.sqlite'
        rejects(lambda:checkpoint(archive,invalid,max_bytes=128))
        rejects(lambda:checkpoint(archive,invalid,expected='0'*64))
        assert not invalid.exists()
        for table,sql in [('data','UPDATE payload SET snapshot=zeroblob(10)'),
                          ('event','UPDATE event SET record=zeroblob(4)'),
                          ('missing',"DELETE FROM skill WHERE id='i2:sum'")]:
            bad = root/(table+'.sqlite')
            checkpoint(archive,bad)
            with sqlite3.connect(bad) as db:
                db.execute(sql)
            rejects(lambda:checkpoint(bad,invalid))
            assert not invalid.exists()
        # A later conflict must roll back earlier accepted events as well.
        conflict = root/'collision.sqlite'
        create(conflict)
        with Graph(conflict) as g, g.transaction():
            g.log('transient','test',SRC,status='should_rollback')
            g.log('run:demo','test',SRC,status='different')
        rejects(lambda:reconcile(fresh,conflict,inventory(conflict)['root']))
        assert inventory(fresh) == target
    assert inventory(out) == target and file_digest(archive) == snap['archive_sha256']
    return dict(schema='BBYQ-Continuity-1',before=start,after_learning=after_training,added=source,
                final=snap,retained_predictions_per_pass=n,independent_transfer=sum(map(len,acquired.values())),
                repeated_after_restore=True,policy_replayed=True,language_decoded=True,
                sources_unchanged=True,idempotent=True,collision_rolled_back=True,
                damaged_payload_event_and_missing_dependency_rejected=True,
                archive_overwrite_and_partial_results_rejected=True,
                train_merge_and_probes_ms=round((trained-t0)*1000,2),
                checked_snapshot_ms=round((t2-t1)*1000,2),restore_verify_ms=round((restored-t2)*1000,2),
                peak_host_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                domain='Same runtime. Generated examples and laboratory graph only.')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('native',type=Path)
    p.add_argument('target',type=Path)
    p.add_argument('archive',type=Path)
    p.add_argument('--growth',type=Path)
    args = p.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        if not args.growth:
            growth(Path(tmp))
        result = run(args.native,args.growth or Path(tmp)/'growing.sqlite',args.target,args.archive)
    dest = sk.ROOT/'build/genesis/consolidation-evidence.json'
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(json.dumps(result,indent=2)+'\n')
    print('CONTINUITY_PASS',result['final'],result['retained_predictions_per_pass'])
