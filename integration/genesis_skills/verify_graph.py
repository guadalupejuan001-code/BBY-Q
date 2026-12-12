"""Read-only legacy migration, disjoint exams and growth across native page pairs."""
import itertools
import json
from pathlib import Path
import random
import sqlite3
import tempfile
import time

import skills_i as sk
import skills_i2 as i2
import skills_i3 as i3
import skills_iq as iq
from skill_graph import Graph, create, rights, curriculum
from verify_skills_i import lesson
from verify_skills_iq import fixture
from verify_skills_i3 import task, source_lesson


SOURCE = rights('graph-fixtures-v1', 'own-synthetic', True)


def rejects(fn):
    try:
        fn()
    except (ValueError, KeyError):
        return True
    raise AssertionError('Invalid case accepted')


def migration(root):
    original = root/'original.sqlite'
    graph = root/'graph.sqlite'
    sk.init(original)
    create(graph)
    assert sk.learn(original, lesson('literal', (2, 5), 817))['committed']
    source_lesson(original, 'sum', lambda a,b,c,d: b+c, 2017)
    train, hold, test = fixture('cross_group', 44689, 82017)
    assert iq.learn(original, dict(name='gate', seed=44689, train=train, holdout=hold, approved=True))['committed']
    def env(v):
        return v[0]*v[3]+v[1]+v[2]
    p = dict(domain='binary', name='joint', oracle_id='binary-own', approved=True, max_queries=44,
             initial=[[*v[:8], env(v)] for v in train[:2]], pool=[v[:8] for v in train[2:46]])
    exam = [[*v[:8], env(v)] for v in test[:32]]
    before = i3.learn(original, p, env, exam)
    assert before['committed'] and 'iq:gate' in before['quantum_dependencies']
    features = [v[:8] for v in test[32:]]
    expected = i3.predict(original, 'joint', features)['predictions']
    checksum = sk.digest(original.read_bytes())
    with Graph(graph) as g:
        keys = g.import_bank(original, SOURCE)
        assert len(keys) == 4 and g.import_bank(original, SOURCE) == keys
        assert g.predict('i3:joint', features) == expected == [env(v) for v in features]
        assert g.predict('iq:gate', features) == iq.predict(original, 'gate', features)['predictions']
        assert g.predict('i1:literal', features) == [v[2]*v[5] for v in features]
        assert g.predict('i2:sum', [v[:4] for v in features]) == [v[1]+v[2] for v in features]
        p['name'] = 'rediscovered'
        fresh = g.learn('page', p, SOURCE, observe=env, exam=exam, page_size=1)
        assert fresh['committed'] and fresh['quantum_dependencies'] == ['iq:gate'], fresh
        assert g.transfer('page:rediscovered', [[*v, env(v)] for v in features], SOURCE)['passed']
        assert sk.digest(original.read_bytes()) == checksum
    with Graph(graph) as g:
        assert g.predict('page:rediscovered', features) == expected
        sha = g.node('iq:gate')['snapshot']
        g.db.execute("UPDATE payload SET snapshot=X'00' WHERE sha=?", (sha,))
        rejects(lambda: g.predict('page:rediscovered', features))
        rejects(lambda: g.predict('i3:joint', features))
    with sqlite3.connect(original) as db:
        db.execute("UPDATE genesis_skill_i3_receipts SET receipt=X'00'")
    other = root/'refused.sqlite'
    create(other)
    with Graph(other) as g:
        rejects(lambda: g.import_bank(original, SOURCE))
        assert not list(g.keys())
    return dict(restored=keys, original_unchanged=True, rows_per_bank=len(features),
                hybrid=fresh, dependency_damage_rejected=True, atomic_import_rollback=True)


