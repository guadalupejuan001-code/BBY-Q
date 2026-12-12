"""Withheld file experiments, matched shocks and an independent integer oracle."""
import argparse
from collections import Counter
import json
from pathlib import Path
import random
import resource
import tempfile
import time

import skills_i as sk
from lab_cell import Cell
from skill_graph import Graph, create, digest, rights
from strategy_i4 import Strategy, train, promote
from strategy_i5 import OPERATOR, Recovery, stage_candidate, restore_trial
from verify_graph import rejects
from verify_strategy import (TRAIN, EXAM, TRANSFER, observe, feedback, prepare, trial,
                             problems, score, score_trial, reference)

EXTRA = [(a,b) for a in range(1,7) for b in range(1,7) if (a,b) not in TRAIN+EXAM+TRANSFER]


def prob(ctx, j):
    return .8 if j == 4-ctx else .08


def collect(cell):
    rng = random.Random(57192)
    records = []
    for x in range(24):
        a,b = TRAIN[x%len(TRAIN)]
        for c in (0,1):
            for j in range(5):
                f = int(rng.random() < prob(c,j))
                records.append([x,a,b,c,j,*observe(cell,j,(x,a,b),c,f)])
    return records


def oracle(samples, effects, c, goal, horizon, limit):
    # Independent Python reference. No native tariffs, choices or confidence
    # enter the recursion. It consumes only the frozen rows and I.3 outputs.
    stats = {}
    tariff = []
    for j in range(len(effects[0])):
        rows = [s for s in samples if s[3:5] == [c,j]]
        n, good, cost = len(rows),sum(r[-1] for r in rows),sum(r[-2] for r in rows)
        if n >= 8 and good*4 >= n*3:
            stats[j] = good+1,n+2,cost*10000//n
            tariff.append((cost+good-1)//good)
        else:
            tariff.append(-1)
    table, actions = {}, []
    for t in range(horizon+1):
        for e in range(limit+1):
            for x in range(32):
                best, action = (1000000 if x == goal else 0), -1
                if t and x != goal:
                    unchanged = table[t-1,e-1,x] if e else 0
                    for j,(p,q,expense) in stats.items():
                        y = effects[x][j]
                        value = table.get((t-1,e,y),0)
                        if value:
                            v = (p*value+(q-p)*unchanged)//q-expense
                            if v > best:
                                best,action = v,j
                table[t,e,x] = best
                actions.append(action)
    return tariff, actions


def audit(agent, samples):
    count = 0
    for a,b,c,goal,h,limit in [(2,5,0,21,16,3),(5,4,1,2,16,3),(6,6,0,31,32,3),
                               (6,2,1,11,13,0),(2,1,0,0,1,1),(3,1,1,26,12,2)]:
        effects, price, _, actions = agent.schedule(a,b,c,goal,h,limit)
        expected_price, expected = oracle(samples,effects,c,goal,h,limit)
        assert price == expected_price and actions == expected
        count += len(actions)
    return count


def blind(agent, problem, act):
    # Additional control. Keep the cheapest I.4 continuation after a no-op
    # without invalidating the action or conditioning on the remaining retries.
    x,goal,a,b,c,h = problem
    effects,prices,_,moves = agent.table(a,b,c,goal,h)
    left, cost, steps = 3,0,[]
    status = 'exhausted'
    for t in range(h,0,-1):
        j = moves[32*t+x]
        if j == -1:
            status = 'abstained'
            break
        assert prices[j] > 0
        y, paid, ok = act(x,j)
        steps.append(dict(action=j,verified=bool(ok)))
        cost += paid
        if not ok:
            assert y == x
            if not left:
                break
            left -= 1
        else:
            assert effects[x][j] == y
            x = y
            if y == goal:
                status = 'reached'
                break
    return dict(status=status, cost=cost, steps=steps)


def matched(cell, old, new, cases, seed):
    rng = random.Random(seed)
    records = []
    modes = ['i4_one','i4_three','blind','i5_three']
    times = Counter()
    for problem in cases:
        start,goal,a,b,c,h = problem
        tape = [[rng.random() < prob(c,j) for j in range(5)] for _ in range(h)]
        effects,prices,_,_ = old.table(a,b,c,goal,h)
        feasible = reference(problem,effects,prices)[0] is not None
        event = dict(problem=problem, feasible=feasible, tape=digest(tape))
        for mode in modes:
            cell.reset(start)
            before = cell.calls

            def act(x,j):
                assert prices[j] > 0
                return cell.act(x,a,b,c,j,int(tape[cell.calls-before][j]))

            t0 = time.perf_counter()
            if mode == 'blind':
                out = blind(old,problem,act)
            else:
                policy = new if mode == 'i5_three' else old
                out = policy.run(problem, act, max_replans=1 if mode == 'i4_one' else 3)
            times[mode] += time.perf_counter()-t0
            assert cell.calls-before == len(out['steps']) <= h
            assert feasible or not out['steps']
            event[mode] = dict(**score_trial(dict(result=out)), status=out['status'],
                               actions=[s['action'] if s['verified'] else -1-s['action'] for s in out['steps']])
        records.append(event)
    measures = {mode:score([r[mode] for r in records]) for mode in modes}
    comparisons = {}
    for other in modes[:-1]:
        delta = Counter(r['i5_three']['success']-r[other]['success'] for r in records)
        comparisons[other] = dict(won=delta[1], lost=delta[-1], tied=delta[0])
    failures = Counter('unreachable' if not r['feasible'] else r['i5_three']['status']
                       for r in records if not r['i5_three']['success'])
    return dict(tape_seed=seed, split=digest(cases), totals=measures, paired_vs=comparisons,
                feasible=sum(r['feasible'] for r in records), failures=dict(failures),
                elapsed_ms={k:round(v*1000,2) for k,v in times.items()}, records=records)


def controls(policy, cold, cell):
    p = [4,15,2,5,0,16]
    def never(*_):
        raise AssertionError('Should have abstained')
    assert cold.run(p,never)['status'] == 'abstained'
    assert policy.run([*p[:4],2,16],never)['status'] == 'unknown_context'
    assert policy.run([31,0,2,5,0,16],never)['status'] == 'abstained'
    assert policy.run([*p[:1],*p[:1],*p[2:]],never)['status'] == 'reached'
    rejects(lambda: policy.run(p,never,max_replans=4))
    rejects(lambda: policy.run([*p[:-1],33],never))
    for reply in [(15,1,0),(4,1,1)]:
        out = policy.run(p,lambda *_: reply)
        assert out['status'] == 'unexpected_effect' and len(out['steps']) == 1
    for limit in range(4):
        cell.reset(p[0])
        out = policy.run(p,lambda x,j:cell.act(x,*p[2:5],j,1),max_replans=limit)
        assert out['status'] == 'exhausted' and len(out['steps']) == limit+1
    return dict(cold_abstains=True, unknown_abstains=True, mutation_stops=True,
                false_success_stops=True, max_attempts_on_permanent_rejection=4)


def run(path):
    t0 = time.perf_counter()
    create(path)
    with Cell() as cell:
        src = rights(cell.identity['source'], 'own-synthetic', True)
        exam = problems(EXAM,4802,12)
        with Graph(path) as g:
            effects, learned = prepare(g,cell,src)
            clean_rows = feedback(cell)
            clean = train(g,effects,clean_rows,2,src)
            original = [trial(clean,cell,p) for p in exam]
            receipt = promote(g,'cell',clean,clean_rows,original,src)
            assert receipt['committed']
            pins = {k:digest(g.node(k)) for k in g.keys()}
            samples = collect(cell)
            t = time.perf_counter()
            base = train(g,effects,samples,2,src)
            train_ms = (time.perf_counter()-t)*1000
            stage_candidate(g,'noise',base,samples,src)
            stage_candidate(g,'noise',base,samples,src)
            assert pins == {k:digest(g.node(k)) for k in g.keys()}
            stamp = digest(g.event('candidate:noise'))
            rejects(lambda: stage_candidate(g,'noise',base,samples[:-1],src))
        with Graph(path) as g:
            agent = restore_trial(g,'noise',src)
            assert agent.blob == base.blob
            rejects(lambda: restore_trial(g,'noise',rights('unrelated','owned',True)))
            old = Strategy(g,agent.model,agent.blob)
            clean = Strategy.restore(g,'cell')
            assert [trial(clean,cell,p) for p in exam] == original
            retained = [trial(clean,cell,p) for p in problems(TRANSFER,4803,24)]
            clean_total = score([score_trial(row) for row in retained])
            assert clean_total['success'] == 48 and clean_total['cost'] == 315
            cold = train(g,effects,[],2,src)
            guard = controls(agent,Recovery(g,cold.model,cold.blob),cell)
            verified_actions = audit(agent,samples)
            # A separate promotion check uses the original exam and horizon.
            # Never discard unreachable rows to turn it into a passing result.
            noisy_exam = [trial(agent,cell,p) for p in exam]
            exam_score = score([score_trial(t) for t in noisy_exam])
            assert not g.has('policy:noise')
            print('Exam',exam_score,'Oracle',verified_actions,flush=True)
            paired = matched(cell,old,agent,problems(TRANSFER,58933,32),58932)
            assert paired['totals']['i4_one'] == dict(cases=64,success=43,calls=280,cost=517,reward=3783)
            assert paired['totals']['i4_three'] == dict(cases=64,success=48,calls=306,cost=556,reward=4244)
            print('Paired',paired['totals'],flush=True)
            assert len(EXTRA) == 17 and set(EXTRA).isdisjoint(TRAIN+EXAM+TRANSFER)
            held = matched(cell,old,agent,problems(EXTRA,217129,64),217130)
            print('Held',held['totals'],flush=True)
            for sample in (paired, held):
                tally = sample['totals']
                assert tally['i5_three']['success'] > tally['i4_three']['success']
                assert tally['i5_three']['reward'] > tally['blind']['reward']
                assert tally['i5_three']['success'] <= sample['feasible']

            assert pins == {k:digest(g.node(k)) for k in g.keys()}
            assert stamp == digest(g.event('candidate:noise'))
            with g.transaction():
                g.log('evaluation:noise','trial_evaluation',src,operator=OPERATOR,trial=stamp,
                      exam=exam_score,original_pair=paired['totals'],new_pair=held['totals'],
                      promoted=False)
            count = cell.calls
        with Graph(path) as g:
            assert g.event('evaluation:noise')['data']['trial'] == stamp
            assert digest(g.node('policy:cell')) == pins['policy:cell']
            assert restore_trial(g,'noise',src).blob == base.blob
            assert not g.has('policy:noise')
        return dict(schema='BBYQ-Recovery-I5-1', operator=OPERATOR, fixture=cell.identity,
                    snapshot_bytes=len(base.blob),graph_bytes=path.stat().st_size,
                    training=dict(rows=len(samples),hash=digest(samples),ms=train_ms,
                                  active_effect_queries=sum(r['query_count'] for r in learned)),
                    native_reference_decisions=verified_actions,guards=guard,retained=clean_total,
                    preserved_nodes=len(pins),original_promotion=receipt,trial_exam=exam_score,
                    trial_unreached=[t['problem'] for t in noisy_exam if t['result']['status']!='reached'],
                    promoted=False,general_mastery=False,real_file_calls=count,
                    historical=paired,extra=held,new_parameter_pairs=EXTRA,
                    seeds=dict(exam=4802,train=57192,clean=4803,historical=58933,extra=217129),
                    action_encoding='verified j, rejected -1-j',
                    elapsed_ms=round(1000*(time.perf_counter()-t0),2),
                    process_max_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                    largest_child_rss_kib=resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--new-db',type=Path, help='Optional fresh laboratory graph, must not exist')
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        data = run(args.new_db or Path(tmp)/'policy.sqlite')
    output = sk.ROOT/'build/genesis/recovery-i5-evidence.json'
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    print('RECOVERY_AUDIT_PASS',data['real_file_calls'],'promoted',data['promoted'])
