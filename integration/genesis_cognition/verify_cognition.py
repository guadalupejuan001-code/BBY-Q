#!/usr/bin/env python3
"""C0 native qualification with real Linux GCC, no remote teacher.
Teacher formulas and heldouts are independent Python exam fixtures.
"""
import json
from pathlib import Path
import random
import sqlite3
import tempfile
import threading
import urllib.request
import urllib.error
import cognition as c
from api import server

def teacher(f,a,b):
    return {1:a+b,2:a-b,3:a*b,4:abs(a-b),5:min(a,b),6:max(a,b),7:a*a+b*b}[f]
def task(name,f,k,bias,seed):
    rng=random.Random(seed);pts=[]
    while len(pts)<30:
        p=(rng.randrange(-16,17),rng.randrange(-16,17))
        if p not in pts:pts.append(p)
    rows=[[a,b,k*teacher(f,a,b)+bias] for a,b in pts]
    return {'id':name,'observations':rows[:10],'experiments':rows[10:14],'holdout':rows[14:]}
def ambiguous(name,f):
    inputs=[(0,0),(1,1)]
    pool=[(2,-3),(-4,3),(5,2),(-3,-2)]
    hold=[(-8,5),(5,-8),(-7,-4),(11,2),(0,-6),(4,0)]
    get=lambda points:[[a,b,teacher(f,a,b)] for a,b in points]
    return {'id':name,'observations':get(inputs),'experiments':get(pool),'holdout':get(hold)}
def state(db):
    with sqlite3.connect(db) as s:
        return (s.execute('SELECT sha,revision FROM genesis_c0_state').fetchone(),
                s.execute('SELECT id,receipt_sha FROM genesis_c0_episodes ORDER BY id').fetchall())
def request(base,token,path,body=None):
    data=None if body is None else json.dumps(body).encode()
    headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'}
    try:
        with urllib.request.urlopen(urllib.request.Request(base+path,data=data,headers=headers),timeout=60) as r:
            return r.status,json.loads(r.read())
    except urllib.error.HTTPError as e:return e.code,json.loads(e.read())
