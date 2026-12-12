"""Match observed action reliability to stored XI profiles, before seeing a goal.

This is a model selection operator. It gets no target, path, fault mask, label
or environment name. It cannot drive any external tool. The caller supplies
observations from an independent set of typed, reversible laboratory probes.
"""
import math
from pathlib import Path

import skills_i as sk
import skills_i2 as i2
from skill_graph import digest
from strategy_i4 import Strategy, dynamics
from strategy_i5 import restore_trial

SELECTOR = sk.digest(Path(__file__).read_bytes())


class Profiles:
    def __init__(self,graph,base,candidates):
        approved = graph.node('policy:'+i2.check_name(base))
        source = approved['provenance']
        control = Strategy.restore(graph,base)
        self.models = {'policy:'+base:control}
        self.used = {tuple(r[:5]) for r in graph.event('learn:policy:'+base)['data']['experiences']}
        for name in sk.array(candidates,1,16):
            key = 'candidate:'+i2.check_name(name)
            model = restore_trial(graph,name,source)
            if (key in self.models or model.effects != control.effects or
                    model.model['contexts'] != control.model['contexts']):
                raise ValueError('Incompatible or repeated profile')
            self.models[key] = model
            self.used.update(tuple(r[:5]) for r in graph.event(key)['data']['observations'])
        self.contexts = control.model['contexts']
        self.width = len(control.effects)
        self.probabilities = {}
        for key,model in self.models.items():
            # Only read learned Beta estimates. The goal field is a constant
            # placeholder, and the decisions and tariffs are discarded.
            self.probabilities[key] = [p for c in range(self.contexts)
                                        for p in model.table(1,1,c,0,1)[2]]
        self.identity = digest([SELECTOR,[(k,sk.digest(v.blob)) for k,v in self.models.items()]])
        self.control = control

    def select(self,rows):
        """All actions must be sampled equally, independently of the exam."""
        counts = [[0,0] for _ in range(self.width*self.contexts)]
        seen = set()
        for row in sk.array(rows,0,4096):
            x,a,b,c,j,y,cost,ok = sk.row(row,[(0,31),(1,6),(1,6),(0,self.contexts-1),
                                               (0,self.width-1),(-1048576,1048576),(1,1000),(0,1)])
            step = (x,a,b,c,j)
            if step in seen or step in self.used:
                raise ValueError('Reused profile observation')
            seen.add(step)
            if (a,b) not in self.control.cache:
                self.control.cache[a,b] = dynamics(self.control.graph,self.control.effects,a,b)
            if (not ok and x!=y) or (ok and self.control.cache[a,b][x][j]!=y):
                raise ValueError('Unexpected effect during profile measurement')
            counts[c*self.width+j][ok] += 1
        out = dict(profile=None,probes=len(rows),input_hash=digest(rows),identity=self.identity,
                   probe_cost=sum(r[-2] for r in rows),counts=counts,executed=0)
        size = {bad+good for bad,good in counts}
        if len(size)!=1 or min(size)<8:
            return dict(out,status='insufficient')
        scores = {}
        for key,probs in self.probabilities.items():
            loss = 0.
            for (bad,good),p in zip(counts,probs,strict=True):
                if not 0<p<1:
                    raise ValueError('Invalid probability')
                loss -= good*math.log(p)+bad*math.log1p(-p)
            scores[key] = loss
        best,other = sorted(scores,key=scores.get)[:2]
        gap = max(abs(good/(good+bad)-p) for (bad,good),p in
                  zip(counts,self.probabilities[best],strict=True))
        margin = scores[other]-scores[best]
        out.update(loss=scores,max_rate_gap=gap,log_margin=margin)
        # Conservative laboratory reject rules, not calibrated confidence.
        if gap>.5 or margin<math.log(20):
            return dict(out,status='unknown')
        out.update(profile=best,status='matched')
        return out
