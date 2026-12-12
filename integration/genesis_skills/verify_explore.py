"""Equal budgets, paired exposure tapes, held-out calibration and later recall."""
import argparse
from collections import Counter
import json
from pathlib import Path
import random
import time

import skills_i as sk
from continual_graph import checkpoint, inventory
from explore_i5 import explore
from lab_cell import Cell
from skill_graph import Graph, digest, rights
from strategy_i4 import Strategy, train
from strategy_i5 import restore_trial
from verify_graph import rejects
from verify_strategy import observe, problems, score_trial, score, trial, TRAIN, TRANSFER, EXAM
from verify_strategy_i5 import EXTRA

POOL = [[x,a,b] for x in range(7,19) for a,b in TRAIN]
RATES = [[.04,.11,.02,.09,.8],[.02,.07,.11,.8,.03]]


def channel(cell, seed, rates):
    tapes = [random.Random(seed+arm*2197) for arm in range(10)]
    def sample(x,a,b,c,j):
        return observe(cell,j,(x,a,b),c,int(tapes[c*5+j].random()<rates[c][j]))
    return sample


def reference(trace, observations):
    # Independent verification of each chosen measurement from its prefix.
    n,good = [0]*10,[0]*10
    for (arm,reported),r in zip(trace,observations,strict=True):
        def value(k):
            if n[k]<8:
                return 10**10-n[k]
            return (good[k]+1)*(n[k]-good[k]+1)*10**10//((n[k]+2)**2*(n[k]+3)**2)
        assert arm==max(range(10),key=value) and value(arm)==reported
        assert arm==r[3]*5+r[4]
        n[arm]+=1
        good[arm]+=r[-1]
    return n


def read(policy):
    return [policy.table(2,5,c,12,16)[1:3] for c in (0,1)]


def calibrate(pred,examples):
    err,groups = 0,{}
    for c,j,y in examples:
        p = pred[c][1][j]
        err += (p-y)**2
        groups.setdefault((c,j),[]).append(y)
    gap = sum(abs(pred[c][1][j]*len(values)-sum(values)) for (c,j),values in groups.items())
    return dict(brier=err/len(examples),mean_absolute_gap=gap/len(examples),
                excluded=[[j for j,v in enumerate(tariff) if v<0] for tariff,_ in pred],
                estimates=[v for _,v in pred])


