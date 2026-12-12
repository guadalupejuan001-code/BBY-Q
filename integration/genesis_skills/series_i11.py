"""Induce a grouped, ordered reduction from observable examples, execute it on XI.

Names and curriculum links are only used at publication. The search sees the
rows and labels of demonstrations, plus unlabelled options for its own queries.
"""
from collections import Counter
from pathlib import Path
import csv
import io
import json
import re
import tempfile

import skills_i as sk
import skills_i2 as i2
from skill_graph import SIGNATURE,digest,rights

SIGNATURE['series']='ordered integer records with a category -> one integer per record'
BASE=8914000000000000000
LIB=(sk.ROOT/'ai/xi/genesis_skills/series_i11.xi').read_text()
OP=digest([LIB,i2.LIB,sk.digest(Path(__file__).read_bytes())])
LIMIT=4096
MAX=1000000
SCANS=('sum','min','max','first','previous','streak','range')
OPS=('copy','add','sub','mul','min','max','eq','lt','distance','ne')


def schema(example,bounds):
    row=sk.array(example,1,32)[0]
    if not isinstance(row,dict) or not 2<=len(row)<=4:
        raise ValueError('Se requiere un identificador y de una a tres columnas enteras')
    for key in row:i2.check_name(key)
    groups=[k for k,v in row.items() if isinstance(v,str)]
    if len(groups)!=1:raise ValueError('Se requiere una única clave de texto')
    keys=sorted(set(row)-set(groups))
    if not isinstance(bounds,dict) or not set(bounds)<=set(keys):
        raise ValueError('Límites sin columna')
    limits=[]
    for k in keys:
        lo,hi=sk.row(bounds.get(k,[-MAX,MAX]),[(-MAX,MAX)]*2)
        if lo>=hi:raise ValueError('Intervalo vacío')
        limits.append([lo,hi])
    return dict(group=groups[0],fields=keys,limits=limits)


def encode(layout,table,cap=LIMIT):
    """Return rows with group ids in order of first occurrence, independent per table."""
    keys=layout['fields']
    group=layout['group']
    expected={group,*keys}
    groups={}
    rows=[]
    for row in sk.array(table,1,cap):
        if not isinstance(row,dict) or set(row)!=expected:
            raise ValueError('Las columnas no coinciden con el ejemplo')
        key=row[group]
        if not isinstance(key,str) or not key.strip() or len(key)>96 or not key.isprintable():
            raise ValueError('Identificador de grupo inválido')
        first=key not in groups
        number=groups.setdefault(key,len(groups))
        values=sk.row([row[k]for k in keys],layout['limits'])
        rows.append(tuple(values+[0]*(4-len(keys))+[number,int(first),int(not rows)]))
    return rows


def math_op(code,a,b):
    if code==0:return a
    if code==1:return a+b
    if code==2:return a-b
    if code==3:return a*b
    if code==4:return min(a,b)
    if code==5:return max(a,b)
    if code==6:return int(a==b)
    if code==7:return int(a<b)
    if code==8:return abs(a-b)
    if code==9:return int(a!=b)
    raise ValueError('Operación desconocida')


def mappings(width):
    for i in range(width):
        yield (0,i,0)
        for j in range(width):
            if i==j:continue
            for op in range(1,10):
                if i<j or op in (2,7):yield(op,i,j)


def readings(width):
    yield (0,0,0)
    for i in [*range(width),3]:
        for op in (1,2,6,7,8,9):
            if i!=3 or op not in (1,2,8):yield(op,i,0)
            if op in (2,7):yield(op,i,1)


def scan(rows,part,op,a,b,mode):
    memory={}
    for row in rows:
        x=math_op(op,row[a],row[b])
        k=row[4]if part else 0
        if mode==6:
            low,high=memory.get(k,(x,x))
            low,high=min(low,x),max(high,x)
            memory[k]=(low,high)
            yield high-low
            continue
        if mode==0:y=memory.get(k,0)+x
        elif mode==1:y=min(memory.get(k,x),x)
        elif mode==2:y=max(memory.get(k,x),x)
        elif mode==3 or mode==4:y=memory.get(k,x)
        elif mode==5:y=memory.get(k,0)+1 if x else 0
        else:raise ValueError('Reducción desconocida')
        memory[k]=x if mode==4 else y
        yield y


