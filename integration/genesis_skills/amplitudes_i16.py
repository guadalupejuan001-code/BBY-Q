"""Induce exact vector-valued maps from local experiments, then compose frozen XI banks."""
from itertools import combinations_with_replacement
from math import gcd
from pathlib import Path
from tempfile import TemporaryDirectory

import skills_i as sk
import skills_i2 as i2
from skill_graph import SIGNATURE, digest, rights
from links_i12 import read_input, strict_json

SIGNATURE['amplitude']='bounded integer vector -> exact scaled vector from XI contrasts'
BASE=8919000000000000000
LIB=(sk.ROOT/'ai/xi/genesis_skills/amplitudes_i16.xi').read_text()
OP=digest([LIB,i2.LIB,sk.digest(Path(__file__).read_bytes())])
LIMIT=200000


def vec(row,n,bound=LIMIT):
    return sk.row(row,[(-bound,bound)]*n)


def probes(anchor):
    """One base, one step on each axis, and every unordered pair of steps."""
    n=len(sk.array(anchor,1,16))
    center=vec(anchor,n,1000)
    for i,j in combinations_with_replacement(range(n+1),2):
        x=center.copy()
        if i:x[i-1]+=1
        if j:x[j-1]+=1
        yield (i,j),x


def invoke(session,entry,data):
    return i2.invoke(session,sk.stage(BASE,[len(data)])+sk.stage(BASE+100000,sk.flatten(data))
                     +'call amp_'+entry+'\nhalt\n'+LIB)[0]


def fit(anchor,train):
    """No operation identifier, expected formula, exam or transfer sample enters fit."""
    points=dict(probes(anchor))
    n=len(anchor)
    rows=sk.array(train,len(points),len(points))
    m=len(sk.array(sk.array(rows[0],2,2)[1],1,16))
    labels={}
    for row in rows:
        x,y=sk.array(row,2,2)
        labels[tuple(vec(x,n))]=vec(y,m,10**12)
    if set(labels)!=set(map(tuple,points.values())):
        raise ValueError('Malla incompleta o repetida')
    observed={ij:labels[tuple(v)] for ij,v in points.items()}
    frames=[]
    for col in range(m):
        for i,j in points:
            kind=0 if j==0 else 1 if not i else 2 if i==j else 3
            a=i or j
            frames.append([kind,observed[0,0][col],observed[0,a][col],
                           observed[0,j][col],observed[a,j][col]])
    with TemporaryDirectory() as tmp:
        start,end=Path(tmp)/'base',Path(tmp)/'learned'
        sk.init_snapshot(start)
        coefficients=[]
        with sk.XiSession(sk.RT/'xi_session',start) as s:
            for j in range(0,len(frames),80):
                coefficients.extend(invoke(s,'fit',frames[j:j+80]))
        if len(coefficients)!=len(frames) or any(x%2 or abs(x)>512 for x in coefficients):
            raise ValueError('La regla no admite coeficientes enteros entre -256 y 256')
        it=iter(coefficients)
        terms=[]
        data=[n,m,*anchor]
        for col in range(m):
            block=[]
            for i,j in points:
                c=next(it)//2
                if c:block.append([i,j,c])
            terms.append(block)
            data.append(len(block))
            for i,j,c in block:
                data.extend([BASE+200000+8*i,BASE+200000+8*j,c])
        if not any(j for block in terms for i,j,c in block):
            raise ValueError('Salida constante')
        # Save only the program in a clean interpreter. The fit session is gone.
        with sk.XiSession(sk.RT/'xi_session',start) as s:
            for j in range(0,len(data),400):
                i2.invoke(s,sk.stage(BASE+1024+8*j,data[j:j+400]))
            s.save(end)
        blob=end.read_bytes()
    cfg=dict(operator=OP,anchor=anchor,terms=terms,code_sha=digest(data))
    if execute(blob,cfg,[x for x,y in rows])!=[y for x,y in rows]:
        raise ValueError('La regla no reconstruye los ejemplos')
    return blob,cfg,rows


def execute(blob,cfg,batch):
    if cfg['operator']!=OP:raise ValueError('Intérprete incompatible')
    n,m=len(cfg['anchor']),len(cfg['terms'])
    xs=[vec(x,n)for x in sk.array(batch,1,512)]
    # At most 153 terms, |coefficient| <= 256 and |centered input| <= 201000.
    # Even the worst intermediate sum is < 2^51.
    with TemporaryDirectory()as tmp:
        src=Path(tmp)/'bank'
        src.write_bytes(blob)
        values=[]
        with sk.XiSession(sk.RT/'xi_session',src)as s:
            for j in range(0,len(xs),24):
                values.extend(invoke(s,'run',xs[j:j+24]))
    if len(values)!=len(xs)*m:raise RuntimeError('Salida incompleta de XI')
    return [values[i:i+m]for i in range(0,len(values),m)]


