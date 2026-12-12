"""Persistent references across turns grounded in verified file observations."""
from pathlib import Path
import re
import tempfile
import unicodedata

import skills_i as sk
import skills_i2 as i2
from skill_graph import digest, rights
from language_i4 import generate

A = 8990000000000000000
LIB = (sk.ROOT/'ai/xi/genesis_skills/turns_i5.xi').read_text()
OP = digest([LIB,sk.digest(Path(__file__).read_bytes())])


def tokens(text):
    if not isinstance(text,str) or not 1<=len(text.encode())<=512:
        raise ValueError('Expected a short question')
    v = unicodedata.normalize('NFC',text).casefold()
    if re.search(r'[^a-záéíóúüñ¿?.,!¡\s]',v):
        raise ValueError('Unsupported input')
    return sk.array(sorted(set(re.findall(r'[a-záéíóúüñ]+',v))),1,40)


def context(n,previous):
    sk.integer(n,1,4096)
    sk.integer(previous,-1,n-1)
    # Endpoints and one-step relative references. A discourse pointer is
    # internal state. Words are never mapped to these operations by the host.
    options = [0,n-1,previous-1,previous,previous+1 if previous>=0 else -1]
    return sk.stage(A,[v if 0<=v<n else -1 for v in options])


def invoke(session,body):
    ev,_ = session.execute('#!reverse-pc-machine-v1\nbudget 1000000\n'+body+'halt\n'+LIB)
    return [e['value'] for e in ev if e.get('type')=='register']


def resolve(session,vocab,n,previous,text):
    words = tokens(text)
    if any(w not in vocab for w in words):
        return -1
    body = context(n,previous)+'set r12 -1\n'
    body += ''.join(f'set r10 {vocab[w]}\ncall turns_vote\n' for w in words)
    step, = invoke(session,body+'call turns_resolve\n')
    return sk.integer(step,-1,n-1)


def learn(g,name,language,training,exam,src):
    src = rights(src['origin'],src['license'],src['approved'])
    key = 'language:'+i2.check_name(name)
    parent = g.node('language:'+i2.check_name(language))
    g.payload(parent)
    sk.array(training,8,4096)
    sk.array(exam,8,4096)
    fp = digest([OP,training,exam,digest(parent),src])
    seen = set()
    for split in (training,exam):
        for n,prev,text,label in split:
            context(n,prev)
            sk.integer(label,0,n-1)
            identity = (n,prev,tuple(tokens(text)))
            if identity in seen:
                raise ValueError('Repeated question in the same context')
            seen.add(identity)
    if {r[0] for r in training} & {r[0] for r in exam}:
        raise ValueError('Reserved lengths overlap')
    prior = g.event('learn:'+key)
    if prior:
        if prior['data']['fingerprint'] != fp:
            raise ValueError('Conflicting turn record')
        return g.inspect(key)['exam']
    vocab = {w:i for i,w in enumerate(sorted({w for r in training for w in tokens(r[2])}))}
    sk.integer(len(vocab),1,4096)
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)/'blank.rvp'
        target = Path(tmp)/'turns.rvp'
        sk.init_snapshot(base)
        def evaluate(s):
            return [resolve(s,vocab,n,prev,text) for n,prev,text,_ in exam]
        with sk.XiSession(sk.RT/'xi_session',base) as s:
            cold = evaluate(s)
            for n,prev,text,label in training:
                body = context(n,prev)+f'set r11 {label}\n'
                for word in tokens(text):
                    body += f'set r10 {vocab[word]}\ncall turns_observe\n'
                invoke(s,body)
            # Do not retain the last teacher's cursor.
            invoke(s,sk.stage(A,[0]*5))
            s.save(target)
            answers = evaluate(s)
        with sk.XiSession(sk.RT/'xi_session',target) as s:
            if evaluate(s) != answers:
                raise ValueError('Turn restoration failed')
        blob = target.read_bytes()
    def hits(v):
        return sum(got==row[-1] for got,row in zip(v,exam,strict=True))
    rec = dict(committed=hits(answers)==len(exam) and hits(answers)>hits(cold),
               holdout_correct=hits(answers),holdout_total=len(exam),cold_correct=hits(cold),
               vocabulary=len(vocab),training_examples=len(training),native_XI=True,restart_verified=True)
    if rec['committed']:
        with g.transaction():
            g.log('learn:'+key,'reference_examples',src,fingerprint=fp,exam=digest(exam),
                  training=training,reserved_lengths=sorted({r[0] for r in training+exam}))
            g.publish(key,'language','Spanish references to recorded typed actions',
                      ['IV-06','IV-07','IV-15','IV-16'],[parent['id']],blob,
                      dict(operator=OP,vocab=vocab,report=language),rec,src,
                      'Unanimous evidenced cue or abstain. Predefined position operators.')
    return rec


def ask(g,name,thread,text,*,event=None):
    """No tool dispatch. Only append answers with grounded evidence."""
    key = 'language:'+i2.check_name(name)
    base = 'turn:'+i2.check_name(thread)+':'
    with g.transaction():
        rec = g.node(key)
        model = rec['model']
        if model['operator'] != OP:
            raise ValueError('Turn operator changed')
        last = g.db.execute('SELECT id FROM event WHERE substr(id,1,?)=? ORDER BY seq DESC LIMIT 1',
                            (len(base),base)).fetchone()
        if last:
            saved = g.event(last[0])['data']
            if saved['model'] != digest(rec) or event is not None and saved['event'] != event:
                raise ValueError('Thread bound to different evidence')
            event,prev,number = saved['event'],saved['step'],saved['number']+1
        else:
            prev,number = -1,0
        entry = g.event(event) if event else None
        if not entry or entry['kind']!='visible_outcome':
            raise ValueError('Missing authorized episode')
        if last and saved['episode_hash'] != digest(entry):
            raise ValueError('Episode changed')
        steps = entry['data']['result']['steps']
        empty = dict(status='abstained',text=None)
        if not steps:
            return empty
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)/'cursor.rvp'
            p.write_bytes(g.payload(rec))
            with sk.XiSession(sk.RT/'xi_session',p) as s:
                i = resolve(s,model['vocab'],len(steps),prev,text)
        if i<0:
            return empty
        result = generate(g,model['report'],[event,i])
        if result['status'] != 'ok':
            return empty
        facts = {k:steps[i][k] for k in ('state','observed','prediction','action','verified','cost')}
        answer = dict(**result,step=i,number=number,facts=facts,event=event)
        g.log(base+str(number),'grounded_turn',entry['rights'],**answer,
              model=digest(rec),episode_hash=digest(entry),previous=prev,question=digest(tokens(text)))
    return answer
