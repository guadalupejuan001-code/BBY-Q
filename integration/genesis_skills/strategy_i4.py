"""Native policy learnt from I.3 transitions and measured action outcomes.

No fixture, teacher, examiner, command or action implementation is imported here.
The environment exposes only a reset and a typed effect for the selected action.
"""
from pathlib import Path
import tempfile

import skills_i as sk
import skills_i2 as i2
from skill_graph import digest, rights

A = 8970000000000000000
SOURCE = sk.ROOT/'ai/xi/genesis_skills/strategy_i4.xi'
LIB = SOURCE.read_text()
IDENTITY = digest([sk.digest(SOURCE.read_bytes()), sk.digest(Path(__file__).read_bytes())])
STATES = 32


def invoke(s, body):
    events, _ = s.execute('#!reverse-pc-machine-v1\nbudget 10000000\n'+body+'\nhalt\n'+LIB)
    return ([e['value'] for e in events if e.get('type') == 'register'],
            [e['value'] for e in events if e.get('name') == 'confidence'])


def feature(x, a, b):
    return [x, a, b, 0, 0, 0, 0, 0]


def dynamics(graph, effects, a, b):
    sk.integer(a, 1, 6)
    sk.integer(b, 1, 6)
    rows = [feature(x, a, b) for x in range(STATES)]
    outputs = graph.columns(effects, rows)
    return [[outputs[k][x] for k in effects] for x in range(STATES)]


def train(graph, effects, experiences, contexts, source):
    """Fold typed effects into native counts. A failed prediction is a failure."""
    source = rights(source['origin'], source['license'], source['approved'])
    n = len(sk.array(list(effects), 2, 16))
    if len(set(effects)) != n:
        raise ValueError('Duplicate action')
    for key in effects:
        rec = graph.node(key)
        if rec['domain'] != 'numeric' or rec['representation'] not in ('page', 'i3'):
            raise ValueError('Expected a verified transition model')
    sk.integer(contexts, 1, 16)
    sk.array(experiences, 0, 4096)
    batches = []
    cache = {}
    states = set()
    for row in experiences:
        x, a, b, c, j, y, cost, ok = sk.row(
            row, [(0,31), (1,6), (1,6), (0,contexts-1), (0,n-1), (-1048576,1048576), (1,1000), (0,1)])
        key = (a, b)
        if key not in cache:
            cache[key] = dynamics(graph, effects, a, b)
        if (x,a,b,c,j) in states:
            raise ValueError('Repeated consequence')
        states.add((x,a,b,c,j))
        verified = int(ok and cache[key][x][j] == y)
        batches.append(f'set r0 {c}\nset r1 {j}\nset r3 {cost}\nset r4 {verified}\ncall i4_feedback\n')
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)/'cold.rvp'
        output = Path(tmp)/'policy.rvp'
        sk.init_snapshot(base)
        with sk.XiSession(sk.RT/'xi_session', base) as s:
            invoke(s, sk.stage(A, [n, contexts]))
            for pos in range(0, len(batches), 128):
                invoke(s, ''.join(batches[pos:pos+128]))
            s.save(output)
        model = dict(effects=list(effects), contexts=contexts, identity=IDENTITY,
                     trained_on=sorted([list(k) for k in cache]), evidence=digest(experiences))
        return Strategy(graph, model, output.read_bytes())


