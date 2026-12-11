#!/usr/bin/env python3
"""Genesis A1: reviewed experiences -> native XI cue learner + original C1.
Python transports UTF-8, tokens, approval, snapshots and receipts. It does not
score cues, choose an intent or generate the response. No external model.
"""
import argparse
from contextlib import closing
import hashlib
import json
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import tempfile
import unicodedata

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
sys.path.insert(0,str(ROOT/'android-u03/app/src/main/python'))
from integration.unified.common import C1, XiSession, digest, encoded
import u03_dialogue

M=8400000000000000000
NATIVE=ROOT/'ai/xi/genesis/associations.xi'
RT=ROOT/'deps/reverse-pc/build'
UNKNOWN='No tengo evidencia suficiente para responder.'
LABEL=re.compile(r'[a-z][a-z0-9_-]{0,47}\Z')
MAX_WORDS=4096
MAX_CLASSES=32

def identity():
    return {str(p.relative_to(ROOT)):C1.sha(p) for p in
            (NATIVE,ROOT/'build/sequence2/model.xi',Path(u03_dialogue.__file__),Path(C1.__file__))}

def words(text):
    if not isinstance(text,str) or not 0<len(text.encode())<=4096:
        raise ValueError('Invalid text size')
    seq=[w for w in C1.words(text) if any(c.isalnum() for c in w)]
    if not seq or len(seq)>64:raise ValueError('Input must have 1..64 lexical tokens')
    return seq

def prompt_key(text):
    return digest(encoded(words(text)))

def valid_label(label):
    return isinstance(label,str) and LABEL.fullmatch(label) is not None

def read_experiences(path):
    # Observer exports canonical payloads whose SHA-256 binds the exact record.
    rows={}
    with Path(path).open(encoding='utf8') as f:
        for line in f:
            if len(line)>262144:raise ValueError('Oversized observation')
            row=json.loads(line);p=row['payload']
            raw=json.dumps(p,ensure_ascii=False,separators=(',',':')).encode()
            if digest(raw)!=row['id']:raise ValueError('Observation digest mismatch')
            if row['id'] in rows and rows[row['id']]!=p:raise ValueError('Conflicting observation')
            rows[row['id']]=p
            if len(rows)>100000:raise ValueError('Review smaller export batches')
    return rows

def approval(path,review):
    if review.get('schema')!='genesis-a1-review-v1' or review.get('approved') is not True or review.get('training_rights_confirmed') is not True:
        raise ValueError('Explicit human approval and training rights required')
    source=read_experiences(path);examples=[]
    for e in review['examples']:
        label=e['label']
        if not valid_label(label):raise ValueError('Invalid lesson label')
        p=source[e['prompt_id']];a=source[e['answer_id']]
        if not all(x.get('v')==1 and x.get('source')=='opencode' and x.get('kind')=='dialogue' for x in (p,a)):
            raise ValueError('Only visible dialogue is eligible')
        if p.get('role')!='user' or a.get('role')!='assistant' or p.get('session')!=a.get('session') or p.get('message')==a.get('message'):
            raise ValueError('Invalid reviewed dialogue pair')
        text=p['text'];answer=a['text'].strip()
        words(text)
        if not answer or len(answer.encode())>2048:raise ValueError('Answer too long or empty')
        examples.append({'label':label,'prompt':text,'answer':answer,'prompt_id':e['prompt_id'],'answer_id':e['answer_id'],
                         'provider':a.get('provider'),'model':a.get('model'),'session':p['session']})
    if not 1<=len(examples)<=256:raise ValueError('Review must contain 1..256 examples')
    holdout=review['holdout']
    if not 1<=len(holdout)<=256:raise ValueError('Missing independent holdout')
    for e in holdout:
        words(e['prompt'])
        if e['label'] is not None and not valid_label(e['label']):raise ValueError('Invalid holdout label')
    return examples,holdout

def open_db(path):
    # Use the personal U02 SQLite file if supplied, without rewriting its tables.
    path=Path(path)
    if not path.exists():raise ValueError('Initialize the personal database or create an explicit lab database first')
    db=sqlite3.connect(path,timeout=60,isolation_level=None)
    db.execute('PRAGMA synchronous=FULL')
    return db

def schema(db):
    db.execute('CREATE TABLE IF NOT EXISTS genesis_a1_state(id INTEGER PRIMARY KEY CHECK(id=1),snapshot BLOB NOT NULL,sha TEXT NOT NULL,metadata BLOB NOT NULL,meta_sha TEXT NOT NULL,revision INTEGER NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS genesis_a1_responses(label TEXT PRIMARY KEY,snapshot BLOB NOT NULL,sha TEXT NOT NULL,metadata BLOB NOT NULL,meta_sha TEXT NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS genesis_a1_batches(id TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,receipt BLOB NOT NULL)')

