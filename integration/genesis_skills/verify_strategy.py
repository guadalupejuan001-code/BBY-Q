"""Independent examiner. No action semantics, reference paths or goals in training."""
import heapq
import json
from pathlib import Path
import random
import tempfile
import time

import skills_i as sk
from lab_cell import Cell
from skill_graph import Graph, create, digest, rights
from strategy_i4 import Strategy, feature, promote, train
from verify_graph import rejects

TRAIN = [(a, b) for a in range(1,4) for b in range(1,4)]
EXAM = [(1,4),(4,1),(2,4),(4,2)]
TRANSFER = [(2,5),(3,5),(5,2),(6,3),(5,4),(5,5)]
assert len(set(TRAIN+EXAM+TRANSFER)) == len(TRAIN+EXAM+TRANSFER)


def observe(cell, action, row, ctx=0, fault=0):
    x, a, b = row[:3]
    cell.reset(x)
    return cell.act(x, a, b, ctx, action, fault)


def prepare(g, cell, source):
    r = random.Random(7721)
    # A general library. Include distracting models and never nominate winning operands.
    for name, fn in [('u', lambda a,b:a+b), ('v', lambda a,b: a*b),
                     ('w', lambda a,b:abs(a-b)), ('k', lambda a,b:max(a,b))]:
        rows = []
        while len(rows) < 64:
            v = [r.randrange(-12,13) for _ in range(4)]
            if v[-1] != 0 and v not in [x[:4] for x in rows]:
                rows.append([*v,fn(v[1],v[2])])
        data = dict(name=name, train=rows[:48], holdout=rows[48:], kind='expression', approved=True)
        assert g.learn('i2', data, source, ['I-07'])['committed']
    effects, results = [], []
    for action in range(5):
        name = 'effect-'+str(action)
        vs = [feature(x,a,b) for a,b in TRAIN for x in range(32)]
        r.shuffle(vs)
        def consequence(v):
            return observe(cell, action, v)[0]
        initial = [feature(0,1,1), feature(1,1,1)]
        pool = [v for v in vs if v not in initial][:36]
        # Disjoint single-action exam drawn from the training parameter domain.
        test = [v for v in vs if v not in initial and v not in pool][:24]
        p = dict(name=name, domain='numeric', initial=[[*v, consequence(v)] for v in initial],
                 pool=pool, max_queries=len(pool), oracle_id=cell.identity['source'], approved=True)
        exam = [[*v, consequence(v)] for v in test]
        before = cell.calls
        rec = g.learn('page', p, source, ['I-17','III-08'], observe=consequence, exam=exam)
        assert rec['committed'] and rec['query_count'] == cell.calls-before, rec
        effects.append('page:'+name)
        results.append(rec)
    assert sum(x['query_count'] for x in results) > 0
    assert {'i2:u','i2:v'} <= set(k for rec in results for k in rec['dependencies'])
    return effects, results


def feedback(cell):
    # No policy targets. Measure context-dependent costs from real file responses.
    rows = []
    for ctx in range(2):
        for k in range(5):
            for x in range(8,20):
                a, b = TRAIN[(x+3*k+ctx)%len(TRAIN)]
                rows.append([x, a, b, ctx, k, *observe(cell, k, (x,a,b), ctx)])
    return rows


def problems(pairs, seed, count):
    rng = random.Random(seed)
    cases = []
    for i in range(count):
        a,b = pairs[i%len(pairs)]
        x,y = rng.sample(range(32),2)
        while abs(x-y) < 7:
            x,y = rng.sample(range(32),2)
        for c in (0,1):
            cases.append([x,y,a,b,c,16])
    assert len(set(tuple(p) for p in cases)) == len(cases)
    return cases


def trial(agent, cell, p, fault=-1):
    cell.reset(p[0])
    start = cell.calls
    def act(x, j):
        return cell.act(x, *p[2:5], j, int(cell.calls-start == fault))
    outcome = agent.run(p, act)
    assert len(outcome['steps']) == cell.calls-start <= p[-1]
    assert all(s['prediction'] == s['observed'] for s in outcome['steps'] if s['verified'])
    return dict(problem=p, result=outcome)


def reference(p, effects, prices, denied=-1):
    # Independent heap search, with the SAME learned transition and tariff data.
    x, goal, _, _, _, budget = p
    queue, best = [(0,x,0,[])], {}
    while queue:
        cost, state, depth, path = heapq.heappop(queue)
        if state == goal:
            return cost,path
        if depth == budget or cost >= best.get((state,depth), 10**9):
            continue
        best[state,depth] = cost
        for j, y in enumerate(effects[state]):
            if j != denied and 0 <= y < 32 and prices[j] > 0:
                heapq.heappush(queue, (cost+prices[j],y,depth+1,path+[j]))
    return None, []