def get(g,name):
    key='amp:'+i2.check_name(name)
    if not g.has(key):raise ValueError('Transformación sin aprender')
    rec=g.inspect(key)
    if rec['representation']!='amplitude' or rec['status']!='bounded_transfer':
        raise ValueError('Falta la evaluación de transferencia')
    return rec


def use(g,name,batch):
    rec=get(g,name)
    return execute(g.payload(rec),rec['model'],batch)


def fields(words,n):
    names=[i2.check_name(k)for k in sk.array(words,n,n)]
    if len(set(names))!=n:raise ValueError('Nombres duplicados')
    return names


def publish(g,product,name,domain,inputs,outputs,source,topics,exam,transfer):
    key='amp:'+i2.check_name(name)
    if g.has(key):raise ValueError('Nombre ocupado')
    if not isinstance(domain,str) or not domain.isprintable() or not 1<=len(domain)<=300:
        raise ValueError('Describe la operación y su escala')
    blob,model,train=product
    n,m=len(model['anchor']),len(model['terms'])
    cfg=dict(model,inputs=fields(inputs,n),outputs=fields(outputs,m))
    used={tuple(x)for x,y in train}
    old={tuple(y)for x,y in train}
    def assess(pairs):
        xs,ys=[],[]
        for row in sk.array(pairs,12,256):
            x,y=sk.array(row,2,2)
            xs.append(vec(x,n))
            ys.append(vec(y,m,2**51))
            if tuple(x) in used:raise ValueError('Entrada repetida entre fases')
            used.add(tuple(x))
        got=execute(blob,cfg,xs)
        if got!=ys:raise ValueError('La transformación falló en casos reservados')
        fresh=set(map(tuple,got))-old
        if 2*len(fresh)<len(xs):raise ValueError('Pocas salidas nuevas distintas')
        old.update(fresh)
        return dict(total=len(xs),correct=len(xs),novel_distinct=len(fresh),split=digest(pairs))
    one,two=assess(exam),assess(transfer)
    receipt=dict(committed=True,native_XI=True,native_fit=True,restart_verified=True,
                 query_count=len(train),holdout_total=one['total'],holdout_correct=one['correct'])
    with g.transaction():
        rec=g.publish(key,'amplitude',domain,topics,[],blob,cfg,receipt,source,
                      'Simulación algebraica acotada. La interpretación física exige entradas y escalas válidas.')
        g.log('learn:'+key,'induction',source,operator=OP,examples=digest(train),exam=one)
        g.log('transfer:'+key,'evaluation',source,model=digest(rec),passed=True,**two)
        if use(g,name,[x for x,y in transfer])!=[y for x,y in transfer]:
            raise RuntimeError('Diferencia tras recuperar la transformación')
    return dict(id=key,topics=topics,domain=domain,examples=len(train),training=digest(train),
                exam=one,transfer=two,checkpoint=rec['snapshot'],bytes=len(blob),
                inputs=inputs,outputs=outputs,terms=sum(map(len,cfg['terms'])),
                code_sha=cfg['code_sha'],general_mastery=False)


def validate(name,x):
    # Conditions for a standalone physical interpretation. Circuit blocks may
    # have zero weight, so these checks belong at the public input boundary.
    def nonzero(*parts):
        if any(not any(p)for p in parts):raise ValueError('Vector nulo')
    if name in ('bloch','hadamard','separar','interferencia','medir','control','sindrome','difusion','codificar'):
        nonzero(x)
    if name in ('solape','tensor','unitaria'):nonzero(x[:4],x[4:])
    if name=='giros':nonzero(x[:2],x[2:])
    if name in ('tomografia','correlacion','energia'):
        if min(x[:6]if name=='tomografia'else x[:4])<0:raise ValueError('Recuento negativo')
        if name=='tomografia':nonzero(x[:2],x[2:4],x[4:])
        else:nonzero(x[:4])
    if name=='ruido':
        a,b,c,d,k,total=x
        if not (a>=0 and d>=0 and a+d>0 and a*d>=b*b+c*c and 0<=k<=total and total>0):
            raise ValueError('Matriz de densidad o tasa de ruido inválida')


