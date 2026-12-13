"""Infer constrained choices from examples. Execute learned rules in XI."""
from collections import Counter
from functools import lru_cache
from itertools import combinations
from pathlib import Path
import tempfile

import skills_i as sk
import skills_i2 as i2
import links_i12
import series_i11
from links_i12 import read_input, strict_json, symbol
from series_i11 import math_op
from skill_graph import SIGNATURE, digest, rights

SIGNATURE['choice'] = 'named options with integer columns -> set of optimal ids'
BASE = 8916000000000000000
LIB = (sk.ROOT/'ai/xi/genesis_skills/decision_i13.xi').read_text()
OP = digest([LIB, i2.LIB, sk.digest(Path(__file__).read_bytes())])
LIMIT = 1024


def layout(table):
    row = sk.array(table,1,LIMIT)[0]
    if not isinstance(row,dict) or 'id' not in row or len(row) not in (5,6):
        raise ValueError('Se necesitan id y cuatro o cinco valores por opción')
    return sorted(i2.check_name(k) for k in row if k!='id')


def encode(fields,table,limit=LIMIT):
    schema = {'id',*fields}
    rows = []
    ids = {}
    for row in sk.array(table,1,limit):
        if not isinstance(row,dict) or set(row)!=schema:
            raise ValueError('Las columnas no coinciden con las aprendidas')
        name = symbol(row['id'])
        if name in ids:
            raise ValueError('Identificador de opción repetido')
        ids[name] = len(ids)
        rows.append(tuple(sk.integer(row[k],-1000000,1000000) for k in fields))
    return tuple(ids),tuple(rows)


def fingerprint(ids,rows):
    return digest(sorted(rows))


def label(ids,answer):
    names = [symbol(x) for x in sk.array(answer,0,len(ids))]
    if len(set(names))!=len(names) or not set(names)<=set(ids):
        raise ValueError('La respuesta debe ser un conjunto de opciones de la tabla')
    selected = set(names)
    return tuple(i for i,name in enumerate(ids) if name in selected)


@lru_cache(maxsize=2)
def grammar(width):
    # Normalize symmetric operations and use direction for reverse differences.
    # A column plays at most one role in any hypothesis.
    gates = [(0,0,0)]
    for a,b in combinations(range(width),2):
        gates.extend([(1,a,b),(1,b,a),(2,a,b),(2,b,a),(3,a,b),(4,a,b)])
    rules = []
    for gate,x,y in gates:
        free = [i for i in range(width) if not gate or i not in (x,y)]
        scores = [(0,i,0) for i in free]
        scores.extend((op,i,j) for i,j in combinations(free,2) for op in (1,2,3,4,5,8))
        for op,a,b in scores:
            ties = [(0,0)]+[(i,s) for i in free if i!=a and (not op or i!=b) for s in (-1,1)]
            for order in (-1,1):
                rules.extend((gate,x,y,op,a,b,order,t,sign) for t,sign in ties)
    return tuple(rules)


def predictions(rows,programs):
    # Only used for fitting and controls. Never used to serve a learned choice.
    gates,values,leaders = {},{},{}
    answers = []
    for gate,x,y,op,a,b,order,t,d in programs:
        if (gate,x,y) not in gates:
            gates[gate,x,y] = tuple(i for i,r in enumerate(rows) if
                (True,r[x]<=r[y],r[x]<r[y],r[x]==r[y],r[x]!=r[y])[gate])
        if (op,a,b) not in values:
            values[op,a,b] = [math_op(op,r[a],r[b]) for r in rows]
        k = gate,x,y,op,a,b,order
        if k not in leaders:
            ix = gates[gate,x,y]
            vals = values[op,a,b]
            best = max((order*vals[i] for i in ix),default=None)
            leaders[k] = tuple(i for i in ix if order*vals[i]==best)
        ix = leaders[k]
        if d and len(ix)>1:
            best = max(d*rows[i][t] for i in ix)
            ix = tuple(i for i in ix if d*rows[i][t]==best)
        answers.append(ix)
    return answers


def snapshot(rule):
    with tempfile.TemporaryDirectory() as d:
        start, end = Path(d)/'empty', Path(d)/'trained'
        sk.init_snapshot(start)
        with sk.XiSession(sk.RT/'xi_session',start) as session:
            i2.invoke(session,sk.stage(BASE,rule))
            session.save(end)
        return end.read_bytes()