def output(row,value,post,index,reverse):
    col=row[index]
    return math_op(post,col,value)if reverse else math_op(post,value,col)


def evaluate(program,rows):
    return tuple(output(r,v,*program[5:]) for r,v in zip(rows,scan(rows,*program[:5]),strict=True))


def canonical(prefix,end):
    """Eliminate equivalent rewrites before using the evidence. No domain names."""
    _,op,a,b,mode=prefix
    post,index,reverse=end
    # Streak counts predicate truth. A nonzero difference is inequality.
    if mode==5 and op in (2,8):return False
    # abs(min_so_far(x)-x) == x-min_so_far(x), and the dual for max.
    if post==8 and op==0 and a==index and mode in (1,2):return False
    if op==2 and mode in (0,1,2,3,4):
        # Negating a reduction of a-b simply exchanges a and b (and min/max).
        if post==2 and index==3 and reverse:return False
        # x + reduction(a-b) == x - dual_reduction(b-a)
        if post==1:return False
        if post==7 and index==3 and not reverse:return False
    return True


def consistent(width,rows,labels):
    possible=[]
    tried=0
    for op,a,b in mappings(width):
        for part in range(2):
            for mode in range(len(SCANS)):
                prefix=(part,op,a,b,mode)
                # Reuse the complete feature scan across all readout hypotheses.
                seen=list(zip(rows,scan(rows,*prefix),labels,strict=True))
                for end in readings(width):
                    if not canonical(prefix,end):continue
                    tried+=1
                    if all(output(row,v,*end)==y for row,v,y in seen):
                        possible.append(prefix+end)
    return possible,tried


def labels(ys,n):
    return tuple(sk.integer(y,-(2**53-1),2**53-1)for y in sk.array(ys,n,n))


class Question(Exception):
    pass


def fit(initial,pool,observe,bounds=None,quota=8):
    sk.integer(quota,0,16)
    first,answer=sk.array(sk.array(initial,1,8)[0],2,2)
    layout=schema(first,{}if bounds is None else bounds)
    practice=[]
    seen=set()
    def add(x):
        rows=encode(layout,x,32)
        # Renaming groups is not enough to create a fresh example.
        sig=digest(rows)
        if sig in seen:raise ValueError('Secuencia de práctica repetida')
        seen.add(sig)
        return rows
    for pair in initial:
        x,y=sk.array(pair,2,2)
        practice.append((add(x),labels(y,len(x))))
    candidates,tried=consistent(len(layout['fields']),*practice[0])
    for rows,truth in practice[1:]:
        candidates=[c for c in candidates if evaluate(c,rows)==truth]
    options={i:add(x)for i,x in enumerate(sk.array(pool,0,24))}
    count=len(candidates)
    trace=[]
    if count>512:raise ValueError('Faltan ejemplos iniciales que distingan las hipótesis')
    while len(candidates)>1:
        if len(trace)>=quota:raise ValueError('No alcanza la cuota de preguntas')
        # Maximum expected reduction of the version space under uniform priors.
        scores=[]
        for i,rows in options.items():
            votes=Counter(evaluate(c,rows) for c in candidates)
            scores.append((len(candidates)**2-sum(v*v for v in votes.values()),-i))
        if not scores or max(scores)[0]==0:
            raise ValueError('Falta un ejemplo que separe las hipótesis')
        split,negative=max(scores)
        i=-negative
        rows=options.pop(i)
        target=labels(observe(i),len(rows))
        practice.append((rows,target))
        before=len(candidates)
        candidates=[c for c in candidates if evaluate(c,rows)==target]
        trace.append(dict(index=i,before=before,after=len(candidates),separation=split))
    if not candidates:raise ValueError('Ninguna hipótesis concuerda con las demostraciones')
    program=candidates[0]
    cfg=dict(operator=OP,layout=layout)
    with tempfile.TemporaryDirectory()as d:
        start=Path(d)/'initial';end=Path(d)/'learned'
        sk.init_snapshot(start)
        with sk.XiSession(sk.RT/'xi_session',start) as session:
            i2.invoke(session,sk.stage(BASE,program))
            session.save(end)
        blob=end.read_bytes()
    if execute(blob,cfg,[x for x,y in practice])!=[list(y)for x,y in practice]:
        raise ValueError('El programa restaurado no repite las demostraciones')
    cost=dict(tested=tried,consistent_at_start=count,questions=trace,demonstrations=len(practice),
              observations=sum(len(x)for x,y in practice),longest=max(len(x)for x,y in practice))
    return blob,cfg,cost,seen,digest(practice)


