"""Learn directed paths and set operations. Only XI executes a saved rule.

The synthesizer receives indexed edges and output sets, never lesson names or
curriculum codes. Native execution can emit intermediate sets for inspection.
"""
from collections import Counter
from functools import lru_cache
from pathlib import Path
import tempfile

import skills_i as sk
import skills_i2 as i2
from series_i11 import strict_json
from skill_graph import SIGNATURE, digest, rights

SIGNATURE['paths'] = 'anchor and one or two binary relations -> set of other nodes'
BASE = 8915000000000000000
LIB = (sk.ROOT/'ai/xi/genesis_skills/links_i12.xi').read_text()
OP = digest([LIB, i2.LIB, sk.digest(Path(__file__).read_bytes())])
OPS = ('izquierda', 'union', 'interseccion', 'resta', 'diferencia_simetrica')


def symbol(x):
    if not isinstance(x, str) or not x.strip() or len(x) > 96 or not x.isprintable():
        raise ValueError('Identificador de nodo inválido')
    return x


def layout(case):
    if not isinstance(case, dict) or 'inicio' not in case or len(case) not in (2, 3):
        raise ValueError('Falta el inicio o las relaciones')
    return sorted(i2.check_name(k) for k in case if k != 'inicio')


def encode(fields, case, limit=256):
    if layout(case) != fields:
        raise ValueError('Esquema de relaciones distinto al aprendido')
    ids = {symbol(case['inicio']): 0}
    graph = []
    for key in fields:
        edges = set()
        for pair in sk.array(case[key], 0, 4*limit):
            x, y = sk.array(pair, 2, 2)
            a = ids.setdefault(symbol(x), len(ids))
            b = ids.setdefault(symbol(y), len(ids))
            if len(ids) > limit:
                raise ValueError('Demasiados nodos en el mapa')
            edges.add((a, b))
        graph.append(tuple(sorted(edges)))
    return tuple(ids), tuple(graph)


def fingerprint(nodes, graph):
    # Independent of spelling, list order and duplicate edges. A collision
    # conservatively rejects a proposed split instead of training on a repeat.
    colors = [int(i == 0) for i in range(len(nodes))]
    for _ in range(3):
        around = [[] for _ in colors]
        for j, edges in enumerate(graph):
            for a, b in edges:
                around[a].append((2*j, colors[b]))
                around[b].append((2*j+1, colors[a]))
        features = [(v, tuple(sorted(links))) for v, links in zip(colors, around)]
        keys = sorted(set(features))
        nums = {v:i for i,v in enumerate(keys)}
        colors = [nums[v] for v in features]
    return digest([len(graph), sorted(features)])


def label(nodes, answer):
    labels = [symbol(x) for x in sk.array(answer, 0, len(nodes))]
    if len(set(labels)) != len(labels) or not set(labels) <= set(nodes[1:]):
        raise ValueError('La respuesta debe ser un conjunto de otros nodos del mapa')
    return frozenset(nodes.index(x) for x in labels)


@lru_cache(maxsize=2)
def grammar(width):
    # Each path has at most two instructions. Allow a positive or reflexive
    # closure on either side of a different one-hop relation.
    steps = range(1, 2*width+1)
    direct = [(i,0) for i in steps]
    reach = [(i+4,0) for i in steps]
    pairs = [(i,j) for i in steps for j in steps]
    paths = direct + reach + pairs
    for i in steps:
        for j in steps:
            if (i-1)//2 != (j-1)//2:
                for add in (4,8):
                    paths.extend([(i+add,j),(i,j+add)])
    rules = [(*p,0,0,0) for p in paths]
    for i,a in enumerate(direct):
        for b in direct[i+1:] + reach + pairs:
            if b == (a[0]+4,0):
                # A is contained in A+. Only A+ minus A adds a useful rule.
                rules.append((*b,*a,3))
                continue
            for op in (1,2,3,4):
                rules.append((*a,*b,op))
            rules.append((*b,*a,3))
    return tuple(rules)


def combine(x, y, op):
    if op == 0: return x
    if op == 1: return x | y
    if op == 2: return x & y
    if op == 3: return x - y
    if op == 4: return x ^ y
    raise ValueError('Operación inválida')