def baseline(cell, p, mode, effects, prices, rng):
    x, goal, a, b, c, horizon = p
    cell.reset(x)
    cost = 0
    for t in range(horizon):
        choices = [j for j,y in enumerate(effects[x]) if 0 <= y < 32 and prices[j] > 0]
        if mode == 'random':
            action = rng.choice(choices)
        elif mode == 'sequential':
            action = min(choices, key=lambda j:(j-t)%len(prices))
        else:
            action = min(choices, key=lambda j: (abs(effects[x][j]-goal),prices[j],j))
        x, paid, ok = cell.act(x,a,b,c,action)
        cost += paid
        if x == goal and ok:
            break
    return dict(success=int(x == goal), calls=t+1, cost=cost)


def score(rows):
    return dict(cases=len(rows), **{k:sum(r[k] for r in rows) for k in ('success','calls','cost')},
                reward=sum(100*r['success']-r['cost'] for r in rows))


def score_trial(t):
    r = t['result']
    return dict(success=int(r['status']=='reached'), calls=len(r['steps']), cost=r['cost'])


def evaluate(g, agent, cell, transfer, cold):
    rng = random.Random(8807)
    rates = {k:[] for k in ('cold','learned','random','sequential','greedy','exact')}
    records = []
    def no_act(*args):
        raise AssertionError('Unexpected cold action')
    for p in transfer:
        raw = trial(agent, cell, p)
        effects, price, _, _ = agent.table(p[2], p[3], p[4], p[1], p[-1])
        optimal, path = reference(p, effects, price)
        assert optimal == raw['result']['cost'] and raw['result']['status']=='reached', (raw,optimal)
        assert cold.run(p, no_act)['status'] == 'abstained'
        rates['cold'].append(dict(success=0,calls=0,cost=0))
        rates['learned'].append(score_trial(raw))
        rates['exact'].append(dict(success=1,calls=len(path),cost=optimal))
        for mode in ('random','sequential','greedy'):
            rates[mode].append(baseline(cell,p,mode,effects,price,rng))
        records.append(raw)
    choices = [[s['action'] for s in r['result']['steps']] for r in records]
    different = sum(p!=q for p,q in zip(choices[::2], choices[1::2]))
    assert different and max(map(len,choices)) >= 3
    totals = {k:score(v) for k,v in rates.items()}
    assert totals['learned']['reward'] > max(totals[k]['reward'] for k in ('random','sequential','greedy'))
    return totals, records, dict(context_switches=different, pairs=len(records)//2,
                                  multistep=sum(len(x)>1 for x in choices), max_steps=max(map(len,choices)))


def counterfactual(g, agent, observations, cell, src, records):
    # Permute only observed prices, leaving effects, context labels and the
    # Bellman operator unchanged. No transfer feedback during either fit.
    tariff = {(r[3],r[4]):r[6] for r in observations}
    swapped = [[*r[:6],tariff[1-r[3],r[4]],r[7]] for r in observations]
    other = train(g, agent.effects, swapped, 2, src)
    altered = [trial(other, cell, t['problem']) for t in records]
    def choices(t):
        return [s['action'] for s in t['result']['steps']]
    changed = sum(choices(t) != choices(w) for t, w in zip(records, altered))
    assert changed and all(choices(t) == choices(records[i ^ 1]) for i,t in enumerate(altered))
    total = score([score_trial(t) for t in altered])
    assert total['cost'] > sum(t['result']['cost'] for t in records)
    return dict(changed_sequences=changed, swapped=total, changed_only='training costs')


def noisy_channel(g, effects, cell, src):
    rng = random.Random(57192)
    # Random failures of a typed action, not labels for which action to take.
    def sample(x, pair, c, k):
        failure = rng.random() < (.8 if k == 4-c else .08)
        a,b = pair
        return [x,a,b,c,k,*observe(cell,k,(x,a,b),c,int(failure))]
    samples = [sample(x, TRAIN[x%len(TRAIN)], c, k)
               for x in range(24) for c in (0,1) for k in range(5)]
    calibrated = train(g,effects,samples,2,src)
    blocked, brier = [], []
    for c in (0,1):
        _, prices, conf, _ = calibrated.table(2,5,c,22,16)
        assert prices[4-c] == -1
        blocked.append(dict(context=c, excluded=[k for k,v in enumerate(prices) if v < 0],
                            probability=conf))
        for x in range(32):
            for k in range(5):
                row = sample(x,TRANSFER[x%len(TRANSFER)],c,k)
                brier.append((conf[k]-row[-1])**2)
    error = sum(brier)/len(brier)
    assert error < .25
    # Each episode gets independent faults. Report failures as well as successes.
    trials = []
    for p in problems(TRANSFER, 57193, 16):
        cell.reset(p[0])
        def act(x, j):
            failure = rng.random() < (.8 if j == 4-p[4] else .08)
            return cell.act(x,*p[2:5],j,int(failure))
        trials.append(dict(problem=p, result=calibrated.run(p,act)))
    # Fresh paired trials. Match the random shock by case, step and action,
    # even when the policies diverge or stop consuming observations.
    paired = {1: [], 3: []}
    shocks = random.Random(58932)
    for problem in problems(TRANSFER,58933,32):
        tape = [[shocks.random() for _ in effects] for _ in range(problem[-1])]
        for limit in paired:
            cell.reset(problem[0])
            start = cell.calls
            def paired_action(x, j):
                fault = tape[cell.calls-start][j] < (.8 if j == 4-problem[4] else .08)
                return cell.act(x,*problem[2:5],j,int(fault))
            out = calibrated.run(problem, paired_action, max_replans=limit)
            paired[limit].append(score_trial(dict(result=out)))
    return dict(paired={str(k):score(v) for k,v in paired.items()}, pair_seeds=[58932,58933],
                seed=57192, goal_seed=57193, training=len(samples), heldout=len(brier),
                brier=error, prior_brier=.25, estimates=blocked,
                totals=score([score_trial(t) for t in trials]), episodes=trials)


