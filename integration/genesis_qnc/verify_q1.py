#!/usr/bin/env python3
"""Q1.1 qualification: real XI training with entanglement and matched controls.
Teacher data and independent verification are generated in Python. No native
student weight, prediction or gradient is computed by the host.
"""
from pathlib import Path
import hashlib
import json
import math
import random
import statistics
import struct
import subprocess
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[2]
RT=ROOT/'deps/reverse-pc/build'
sys.path.insert(0,str(ROOT/'deps/reverse-pc/scripts'))
from xi_session_client import XiSession

A=8600000000000000000
W=A+4000
DATA=A+1000000
SOURCE=ROOT/'ai/xi/genesis_qnc/q1_network.xi'
LIB=SOURCE.read_text()
CHECKPOINTS=(64,256,1024)
MODES={'dense':0,'seed':1,'quantum':2}
XALL=' '.join(f'X:{i}' for i in range(20000,20008))
ZX='Z:20000 '+' '.join(f'X:{i}' for i in range(20001,20008))

def program(body):
    return '#!reverse-pc-machine-v1\nbudget 100000000\n'+body+'\nhalt\n'+LIB

def scalar(events,name):
    return next(float(e['value']) for e in events if e.get('name')==name)

def register(events):
    return [e['value'] for e in events if e.get('type')=='register']

def params(events,n):
    raw=bytes.fromhex(next(e['hex'] for e in events if e.get('type')=='memory_materialization'))
    return struct.unpack('<'+'d'*n,raw)

def features(seed):
    signs=[]
    for i in range(64):
        seed=(seed*1103515245+12345)%2147483648
        signs.append(1 if seed>=1073741824 else -1)
    return signs

