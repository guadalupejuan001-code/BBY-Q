"""Final joint proof from a clean, not yet used checkpoint."""
import argparse
from collections import Counter
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import skills_i as sk
from bbyq_i5 import Engine
from continual_graph import checkpoint,inventory
from engine import index
from skill_graph import digest
from strategy_i5 import restore_trial
from verify_strategy import problems,EXAM,reference
from verify_graph import rejects


def diagnose(path):
    with Engine(path) as g:
        agent = restore_trial(g,'noise',g.node('policy:cell')['provenance'])
        results = []
        for p in problems(EXAM,4802,12):
            x,goal,a,b,c,h = p
            edges,price,conf,decisions = agent.schedule(a,b,c,goal,h,3)
            if decisions[(4*h+3)*32+x] >= 0:
                continue
            for n in range(1,33):
                _,actions = reference([*p[:5],n],edges,price)
                if actions:
                    break
            assert actions
            result = dict(problem=p,minimum_steps=n,available_steps=h,excluded=[i for i,v in enumerate(price) if v<0])
            if n>h:
                result['reason']='unreachable_with_admitted_actions'
            else:
                # Only one available action can move toward a smaller target.
                assert x-goal==h==len(actions) and len(set(actions))==1
                j=actions[0]
                assert all(all(t>=i or k==j or price[k]<0 for k,t in enumerate(row)) and row[j]==i-1
                           for i,row in enumerate(edges))
                rows = g.event('candidate:noise')['data']['observations']
                costs={r[6] for r in rows if r[3:5]==[c,j]}
                assert len(costs)==1
                chance = conf[j]
                reward=100*chance**h
                cost=next(iter(costs))*sum(chance**k for k in range(h))
                assert reward<cost
                result.update(reason='negative_expected_utility',per_action=chance,
                              probability=chance**h,expected_reward=reward,expected_cost=cost)
            results.append(result)
    assert len(results)==5 and sum(x['minimum_steps']>16 for x in results)==4
    return results


def run(path,trial,target):
    snap=checkpoint(path,target)
    evidence = sk.ROOT/'build/genesis'
    with Engine(target) as g:
        reg=index(g)
        assert len(reg['entries'])==625 and len({e['codigo'] for e in reg['entries']})==625
        assert all(not e['dominio_general_demostrado'] for e in reg['entries'])
        counts=Counter(n['representation'] for n in reg['models'])
        assert sum(counts.values())==125
        assert g.predict('page:joint-law',[[4,9,0,2,0,0,0,0]])==[-10]
        assert g.predict('q12:structured-quantum',[[0.]*64])==[0.]
        rejects(lambda:g.predict('q12:structured-quantum',[[0]*63]))
    with tempfile.TemporaryDirectory() as tmp:
        def cli(*a):
            return json.loads(subprocess.check_output([sys.executable,Path(__file__).with_name('bbyq_i5.py'),
                    Path(tmp)/'working.sqlite',*a]))
        assert cli('restore',target,snap['root'])['root']==snap['root']
        assert cli('audit')['root']==snap['root']
        io = cli('probe-file','file-test','19','27','21')
        assert io['verified'] and not io['replayed'] and io['observed']==dict(available=0,gap=8,final=48,read=0)
        assert cli('probe-file','file-test','19','27','21')==dict(io,replayed=True)
        episode=cli('run-cell','first','[3,24,2,6,0,16]','--fault','0')
        assert episode['status']=='reached' and not episode['replay']
        assert cli('run-cell','first','[3,24,2,6,0,16]','--fault','0')==dict(episode,replay=True)
        history=[cli('ask','thread','¿Qué pasó primero?','--event','run:first'),
                 cli('ask','thread','¿Y después?'),cli('ask','thread','¿Y el final?')]
        assert [r['step'] for r in history]==[0,1,len(episode['steps'])-1]
        assert history[-1]['facts']['observed']==24
        assert cli('preview','extended','[3,24,2,6,0,16]')['executed']==0
        assert cli('predict','page:joint-law','[[4,9,0,2,0,0,0,0]]')==[-10]
    assert inventory(path)==inventory(target)
    (evidence/'integrated-registry-evidence.json').write_text(json.dumps(reg,ensure_ascii=False,indent=2)+'\n')
    report=dict(schema='BBYQ-Release-I5-1',registry_digest=digest(reg),count_by_representation=dict(counts),
                linked_catalog_entries=sum(bool(e['linked_models']) for e in reg['entries']),
                catalog=625,verified_mastery=0,coverage='Linked records are evidence of limited tasks only.',
                final=snap,failed_goals=diagnose(trial),grounded_conversation=history,closed_loop=episode,typed_file=io)
    (evidence/'release-evidence.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print('INTEGRATED_PASS',snap['skill'],report['count_by_representation'],report['linked_catalog_entries'])


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('trial',type=Path)
    p.add_argument('output',type=Path)
    a=p.parse_args()
    run(a.source,a.trial,a.output)
