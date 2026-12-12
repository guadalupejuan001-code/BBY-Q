"""One typed practice route for the curriculum and for new, reviewed local lessons."""
from collections import Counter
import json,time
from pathlib import Path
import skills_i as sk
import skills_i2 as i2
from skill_graph import curriculum,rights,digest
import curriculum_i8 as core

def separated(splits):
    names=set()
    for rows in splits:
        if len(rows)<16:raise ValueError('Small split')
        for x,y in rows:
            key=digest(x)
            if key in names:raise ValueError('Duplicate or leaked observation')
            names.add(key)
    return [digest(r) for r in splits]
def grade(pred,rows):
    return sum(y==v and type(y)==type(v)for v,(x,y) in zip(pred,rows,strict=True))
def qualify(code,spec,splits):
    start=time.perf_counter()
    train,exam,test,more=splits
    parts=separated((train,exam,test,more))
    features={k:v for k,v in spec.items() if k in ('kind','fields','signed','valid')}
    blob,cfg=core.train(features,train)
    cold=Counter(y for _,y in train).most_common(1)[0][0]
    n=grade(core.infer(blob,cfg,[x for x,_ in exam]),exam)
    baseline=grade([cold]*len(exam),exam)
    tx=grade(core.infer(blob,cfg,[x for x,_ in test]),test)
    tb=grade([cold]*len(test),test)
    if n!=len(exam) or tx!=len(test) or tb==tx or baseline==n:
        raise ValueError(f'{code} failed exam={n},transfer={tx},constant={baseline}/{tb}')
    mode=cfg['function']['mode']
    trained=dict(native_XI=True,learned_from_examples=True,training_examples=len(train),
        holdout_correct=n,holdout_total=len(exam),cold_correct=baseline,baseline='most frequent training response',
        committed=True,restart_verified=True,program=mode)
    info=dict(code=code,key='unit:'+code,prompt=spec['prompt'],**features,exam=trained,mode=mode,
        example=train[0],split_digests=parts,snapshot=sk.digest(blob),function_digest=digest(cfg['function']),
        transfer_correct=tx,transfer_total=len(test),baseline_transfer=tb,bytes=len(blob),
        measurement_ms=(time.perf_counter()-start)*1000)
    return info,cfg,blob

def publish(g,product,src,families):
    info,cfg,blob=product
    k=info['key'];code=info['code']
    if g.has(k):raise ValueError('Existing code')
    record=g.publish(k,'binding',info['prompt'],families,[],blob,cfg,info['exam'],src,
        'Finite synthetic transfer. No calibrated confidence or professional/physical qualification.')
    g.log('learn:'+k,'typed-training',src,training=info['split_digests'][0],exam=info['split_digests'][1],
          operator=core.OP,example=info['example'])
    g.log('transfer:'+k,'evaluation',src,model=digest(record),split=info['split_digests'][2],
          correct=info['transfer_correct'],total=info['transfer_total'],baseline=info['baseline_transfer'],passed=True)

