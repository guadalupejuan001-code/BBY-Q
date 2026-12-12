"""Q1.2 in the shared registry. Targets are never staged for prediction."""
import math
from pathlib import Path
import tempfile
import time

import skills_i as sk
import skills_i2 as i2
from skill_graph import SIGNATURE,digest,rights

A = 8600000000000000000
DATA = A+1000000
PROGRAM = (sk.ROOT/'ai/xi/genesis_qnc/q12_adaptive.xi').read_text()
IDENTITY = digest([PROGRAM,sk.digest(Path(__file__).read_bytes())])
SIGNATURE['q12'] = 'real[64] -> real'
BATCH = 128


def execute(s,body):
    return s.execute('#!reverse-pc-machine-v1\nbudget 100000000\n'+body+'\nhalt\n'+PROGRAM)


def features(row):
    return [sk.numeric(x,-1,1) for x in sk.array(row,64,64)]


def labeled(rows):
    return [[*features(r[:64]),sk.numeric(r[-1],-1,1)] for r in
            (sk.array(item,65,65) for item in sk.array(rows,1,8192))]


def stage(s,rows,training):
    sk.array(rows,1,BATCH)
    body = sk.stage(A+16,[len(rows),int(training)])
    body += sk.fstage(DATA,sk.flatten(rows))
    execute(s,body)


def infer(s,inputs):
    out = []
    for start in range(0,len(inputs),BATCH):
        batch = [[*features(r),0.] for r in inputs[start:start+BATCH]]
        stage(s,batch,False)
        body = ''.join(f'store64 {A+48} {i}\ncall q1_features\ncall q1_forward\n'
                       f'fload f0 {A+80}\nfemit prediction f0\n' for i in range(len(batch)))
        ev,_ = execute(s,body)
        out.extend(x['value'] for x in ev if x.get('name')=='prediction')
    if len(out)!=len(inputs) or not all(math.isfinite(x) for x in out):
        raise ValueError('Invalid QNC predictions')
    return out


def predict(g,name,inputs):
    node = g.node('q12:'+i2.check_name(name))
    if node['model']['operator'] != IDENTITY:
        raise ValueError('QNC runtime changed')
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp)/'qnc.rvp'
        path.write_bytes(g.payload(node))
        with sk.XiSession(sk.RT/'xi_session',path) as s:
            return infer(s,sk.array(inputs,1,8192))


def mse(predictions,rows):
    return sum((v-row[-1])**2 for v,row in zip(predictions,rows,strict=True))/len(rows)


def _clear(s,mode):
    # Clear staged examples, last hidden state and readouts. Training-only
    # window data, theta, residuals, the seed and update count survive.
    erase = sk.stage(A+16,[0,0])+sk.stage(A+40,[0,0])+sk.stage(A+64,[0]*4)
    erase += sk.stage(A+2000,[0]*64)+sk.stage(A+6000,[0,0])+sk.stage(A+6100,[0,0])
    erase += f'set r0 0\nlabel q_i5_scrub\nmov r1 r0\nmul r1 8\nadd r1 {DATA}\n'
    erase += f'store64 $r1 0\nadd r0 1\ncmp r0 {BATCH*65}\njlt q_i5_scrub\n'
    if mode=='quantum':
        erase += 'qprepare 20000 8\n'
    execute(s,erase)


def learn(g,name,mode,seed,training,exam,src):
    src = rights(src['origin'],src['license'],src['approved'])
    key = 'q12:'+i2.check_name(name)
    if mode not in ('quantum','seed'):
        raise ValueError('Unrecognized Q1.2 mode')
    sk.integer(seed,0,2147483647)
    train,test = labeled(training),labeled(exam)
    sk.array(train,256,8192)
    sk.array(test,64,8192)
    reserved = [digest(r[:-1]) for r in train+test]
    if len(set(reserved))!=len(reserved):
        raise ValueError('Repeated QNC input')
    fp = digest([IDENTITY,src,mode,seed,train,test])
    prior = g.event('learn:'+key)
    if prior:
        if prior['data']['fingerprint']!=fp:
            raise ValueError('Different QNC source')
        return g.inspect(key)['exam']
    x = [r[:-1] for r in test]
    start=time.perf_counter()
    with tempfile.TemporaryDirectory() as tmp:
        blank,bank = Path(tmp)/'cold.rvp',Path(tmp)/'trained.rvp'
        sk.init_snapshot(blank)
        with sk.XiSession(sk.RT/'xi_session',blank) as s:
            execute(s,sk.stage(A,[2 if mode=='quantum' else 1,seed])+sk.fstage(A+32,[.8])+sk.fstage(A+128,[.008]))
            cold = mse(infer(s,x),test)
            ms = 0
            for offset in range(0,len(train),BATCH):
                stage(s,train[offset:offset+BATCH],True)
                ev,wall = execute(s,'call q1_batch\n')
                ms += wall
                if [v['value'] for v in ev if v.get('type')=='register']!=[min(offset+BATCH,len(train))]:
                    raise ValueError('Training count mismatch')
            pred = infer(s,x)
            err = mse(pred,test)
            state,_ = execute(s, ''.join(f'load64 r0 {A+k}\nprint r0\n' for k in (56,96,120)))
            count,expanded,step = [v['value'] for v in state if v.get('type')=='register']
            if count!=len(train):
                raise ValueError('Evaluation mutated training counter')
            rec = dict(committed=err<1e-4 and err<cold,native_XI=True,cold_mse=cold,holdout_mse=err,
                       holdout_total=len(test),examples=count,training_ms=ms,expanded=expanded,
                       growth_at=step,parameter_bytes=64+512*expanded,seed_bytes=8,
                       quantum_advantage_claim=False)
            if not rec['committed']:
                return rec
            _clear(s,mode)
            s.save(bank)
        with sk.XiSession(sk.RT/'xi_session',bank) as s:
            if infer(s,x)!=pred:
                raise ValueError('Restored QNC drift')
        blob=bank.read_bytes()
    rec.update(restart_verified=True,checkpoint_bytes=len(blob),full_ms=1000*(time.perf_counter()-start))
    with g.transaction():
        g.log('learn:'+key,'qnc_examples',src,reserved=reserved,fingerprint=fp,exam=digest(test))
        g.publish(key,'q12','real_vector64',[],[],blob,
                  dict(mode=mode,operator=IDENTITY,seed=seed),rec,src,
                  'Synthetic loss gate. One possible residual expansion.')
    return rec


def transfer(g,name,rows,src):
    key = 'q12:'+i2.check_name(name)
    samples = labeled(rows)
    sk.array(samples,64,8192)
    x = [r[:-1] for r in samples]
    hashes = set(map(digest,x))
    with g.transaction():
        sealed = g.event('learn:'+key)
        if len(hashes)!=len(x) or hashes.intersection(sealed['data']['reserved']):
            raise ValueError('Repeated QNC evaluation')
        pred = predict(g,name,x)
        error = mse(pred,samples)
        g.log('transfer:'+key,'evaluation',src,model=digest(g.node(key)),
              split=digest(samples),total=len(x),mse=error,passed=error<1e-4)
    return pred,error
