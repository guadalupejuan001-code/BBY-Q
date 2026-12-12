"""Bounded stochastic control for the reversible file cell only.

All parameters are I.4 consequence counts. This operator is designed,
not an additional learned skill. Holdouts never update the snapshot.
"""
from pathlib import Path
import tempfile

import skills_i as sk
import skills_i2 as i2
from skill_graph import digest
from strategy_i4 import A, IDENTITY, STATES, Strategy, dynamics, invoke

SOURCE = sk.ROOT/'ai/xi/genesis_skills/strategy_i5.xi'
LIB = SOURCE.read_text()
OPERATOR = digest([IDENTITY, sk.digest(SOURCE.read_bytes()), sk.digest(Path(__file__).read_bytes())])


class Recovery(Strategy):
    def schedule(self, a, b, ctx, goal, horizon, allowance):
        n = len(self.effects)
        sk.integer(a, 1, 6)
        sk.integer(b, 1, 6)
        sk.integer(ctx, 0, self.model['contexts']-1)
        sk.integer(goal, 0, STATES-1)
        sk.integer(horizon, 1, 32)
        sk.integer(allowance, 0, 3)
        if (a,b) not in self.cache:
            self.cache[a,b] = dynamics(self.graph, self.effects, a, b)
        transitions = self.cache[a,b]
        body = (sk.stage(A+16, [ctx,goal,horizon,-1,allowance])+
                sk.stage(A+10000, sk.flatten(transitions))+'call i5_policy\nhalt\n'+LIB)
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/'policy.rvp'
            path.write_bytes(self.blob)
            with sk.XiSession(sk.RT/'xi_session', path) as session:
                values, confidence = invoke(session, body)
        width = STATES*(1+horizon)
        if len(values) != n+width*(2+allowance) or len(confidence) != n:
            raise RuntimeError('Incomplete native policy')
        prices, decisions = values[:n], values[n+width:]
        if any(j != -1 and (not 0 <= j < n or prices[j] <= 0) for j in decisions):
            raise RuntimeError('Invalid or unsupported action')
        return transitions, prices, confidence, decisions

    def run(self, problem, act, *, max_replans=3):
        x, goal, a, b, ctx, horizon = sk.row(
            problem, [(0,31), (0,31), (1,6), (1,6), (0,15), (1,32)])
        left = sk.integer(max_replans, 0, 3)
        steps, cost = [], 0

        def finish(status):
            return dict(status=status, steps=steps, cost=cost)

        if ctx >= self.model['contexts']:
            return finish('unknown_context')
        if x == goal:
            return finish('reached')
        transitions, prices, conf, choices = self.schedule(a,b,ctx,goal,horizon,left)
        for t in range(horizon, 0, -1):
            j = choices[(t*(max_replans+1)+left)*STATES+x]
            if j == -1:
                return finish('abstained')
            pred = sk.integer(transitions[x][j], 0, 31)
            y, paid, ok = sk.row(list(act(x,j)), [(0,31),(1,1000),(0,1)])
            cost += paid
            verified = bool(ok and y == pred)
            steps.append(dict(state=x, goal=goal, context=ctx, action=j, skill=self.effects[j],
                              prediction=pred, observed=y, cost=paid, expected_cost=prices[j],
                              confidence=conf[j], verified=verified, recoveries_left=left))
            if not verified:
                if ok or y != x:
                    return finish('unexpected_effect')
                if not left or t == 1:
                    return finish('exhausted')
                left -= 1
            elif y == goal:
                return finish('reached')
            x = y
        return finish('exhausted')


def stage_candidate(graph, name, policy, samples, source, *, query_log=None):
    """Persist a frozen trial without inserting it into the promoted skill set."""
    key = 'candidate:'+i2.check_name(name)
    if digest(samples) != policy.model['evidence'] or policy.graph is not graph:
        raise ValueError('Trial evidence mismatch')
    pins = {k: digest(graph.node(k)) for k in policy.effects}
    sha = sk.digest(policy.blob)
    with graph.transaction():
        graph.db.execute('INSERT OR IGNORE INTO payload VALUES(?,?)', (sha,policy.blob))
        graph.payload({'snapshot': sha})
        graph.log(key, 'frozen_trial', source, model=policy.model, snapshot=sha,
                  observations=samples, dependencies=pins, operator=OPERATOR, promoted=False)
        if query_log is not None:
            graph.log('explore:'+name, 'active_trial', source, **query_log)
    return key


def restore_trial(graph, name, source):
    event = graph.event('candidate:'+i2.check_name(name))
    if not event or event['kind'] != 'frozen_trial' or event['rights'] != source:
        raise ValueError('Unrecognized trial')
    rec = event['data']
    model = rec['model']
    if rec['operator'] != OPERATOR or digest(rec['observations']) != model['evidence']:
        raise ValueError('Trial changed')
    if rec['dependencies'] != {k:digest(graph.node(k)) for k in model['effects']}:
        raise ValueError('Prerequisite changed')
    return Recovery(graph, model, graph.payload(rec))
