"""Strict numerical gate and independent circuit controls for XI pullback."""
import json
import math
from pathlib import Path
import random
import resource
import tempfile
import time

import skills_i as sk
import skills_iq as iq
import iq_observable as obs
from compare_iq import CASES
from skill_graph import Graph, create, digest, rights
from verify_graph import rejects
from verify_skills_iq import fixture

SRC = rights('iq-synthetic-v1','own-synthetic',True)


def circuits(tmp):
    path = tmp/'circuits.rvp'
    sk.init_snapshot(path)
    rng = random.Random(189782)
    diff, varying = [], set()
    with sk.XiSession(sk.RT/'xi_session',path) as s:
        # Distinct bases, signed angles, absent and commuting factors.
        for k in range(180):
            axis,p = 'XYZ'[k%3],'XYZ-'[(k//3)%4]
            terms = {31:rng.choice('XYZ'),32:rng.choice('XYZ')}
            if p != '-':
                terms[30] = p
            body = ('qprepare 30 3\nh 30\ncx 30 31\ncx 31 32\n'
                    f'rx 31 {rng.uniform(-4,4):.17g}\nry 32 {rng.uniform(-4,4):.17g}\n'
                    f'rz 30 {rng.uniform(-4,4):.17g}\nfset f10 {rng.uniform(-7,7):.17g}\n')
            body += obs.lower(axis,30,terms,11)+'femit pullback f11\n'
            body += f'r{axis.lower()} 30 f10\nfexpect f15 '+ ' '.join(f'{v}:{q}' for q,v in terms.items())
            body += '\nfemit original f15'
            _,ev,_ = iq.invoke(s,body)
            a,b = [e['value'] for e in ev if e.get('type') == 'metric']
            diff.append(abs(a-b))
            varying.add(round(a,7))
        # Without changing the angle or expression, invert the GHZ phase.
        changed = []
        for flip in ('','z 30\n'):
            body = 'qprepare 30 3\nh 30\ncx 30 31\ncx 31 32\n'+flip+'fset f10 .379\n'
            body += obs.lower('Y',30,{30:'X',31:'X',32:'X'},12)+'femit value f12'
            _,ev,_ = iq.invoke(s,body)
            changed.append(next(e['value'] for e in ev if e.get('name')=='value'))
        assert changed[0] > .9 and changed[1] == -changed[0], changed
    assert max(diff) < 1e-8 and len(varying)>50, (max(diff),len(varying))
    rejects(lambda:obs.lower('X',0,{1:'Z\nhalt'},11))
    return dict(circuits=len(diff),distinct=len(varying),seed=189782,
                direct_rotation_peak_error=max(diff),inverted_phase=changed)


def delta(a,b):
    return max(abs(x-y) for x,y in zip(a,b,strict=True))


def task(db, root, kind, seed, shuffle, model_id):
    train,hold,test = fixture(kind,seed,shuffle)
    pack = dict(name=model_id,seed=seed,train=train,holdout=hold,approved=True)
    key = 'iq:'+model_id
    t0 = time.perf_counter()
    with Graph(db) as g:
        rec = obs.learn(g,pack,SRC,['I-01'])
        assert rec['committed'] and rec['runtime_metrics']['active_qubits'] == 8
        assert rec['holdout']['correct'] == 64 and rec['restart_verified']
        stamp = digest(g.node(key))
    t1 = time.perf_counter()
    with Graph(db) as g:
        bank = root/'read.rvp'
        bank.write_bytes(g.payload(g.node(key)))
        with sk.XiSession(sk.RT/'xi_session',bank) as session:
            out,values = iq.predict_native(session,[r[:-1] for r in test])
        t2 = time.perf_counter()
        assert g.predict(key,[r[:-1] for r in test]) == out
        assert obs.learn(g,pack,SRC,['I-01']) == rec
        rejects(lambda:obs.learn(g,dict(pack,seed=seed+1),SRC,['I-01']))
        rejects(lambda:g.transfer(key,hold,SRC))
        transfer = g.transfer(key,test,SRC)
        assert transfer['correct'] == 96 and transfer['passed']
        assert digest(g.node(key)) == stamp
    return dict(kind=kind,seed=seed,shuffle=shuffle,history=rec['history'],weights=rec['weights'],
                scores=values,predictions=out,transfer_correct=transfer['correct'],holdout=rec['holdout'],
                checkpoint_bytes=len(bank.read_bytes()),cold=rec['cold'],restart_verified=True,
                native_training_wall_ms=rec['native_training_wall_ms'],publish_ms=1000*(t1-t0),
                restored_transfer_ms=1000*(t2-t1),graph_bytes_after=db.stat().st_size)


def run():
    out = sk.ROOT/'build/genesis'
    original = json.loads((out/'skills-iq-evidence.json').read_bytes())
    comparison = json.loads((out/'iq-comparison-evidence.json').read_bytes())
    rows = []
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        gates = circuits(root)
        print('CIRCUITS',gates,flush=True)
        db = root/'graph.sqlite'
        create(db)
        for (kind,seed,shuffle),baseline in zip(CASES,original['cases'],strict=True):
            row = task(db,root,kind,seed,shuffle,kind)
            ref = baseline['routes']['analytic']
            assert kind == baseline['kind'] and ref['receipt']['seed'] == seed
            assert ref['receipt']['history'] == row['history'] and ref['predictions'] == row['predictions']
            row['vs_analytic'] = dict(weights=delta(row['weights'],ref['receipt']['weights']),
                                      scores=delta(row['scores'],ref['scores']))
            row['vs_cpp'] = {}
            for mode in ('analytic','quantum','cpp'):
                ctrl = next(d for d in comparison['rows'] if d['mode']==mode and d['kind']==kind)
                assert (ctrl['seed'],ctrl['shuffle']) == (seed,shuffle)
                row[mode+'_control'] = {k:ctrl[k] for k in ('checkpoint_bytes','storage_bytes',
                    'whole_pipeline_ms','train_publish_ms','peak_child_kib','peak_host_kib','transfer_correct')}
                if mode == 'cpp':
                    row['vs_cpp'] = {k:delta(row[k],ctrl[k]) for k in ('weights','scores')}
            peak = max(*row['vs_analytic'].values(),*row['vs_cpp'].values())
            row.update(strict_1e8=peak<1e-8,functional_1e5=peak<1e-5)
            assert row['strict_1e8'],row['vs_analytic']
            print('OBS',kind,row['vs_analytic'],row['vs_cpp'],flush=True)
            rows.append(row)
        # Additional permutations of each dataset, separate from original fixtures.
        fresh = []
        for i,(kind,seed,_) in enumerate(CASES):
            shuffle = 906512+i
            alias = 'independent-'+kind
            t,h,x = fixture(kind,seed,shuffle)
            refdb = root/(alias+'.sqlite')
            sk.init(refdb)
            control = iq.learn(refdb,dict(name=alias,seed=seed,train=t,holdout=h,approved=True),'analytic')
            assert control['committed']
            expected = iq.predict(refdb,alias,[r[:-1] for r in x])
            d = task(db,root,kind,seed,shuffle,alias)
            peak = max(delta(d['weights'],control['weights']),delta(d['scores'],expected['scores']))
            assert peak < 1e-8 and d['history']==control['history'] and d['predictions']==expected['predictions']
            fresh.append(dict(kind=kind,seed=seed,shuffle=shuffle,peak=peak,transfer=d['transfer_correct']))
        with Graph(db) as g:
            pins = {k:digest(g.node(k)) for k in g.keys()}
            t,h,_ = fixture('xor_control',66047,82019)
            lesson = dict(name='xor-control',seed=66047,train=t,holdout=h,approved=True)
            assert not obs.learn(g,lesson,SRC)['committed']
            rejects(lambda:obs.learn(g,dict(lesson,approved=False),SRC))
            rejects(lambda:obs.learn(g,dict(lesson,holdout=t[:64]),SRC))
            assert not g.has('iq:xor-control') and not g.event('learn:iq:xor-control')
            assert pins == {k:digest(g.node(k)) for k in g.keys()}
            for d in rows:
                _,_,test = fixture(d['kind'],d['seed'],d['shuffle'])
                assert g.predict('iq:'+d['kind'],[r[:-1] for r in test]) == d['predictions']
        report = dict(schema='BBYQ-Pauli-1',method=obs.IDENTITY,lowered_source=sk.digest(obs.LIB.encode()),
                      original_source=sk.digest(iq.SOURCE.read_bytes()), stock_strict=original['strict_1e8_equivalence'],
                      stock_peak_weight=original['max_weight_delta'],stock_peak_score=original['max_score_delta'],
                      stock_functional=original['functional_analytic_equivalence_verified'],
                      compiled_strict=all(r['strict_1e8'] for r in rows),
                      compiled_functional=all(r['functional_1e5'] for r in rows),
                      peak_weight=max(r['vs_analytic']['weights'] for r in rows),
                      peak_score=max(r['vs_analytic']['scores'] for r in rows),
                      transfer=sum(r['transfer_correct'] for r in rows),fresh_permutations=fresh,
                      graph_bytes=db.stat().st_size,xor_rejected=True,circuit_controls=gates,
                      peak_host_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                      peak_child_kib=resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss,
                      quantum_advantage_claim=False,rows=rows)
    (out/'observable-evidence.json').write_text(json.dumps(report,indent=2,allow_nan=False)+'\n')
    print('OBSERVABLE_PASS',report['compiled_strict'],report['peak_weight'],report['peak_score'])


if __name__ == '__main__':
    run()