def main():
    rows=[]
    with tempfile.TemporaryDirectory(prefix='genesis-c0-test-') as tmp:
        root=Path(tmp);fresh=root/'fresh.sqlite';db=root/'cognitive.sqlite'
        c.init(fresh);c.init(db)
        with sqlite3.connect(db) as s:
            s.execute('CREATE TABLE preserved(value TEXT)')
            s.execute("INSERT INTO preserved VALUES('original state')")
        # Blind baseline chooses product at the first tie, then refutes it.
        first=c.solve(fresh,ambiguous('cold',6))
        assert first['status']=='verified' and first['trace'][0]['hypothesis']['family']==3
        assert any(t.get('experiment',{}).get('prediction_rejected') for t in first['trace'])
        assert first['experiments_used']>0
        # Learn from independently compiled/verified episodes. New coefficients each time.
        for f in (6,1,2,3,4,5,7):
            for trial in range(2):
                k=(-3 if trial else 2);bias=7+trial
                t=task(f'f{f}-{trial}',f,k,bias,20500+f*19+trial)
                e=c.solve(db,t);assert e['status']=='verified',(f,e['trace'])
                ast=e['trace'][-1]['hypothesis']
                assert ast=={'family':f,'scale':k,'bias':bias},ast
                assert e['verification']['passed']==16
                assert e['policy_after'][str(f)]['verified']==e['policy_before'][str(f)]['verified']+1
                old=state(db)
                assert c.solve(db,t)==e and state(db)==old
                rows.append(e)
        # A third max experience makes the prior distinguishable from all other families.
        extra=c.solve(db,task('max-extra',6,4,-9,39811));assert extra['status']=='verified'
        rows.append(extra)
        warm=c.solve(db,ambiguous('warm',6))
        assert warm['status']=='verified'
        assert warm['trace'][0]['hypothesis']['family']==6
        assert warm['trace'][0]['prior_score']>0
        assert not any(t.get('experiment',{}).get('prediction_rejected') for t in warm['trace'])
        # Exhausted evidence must produce an abstention, not invented code.
        t=ambiguous('unknown',6);t['experiments']=[]
        u=c.solve(db,t)
        assert u['status']=='insufficient_evidence' and u['verification'] is None and u['policy_before']==u['policy_after']
        # Failed independent execution updates only failure evidence, not success.
        t=task('rejected',1,3,-7,55102);t['holdout'][0][2]+=1
        bad=c.solve(db,t)
        assert bad['status']=='rejected' and bad['verification']['passed']==15
        assert bad['policy_after']['1']['failed']==bad['policy_before']['1']['failed']+1
        assert bad['policy_after']['1']['verified']==bad['policy_before']['1']['verified']
        before=state(db)
        # Input leakage, arbitrary source and replay conflict all fail closed.
        for invalid in [
            dict(t,id='leak',holdout=t['observations'][:4]),
            dict(t,id='unsafe',source='system("anything")'),
            dict(t,holdout=task('other',1,3,-7,73542)['holdout'])
        ]:
            try:c.solve(db,invalid)
            except ValueError:pass
            else:raise AssertionError('Invalid task accepted')
        assert state(db)==before
        assert 'refutó' in c.explain(db,'rejected')['text']
        assert '16 de 16' in c.explain(db,'f1-0')['text']
        with sqlite3.connect(db) as s:assert s.execute('SELECT * FROM preserved').fetchall()==[('original state',)]
        # Authentication and actual HTTP roundtrip through same native path.
        token='only-local-fixture-token-01234567890123456789'
        with server(db,token,0) as http:
            thread=threading.Thread(target=http.serve_forever,daemon=True);thread.start()
            try:
                base=f'http://127.0.0.1:{http.server_address[1]}'
                assert request(base,'wrong','/v1/status')[0]==401
                assert request(base,token,'/v1/execute',{'cmd':'id'})[0]==404
                status,reply=request(base,token,'/v1/tasks',task('api',7,-2,3,84217))
                assert status==200 and reply['status']=='verified'
                assert request(base,token,'/v1/episodes/api')[1]==reply
                assert request(base,token,'/v1/explain/api')[1]['status']=='verified'
                assert request(base,token,'/v1/chat',{'text':'hola mundo'})[1]['label'] is None
                rows.append(reply)
            finally:http.shutdown();thread.join()
        # Exercise genuine A1 learned language in same DB, preserving C0 state.
        import sys
        sys.path.insert(0,str(c.ROOT/'integration/genesis'))
        from language_test import fixture
        from language import learn
        from language import chat
        before=state(db)
        export,review=fixture(root,'speech',[
          ('compile','necesito compilar código','Compila primero.'),
          ('compile','puedes compilar código ahora','Compila primero.'),
          ('debug','necesito depurar errores','Revisa los errores.'),
          ('debug','puedes depurar errores ahora','Revisa los errores.'),
        ],[('compilar este código','compile'),('depurar otros errores','debug'),('hola mundo',None)])
        linguistic=learn(db,export,review,'speech')
        assert linguistic['holdout_passed']==3
        assert c.chat(db,'quiero compilar mi código')['text']=='Compila primero.'
        assert c.chat(db,'quiero depurar tus errores')['text']=='Revisa los errores.'
        assert state(db)==before
        report={'passed':True,'native_XI':True,'real_linux_gcc':True,'teacher':'independent synthetic fixture',
          'verified_programs':len(rows)+2,'reserved_tests_passed':sum(e['verification']['passed'] for e in rows)+first['verification']['passed']+warm['verification']['passed'],
          'grammar_families':7,'cold_first_hypothesis':first['trace'][0]['hypothesis']['family'],
          'warm_first_hypothesis':warm['trace'][0]['hypothesis']['family'],
          'cold_refuted_predictions':sum(bool(x.get('experiment',{}).get('prediction_rejected')) for x in first['trace']),
          'warm_refuted_predictions':sum(bool(x.get('experiment',{}).get('prediction_rejected')) for x in warm['trace']),
          'language_holdout':linguistic['holdout_passed'],'failed_program_rejected':True,'unknown_abstained':True,
          'api_verified':True,'previous_state_preserved':True,'general_ai_claim':False,'quantum_advantage_claim':False,
          'episodes':rows+[first,warm,bad,u]}
        out=c.ROOT/'build/genesis/cognition-evidence.json';out.parent.mkdir(parents=True,exist_ok=True)
        out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
        print('COGNITION_C0 '+json.dumps({k:v for k,v in report.items() if k!='episodes'},ensure_ascii=False),flush=True)
if __name__=='__main__':main()
