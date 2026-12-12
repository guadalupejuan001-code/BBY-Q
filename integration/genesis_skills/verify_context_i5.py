"""Paired transfer to new episodes after an independently charged calibration."""
import argparse
from collections import Counter
import json
from pathlib import Path
import random
import subprocess
import sys
import time

import skills_i as sk
from context_i5 import Profiles
from skill_graph import Graph, digest
from continual_graph import inventory
from lab_cell import Cell
from verify_graph import rejects
from verify_strategy import problems, TRAIN, TRANSFER, EXAM, observe, score, score_trial, reference
from verify_explore import RATES
from verify_strategy_i5 import EXTRA

FIXTURES = {
    'steady': ([[0.]*5 for _ in range(2)],'policy:cell'),
    'disturbed': (RATES,'candidate:extended'),
    'reversed': ([r[::-1] for r in RATES],'candidate:perturbed'),
    'stalled': ([[1.]*5 for _ in range(2)],None)
}


def calibrate(cell, rates, seed):
    rng = random.Random(seed)
    return [[x,a,b,c,j,*observe(cell,j,(x,a,b),c,int(rng.random()<rates[c][j]))]
            for x,a,b in [(20+i%3,a,b) for i,(a,b) in enumerate(TRAIN[:8])]
            for c in (0,1) for j in range(5)]


def assess(cell,profiles,match,rates,problems,seed):
    rng = random.Random(seed)
    runs = {k:[] for k in profiles.models}
    for case in problems:
        x,goal,a,b,c,h = case
        tape = [[int(rng.random()<r) for r in rates[c]] for _ in range(h)]
        for k,agent in profiles.models.items():
            cell.reset(x)
            before=cell.calls
            trial=agent.run(case,lambda s,j:cell.act(s,a,b,c,j,tape[cell.calls-before][j]),max_replans=3)
            assert cell.calls-before==len(trial['steps'])<=16 and h==16
            runs[k].append(dict(problem=case,result=trial))
    totals={k:score([score_trial(t) for t in ts]) for k,ts in runs.items()}
    choice=match['profile']
    picked=totals[choice] if choice else None
    failures=[]
    for t in runs.get(choice,[]):
        if t['result']['status']=='reached':
            continue
        p=t['problem']
        effects,prices,_,_=profiles.models[choice].table(*p[2:5],p[1],16)
        for limit in range(1,33):
            price,_=reference([*p[:5],limit],effects,prices)
            if price is not None:
                break
        failures.append(dict(problem=p,status=t['result']['status'],attempts=len(t['result']['steps']),
                             minimum_steps=limit if price is not None else None))
    return dict(fixed=totals,chosen=picked,tape_seed=seed,split=digest(problems),failures=failures,
                trace_hash=digest(runs),observations=match,
                net_reward=picked['reward']-match['probe_cost'] if picked else -match['probe_cost'])


def run(source):
    start=time.perf_counter()
    snap=inventory(source)
    reports={}
    with Cell() as cell,Graph(source) as g:
        models=Profiles(g,'cell',['extended','perturbed'])
        assert models.select([])['status']=='insufficient'
        for n,(name,(rates,expected)) in enumerate(FIXTURES.items()):
            trials=[]
            for i in range(16):
                seed=239357+4096*n+i
                rows=calibrate(cell,rates,seed)
                match=models.select(rows)
                trials.append(match)
                if n==i==0:
                    sample=rows
                    rejects(lambda:models.select(rows+[rows[0]]))
                    bad=[list(v) for v in rows]
                    bad[0][5]+=1
                    rejects(lambda:models.select(bad))
                    assert match==models.select(rows)
            # The very first calibration is fixed in advance. No retry until a
            # match. The following outcomes never enter model selection.
            first=trials[0]
            reports[name]=dict(choices=dict(Counter(r['profile'] or 'abstain' for r in trials)),
                               expected=expected,correct=sum(r['profile']==expected for r in trials),
                               matches=trials,calibration_seed0=239357+4096*n)
            if name=='stalled':
                assert all(r['profile'] is None for r in trials)
                continue
            split=problems(TRANSFER+EXTRA,621799,24)
            for params in [(TRANSFER,4803,24),(TRANSFER,58933,32),(EXTRA,217129,64),(EXTRA,921764,32)]:
                assert set(map(tuple,split)).isdisjoint(map(tuple,problems(*params)))
            reports[name]['transfer']=assess(cell,models,first,rates,split,783763)
            if name=='steady':
                reports[name]['old_exam']=assess(cell,models,first,rates,problems(EXAM,4802,12),359913)
        observed_calls=cell.calls
        assert reports['steady']['old_exam']['chosen']['success']==24
        assert all(x['correct']>=12 for x in reports.values())
        assert len({r['matches'][0]['profile'] for r in reports.values()})==4
    with Graph(source) as g:
        assert Profiles(g,'cell',['extended','perturbed']).select(sample)==reports['steady']['matches'][0]
    cli=Path(__file__).with_name('bbyq_i5.py')
    again=json.loads(subprocess.check_output([sys.executable,cli,source,'profile',json.dumps(sample),
                                             'extended','perturbed']))
    assert again==reports['steady']['matches'][0] and not again['executed']
    assert inventory(source)==snap
    tests=[r['transfer'] for r in reports.values() if 'transfer' in r]
    summary={}
    for key in ['selector',*models.models]:
        rows=[r['chosen'] if key=='selector' else r['fixed'][key] for r in tests]
        summary[key]={k:sum(x[k] for x in rows) for k in rows[0]}
        extra=sum(r['observations']['probe_cost'] for r in tests) if key=='selector' else 0
        calls=sum(r['observations']['probes'] for r in tests) if key=='selector' else 0
        summary[key].update(extra_calls=calls,extra_cost=extra,net=summary[key]['reward']-extra)
    return dict(schema='BBYQ-Profile-test-1',source=snap,mode='independent reversible laboratory',
                combined_equal_batches=summary,
                calibration_calls_per_batch=80,tests_per_condition=16,per_goal_horizon=16,
                physical_calls=observed_calls,profiles=models.probabilities,conditions=reports,
                promoted=False,probe_example=sample,elapsed_s=time.perf_counter()-start)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('source',type=Path)
    result=run(parser.parse_args().source)
    (sk.ROOT/'build/genesis/context-i5-evidence.json').write_text(json.dumps(result,indent=2)+'\n')
    for k,r in result['conditions'].items():
        print(k,r['choices'],r.get('transfer',{}).get('chosen'),r.get('transfer',{}).get('net_reward'))
