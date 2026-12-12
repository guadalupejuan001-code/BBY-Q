"""One local CLI for graph records, training, audited file actions and dialogue."""
import argparse
import json
from pathlib import Path

import skills_i as sk
import iq_observable
import qnc_i5
import experience_i5
import turns_i5
from continual_graph import inventory, checkpoint, reconcile
from context_i5 import Profiles
from engine import index, run_cell
from language_i4 import generate
from skill_graph import Graph, create, digest, rights
from strategy_i5 import restore_trial


class Engine(Graph):
    def predict(self,key,features,*,max_rows=4096):
        if key.startswith('q12:'):
            sk.array(features,1,max_rows)
            return qnc_i5.predict(self,key[4:],features)
        return super().predict(key,features,max_rows=max_rows)

    def acquire(self,request):
        src = request['rights']
        src = rights(src['origin'],src['license'],src['approved'])
        kind = request['kind']
        lesson = request['lesson']
        if kind=='q12':
            return qnc_i5.learn(self,lesson['name'],lesson['mode'],lesson['seed'],
                                lesson['train'],lesson['holdout'],src)
        if kind=='iq-observable':
            return iq_observable.learn(self,lesson,src)
        if kind=='references':
            return turns_i5.learn(self,lesson['name'],lesson['language'],lesson['train'],lesson['holdout'],src)
        if kind=='reports':
            from language_i4 import learn
            return learn(self,lesson['name'],lesson['policy'],lesson['train'],lesson['holdout'],src)
        if kind not in ('i1','i2','iq'):
            raise ValueError('Use a typed environment for active acquisition')
        return self.learn(kind,lesson,src)

    def plan_trial(self,name,problem):
        """Model-only preview. Never dispatch actions on behalf of a trial."""
        rec = self.node('policy:cell')
        agent = restore_trial(self,name,rec['provenance'])
        def model(x,j):
            effects,price,_,_ = table
            return effects[x][j],price[j],1
        x,goal,a,b,c,h = sk.row(problem,[(0,31),(0,31),(1,6),(1,6),(0,15),(1,32)])
        if c>=agent.model['contexts']:
            return dict(status='unknown_context',simulated=True,executed=0)
        table = agent.table(a,b,c,goal,h)
        trial = agent.run(problem,model)
        return dict(simulated=True,executed=0,status=trial['status'],source='frozen_trial',
                    predicted_path=[x]+[s['prediction'] for s in trial['steps']],
                    actions=[s['action'] for s in trial['steps']],estimated_cost=trial['cost'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('graph',type=Path)
    sub=parser.add_subparsers(dest='op',required=True)
    def command(name,*args):
        p=sub.add_parser(name)
        for arg in args:
            p.add_argument(arg)
        return p
    for name in ('init','index','audit'):
        command(name)
    command('inspect','key')
    command('predict','key','features')
    command('learn','request')
    command('checkpoint','destination')
    command('restore','snapshot','expected_root')
    command('merge','source','expected_root')
    command('run-cell','id','problem').add_argument('--fault',type=int,default=-1)
    command('preview','trial','problem')
    command('profile','observations').add_argument('candidates',nargs='+')
    command('probe-file','id','size','offset','count')
    command('ask','thread','text').add_argument('--event')
    command('report','event','step')
    command('review','manifest')
    command('revoke','key')
    command('verify-lesson','request')
    a=parser.parse_args()
    if a.op=='init':
        create(a.graph)
        return dict(initialized=True)
    if a.op=='audit':
        return inventory(a.graph)
    if a.op=='checkpoint':
        return checkpoint(a.graph,a.destination)
    if a.op=='restore':
        return checkpoint(a.snapshot,a.graph,expected=a.expected_root)
    if a.op=='merge':
        return reconcile(a.graph,a.source,a.expected_root)
    if a.op=='verify-lesson':
        request=json.loads(Path(a.request).read_bytes())
        return experience_i5.acquire(a.graph,request['name'],request['review_key'],
                           request['holdout'],request['transfer'],prior=request.get('prior'))
    with Engine(a.graph) as g:
        if a.op=='index':
            return index(g)
        if a.op=='inspect':
            return g.inspect(a.key)
        if a.op=='predict':
            return g.predict(a.key,json.loads(a.features))
        if a.op=='learn':
            return g.acquire(json.loads(Path(a.request).read_bytes()))
        if a.op=='run-cell':
            return run_cell(g,a.id,json.loads(a.problem),a.fault)
        if a.op=='probe-file':
            from lab_io import run
            return run(g,a.id,int(a.size),int(a.offset),int(a.count))
        if a.op=='profile':
            rows=json.loads(a.observations)
            return Profiles(g,'cell',a.candidates).select(rows)
        if a.op=='preview':
            return g.plan_trial(a.trial,json.loads(a.problem))
        if a.op=='ask':
            return turns_i5.ask(g,'cursor',a.thread,a.text,event=a.event)
        if a.op=='report':
            return generate(g,'report',[a.event,int(a.step)])
        if a.op=='review':
            info=json.loads(Path(a.manifest).read_bytes())
            key=experience_i5.admit(g,info['a0_database'],info['record_sha256'],info['rights'],
                                    session=info['session'])
            return dict(key=key,receipt=digest(g.event(key)))
        if a.op=='revoke':
            experience_i5.revoke(g,a.key)
            return dict(disabled_for_new_lessons=True,existing_models_retained=True)


if __name__=='__main__':
    print(json.dumps(main(),ensure_ascii=False,allow_nan=False))
