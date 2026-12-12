"""Model review on examples using the existing graph and I.2 probability fit.
XI selects an experiment using predictions, before seeing the observed value.
The query target and the as-yet unseen pool labels never enter the ranker.
"""
from contextlib import ExitStack
from pathlib import Path
import tempfile

import skills_i as sk
import skills_i3 as i3
from skill_graph import digest

CODE = sk.ROOT/'ai/xi/genesis_skills/review_i6.xi'
LIB = CODE.read_text()
OP = digest([sk.digest(CODE.read_bytes()),sk.digest(Path(__file__).read_bytes())])
A = 8940000000000000000
CAL = 'i2:review-v1'
LINK = 'calibration:review-v1'
MIN_PROBABILITY = .90

def candidates(g):
    return [k for k in g.keys() if g.node(k)['representation'] in ('expression','page')
            and g.node(k)['domain']=='numeric' and g.inspect(k)['status']=='bounded_transfer']

def pins(g,keys):
    return {k:digest(g.inspect(k)) for k in keys}

def confidence(g):
    event = g.event(LINK)
    if not event:
        raise ValueError('Falta la calibración de esta versión')
    data = event['data']
    keys = data['keys']
    if (event['kind']!='review-calibration' or data['operator']!=OP or
            data['model']!=digest(g.inspect(CAL)) or data['candidates']!=pins(g,keys)):
        raise ValueError('Cambió la evidencia de calibración')
    values = g.predict(CAL,[[i,0,0,0] for i in range(4)])
    return keys,values

def vectors(rows):
    rows = [sk.row(r,[(-32,32)]*4) for r in sk.array(rows,1,128)]
    if len({tuple(r) for r in rows})!=len(rows):
        raise ValueError('La consulta y todos los ejemplos deben ser diferentes')
    return rows

class Review:
    """One disposable XI workspace. Load the numeric columns once per batch."""
    def __init__(self,g,keys,rows):
        self.keys=sk.array(keys,1,4096)
        self.rows=vectors(rows)
        self.stack=ExitStack()
        self.columns=g.columns(keys,[v+[0]*4 for v in self.rows])
        self.matrix=[list(row) for row in zip(*(self.columns[k] for k in keys),strict=True)]
        for r in self.matrix:
            for value in r:
                sk.integer(value,-i3.LIMIT,i3.LIMIT)
        self.ptr=[A+100000+8*len(keys)*i for i in range(len(rows))]

    def invoke(self,body):
        events,_=self.xi.execute('#!reverse-pc-machine-v1\nbudget 50000000\n'+body+'halt\n'+LIB)
        return [x['value'] for x in events if x.get('type')=='register']

    def __enter__(self):
        try:
            path=Path(self.stack.enter_context(tempfile.TemporaryDirectory()))/'matrix.rvp'
            sk.init_snapshot(path)
            self.xi=self.stack.enter_context(sk.XiSession(sk.RT/'xi_session',path))
            size=max(1,4096//len(self.keys))
            for i in range(0,len(self.rows),size):
                self.invoke(sk.stage(self.ptr[i],sk.flatten(self.matrix[i:i+size])))
            return self
        except BaseException:
            self.stack.close()
            raise

    def __exit__(self,*exc):
        self.stack.close()

    def rank(self,observations,target,pool=()):
        sk.array(observations,1,64)
        probes=sk.array(list(pool),0,63)
        positions=[r[0] for r in observations]
        indices=[*positions,target,*probes]
        for i in indices:
            sk.integer(i,0,len(self.rows)-1)
        if len(indices)!=len(set(indices)):
            raise ValueError('Repeated query or observation')
        outcomes=[sk.integer(v,-i3.LIMIT,i3.LIMIT) for _,v in observations]
        body=sk.stage(A,[len(self.keys),len(outcomes),self.ptr[target],len(probes)])
        body+=sk.stage(A+1000,[self.ptr[i] for i in positions])+sk.stage(A+2000,outcomes)
        body+=sk.stage(A+3000,[self.ptr[i] for i in probes])+'call review_rank\n'
        best,loss,value,other,nxt,score=self.invoke(body)
        sk.integer(best,0,len(self.keys)-1)
        sk.integer(loss,0,len(positions))
        sk.integer(other,loss,len(positions)+1)
        sk.integer(nxt,-1,len(probes)-1)
        if self.matrix[target][best]!=value or (nxt==-1)!=(score==0):
            raise RuntimeError('Unexpected XI ranking')
        # These are features, not probabilities. Fit their reliability with
        # independent feedback in the same I.2 learner used for other tasks.
        gap=other-loss
        context=(0 if loss>1 or 2*loss>=len(positions) else
                 1 if gap==0 else 2 if gap==1 else 3)
        return dict(candidate=self.keys[best],loss=loss,rival=other,
                    hypothesis=value,context=context,score=score,
                    probe=None if nxt<0 else probes[nxt])

def decision(rank,probabilities,n):
    context=rank['context']
    p=probabilities[context]
    # Contradictions, an ambiguous answer or insufficient support always veto.
    accept=context>=2 and n>=2 and p>=MIN_PROBABILITY
    query=rank['probe'] if not accept and n<64 else None
    status='answer' if accept else 'ask' if query is not None else 'abstain'
    return dict(status=status,value=rank['hypothesis'] if accept else None,
                query=query,confidence=p,context=context,examples=n,
                mismatches=rank['loss'],margin=rank['rival']-rank['loss'],
                selected=rank['candidate'] if accept else None)

def infer(g,examples,target,pool=None):
    examples=[sk.row(r,[(-32,32)]*4+[(-i3.LIMIT,i3.LIMIT)]) for r in sk.array(examples,1,64)]
    pool=sk.array([] if pool is None else pool,0,63)
    obs=[[j,r[-1]] for j,r in enumerate(examples)]
    n=len(obs)
    rows=vectors([r[:4] for r in examples]+[target]+pool)
    keys,probs=confidence(g)
    with Review(g,keys,rows) as test:
        rank=test.rank(obs,n,range(n+1,len(rows)))
    answer=decision(rank,probs,n)
    if answer['query'] is not None:
        answer['query']=rows[answer['query']]
    answer.update(calibrator=CAL,assessed=len(keys),observations_written=0)
    return answer
