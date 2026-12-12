"""Active, finite-state induction from visible input/output traces.

Each query starts at reset. Only the external instructor can provide labels.
No teacher, state names, transition examples or code strings in the executable bank.
"""
from collections import Counter
from functools import lru_cache
import json
from pathlib import Path
import tempfile

import skills_i as sk
import skills_i2 as i2
from skill_graph import SIGNATURE, digest, rights, curriculum

SIGNATURE['stream']='token sequence -> one emission per token, or abstention'
BASE=8913000000000000000
LIB=(sk.ROOT/'ai/xi/genesis_skills/flow_i10.xi').read_text()
OP=digest([LIB,i2.LIB,sk.digest(Path(__file__).read_bytes())])
LIMIT=512


def token(t):
    if not isinstance(t,str) or not 1<=len(t)<=64 or not t.isprintable():
        raise ValueError('Se requiere un símbolo de texto imprimible')
    return t


def sequence(x):
    return tuple(token(v) for v in sk.array(x,1,LIMIT))


def walk(table,word):
    state=0
    emissions=[]
    for x in word:
        state,y=table[state][x]
        emissions.append(y)
    return tuple(emissions)


class NeedExample(Exception):
    pass


def induce(alphabet, challenges, observe, *, quota=12000):
    """Rows represent histories by the outputs of distinguishing continuations.

    No domain-specific labels or held-out targets in this function. When the
    proposed automaton fails, follow the failed trace back to a merged state
    and learn a new distinguishing suffix.
    """
    a=tuple(token(x)for x in sk.array(alphabet,2,24))
    if len(set(a))!=len(a):raise ValueError('Alfabeto repetido')
    quota=sk.integer(quota,1,20000)
    samples={}
    prefix={}
    steps=0
    def ask(word):
        nonlocal steps
        if word in samples:return samples[word]
        if not 1<=len(word)<=LIMIT or any(x not in a for x in word):
            raise ValueError('Consulta fuera del dominio')
        if len(samples)>=quota or steps+len(word)>150000:
            raise ValueError('Presupuesto de demostraciones agotado')
        result=sequence(observe(word))
        if len(result)!=len(word):raise ValueError('Se requiere una salida por símbolo')
        # Check determinism even for partially shared histories.
        node=prefix
        for x,y in zip(word,result):
            label,node=node.setdefault(x,(y,{}))
            if label!=y:raise ValueError('Dos demostraciones contradicen el mismo prefijo')
        samples[word]=result
        steps+=len(word)
        return result

    suffixes=[(x,)for x in a]
    revisions=[]
    checks=[sequence(x)for x in sk.array(challenges,4,128)]
    if len(set(checks))!=len(checks):raise ValueError('Retos de práctica repetidos')
    for attempt in range(64):
        @lru_cache(maxsize=8192)
        def row(p):
            return tuple(ask(p+suffix)[len(p):] for suffix in suffixes)
        reps=[()]
        ids={row(()):0}
        table=[]
        for p in reps:
            edges={}
            for x in a:
                q=p+(x,)
                signature=row(q)
                if signature not in ids:
                    if len(reps)>=128:raise ValueError('Se necesitan más estados')
                    ids[signature]=len(reps)
                    reps.append(q)
                edges[x]=(ids[signature],ask(q)[-1])
            table.append(edges)
        for x in checks:ask(x)
        witness=None
        for word,truth in list(samples.items()):
            predicted=walk(table,word)
            if truth==predicted:continue
            j=next(i for i,v in enumerate(predicted)if v!=truth[i])
            if witness is None or j+1<len(witness):witness=word[:j+1]
        if witness is None:
            return table,samples,dict(queries=len(samples),steps=steps,states=len(table),
                suffixes=len(suffixes),revisions=revisions,quota=quota)
        # The predecessor and its representative agree on the old tests but
        # disagree on a tail of the witness. Never use test cases for refinement.
        state=0
        old=ask(witness)[-1]
        for i,x in enumerate(witness[:-1]):
            state=table[state][x][0]
            tail=witness[i+1:]
            if ask(reps[state]+tail)[-1]!=old:
                if tail in suffixes:raise RuntimeError('Identical observation class diverged')
                suffixes.append(tail)
                revisions.append(dict(states=len(table),witness=digest(witness),
                    length=len(witness),continuation=list(tail)))
                break
        else:raise RuntimeError('No distinguishing continuation')
    raise ValueError('Se agotaron las revisiones sin identificar un procedimiento')


