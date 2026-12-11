#!/usr/bin/env python3
"""End-to-end qualification. Synthetic teacher records, actual XI execution."""
import json
from pathlib import Path
import sqlite3
import tempfile
from language import chat,learn,digest,encoded,ROOT

def fixture(folder,name,pairs,holdout):
    export=folder/(name+'.jsonl');review=folder/(name+'.json')
    rows=[];examples=[]
    for i,(label,prompt,answer) in enumerate(pairs):
        session=f'ses_{name}_{i}';ids=[]
        for role,text in [('user',prompt),('assistant',answer)]:
            payload={'v':1,'source':'opencode','session':session,'message':f'{session}_{role}',
                     'part':f'p_{role}','role':role,'kind':'dialogue','text':text}
            if role=='assistant':payload.update(provider=f'fixture_provider_{i%2}',model=f'fixture_model_{i%2}')
            raw=json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode()
            identity=digest(raw);ids.append(identity)
            rows.append({'id':identity,'payload':payload,'received':i})
        examples.append({'label':label,'prompt_id':ids[0],'answer_id':ids[1]})
    export.write_text(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in rows))
    review.write_text(json.dumps({'schema':'genesis-a1-review-v1','approved':True,'training_rights_confirmed':True,
        'examples':examples,'holdout':[{'prompt':p,'label':l} for p,l in holdout]},ensure_ascii=False))
    return export,review

def snapshot(db):
    with sqlite3.connect(db) as s:
        return (s.execute('SELECT sha,meta_sha,revision FROM genesis_a1_state').fetchone(),
                s.execute('SELECT label,sha,meta_sha FROM genesis_a1_responses ORDER BY label').fetchall(),
                s.execute('SELECT id,fingerprint FROM genesis_a1_batches ORDER BY id').fetchall(),
                s.execute('SELECT * FROM existing_memory').fetchall())

def main():
    with tempfile.TemporaryDirectory(prefix='genesis-a1-test-') as d:
        folder=Path(d);db=folder/'personal.sqlite'
        with sqlite3.connect(db) as s:
            s.execute('CREATE TABLE existing_memory(value TEXT)')
            s.execute("INSERT INTO existing_memory VALUES('conservar')")
        assert chat(db,'puedes compilar código')['label'] is None
        e,r=fixture(folder,'initial',[
            ('compile','necesito compilar código','Compila primero.'),
            ('compile','puedes compilar código ahora','Compila primero.'),
            ('debug','necesito depurar errores','Revisa los errores.'),
            ('debug','puedes depurar errores ahora','Revisa los errores.'),
        ],[
            ('compilar este código','compile'),('depurar otros errores','debug'),
            ('compilar código depurar errores',None),('compilar',None),('hola mundo',None),
        ])
        first=learn(db,e,r,'initial')
        assert first['holdout_passed']==5 and first['total_examples']==4
        assert all(n>0 for n in first['readout_updates'].values())
        initial=snapshot(db)
        assert learn(db,e,r,'initial')==first and snapshot(db)==initial
        assert chat(db,'quiero compilar mi código')['text']=='Compila primero.'
        assert chat(db,'quiero depurar tus errores')['text']=='Revisa los errores.'
        assert chat(db,'compilar código depurar errores')['label'] is None
        assert snapshot(db)==initial,'Inference mutated state'
        e2,r2=fixture(folder,'next',[
            ('explain','necesito explicar funciones','Explica cada función.'),
            ('explain','puedes explicar funciones ahora','Explica cada función.')
        ],[('explicar estas funciones','explain'),('funciones',None)])
        second=learn(db,e2,r2,'next')
        assert second['revision']==2 and second['total_examples']==6 and second['holdout_passed']==7
        assert chat(db,'explicar todas las funciones')['text']=='Explica cada función.'
        assert chat(db,'compilar otro código')['text']=='Compila primero.'
        current=snapshot(db)
        assert current[3]==[('conservar',)]
        # Attempt to steal the cues for a previously learned class. Old holdout must fail.
        e3,r3=fixture(folder,'bad',[
            ('steal','compilar código urgente','Otra respuesta.'),
            ('steal','compilar código mañana','Otra respuesta.')
        ],[('compilar código luego','steal'),('sin relación',None)])
        try:learn(db,e3,r3,'bad')
        except ValueError as error:assert 'holdout failed' in str(error)
        else:raise AssertionError('Regression was published')
        assert snapshot(db)==current
        # Approval is not implicit, and a replayed prompt cannot inflate support.
        denied=json.loads(r2.read_text());denied['approved']=False;r2.write_text(json.dumps(denied))
        try:learn(db,e2,r2,'denied')
        except ValueError as error:assert 'approval' in str(error)
        else:raise AssertionError('Unapproved data accepted')
        assert snapshot(db)==current
        evidence={'passed':True,'fixture_only':True,'native_runtime':True,'initial':first,'incremental':second,
                  'negative_controls':['unapproved input','ambiguous query','unknown query','one cue','regression rollback','replay','read-only chat'],
                  'existing_database_preserved':True,'general_language_claim':False}
        path=ROOT/'build/genesis/a1-evidence.json';path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text(json.dumps(evidence,ensure_ascii=False,indent=2)+'\n')
        print(json.dumps(evidence,ensure_ascii=False))

if __name__=='__main__':main()
