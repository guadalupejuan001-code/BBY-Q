"""Typed views over the existing model graph. No curriculum answers or ID dispatch."""
from collections import Counter
from itertools import combinations
from pathlib import Path
import tempfile
import skills_i as sk
import skills_i2 as i2
from skill_graph import SIGNATURE,digest

SIGNATURE['binding']='typed fields or utterance -> integer or token sequence, or abstain'
LIB=(sk.ROOT/'ai/xi/genesis_skills/bind_i8.xi').read_text()
OP=digest([LIB,i2.LIB,sk.digest(Path(__file__).read_bytes())])
A=8920000000000000000
DATA=A+100000
SLOTS=A+60000
OPS=['ref','+','-','*','min','max','==','<','absdiff','!=']
def invoke(s,body):
    return i2.invoke(s,body+'\nhalt\n'+LIB)[0]

def matrix(s,columns):
    flat=sk.flatten(columns)
    for i in range(0,len(flat),3072):
        invoke(s,sk.stage(DATA+i*8,flat[i:i+3072]))

def choose(s,cols,y,limit):
    assert all(len(c)==len(y) for c in cols)
    matrix(s,cols+[y])
    result=invoke(s,sk.stage(A,[len(cols),len(y),limit])+'call bind_find')
    if result==[-1]:raise ValueError('No exact hypothesis')
    if len(result)!=3:raise RuntimeError('XI fit')
    return result

# Precondition names are data, never evaluated as source. Letters identify fields in order.
GUARDS={
    'a*b>=c': lambda a,b,c: a*b>=c,
    'a>0': lambda a,b: a>0,
    'a>=1': lambda a,b: a>=1,
    'a>=b': lambda a,b: a>=b,
    'a>=b+c': lambda a,b,c: a>=b+c,
    'b*c<=a': lambda a,b,c: b*c<=a,
    'b<=a': lambda a,b: b<=a,
    'b>0': lambda a,b: b>0,
    'c+d==24': lambda a,b,c,d: c+d==24,
    'c<=a*b': lambda a,b,c: c<=a*b,
    'c<=a+b': lambda a,b,c: c<=a+b,
    'c<=b': lambda a,b,c: c<=b,
    'c<=min(a,b)': lambda a,b,c: c<=min(a,b),
    'c<b': lambda a,b,c: c<b,
    'c>0': lambda a,b,c: c>0,
    'min(a,b)>0': lambda a,b: min(a,b)>0,
}

def validate(x,config):
    if config['kind']=='integer':
        row=sk.row(x,[(-32 if config['signed'] else 0,32)]*len(config['fields']))
        condition=config.get('valid')
        if condition and not GUARDS[condition](*row):
            raise ValueError('Entrada fuera del dominio '+condition)
        return row
    if not isinstance(x,str) or not 1<=len(x)<=800 or x!=' '.join(x.split()):
        raise ValueError('Texto fuera de formato')
    return x.split()

