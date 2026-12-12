"""Typed I.3 lessons from explicitly reviewed tables. Never evaluate input text."""
from contextlib import contextmanager
from pathlib import Path
import json

import skills_i as sk
import skills_i2 as i2
import skills_i3 as i3
from skill_graph import Graph,digest,rights
from screen_i6 import screen
from paged_i3 import acquire


class Lesson(Graph):
    @contextmanager
    def transaction(self):
        # The outer transaction owns both the I.3 fit and independent transfer.
        if not self.db.in_transaction:
            raise RuntimeError('Missing lesson transaction')
        yield


def checked_table(path):
    with Path(path).open('rb') as f:
        body=f.read(1048577)
    if len(body)>1048576:
        raise ValueError('La lección supera el presupuesto de 1 MiB')
    def unique(items):
        if len(dict(items))!=len(items):
            raise ValueError('Campo repetido en la lección')
        return dict(items)
    r=json.loads(body,object_pairs_hook=unique)
    if type(r)!=dict or set(r)!={'name','rights','initial','pool','holdout','transfer','max_queries'}:
        raise ValueError('Formato de lección incorrecto')
    if type(r['rights'])!=dict or set(r['rights'])!={'origin','license','approved'}:
        raise ValueError('Revisa la procedencia')
    src=rights(r['rights']['origin'],r['rights']['license'],r['rights']['approved'])
    name=i2.check_name(r['name'])
    limits={'initial':(2,64),'pool':(0,96),'holdout':(4,128),'transfer':(16,4096)}
    seen=set()
    for field,(lo,hi) in limits.items():
        for row in sk.array(r[field],lo,hi):
            i3.observed_row(row,'numeric')
            k=tuple(row[:8])
            if k in seen:
                raise ValueError('Un mismo ejemplo aparece más de una vez')
            seen.add(k)
    return r,name,src


def discover(path,request):
    data,name,src=checked_table(request)
    lookup={tuple(r[:8]):r[-1] for r in data['pool']}
    task=dict(name=name,domain='numeric',approved=True,initial=data['initial'],
              pool=[r[:8] for r in data['pool']],max_queries=data['max_queries'],oracle_id=src['origin'])
    key='page:'+name
    proof='table:'+key
    fingerprint=digest(data)
    with Lesson(path) as g,Graph.transaction(g):
        prior=g.event(proof)
        if prior:
            if prior['data']['fingerprint']!=fingerprint or prior['data']['model']!=digest(g.inspect(key)):
                raise ValueError('La lección cambió. Elige otro nombre.')
            return dict(replay=True,key=key,model=g.inspect(key),
                        screen=prior['data'].get('screen'))
        if g.has(key):
            raise ValueError('Ya existe una habilidad con ese nombre')
        # Only a selected response is disclosed to the native search.
        i3.validate(task,data['holdout'])
        view,stats=screen(g,task['initial'])
        rec=acquire(view,task,src,observe=lookup.__getitem__,exam=data['holdout'])
        if not rec['committed']:
            raise ValueError('Lección sin aprobar. '+rec['status'])
        test=g.transfer(key,data['transfer'],src)
        if not test['passed']:
            raise ValueError('Falló la transferencia. Se revierte la lección completa.')
        model=g.inspect(key)
        g.log(proof,'approved-examples',src,fingerprint=fingerprint,model=digest(model),screen=stats)
        return dict(replay=False,key=key,model=model,screen=stats)