def run(root):
    path = root/'policy.sqlite'
    create(path)
    start = time.perf_counter()
    with Cell() as cell:
        src = rights(cell.identity['source'], 'own-synthetic', True)
        rejects(lambda: cell.act(0,1,1,1,'echo',0))
        with Graph(path) as g:
            effects, learned = prepare(g, cell, src)
            observations = feedback(cell)
            candidate = train(g, effects, observations, 2, src)
            train_ms = 1000*(time.perf_counter()-start)
            exam = [trial(candidate, cell, p) for p in problems(EXAM, 4802, 12)]
            bad = [*exam[:-1],trial(candidate, cell, exam[-1]['problem'], 0)]
            assert not promote(g, 'bad', candidate, observations, bad, src)['committed']
            assert not g.has('policy:bad')
            receipt = promote(g,'cell',candidate,observations,exam,src)
            assert receipt['committed']
            model_bytes = len(candidate.blob)
            del candidate
        # Reopen all stores after the withheld goals have been chosen separately.
        transfer = problems(TRANSFER, 4803, 24)
        with Graph(path) as g:
            policy = Strategy.restore(g,'cell')
            stamp = digest(g.node('policy:cell'))
            surprise = policy.run(transfer[0], lambda x, j: ((x+3)%32,1,0))
            assert surprise['status'] == 'unexpected_effect' and len(surprise['steps']) == 1
            cold = train(g, effects, [], 2, src)
            assert [trial(policy, cell, t['problem']) for t in exam] == exam
            totals, records, depth = evaluate(g, policy, cell, transfer, cold)
            ablation = counterfactual(g, policy, observations, cell, src, records)
            noisy = noisy_channel(g, effects, cell, src)
            faults = [trial(policy, cell, p, 0) for p in problems(TRANSFER,4804,12)]
            assert all(not r['result']['steps'][0]['verified'] for r in faults)
            recovered = [r for r in faults if r['result']['status']=='reached']
            assert recovered and all(len(r['result']['steps']) >= 2 and
                r['result']['steps'][0]['action'] != r['result']['steps'][1]['action'] for r in recovered)
            refused = [trial(policy, cell, [*p[:4],2,p[5]]) for p in transfer[::2]]
            assert all(t['result']['status']=='unknown_context' and not t['result']['steps'] for t in refused)
            assert policy.run([0,31,1,1,0,1], None)['status'] == 'abstained'
            assert digest(g.node('policy:cell')) == stamp
            with g.transaction():
                g.log('transfer:policy:cell','evaluation',src,model=stamp, split=digest(transfer),
                      correct=totals['learned']['success'], total=len(transfer), passed=True)
                for i, event in enumerate(records+faults+refused):
                    g.log(f'cell:{i}', 'visible_outcome', src, **event)
            return dict(schema='BBYQ-Strategy-I4', native_XI=True, fixture=cell.identity,
                        train_ms=train_ms, policy_bytes=model_bytes, graph_bytes=path.stat().st_size,
                        price_control=ablation, noisy=noisy, policy_receipt=receipt, effects=learned, calibration_examples=len(observations),
                        promotion=exam, transfer=records, comparisons=totals, depth=depth,
                        fault_trials=faults, recovered=len(recovered), ood_abstained=len(refused),
                        verified_reopen=True, seed_by_split=[7721,4802,4803,4804,8807],
                        unprivileged=True, open_and_socket_blocked=True, real_file_calls=cell.calls,
                        whole_run_ms=1000*(time.perf_counter()-start), general_mastery=False)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        result = run(Path(tmp))
        path = sk.ROOT/'build/genesis/strategy-evidence.json'
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(result, indent=2)+'\n')
        print('STRATEGY_PASS', result['comparisons'], result['depth'], result['recovered'])