def compile_bank(table,alphabet):
    outputs=sorted({v for row in table for _,v in row.values()})
    encode={x:j for j,x in enumerate(outputs)}
    pairs=[z for row in table for x in alphabet for i,y in [row[x]] for z in (i,encode[y])]
    if len(pairs)>6144:raise ValueError('Banco de estados demasiado grande')
    with tempfile.TemporaryDirectory()as tmp:
        blank=Path(tmp)/'blank'
        target=Path(tmp)/'learned'
        sk.init_snapshot(blank)
        with sk.XiSession(sk.RT/'xi_session',blank)as s:
            i2.invoke(s,sk.stage(BASE,[len(alphabet)]))
            for n in range(0,len(pairs),1536):
                i2.invoke(s,sk.stage(BASE+104+8*n,pairs[n:n+1536]))
            s.save(target)
        return target.read_bytes(),dict(operator=OP,alphabet=alphabet,outputs=outputs,states=len(table))


def predict(blob,cfg,rows):
    if cfg['operator']!=OP:raise ValueError('Versión de flujo incompatible')
    encoded={x:i for i,x in enumerate(cfg['alphabet'])}
    vocab=cfg['outputs']
    output=[None]*len(rows)
    with tempfile.TemporaryDirectory() as tmp:
        p=Path(tmp)/'bank'
        p.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',p)as session:
            tape=[];spans=[]
            def flush():
                if not tape:return
                native=sk.stage(BASE+8,[len(tape)])+sk.stage(BASE+100000,tape)
                result=i2.invoke(session,native+'call flow_run\nhalt\n'+LIB)[0]
                if len(result)!=sum(n for _,n in spans):raise RuntimeError('Respuesta XI incompleta')
                pos=0
                for i,n in spans:
                    output[i]=[vocab[sk.integer(j,0,len(vocab)-1)]for j in result[pos:pos+n]]
                    pos+=n
                tape.clear();spans.clear()
            for i,inputs in enumerate(rows):
                word=sequence(inputs)
                if any(x not in encoded for x in word):continue
                if len(tape)+len(word)+1>768:flush()
                tape.extend([-1]+[encoded[x]for x in word])
                spans.append((i,len(word)))
            flush()
    return output


def use(g,name,rows):
    key='stream:'+i2.check_name(name)
    if not g.has(key):raise ValueError('Procedimiento desconocido')
    r=g.inspect(key)
    if r['representation']!='stream' or r['status']!='bounded_transfer':
        raise ValueError('Falta la validación del procedimiento')
    return predict(g.payload(r),r['model'],sk.array(rows,1,128))


def fit(alphabet,challenges,observe,quota):
    table,samples,cost=induce(alphabet,challenges,observe,quota=quota)
    blob,cfg=compile_bank(table,alphabet)
    expected=[list(y)for y in samples.values()]
    if predict(blob,cfg,[list(x)for x in samples])!=expected:
        raise ValueError('La copia restaurada perdió observaciones')
    return blob,cfg,samples,cost


def publish(g,fit_result,name,domain,source,families,exam,transfer):
    """Freeze before opening either independent exam. No feedback on errors."""
    key='stream:'+i2.check_name(name)
    if g.has(key):raise ValueError('Ese nombre ya existe')
    if not isinstance(domain,str) or not domain.isprintable() or not 1<=len(domain)<=240:
        raise ValueError('Describe el dominio')
    blob,cfg,samples,cost=fit_result
    seen=set(samples)
    memory={k:Counter() for k in cfg['alphabet']}
    for word,truth in samples.items():
        for x,y in zip(word,truth):memory[x][y]+=1
    constant={x:c.most_common(1)[0][0]for x,c in memory.items()}
    def evaluate(rows):
        xs=[];ys=[]
        for pair in sk.array(rows,8,128):
            x,y=sk.array(pair,2,2)
            k=sequence(x)
            if k in seen:raise ValueError('Entrada de prueba repetida')
            seen.add(k)
            if any(v not in constant for v in k) or len(sequence(y))!=len(k):
                raise ValueError('Prueba fuera del alfabeto o con longitud inválida')
            xs.append(x);ys.append(y)
        guesses=predict(blob,cfg,xs)
        cold=[[constant[t]for t in x]for x in xs]
        if guesses!=ys:raise ValueError('No superó la prueba. Se conserva el grafo.')
        n=sum(u==v for u,v in zip(cold,ys))
        if n==len(xs):raise ValueError('El control sin memoria resuelve toda la prueba')
        return dict(correct=len(xs),total=len(xs),steps=sum(map(len,xs)),control=n,
            control_steps=sum(a==b for x,y in zip(cold,ys)for a,b in zip(x,y)),
            shortest=min(map(len,xs)),longest=max(map(len,xs)),split=digest(rows))
    validation=evaluate(exam)
    held=evaluate(transfer)
    receipt=dict(committed=True,native_XI=True,restart_verified=True,training_examples=len(samples),
        query_count=cost['queries'],training_steps=cost['steps'],holdout_correct=validation['correct'],
        holdout_total=validation['total'],cold_correct=validation['control'],baseline='most frequent emission per input symbol')
    evidence=digest(list(samples.items()))
    with g.transaction():
        rec=g.publish(key,'stream',domain,families,[],blob,cfg,receipt,source,
            'Alfabeto cerrado y estado inicial fijo. Las secuencias no observadas pueden fallar.')
        g.log('learn:'+key,'active-queries',source,operator=OP,observations=evidence,cost=cost,exam=validation)
        g.log('transfer:'+key,'evaluation',source,model=digest(rec),passed=True,**held)
        if use(g,name,[x for x,_ in transfer])!=[y for _,y in transfer]:
            raise ValueError('La restauración no coincide')
    return dict(id=key,domain=domain,topics=families,exam=validation,transfer=held,
        training=cost,observations=evidence,longest_training=max(map(len,samples)),
        checkpoint=rec['snapshot'],bytes=len(blob),example=transfer[0],general_mastery=False)