def execute(blob,cfg,tables):
    if cfg['operator']!=OP:raise ValueError('Versión del operador incompatible')
    flat=[row for rows in tables for row in rows]
    if len(flat)>32768:raise ValueError('Demasiadas filas en la solicitud')
    results=[]
    with tempfile.TemporaryDirectory()as d:
        path=Path(d)/'learned'
        path.write_bytes(blob)
        with sk.XiSession(sk.RT/'xi_session',path)as session:
            for j in range(0,len(flat),192):
                chunk=flat[j:j+192]
                code=sk.stage(BASE+64,[len(chunk)])+sk.stage(BASE+100000,sk.flatten(chunk))
                out=i2.invoke(session,code+'call series_run\nhalt\n'+LIB)[0]
                if len(out)!=len(chunk):raise RuntimeError('Salida nativa incompleta')
                results.extend(out)
    it=iter(results)
    return [[next(it)for row in rows]for rows in tables]


def get(g,name):
    key='series:'+i2.check_name(name)
    if not g.has(key):raise ValueError('Serie desconocida')
    rec=g.inspect(key)
    if rec['representation']!='series' or rec['status']!='bounded_transfer':
        raise ValueError('Procedimiento sin validar')
    return rec


def use(g,name,tables):
    rec=get(g,name)
    cfg=rec['model']
    batch=[encode(cfg['layout'],rows)for rows in sk.array(tables,1,128)]
    return execute(g.payload(rec),cfg,batch)


def descriptor(g,name):
    rec=get(g,name)
    with tempfile.TemporaryDirectory()as d:
        p=Path(d)/'saved'
        p.write_bytes(g.payload(rec))
        with sk.XiSession(sk.RT/'xi_session',p)as session:
            return i2.invoke(session,''.join(f'load64 r0 {BASE+8*i}\nprint r0\n'for i in range(8)))[0]


def publish(g,product,name,domain,source,topics,exam,transfer):
    key='series:'+i2.check_name(name)
    if g.has(key):raise ValueError('Nombre ya utilizado')
    if not isinstance(domain,str) or not domain.isprintable() or not 1<=len(domain)<=260:
        raise ValueError('Describe el dominio')
    blob,cfg,cost,practice,observations=product
    seen=set(practice)
    def check(pairs):
        cases=[];truth=[]
        for pair in sk.array(pairs,8,128):
            x,y=sk.array(pair,2,2)
            rows=encode(cfg['layout'],x)
            sig=digest(rows)
            if sig in seen:raise ValueError('Solapamiento entre conjuntos')
            seen.add(sig)
            cases.append(rows)
            truth.append(list(labels(y,len(x))))
        if execute(blob,cfg,cases)!=truth:raise ValueError('Error de predicción en la prueba reservada')
        # Repeat the learned program after removing all earlier observations.
        reset=[[r[:4]+(0,1,1)for r in rows]for rows in cases]
        control=execute(blob,cfg,reset)
        matched=sum(a==b for a,b in zip(control,truth))
        if matched==len(cases):raise ValueError('El control sin historia resuelve la prueba completa')
        return dict(correct=len(cases),total=len(cases),rows=sum(map(len,cases)),
            shortest=min(map(len,cases)),longest=max(map(len,cases)),reset_correct=matched,
            reset_rows=sum(u==v for a,b in zip(control,truth)for u,v in zip(a,b)),split=digest(pairs))
    tested=check(exam)
    held=check(transfer)
    receipt=dict(committed=True,native_XI=True,restart_verified=True,query_count=len(cost['questions']),
        training_examples=cost['demonstrations'],holdout_correct=tested['correct'],holdout_total=tested['total'],
        baseline='same program with state reset per row',reset_correct=tested['reset_correct'])
    with g.transaction():
        rec=g.publish(key,'series',domain,topics,[],blob,cfg,receipt,source,
                      'Esquema cerrado. Orden de llegada. No se infieren unidades, causalidad ni coherencia de los datos.')
        g.log('learn:'+key,'active-series',source,operator=OP,cost=cost,observations=observations,exam=tested)
        g.log('transfer:'+key,'evaluation',source,model=digest(rec),passed=True,**held)
        if use(g,name,[x for x,y in transfer])!=[y for x,y in transfer]:
            raise ValueError('Restauración de la serie inconsistente')
        program=descriptor(g,name)
    return dict(id=key,domain=domain,topics=topics,layout=cfg['layout'],program=program,training=cost,
                exam=tested,transfer=held,observations=observations,checkpoint=rec['snapshot'],bytes=len(blob),
                general_mastery=False)