def experiment(source,out):
    t0 = time.perf_counter()
    snap = checkpoint(source,out)
    with Cell() as cell:
        src = rights(cell.identity['source'],'own-synthetic',True)
        with Graph(out) as g:
            prior = {k:digest(g.node(k)) for k in g.keys()}
            base = Strategy.restore(g,'cell')
            draw = channel(cell,721983,RATES)
            start = cell.calls
            def run(name,budget,prior=None,observer=draw):
                return explore(g,name,'policy:cell',POOL,budget,observer,src,prior=prior)
            def disabled(*args):
                raise AssertionError('Unexpected experiment')
            rejects(lambda:run('out',1200,observer=disabled))
            rejects(lambda:run('bad',1,observer=lambda x,*_:(x+1,1,0)))
            assert not g.event('candidate:bad') and cell.calls == start
            first,one = run('pilot',100)
            assert first.blob == run('pilot',100,observer=disabled)[0].blob
            assert cell.calls-start == 100
            first_read = read(first)
            cold = train(g,base.effects,[],2,src)
            balanced_draw = channel(cell,721983,RATES)
            uniform_rows = [[x,a,b,c,j,*balanced_draw(x,a,b,c,j)] for x,a,b in POOL[:24]
                            for c in range(2) for j in range(5)]
            uniform = train(g,base.effects,uniform_rows,2,src)
            starter = digest(g.event('candidate:pilot'))
        with Graph(out) as g:
            before = cell.calls
            agent,two = explore(g,'extended','policy:cell',POOL,140,draw,src,prior='pilot')
            assert cell.calls-before==140
            rows = g.event('candidate:extended')['data']['observations']
            assert len(rows)==240 and rows[:100]==g.event('candidate:pilot')['data']['observations']
            arms = reference(one['trace']+two['trace'],rows)
            expected = train(g,agent.effects,rows,2,src)
            assert read(expected)==read(agent)
            # In a different environment the agent sees a different failure pattern.
            # All effects, prices, feature pool and initial acquisition rules are fixed.
            inverse = [list(reversed(row)) for row in RATES]
            swapped,three = explore(g,'perturbed','policy:cell',POOL,240,
                                    channel(cell,721983,inverse),src)
            changed = sum(a[0]!=b[0] for a,b in zip(one['trace']+two['trace'],three['trace'],strict=True))
            assert changed and read(swapped)!=read(agent)
            stamp = digest(g.event('candidate:extended'))
        with Graph(out) as g:
            agent = restore_trial(g,'extended',src)
            cold = Strategy(g,cold.model,cold.blob)
            uniform = Strategy(g,uniform.model,uniform.blob)
            assert read(restore_trial(g,'pilot',src))==first_read
            assert digest(g.event('candidate:pilot'))==starter
            observe_test = channel(cell,921763,RATES)
            reserved = [(c,j,observe_test(x,a,b,c,j)[-1]) for x in range(32)
                        for a,b in TRANSFER for c in range(2) for j in range(5)]
            scores = {k:calibrate(read(p),reserved) for k,p in
                      [('cold',cold),('uniform',uniform),('active',agent)]}
            scores['pilot'] = calibrate(first_read,reserved)
            assert scores['active']['brier'] < scores['cold']['brier']
            assert scores['active']['excluded']==[[4],[3]]
            exam = [trial(agent,cell,p) for p in problems(EXAM,4802,12)]
            gate = score([score_trial(r) for r in exam])
            problems2 = problems(EXTRA,921764,32)
            rng = random.Random(921765)
            results = {k:[] for k in ('uniform','active','active_i4')}
            from strategy_i5 import Recovery
            players = dict(uniform=Recovery(g,uniform.model,uniform.blob),active=agent,
                           active_i4=Strategy(g,agent.model,agent.blob))
            for p in problems2:
                tape = [[rng.random()<v for v in RATES[p[4]]] for _ in range(p[-1])]
                for mode,who in players.items():
                    cell.reset(p[0])
                    start = cell.calls
                    def act(x,j):
                        return cell.act(x,*p[2:5],j,int(tape[cell.calls-start][j]))
                    result = who.run(p,act)
                    results[mode].append(score_trial(dict(result=result)))
            totals = {mode:score(rows) for mode,rows in results.items()}
            assert prior=={k:digest(g.node(k)) for k in g.keys()}
            assert stamp==digest(g.event('candidate:extended'))
            report = dict(schema='BBYQ-Active-I5-1',initial_graph=snap['root'],preserved_nodes=len(prior),
                          restored_first_trial=True,incremental_matches_replay=True,training_pool=POOL,
                          train_seed=721983,rates=RATES,first=one,continuation=two,per_arm=arms,
                          changed_after_rate_reversal=changed,calibration_seed=921763,
                          heldout_observations=len(reserved),calibration=scores,trial_exam=gate,
                          transfer_seeds=[921764,921765],paired_results=totals,
                          promoted=False,real_file_calls=cell.calls,elapsed_ms=(time.perf_counter()-t0)*1000)
            with g.transaction():
                g.log('evaluation:extended','trial_evaluation',src,trial=stamp,exam=gate,
                      paired=totals,calibration=scores,promoted=False)
    assert inventory(source)['root']==snap['root']
    return report


if __name__=='__main__':
    p = argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('target',type=Path)
    args = p.parse_args()
    report = experiment(args.source,args.target)
    (sk.ROOT/'build/genesis/explore-evidence.json').write_text(json.dumps(report,indent=2)+'\n')
    print('ACTIVE_PASS',report['per_arm'],report['changed_after_rate_reversal'],
          {k:v['brier'] for k,v in report['calibration'].items()},report['paired_results'],report['trial_exam'])
