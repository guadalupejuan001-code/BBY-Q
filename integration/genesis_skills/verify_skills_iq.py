#!/usr/bin/env python3
"""Independent qualification of learned variational cognitive concepts.
Fixed training protocol; no expected answers pass to the native inference.
Teacher labels are own synthetic fixtures, not external model outputs.
"""
import itertools
import json
import math
from pathlib import Path
import random
import sqlite3
import tempfile
import skills_i as sk
import skills_iq as iq

ALL=list(itertools.product((0,1),repeat=8))
def signs(seed):
    out=[]
    for _ in range(8):
        seed=(seed*1103515245+12345)%2147483648
        out.append(1 if seed>=1073741824 else -1)
    return out

def fixture(kind,seed,shuffle):
    values=ALL[:]
    random.Random(shuffle).shuffle(values)
    sign=signs(seed)
    def label(v):
        if kind=='seed_compatible':
            return int(sign[1]*(2*v[1]-1)>0 and sign[5]*(2*v[5]-1)>0)
        if kind=='cross_group':
            return v[0]*v[3]
        if kind=='single_feature':
            return v[5]
        if kind=='xor_control':
            return v[2]^v[6]
        raise ValueError('Unknown fixture')
    rows=[[*v,label(v)] for v in values]
    return rows[:96],rows[96:160],rows[160:]

def snapshot(db):
    with sqlite3.connect(db) as s:
        return s.execute('SELECT name,sha,meta_sha,receipt_sha FROM genesis_skill_iq ORDER BY name').fetchall()

def correct(result,rows):
    assert result['status']=='ok'
    return sum(a==b[-1] for a,b in zip(result['predictions'],rows))