def circuit(g,req):
    if not isinstance(req,dict) or not {'n','puertas'}<=req.keys()<={'n','puertas','estado'}:
        raise ValueError('Usa n, puertas y opcionalmente estado')
    n=sk.integer(req['n'],1,6)
    size=1<<n
    raw=req.get('estado',[1]+[0]*(2*size-1))
    state=vec(raw,2*size)
    if not any(state):raise ValueError('Estado nulo')
    trace=[]
    for gate in sk.array(req['puertas'],0,32):
        op,*args=sk.array(gate,2,6)
        if not isinstance(op,str) or op not in ('H','U','CX','D'):
            raise ValueError('Puertas disponibles H, U, CX y D')
        if len(args)!={'H':1,'U':5,'CX':2,'D':2}[op]:
            raise ValueError('Aridad incorrecta')
        wires=args[:2] if op in ('CX','D') else args[:1]
        bits=[1<<(n-1-sk.integer(q,0,n-1))for q in wires]
        if len(set(bits))!=len(bits):raise ValueError('Cables repetidos')
        params=vec(args[1:],4,100)if op=='U'else []
        if op=='U'and not any(params):raise ValueError('Parámetros nulos')
        offsets=[0]
        for bit in bits:offsets=[a+b for a in offsets for b in (0,bit)]
        groups=[[s+offset for offset in offsets]for s in range(size)if not s&sum(bits)]
        name={'H':'hadamard','U':'unitaria','CX':'control','D':'difusion'}[op]
        xs=[[a for i in group for a in state[2*i:2*i+2]]+params for group in groups]
        ys=use(g,name,xs)
        next_state=[0]*(2*size)
        for group,values in zip(groups,ys,strict=True):
            for j,i in enumerate(group):next_state[2*i:2*i+2]=values[2*j:2*j+2]
        div=gcd(*next_state)
        if not div:raise ValueError('Norma nula inesperada')
        state=vec([v//div for v in next_state],2*size)
        trace.append(dict(puerta=gate,modelo=name,bloques=len(groups),estado=state))
    weights=sk.flatten(use(g,'medir',[state[i:i+4]for i in range(0,len(state),4)]))
    norm=sum(weights)
    if norm<=0:raise ValueError('No hay pesos de medida')
    result=dict(status='answer',simulacion=True,n=n,estado=state,pesos=weights,norma=norm,traza=trace)
    if n==1:result['bloch']=use(g,'bloch',[state])[0]
    if n==2:
        a,b=use(g,'separar',[state])[0]
        result.update(determinante=[a,b],entrelazado=bool(a or b))
    if n==3:result['sindrome']=use(g,'sindrome',[state])[0]
    return result


def recover(g,state):
    """The decoder receives only the damaged state. Assume at most one bit flip."""
    state=vec(state,16)
    validate('sindrome',state)
    weights=use(g,'sindrome',[state])[0]
    occupied=[i for i,v in enumerate(weights)if v]
    if len(occupied)!=1:raise ValueError('No hay un síndrome definido')
    # Z0 Z1, Z1 Z2 = 00, 01, 10, 11. U with column (0,i) is iX.
    wire=[None,2,0,1][occupied[0]]
    repair=[]if wire is None else [['U',wire,0,0,0,1]]
    r=circuit(g,dict(n=3,estado=state,puertas=repair+[['CX',0,2],['CX',0,1]]))
    if any(r['estado'][2:8]+r['estado'][10:]):
        raise RuntimeError('Fallo de decodificación')
    return dict(status='answer',simulacion=True,sindrome=weights,cable=wire,
                logico=r['estado'][:2]+r['estado'][8:10],traza=r['traza'],
                condicion='Código de repetición ideal con a lo sumo una inversión X y sin error de fase.')


def command(g,op,args):
    if op=='aprender-cuantica'and len(args)==1:
        try:
            r=read_input(args[0])
            if not isinstance(r,dict) or set(r)!={'name','domain','inputs','outputs','anchor','train','exam','transfer','rights'}:
                raise ValueError('Formato de lección inválido')
            src=rights(r['rights']['origin'],r['rights']['license'],r['rights']['approved'])
            return publish(g,fit(r['anchor'],r['train']),r['name'],r['domain'],r['inputs'],r['outputs'],src,[],r['exam'],r['transfer'])
        except (KeyError,TypeError,IndexError,RecursionError)as exc:
            raise ValueError('Lección incompleta')from exc
    try:
        if op=='cuanticas'and not args:
            out={}
            for key in g.keys():
                if key.startswith('amp:'):
                    rec=get(g,key[4:])
                    out[key[4:]]=dict(domain=rec['domain'],topics=rec['families'],
                                      inputs=rec['model']['inputs'],outputs=rec['model']['outputs'])
            return out
        if op in ('cuantica','cuantica-archivo')and len(args)==2:
            name,data=args
            rec=get(g,name)
            cfg=rec['model']
            cases=[strict_json(data)]if op=='cuantica'else read_input(data)
            for x in sk.array(cases,1,512):
                vec(x,len(cfg['anchor']))
                validate(name,x)
            ys=use(g,name,cases)
            if op=='cuantica-archivo':return ys
            return dict(status='answer',name=name,domain=rec['domain'],values=ys[0],
                        outputs=dict(zip(cfg['outputs'],ys[0],strict=True)))
        if op=='recuperar-cubit'and len(args)==1:return recover(g,strict_json(args[0]))
        if op=='circuito'and len(args)==1:return circuit(g,strict_json(args[0]))
    except (ValueError,KeyError,IndexError,TypeError,RecursionError)as exc:
        return dict(status='abstain',reason=str(exc))
    raise ValueError('Consulta la ayuda sobre cálculo cuántico')