def predictions(graph, programs):
    # Training only. Memoize the subexpressions shared by competing rules.
    edges = []
    for rel in graph:
        direct, inverse = {}, {}
        for a, b in rel:
            direct.setdefault(a,set()).add(b)
            inverse.setdefault(b,set()).add(a)
        edges.extend((direct,inverse))

    def step(sources, instr):
        neighbours = edges[(instr-1)%4]
        reached = set(sources) if instr > 8 else set()
        front = set(sources)
        while front:
            more = {b for v in front for b in neighbours.get(v,())} - reached
            reached.update(more)
            if instr <= 4:
                break
            front = more
        return frozenset(reached)

    cache = {(0,0):frozenset()}
    def path(i,j):
        if (i,j) not in cache:
            if (i,0) not in cache:
                cache[i,0] = step({0},i)
            if j:
                cache[i,j] = step(cache[i,0],j)
        return cache[i,j] - {0}
    return [combine(path(a,b),path(c,d),op) for a,b,c,d,op in programs]


def snapshot(rule):
    with tempfile.TemporaryDirectory() as d:
        start, end = Path(d)/'empty', Path(d)/'trained'
        sk.init_snapshot(start)
        with sk.XiSession(sk.RT/'xi_session',start) as session:
            i2.invoke(session,sk.stage(BASE,rule))
            session.save(end)
        return end.read_bytes()


def descriptor(session, fields):
    body = ''.join(f'load64 r0 {BASE+8*i}\nprint r0\n' for i in range(5))
    rule = tuple(i2.invoke(session,body)[0])
    if rule not in grammar(len(fields)):
        raise ValueError('Estado de rutas inválido')
    return rule