def main():
    evidence=[]
    with tempfile.TemporaryDirectory(prefix='bbyq-skill-iq-exam-') as temp:
        root=Path(temp);db=root/'skills.sqlite';sk.init(db)
        with sqlite3.connect(db) as s:
            s.execute('CREATE TABLE preexisting(value TEXT)')
            s.execute("INSERT INTO preexisting VALUES('original')")
        for kind,seed,shuffle in [('seed_compatible',31337,82016),('cross_group',44689,82017),('single_feature',55109,82018)]:
            train,hold,transfer=fixture(kind,seed,shuffle)
            sets=[{tuple(r[:8]) for r in rows} for rows in (train,hold,transfer)]
            assert len(set.union(*sets))==256 and sum(len(x) for x in sets)==256
            results={}
            for mode in ('quantum','analytic'):
                name=kind+'-'+mode
                lesson={'name':name,'seed':seed,'train':train,'holdout':hold,'approved':True}
                receipt=iq.learn(db,lesson,mode)
                assert receipt['committed'],(kind,mode,receipt)
                assert receipt['restart_verified']
                assert receipt['cold']['correct']<receipt['holdout']['correct']
                assert receipt['holdout']['correct']>=61
                assert receipt['history'][-1]['expanded']==int(kind!='seed_compatible'),(kind,mode,receipt)
                assert receipt['runtime_metrics']['active_qubits']==(8 if mode=='quantum' else 0)
                before=snapshot(db)
                prediction=iq.predict(db,name,[r[:8] for r in transfer])
                hit=correct(prediction,transfer)
                assert hit>=math.ceil(.95*len(transfer)),(kind,mode,hit)
                assert iq.learn(db,lesson,mode)==receipt and snapshot(db)==before
                results[mode]={'receipt':receipt,'transfer_correct':hit,'transfer_total':len(transfer),
                               'predictions':prediction['predictions'],'scores':prediction['scores']}
            q=results['quantum'];c=results['analytic']
            weight_delta=max(abs(a-b) for a,b in zip(q['receipt']['weights'],c['receipt']['weights']))
            score_delta=max(abs(a-b) for a,b in zip(q['scores'],c['scores']))
            if weight_delta>=1e-8 or score_delta>=1e-8:
                print('IQ_DIAGNOSTIC '+json.dumps({'kind':kind,'weight_delta':weight_delta,'score_delta':score_delta,
                  'quantum_weights':q['receipt']['weights'],'analytic_weights':c['receipt']['weights'],
                  'quantum_history':q['receipt']['history'],'analytic_history':c['receipt']['history'],
                  'quantum_holdout':q['receipt']['holdout'],'analytic_holdout':c['receipt']['holdout'],
                  'quantum_transfer':q['transfer_correct'],'analytic_transfer':c['transfer_correct']}),flush=True)
            assert weight_delta<1e-8
            assert max(abs(a-b) for a,b in zip(q['scores'],c['scores']))<1e-8
            assert q['predictions']==c['predictions']
            # Compose a genuinely acquired concept with native logic and planning.
            policy={'nodes':4,'edges':[[0,1,1],[1,3,1],[0,2,2],[2,3,2]],'start':0,'goal':3,'risk_edge':0}
            positives=[r for r in transfer if r[-1]]
            negatives=[r for r in transfer if not r[-1]]
            for r in (positives[0],negatives[0]):
                result=iq.predict(db,kind+'-quantum',[r[:8]],policy)
                assert result['predictions']==[r[-1]],(kind,r,result)
                assert result['plan']['path']==([0,2,3] if r[-1] else [0,1,3])
            row={'kind':kind,'routes':results}
            evidence.append(row)
            print('IQ_CASE '+json.dumps({'kind':kind,'cold':q['receipt']['cold']['correct'],
                'holdout':q['receipt']['holdout']['correct'],'transfer':q['transfer_correct'],
                'expanded':q['receipt']['history'][-1]['expanded'],
                'quantum_updates':q['receipt']['history'][-1]['updates'],
                'quantum_wall_ms':q['receipt']['native_training_wall_ms'],
                'analytic_wall_ms':c['receipt']['native_training_wall_ms']}),flush=True)
        before=snapshot(db)
        train,hold,transfer=fixture('xor_control',66047,82019)
        receipt=iq.learn(db,{'name':'xor-control','seed':66047,'train':train,'holdout':hold,'approved':True})
        assert not receipt['committed'] and snapshot(db)==before
        assert iq.predict(db,'xor-control',[[0]*8])['status']=='unknown'
        with sqlite3.connect(db) as s:
            assert s.execute('SELECT * FROM preexisting').fetchall()==[('original',)]
    report={'schema':'BBYQ-Skills-IQ1','passed':True,'native_XI':True,'learned_quantum_concepts':len(evidence),
            'entangled_virtual_qubits':8,'holdout_per_route':sum(r['routes']['quantum']['receipt']['holdout']['total'] for r in evidence),
            'holdout_quantum_correct':sum(r['routes']['quantum']['receipt']['holdout']['correct'] for r in evidence),
            'transfer_per_route':sum(r['routes']['quantum']['transfer_total'] for r in evidence),
            'transfer_quantum_correct':sum(r['routes']['quantum']['transfer_correct'] for r in evidence),
            'cold_quantum_correct':sum(r['routes']['quantum']['receipt']['cold']['correct'] for r in evidence),
            'unique_training_examples_per_route':sum(r['routes']['quantum']['receipt']['training_examples'] for r in evidence),
            'training_presentations_per_route':sum(r['routes']['quantum']['receipt']['training_presentations'] for r in evidence),
            'compositions_verified':6,'xor_rejected':True,'original_state_preserved':True,
            'analytic_equivalence_verified':True,'quantum_advantage_claim':False,'general_cognitive_mastery_claim':False,
            'scope':'three learned binary concepts; virtual GHZ activation and exact classical equivalent',
            'cases':evidence,'negative_control':receipt}
    path=sk.ROOT/'build/genesis/skills-iq-evidence.json'
    path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(report,indent=2)+'\n')
    print('IQ_RESULT '+json.dumps({k:v for k,v in report.items() if k not in ('cases','negative_control')}),flush=True)

if __name__=='__main__':main()
