"""Own annotations for actual, verified, file-backed episodes. No remote teacher."""
from collections import Counter
import json
from pathlib import Path
import tempfile

import language_i4 as language
import skills_i as sk
from lab_cell import Cell
from skill_graph import Graph, digest, rights
from strategy_i4 import Strategy
from verify_graph import rejects
from verify_strategy import run

# Independent, fully written utterances. Coordinates = channel, action, change.
TRAIN = [
    ((0,0,1), 'En azul pedí sumar los pasos y la celda cambió.'),
    ((1,0,0), 'En ámbar pedí sumar los pasos y la celda quedó igual.'),
    ((1,0,1), 'En ámbar pedí sumar los pasos y la celda cambió.'),
    ((0,1,0), 'En azul pedí restar uno y la celda quedó igual.'),
    ((1,1,1), 'En ámbar pedí restar uno y la celda cambió.'),
    ((0,2,0), 'En azul pedí añadir un producto y la celda quedó igual.'),
    ((1,2,1), 'En ámbar pedí añadir un producto y la celda cambió.'),
    ((0,3,1), 'En azul pedí avanzar una unidad y la celda cambió.'),
    ((1,3,0), 'En ámbar pedí avanzar una unidad y la celda quedó igual.'),
    ((0,3,0), 'En azul pedí avanzar una unidad y la celda quedó igual.'),
    ((0,4,0), 'En azul pedí descontar los pasos y la celda quedó igual.'),
    ((1,4,1), 'En ámbar pedí descontar los pasos y la celda cambió.'),
]
EXAM = [
    ((0,0,0), 'En azul pedí sumar los pasos y la celda quedó igual.'),
    ((0,1,1), 'En azul pedí restar uno y la celda cambió.'),
    ((1,2,0), 'En ámbar pedí añadir un producto y la celda quedó igual.'),
    ((0,4,1), 'En azul pedí descontar los pasos y la celda cambió.'),
]
TRANSFER = [
    ((1,1,0), 'En ámbar pedí restar uno y la celda quedó igual.'),
    ((0,2,1), 'En azul pedí añadir un producto y la celda cambió.'),
    ((1,3,1), 'En ámbar pedí avanzar una unidad y la celda cambió.'),
    ((1,4,0), 'En ámbar pedí descontar los pasos y la celda quedó igual.'),
]


def collect(graph, cell):
    # Label independent training observations. Transfer instead reads the
    # actual policy-selected actions in a different set of stored episodes.
    policy = Strategy.restore(graph,'cell')
    src = rights(cell.identity['source'],'own-synthetic',True)
    pairs = []
    with graph.transaction():
        for i, ((c,j,change), text) in enumerate(TRAIN+EXAM):
            x = 9+i%5
            a, b = (2,3) if i < len(TRAIN) else (1,4)
            cell.reset(x)
            y, cost, ok = cell.act(x,a,b,c,j,int(not change))
            assert change == int(x != y)
            pred = graph.predict(policy.effects[j], [[x,a,b,0,0,0,0,0]])[0]
            step = dict(state=x, context=c, action=j, skill=policy.effects[j],
                        prediction=pred, observed=y, cost=cost, verified=bool(ok))
            key = f'annotation:{i}'
            graph.log(key,'visible_outcome',src,problem=[x,0,a,b,c,1],result=dict(steps=[step]))
            pairs.append(([key,0],text))
    return pairs[:len(TRAIN)], pairs[len(TRAIN):]


def transfer(g, n):
    choices = {}
    for i in range(n):
        for j,s in enumerate(g.event(f'cell:{i}')['data']['result']['steps']):
            signal = (s['context'],s['action'],int(s['observed'] != s['state']))
            choices.setdefault(signal, [f'cell:{i}',j])
    prior = g.event('learn:language:report')['data']['reserved']
    rows, transitions = [], {}
    for _, text in TRAIN:
        words = ['<start>',*text.split(),'<end>']
        for before, after in zip(words, words[1:]):
            transitions.setdefault(before,Counter())[after] += 1
    # Context-blind bigram comparator with identical data and decoding limit.
    seq, prev = [], '<start>'
    for _ in range(64):
        prev = transitions[prev].most_common(1)[0][0]
        if prev == '<end>':
            break
        seq.append(prev)
    blind = ' '.join(seq)
    for vector, expected in TRANSFER:
        ref = choices[vector]
        assert list(vector) not in prior and expected not in [s for _,s in TRAIN+EXAM]
        assert language.evidence(g,ref,'policy:cell') == list(vector)
        result = language.generate(g,'report',ref)
        assert result['text'] == expected, (result,expected)
        rows.append(dict(input=vector, ref=ref, text=result['text'], exact=result['text']==expected,
                         context_blind_correct=blind==expected))
    assert language.generate(g,'report',rows[0]['ref'],2)==dict(status='budget',text=None)
    return rows


def qualify(root, strategy):
    path = root/'policy.sqlite'
    with Graph(path) as g, Cell() as c:
        train, exam = collect(g,c)
        src = rights('reports-es-v1','own-synthetic',True)
        rejects(lambda: language.learn(g,'leak','policy:cell',train,train[:4],src))
        rejected = language.learn(g,'bad','policy:cell',train,[*exam[:3],(exam[3][0],'incorrecto')],src)
        assert not rejected['committed'] and not g.has('language:bad')
        rec = language.learn(g,'report','policy:cell',train,exam,src)
        assert rec['committed'], rec
        assert language.learn(g,'report','policy:cell',train,exam,src)==rec
        snapshot = g.node('language:report')['snapshot']
    with Graph(path) as g:
        rows = transfer(g, len(strategy['transfer'])+len(strategy['fault_trials']))
        assert g.node('language:report')['snapshot']==snapshot
        with g.transaction():
            g.log('transfer:language:report', 'evaluation', src, model=digest(g.node('language:report')),
                  split=digest(TRANSFER), correct=sum(r['exact'] for r in rows), total=len(rows), passed=True)
        return dict(schema='BBYQ-language-I4', receipt=rec, examples=rows, sha256=snapshot,
                    checkpoint_bytes=len(g.payload(g.node('language:report'))),
                    novel_exact=sum(r['exact'] for r in rows), transfer_total=len(rows),
                    blind_exact=sum(r['context_blind_correct'] for r in rows),
                    false_exam_rolled_back=True, budget_rejected_without_partial_text=True,
                    scope='closed Spanish register, 20 contexts', general_conversation=False)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        strategy = run(root)
        result = qualify(root, strategy)
        out = sk.ROOT/'build/genesis'
        out.mkdir(parents=True, exist_ok=True)
        (out/'strategy-evidence.json').write_text(json.dumps(strategy, indent=2)+'\n')
        (out/'language-i4-evidence.json').write_text(json.dumps(result, indent=2, ensure_ascii=False)+'\n')
        print('GROUNDED_LANGUAGE_PASS', result)
