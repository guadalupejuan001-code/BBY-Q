"""Reserved question and episode tests, with a restart between every turn."""
import argparse
import json
from pathlib import Path
import time

import skills_i as sk
from skill_graph import Graph,digest,rights
from continual_graph import checkpoint,inventory
from turns_i5 import ask,learn
from verify_graph import rejects
from verify_language_i4 import TRAIN, EXAM, TRANSFER

SRC = rights('turns-es-v1','own-synthetic',True)
TEACH = [
    [3,1,'¿Qué pasó primero?',0],[4,2,'Dime el primero.',0],[4,1,'¿Y el primero?',0],
    [3,1,'¿Qué pasó al final?',2],[4,2,'Dime el final.',3],[4,1,'¿Y al final?',3],
    [3,1,'¿Qué pasó antes?',0],[4,2,'Dime qué pasó antes.',1],[4,1,'¿Y antes?',0],
    [3,1,'¿Qué pasó después?',2],[4,2,'Dime qué pasó después.',3],[4,1,'¿Y después?',2],
    [3,1,'Otra vez.',1],[4,2,'Dime otra vez.',2],[4,1,'¿Y otra vez?',1]]
HOLD = [
    [5,2,'¿Qué pasó primero?',0],[5,3,'¿Y el primero?',0],
    [5,1,'Dime el final.',4],[5,2,'¿Qué pasó al final?',4],
    [5,1,'¿Y después?',2],[5,2,'Dime qué pasó después.',3],
    [5,1,'¿Y antes?',0],[5,3,'¿Qué pasó antes?',2],
    [5,2,'Otra vez.',2],[5,3,'¿Y otra vez?',3]]
LABELS = dict(TRAIN+EXAM+TRANSFER)


def test(source,out):
    start=time.perf_counter()
    pin = checkpoint(source,out)
    with Graph(out) as g:
        prior = {k:digest(g.node(k)) for k in g.keys()}
        bad = [*HOLD[:-1],[5,3,'¿Y otra vez?',0]]
        assert not learn(g,'bad-pointer','report',TEACH,bad,SRC)['committed']
        assert not g.has('language:bad-pointer')
        rejects(lambda:learn(g,'leak','report',TEACH,TEACH,SRC))
        rec = learn(g,'cursor','report',TEACH,HOLD,SRC)
        assert rec['committed'] and rec['cold_correct']==0
        assert learn(g,'cursor','report',TEACH,HOLD,SRC)==rec
        a = g.node('language:cursor')
        stamp = digest(a)
        episodes = {}
        for i in range(72):
            k = f'cell:{i}'
            steps = g.event(k)['data']['result']['steps']
            if len(steps)>=6:
                episodes[k] = steps
        assert len(episodes)>=10
        for q in ('¿Y después?','¿Y antes?','Otra vez.','No hagas eso.',
                  '¿Qué pasó?', 'Dime primero y después.'):
            assert ask(g,'cursor','empty',q,event='run:demo')['status']=='abstained'
        assert g.event('turn:empty:0') is None
    total,cold,novel,boundary = 0,0,0,0
    examples = []
    turn_inputs = set()
    for i,(key,steps) in enumerate(episodes.items()):
        n = len(steps)
        seq = [('Dime qué pasó primero.',0),('¿Y después?',1),('¿Y después?',2),
               ('Dime qué pasó antes.',1),('Otra vez.',1),('¿Y el final?',n-1),
               ('¿Y antes?',n-2),('¿Y antes?',n-3),('¿Y después?',n-2)]
        thread = f'trial-{i}'
        for turn,(question,step) in enumerate(seq):
            with Graph(out) as g:
                response = ask(g,'cursor',thread,question,event=key if turn==0 else None)
                expected = steps[step]
                signal = (expected['context'],expected['action'],int(expected['state']!=expected['observed']))
                assert response['status']=='ok' and response['step']==step, (response,step)
                assert response['text']==LABELS[signal] and response['number']==turn
                assert all(expected[k]==v for k,v in response['facts'].items())
                if question not in {r[2] for r in TEACH+HOLD}:
                    turn_inputs.add(question)
                novel += int(response['text'] not in {s for _,s in TRAIN})
                cold += int(step==0)
                total += 1
                if not i:
                    examples.append(dict(question=question,**response))
                if turn in (0,5):
                    # Failed turns leave the pointer where it was.
                    q = '¿Y antes?' if turn==0 else '¿Y después?'
                    assert ask(g,'cursor',thread,q)['status']=='abstained'
                    boundary += 1
                    rejects(lambda:ask(g,'cursor',thread,'Otra vez.',event='run:demo'))
    with Graph(out) as g:
        assert all(digest(g.node(k))==v for k,v in prior.items())
        assert digest(g.node('language:cursor'))==stamp and novel>0
        with g.transaction():
            g.log('transfer:language:cursor','evaluation',SRC,model=stamp,split=digest(list(episodes)),
                  correct=total,total=total,passed=True)
        assert g.inspect('language:cursor')['status']=='bounded_transfer'
    assert inventory(source)['root']==pin['root']
    return dict(schema='BBYQ-Turns-1',receipt=rec,transfer_turns=total,correct=total,
                distinct_episodes=len(episodes),lengths=sorted(set(map(len,episodes.values()))),
                novel_prompt_strings=sorted(turn_inputs),answers_outside_report_training=novel,
                always_first_baseline=cold,boundary_abstentions=boundary,cold_or_ambiguous_abstentions=6,
                restart_every_turn=True,unchanged_nodes=len(prior),examples=examples,
                elapsed_ms=round(1000*(time.perf_counter()-start),2),free_conversation=False)


if __name__=='__main__':
    p = argparse.ArgumentParser()
    p.add_argument('graph',type=Path)
    p.add_argument('new',type=Path)
    args=p.parse_args()
    result = test(args.graph,args.new)
    (sk.ROOT/'build/genesis/turns-evidence.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
    print('TURNS_PASS',result['correct'],result['distinct_episodes'],result['answers_outside_report_training'])