class Strategy:
    def __init__(self, graph, model, blob):
        if model['identity'] != IDENTITY:
            raise ValueError('Policy migration required')
        self.graph, self.model, self.blob = graph, model, blob
        self.effects = model['effects']
        self.cache = {}

    @classmethod
    def restore(cls, graph, name):
        rec = graph.node('policy:'+i2.check_name(name))
        if rec['representation'] != 'policy' or set(rec['model']['effects']) != set(rec['dependencies']):
            raise ValueError('Policy dependency mismatch')
        event = graph.event('learn:'+rec['id'])
        if not event or digest(event['data']['experiences']) != rec['model']['evidence']:
            raise ValueError('Policy evidence mismatch')
        return cls(graph, rec['model'], graph.payload(rec))

    def table(self, a, b, ctx, goal, horizon, unavailable=-1):
        n = len(self.effects)
        sk.integer(ctx, 0, self.model['contexts']-1)
        sk.integer(goal, 0, 31)
        sk.integer(horizon, 1, 32)
        sk.integer(unavailable, -1, n-1)
        if (a,b) not in self.cache:
            self.cache[a,b] = dynamics(self.graph, self.effects, a, b)
        transitions = self.cache[a,b]
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/'policy.rvp'
            path.write_bytes(self.blob)
            with sk.XiSession(sk.RT/'xi_session', path) as s:
                values, confidence = invoke(s, sk.stage(A+16, [ctx,goal,horizon,unavailable])+
                                            sk.stage(A+10000, sk.flatten(transitions))+'call i4_policy')
        if len(values) != n+32*(1+horizon) or len(confidence) != n:
            raise RuntimeError('Policy receipt shape')
        decisions = values[n:]
        if any(x < -1 or x >= n for x in decisions):
            raise RuntimeError('Invalid action')
        return transitions, values[:n], confidence, decisions

    def run(self, problem, act, *, max_replans=3):
        """Feedback may trigger replanning. Holdout actions never update the bank."""
        x, goal, a, b, ctx, horizon = sk.row(
            problem, [(0,31), (0,31), (1,6), (1,6), (0,15), (1,32)])
        if ctx >= self.model['contexts']:
            return dict(status='unknown_context', steps=[], cost=0)
        steps, cost = [], 0
        if x == goal:
            return dict(status='reached', steps=[], cost=0)
        transitions, prices, conf, choices = self.table(a, b, ctx, goal, horizon)
        sk.integer(max_replans, 0, horizon if horizon > 3 else 3)
        replans = 0
        for remaining in range(horizon, 0, -1):
            j = choices[remaining*32+x]
            if j == -1:
                return dict(status='abstained', steps=steps, cost=cost)
            pred = transitions[x][j]
            y, paid, ok = sk.row(list(act(x, j)), [(0,31), (1,1000), (0,1)])
            cost += paid
            verified = bool(ok and pred == y)
            steps.append(dict(state=x, goal=goal, context=ctx, action=j, skill=self.effects[j],
                              prediction=pred, observed=y, cost=paid, expected_cost=prices[j],
                              confidence=conf[j], verified=verified))
            x = y
            if x == goal and verified:
                return dict(status='reached', steps=steps, cost=cost)
            if not verified:
                # Replan only an explicit rejection with verified absence of change.
                # An unexpected mutation is not a retryable error.
                if ok or x != steps[-1]['state']:
                    return dict(status='unexpected_effect', steps=steps, cost=cost)
                if replans >= max_replans or remaining == 1:
                    return dict(status='exhausted', steps=steps, cost=cost)
                replans += 1
                transitions, prices, conf, choices = self.table(a, b, ctx, goal, remaining-1, j)
        return dict(status='exhausted', steps=steps, cost=cost)


def promote(graph, name, candidate, experiences, exam, source):
    """Independent verifier supplies observed episodes only after the policy freezes."""
    key = 'policy:'+i2.check_name(name)
    if digest(experiences) != candidate.model['evidence']:
        raise ValueError('Different learning evidence')
    sk.array(exam, 8, 4096)
    problems = [r['problem'] for r in exam]
    if len({tuple(p) for p in problems}) != len(exam):
        raise ValueError('Repeated evaluation')
    if any(p[2:4] in candidate.model['trained_on'] for p in problems):
        raise ValueError('Overlapping contexts')
    cold = train(graph, candidate.effects, [], candidate.model['contexts'], source)
    hits, cold_hits = 0, 0
    for trial in exam:
        def unavailable(*args):
            raise RuntimeError('Cold policy proposed an unverified effect')
        cold_hits += int(cold.run(trial['problem'], unavailable)['status'] == 'reached')
        result = trial['result']
        steps = result['steps']
        if not steps or trial['problem'][0] == trial['problem'][1]:
            return dict(committed=False, status='rejected')
        # Reproduce the policy from the checkpoint with only logged observations.
        stream = iter(steps)
        def replay(state, action):
            step = next(stream)
            if (step['state'], step['action']) != (state, action):
                raise ValueError('Action not selected by the frozen policy')
            return step['observed'], step['cost'], int(step['verified'])
        if candidate.run(trial['problem'], replay) != result:
            raise ValueError('Unreproducible exam')
        hits += int(result['status'] == 'reached' and steps[-1]['observed'] == trial['problem'][1]
                    and all(s['verified'] for s in steps))
    if hits < len(exam) or hits <= cold_hits:
        return dict(committed=False, status='rejected')
    rec = dict(committed=True, status='learned', restart_verified=True, exam_hash=digest(exam),
               holdout_correct=hits, holdout_total=len(exam), training_examples=len(experiences),
               native_XI=True, cold_correct=cold_hits)
    with graph.transaction():
        graph.log('learn:'+key, 'policy_experiences', source, experiences=experiences,
                  reserved=problems, independent_exam=digest(exam))
        graph.publish(key, 'policy', 'integer file cell 0..31, known contexts, finite horizon',
                      ['I-10','I-15','I-17','II-08','III-12','III-22','III-24'],
                      candidate.effects, candidate.blob, candidate.model, rec, source,
                      'Beta(1,1) estimate, minimum eight trials and 75% verified')
    return rec