def practice(g,path):
    with Path(path).open('rb') as f:
        raw=f.read(1048577)
    if len(raw)>1048576:raise ValueError('Lección demasiado grande')
    try:
        lesson=json.loads(raw)
        code='local-'+i2.check_name(lesson['name'])
        auth=lesson['rights']
        src=rights(auth['origin'],auth['license'],auth['approved'])
        kind=lesson['kind']
        if kind not in ('integer','text'):raise ValueError('Tipo de datos desconocido')
        spec=dict(kind=kind,prompt=lesson['prompt'],fields=['texto'])
        if not isinstance(spec['prompt'],str) or not 1<=len(spec['prompt'])<=240:
            raise ValueError('Falta la descripción')
        if kind=='integer':
            names=sk.array(lesson['fields'],2,4)
            if any(not isinstance(v,str) or not v.isidentifier() or len(v)>40 for v in names) or len(set(names))!=len(names):
                raise ValueError('Campos inválidos')
            if type(lesson['signed'])!=bool:raise ValueError('Indica el signo')
            spec.update(fields=names,signed=lesson['signed'])
        parts=[sk.array(lesson[k],16,128) for k in ('train','exam','transfer','restart')]
        for rows in parts:
            for pair in rows:
                x,y=sk.array(pair,2,2)
                core.validate(x,spec)
                if kind=='integer':sk.integer(y,-1048576,1048576)
                elif not isinstance(y,str) or not 1<=len(y)<=800:raise ValueError('Respuesta inválida')
    except (IndexError,KeyError,TypeError,RecursionError) as e:
        raise ValueError('Formato de lección inválido') from e
    if g.has('unit:'+code):raise ValueError('Ya existe esa lección. Usa un nombre nuevo.')
    product=qualify(code,spec,parts)
    with g.transaction():
        publish(g,product,src,[])
        hold=parts[-1]
        restored=grade(core.apply(g,code,[x for x,_ in hold]),hold)
        if restored!=len(hold):raise ValueError('Error de recuperación')
        g.log('practice:'+code,'verified-practice',src,split=digest(hold),correct=restored)
    return dict(code=code,restart_correct=restored,exam=product[0]['exam'],
                transfer_correct=product[0]['transfer_correct'],general_mastery=False)

def report(g):
    batches=[]
    seen=set()
    previous=None
    while (event:=g.event('batch:I8-'+str(len(batches)+1))) is not None:
        info=event['data']
        if previous is None:previous=info['previous']
        codes=info['codes']
        if len(set(codes))!=len(codes) or seen.intersection(codes) or previous!=info['previous']:
            raise ValueError('Lotes incompatibles')
        for code,sha in zip(codes,info['payloads'],strict=True):
            r=g.inspect('unit:'+code)
            if r['snapshot']!=sha or r['families']!=[code] or r['status']!='bounded_transfer':
                raise ValueError('Modelo sin transferencia verificada')
        seen.update(codes)
        previous+=len(codes)
        if previous!=info['qualified']:raise ValueError('Conteo incompatible')
        batches.append(len(codes))
    if not batches:raise ValueError('Faltan los lotes de I.8. Usa actualizar.')
    return dict(sizes=batches,total=previous,added=len(seen),general_mastery=False,
                scope='Ejercicios acotados y pruebas auxiliares de laboratorio')

def unit(g,code,inputs):
    key='unit:'+code
    if not g.has(key):
        if code not in curriculum():raise ValueError('Código desconocido')
        keys=[k for k in g.keys() if code in g.node(k)['families']]
        if inputs or not keys:raise ValueError('Consulta la ficha y los comandos de la familia original')
        return dict(code=code,domain=curriculum()[code]['habilidad'],prior_models=keys,
                    general_mastery=False,scope='Modelos previos con sus propias interfaces')
    r=g.inspect(key)
    cfg=r['model']
    summary=dict(code=code,domain=r['domain'],fields=cfg['fields'],kind=cfg['kind'],
                 example=g.event('learn:'+key)['data']['example'],general_mastery=False,
                 scope='Ejercicio acotado de laboratorio',confidence=None)
    if cfg['kind']=='integer':
        summary.update(bounds=[-32 if cfg['signed'] else 0,32],condition=cfg.get('valid'))
    else:
        summary.update(positions=cfg['function']['domains'])
    if inputs:
        x=json.loads(inputs[0])
        y=core.apply(g,code,[x])[0]
        summary.update(status='answer' if y is not None else 'abstain',value=y)
    return summary

def command(g,op,args):
    if op=='lotes' and not args:return report(g)
    if op=='habilidad' and len(args) in (1,2):return unit(g,args[0],args[1:])
    if op=='predict' and len(args)==2:return core.apply(g,args[0].removeprefix('unit:'),json.loads(args[1]))
    if op=='practicar' and len(args)==1:return practice(g,args[0])
    raise ValueError('Revisa los argumentos con --help')
