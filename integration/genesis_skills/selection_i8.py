"""Retrieve compatible learned programs by observations, without a curriculum ID."""
from collections import Counter
import json
import skills_i as sk
import curriculum_i8 as core
from skill_graph import digest

def check_input(x):
    if type(x)==str:
        core.validate(x,dict(kind='text'))
        return 'text'
    sk.array(x,2,4)
    sk.row(x,[(-32,32)]*len(x))
    return 'integer'

def accepts(x,cfg):
    try:row=core.validate(x,cfg)
    except ValueError:return False
    if cfg['kind']=='integer':return True
    domains=cfg['function']['domains']
    return len(domains)==len(row) and all(d is None or word in d for word,d in zip(row,domains))

def select(g,observed,target,pool=None):
    """Exact agreement within the fitted bank only. No observation is recorded."""
    kind=check_input(target)
    pool=[] if pool is None else sk.array(pool,0,64)
    xs=[];ys=[]
    for pair in sk.array(observed,3,32):
        x,y=sk.array(pair,2,2)
        if kind=='integer':sk.integer(y,-1048576,1048576)
        elif type(y)!=str or not 1<=len(y)<=800:raise ValueError('Respuesta de texto inválida')
        xs.append(x);ys.append(y)
    rows=xs+[target]+pool
    if any(check_input(x)!=kind for x in rows) or len({digest(x)for x in rows})!=len(rows):
        raise ValueError('Se requieren entradas distintas del mismo tipo')
    # Deduplicate computation only after validating each domain. No votes by popularity.
    bundles={}
    total=0
    for key in g.keys():
        if not key.startswith('unit:'):continue
        total+=1
        r=g.node(key)
        cfg=r['model']
        if cfg['kind']!=kind or not all(accepts(x,cfg) for x in rows[:len(xs)+1]):continue
        if g.inspect(key)['status']!='bounded_transfer':continue
        eligible=tuple(i for i,candidate in enumerate(pool) if accepts(candidate,cfg))
        identity=(r['snapshot'],digest(cfg['function']),cfg['operator'],eligible)
        if identity not in bundles:bundles[identity]=(r,[])
        bundles[identity][1].append(key)
    matches=[]
    for (*_,eligible),(r,keys) in bundles.items():
        data=xs+[target]+[pool[i]for i in eligible]
        pred=core.infer(g.payload(r),r['model'],data)
        if pred[:len(xs)]!=ys or pred[len(xs)] is None:continue
        matches.append((keys,pred[len(xs)],dict(zip(eligible,pred[len(xs)+1:],strict=True))))
    meta=dict(compatible_models=sorted(k for keys,_,_ in matches for k in keys),scanned=total,
              evaluated_groups=len(bundles),confidence=None,observations_written=0,general_mastery=False)
    values={v for _,v,_ in matches}
    if not values:return dict(meta,status='abstain',value=None,reason='no_match')
    if len(values)==1 and len(set(ys))>=2:
        return dict(meta,status='answer',value=values.pop(),reason='agreement_within_bank')
    best=0;query=None
    for i,x in enumerate(pool):
        votes=[result.get(i) for _,_,result in matches]
        if None in votes:continue
        # A constant is indistinguishable until a second outcome is observed.
        if len(set(ys))==1:votes.append(ys[0])
        # Number of disagreeing ordered pairs distinguishable with this observation.
        score=len(votes)**2-sum(n*n for n in Counter(votes).values())
        if score>best:best,query=score,x
    reason='ambiguous' if len(values)>1 else 'insufficient_variation'
    if query is not None:return dict(meta,status='ask',value=None,query=query,reason=reason)
    return dict(meta,status='abstain',value=None,reason=reason)

def command(g,args):
    if len(args) not in (2,3):raise ValueError('seleccionar EJEMPLOS CONSULTA [OPCIONES]')
    return select(g,*(json.loads(x)for x in args))
