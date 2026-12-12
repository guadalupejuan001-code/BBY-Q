#!/usr/bin/env python3
"""Explicit graph entry point. No command replay. The only actuator is lab_cell."""
import argparse
import json
from pathlib import Path

import skills_i as sk
import skills_i2 as i2
from skill_graph import Graph, create, curriculum, digest, rights
from strategy_i4 import Strategy
from language_i4 import generate


def index(g):
    rows = [dict(entry, linked_models=[]) for entry in curriculum().values()]
    by_code = {r['codigo']: r for r in rows}
    models = []
    for key in g.keys():
        rec = g.inspect(key)
        models.append(rec)
        for code in rec['families']:
            by_code[code]['linked_models'].append(key)
    return dict(schema='BBYQ-Registry-v1', entries=rows, models=models,
                linked_models_are_not_mastery=True)


def run_cell(g, name, problem, fault=-1):
    from lab_cell import Cell, SOURCE
    policy = Strategy.restore(g, 'cell')
    template = g.node('policy:cell')
    src = rights(sk.digest(SOURCE.read_bytes()),'own-synthetic',True)
    if template['provenance'] != src:
        raise ValueError('Cell source differs from the approved lab')
    sk.row(problem, [(0,31),(0,31),(1,6),(1,6),(0,15),(1,32)])
    sk.integer(fault, -1, problem[-1]-1)
    key = 'run:'+i2.check_name(name)
    fingerprint = digest([problem,fault,digest(template)])
    with g.transaction():
        prior = g.event(key)
        if prior:
            if prior['data']['fingerprint'] != fingerprint:
                raise ValueError('Episode already bound to a different goal')
            result = prior['data']['result']
        else:
            with Cell() as cell:
                cell.reset(problem[0])
                def act(x,j):
                    return cell.act(x,*problem[2:5],j,int(cell.calls==fault))
                result = policy.run(problem,act)
                g.log(key, 'visible_outcome', src, problem=problem, result=result,
                      fingerprint=fingerprint, fixture=cell.identity, fault=fault)
    reports = []
    if g.has('language:report'):
        for step in range(len(result['steps'])):
            try:
                report = generate(g,'report',[key,step])
            except ValueError:
                report = dict(status='unverified',text=None)
            reports.append(report)
    return dict(event=key, replay=bool(prior), **result, reports=reports)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('database', type=Path)
    commands = p.add_subparsers(dest='op', required=True)
    commands.add_parser('init')
    commands.add_parser('index')
    q = commands.add_parser('import-bank')
    q.add_argument('bank',type=Path)
    q.add_argument('origin')
    q.add_argument('--rights',required=True,choices=['owned','own-synthetic','licensed-reviewed'])
    q = commands.add_parser('predict')
    q.add_argument('key')
    q.add_argument('rows',type=json.loads)
    q = commands.add_parser('inspect')
    q.add_argument('key')
    q = commands.add_parser('event')
    q.add_argument('key')
    q = commands.add_parser('report')
    q.add_argument('event')
    q.add_argument('step',type=int)
    q = commands.add_parser('run-cell')
    q.add_argument('id')
    q.add_argument('problem',type=json.loads,help='[start,goal,a,b,channel,horizon]')
    q.add_argument('--fault',type=int,default=-1,help='zero-based one-shot failure')
    args = p.parse_args()
    if args.op == 'init':
        create(args.database)
        return dict(initialized=True)
    with Graph(args.database) as g:
        if args.op == 'import-bank':
            return g.import_bank(args.bank,rights(args.origin,args.rights,True))
        if args.op == 'index':
            return index(g)
        if args.op == 'inspect':
            return g.inspect(args.key)
        if args.op == 'event':
            return g.event(args.key)
        if args.op == 'predict':
            return g.predict(args.key,args.rows)
        if args.op == 'report':
            return generate(g,'report',[args.event,args.step])
        if args.op == 'run-cell':
            return run_cell(g,args.id,args.problem,args.fault)


if __name__ == '__main__':
    print(json.dumps(main(),ensure_ascii=False,allow_nan=False))
