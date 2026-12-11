#!/usr/bin/env python3
"""QNC-Q0: actual native XI oracle separation, not physical quantum speedup."""
from pathlib import Path
import hashlib
import json
import random
import statistics
import subprocess
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[2]
RT=ROOT/'deps/reverse-pc/build'
sys.path.insert(0,str(ROOT/'deps/reverse-pc/scripts'))
from xi_session_client import XiSession

A=8500000000000000000
S=A+4096
W=A+8192
I=A+12288
TEACHER=(ROOT/'ai/xi/genesis_qnc/teacher.xi').read_text()
STUDENT=(ROOT/'ai/xi/genesis_qnc/seed_neuron.xi').read_text()
def program(body,teacher=False):
    return '#!reverse-pc-machine-v1\nbudget 100000000\n'+body+'\nhalt\n'+STUDENT+('\n'+TEACHER if teacher else '')
def bytes_stage(address,value):
    return ''.join(f'store8 {address+i} {v}\n' for i,v in enumerate(value))
def indices_stage(indices):
    return f'store64 {A+24} {len(indices)}\n'+''.join(f'store64 {I+8*i} {v}\n' for i,v in enumerate(indices))
def registers(events):
    return [e['value'] for e in events if e.get('type')=='register']
def material(events):
    return bytes.fromhex(next(e['hex'] for e in events if e.get('type')=='memory_materialization'))
def bit(seed,index):
    return (seed[index//8]>>(index%8))&1
def parity(seed,indices):
    return sum(bit(seed,i) for i in indices)%2

def learn(blank,folder,secret,method,tag):
    n=len(secret)*8
    entry={'quantum':'quantum_learn','classical':'classical_learn','no_oracle':'no_oracle_learn'}[method]
    with XiSession(RT/'xi_session',blank) as s:
        s.execute(program(f'store64 {A} {n}\n'+bytes_stage(S,secret),True))
        before=s.metrics()
        events,elapsed=s.execute(program(f'call {entry}\nload64 r0 {A+8}\nprint r0\nload64 r0 {A+16}\nprint r0\nmem_materialize {W} {len(secret)}',True))
        after=s.metrics()
        learned=material(events); q,c=registers(events)
        # Destroy the original teacher data; the durable student needs only its learned rule.
        s.execute(program(bytes_stage(S,bytes(len(secret)))+f'store64 {A+24} 0\n',True))
        erased=s.execute(program(f'mem_materialize {S} {len(secret)}',True))[0]
        assert material(erased)==bytes(len(secret))
        checkpoint=folder/(tag+'-'+method+'.rvp');s.save(checkpoint)
    return learned,checkpoint,{'logical_coherent_queries':q,'logical_classical_queries':c,
        'execute_wall_ms':elapsed,'cpu_ms':after['cpu_ms']-before['cpu_ms'],
        'process_peak_rss_kib':after['peak_rss_kib'],'active_virtual_qubits':after['active_qubits'],
        'quantum_payload_bytes':after['quantum_payload_bytes'],'packed_seed_bytes':len(learned),
        'rvpc2_bytes':checkpoint.stat().st_size,'seed_sha256':hashlib.sha256(learned).hexdigest()}

def validate(checkpoint,secret,inputs):
    # New process, teacher memory erased; no teacher operations are available
    # to this prediction. The student's prediction is returned by native XI.
    with XiSession(RT/'xi_session',checkpoint) as s:
        correct=0
        for indices in inputs:
            events,_=s.execute(program(indices_stage(indices)+'call seed_predict',True))
            actual=registers(events)
            assert len(actual)==1
            correct+=actual[0]==parity(secret,indices)
        return correct

def main():
    # Reproducible evaluation seeds, not a public generator available to the learner.
    # The information-theoretic lower bound assumes arbitrary independent secret bits.
    secrets=random.Random(2026121101);exams=random.Random(2026121102)
    report=[]
    with tempfile.TemporaryDirectory(prefix='bbyq-qnc-') as temp:
        folder=Path(temp);blank=folder/'blank.rvp'
        subprocess.run([str(RT/'reverse_pc'),'init',str(blank)],check=True,capture_output=True)
        # Fixed student code can call only the two oracle entry points.
        assert str(S) not in STUDENT
        for n in (16,64,256,1024):
            for trial in range(3):
                secret=secrets.randbytes(n//8);tag=f'n{n}-trial{trial}'
                q,qpath,qm=learn(blank,folder,secret,'quantum',tag)
                c,cpath,cm=learn(blank,folder,secret,'classical',tag)
                assert q==c==secret,(n,trial,'wrong seed')
                assert (qm['logical_coherent_queries'],qm['logical_classical_queries'])==(1,0)
                assert (cm['logical_coherent_queries'],cm['logical_classical_queries'])==(0,n)
                holdout=[[],list(range(n))]+[[i for i in range(n) if exams.getrandbits(1)] for _ in range(30)]
                qok=validate(qpath,secret,holdout);cok=validate(cpath,secret,holdout)
                assert qok==cok==len(holdout)
                row={'n':n,'trial':trial,'quantum':qm,'classical':cm,'reserved_total':len(holdout),
                     'quantum_correct':qok,'classical_correct':cok,'oracle_phase_gates':sum(v.bit_count() for v in secret),
                     'learner_hadamards':2*n,'basis_expectation_reads':n}
                report.append(row);print(json.dumps(row),flush=True)
        secret=bytes.fromhex('a57c')
        ablated,_,control=learn(blank,folder,secret,'no_oracle','negative')
        assert ablated==bytes(len(secret)) and ablated!=secret
        assert control['logical_coherent_queries']==control['logical_classical_queries']==0
    results=[]
    for n in (16,64,256,1024):
        rows=[row for row in report if row['n']==n]
        qwall=statistics.median(row['quantum']['execute_wall_ms'] for row in rows)
        cwall=statistics.median(row['classical']['execute_wall_ms'] for row in rows)
        results.append({'n':n,'query_reduction_factor':n,'seed_bytes':n//8,'trials':len(rows),
          'quantum_wall_median_ms':qwall,'classical_wall_median_ms':cwall,
          'classical_over_quantum_wall_ratio':cwall/qwall if qwall else None,
          'quantum_cpu_median_ms':statistics.median(row['quantum']['cpu_ms'] for row in rows),
          'classical_cpu_median_ms':statistics.median(row['classical']['cpu_ms'] for row in rows)})
    output={'passed':True,'schema':'QNC-Q0-oracle-v1','backend':'original XI / REVERSE-PC / InfiniteCore on classical CPU',
       'oracle':'Bernstein-Vazirani phase oracle; promised binary parity neuron',
       'oracle_advantage_only':True,'physical_quantum_advantage_claim':False,
       'general_ai_learning_claim':False,'entanglement_claim':False,
       'oracle_construction_included_in_execution':True,'teacher_initialization_excluded_from_execution':True,
       'seed_recovery_trials':len(report),'reserved_predictions_per_route':sum(row['reserved_total'] for row in report),
       'no_oracle_negative_control':control,'summary':results,'trials':report}
    dest=ROOT/'build/genesis-qnc/q0-evidence.json';dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(json.dumps(output,indent=2)+'\n')
    print('QNC_Q0_RESULT '+json.dumps(output),flush=True)

if __name__=='__main__':main()
