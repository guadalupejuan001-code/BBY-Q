"""Learn requests for episode facts and new reports. These examples never ship in inference."""
import argparse
import json
from pathlib import Path
import sys
import time

import skills_i as sk
import focus_i6 as focus
from skill_graph import Graph,rights,digest
from continual_graph import checkpoint,inventory
from language_i4 import learn,generate,evidence
from verify_language_i4 import TRAIN,EXAM,TRANSFER

sys.path.insert(0,str(sk.ROOT/'integration/genesis_entry'))
from memory import Session
SRC=rights('episode-questions-own-v1','own-synthetic',True)

# All supervision is authored text. Positions and numerical answers are not
# part of the labels. A1 sees only question text and a selector identifier.
QUESTIONS={
 'rejection':['Indica en qué paso fallaste', 'Indica qué operación falló',
  '¿Dónde fallaste?', 'Dime dónde fallaste', '¿En qué paso fallaste?', '¿Cuándo fallaste?',
  'Muéstrame dónde fallaste', '¿Dónde estuvo el primer error?', 'Señala el primer error',
  '¿En qué paso estuvo el primer error?', '¿Dónde fallaste primero?', '¿Cuándo fallaste primero?',
  '¿Dónde se produjo el error?', 'Señala dónde se produjo el error', '¿Qué operación falló?',
  '¿Cuál operación falló?', 'Dime qué operación falló', '¿Qué paso falló?', '¿Cuál paso falló?'],
 'change':['Indica en qué paso cambió más', 'Indica qué operación cambió más',
  '¿Dónde cambió más?', 'Dime dónde cambió más', '¿En qué paso cambió más?', '¿Cuándo cambió más?',
  'Muéstrame el mayor cambio', '¿Dónde estuvo el mayor cambio?', 'Señala el mayor cambio',
  '¿En qué paso estuvo el mayor cambio?', '¿Dónde se produjo el cambio más grande?',
  'Señala dónde se produjo el cambio más grande', '¿Qué operación cambió más?',
  '¿Cuál fue el mayor cambio?', '¿Qué paso cambió más?', '¿Cuándo ocurrió el mayor cambio?'],
 'expense':['Indica en qué paso gastaste más', 'Indica qué operación costó más',
  '¿Dónde gastaste más?', 'Dime dónde gastaste más', '¿En qué paso gastaste más?', '¿Cuándo gastaste más?',
  'Muéstrame el mayor coste', '¿Dónde estuvo el mayor coste?', 'Señala el mayor coste',
  '¿En qué paso estuvo el mayor coste?', '¿Dónde se produjo el mayor gasto?',
  'Señala dónde se produjo el mayor gasto', '¿Qué operación costó más?',
  '¿Cuál fue el mayor gasto?', '¿Qué paso costó más?', '¿Cuándo ocurrió el mayor gasto?',
  'Dime qué paso costó más', '¿Cuál paso costó más?'],
 'goal':['Indica en qué paso alcanzaste la meta', 'Indica qué operación logró el objetivo',
  '¿Dónde alcanzaste la meta?', 'Dime dónde alcanzaste la meta', '¿En qué paso alcanzaste la meta?',
  '¿Cuándo alcanzaste la meta?', 'Muéstrame dónde llegaste a la meta', '¿Dónde llegaste a la meta?',
  '¿En qué paso llegaste a la meta?', 'Señala el objetivo cumplido',
  '¿Cuándo llegaste al objetivo?', '¿Dónde llegaste al objetivo?', '¿Qué operación logró el objetivo?',
  '¿Cuál fue el objetivo cumplido?', '¿Qué paso logró el objetivo?', '¿Cuándo llegaste a la meta?']}
HOLD=[
 ('Dime en qué paso fallaste','rejection'),('Señala dónde fallaste','rejection'),
 ('Señala dónde cambió más','change'),('Dime en qué paso cambió más','change'),
 ('Señala dónde gastaste más','expense'),('Dime en qué paso gastaste más','expense'),
 ('Señala dónde alcanzaste la meta','goal'),('Dime en qué paso alcanzaste la meta','goal')]
