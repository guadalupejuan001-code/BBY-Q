"""Run the public CLI against a private copy of the preceding distribution."""
from pathlib import Path
import argparse
import json
import os
import random
import sqlite3
import subprocess
import sys
import tempfile

from stage import ROOT
sys.path.insert(0,str(ROOT/'integration/genesis_skills'))
from continual_graph import file_digest


def example():
    rng=random.Random(828393)
    seen=set()
    rows=[]
    while len(rows)<86:
        v=tuple(rng.randint(-9,9) for _ in range(4))
        if v in seen:continue
        seen.add(v)
        a,b,c,d=v
        rows.append([a,b,c,d,0,0,0,0,a*b+c*c])
    return dict(name='practica',rights=dict(origin='ejercicio-X',license='own-synthetic',approved=True),
                initial=rows[:6],pool=rows[6:22],holdout=rows[22:38],transfer=rows[38:],max_queries=16)

def run(prior,seed):
    checksums=[file_digest(i) for i in (prior,seed)]
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp)
        path=tmp/'test.sqlite'
        env=dict(PATH='/usr/bin:/bin',LC_ALL='C.UTF-8',HOME=str(tmp),PYTHONDONTWRITEBYTECODE='1')
        def cli(*args,src=seed,fail=False):
            p=subprocess.run([sys.executable,ROOT/'bbyq','--db',path,'--seed',src,*args],cwd=tmp,
                             capture_output=True,env=env,text=True,timeout=180)
            if fail:
                assert p.returncode==2 and 'Traceback' not in p.stderr,p
                return p.stderr
            assert p.returncode==0,p.stderr
            return json.loads(p.stdout)
        cli('abrir','X',src=prior)
        cli('nota','X','objetivo','conservar esto',src=prior)
        assert cli('preguntar','X','¿Qué pasó primero?',src=prior)['step']==0
        before=cli('auditar',src=prior)
        assert before['skill'] in (125,147,159,720,725,745,765,785,805,835,865,885,915)
        fixed=cli('actualizar')
        assert fixed['before']['root']==before['root'] and fixed['after']['skill']==945
        again=cli('actualizar')
        assert again['after']==again['before']==fixed['after']
        assert cli('flujo','inventario','["entra","entra","sale","consulta"]')['outputs']==['1','2','1','1']
        assert cli('serie','git','[{"archivo":"f","altas":4,"bajas":1},{"archivo":"f","altas":1,"bajas":6}]')['outputs']==[3,-2]
        assert cli('notas','X')=={'objetivo':'conservar esto'}
        assert cli('evaluar','revision','{"metodo":false}')['verdict']=='pedir_metodo'
        assert cli('entender','Estoy cansado. Solo quiero que me escuches.')['name']=='empatia'
        assert cli('cuantica','medir','[3,0,0,4]')['values']==[9,16]
        assert cli('progreso')['partial']==287
        assert cli('interpretar','Emma bought 13 boxes of pencils in New York.')['text']=='Emma compró 13 cajas de lápices en New York.'
        assert cli('plan','mover','{"inicio":["inicio"],"meta":["depositada"]}')['coste']==7
        assert cli('elegir','ajuste','[{"id":"a","ram":5,"maximo":3,"perdida":2,"pasos":9}]')['elegidas']==[]
        assert cli('mapa','dependencias','{"inicio":"A","requiere":[["A","B"],["B","C"]]}')['nodos']==['B','C']
        assert cli('preguntar','X','¿Y después?')['step']==1
        assert cli('preguntar','X','¿Dónde fallaste?')['step']==0
        assert cli('preguntar','X','¿Qué paso costó más?')['step']==4
        assert cli('decir','X','en')['text']=='On blue I requested adding a product and the value changed.'
        assert cli('decir','X','tecnico')['step']==4
        assert cli('estado','X')['step']==4
        pred=cli('inferir','[[1,2,3,4,11],[4,2,7,3,34],[2,5,9,7,53]]','[7,2,4,5]')
        assert pred['value']==38
        examples='[[1,2,3,4,11],[4,2,7,3,34],[2,5,9,7,53]]'
        target='[7,2,4,5]'
        assert pred['outside_columns']==[1] and not pred['strict_range'] and pred['warning']
        no_range=cli('contrastar',examples,target)
        assert no_range['status']=='abstain' and no_range['value'] is None
        assert no_range['reason']=='unsupported_range' and no_range['confidence'] is None
        probe=cli('contrastar',examples,target,'[[5,2,4,6],[9,1,5,7]]')
        assert probe['status']=='ask' and probe['query']==[9,1,5,7] and probe['value'] is None
        checked=cli('contrastar',examples[:-1]+',[9,1,5,7,52]]',target)
        assert checked['status']=='answer' and checked['value']==38 and not checked['outside_columns']
        near=cli('contrastar',examples[:-1]+',[9,1,5,7,52]]',target,'[[8,2,4,5],[9,2,4,5]]')
        assert near['status']=='ask' and near['reason']=='confirm_neighbour' and near['query']==[8,2,4,5]
        confirmed=cli('contrastar',examples[:-1]+',[9,1,5,7,52],[8,2,4,5,42]]',target,'[[9,2,4,5]]')
        assert confirmed['value']==38
        conflict=cli('contrastar',examples[:-1]+',[9,1,5,7,53]]',target)
        assert conflict['status']=='abstain' and conflict['reason']=='conflicting_examples'
        cli('contrastar',examples,target,'[[7,2,4,5]]',fail=True)
        asked=cli('inferir','[[1,1,1,1,2]]','[2,3,4,5]','[[7,8,9,2],[6,3,8,7]]')
        assert asked['status']=='ask' and asked['value'] is None
        avoided=cli('inferir','[[1,1,1,1,2]]','[2,3,4,5]')
        assert avoided['status']=='abstain' and avoided['value'] is None
        cli('inferir','[[1,1,1,1,2]]','[1,1,1,1]',fail=True)
        temp=tmp/'lesson.json'
        def table(data,fail=False):
            temp.write_text(json.dumps(data))
            return cli('descubrir',temp,fail=fail)
        prior_state=cli('auditar')
        bad=example()
        bad['rights']['approved']=False
        table(bad,True)
        bad=example()
        bad['transfer'][0]=bad['pool'][0]
        table(bad,True)
        bad=example()
        bad['transfer'][0][-1]+=1
        assert 'transferencia' in table(bad,True)
        assert cli('auditar')==prior_state
        added=table(example())
        assert added['model']['transfer']['passed'] and not added['replay']
        assert table(example())==dict(added,replay=True)
        assert cli('predict','page:practica','[[3,4,5,0,0,0,0,0]]')==[37]
        assert cli('flujo','inventario','["entra","entra","sale","consulta"]')['outputs']==['1','2','1','1']
        assert cli('notas','X')=={'objetivo':'conservar esto'}
        assert cli('evaluar','revision','{"metodo":false}')['verdict']=='pedir_metodo'
        assert cli('entender','Estoy cansado. Solo quiero que me escuches.')['name']=='empatia'
        assert cli('cuantica','medir','[3,0,0,4]')['values']==[9,16]
        assert cli('progreso')['partial']==287
        assert cli('auditar')['skill']==fixed['after']['skill']+1
        assert [file_digest(i) for i in (prior,seed)]==checksums
        return dict(schema='BBYQ-upgrade-1',base=before,upgraded=fixed,repeat_unchanged=True,
                    note_preserved=True,continued_step=2,verified_max_cost_step=5,
                    range_test=dict(missing=no_range,probe=probe,checked=checked,near=near,confirmed=confirmed,conflict=conflict),
                    estimated=pred,asks=asked,rejected=avoided,private_lesson=added['model']['exam'],
                    transfer_checks=added['model']['transfer'],failed_rollbacks=3,
                    lesson_replayed=True,seed_unchanged=True)

if __name__=='__main__':
    if not __debug__:raise RuntimeError('Keep assertions enabled')
    p=argparse.ArgumentParser()
    p.add_argument('prior',type=Path)
    p.add_argument('seed',type=Path)
    a=p.parse_args()
    info=run(a.prior.resolve(),a.seed.resolve())
    out=ROOT/'build/genesis/upgrade-evidence.json'
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n')
    print('UPGRADE_PASS',info['upgraded']['after'],info['transfer_checks']['correct'])
