"""A1 learns to resolve requests about existing episode facts, without C1.
Selectors are explicit read-only measurements. A1 learns their utterance mapping.
"""
from pathlib import Path
import re
import tempfile
import unicodedata

import skills_i as sk
from language_i4 import generate
from skill_graph import SIGNATURE, digest, rights
from turns_i5 import tokens

LABELS=('rejection','change','expense','goal')
SIGNATURE['focus']='utterance -> verified step selector or abstain'
SOURCE=sk.ROOT/'ai/xi/genesis/associations.xi'
LIB=SOURCE.read_text()
OP=digest([sk.digest(Path(__file__).read_bytes()),sk.digest(SOURCE.read_bytes())])
A=8400000000000000000
KEY='focus:episode'
STYLES={'normal':'report','tecnico':'technical','en':'english'}

def words(text):
    tokens(text)
    seq=re.findall('[a-záéíóúñü]+',unicodedata.normalize('NFC',text).casefold())
    return sk.array(seq,1,32)

def cues(text):
    seq=words(text)
    return sorted(set(seq+[' '.join(x) for x in zip(seq,seq[1:])]))

def execute(session,body):
    events,_=session.execute('#!reverse-pc-machine-v1\nbudget 10000000\n'+body+'halt\n'+LIB)
    return [e['value'] for e in events if e.get('type')=='register']

def run(session,vocab,text,tag=None):
    # Unseen words can change the intent or negate a claim. New pairings are OK.
    if any(w not in vocab for w in words(text)):
        if tag is not None:raise ValueError('Unseen training word')
        return [0,0,0]
    ids=[vocab[w] for w in cues(text) if w in vocab]
    label=0 if tag is None else LABELS.index(tag)+1
    cmd=sk.stage(A,[len(ids),label,len(LABELS)])+sk.stage(A+128,ids)
    return execute(session,cmd+('call a1_learn\n' if label else 'call a1_predict\n'))

def learn(g,training,exam,src):
    src=rights(src['origin'],src['license'],src['approved'])
    seen=set()
    for split in (training,exam):
        for text,tag in sk.array(split,8,4096):
            name=tuple(words(text))
            if name in seen or tag not in LABELS:
                raise ValueError('Repeated question or unsupported intent')
            seen.add(name)
    vocab={w:j+1 for j,w in enumerate(sorted({w for t,_ in training for w in cues(t)}))}
    sk.integer(len(vocab),1,4096)
    fp=digest([training,exam,OP,src])
    with g.transaction(),tempfile.TemporaryDirectory() as tmp:
        prior=g.event('learn:'+KEY)
        if prior:
            if prior['data']['fingerprint']!=fp:raise ValueError('Different focus lesson')
            return g.inspect(KEY)['exam']
        blank,trained=Path(tmp)/'blank.rvp',Path(tmp)/'fit.rvp'
        sk.init_snapshot(blank)
        def read(s):return [run(s,vocab,t)[0] for t,_ in exam]
        expected=[LABELS.index(tag)+1 for _,tag in exam]
        with sk.XiSession(sk.RT/'xi_session',blank) as s:
            cold=read(s)
            for k,(text,tag) in enumerate(training,1):
                if run(s,vocab,text,tag)!=[k]:raise RuntimeError('A1 lost a row')
            execute(s,sk.stage(A,[0,0,len(LABELS)])+sk.stage(A+128,[0]*64))
            s.save(trained)
            got=read(s)
        with sk.XiSession(sk.RT/'xi_session',trained) as s:
            if read(s)!=got:raise RuntimeError('A1 restore mismatch')
        def hits(v):return sum(i==j for i,j in zip(expected,v,strict=True))
        rec=dict(committed=got==expected and hits(got)>hits(cold),holdout_correct=hits(got),
                 holdout_total=len(exam),cold_correct=hits(cold),native_XI=True,
                 restart_verified=True,training_examples=len(training),vocabulary=len(vocab))
        if rec['committed']:
            g.log('learn:'+KEY,'focus-lesson',src,fingerprint=fp,train=training,exam=digest(exam))
            g.publish(KEY,'focus','Spanish requests about a stored verified episode',
                      ['III-16','IV-03','IV-07','IV-16'],['language:cursor'],trained.read_bytes(),
                      dict(vocab=vocab,operator=OP,selectors=list(LABELS)),rec,src,
                      'Known words only. Require two matching cues and no competing intent.')
        return rec

def intent(g,text):
    record=g.node(KEY)
    if record['model']['operator']!=OP:
        raise ValueError('A1 operator changed')
    with tempfile.TemporaryDirectory() as d:
        p=Path(d)/'focus.rvp'
        p.write_bytes(g.payload(record))
        with sk.XiSession(sk.RT/'xi_session',p) as s:
            try:
                words(text)
            except ValueError:
                return None
            label,top,second=run(s,record['model']['vocab'],text)
    return LABELS[label-1] if 1<=label<=len(LABELS) and top>=2 and second==0 else None

def select(kind,entry):
    steps=entry['result']['steps']
    positions=range(len(steps))
    if not steps:return None
    if kind=='rejection':
        return next((i for i in positions if not steps[i]['verified']),None)
    if kind=='change':
        row=max(positions,key=lambda i:abs(steps[i]['observed']-steps[i]['state']))
        return row if steps[row]['observed']!=steps[row]['state'] else None
    if kind=='expense':
        return max(positions,key=lambda i:steps[i]['cost'])
    if kind=='goal':
        return next((i for i in positions if steps[i]['observed']==entry['problem'][1]),None)
    return None

def respond(g,thread,text,previous):
    if not g.has(KEY):
        return dict(status='abstained')
    kind=intent(g,text)
    event=previous['episode']
    entry=g.event(event)
    step=select(kind,entry['data'])
    if step is None:return dict(status='abstained')
    result=generate(g,'report',[event,step])
    if result['status']!='ok':return dict(status='abstained')
    facts={k:entry['data']['result']['steps'][step][k]
           for k in ('state','observed','prediction','action','verified','cost')}
    number=previous['turns']
    reply=dict(**result,step=step,number=number,event=event,facts=facts,selector=kind)
    key=f'turn:{thread}:{number}'
    g.log(key,'grounded_turn',entry['rights'],**reply,model=digest(g.node('language:cursor')),
          focus=digest(g.node(KEY)),episode_hash=digest(entry),question=digest(words(text)),
          previous=-1 if previous['step'] is None else previous['step'])
    return reply

def restate(session,style):
    if style not in STYLES:raise ValueError('Elige normal, tecnico o en')
    state=session.status()
    if state['step'] is None:raise ValueError('Selecciona primero un paso del episodio')
    g=session.g
    if not g.has('language:'+STYLES[style]):raise ValueError('Falta el modelo de este estilo')
    response=generate(g,STYLES[style],[state['episode'],state['step']])
    return dict(**response,episode=state['episode'],step=state['step'],style=style)