def descriptor(session, fields):
    body = ''.join(f'load64 r0 {BASE+8*i}\nprint r0\n' for i in range(9))
    rule = tuple(i2.invoke(session,body)[0])
    if rule not in grammar(len(fields)):
        raise ValueError('Estado de decisión inválido')
    return rule


def render(rule,fields):
    gate,x,y,op,a,b,order,t,d = rule
    test = ('','<=','<','=','!=')[gate]
    left,right = fields[a],fields[b]
    expr = (left,f'{left} + {right}',f'{left} - {right}',f'{left} × {right}',
            f'mín({left}, {right})',f'máx({left}, {right})',None,None,f'|{left} - {right}|')[op]
    return dict(requisito=f'{fields[x]} {test} {fields[y]}' if gate else None,
                valor=expr,orden='mayor' if order==1 else 'menor',
                desempate=fields[t] if d else None,preferir={0:None,1:'mayor',-1:'menor'}[d])


def batches(cases):
    batch = []
    count = 0
    for ids,rows in cases:
        if batch and count+len(rows)>240:
            yield batch
            batch,count = [],0
        batch.append((ids,rows))
        count += len(rows)
    if batch:
        yield batch


def execute(blob,cfg,cases,trace=False):
    if cfg['operator'] != OP:
        raise ValueError('Operador incompatible')
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp)/'state'
        path.write_bytes(blob)
        results = []
        with sk.XiSession(sk.RT/'xi_session',path) as s:
            rule = descriptor(s,cfg['fields'])
            for group in batches(cases):
                data = []
                for ids,rows in group:
                    data.append(len(rows))
                    for r in rows:
                        data.extend(r if len(r)==5 else (*r,0))
                for offset in range(0,len(data),1000):
                    i2.invoke(s,sk.stage(BASE+100000+8*offset,data[offset:offset+1000]))
                body = sk.stage(BASE+80,[len(group)])+'call decision_run\nhalt\n'+LIB
                raw = i2.invoke(s,body)[0]
                if len(raw)!=4*sum(len(ids) for ids,_ in group):
                    raise RuntimeError('Longitud de salida XI inválida')
                offset = 0
                for ids,rows in group:
                    n = len(ids)
                    values = raw[offset:offset+3*n]
                    flags = raw[offset+3*n:offset+4*n]
                    offset += 4*n
                    if not set(values[::3]+flags)<={0,1}:
                        raise RuntimeError('Banderas XI inválidas')
                    winners = sorted(v for v,hit in zip(ids,flags,strict=True) if hit)
                    if trace:
                        detail = [dict(id=v,admisible=bool(values[3*i]),valor=values[3*i+1],
                                       desempate=values[3*i+2] if rule[-1] else None,elegida=bool(flags[i]))
                                  for i,v in enumerate(ids)]
                        results.append(dict(regla=render(rule,cfg['fields']),elegidas=winners,detalle=detail))
                    else:
                        results.append(winners)
    return list(rule),results


class Question(Exception):
    pass


def fit(initial, pool, observe, quota=12):
    sk.integer(quota,0,20)
    first = sk.array(sk.array(initial,1,8)[0],2,2)
    fields = layout(first[0])
    programs = grammar(len(fields))
    tried = len(programs)
    seen = set()
    practice = []
    observations = []

    def prepare(case):
        encoded = encode(fields,case,32)
        fp = fingerprint(*encoded)
        if fp in seen:
            raise ValueError('Tabla de aprendizaje repetida')
        seen.add(fp)
        return encoded

    def accept(encoded,answer):
        nodes,rows = encoded
        expected = label(nodes,answer)
        practice.append(encoded)
        observations.append(sorted(answer))
        votes = predictions(rows,programs)
        good = [p for p,y in zip(programs,votes,strict=True) if y == expected]
        if not good:
            raise ValueError('Ninguna regla explica las demostraciones')
        return good

    for pair in initial:
        x,y = sk.array(pair,2,2)
        programs = accept(prepare(x),y)
    options = {i:prepare(x) for i,x in enumerate(sk.array(pool,0,32))}
    count = len(programs)
    questions = []
    cache = {}
    remaining = list(range(count))
    while len(programs)>1:
        if len(questions)>=quota:
            raise ValueError('La cuota no permitió distinguir las reglas')
        scores = []
        for index,(_,rows) in options.items():
            if index not in cache:
                cache[index] = predictions(rows,programs)
            votes = Counter(cache[index][j] for j in remaining)
            scores.append((len(programs)**2-sum(n*n for n in votes.values()),-index))
        if not scores or max(scores)[0] == 0:
            raise ValueError('Hace falta otra tabla para separar las reglas')
        score,neg = max(scores)
        i = -neg
        before = len(programs)
        current = programs
        programs = accept(options.pop(i),observe(i))
        accepted = set(programs)
        remaining = [j for j,p in zip(remaining,current,strict=True) if p in accepted]
        questions.append(dict(index=i,before=before,after=len(programs),separation=score))

    cfg = dict(operator=OP,fields=fields)
    blob = snapshot(programs[0])
    rule, actual = execute(blob,cfg,practice)
    if actual != observations or rule != list(programs[0]):
        raise ValueError('La regla guardada no reproduce las observaciones')
    cost = dict(tested=tried,consistent_at_start=count,questions=questions,
                demonstrations=len(practice),largest=max(len(x[0]) for x in practice))
    return blob,cfg,cost,seen,digest([practice,observations])


