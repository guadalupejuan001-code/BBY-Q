"""Optional XI training lowering for Pauli expectations after one rotation.

Measure the unrotated circuit in two Pauli bases. Coefficients depend on
the rotation, never on the training label or a stored reference score.
The original RVPC2 representation and inference instructions are retained.
"""
import math
from pathlib import Path
import tempfile

import skills_i as sk
import skills_iq as iq
from skill_graph import digest, rights

# For different axes A and P, AP = i*sign*B. Hence i AP = -sign*B.
CYCLIC = ('XYZ','YZX','ZXY')


def lower(axis, site, observable, destination):
    """Compile R_A^dagger P R_A for f10. Scratch f21, f22, f23."""
    sk.integer(site,0,1000000)
    sk.integer(destination,11,20)
    if axis not in ('X','Y','Z') or not observable or any(
            p not in ('X','Y','Z') or type(q) is not int or not 0 <= q <= 1000000
            for q,p in observable.items()):
        raise ValueError('Invalid Pauli string')
    def read(reg, terms):
        return 'fexpect f'+str(reg)+' '+' '.join(f'{p}:{q}' for q,p in sorted(terms.items()))+'\n'
    body = read(destination,observable)
    p = observable.get(site)
    if p is None or p == axis:
        return body
    other = next(t for t in 'XYZ' if t not in (axis,p))
    product = {**observable,site:other}
    op = 'fsub' if axis+p+other in CYCLIC else 'fadd'
    return (body+read(21,product)+'fcos f22 f10\nfsin f23 f10\n'
            f'fmul f{destination} f22\nfmul f21 f23\n{op} f{destination} f21\n')


def compile_iq():
    # Fail closed if the source no longer has the identified rotation block.
    begin = 'ry 21000 f10\n'
    end = 'label iq_activation\n'
    if iq.LIB.count(begin) != 1 or iq.LIB.count(end) != 1:
        raise ValueError('Unknown activation')
    head,rest = iq.LIB.split(begin)
    block,tail = rest.split(end)
    tail_x = {q:'X' for q in range(21001,21008)}
    z = {21000:'Z',**tail_x}
    x = {21000:'X',**tail_x}
    if block != lower('Z',21000,z,11)+'fmul f11 -1\n'+lower('X',21000,x,12):
        raise ValueError('Activation changed')
    # Retain the rotation after non-destructive observations so the post-state
    # remains that of the original circuit as well.
    return (head+lower('Y',21000,z,11)+'fmul f11 -1\n'+lower('Y',21000,x,12)+
            begin+end+tail)


LIB = compile_iq()
IDENTITY = digest([iq.identity(), sk.digest(Path(__file__).read_bytes()), sk.digest(LIB.encode())])


def learn(graph, lesson, source, families=()):
    """Same gate as I-Q. The graph reads the resulting bank with stock I-Q."""
    source = rights(source['origin'],source['license'],source['approved'])
    if set(lesson) != {'name','seed','train','holdout','approved'} or lesson['approved'] is not True:
        raise ValueError('Explicit permission required')
    name = iq.name_ok(lesson['name'])
    key = 'iq:'+name
    seed = sk.integer(lesson['seed'],0,2147483647)
    train,hold = sk.dataset(lesson['train']),sk.dataset(lesson['holdout'])
    if {tuple(r[:8]) for r in train} & {tuple(r[:8]) for r in hold}:
        raise ValueError('Holdout overlap')
    fp = digest([lesson,source,list(families),IDENTITY,iq.EPOCHS])
    if graph.has(key):
        rec = graph.node(key)
        if rec['model'].get('fp') != fp:
            raise ValueError('IQ lesson already bound')
        graph.payload(rec)
        return rec['exam']
    with tempfile.TemporaryDirectory() as tmp:
        blank = Path(tmp)/'blank.rvp'
        bank = Path(tmp)/'learned.rvp'
        sk.init_snapshot(blank)
        with sk.XiSession(sk.RT/'xi_session',blank) as s:
            iq.invoke(s,sk.stage(iq.A,[seed,1]))
            cold = iq.exam(s,hold)
            if iq.params(s) != [0.]*13:
                raise RuntimeError('Unexpected warm start')
            iq.stage(s,train,True)
            history = []
            wall = 0.
            code = '#!reverse-pc-machine-v1\nbudget 100000000\ncall iq_epoch\nhalt\n'+LIB
            for epoch in range(iq.EPOCHS):
                events,ms = s.execute(code)
                errors,updates,expanded = [e['value'] for e in events if e.get('type')=='register']
                history.append(dict(epoch=epoch+1,training_preupdate_errors=errors,
                                    updates=updates,expanded=expanded))
                wall += ms
            weights,final = iq.params(s),iq.exam(s,hold)
            metrics = s.metrics()
            ok = (final['correct'] >= math.ceil(.95*final['total']) and
                  all(a >= math.ceil(.9*b) for a,b in zip(final['class_correct'],final['class_counts'])) and
                  final['correct'] > cold['correct'] and history[-1]['updates'] > 0 and any(weights))
            receipt = dict(name=name,mode='quantum',training_operator=IDENTITY,
                           readout='pauli_pullback',inference='original_iq',native_XI=True,
                           seed=seed,epochs=iq.EPOCHS,cold=cold,holdout=final,weights=weights,
                           history=history,training_examples=len(train),native_training_wall_ms=wall,
                           runtime_metrics=metrics,committed=ok,status='learned' if ok else 'rejected',
                           quantum_advantage_claim=False)
            if not ok:
                return receipt
            iq.invoke(s,'call iq_clear')
            s.save(bank)
        with sk.XiSession(sk.RT/'xi_session',bank) as s:
            if iq.params(s) != weights or iq.exam(s,hold) != final:
                raise RuntimeError('Stock quantum restart mismatch')
        blob = bank.read_bytes()
    receipt.update(checkpoint_bytes=len(blob),checkpoint_sha256=sk.digest(blob),restart_verified=True)
    with graph.transaction():
        graph.log('learn:'+key,'lesson',source,fingerprint=fp,evidence=digest(train),
                  exam=digest(hold),reserved=[digest(r[:-1]) for r in train+hold])
        graph.publish(key,'iq','binary',families,[],blob,dict(mode='quantum',fp=fp,operator=IDENTITY),
                      receipt,source,'Finite binary I-Q tests with a single terminal rotation')
    return receipt
