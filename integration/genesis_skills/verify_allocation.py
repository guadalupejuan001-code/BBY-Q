"""Prospective replication of the active/uniform comparison on fresh tapes."""
import argparse
import json
from pathlib import Path
import statistics
import tempfile
import time

import skills_i as sk
from skill_graph import Graph, rights
from continual_graph import checkpoint, inventory
from verify_explore import POOL, RATES, channel, calibrate, read
from verify_strategy import observe, TRANSFER
from lab_cell import Cell
from strategy_i4 import Strategy, train
from explore_i5 import explore


def repeat(source):
    t = time.perf_counter()
    rows = []
    stamp = inventory(source)
    with tempfile.TemporaryDirectory() as tmp,Cell() as cell:
        out = Path(tmp)/'replicas.sqlite'
        checkpoint(source,out,expected=stamp['root'])
        src = rights(cell.identity['source'],'own-synthetic',True)
        with Graph(out) as g:
            policy = Strategy.restore(g,'cell')
            for index in range(16):
                seed = 305311+index*613
                fixed = channel(cell,seed,RATES)
                fixed_rows = [[x,a,b,c,j,*fixed(x,a,b,c,j)] for x,a,b in POOL[:24]
                              for c in range(2) for j in range(5)]
                uniform = train(g,policy.effects,fixed_rows,2,src)
                agent,rec = explore(g,'run-'+str(index),'policy:cell',POOL,240,
                                    channel(cell,seed,RATES),src)
                check = channel(cell,seed+71,RATES)
                test = [(c,j,check(x,a,b,c,j)[-1]) for x in range(32)
                        for a,b in TRANSFER for c in range(2) for j in range(5)]
                evaluations = {}
                for name,model in [('active',agent),('uniform',uniform)]:
                    predictions = read(model)
                    value = calibrate(predictions,test)
                    value['true_probability_mse'] = sum(
                        (predictions[c][1][j]-(1-RATES[c][j]))**2 for c in range(2) for j in range(5))/10
                    evaluations[name] = value
                rows.append(dict(seed=seed,test_seed=seed+71,active_cost=rec['measured_cost'],
                                 fixed_cost=sum(r[-2] for r in fixed_rows),**evaluations))
                print(index, *(round(evaluations[m]['brier'],6) for m in ('active','uniform')),flush=True)
        assert cell.calls == 16*(480+1920) and stamp==inventory(source)
    summary = {}
    for k in ('brier','true_probability_mse','mean_absolute_gap'):
        margins = [r['active'][k]-r['uniform'][k] for r in rows]
        summary[k] = dict(active=statistics.mean(r['active'][k] for r in rows),
                          uniform=statistics.mean(r['uniform'][k] for r in rows),
                          active_wins=sum(d<0 for d in margins),mean_diff=statistics.mean(margins),
                          median_diff=statistics.median(margins))
    return dict(schema='BBYQ-Allocation-1',runs=rows,summary=summary,real_file_calls=cell.calls,
                fixed_budget_per_rule=240,heldout_per_pair=1920,elapsed_ms=1000*(time.perf_counter()-t))


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('graph',type=Path)
    report = repeat(p.parse_args().graph)
    (sk.ROOT/'build/genesis/allocation-evidence.json').write_text(json.dumps(report,indent=2)+'\n')
    print('ALLOCATION_PASS',report['summary'])