TRANSFER_Q=[
 ('Muéstrame el primer error','rejection'),('Dime qué paso falló','rejection'),
 ('Muéstrame en qué paso fallaste','rejection'),('Dime cuándo fallaste primero','rejection'),
 ('Dime dónde estuvo el mayor cambio','change'),('Dime qué operación cambió más','change'),
 ('Muéstrame en qué paso cambió más','change'),('Señala el cambio más grande','change'),
 ('Dime dónde estuvo el mayor coste','expense'),('Dime qué operación costó más','expense'),
 ('Muéstrame en qué paso gastaste más','expense'),('Señala el mayor gasto','expense'),
 ('Dime en qué paso llegaste a la meta','goal'),('Muéstrame dónde alcanzaste la meta','goal'),
 ('Dime cuándo llegaste al objetivo','goal'),('Dime qué paso logró el objetivo','goal')]
UNKNOWN=['¿Cuándo?', '¿Dónde?', '¿Qué paso?', '¿Cuándo pasará mañana?',
         '¿Qué paso falló y costó más?', 'No me digas dónde fallaste', '¿Cuál es el clima?',
         '¿Dónde fallaste primero y en qué paso llegaste a la meta?',
         '¿Qué operación costó más o cambió más?', '¿Qué paso falló o logró el objetivo?',
         '¿Cuándo cambió más o gastaste más?', 'El primer error o el mayor cambio']

# Order matches the 12/4/4 distinct feature tuples from the earlier lab.
# Two independent revisions of the entire corpus rather than response templates.
REPORTS={
'technical':[
 'Canal azul solicitó sumar los pasos con variación observable.',
 'Canal ámbar solicitó sumar los pasos con estado constante.',
 'Canal ámbar solicitó sumar los pasos con variación observable.',
 'Canal azul solicitó decrementar una unidad con estado constante.',
 'Canal ámbar solicitó decrementar una unidad con variación observable.',
 'Canal azul solicitó agregar el producto con estado constante.',
 'Canal ámbar solicitó agregar el producto con variación observable.',
 'Canal azul solicitó incrementar una unidad con variación observable.',
 'Canal ámbar solicitó incrementar una unidad con estado constante.',
 'Canal azul solicitó incrementar una unidad con estado constante.',
 'Canal azul solicitó descontar los pasos con estado constante.',
 'Canal ámbar solicitó descontar los pasos con variación observable.',
 'Canal azul solicitó sumar los pasos con estado constante.',
 'Canal azul solicitó decrementar una unidad con variación observable.',
 'Canal ámbar solicitó agregar el producto con estado constante.',
 'Canal azul solicitó descontar los pasos con variación observable.',
 'Canal ámbar solicitó decrementar una unidad con estado constante.',
 'Canal azul solicitó agregar el producto con variación observable.',
 'Canal ámbar solicitó incrementar una unidad con variación observable.',
 'Canal ámbar solicitó descontar los pasos con estado constante.'],
'english':[
 'On blue I requested summing both steps and the value changed.',
 'On amber I requested summing both steps and the value stayed constant.',
 'On amber I requested summing both steps and the value changed.',
 'On blue I requested subtracting one and the value stayed constant.',
 'On amber I requested subtracting one and the value changed.',
 'On blue I requested adding a product and the value stayed constant.',
 'On amber I requested adding a product and the value changed.',
 'On blue I requested advancing one and the value changed.',
 'On amber I requested advancing one and the value stayed constant.',
 'On blue I requested advancing one and the value stayed constant.',
 'On blue I requested deducting both steps and the value stayed constant.',
 'On amber I requested deducting both steps and the value changed.',
 'On blue I requested summing both steps and the value stayed constant.',
 'On blue I requested subtracting one and the value changed.',
 'On amber I requested adding a product and the value stayed constant.',
 'On blue I requested deducting both steps and the value changed.',
 'On amber I requested subtracting one and the value stayed constant.',
 'On blue I requested adding a product and the value changed.',
 'On amber I requested advancing one and the value changed.',
 'On amber I requested deducting both steps and the value stayed constant.']}