def dataset(seed,family,trial):
    rng=random.Random(521000+trial*97+(0 if family=='structured' else 1))
    signs=features(seed)
    teacher=[rng.uniform(-.9,.9) for _ in range(8 if family=='structured' else 64)]
    if family=='structured':
        teacher=[signs[i]*teacher[4*(i//32)+i%4] for i in range(64)]
    rows=[]
    for _ in range(1152):
        x=[rng.uniform(-1,1)/math.sqrt(32) for _ in range(64)]
        y=.5*sum(math.sin(sum(x[i]*teacher[i] for i in range(h*32,(h+1)*32))) for h in range(2))
        rows.append(x+[y])
    return rows

def stage(s,rows,train):
    lines=[f'store64 {A+16} {len(rows)}',f'store64 {A+24} {int(train)}']
    for i,row in enumerate(rows):
        lines.extend(f'fstore {DATA+8*(i*65+j)} {v:.17g}' for j,v in enumerate(row))
    return s.execute(program('\n'.join(lines)))[1]

def batch(s,nparams):
    before=s.metrics()
    events,elapsed=s.execute(program(f'call q1_batch\nmem_materialize {W} {8*nparams}'))
    after=s.metrics()
    return {'mse':scalar(events,'mse'),'updates':register(events)[-1],
            'weights':params(events,nparams),'wall_ms':elapsed,
            'cpu_ms':after['cpu_ms']-before['cpu_ms']}

def run_route(blank,folder,rows,seed,mode,tag):
    nparams=64 if mode=='dense' else 8
    rate=6.4 if mode=='dense' else .8
    staged=elapsed=cpu=0.;old=0;history=[]
    with XiSession(RT/'xi_session',blank) as s:
        s.execute(program(f'store64 {A} {MODES[mode]}\nstore64 {A+8} {seed}\nfstore {A+32} {rate}'))
        for n in CHECKPOINTS:
            staged+=stage(s,rows[old:n],True)
            train=batch(s,nparams)
            elapsed+=train['wall_ms'];cpu+=train['cpu_ms'];old=n
            assert train['updates']==n
            stage(s,rows[1024:],False)
            test=batch(s,nparams)
            assert test['updates']==n and test['weights']==train['weights']
            history.append({'examples':n,'heldout_mse':test['mse'],'online_train_mse':train['mse'],
                'train_wall_ms':elapsed,'train_cpu_ms':cpu,'training_stage_ms':staged,'weights':list(test['weights'])})
        metrics=s.metrics()
        # Erase all used data slots (768 rows is the longest staged batch).
        clear=f'set r0 0\nlabel erase\nmov r1 r0\nmul r1 8\nadd r1 {DATA}\nfstore $r1 0\nadd r0 1\ncmp r0 {768*65}\njlt erase'
        s.execute(program(clear))
        checkpoint=folder/(tag+'-'+mode+'.rvp');s.save(checkpoint)
    with XiSession(RT/'xi_session',checkpoint) as s:
        stage(s,rows[1024:],False);restored=batch(s,nparams)
        assert abs(restored['mse']-history[-1]['heldout_mse'])<1e-12
        assert tuple(history[-1]['weights'])==restored['weights']
    return {'mode':mode,'parameter_bytes':nparams*8,'seed_bytes':8 if mode!='dense' else 0,
            'checkpoint_bytes':checkpoint.stat().st_size,'runtime':metrics,'history':history,
            'restart_verified':True}

def classical_reference(binary,folder,rows,seed,mode,tag):
    file=folder/(tag+'.bin')
    file.write_bytes(b''.join(struct.pack('<65d',*row) for row in rows))
    out=subprocess.check_output([str(binary),mode,str(seed),str(file)],text=True)
    result=[]
    for line in out.splitlines():
        n,mse,ms,*weights=map(float,line.split())
        result.append({'examples':int(n),'heldout_mse':mse,'train_compute_ms':ms,'weights':weights})
    assert [x['examples'] for x in result]==list(CHECKPOINTS)
    return result

def compare(native,reference,tolerance=1e-8):
    for a,b in zip(native,reference):
        assert a['examples']==b['examples']
        assert abs(a['heldout_mse']-b['heldout_mse'])<tolerance,(a,b)
        assert max(abs(x-y) for x,y in zip(a['weights'],b['weights']))<tolerance,(a,b)

def circuit_checks(blank):
    with XiSession(RT/'xi_session',blank) as s:
        body='call q1_ghz\n'+f'fexpect f0 {XALL}\nfemit global_x f0\n'
        for i in range(20000,20007):
            body+=f'fexpect f0 Z:{i} Z:{i+1}\nfemit zz_{i} f0\n'
        e,_=s.execute(program(body))
        stabilizers=[scalar(e,'global_x')]+[scalar(e,f'zz_{i}') for i in range(20000,20007)]
        assert min(stabilizers)>1-1e-9
        # Unique common +1 eigenspace of these eight independent stabilizers.
        # Thus the native preparation really is the connected GHZ state.
        angles=[.014*(i-11) for i in range(32)]
        suffix=f'fexpect f0 {XALL}\nfemit x f0\nfexpect f0 {ZX}\nfemit zx f0'
        raw='call q1_ghz\n'+''.join(f'fset f0 {a:.17g}\nry 20000 f0\n' for a in angles)+suffix
        full,fullms=s.execute(program(raw))
        fused,fusedms=s.execute(program(f'call q1_ghz\nfset f0 {sum(angles):.17g}\nry 20000 f0\n'+suffix))
        values=[scalar(fused,'x'),scalar(fused,'zx')]
        assert max(abs(scalar(full,k)-scalar(fused,k)) for k in ('x','zx'))<1e-9
        assert abs(values[0]-math.cos(sum(angles)))<1e-9
        assert abs(values[1]+math.sin(sum(angles)))<1e-9
        return {'ghz_stabilizers':stabilizers,'connected_qubits':8,'sequential_rotations':32,
                'composed_rotations':1,'full_wall_ms':fullms,'fused_wall_ms':fusedms,
                'expectations':values,'composition':'commuting same-axis rotations; not Laplace module'}

def main():
    report=[]
    with tempfile.TemporaryDirectory(prefix='bbyq-q1-') as d:
        folder=Path(d);blank=folder/'blank.rvp';binary=folder/'classical'
        subprocess.run([str(RT/'reverse_pc'),'init',str(blank)],check=True,capture_output=True)
        subprocess.run(['g++','-std=c++17','-O3','-march=native','-ffp-contract=off',str(ROOT/'integration/genesis_qnc/q1_classical.cpp'),'-o',str(binary)],check=True)
        checks=circuit_checks(blank)
        for trial in range(3):
            seed=12345+trial*777
            for family in ('structured','unstructured'):
                rows=dataset(seed,family,trial);tag=f'{trial}-{family}'
                # Rotate native execution order to reduce systematic warmup bias.
                order=list(MODES);order=order[trial:]+order[:trial]
                routes={mode:run_route(blank,folder,rows,seed,mode,tag) for mode in order}
                reference={mode:classical_reference(binary,folder,rows,seed,mode,tag) for mode in ('dense','seed')}
                for mode in ('dense','seed'):compare(routes[mode]['history'],reference[mode])
                compare(routes['quantum']['history'],reference['seed'])
                row={'trial':trial,'family':family,'seed':seed,'train_examples':1024,'heldout_examples':128,
                    'data_sha256':hashlib.sha256(b''.join(struct.pack('<65d',*r) for r in rows)).hexdigest(),
                    'routes':routes,'optimized_cpp':reference}
                report.append(row)
                print('Q1_CASE '+json.dumps({'trial':trial,'family':family,
                    'mse':{m:[x['heldout_mse'] for x in v['history']] for m,v in routes.items()},
                    'native_ms':{m:v['history'][-1]['train_wall_ms'] for m,v in routes.items()},
                    'cpp_ms':{m:v[-1]['train_compute_ms'] for m,v in reference.items()}}),flush=True)
    summary={}
    for family in ('structured','unstructured'):
        cases=[x for x in report if x['family']==family]
        summary[family]={}
        for mode in MODES:
            runs=[x['routes'][mode] for x in cases]
            summary[family][mode]={'mse_median':[statistics.median(r['history'][i]['heldout_mse'] for r in runs) for i in range(3)],
              'train_wall_median_ms':statistics.median(r['history'][-1]['train_wall_ms'] for r in runs),
              'training_stage_median_ms':statistics.median(r['history'][-1]['training_stage_ms'] for r in runs),
              'train_cpu_median_ms':statistics.median(r['history'][-1]['train_cpu_ms'] for r in runs),
              'peak_rss_median_kib':statistics.median(r['runtime']['peak_rss_kib'] for r in runs),
              'checkpoint_median_bytes':statistics.median(r['checkpoint_bytes'] for r in runs),
              'parameter_bytes':runs[0]['parameter_bytes'],'seed_bytes':runs[0]['seed_bytes']}
        for mode in ('dense','seed'):
            summary[family]['cpp_'+mode]={'compute_median_ms':statistics.median(x['optimized_cpp'][mode][-1]['train_compute_ms'] for x in cases)}
    evidence={'passed':True,'schema':'QNC-Q1.1','native_XI':True,'physical_quantum_advantage':False,
       'quantum_and_seed_analytical_equivalent':True,'circuit_checks':checks,'summary':summary,
       'cases':report,'heldout_reused_for_reporting_not_training':True,
       'structured_teacher_bias_disclosed':True,'general_language_or_agentic_claim':False}
    dest=ROOT/'build/genesis-qnc/q1-evidence.json';dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(json.dumps(evidence,indent=2)+'\n')
    print('Q1_SUMMARY '+json.dumps({'passed':True,'circuit_checks':checks,'summary':summary}),flush=True)

if __name__=='__main__':main()