def state(db):
    row=db.execute('SELECT snapshot,sha,metadata,meta_sha,revision FROM genesis_a1_state WHERE id=1').fetchone()
    if not row:return None,{'identity':identity(),'vocabulary':[],'labels':[],'seen':{},'holdout':[]},0
    snap,sha,metadata,msha,rev=row
    if digest(snap)!=sha or digest(metadata)!=msha:raise ValueError('Damaged A1 checkpoint')
    meta=json.loads(metadata)
    if meta['identity']!=identity():raise ValueError('A1 source identity changed; explicit migration required')
    return snap,meta,rev

def response(db,label):
    row=db.execute('SELECT snapshot,sha,metadata,meta_sha FROM genesis_a1_responses WHERE label=?',(label,)).fetchone()
    if not row:return None
    raw,sha,metadata,msha=row
    if digest(raw)!=sha or digest(metadata)!=msha:raise ValueError('Damaged C1 readout')
    return raw,json.loads(metadata)

def token_ids(text,vocab,learn=False):
    lookup={w:i+1 for i,w in enumerate(vocab)}
    result=[]
    for w in words(text):
        if w not in lookup:
            if not learn:continue
            if len(vocab)>=MAX_WORDS:raise ValueError('Vocabulary capacity')
            vocab.append(w);lookup[w]=len(vocab)
        if lookup[w] not in result:result.append(lookup[w])
    return result

def execute(s,body):
    events=s.execute('#!reverse-pc-machine-v1\nbudget 100000000\n'+body+'\nhalt\n'+NATIVE.read_text())[0]
    return [e['value'] for e in events if e.get('type')=='register']

def stage(ids,count,label=0):
    return C1.stage64(M,[len(ids),label,count])+C1.stage64(M+128,ids)

def predict(s,text,meta):
    ids=token_ids(text,meta['vocabulary'])
    if not ids or not meta['labels']:return None,0,0
    values=execute(s,stage(ids,len(meta['labels']))+'call a1_predict')
    if len(values)!=3:raise RuntimeError('Native prediction receipt missing')
    label,score,other=values
    if not 0<=label<=len(meta['labels']):raise RuntimeError('Native label out of bounds')
    return meta['labels'][label-1] if label else None,score,other

def cue(label):
    return 'genesis '+label

def generate(label,trained):
    raw,info=trained
    with tempfile.TemporaryDirectory(prefix='genesis-c1-') as folder:
        path=Path(folder)/'reader.rvp';path.write_bytes(raw)
        with u03_dialogue._model(path,info['input_vocabulary'],info['output_vocabulary']) as model:
            prediction=model.generate(cue(label))
    tokens=prediction['tokens']
    if not prediction['terminated'] or len(tokens)!=len(info['gaps']):raise ValueError('C1 response failed')
    text=''.join(gap+token for gap,token in zip(info['gaps'],tokens))
    if digest(text.encode())!=info['answer_sha256']:raise ValueError('C1 response failed integrity check')
    return text