def terms(cols):
    """Unlabelled basis for extended pairwise compositions, independent of any task."""
    from operator import add,sub,mul
    for i,c in enumerate(cols):
        yield ['x',i],c
    for k in [0,1,2,-1]:
        yield ['k',k],[k]*len(cols[0])
    for op,fn in [('+',add),('-',sub),('*',mul),('min',min),('max',max),
                  ('absdiff',lambda x,y:abs(x-y)),('div',lambda x,y:x//y if y else 0),
                  ('mod',lambda x,y:x%y if y else 0),('and',lambda x,y:x&y),
                  ('xor',lambda x,y:x^y),('lt',lambda x,y:int(x<y)),('eq',lambda x,y:int(x==y))]:
        for i,a in enumerate(cols):
            for j,b in enumerate(cols):
                if i>j and op not in ('-','div','mod','lt'):continue
                yield [op,i,j],[fn(x,y) for x,y in zip(a,b)]

    # Signed balance between a pair of inflows and one outflow.
    for i,a in enumerate(cols):
        for j in range(i,len(cols)):
            for k,c in enumerate(cols):
                if k in (i,j):continue
                yield ['balance',i,j,k],[x+y-z for x,y,z in zip(a,cols[j],c)]

    for i,c in enumerate(cols):
        for h in (-1,1):
            yield ['shift',i,h],[v+h for v in c]

    for i,a in enumerate(cols):
        for j,b in enumerate(cols):
            if i==j:continue
            yield ['half_diff',i,j],[(x-y)//2 for x,y in zip(a,b)]
            if i<j:yield ['half_sum',i,j],[(x+y)//2 for x,y in zip(a,b)]

def integers(s,x,y):
    train=[r+[0]*(4-len(r))+[v] for r,v in zip(x,y,strict=True)]
    i2.stage(s,train,True)
    code,checked=invoke(s,sk.stage(i2.A+8,[1])+'call i2_fit')
    if code>=0:
        invoke(s,'call i2_commit\ncall i2_clear')
        return dict(mode='i2',code=code,checked=checked)
    invoke(s,'call i2_clear')
    names,columns=[],[]
    for k,c in terms(list(map(list,zip(*x)))):
        names.append(k);columns.append(c)
    i,j,op=choose(s,columns,y,9)
    return dict(mode='pair',heads=[[i,j,op]],width=len(names),terms=[names[i],OPS[op],names[j]],checked=checked)

def tokens(s,x,y):
    width=len(x[0])
    if not all(len(v)==width for v in x) or not 1<=width<=32:raise ValueError('Token width')
    y=[v.split() for v in y]
    size=max(map(len,y))
    if not 1<=size<=40:raise ValueError('Output width')
    y=[v+['']*(size-len(v))for v in y]
    features=list(map(list,zip(*x)))
    # Open copy slots must be demonstrated across many independent values.
    domains=[sorted(set(c)) if len(set(c))<=12 else None for c in features]
    heads=[];rules=[]
    for ycol in zip(*y):
        cols=features[:]
        defs=[dict(copy=j)for j in range(width)]
        keys=[k for k,v in enumerate(domains)if v and len(v)>1]
        for indices in [()]+[(i,) for i in keys]+list(combinations(keys,2)):
            counts=Counter(tuple(v[j]for j in indices)for v in x)
            if min(counts.values())<2 or len(counts)>36:continue
            groups={}
            values=[]
            for xx,t in zip(x,ycol):
                k=' '.join(xx[j]for j in indices)
                values.append(groups.setdefault(k,t))
            cols.append(values)
            defs.append(dict(by=list(indices),table=groups))
        vocab={v:i for i,v in enumerate(sorted({t for c in cols for t in c}|set(ycol)))}
        selection=choose(s,[[vocab[t] for t in c] for c in cols],[vocab[t]for t in ycol],0)[0]
        rule=defs[selection]
        if rule not in rules:rules.append(rule)
        heads.append([rules.index(rule),0,0])
    return dict(mode='sequence',domains=domains,rules=rules,heads=heads)

def project(model,rows):
    if model['mode']=='pair':
        cols=[v for k,v in terms(list(map(list,zip(*rows))))]
        return cols,None,[]
    unknown=set()
    for i,r in enumerate(rows):
        if len(r)!=len(model['domains']) or any(d is not None and v not in d for d,v in zip(model['domains'],r)):
            unknown.add(i)
    chars=[''];vocab={'':0};cols=[]
    for rule in model['rules']:
        col=[]
        for i,row in enumerate(rows):
            if i in unknown:
                col.append(0);continue
            if 'copy' in rule:
                val=row[rule['copy']]
            else:
                val=rule['table'].get(' '.join(row[j]for j in rule['by']))
                if val is None:
                    unknown.add(i);col.append(0);continue
            if val not in vocab:
                vocab[val]=len(chars);chars.append(val)
            col.append(vocab[val])
        cols.append(col)
    return cols,chars,unknown

def infer(blob,config,inputs):
    if config['operator']!=OP:raise ValueError('Operador modificado')
    rows=[validate(x,config)for x in sk.array(inputs,1,128)]
    model=config['function']
    with tempfile.TemporaryDirectory()as d:
        path=Path(d)/'model'
        path.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',path) as s:
            if model['mode']=='i2':
                return i2.prediction(s,[v+[0]*(4-len(v)) for v in rows],1,'expression')
            cols,chars,unknown=project(model,rows)
            matrix(s,cols)
            ctrl=sk.stage(A,[len(cols),len(rows)])
            body=''.join(sk.stage(A+24,[i])+'call bind_emit\n' for i in range(len(model['heads'])))
            out=invoke(s,ctrl+body)
            if len(out)!=len(rows)*len(model['heads']):raise RuntimeError('Missing output')
            if chars is None:return out
            return [None if i in unknown else ' '.join(chars[j] for j in out[i::len(rows)] if chars[j])for i in range(len(rows))]

def train(config,examples):
    x,y=zip(*sk.array(examples,8,128))
    if len(set(y))<2:raise ValueError('Constant task')
    xx=[validate(row,config)for row in x]
    if config['kind']=='integer':
        for v in y:sk.integer(v,-1048576,1048576)
    elif not all(isinstance(v,str) and v and len(v)<=800 for v in y):raise ValueError('Bad token output')
    with tempfile.TemporaryDirectory()as d:
        start=Path(d)/'blank';end=Path(d)/'stored'
        sk.init_snapshot(start)
        with sk.XiSession(sk.RT/'xi_session',start) as s:
            model=(integers if config['kind']=='integer' else tokens)(s,xx,list(y))
        # The distributed snapshot only contains the fitted heads, never scratch rows.
        with sk.XiSession(sk.RT/'xi_session',start) as s:
            if model['mode']=='i2':
                invoke(s,sk.stage(i2.A+8,[1,model['code']])+'call i2_commit\ncall i2_clear')
            else:
                invoke(s,sk.stage(SLOTS,sk.flatten(model['heads'])))
            s.save(end)
        blob=end.read_bytes()
    result=dict(config,operator=OP,function=model)
    if infer(blob,result,list(x))!=list(y):raise ValueError('Restoration changed training answers')
    return blob,result

def apply(g,code,rows):
    key='unit:'+code
    r=g.inspect(key)
    if r['status']!='bounded_transfer':raise ValueError('Pendiente de validar')
    return infer(g.payload(r),r['model'],rows)