def exercise(g):
    train=[(t,k) for k,items in QUESTIONS.items() for t in items]
    all_items=train+HOLD+TRANSFER_Q
    assert len({tuple(focus.words(t)) for t,_ in all_items})==len(all_items)
    rec=focus.learn(g,train,HOLD,SRC)
    assert rec['committed'],rec
    assert focus.learn(g,train,HOLD,SRC)==rec
    transfer=[dict(q=t,expected=k,got=focus.intent(g,t)) for t,k in TRANSFER_Q]
    assert all(r['got']==r['expected'] for r in transfer),[r for r in transfer if r['expected']!=r['got']]
    refused={t:focus.intent(g,t) for t in UNKNOWN}
    assert all(k is None for k in refused.values()),refused
    with g.transaction():
        g.log('transfer:'+focus.KEY,'evaluation',SRC,model=digest(g.node(focus.KEY)),
              split=digest(TRANSFER_Q),total=len(transfer),correct=len(transfer),
              negative=len(refused),passed=True)
    return dict(receipt=rec,transfer=transfer,abstained=list(refused))

def verify_reports(g):
    signals=[v for v,t in TRAIN+EXAM+TRANSFER]
    refs=[['annotation:'+str(i),0] for i in range(16)]
    available={}
    for i in range(72):
        key=f'cell:{i}'
        for j,z in enumerate(g.event(key)['data']['result']['steps']):
            available.setdefault((z['context'],z['action'],int(z['state']!=z['observed'])),[key,j])
    refs.extend(available[x] for x in signals[16:])
    assert len(set(signals))==20
    assert [tuple(evidence(g,r,'policy:cell')) for r in refs]==signals
    results={}
    for name,texts in REPORTS.items():
        assert len(set(texts))==20
        pairs=list(zip(refs,texts,strict=True))
        rec=learn(g,name,'policy:cell',pairs[:12],pairs[12:16],SRC)
        assert rec['committed'],(name,rec)
        new=[dict(ref=r,text=generate(g,name,r)['text'],expected=t) for r,t in pairs[16:]]
        assert all(a['text']==a['expected'] and a['text'] not in texts[:16] for a in new),new
        assert generate(g,name,refs[-1],budget=2)['text'] is None
        key='language:'+name
        with g.transaction():
            g.log('transfer:'+key,'evaluation',SRC,model=digest(g.node(key)),split=digest(new),
                  total=4,correct=4,passed=True)
        results[name]=dict(receipt=rec,transfer=new)
    return results


# Fresh evaluation after correcting the imbalance of "operación". The development
# holdout and the earlier trial phrases are not counted in this measurement.
FRESH=[
 ('Indica dónde fallaste','rejection'),('Indica el primer error','rejection'),
 ('Dime dónde se produjo el error','rejection'),('Indica cuándo fallaste primero','rejection'),
 ('Indica dónde cambió más','change'),('Indica el mayor cambio','change'),
 ('Muéstrame dónde cambió más','change'),('Dime cuándo ocurrió el mayor cambio','change'),
 ('Indica el mayor coste','expense'),('Indica cuándo gastaste más','expense'),
 ('Muéstrame dónde gastaste más','expense'),('Dime cuándo ocurrió el mayor gasto','expense'),
 ('Indica el objetivo cumplido','goal'),('Indica cuándo llegaste al objetivo','goal'),
 ('Muéstrame qué paso logró el objetivo','goal'),('Indica dónde llegaste a la meta','goal')]
NEGATIVE=['Pregúntale al vecino dónde fallaste', '¿Qué operación falló o cambió más?',
          '¿Adónde me voy?', '¿Qué pasó en 1973?', '¿En qué paso no llegaste a la meta?',
          '¿Cuál fue el mayor cambio o el mayor gasto?', '¿Cuál fue el mayor coste o el primer error?',
          '¿Cuándo gastaste más y llegaste a la meta?']