def teach(g,request):
    auth=request['rights']
    src=rights(auth['origin'],auth['license'],auth['approved'])
    name=i2.check_name(request['name'])
    if g.has('series:'+name):raise ValueError('Nombre ya utilizado')
    answers=sk.array(request['answers'],0,16)
    used=0
    def observe(i):
        nonlocal used
        if used==len(answers):raise Question(i)
        index,y=sk.array(answers[used],2,2)
        if sk.integer(index,0,23)!=i:raise ValueError('Esa respuesta no corresponde a la pregunta')
        used+=1
        return y
    try:
        product=fit(request['initial'],request['pool'],observe,request.get('bounds'),request.get('quota',8))
    except Question as q:
        i=q.args[0]
        return dict(status='ask',index=i,query=request['pool'][i],committed=False)
    if used!=len(answers):raise ValueError('Respuestas adicionales no solicitadas')
    return publish(g,product,name,request['domain'],src,[],request['exam'],request['transfer'])


def strict_json(raw):
    def unique(pairs):
        if len(dict(pairs))!=len(pairs):raise ValueError('Columna duplicada')
        return dict(pairs)
    return json.loads(raw,object_pairs_hook=unique)


def read_csv(path,layout):
    with Path(path).open('rb')as f:data=f.read(4194305)
    if len(data)>4194304:raise ValueError('CSV de más de 4 MiB')
    rows=csv.reader(io.StringIO(data.decode('utf-8-sig'),newline=''),strict=True)
    try:
        keys=next(rows,[])
        if len(keys)!=len(set(keys)) or set(keys)!={layout['group'],*layout['fields']}:
            raise ValueError('Cabecera de CSV inválida')
        values=[]
        for r in rows:
            if len(values)>=LIMIT or len(r)!=len(keys):raise ValueError('Longitud de CSV inválida')
            row=dict(zip(keys,r))
            for k in layout['fields']:
                if not re.fullmatch(r'-?[0-9]{1,7}',row[k]):raise ValueError('Se requiere una columna entera')
                row[k]=int(row[k])
            values.append(row)
        return values
    except csv.Error as exc:raise ValueError('CSV inválido')from exc


def command(g,op,args):
    try:
        if op=='series'and not args:
            result={}
            for k in g.keys():
                if k.startswith('series:'):
                    r=g.inspect(k)
                    result[k[7:]]=dict(domain=r['domain'],topics=r['families'],layout=r['model']['layout'])
            return result
        if op in ('serie','serie-csv')and len(args)==2:
            name,raw=args
            rec=get(g,name)
            try:
                rows=strict_json(raw)if op=='serie'else read_csv(raw,rec['model']['layout'])
                values=use(g,name,[rows])[0]
            except ValueError as err:return dict(status='abstain',reason=str(err),outputs=None)
            return dict(status='answer',outputs=values,topic=rec['families'])
        if op=='aprender-serie'and len(args)==1:
            with Path(args[0]).open('rb')as f:data=f.read(4194305)
            if len(data)>4194304:raise ValueError('Lección de más de 4 MiB')
            return teach(g,strict_json(data))
    except (KeyError,IndexError,TypeError,RecursionError)as exc:
        raise ValueError('Faltan datos válidos de la serie')from exc
    raise ValueError('Consulta la ayuda sobre series')
