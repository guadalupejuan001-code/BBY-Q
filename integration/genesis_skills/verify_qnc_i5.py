"""QNC replay in graph, with transfer disjoint from the original selection gate."""
import argparse
import json
from pathlib import Path
import resource
import subprocess
import sys
import tempfile
import time

import skills_i as sk
import qnc_i5 as q
from skill_graph import Graph,digest,rights
from continual_graph import checkpoint,inventory
from verify_graph import rejects

sys.path.insert(0,str(sk.ROOT/'integration/genesis_qnc'))
import verify_q1 as ref

SRC = rights('seeded-lab','own-synthetic',True)


def run(src,out):
    before = checkpoint(src,out)
    result = {}
    trial = 14
    seed = 12345+777*trial
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        binary = root/'ref'
        subprocess.run(['/usr/bin/g++','-std=c++17','-O3','-march=native','-ffp-contract=off',
                        sk.ROOT/'integration/genesis_qnc/q1_classical.cpp',
                        '-o',binary],check=True)
        with Graph(out) as g:
            pins={k:digest(g.node(k)) for k in g.keys()}
        for family in ('structured','unstructured'):
            rows = ref.dataset(seed,family,trial)
            initial,test,transfer = rows[:1024],rows[1024:1088],rows[1088:]
            predictions = {}
            times = {}
            for mode in ('dense','seed'):
                start = time.perf_counter()
                control = ref.classical_reference(binary,root,rows,seed,mode,family)[-1]
                times['cpp_'+mode] = dict(training_ms=control['train_compute_ms'],
                        end_to_end_ms=1000*(time.perf_counter()-start),mse_all128=control['heldout_mse'])
            for mode in ('seed','quantum'):
                name = family+'-'+mode
                with Graph(out) as g:
                    rejects(lambda:q.learn(g,'leak',mode,seed,initial,initial[:64],SRC))
                    rec=q.learn(g,name,mode,seed,initial,test,SRC)
                    assert rec['committed'] and rec['expanded']==int(family=='unstructured'),rec
                    assert rec==q.learn(g,name,mode,seed,initial,test,SRC)
                with Graph(out) as g:
                    rejects(lambda:q.transfer(g,name,test,SRC))
                    start=time.perf_counter()
                    pred,err=q.transfer(g,name,transfer,SRC)
                    predictions[mode] = pred
                    assert err<1e-4
                    times[mode]=dict(transfer_mse=err,transfer_ms=1000*(time.perf_counter()-start),**rec)
            delta=max(abs(a-b) for a,b in zip(*predictions.values(),strict=True))
            assert delta<1e-8
            result[family]=dict(modes=times,peak_difference=delta)
            print('QNC_IN_GRAPH',family,delta,times['quantum']['growth_at'],flush=True)
        with Graph(out) as g:
            assert all(digest(g.node(k))==v for k,v in pins.items())
            assert len(g.predict('page:joint-law',[[4,9,0,2,0,0,0,0]]))==1
            assert all(g.inspect('q12:'+f+'-'+m)['transfer']['passed']
                       for f in result for m in ('quantum','seed'))
    return dict(schema='BBYQ-Seed-Graph-1',cases=result,trial=trial,seed=seed,holdout_per_model=64,
                transfer_per_model=64,prior_preserved=before['skill'],final=inventory(out),
                peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                quantum_advantage_claim=False,
                scope='C++ reports joint 128-row MSE for fixed dense or fixed seed. XI evaluates 64+64 separately. Training and total timings cover different work.')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('output',type=Path)
    a=p.parse_args()
    report=run(a.source,a.output)
    (sk.ROOT/'build/genesis/qnc-graph-evidence.json').write_text(json.dumps(report,indent=2)+'\n')
    print('QNC_GRAPH_PASS',report['final'])