def growth(root):
    path = root/'growing.sqlite'
    create(path)
    start = time.perf_counter()
    r = random.Random(3471)
    tasks = [('sum', lambda v: v[0]+v[1])]
    for op, pairs in [('mul', itertools.combinations_with_replacement(range(4), 2)),
                      ('min', itertools.combinations(range(4), 2)),
                      ('max', itertools.combinations(range(4), 2)),
                      ('lt', itertools.permutations(range(4), 2))]:
        for i, j in pairs:
            def rule(v, i=i, j=j, op=op):
                x, y = v[i], v[j]
                return {'mul': x*y, 'min': min(x,y), 'max': max(x,y), 'lt': int(x<y)}[op]
            tasks.append((f'{op}-{i}-{j}', rule))
    tasks.append(('diff', lambda v: v[2]-v[3]))
    probes = {}
    with Graph(path) as g:
        for name, fn in tasks:
            vs = [[r.randrange(-16, 17) for _ in range(4)] for _ in range(80)]
            rows = [[*v, fn(v)] for v in vs]
            data = dict(name=name, train=rows[:32], holdout=rows[32:48], kind='expression', approved=True)
            assert g.learn('i2', data, SOURCE, ['I-07'])['committed']
            key = 'i2:'+name
            assert g.transfer(key, rows[48:], SOURCE)['passed']
            probes[key] = rows[48:]
        assert len(probes) > i3.BANK
        load_ms = 1000*(time.perf_counter()-start)
        initial_bytes = path.stat().st_size
        def consequence(a,b,c,d):
            return (a+b)*(c-d)
        p, exam, test = task('bridge', consequence, 19011, True)
        calls = []
        def observe(v):
            assert list(v) in p['pool']
            calls.append(v)
            return consequence(*v[:4])
        def train(**kw):
            return g.learn('page', p, SOURCE, observe=observe, exam=exam, **kw)
        rejects(lambda: train(max_pairs=1))
        assert calls == []
        rec = train()
        assert rec['committed'] and set(rec['dependencies']) == {'i2:sum', 'i2:diff'}, rec
        assert rec['trace'][0]['pairs'] == 3
        assert train() == rec and rec['query_count'] == len(calls)
        rejects(lambda: g.transfer('page:bridge', exam, SOURCE))
        assert g.transfer('page:bridge', test, SOURCE)['passed']
        rejects(lambda: g.predict('page:bridge', [[0]*8]*129, max_rows=128))
        rejects(lambda: train(page_size=12))
        rejects(lambda: g.learn('page', p, {**SOURCE, 'approved': False}, observe=observe, exam=exam))
        p['name'] = 'refused'
        exam[0][-1] += 1
        assert train()['status'] == 'holdout_rejected' and not g.has('page:refused')
        assert not g.event('learn:page:refused')
    start = time.perf_counter()
    with Graph(path) as g:
        for k, rows in probes.items():
            assert g.predict(k, [v[:4] for v in rows]) == [v[-1] for v in rows]
        rows = [[r.randrange(-10, 11) for _ in range(8)] for _ in range(513)]
        assert g.predict('page:bridge', rows) == [consequence(*v[:4]) for v in rows]
        count = len(list(g.keys()))
        unique_bytes = g.db.execute('SELECT sum(length(snapshot)) FROM payload').fetchone()[0]
    return dict(models_before=len(tasks), models_after=count, db_bytes_before=initial_bytes,
                db_bytes_after=path.stat().st_size, distinct_checkpoint_bytes=unique_bytes,
                load_ms=load_ms, restore_and_predict_ms=1000*(time.perf_counter()-start),
                retained_predictions=len(tasks)*32, paginated_predictions=len(rows), bridge=rec,
                failed_promotion_rolled_back=True, budget_rejected_without_query=True)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        result = dict(schema='BBYQ-Graph-v1', catalog=len(curriculum()),
                      migration=migration(Path(tmp)), growth=growth(Path(tmp)))
        assert result['catalog'] == 625
        output = sk.ROOT/'build/genesis/graph-evidence.json'
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(result, indent=2)+'\n')
        print('GRAPH_PASS', result['growth']['models_after'], result['migration']['restored'])