def get(g,name):
    key = 'choice:'+i2.check_name(name)
    if not g.has(key):
        raise ValueError('Regla de decisión desconocida')
    rec = g.inspect(key)
    if rec['representation'] != 'choice' or rec['status'] != 'bounded_transfer':
        raise ValueError('Falta la comprobación de transferencia')
    return rec


def use(g,name,tables,trace=False):
    rec = get(g,name)
    cfg = rec['model']
    cases = [encode(cfg['fields'],x) for x in sk.array(tables,1,96)]
    return execute(g.payload(rec),cfg,cases,trace)[1]


def publish(g,product,name,domain,source,topics,exam,transfer):
    key = 'choice:'+i2.check_name(name)
    if g.has(key):
        raise ValueError('Ese nombre ya existe')
    if not isinstance(domain,str) or not domain.isprintable() or not 1<=len(domain)<=260:
        raise ValueError('Describe el dominio')
    blob,cfg,cost,practice,observations = product
    seen = set(practice)
    fields = cfg['fields']

    def check(pairs):
        cases,expected = [],[]
        for pair in sk.array(pairs,8,96):
            x,y = sk.array(pair,2,2)
            case = encode(fields,x)
            label(case[0],y)
            fp = fingerprint(*case)
            if fp in seen:
                raise ValueError('Solapamiento de tablas entre conjuntos')
            seen.add(fp)
            cases.append(case)
            expected.append(sorted(y))
        rule,actual = execute(blob,cfg,cases)
        if actual != expected:
            raise ValueError('Fallo en un conjunto reservado')
        # Hold the learned score fixed and remove each decision stage in turn.
        controls = [(0,0,0,*rule[3:]),(*rule[:7],0,0)]
        hits = [0,0]
        for (ids,rows),answer in zip(cases,expected,strict=True):
            for i,v in enumerate(predictions(rows,controls)):
                hits[i] += sorted(ids[k] for k in v)==answer
        if (rule[0] and hits[0]==len(cases)) or (rule[-1] and hits[1]==len(cases)):
            raise ValueError('Las pruebas no distinguen el filtro o el desempate')
        return rule,dict(total=len(cases),correct=len(actual),without_filter=hits[0],
                         without_tiebreak=hits[1],ties=sum(len(x)>1 for x in actual),
                         rows=sum(len(ids) for ids,_ in cases),empty=expected.count([]),
                         smallest=min(len(n) for n,_ in cases),largest=max(len(n) for n,_ in cases),
                         split=digest(pairs))

    rule,checked = check(exam)
    other,held = check(transfer)
    if other != rule:
        raise ValueError('Cambió la regla')
    receipt = dict(committed=True,native_XI=True,restart_verified=True,query_count=len(cost['questions']),
                   training_examples=cost['demonstrations'],holdout_correct=checked['correct'],
                   holdout_total=checked['total'],without_filter=checked['without_filter'],
                   without_tiebreak=checked['without_tiebreak'])
    with g.transaction():
        rec = g.publish(key,'choice',domain,topics,[],blob,cfg,receipt,source,
                        'Solo opciones explícitas con enteros comparables. Se conservan todos los empates.')
        g.log('learn:'+key,'active-choice',source,operator=OP,cost=cost,observations=observations,exam=checked)
        g.log('transfer:'+key,'evaluation',source,model=digest(rec),passed=True,**held)
        if use(g,name,[x for x,_ in transfer]) != [sorted(y) for _,y in transfer]:
            raise ValueError('Fallo de restauración')
    return dict(id=key,topics=topics,fields=fields,domain=domain,program=rule,description=render(rule,fields),
                training=cost,observations=observations,exam=checked,transfer=held,
                checkpoint=rec['snapshot'],bytes=len(blob),general_mastery=False)


