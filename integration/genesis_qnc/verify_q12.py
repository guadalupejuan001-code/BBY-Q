#!/usr/bin/env python3
"""Q1.2: adaptive residuals, with growth driven only by training error.
The original Q1.1 reference code and datasets are retained unchanged.
Threshold calibrated on Q1.1 trials 0..2; qualification uses new trials 10..12.
"""
import json, math, statistics, struct, subprocess, tempfile
from pathlib import Path
import verify_q1 as q

q.LIB=(q.ROOT/'ai/xi/genesis_qnc/q12_adaptive.xi').read_text()
A=q.A
R=A+8000
THRESHOLD=.008

def state(s):
    events,_=s.execute(q.program(
        f'load64 r0 {A+96}\nprint r0\nload64 r0 {A+120}\nprint r0\n'
        f'fload f0 {A+112}\nfemit window_mse f0\nmem_materialize {R} 512'))
    active,step=q.register(events)
    return {'expanded':active,'expansion_step':step,
            'window_mse':q.scalar(events,'window_mse'),
            'residuals':list(q.params(events,64))}

def route(blank,folder,rows,seed,mode,tag):
    old=0
    total=0.
    history=[]
    with q.XiSession(q.RT/'xi_session',blank) as s:
        s.execute(q.program(f'store64 {A} {q.MODES[mode]}\nstore64 {A+8} {seed}\n'
                            f'fstore {A+32} .8\nfstore {A+128} {THRESHOLD}'))
        for n in q.CHECKPOINTS:
            q.stage(s,rows[old:n],True)
            train=q.batch(s,8)
            total+=train['wall_ms']
            old=n
            pre=state(s)
            assert train['updates']==n
            q.stage(s,rows[1024:],False)
            test=q.batch(s,8)
            post=state(s)
            assert test['updates']==n and test['weights']==train['weights'] and post==pre
            history.append({'examples':n,'heldout_mse':test['mse'],
                'train_wall_ms':total,'theta':list(test['weights']),**post})
        assert history[-1]['expanded'] in (0,1)
        assert all(math.isfinite(x) for x in history[-1]['theta']+history[-1]['residuals'])
        clear=f'set r0 0\nlabel erase\nmov r1 r0\nmul r1 8\nadd r1 {q.DATA}\nfstore $r1 0\nadd r0 1\ncmp r0 {768*65}\njlt erase'
        s.execute(q.program(clear))
        saved=folder/(tag+'-'+mode+'.rvp')
        s.save(saved)
    with q.XiSession(q.RT/'xi_session',saved) as s:
        q.stage(s,rows[1024:],False)
        test=q.batch(s,8)
        post=state(s)
        assert abs(test['mse']-history[-1]['heldout_mse'])<1e-12
        assert list(test['weights'])==history[-1]['theta']
        assert post=={k:history[-1][k] for k in post}
    return {'history':history,'checkpoint_bytes':saved.stat().st_size,
            'model_parameter_bytes':64+512*history[-1]['expanded'],
            'seed_bytes':8,'restart_verified':True}

def main():
    cases=[]
    with tempfile.TemporaryDirectory(prefix='bbyq-q12-') as temp:
        folder=Path(temp);blank=folder/'blank.rvp';binary=folder/'classical'
        subprocess.run([str(q.RT/'reverse_pc'),'init',str(blank)],check=True,capture_output=True)
        subprocess.run(['g++','-std=c++17','-O3','-march=native','-ffp-contract=off',
          str(q.ROOT/'integration/genesis_qnc/q1_classical.cpp'),'-o',str(binary)],check=True)
        for trial in (10,11,12):
            seed=12345+trial*777
            for family in ('structured','unstructured'):
                rows=q.dataset(seed,family,trial)
                tag=f'{trial}-{family}'
                ref={m:q.classical_reference(binary,folder,rows,seed,m,tag) for m in ('dense','seed')}
                routes={}
                for m in (('seed','quantum') if trial%2==0 else ('quantum','seed')):
                    routes[m]=route(blank,folder,rows,seed,m,tag)
                for s,t in zip(routes['seed']['history'],routes['quantum']['history']):
                    assert s['expanded']==t['expanded'] and s['expansion_step']==t['expansion_step']
                    assert abs(s['heldout_mse']-t['heldout_mse'])<1e-8
                    assert max(abs(x-y) for x,y in zip(s['theta']+s['residuals'],t['theta']+t['residuals']))<1e-8
                last=routes['seed']['history'][-1]
                if family=='structured':
                    assert last['expanded']==0,(family,trial,last)
                    assert abs(last['heldout_mse']-ref['seed'][-1]['heldout_mse'])<1e-10
                    assert all(x==0 for x in last['residuals'])
                else:
                    assert last['expanded']==1,(family,trial,last)
                    assert last['heldout_mse']<1e-4 and last['heldout_mse']<ref['seed'][-1]['heldout_mse']/100
                    expanded_index=next(i for i,h in enumerate(routes['seed']['history']) if h['expanded'])
                    if expanded_index>0 and routes['seed']['history'][expanded_index]['expansion_step']==routes['seed']['history'][expanded_index]['examples']:
                        assert all(x==0 for x in routes['seed']['history'][expanded_index]['residuals'])
                row={'trial':trial,'family':family,'routes':routes,'reference':ref}
                cases.append(row)
                print('Q12_CASE '+json.dumps({'trial':trial,'family':family,'expanded_at':last['expansion_step'],
                    'adaptive_mse':last['heldout_mse'],'fixed_seed_mse':ref['seed'][-1]['heldout_mse'],
                    'dense_mse':ref['dense'][-1]['heldout_mse'],
                    'model_parameter_bytes':routes['seed']['model_parameter_bytes'],
                    'native_train_ms':{m:r['history'][-1]['train_wall_ms'] for m,r in routes.items()}}),flush=True)
    summary={}
    for f in ('structured','unstructured'):
        rows=[r for r in cases if r['family']==f]
        median=lambda v: statistics.median(v)
        summary[f]={'cases':len(rows),'adaptive_mse_median':median([r['routes']['seed']['history'][-1]['heldout_mse'] for r in rows]),
           'fixed_seed_mse_median':median([r['reference']['seed'][-1]['heldout_mse'] for r in rows]),
           'dense_mse_median':median([r['reference']['dense'][-1]['heldout_mse'] for r in rows]),
           'growth_steps':[r['routes']['seed']['history'][-1]['expansion_step'] for r in rows],
           'model_parameter_bytes':[r['routes']['seed']['model_parameter_bytes'] for r in rows]}
    result={'schema':'QNC-Q1.2','passed':True,'training_only_growth':True,'threshold':THRESHOLD,
            'threshold_calibration_trials':[0,1,2],'qualification_trials':[10,11,12],
            'quantum_advantage_claim':False,'general_ai_claim':False,'summary':summary,'cases':cases}
    out=q.ROOT/'build/genesis-qnc/q12-evidence.json';out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(result,indent=2)+'\n')
    print('Q12_SUMMARY '+json.dumps(summary),flush=True)

if __name__=='__main__':main()
