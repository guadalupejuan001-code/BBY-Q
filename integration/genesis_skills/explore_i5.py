"""Continue a frozen XI policy using only selected, observed lab consequences."""
from pathlib import Path
import tempfile

import skills_i as sk
import skills_i2 as i2
from skill_graph import digest, rights
from strategy_i4 import A, Strategy, dynamics, invoke
from strategy_i5 import stage_candidate, restore_trial

SOURCE = sk.ROOT/'ai/xi/genesis_skills/explore_i5.xi'
LIB = SOURCE.read_text()
PICKER = digest([sk.digest(SOURCE.read_bytes()),sk.digest(Path(__file__).read_bytes())])


def explore(g, name, policy, pool, budget, sample, src, *, prior=None):
    """Pool contains feature tuples, never target labels. Only a verified cell
    worker can supply outcomes. Caller owns the reversible laboratory.
    """
    i2.check_name(name)
    src = rights(src['origin'],src['license'],src['approved'])
    base = g.node(policy)
    if base['provenance'] != src or base['representation'] != 'policy':
        raise ValueError('Expected authorized policy source')
    effects = base['model']['effects']
    n,contexts = len(effects),base['model']['contexts']
    sk.integer(budget,1,4096)
    pool = [sk.row(row,[(0,31),(1,6),(1,6)]) for row in sk.array(pool,1,4096)]
    if len(set(map(tuple,pool))) != len(pool):
        raise ValueError('Non-unique experiment')
    if prior is not None:
        i2.check_name(prior)
        agent = restore_trial(g,prior,src)
        previous = g.event('candidate:'+prior)['data']
        rows = list(previous['observations'])
        if agent.effects != effects or agent.model['contexts'] != contexts:
            raise ValueError('Different experiment domain')
    else:
        rows = []
    initial = len(rows)
    if initial+budget > 4096:
        raise ValueError('Exceeds observation budget')
    fp = digest([PICKER,digest(base),pool,budget,src,prior,digest(rows)])
    key = 'explore:'+name
    cached = g.event(key)
    if cached:
        if cached['data']['fingerprint'] != fp:
            raise ValueError('Existing query experiment')
        return restore_trial(g,name,src),cached['data']['receipt']
    if g.event('candidate:'+name):
        raise ValueError('Trial name already in use')
    seen = {tuple(r[:5]) for r in rows}
    options = [[v for v in reversed(pool) if (*v,c,j) not in seen]
               for c in range(contexts) for j in range(n)]
    if sum(map(len,options)) < budget:
        raise ValueError('Not enough distinct trials')
    counts = [0]*len(options)
    trace,cache = [],{}
    with tempfile.TemporaryDirectory() as tmp:
        bank = Path(tmp)/'start.rvp'
        out = Path(tmp)/'trial.rvp'
        if prior:
            bank.write_bytes(agent.blob)
        else:
            sk.init_snapshot(bank)
        with sk.XiSession(sk.RT/'xi_session',bank) as s:
            if not prior:
                invoke(s,sk.stage(A,[n,contexts]))
            for _ in range(budget):
                body = sk.stage(A+50000,[int(bool(q)) for q in options])+'call i5_query\nhalt\n'+LIB
                (arm,score),_ = invoke(s,body)
                sk.integer(arm,0,len(options)-1)
                if not options[arm]:
                    raise ValueError('Unavailable experiment')
                c,j = divmod(arm,n)
                x,a,b = options[arm].pop()
                if (a,b) not in cache:
                    cache[a,b] = dynamics(g,effects,a,b)
                pred = cache[a,b][x][j]
                y,cost,ok = sk.row(list(sample(x,a,b,c,j)),[(-1048576,1048576),(1,1000),(0,1)])
                if (ok and pred != y) or (not ok and y != x):
                    raise ValueError('Unexpected change. Halt exploration')
                invoke(s,f'set r0 {c}\nset r1 {j}\nset r3 {cost}\nset r4 {ok}\ncall i4_feedback')
                rows.append([x,a,b,c,j,y,cost,ok])
                counts[arm] += 1
                trace.append([arm,score])
            s.save(out)
        # I.4's existing policy interface reads exactly the same sufficient statistics.
        from strategy_i4 import IDENTITY
        model = dict(effects=effects,contexts=contexts,identity=IDENTITY,
                     trained_on=sorted({(r[1],r[2]) for r in rows}),evidence=digest(rows))
        model['trained_on'] = [list(t) for t in model['trained_on']]
        candidate = Strategy(g,model,out.read_bytes())
    receipt = dict(inherited=initial,queries=budget,per_arm=counts,
                   measured_cost=sum(r[-2] for r in rows[initial:]),trace=trace,
                   observation_hash=digest(rows),operator=PICKER)
    stage_candidate(g,name,candidate,rows,src,query_log=dict(
        prior=prior,policy=policy,fingerprint=fp,receipt=receipt))
    return restore_trial(g,name,src),receipt