def judge(kind,steps,goal):
    if kind=='rejection':
        matches=[i for i,r in enumerate(steps) if r['prediction']!=r['observed']]
    if kind=='goal':
        matches=[i for i,r in enumerate(steps) if r['observed']==goal]
    if kind in ('change','expense'):
        scores=[abs(r['observed']-r['state']) if kind=='change' else r['cost'] for r in steps]
        matches=[j for j,v in enumerate(scores) if v>0 and v==max(scores)]
    return matches[0] if matches else None

def run(source,out):
    import tempfile
    start=time.perf_counter()
    first=checkpoint(source,out)
    with Graph(out) as g:
        before={k:digest(g.node(k)) for k in g.keys()}
        new=exercise(g)
        formatted=verify_reports(g)
        prior={tuple(focus.words(t)) for items in QUESTIONS.values() for t in items}
        prior.update(tuple(focus.words(t)) for t,_ in HOLD+TRANSFER_Q)
        assert len({tuple(focus.words(t)) for t,_ in FRESH}-prior)==len(FRESH)
        for t,k in FRESH:assert focus.intent(g,t)==k,(t,k)
        for t in NEGATIVE:assert focus.intent(g,t) is None,t
        assert all(digest(g.node(k))==v for k,v in before.items())
    # Don't ship any of the subsequent test conversations.
    cases=[]
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'session.sqlite'
        checkpoint(out,path)
        for i in range(17):
            episode='run:demo' if not i else 'cell:'+str(i-1)
            name=f'case-{i}'
            with Graph(path) as g:
                Session(g,name).open(episode)
                ev=g.event(episode)['data']
                steps=ev['result']['steps']
                goal=ev['problem'][1]
            for j in range(4):
                question,kind=FRESH[4*j+i%4]
                index=judge(kind,steps,goal)
                with Graph(path) as g:
                    s=Session(g,name)
                    old=s.status()
                    received=s.question(question,str(j))
                    if index is None:
                        assert received['op']=='abstain' and old['step']==s.status()['step']
                    else:
                        assert received['step']==index and received['op']=='answer'
                        assert received['facts']['observed']==steps[index]['observed']
                        for style in ('tecnico','en'):
                            report=focus.restate(s,style)
                            signal=tuple(evidence(g,[episode,index],'policy:cell'))
                            idx=[v for v,_ in TRAIN+EXAM+TRANSFER].index(signal)
                            assert report['text']==REPORTS[focus.STYLES[style]][idx]
                            assert report['step']==index and s.status()['step']==index
                    assert s.question(question,str(j))==dict(received,replay=True)
                    cases.append(dict(episode=episode,question=question,expected=index,
                                      step=received['step'],op=received['op'],answer=received['answer']))
            with Graph(path) as g:
                s=Session(g,name)
                state=s.status()
                assert s.question(NEGATIVE[i%len(NEGATIVE)])['op']=='abstain'
                assert s.status()['step']==state['step']
                if state['step'] is not None:
                    assert s.question('Otra vez.')['step']==state['step']
    answered=sum(x['op']=='answer' for x in cases)
    return dict(schema='BBYQ-Focus-1',source=first,final=inventory(out),new_questions=new,
                styles=formatted,different_episodes=17,tested=len(cases),answered=answered,
                missing_evidence=len(cases)-answered,fresh_unseen=FRESH,negative=NEGATIVE,
                style_realizations=2*answered,prior_models=len(before),free_conversation=False,
                first_development_exam=dict(correct=7,total=8,imbalance='operación'),
                cases=cases,elapsed_s=time.perf_counter()-start)

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Keep assertions enabled')
    p=argparse.ArgumentParser()
    p.add_argument('source',type=Path)
    p.add_argument('output',type=Path)
    a=p.parse_args()
    info=run(a.source,a.output)
    (sk.ROOT/'build/genesis/focus-evidence.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n')
    print('FOCUS_PASS',info['answered'],info['missing_evidence'],info['final'])