def render(rule, fields):
    def code(i):
        return dict(relacion=fields[((i-1)%4)//2], sentido='directo' if i%2 else 'inverso',
                    pasos=('uno','uno_o_mas','cero_o_mas')[(i-1)//4])
    return dict(izquierda=[code(i) for i in rule[:2] if i],
                derecha=[code(i) for i in rule[2:4] if i],operacion=OPS[rule[4]])


def execute(blob, cfg, cases, trace=False):
    if cfg['operator'] != OP:
        raise ValueError('Operador incompatible')
    with tempfile.TemporaryDirectory() as tmp:
        state = Path(tmp)/'read'
        state.write_bytes(blob)
        results = []
        with sk.XiSession(sk.RT/'xi_session',state) as s:
            rule = descriptor(s,cfg['fields'])
            for nodes,graph in cases:
                n = len(nodes)
                body = sk.stage(BASE+64,[8*n,int(trace)])
                for k,edges in enumerate(graph):
                    data = [len(edges), *(8*v for e in edges for v in e)]
                    body += sk.stage(BASE+100000+20000*k,data)
                raw = i2.invoke(s, body+'call links_run\nhalt\n'+LIB)[0]
                steps = sum(i!=0 for i in rule[:4]) if trace else 0
                if len(raw) != n*steps+n-1 or not set(raw)<={0,1}:
                    raise RuntimeError('Salida XI inválida')
                result = sorted(v for v,hit in zip(nodes[1:],raw[n*steps:],strict=True) if hit)
                if trace:
                    values = [sorted(v for v,y in zip(nodes,raw[k*n:(k+1)*n]) if y)
                              for k in range(steps)]
                    results.append(dict(regla=render(rule,cfg['fields']),pasos=values,nodos=result))
                else:
                    results.append(result)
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
        encoded = encode(fields,case,24)
        fp = fingerprint(*encoded)
        if fp in seen:
            raise ValueError('Mapa de aprendizaje repetido')
        seen.add(fp)
        return encoded

    def accept(encoded,answer):
        nodes,graph = encoded
        expected = label(nodes,answer)
        practice.append(encoded)
        observations.append(sorted(answer))
        votes = predictions(graph,programs)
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
    while len(programs)>1:
        if len(questions)>=quota:
            raise ValueError('La cuota no permitió distinguir las reglas')
        scores = []
        for index,(_,graph) in options.items():
            votes = Counter(predictions(graph,programs))
            scores.append((len(programs)**2-sum(n*n for n in votes.values()),-index))
        if not scores or max(scores)[0] == 0:
            raise ValueError('Hace falta otro mapa para separar las reglas')
        score,neg = max(scores)
        i = -neg
        before = len(programs)
        programs = accept(options.pop(i),observe(i))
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
    key = 'paths:'+i2.check_name(name)
    if not g.has(key):
        raise ValueError('Regla de relaciones desconocida')
    rec = g.inspect(key)
    if rec['representation'] != 'paths' or rec['status'] != 'bounded_transfer':
        raise ValueError('Falta la comprobación de transferencia')
    return rec


def use(g,name,graphs,trace=False):
    rec = get(g,name)
    cfg = rec['model']
    cases = [encode(cfg['fields'],x) for x in sk.array(graphs,1,96)]
    return execute(g.payload(rec),cfg,cases,trace)[1]


def publish(g,product,name,domain,source,topics,exam,transfer):
    key = 'paths:'+i2.check_name(name)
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
                raise ValueError('Solapamiento de mapas entre conjuntos')
            seen.add(fp)
            cases.append(case)
            expected.append(sorted(y))
        rule,actual = execute(blob,cfg,cases)
        if actual != expected:
            raise ValueError('Fallo en un conjunto reservado')
        # Strongest single-hop comparator on this split, even allowing it
        # to select its best orientation and relation after seeing the labels.
        baselines = [(i,0,0,0,0) for i in range(1,2*len(fields)+1)]
        hits = [0]*len(baselines)
        for (nodes,graph),answer in zip(cases,expected,strict=True):
            for i,v in enumerate(predictions(graph,baselines)):
                hits[i] += sorted(nodes[k] for k in v)==answer
        if max(hits)==len(cases):
            raise ValueError('La prueba no distingue la regla de un enlace directo')
        return rule,dict(total=len(cases),correct=len(actual),best_single_hop=max(hits),
                         matched_nodes=sum(map(len,actual)),empty=expected.count([]),
                         smallest=min(len(n) for n,_ in cases),largest=max(len(n) for n,_ in cases),
                         split=digest(pairs))

    rule,checked = check(exam)
    other,held = check(transfer)
    if other != rule:
        raise ValueError('Cambió la regla')
    receipt = dict(committed=True,native_XI=True,restart_verified=True,query_count=len(cost['questions']),
                   training_examples=cost['demonstrations'],holdout_correct=checked['correct'],
                   holdout_total=checked['total'],best_single_hop=checked['best_single_hop'])
    with g.transaction():
        rec = g.publish(key,'paths',domain,topics,[],blob,cfg,receipt,source,
                        'Solo relaciones dirigidas explícitas. Un enlace ausente se considera desconocido y no se recorre.')
        g.log('learn:'+key,'active-relations',source,operator=OP,cost=cost,observations=observations,exam=checked)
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
    if g.has('paths:'+name):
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


def read_input(path):
    with Path(path).open('rb') as f:
        raw = f.read(4194305)
    if len(raw)>4194304:
        raise ValueError('Archivo de más de 4 MiB')
    return strict_json(raw)


def command(g,op,args):
    try:
        if op=='mapas' and not args:
            return {k[6:]:dict(domain=r['domain'],fields=r['model']['fields'],topics=r['families'])
                    for k in g.keys() if k.startswith('paths:') for r in [get(g,k[6:])]}
        if op in ('mapa','mapa-archivo') and len(args)==2:
            name,raw = args
            try:
                x = strict_json(raw) if op=='mapa' else read_input(raw)
                result = use(g,name,[x],True)[0]
                return dict(status='answer',topic=get(g,name)['families'],**result)
            except (ValueError,RecursionError) as exc:
                return dict(status='abstain',reason=str(exc),nodos=None)
        if op=='aprender-mapa' and len(args)==1:
            return teach(g,read_input(args[0]))
    except (KeyError,TypeError,IndexError,RecursionError) as exc:
        raise ValueError('Faltan datos válidos del mapa') from exc
    raise ValueError('Consulta la ayuda sobre mapas')
