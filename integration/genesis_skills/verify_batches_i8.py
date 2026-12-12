"""Instructor and gates for 11, then 20 at a time. No instructor in the application."""
import argparse,json,sys,os,time,resource,tempfile
from pathlib import Path
from practice_i8 import qualify,publish,grade,separated
from concurrent.futures import ProcessPoolExecutor
import skills_i as sk
import curriculum_i8 as core
from verify_syllabus_i8 import TASKS,data
from bbyq_i5 import Engine
from skill_graph import rights,curriculum,digest
from continual_graph import checkpoint,inventory,file_digest,walk
from engine import index
from verify_retention_i6 import probe
from verify_revision_i7 import lesson,expected
SRC=rights('BBYQ-laboratorio-I8','own-synthetic',True)
SIZES=[11]+[20]*27+[10]
def read(p):return json.loads(p.read_text())
def save(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2,allow_nan=False)+'\n')
def fit(code):
    return qualify(code,TASKS[code],data(code))
def safe_fit(code):
    try:return fit(code)
    except Exception as exc:return [code,type(exc).__name__,str(exc)]
def promote(g,product):
    return publish(g,product,SRC,[product[0]['code']])
def replay(g,code):
    rows=data(code)[3]
    count=grade(core.apply(g,code,[x for x,y in rows]),rows)
    if count!=len(rows):raise ValueError(f'{code} recovery {count}/{len(rows)}')
    return count
def linked(g):
    return {code for k in g.keys() for r in [g.inspect(k)] if r['status']=='bounded_transfer'
            and r['transfer']['passed'] for code in r['families']}
def batch(path,number,codes,pool,report):
    start=time.monotonic()
    results=list(pool.map(safe_fit,codes))
    errors=[x for x in results if type(x)==list]
    if errors:
        print('REJECTED',number,errors,flush=True)
        raise ValueError('Unpublished batch')
    with Engine(path) as g,g.transaction():
        before=linked(g)
        if before.intersection(codes):raise ValueError('Existing coverage')
        rows=[]
        for product in results:
            promote(g,product)
            info=product[0]
            info['restore_correct']=replay(g,info['code'])
            rows.append(info)
        if linked(g)!=before.union(codes):raise ValueError('Coverage mismatch')
        g.log('batch:I8-'+str(number),'verified-batch',SRC,codes=codes,previous=len(before),
              payloads=[x['snapshot']for x in rows],qualified=len(before)+len(codes))
    with Engine(path) as g:
        assert all(g.inspect(x['key'])['snapshot']==x['snapshot'] for x in rows)
    meta=inventory(path)
    item=dict(number=number,from_count=len(before),to_count=len(before)+len(codes),size=len(codes),
        checks=rows,after=meta,wall_s=time.monotonic()-start)
    report.append(item)
    print('BATCH_PASS',number,len(codes),item['to_count'],meta['skill'],round(item['wall_s'],2),flush=True)
def check_prior(base,out):
    with tempfile.TemporaryDirectory()as tmp:
        a,b=Path(tmp)/'prior',Path(tmp)/'current'
        checkpoint(base,a);checkpoint(out,b,pages=1)
        class Prior(Engine):
            def keys(self,*args):
                for k in super().keys(*args):
                    if not k.startswith(('unit:','page:revision-')):yield k
        with Engine(a) as old, Engine(b) as new:
            first={(t,k):h for t,k,_,h in walk(old)}
            current={(t,k):h for t,k,_,h in walk(new)}
            assert first.items()<=current.items()
            assert len(first)==159+731+168
            tested=0
            for i in range(12):
                task=lesson(i,1283972)
                x=[r[:8] for r in task['transfer']]
                y=[expected(i,r[:4],True)for r in x]
                assert old.predict('page:'+task['name'],x)==new.predict('page:'+task['name'],x)==y
                tested+=len(x)
        with Prior(a) as old,Prior(b)as new:
            r=probe(old)
            assert r==probe(new) and len(r)==147
        return dict(preserved_records=len(first),prior_skills=159,unchanged_predictions=sum(map(len,r.values()))+tested,
                    original_models=147,prior_revisions=12,revision_predictions=tested)
def run(base,out,folder,workers=4,stop=29,resume=False):
    if not __debug__:raise RuntimeError('Assertions required')
    began=time.monotonic()
    assert 1<=stop<=len(SIZES) and 1<=workers<=8
    folder.mkdir(parents=True,exist_ok=True)
    log=folder/'batches-i8-evidence.json'
    before=file_digest(base)
    order=list(TASKS)
    with Engine(base)as g:
        confirmed=linked(g)
        assert len(confirmed)==64 and not set(order)&confirmed
        if stop==29:assert set(order)==set(curriculum())-confirmed
    assert len(order)>=sum(SIZES[:stop])
    if not resume:
        snap=checkpoint(base,out)
        report=dict(schema='BBYQ-Batches-I8-1',base=snap,source_unchanged=False,batches=[],operator=core.OP)
    else:
        report=read(log)
        assert report['operator']==core.OP and inventory(out)==report['batches'][-1]['after']
        assert report['base']['root']==inventory(base)['root']
        with Engine(out)as g:
            for q in report['batches']:
                for r in q['checks']:
                    assert r['split_digests']==separated(data(r['code'])) and g.inspect(r['key'])['snapshot']==r['snapshot']
    offset=0
    with ProcessPoolExecutor(workers)as pool:
        for num,size in enumerate(SIZES[:stop],1):
            codes=order[offset:offset+size]
            offset+=size
            if num<=len(report['batches']):
                assert codes==[v['code'] for v in report['batches'][num-1]['checks']]
                continue
            batch(out,num,codes,pool,report['batches'])
            save(log,report)
    frozen=file_digest(out)
    report.update(source_unchanged=True,final=inventory(out),catalog_count=64+offset)
    if stop==len(SIZES):
        retained=check_prior(base,out)
        with tempfile.TemporaryDirectory() as temp:
            restored=Path(temp)/'again'
            checkpoint(out,restored,expected=report['final']['root'])
            with Engine(restored)as g:
                reg=index(g)
                assert len(linked(g))==625
                assert all(not x['general_mastery'] for x in reg['models'])
                replayed=sum(replay(g,code) for code in order)
                assert replayed==len(order)*32
            retained.update(reopened_units=len(order),unseen_predictions=replayed)
        report['retention']=retained
        save(folder/'registry-i8-evidence.json',reg)
    assert before==file_digest(base) and frozen==file_digest(out)
    report.update(elapsed_s=time.monotonic()-began,peak_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                  peak_child_kib=resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss)
    save(log,report)
    print('STATUS',report['catalog_count'],report['final'],flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('base',type=Path)
    p.add_argument('out',type=Path)
    p.add_argument('--folder',type=Path,default=sk.ROOT/'build/genesis')
    p.add_argument('--workers',type=int,default=4)
    p.add_argument('--stop',type=int,default=29)
    p.add_argument('--resume',action='store_true')
    run(**vars(p.parse_args()))