def teach(g,request):
    auth=request['rights']
    src=rights(auth['origin'],auth['license'],auth['approved'])
    name=i2.check_name(request['name'])
    if g.has('stream:'+name):raise ValueError('Nombre en uso')
    guide={}
    for pair in sk.array(request['examples'],0,20000):
        x,y=sk.array(pair,2,2)
        k=sequence(x)
        if k in guide:raise ValueError('Demostración repetida')
        guide[k]=list(sequence(y))
    def observe(word):
        if word not in guide:raise NeedExample(list(word))
        return guide[word]
    try:
        product=fit(request['alphabet'],request['challenges'],observe,request.get('quota',12000))
    except NeedExample as need:
        return dict(status='ask',query=need.args[0],committed=False)
    if set(guide)!=set(product[2]):raise ValueError('La lección contiene ejemplos fuera de las consultas')
    return publish(g,product,name,request['domain'],src,[],request['exam'],request['transfer'])


def progress(g,details=False):
    rows={k:[]for k in curriculum()}
    checked=set()
    for k in g.keys():
        r=g.inspect(k)
        if r['status']!='bounded_transfer':continue
        for code in r['families']:
            rows[code].append(k)
            if r.get('general_mastery'):checked.add(code)
    groups={}
    items=[]
    for code,entry in curriculum().items():
        keys=rows[code]
        group=groups.setdefault(entry['grupo'],dict(name=entry['familia'],total=0,
            complete=0,partial=0,exercise_only=0,without_test=0))
        level=('complete' if code in checked else 'partial' if any(not k.startswith('unit:') for k in keys)
               else 'exercise_only' if keys else 'without_test')
        group[level]+=1
        group['total']+=1
        if details:items.append(dict(code=code,name=entry['habilidad'],level=level,models=keys))
    summary={k:sum(d[k]for d in groups.values())for k in ('complete','partial','exercise_only','without_test','total')}
    summary.update(remaining=summary['total']-summary['complete'],groups=groups,
                   criterion='Partial means a bounded transfer record outside the unit exercises, not full mastery.')
    if details:summary['items']=items
    return summary


def command(g,op,args):
    try:
        if op=='progreso' and args in ([],['detalle']):return progress(g,bool(args))
        if op=='flujos' and not args:
            return {k[7:]:g.node(k)['domain'] for k in g.keys()if k.startswith('stream:')}
        if op=='flujo' and len(args)==2:
            result=use(g,args[0],[json.loads(args[1])])[0]
            return dict(status='answer' if result is not None else 'abstain',outputs=result)
        if op=='aprender-flujo' and len(args)==1:
            with Path(args[0]).open('rb')as f:data=f.read(4194305)
            if len(data)>4194304:raise ValueError('Lección de más de 4 MiB')
            return teach(g,json.loads(data))
    except (KeyError,IndexError,TypeError,RecursionError)as exc:
        raise ValueError('Faltan datos válidos del procedimiento')from exc
    raise ValueError('Consulta la ayuda de BBY Q')