def learn(db_path,export,review_path,batch):
    if not valid_label(batch):raise ValueError('Invalid batch ID')
    review=json.loads(Path(review_path).read_text());examples,holdout=approval(export,review)
    fingerprint=digest(encoded({'examples':examples,'holdout':holdout}))
    with closing(open_db(db_path)) as db:
        db.execute('BEGIN IMMEDIATE')
        try:
            schema(db)
            prior=db.execute('SELECT fingerprint,receipt FROM genesis_a1_batches WHERE id=?',(batch,)).fetchone()
            if prior:
                if prior[0]!=fingerprint:raise ValueError('Batch ID reused with different data')
                db.execute('COMMIT');return json.loads(prior[1])
            snap,meta,rev=state(db); old_holdout=meta['holdout']
            examined={prompt_key(e['prompt']) for e in old_holdout+holdout}
            training=set(meta['seen'])
            if examined&training:raise ValueError('Holdout overlaps prior training')
            responses={}
            with tempfile.TemporaryDirectory(prefix='genesis-xi-') as folder:
                path=Path(folder)/'associations.rvp'
                if snap is None:subprocess.run([str(RT/'reverse_pc'),'init',str(path)],check=True,capture_output=True)
                else:path.write_bytes(snap)
                with XiSession(RT/'xi_session',path) as s:
                    for e in examples:
                        k=prompt_key(e['prompt']);label=e['label']
                        if k in examined or k in training:raise ValueError('Duplicate training prompt or holdout leakage')
                        training.add(k)
                        if label not in meta['labels']:
                            if len(meta['labels'])>=MAX_CLASSES:raise ValueError('Class capacity')
                            meta['labels'].append(label)
                        if label not in responses:
                            old=response(db,label)
                            if old is None:
                                old,error=u03_dialogue._train(ROOT,cue(label),e['answer'])
                                if old is None:raise ValueError('C1 native training failed: '+str(error))
                            responses[label]=old
                        if responses[label][1]['answer_sha256']!=digest(e['answer'].encode()):
                            raise ValueError('Conflicting answers for same label; review instead of silently replacing')
                        ids=token_ids(e['prompt'],meta['vocabulary'],True)
                        execute(s,stage(ids,len(meta['labels']),meta['labels'].index(label)+1)+'call a1_learn')
                        meta['seen'][k]={x:e[x] for x in ('label','prompt_id','answer_id','provider','model','session')}
                    # Holdout is never passed to the XI learning entrypoint.
                    all_tests=old_holdout+holdout
                    if not {e['label'] for e in all_tests}.issuperset({None,*meta['labels']}):
                        raise ValueError('Holdout needs a positive per class and an unknown control')
                    results=[]
                    for e in all_tests:
                        got,score,other=predict(s,e['prompt'],meta)
                        results.append({'prompt_sha256':prompt_key(e['prompt']),'expected':e['label'],'actual':got,'score':score,'runner_up':other})
                    if any(t['expected']!=t['actual'] for t in results):
                        raise ValueError('Independent holdout failed; no candidate published: '+json.dumps(results,ensure_ascii=False))
                    # Verify generation in native C1 for every positive holdout class.
                    for label in meta['labels']:
                        trained=responses.get(label) or response(db,label)
                        if trained is None:raise ValueError('Missing C1 readout')
                        generate(label,trained)
                    # Remove transient input and label before publishing.
                    execute(s,C1.stage64(M,[0,0])+C1.stage64(M+128,[0]*64))
                    output=Path(folder)/'candidate.rvp';s.save(output)
                raw=output.read_bytes()
            meta['holdout']=all_tests
            for label,(checkpoint,info) in responses.items():
                data=encoded(info)
                db.execute('INSERT OR IGNORE INTO genesis_a1_responses VALUES(?,?,?,?,?)',(label,checkpoint,digest(checkpoint),data,digest(data)))
            data=encoded(meta)
            db.execute('INSERT OR REPLACE INTO genesis_a1_state VALUES(1,?,?,?,?,?)',(raw,digest(raw),data,digest(data),rev+1))
            receipt={'ok':True,'revision':rev+1,'training_examples':len(examples),'total_examples':len(meta['seen']),
                     'classes':len(meta['labels']),'holdout_passed':len(results),'holdout_total':len(results),'results':results,
                     'checkpoint_sha256':digest(raw),'native':['a1_learn/a1_predict','c1_train/c1_next'],
                     'readout_updates':{l:x[1]['native_updates'] for l,x in responses.items()}}
            db.execute('INSERT INTO genesis_a1_batches VALUES(?,?,?)',(batch,fingerprint,encoded(receipt)))
            db.execute('COMMIT');return receipt
        except BaseException:
            db.execute('ROLLBACK');raise

def chat(db_path,text):
    words(text)
    with closing(open_db(db_path)) as db:
        db.execute('BEGIN')
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='genesis_a1_state'").fetchone():
            return {'ok':True,'text':UNKNOWN,'label':None,'revision':0}
        snap,meta,rev=state(db)
        if snap is None:return {'ok':True,'text':UNKNOWN,'label':None,'revision':rev}
        with tempfile.TemporaryDirectory(prefix='genesis-chat-') as folder:
            path=Path(folder)/'state.rvp';path.write_bytes(snap)
            with XiSession(RT/'xi_session',path) as s:label,score,other=predict(s,text,meta)
        text=generate(label,response(db,label)) if label else UNKNOWN
        return {'ok':True,'text':text,'label':label,'revision':rev,'score':score,'runner_up':other,'native_XI':True}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--database',required=True)
    sub=parser.add_subparsers(dest='command',required=True)
    l=sub.add_parser('learn');l.add_argument('--export',required=True);l.add_argument('--review',required=True);l.add_argument('--batch',required=True)
    c=sub.add_parser('chat');c.add_argument('text')
    args=parser.parse_args()
    result=learn(args.database,args.export,args.review,args.batch) if args.command=='learn' else chat(args.database,args.text)
    print(json.dumps(result,ensure_ascii=False))
if __name__=='__main__':
    main()