def teach(g,request):
    auth = request['rights']
    source = rights(auth['origin'],auth['license'],auth['approved'])
    name = i2.check_name(request['name'])
    if g.has('choice:'+name):
        raise ValueError('Nombre ya en uso')
    replies = sk.array(request['answers'],0,20)
    used = 0
    def observe(i):
        nonlocal used
        if used == len(replies):
            raise Question(i)
        idx,value = sk.array(replies[used],2,2)
        if sk.integer(idx,0,31) != i:
            raise ValueError('La respuesta no corresponde a la pregunta')
        used += 1
        return value
    try:
        product = fit(request['initial'],request['pool'],observe,request.get('quota',12))
    except Question as q:
        i = q.args[0]
        return dict(status='ask',index=i,query=request['pool'][i],committed=False)
    if used != len(replies):
        raise ValueError('Respuestas no solicitadas')
    return publish(g,product,name,request['domain'],source,[],request['exam'],request['transfer'])


def prioritize(g,request):
    """Compose three learned procedures. The integration policy is explicit."""
    if not isinstance(request,dict) or set(request)!={'mapa','historial','opciones'}:
        raise ValueError('Se necesitan mapa, historial y opciones')
    affected = links_i12.use(g,'pruebas',[request['mapa']])[0]
    history = sk.array(request['historial'],1,series_i11.LIMIT)
    if any(not isinstance(r,dict) or type(r.get('pasa'))!=int or r['pasa'] not in (0,1)
           or not isinstance(r.get('prueba'),str) for r in history):
        raise ValueError('Se necesita un historial binario de pruebas')
    changes = series_i11.use(g,'regresion',[history])[0]
    fallen = {r['prueba'] for r,drop in zip(history,changes,strict=True) if drop}
    options = request['opciones']
    ids,_ = encode(get(g,'prioridad')['model']['fields'],options)
    if set(affected)-set(ids):
        raise ValueError('Faltan opciones de pruebas afectadas')
    relevant = [r for r in options if r['id'] in affected]
    # Put affected tests that regressed during the supplied window first.
    # If none of them is feasible, use all affected tests.
    regressed = [r for r in relevant if r['id'] in fallen]
    result = None
    if regressed:
        result = use(g,'prioridad',[regressed],True)[0]
    prefer = bool(result and result['elegidas'])
    if relevant and not prefer:
        result = use(g,'prioridad',[relevant],True)[0]
    return dict(status='answer',afectadas=affected,regresiones=sorted(fallen.intersection(affected)),
                preferencia=prefer,elegidas=result['elegidas'] if result else [],seleccion=result)


def command(g,op,args):
    try:
        if op=='decisiones' and not args:
            return {k[7:]:dict(domain=r['domain'],fields=r['model']['fields'],topics=r['families'])
                    for k in g.keys() if k.startswith('choice:') for r in [get(g,k[7:])]}
        if op=='aprender-decision' and len(args)==1:
            return teach(g,read_input(args[0]))
        try:
            if op in ('elegir','elegir-archivo') and len(args)==2:
                name,raw = args
                x = strict_json(raw) if op=='elegir' else read_input(raw)
                result = use(g,name,[x],True)[0]
                return dict(status='answer',topic=get(g,name)['families'],**result)
            if op=='priorizar-pruebas' and len(args)==1:
                return prioritize(g,read_input(args[0]))
        except (ValueError,RecursionError) as exc:
            return dict(status='abstain',reason=str(exc),elegidas=None)
    except (KeyError,TypeError,IndexError,RecursionError) as exc:
        raise ValueError('Faltan datos válidos de decisión') from exc
    raise ValueError('Consulta la ayuda sobre decisiones')
